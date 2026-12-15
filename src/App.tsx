import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Maximize2, Minimize2, Music, ScrollText } from 'lucide-react';
import { BagPartyModal } from './components/BagPartyModal';
import { BattleView, CatchMonsterResult } from './components/BattleView';
import { BgmManagerModal } from './components/BgmManagerModal';
import { BlackoutOverlay } from './components/BlackoutOverlay';
import { CreditsModal } from './components/CreditsModal';
import { HallOfFameOverlay } from './components/HallOfFameOverlay';
import { IntroCutsceneOverlay } from './components/IntroCutsceneOverlay';
import { PcStorageModal } from './components/PcStorageModal';
import { PixelSprite } from './components/PixelSprite';
import { PokemonMiniDexCard } from './components/PokemonMiniDexCard';
import { ShopModal } from './components/ShopModal';
import { TouchControls } from './components/TouchControls';
import { BgmTrack, retroAudio } from './game/audio';
import {
  createEmptyPcBoxes,
  insertMonsterIntoPc,
  MAX_PARTY_SIZE,
  normalizePcBoxes,
  PcBoxes,
} from './game/pcStorage';
import { loadSavedGame, SavedGameData, writeSavedGame } from './game/saveGame';
import { getGen5Sprites } from './game/gen5Sprites';
import {
  createMonster,
  getHpStatus,
  healMonsterFull,
  isMonsterFainted,
  SPECIES,
  TYPE_COLORS,
} from './game/pokedex';
import {
  BattleContext,
  Direction,
  GameScreenState,
  Inventory,
  Language,
  MapId,
  MonsterInstance,
  NpcEntity,
  PortalTransition,
} from './game/types';
import {
  createInitialRoamingWilds,
  getTileEncounterRate,
  getZoneName,
  INDOOR_MAP_IDS,
  INITIAL_MAPS,
  isTileWalkable,
} from './game/worldData';
import { renderOverworld } from './game/worldRenderer';

const ITEM_LABELS: Record<keyof Inventory, { ko: string; en: string }> = {
  capture_cube: { ko: '캡처 큐브', en: 'Capture Cube' },
  potion: { ko: '회복 포션', en: 'Heal Potion' },
  super_potion: { ko: '고급 회복 포션', en: 'Hi-Potion' },
  star_gelato: { ko: '별빛 젤라토', en: 'Starlight Gelato' },
};

const DESKTOP_VIEW = { w: 640, h: 400 };
const MOBILE_VIEW = { w: 416, h: 320 };

interface DialogueChoice {
  label: string;
  onSelect: () => void;
}

interface DialogueState {
  speaker: string;
  lines: string[];
  index: number;
  choices?: DialogueChoice[];
  onComplete?: () => void;
  autoAdvance?: boolean;
}

export default function App() {
  const [lang, setLang] = useState<Language>('ko');
  const [selectedStarter, setSelectedStarter] = useState<'leafkit' | 'emberpup' | 'droplette'>('leafkit');
  const [screen, setScreen] = useState<GameScreenState>('TITLE_MENU');
  const [muted, setMuted] = useState(false);
  const [bgmModalOpen, setBgmModalOpen] = useState(false);
  const [creditsModalOpen, setCreditsModalOpen] = useState(false);

  const [party, setParty] = useState<MonsterInstance[]>(() => [createMonster('leafkit', 5)]);
  const [pcBoxes, setPcBoxes] = useState<PcBoxes>(() => createEmptyPcBoxes());
  const [inventory, setInventory] = useState<Inventory>({
    capture_cube: 8,
    potion: 3,
    super_potion: 1,
    star_gelato: 1,
  });
  const [coins, setCoins] = useState(200);
  const [caughtSpecies, setCaughtSpecies] = useState<Set<string>>(() => new Set(['leafkit']));
  const [collectedPickups, setCollectedPickups] = useState<Set<string>>(() => new Set());
  const [claimedGifts, setClaimedGifts] = useState<Set<string>>(() => new Set());
  const [defeatedTamers, setDefeatedTamers] = useState<Set<string>>(() => new Set());
  const [hasArenaCrest, setHasArenaCrest] = useState<boolean>(false);
  const [earnedCrest, setEarnedCrest] = useState<{ ko: string; en: string }>({
    ko: '청람 배지',
    en: 'Azure Crest',
  });

  const [mapId, setMapId] = useState<MapId>('plaza');
  const [lastHealCenter, setLastHealCenter] = useState<'healstation' | 'azure_center'>('healstation');
  const [zoneTitle, setZoneTitle] = useState<string>('별빛마을 - 중앙 광장');
  const [locationBanner, setLocationBanner] = useState<{ key: number; title: string } | null>(null);
  const [mapFade, setMapFade] = useState(false);
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [battle, setBattle] = useState<BattleContext | null>(null);
  const [encounterFlash, setEncounterFlash] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [cooldownStepsUi, setCooldownStepsUi] = useState<number>(
    INITIAL_MAPS.plaza.encounterConfig.cooldownSteps
  );
  const [inspectedMonster, setInspectedMonster] = useState<{
    monster: MonsterInstance;
    isPartner?: boolean;
    caught?: boolean;
  } | null>(null);
  const [facingDoorPortal, setFacingDoorPortal] = useState<PortalTransition | null>(null);
  const [dialogueChoiceIdx, setDialogueChoiceIdx] = useState<number>(0);
  const [blackoutActive, setBlackoutActive] = useState<boolean>(false);
  const [isHealingAnim, setIsHealingAnim] = useState<boolean>(false);
  const [autoHealActive, setAutoHealActive] = useState<boolean>(false);
  const [autoHealTypedText, setAutoHealTypedText] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [canvasSize, setCanvasSize] = useState<{ w: number; h: number }>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? MOBILE_VIEW : DESKTOP_VIEW
  );

  // Title Screen, Starter Confirmation, Cutscene & Save/Load State
  const [savedGame, setSavedGame] = useState<SavedGameData | null>(() => loadSavedGame());
  const [hasActiveSession, setHasActiveSession] = useState<boolean>(false);
  const [titleChoiceIdx, setTitleChoiceIdx] = useState<number>(0); // 0 = 예, 1 = 아니요
  const [titleHintMsg, setTitleHintMsg] = useState<string | null>(null);
  const [starterConfirmOpen, setStarterConfirmOpen] = useState<boolean>(false);
  const [starterConfirmIdx, setStarterConfirmIdx] = useState<number>(0); // 0 = 예, 1 = 아니요
  const [starterFlash, setStarterFlash] = useState<boolean>(false);
  const [pendingStarterId, setPendingStarterId] = useState<'leafkit' | 'emberpup' | 'droplette'>(
    'leafkit'
  );
  const [screenFade, setScreenFade] = useState<boolean>(false);
  const [introCutsceneActive, setIntroCutsceneActive] = useState<boolean>(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blackoutLockRef = useRef<boolean>(false);
  const autoHealLockRef = useRef<boolean>(false);
  const autoHealTimersRef = useRef<number[]>([]);
  const healTimerRef = useRef<number | null>(null);
  const screenFadeTimerRef = useRef<number | null>(null);
  const canvasSizeRef = useRef(canvasSize);
  canvasSizeRef.current = canvasSize;
  const bannerTimerRef = useRef<number | null>(null);
  const battleInputRef = useRef<
    ((action: 'up' | 'down' | 'left' | 'right' | 'confirm' | 'cancel') => void) | null
  >(null);
  const pcInputRef = useRef<
    ((action: 'up' | 'down' | 'left' | 'right' | 'confirm' | 'cancel') => void) | null
  >(null);
  const sprites = getGen5Sprites();

  useEffect(() => {
    const syncViewportSize = () => {
      const next = window.innerWidth < 640 ? MOBILE_VIEW : DESKTOP_VIEW;
      setCanvasSize((prev) => (prev.w === next.w && prev.h === next.h ? prev : next));
    };
    const onFullscreenChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element };
      if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
        setIsExpanded(false);
      }
    };
    window.addEventListener('resize', syncViewportSize);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('resize', syncViewportSize);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  const toggleExpandFullscreen = useCallback(async () => {
    retroAudio.playBlip();
    const doc = document as Document & {
      webkitFullscreenElement?: Element;
      webkitExitFullscreen?: () => Promise<void>;
    };
    const fsEl = doc.fullscreenElement || doc.webkitFullscreenElement;
    if (fsEl) {
      try {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
      } catch {
        // ignore exit errors
      }
      setIsExpanded(false);
      return;
    }

    if (isExpanded) {
      setIsExpanded(false);
      return;
    }

    setIsExpanded(true);
    const target = rootRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> })
      | null;
    try {
      if (target?.requestFullscreen) {
        await target.requestFullscreen();
      } else if (target?.webkitRequestFullscreen) {
        await target.webkitRequestFullscreen();
      }
    } catch {
      // Embedded previews / iOS Safari may block Fullscreen API; keep clean expanded-view fallback active
    }
  }, [isExpanded]);

  const simRef = useRef({
    mapId: 'plaza' as MapId,
    tx: 16,
    ty: 14,
    x: 16,
    y: 14,
    startX: 16,
    startY: 14,
    targetX: 16,
    targetY: 14,
    moveProgress: 1,
    dir: 'up' as Direction,
    partnerX: 15,
    partnerY: 14,
    partnerStartX: 15,
    partnerStartY: 14,
    partnerTargetX: 15,
    partnerTargetY: 14,
    partnerDir: 'up' as Direction,
    roamingWilds: createInitialRoamingWilds(),
    healFlashAlpha: 0,
    encounterCooldownSteps: INITIAL_MAPS.plaza.encounterConfig.cooldownSteps,
    isTransitioning: false,
    keysDown: new Set<string>(),
  });

  const stateRef = useRef({
    screen,
    lang,
    dialogue,
    dialogueChoiceIdx,
    blackoutActive,
    isHealingAnim,
    autoHealActive,
    screenFade,
    introCutsceneActive,
    starterFlash,
    starterConfirmOpen,
    starterConfirmIdx,
    titleChoiceIdx,
    selectedStarter,
    hasActiveSession,
    collectedPickups,
    claimedGifts,
    defeatedTamers,
    caughtSpecies,
    party,
    pcBoxes,
    inventory,
    coins,
    hasArenaCrest,
    earnedCrest,
    lastHealCenter,
    bgmModalOpen,
    creditsModalOpen,
    encounterFlash,
    inspectedMonster,
  });
  stateRef.current = {
    screen,
    lang,
    dialogue,
    dialogueChoiceIdx,
    blackoutActive,
    isHealingAnim,
    autoHealActive,
    screenFade,
    introCutsceneActive,
    starterFlash,
    starterConfirmOpen,
    starterConfirmIdx,
    titleChoiceIdx,
    selectedStarter,
    hasActiveSession,
    collectedPickups,
    claimedGifts,
    defeatedTamers,
    caughtSpecies,
    party,
    pcBoxes,
    inventory,
    coins,
    hasArenaCrest,
    earnedCrest,
    lastHealCenter,
    bgmModalOpen,
    creditsModalOpen,
    encounterFlash,
    inspectedMonster,
  };

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const triggerBattle = useCallback(
    (ctx: BattleContext) => {
      const st = stateRef.current;
      if (st.encounterFlash || st.blackoutActive || st.isHealingAnim) return;
      const hasHealthy = st.party.some((m) => !isMonsterFainted(m));
      if (!hasHealthy) {
        showToast(
          st.lang === 'ko'
            ? '싸울 수 있는 포켓몬이 없습니다! 포켓몬 센터에서 회복해 주세요.'
            : 'No Pokémon can fight! Please heal at the Pokémon Center first.'
        );
        return;
      }
      retroAudio.playEncounter();
      setInspectedMonster(null);
      setEncounterFlash(true);
      simRef.current.keysDown.clear();
      setTimeout(() => {
        setEncounterFlash(false);
        setBattle(ctx);
        setScreen('BATTLE');
      }, 420);
    },
    [showToast]
  );

  const healWholeParty = useCallback(() => {
    retroAudio.playHealJingle();
    simRef.current.healFlashAlpha = 0.85;
    setParty((prev) => prev.map(healMonsterFull));
  }, []);

  const startCenterHealingCeremony = useCallback(
    (speaker: string) => {
      if (healTimerRef.current !== null) {
        window.clearTimeout(healTimerRef.current);
      }
      setDialogue(null);
      simRef.current.keysDown.clear();
      setIsHealingAnim(true);
      healWholeParty();

      healTimerRef.current = window.setTimeout(() => {
        simRef.current.healFlashAlpha = 0.65;
        healTimerRef.current = window.setTimeout(() => {
          setIsHealingAnim(false);
          healTimerRef.current = null;
          setDialogue({
            speaker,
            lines:
              stateRef.current.lang === 'ko'
                ? [
                    '기다려 주셔서 감사합니다!',
                    '모든 포켓몬이 건강해졌습니다!',
                    '또 이용해 주세요!',
                  ]
                : [
                    'Thank you for waiting!',
                    'We have restored your Pokémon to full health!',
                    'We hope to see you again!',
                  ],
            index: 0,
          });
        }, 900);
      }, 850);
    },
    [healWholeParty]
  );

  const clearAutoHealTimers = useCallback(() => {
    autoHealTimersRef.current.forEach((id) => window.clearTimeout(id));
    autoHealTimersRef.current = [];
  }, []);

  const startAutoBlackoutHealing = useCallback(
    (targetCenter: 'healstation' | 'azure_center') => {
      if (autoHealLockRef.current) return;
      autoHealLockRef.current = true;
      clearAutoHealTimers();
      simRef.current.keysDown.clear();
      setAutoHealActive(true);
      setAutoHealTypedText('');

      const centerMap = INITIAL_MAPS[targetCenter];
      const nurseNpc = centerMap.npcs.find((n) => n.isHealer);
      const curLang = stateRef.current.lang;
      const speaker = nurseNpc
        ? curLang === 'ko'
          ? nurseNpc.nameKo
          : nurseNpc.nameEn
        : curLang === 'ko'
        ? '포켓몬 센터 간호사'
        : 'Pokémon Center Nurse';

      const introLine =
        curLang === 'ko'
          ? '기절한 포켓몬을 치료해 줄게요!'
          : 'Let me heal your fainted Pokémon right away!';
      const finishLines =
        curLang === 'ko'
          ? [
              '기다려 주셔서 감사합니다!',
              '포켓몬들이 모두 건강해졌어요!',
              '앞으로도 즐거운 모험 되세요!',
            ]
          : [
              'Thank you for waiting!',
              'All of your Pokémon are completely healthy now!',
              'Have a wonderful adventure ahead!',
            ];

      const wait = (ms: number) =>
        new Promise<void>((resolve) => {
          const id = window.setTimeout(resolve, ms);
          autoHealTimersRef.current.push(id);
        });

      const showTypedDialogue = async (lines: string[], idx: number, holdMs: number) => {
        if (!autoHealLockRef.current) return;
        const full = lines[idx];
        setAutoHealTypedText('');
        setDialogue({
          speaker,
          lines,
          index: idx,
          autoAdvance: true,
        });
        for (let i = 1; i <= full.length; i++) {
          if (!autoHealLockRef.current) return;
          setAutoHealTypedText(full.slice(0, i));
          await wait(42);
        }
        if (!autoHealLockRef.current) return;
        await wait(holdMs);
      };

      const run = async () => {
        // Brief pause after center fade-in so the player sees the Nurse clearly
        await wait(320);
        if (!autoHealLockRef.current) return;

        // 1. Nurse automatically greets & starts treatment without Yes/No prompt
        await showTypedDialogue([introLine], 0, 1700);
        if (!autoHealLockRef.current) return;

        // 2. Run existing free full-party healing animation & jingle (HP, PP, fainted & all status restored)
        setDialogue(null);
        setAutoHealTypedText('');
        setIsHealingAnim(true);
        healWholeParty();

        await wait(850);
        if (!autoHealLockRef.current) return;
        simRef.current.healFlashAlpha = 0.65;

        await wait(900);
        if (!autoHealLockRef.current) return;
        setIsHealingAnim(false);

        // 3. Nurse automatically delivers completion lines with typewriter effect & ~1.7s pauses
        for (let i = 0; i < finishLines.length; i++) {
          if (!autoHealLockRef.current) return;
          await showTypedDialogue(finishLines, i, i === finishLines.length - 1 ? 1800 : 1700);
        }
        if (!autoHealLockRef.current) return;

        // 4. Close dialogue automatically and restore free movement & menu controls
        setDialogue(null);
        setAutoHealTypedText('');
        setAutoHealActive(false);
        autoHealLockRef.current = false;
        blackoutLockRef.current = false;
      };

      void run();
    },
    [clearAutoHealTimers, healWholeParty]
  );

  useEffect(() => {
    return () => {
      if (healTimerRef.current !== null) {
        window.clearTimeout(healTimerRef.current);
      }
      if (screenFadeTimerRef.current !== null) {
        window.clearTimeout(screenFadeTimerRef.current);
      }
      clearAutoHealTimers();
      autoHealLockRef.current = false;
      retroAudio.stopBgm();
    };
  }, [clearAutoHealTimers]);

  useEffect(() => {
    void retroAudio.hydrateCustomBgm();
  }, []);

  const isChampionBattle = screen === 'BATTLE' && Boolean(battle?.isArenaMaster);

  // Non-overlapping area & battle BGM manager (0.5s smooth location fades + snappy battle entry)
  useEffect(() => {
    const isGymInterior =
      mapId === 'arena' || mapId.includes('arena') || mapId.includes('gym');
    let targetTrack: BgmTrack = 'none';
    if (
      blackoutActive ||
      introCutsceneActive ||
      screen === 'TITLE_MENU' ||
      screen === 'STARTER_SELECT' ||
      screen === 'GAME_CLEAR'
    ) {
      targetTrack = 'none';
    } else if (screen === 'BATTLE') {
      targetTrack = isChampionBattle ? 'champion' : 'battle';
    } else if (mapId === 'healstation' || mapId === 'azure_center') {
      targetTrack = 'center';
    } else if (isGymInterior) {
      targetTrack = 'arena';
    } else if (mapId === 'cave') {
      targetTrack = 'cave';
    } else if (mapId === 'house' || mapId === 'house_2f') {
      targetTrack = 'house';
    } else if (
      mapId === 'azure_house' ||
      mapId === 'itemshop' ||
      mapId === 'azure_shop' ||
      mapId === 'cafe'
    ) {
      targetTrack = 'building';
    } else if (mapId === 'plaza' || mapId === 'azure') {
      targetTrack = 'plaza';
    } else if (mapId === 'route1') {
      targetTrack = 'grassland';
    } else {
      targetTrack = 'plaza';
    }
    retroAudio.playBgm(targetTrack);
  }, [screen, mapId, isChampionBattle, blackoutActive, introCutsceneActive]);

  const persistCurrentProgress = useCallback(() => {
    const st = stateRef.current;
    if (!st.hasActiveSession || st.party.length === 0) return;
    const sim = simRef.current;
    const payload: SavedGameData = {
      version: 1,
      selectedStarter: st.selectedStarter,
      party: st.party,
      pcBoxes: st.pcBoxes,
      inventory: st.inventory,
      coins: st.coins,
      caughtSpecies: Array.from(st.caughtSpecies),
      collectedPickups: Array.from(st.collectedPickups),
      claimedGifts: Array.from(st.claimedGifts),
      defeatedTamers: Array.from(st.defeatedTamers),
      hasArenaCrest: st.hasArenaCrest,
      earnedCrest: st.earnedCrest,
      lastHealCenter: st.lastHealCenter,
      mapId: sim.mapId,
      tx: sim.tx,
      ty: sim.ty,
      dir: sim.dir,
      partnerX: sim.partnerX,
      partnerY: sim.partnerY,
      partnerDir: sim.partnerDir,
      savedAt: Date.now(),
    };
    writeSavedGame(payload);
    setSavedGame(payload);
  }, []);

  // Auto-save whenever core game progression state updates during an active adventure
  useEffect(() => {
    if (!hasActiveSession || screen === 'TITLE_MENU' || screen === 'STARTER_SELECT') return;
    persistCurrentProgress();
  }, [
    hasActiveSession,
    screen,
    party,
    pcBoxes,
    inventory,
    coins,
    mapId,
    lastHealCenter,
    caughtSpecies,
    collectedPickups,
    claimedGifts,
    defeatedTamers,
    hasArenaCrest,
    earnedCrest,
    selectedStarter,
    persistCurrentProgress,
  ]);

  const transitionWithFade = useCallback((onMidpoint: () => void) => {
    if (screenFadeTimerRef.current !== null) {
      window.clearTimeout(screenFadeTimerRef.current);
    }
    simRef.current.keysDown.clear();
    setScreenFade(true);
    screenFadeTimerRef.current = window.setTimeout(() => {
      onMidpoint();
      screenFadeTimerRef.current = window.setTimeout(() => {
        setScreenFade(false);
        screenFadeTimerRef.current = null;
      }, 80);
    }, 340);
  }, []);

  const triggerLocationBanner = useCallback((title: string) => {
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    setLocationBanner({ key: Date.now(), title });
    bannerTimerRef.current = window.setTimeout(() => {
      setLocationBanner(null);
      bannerTimerRef.current = null;
    }, 2300);
  }, []);

  const performPortalTransition = useCallback(
    (portal: PortalTransition) => {
      const sim = simRef.current;
      if (sim.isTransitioning) return;
      sim.isTransitioning = true;
      sim.keysDown.clear();
      setFacingDoorPortal(null);
      retroAudio.playDoor();
      setMapFade(true);

      window.setTimeout(() => {
        const nextMap = INITIAL_MAPS[portal.targetMap];
        sim.mapId = portal.targetMap;
        sim.tx = portal.targetX;
        sim.ty = portal.targetY;
        sim.x = portal.targetX;
        sim.y = portal.targetY;
        sim.startX = portal.targetX;
        sim.startY = portal.targetY;
        sim.targetX = portal.targetX;
        sim.targetY = portal.targetY;
        sim.moveProgress = 1;
        sim.dir = portal.targetDir;

        const backDx = portal.targetDir === 'left' ? 1 : portal.targetDir === 'right' ? -1 : 0;
        const backDy = portal.targetDir === 'up' ? 1 : portal.targetDir === 'down' ? -1 : 0;
        const px = portal.targetX + backDx;
        const py = portal.targetY + backDy;
        const partnerOk = isTileWalkable(nextMap, px, py);
        sim.partnerX = partnerOk ? px : portal.targetX;
        sim.partnerY = partnerOk ? py : portal.targetY;
        sim.partnerStartX = sim.partnerX;
        sim.partnerStartY = sim.partnerY;
        sim.partnerTargetX = sim.partnerX;
        sim.partnerTargetY = sim.partnerY;
        sim.partnerDir = portal.targetDir;

        const nextZone = getZoneName(nextMap, portal.targetX, portal.targetY, stateRef.current.lang);
        sim.encounterCooldownSteps = nextMap.encounterConfig.cooldownSteps;
        setCooldownStepsUi(nextMap.encounterConfig.cooldownSteps);
        setInspectedMonster(null);
        if (portal.targetMap === 'healstation' || portal.targetMap === 'azure_center') {
          stateRef.current.lastHealCenter = portal.targetMap;
          setLastHealCenter(portal.targetMap);
        }
        setMapId(portal.targetMap);
        setZoneTitle(nextZone);
        triggerLocationBanner(nextZone);

        window.setTimeout(() => {
          setMapFade(false);
          sim.isTransitioning = false;
        }, 120);
      }, 170);
    },
    [triggerLocationBanner]
  );

  const initializeNewGameBedroom = useCallback((starterId: 'leafkit' | 'emberpup' | 'droplette') => {
    const firstMon = createMonster(starterId, 5);
    const freshInventory: Inventory = {
      capture_cube: 8,
      potion: 3,
      super_potion: 1,
      star_gelato: 1,
    };
    const emptyBoxes = createEmptyPcBoxes();
    setSelectedStarter(starterId);
    setParty([firstMon]);
    setPcBoxes(emptyBoxes);
    setInventory(freshInventory);
    setCoins(200);
    setCaughtSpecies(new Set([starterId]));
    setCollectedPickups(new Set());
    setClaimedGifts(new Set());
    setDefeatedTamers(new Set());
    setHasArenaCrest(false);
    setEarnedCrest({ ko: '청람 배지', en: 'Azure Crest' });
    setDialogue(null);
    setDialogueChoiceIdx(0);
    setBlackoutActive(false);
    blackoutLockRef.current = false;
    clearAutoHealTimers();
    autoHealLockRef.current = false;
    setAutoHealActive(false);
    setAutoHealTypedText('');
    setIsHealingAnim(false);
    setBattle(null);
    setInspectedMonster(null);
    setFacingDoorPortal(null);
    setMapId('house_2f');
    stateRef.current.lastHealCenter = 'healstation';
    setLastHealCenter('healstation');
    const initialCooldown = INITIAL_MAPS.house_2f.encounterConfig.cooldownSteps;
    setCooldownStepsUi(initialCooldown);
    const roomZone = getZoneName(INITIAL_MAPS.house_2f, 2, 3, stateRef.current.lang);
    setZoneTitle(roomZone);

    // Spawn player right beside the bed (bed is at (1,2)-(1,3)) in 2F Bedroom
    simRef.current = {
      mapId: 'house_2f',
      tx: 2,
      ty: 3,
      x: 2,
      y: 3,
      startX: 2,
      startY: 3,
      targetX: 2,
      targetY: 3,
      moveProgress: 1,
      dir: 'down',
      partnerX: 2,
      partnerY: 4,
      partnerStartX: 2,
      partnerStartY: 4,
      partnerTargetX: 2,
      partnerTargetY: 4,
      partnerDir: 'down',
      roamingWilds: createInitialRoamingWilds(),
      healFlashAlpha: 0,
      encounterCooldownSteps: initialCooldown,
      isTransitioning: false,
      keysDown: new Set<string>(),
    };

    const initialSave: SavedGameData = {
      version: 1,
      selectedStarter: starterId,
      party: [firstMon],
      pcBoxes: emptyBoxes,
      inventory: freshInventory,
      coins: 200,
      caughtSpecies: [starterId],
      collectedPickups: [],
      claimedGifts: [],
      defeatedTamers: [],
      hasArenaCrest: false,
      earnedCrest: { ko: '청람 배지', en: 'Azure Crest' },
      lastHealCenter: 'healstation',
      mapId: 'house_2f',
      tx: 2,
      ty: 3,
      dir: 'down',
      partnerX: 2,
      partnerY: 4,
      partnerDir: 'down',
      savedAt: Date.now(),
    };
    writeSavedGame(initialSave);
    setSavedGame(initialSave);
    setHasActiveSession(true);
    setScreen('OVERWORLD');
  }, []);

  const confirmStarterSelection = useCallback(
    (starterId: 'leafkit' | 'emberpup' | 'droplette') => {
      if (stateRef.current.starterFlash || stateRef.current.introCutsceneActive) return;
      retroAudio.playStarterCry(starterId);
      setPendingStarterId(starterId);
      setStarterConfirmOpen(false);
      setStarterFlash(true);
      simRef.current.keysDown.clear();
      window.setTimeout(() => {
        setStarterFlash(false);
        setIntroCutsceneActive(true);
      }, 450);
    },
    []
  );

  const handleIntroSetupRoom = useCallback(() => {
    initializeNewGameBedroom(pendingStarterId);
  }, [initializeNewGameBedroom, pendingStarterId]);

  const handleIntroComplete = useCallback(() => {
    setIntroCutsceneActive(false);
    const roomZone = getZoneName(INITIAL_MAPS.house_2f, 2, 3, stateRef.current.lang);
    triggerLocationBanner(roomZone);
  }, [triggerLocationBanner]);

  const loadSavedAdventure = useCallback(
    (save: SavedGameData) => {
      if (stateRef.current.screenFade || stateRef.current.introCutsceneActive) return;
      retroAudio.playConfirmChime();
      transitionWithFade(() => {
        const targetMap = INITIAL_MAPS[save.mapId] ? save.mapId : 'house_2f';
        const mapObj = INITIAL_MAPS[targetMap];
        const safeX = Math.max(1, Math.min(mapObj.width - 2, save.tx));
        const safeY = Math.max(1, Math.min(mapObj.height - 2, save.ty));
        const safePx = Math.max(1, Math.min(mapObj.width - 2, save.partnerX));
        const safePy = Math.max(1, Math.min(mapObj.height - 2, save.partnerY));

        setSelectedStarter(save.selectedStarter);
        setParty(save.party.slice(0, MAX_PARTY_SIZE));
        setPcBoxes(normalizePcBoxes(save.pcBoxes));
        setInventory(save.inventory);
        setCoins(save.coins);
        setCaughtSpecies(new Set(save.caughtSpecies));
        setCollectedPickups(new Set(save.collectedPickups));
        setClaimedGifts(new Set(save.claimedGifts));
        setDefeatedTamers(new Set(save.defeatedTamers));
        setHasArenaCrest(save.hasArenaCrest);
        setEarnedCrest(save.earnedCrest || { ko: '청람 배지', en: 'Azure Crest' });
        setDialogue(null);
        setDialogueChoiceIdx(0);
        setBlackoutActive(false);
        blackoutLockRef.current = false;
        clearAutoHealTimers();
        autoHealLockRef.current = false;
        setAutoHealActive(false);
        setAutoHealTypedText('');
        setIsHealingAnim(false);
        setBattle(null);
        setInspectedMonster(null);
        setFacingDoorPortal(null);
        const restoredHealCenter =
          save.lastHealCenter === 'azure_center' ? 'azure_center' : 'healstation';
        stateRef.current.lastHealCenter = restoredHealCenter;
        setLastHealCenter(restoredHealCenter);
        setMapId(targetMap);
        const cd = mapObj.encounterConfig.cooldownSteps;
        setCooldownStepsUi(cd);
        const restoredZone = getZoneName(mapObj, safeX, safeY, stateRef.current.lang);
        setZoneTitle(restoredZone);

        simRef.current = {
          mapId: targetMap,
          tx: safeX,
          ty: safeY,
          x: safeX,
          y: safeY,
          startX: safeX,
          startY: safeY,
          targetX: safeX,
          targetY: safeY,
          moveProgress: 1,
          dir: save.dir || 'down',
          partnerX: safePx,
          partnerY: safePy,
          partnerStartX: safePx,
          partnerStartY: safePy,
          partnerTargetX: safePx,
          partnerTargetY: safePy,
          partnerDir: save.partnerDir || save.dir || 'down',
          roamingWilds: createInitialRoamingWilds(),
          healFlashAlpha: 0,
          encounterCooldownSteps: cd,
          isTransitioning: false,
          keysDown: new Set<string>(),
        };

        setHasActiveSession(true);
        setScreen('OVERWORLD');
        triggerLocationBanner(restoredZone);
      });
    },
    [transitionWithFade, triggerLocationBanner]
  );

  const handleTitleDecision = useCallback(
    (startAdventure: boolean) => {
      if (stateRef.current.screenFade || stateRef.current.introCutsceneActive) return;
      if (startAdventure) {
        retroAudio.playConfirmChime();
        setTitleHintMsg(null);
        transitionWithFade(() => {
          setStarterConfirmOpen(false);
          setStarterConfirmIdx(0);
          setScreen('STARTER_SELECT');
        });
      } else {
        retroAudio.playBlip();
        setTitleHintMsg(
          stateRef.current.lang === 'ko'
            ? "준비가 되면 언제든 '예'를 눌러 모험을 시작하세요!"
            : "Whenever you're ready, choose 'Yes' to begin your adventure!"
        );
      }
    },
    [transitionWithFade]
  );

  const inspectOnDemand = useCallback(() => {
    const st = stateRef.current;
    if (st.screen !== 'OVERWORLD' || st.encounterFlash) return;

    retroAudio.playBlip();
    if (st.inspectedMonster) {
      setInspectedMonster(null);
      return;
    }

    const sim = simRef.current;
    const dx = sim.dir === 'left' ? -1 : sim.dir === 'right' ? 1 : 0;
    const dy = sim.dir === 'up' ? -1 : sim.dir === 'down' ? 1 : 0;
    const fx = sim.tx + dx;
    const fy = sim.ty + dy;

    const facingWild = sim.roamingWilds.find(
      (rw) => rw.mapId === sim.mapId && rw.x === fx && rw.y === fy
    );
    if (facingWild) {
      setInspectedMonster({
        monster: createMonster(facingWild.speciesId, facingWild.level),
        caught: st.caughtSpecies.has(facingWild.speciesId),
      });
      return;
    }

    if (st.party[0]) {
      setInspectedMonster({
        monster: st.party[0],
        isPartner: true,
        caught: true,
      });
    }
  }, []);

  const handleInteract = useCallback(() => {
    const st = stateRef.current;
    if (
      st.screen !== 'OVERWORLD' ||
      st.encounterFlash ||
      st.blackoutActive ||
      st.isHealingAnim ||
      st.autoHealActive ||
      st.screenFade ||
      st.introCutsceneActive
    ) {
      return;
    }

    if (st.inspectedMonster) {
      retroAudio.playBlip();
      setInspectedMonster(null);
      return;
    }

    if (st.dialogue) {
      const onLastLine = st.dialogue.index + 1 >= st.dialogue.lines.length;
      if (onLastLine && st.dialogue.choices && st.dialogue.choices.length > 0) {
        const picked = st.dialogue.choices[st.dialogueChoiceIdx] || st.dialogue.choices[0];
        retroAudio.playBlip();
        picked.onSelect();
        return;
      }
      retroAudio.playBlip();
      if (!onLastLine) {
        setDialogue({ ...st.dialogue, index: st.dialogue.index + 1 });
      } else {
        const doneCb = st.dialogue.onComplete;
        setDialogue(null);
        if (doneCb) doneCb();
      }
      return;
    }

    const sim = simRef.current;
    const map = INITIAL_MAPS[sim.mapId];
    const dx = sim.dir === 'left' ? -1 : sim.dir === 'right' ? 1 : 0;
    const dy = sim.dir === 'up' ? -1 : sim.dir === 'down' ? 1 : 0;
    const fx = sim.tx + dx;
    const fy = sim.ty + dy;
    const fx2 = sim.tx + dx * 2;
    const fy2 = sim.ty + dy * 2;

    const doorPortal = map.portals.find((p) => p.isDoor && p.x === fx && p.y === fy);
    if (doorPortal) {
      performPortalTransition(doorPortal);
      return;
    }

    const tileAhead = map.tiles[fy]?.[fx];
    const canTalkAcrossCounter =
      tileAhead === 'counter' || tileAhead === 'heal_pad' || tileAhead === 'wall_station';

    const npc: NpcEntity | undefined =
      map.npcs.find((n) => n.x === fx && n.y === fy) ||
      (canTalkAcrossCounter ? map.npcs.find((n) => n.x === fx2 && n.y === fy2) : undefined);

    if (npc) {
      retroAudio.playBlip();
      const speaker = st.lang === 'ko' ? npc.nameKo : npc.nameEn;

      if (npc.isHealer) {
        if (sim.mapId === 'healstation' || sim.mapId === 'azure_center') {
          stateRef.current.lastHealCenter = sim.mapId;
          setLastHealCenter(sim.mapId);
        }
        const healerLines =
          st.lang === 'ko'
            ? npc.dialogueKo.length > 0
              ? npc.dialogueKo
              : ['안녕하세요! 포켓몬 센터입니다.', '포켓몬을 회복시켜 드릴까요?']
            : npc.dialogueEn.length > 0
            ? npc.dialogueEn
            : [
                'Hello! Welcome to the Pokémon Center.',
                'Would you like me to restore your Pokémon to full health?',
              ];
        setDialogueChoiceIdx(0);
        setDialogue({
          speaker,
          lines: healerLines,
          index: 0,
          choices: [
            {
              label: st.lang === 'ko' ? '예' : 'Yes',
              onSelect: () => startCenterHealingCeremony(speaker),
            },
            {
              label: st.lang === 'ko' ? '아니요' : 'No',
              onSelect: () => setDialogue(null),
            },
          ],
        });
        return;
      }

      if (npc.isShopkeeper) {
        setDialogue({
          speaker,
          lines: st.lang === 'ko' ? npc.dialogueKo : npc.dialogueEn,
          index: 0,
          onComplete: () => setScreen('SHOP_MODAL'),
        });
        return;
      }

      if (npc.givesGiftItem) {
        const gift = npc.givesGiftItem;
        const itemLabel = ITEM_LABELS[gift.itemId];
        if (!st.claimedGifts.has(npc.id)) {
          setDialogue({
            speaker,
            lines: st.lang === 'ko' ? npc.dialogueKo : npc.dialogueEn,
            index: 0,
            onComplete: () => {
              retroAudio.playPickup();
              setClaimedGifts((prev) => new Set(prev).add(npc.id));
              setInventory((prev) => ({
                ...prev,
                [gift.itemId]: prev[gift.itemId] + gift.amount,
              }));
              showToast(
                st.lang === 'ko'
                  ? `${itemLabel.ko} ${gift.amount}개를 받았다!`
                  : `Received ${gift.amount} ${itemLabel.en}${gift.amount > 1 ? 's' : ''}!`
              );
            },
          });
        } else {
          setDialogue({
            speaker,
            lines:
              st.lang === 'ko'
                ? [
                    `방금 드린 ${itemLabel.ko}은(는) 유용하게 쓰고 계신가요? 즐거운 아스트리아 모험 되세요!`,
                  ]
                : [
                    `Hope those ${itemLabel.en}s help on your journey! Enjoy exploring Starlight Town!`,
                  ],
            index: 0,
          });
        }
        return;
      }

      if (npc.isTamer && !st.defeatedTamers.has(npc.id)) {
        setDialogue({
          speaker,
          lines: st.lang === 'ko' ? npc.dialogueKo : npc.dialogueEn,
          index: 0,
          onComplete: () => {
            const team = (npc.tamerTeam || []).map((t) => createMonster(t.speciesId, t.level));
            triggerBattle({
              kind: 'tamer',
              isArenaMaster: npc.isArenaMaster,
              crestNameKo: npc.crestNameKo,
              crestNameEn: npc.crestNameEn,
              tamerId: npc.id,
              tamerNameEn: npc.nameEn,
              tamerNameKo: npc.nameKo,
              enemyTeam: team,
              enemyIndex: 0,
              rewardCoins: npc.rewardCoins || 350,
            });
          },
        });
        return;
      }

      const postLines =
        npc.isTamer && st.defeatedTamers.has(npc.id)
          ? npc.isArenaMaster
            ? st.lang === 'ko'
              ? [
                  '청람 배지를 거머쥔 챔피언답게 정말 눈부신 실력이었어! 앞으로도 파트너 포켓몬과 함께 아스트리아 대륙을 자유롭게 모험해 줘.',
                ]
              : [
                  'You truly shine like a Hall of Legends Champion! Keep exploring Astria alongside your partner Pokémon!',
                ]
            : npc.id === 'tamer_yuna'
            ? st.lang === 'ko'
              ? [
                  '대단한 실력이야! 이대로 서쪽 청람시티 아스트랄 아레나 마스터에게도 꼭 도전해 봐!',
                ]
              : [
                  'Awesome battle! Head west into Azure City and challenge the Astral Arena next!',
                ]
            : st.lang === 'ko'
            ? [
                '정말 인상적인 대결이었어. 서쪽 산들바람 들판길을 지나 청람시티 아레나에도 도전해 봐!',
              ]
            : [
                'Impressive match! Travel west along Breezy Meadow Trail to challenge the Azure City Arena!',
              ]
          : st.lang === 'ko'
          ? npc.dialogueKo
          : npc.dialogueEn;

      setDialogue({ speaker, lines: postLines, index: 0 });
      return;
    }

    const pickup = map.pickups.find(
      (p) => p.x === fx && p.y === fy && !st.collectedPickups.has(p.id)
    );
    if (pickup) {
      if (pickup.kind === 'terminal') {
        retroAudio.playConfirmChime();
        setDialogue({
          speaker:
            st.lang === 'ko'
              ? pickup.titleKo || '포켓몬 센터 PC'
              : pickup.titleEn || 'Pokémon Center PC',
          lines:
            st.lang === 'ko'
              ? ['PC의 전원을 켰다!', '포켓몬 보관 시스템에 접속했다!']
              : ['Turned on the PC!', 'Accessed the Pokémon Storage System!'],
          index: 0,
          onComplete: () => {
            retroAudio.playBlip();
            setScreen('PC_MODAL');
          },
        });
      } else if (pickup.kind === 'sign') {
        retroAudio.playBlip();
        const extraChampSuffix =
          pickup.id === 'arena_statue_plaque' && st.hasArenaCrest
            ? st.lang === 'ko'
              ? ', 테이머 (당신 ★)'
              : ', Tamer (YOU ★)'
            : '';
        setDialogue({
          speaker:
            st.lang === 'ko'
              ? pickup.titleKo || '지역 안내판'
              : pickup.titleEn || 'Area Directory',
          lines: [`${st.lang === 'ko' ? pickup.textKo : pickup.textEn}${extraChampSuffix}`],
          index: 0,
        });
      } else if (pickup.itemId) {
        retroAudio.playPickup();
        const itemKey = pickup.itemId;
        const amt = pickup.amount || 1;
        setInventory((prev) => ({ ...prev, [itemKey]: prev[itemKey] + amt }));
        setCollectedPickups((prev) => new Set(prev).add(pickup.id));
        setDialogue({
          speaker: st.lang === 'ko' ? '아이템 발견' : 'Item Found',
          lines: [st.lang === 'ko' ? pickup.textKo : pickup.textEn],
          index: 0,
        });
      }
    }
  }, [performPortalTransition, showToast, startCenterHealingCeremony, triggerBattle]);

  const cycleStarter = useCallback((delta: -1 | 1) => {
    const order: ('leafkit' | 'emberpup' | 'droplette')[] = ['leafkit', 'emberpup', 'droplette'];
    retroAudio.playBlip();
    setSelectedStarter((prev) => order[(order.indexOf(prev) + delta + order.length) % order.length]);
  }, []);

  const handleActionA = useCallback(() => {
    const st = stateRef.current;
    if (
      st.bgmModalOpen ||
      st.creditsModalOpen ||
      st.blackoutActive ||
      st.isHealingAnim ||
      st.autoHealActive ||
      st.screenFade ||
      st.introCutsceneActive ||
      st.starterFlash
    ) {
      return;
    }
    if (st.screen === 'TITLE_MENU') {
      handleTitleDecision(st.titleChoiceIdx === 0);
      return;
    }
    if (st.screen === 'STARTER_SELECT') {
      if (st.starterConfirmOpen) {
        if (st.starterConfirmIdx === 0) {
          confirmStarterSelection(st.selectedStarter);
        } else {
          retroAudio.playBlip();
          setStarterConfirmOpen(false);
        }
      } else {
        retroAudio.playBlip();
        setStarterConfirmIdx(0);
        setStarterConfirmOpen(true);
      }
      return;
    }
    if (st.screen === 'BATTLE') {
      battleInputRef.current?.('confirm');
      return;
    }
    if (st.screen === 'PC_MODAL') {
      pcInputRef.current?.('confirm');
      return;
    }
    if (st.screen === 'GAME_CLEAR') {
      retroAudio.playBlip();
      setScreen('OVERWORLD');
      return;
    }
    handleInteract();
  }, [confirmStarterSelection, handleInteract, handleTitleDecision]);

  const handleActionB = useCallback(() => {
    const st = stateRef.current;
    if (st.creditsModalOpen) {
      retroAudio.playBlip();
      setCreditsModalOpen(false);
      return;
    }
    if (
      st.bgmModalOpen ||
      st.blackoutActive ||
      st.isHealingAnim ||
      st.autoHealActive ||
      st.screenFade ||
      st.introCutsceneActive ||
      st.starterFlash
    ) {
      return;
    }
    if (st.screen === 'STARTER_SELECT') {
      if (st.starterConfirmOpen) {
        retroAudio.playBlip();
        setStarterConfirmOpen(false);
      }
      return;
    }
    if (st.screen === 'BATTLE') {
      battleInputRef.current?.('cancel');
      return;
    }
    if (st.screen === 'PC_MODAL') {
      pcInputRef.current?.('cancel');
      return;
    }
    if (st.inspectedMonster) {
      retroAudio.playBlip();
      setInspectedMonster(null);
      return;
    }
    if (st.screen === 'MENU_MODAL' || st.screen === 'SHOP_MODAL') {
      retroAudio.playBlip();
      setScreen('OVERWORLD');
      return;
    }
    if (st.screen === 'OVERWORLD') {
      if (st.dialogue) {
        const onLastLine = st.dialogue.index + 1 >= st.dialogue.lines.length;
        if (onLastLine && st.dialogue.choices && st.dialogue.choices.length > 0) {
          retroAudio.playBlip();
          st.dialogue.choices[st.dialogue.choices.length - 1].onSelect();
          return;
        }
        handleInteract();
        return;
      }
      retroAudio.playBlip();
      setScreen('MENU_MODAL');
    }
  }, [handleInteract]);

  const handleDirectionInput = useCallback(
    (dir: Direction, pressed: boolean) => {
      const keyMap: Record<Direction, string> = {
        up: 'arrowup',
        down: 'arrowdown',
        left: 'arrowleft',
        right: 'arrowright',
      };
      const mapped = keyMap[dir];
      if (pressed) {
        const st = stateRef.current;
        if (
          st.bgmModalOpen ||
          st.creditsModalOpen ||
          st.blackoutActive ||
          st.isHealingAnim ||
          st.autoHealActive ||
          st.screenFade ||
          st.introCutsceneActive ||
          st.starterFlash
        ) {
          return;
        }
        if (st.screen === 'TITLE_MENU') {
          if (dir === 'left' || dir === 'right' || dir === 'up' || dir === 'down') {
            retroAudio.playBlip();
            setTitleChoiceIdx((prev) => (prev === 0 ? 1 : 0));
          }
          return;
        }
        if (st.screen === 'STARTER_SELECT') {
          if (st.starterConfirmOpen) {
            if (dir === 'left' || dir === 'right' || dir === 'up' || dir === 'down') {
              retroAudio.playBlip();
              setStarterConfirmIdx((prev) => (prev === 0 ? 1 : 0));
            }
          } else if (dir === 'left' || dir === 'right') {
            cycleStarter(dir === 'left' ? -1 : 1);
          }
          return;
        }
        if (
          st.screen === 'OVERWORLD' &&
          st.dialogue &&
          st.dialogue.choices &&
          st.dialogue.index + 1 >= st.dialogue.lines.length &&
          (dir === 'up' || dir === 'down')
        ) {
          retroAudio.playBlip();
          const len = st.dialogue.choices.length;
          setDialogueChoiceIdx((prev) => (prev + (dir === 'down' ? 1 : -1) + len) % len);
          return;
        }
        simRef.current.keysDown.add(mapped);
        if (st.screen === 'BATTLE') {
          battleInputRef.current?.(dir);
        } else if (st.screen === 'PC_MODAL') {
          pcInputRef.current?.(dir);
        }
      } else {
        simRef.current.keysDown.delete(mapped);
      }
    },
    [cycleStarter]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }

      const st = stateRef.current;
      if (
        st.bgmModalOpen ||
        st.creditsModalOpen ||
        st.blackoutActive ||
        st.isHealingAnim ||
        st.autoHealActive ||
        st.screenFade ||
        st.introCutsceneActive ||
        st.starterFlash
      ) {
        return;
      }

      if (st.screen === 'BATTLE' || st.screen === 'PC_MODAL') {
        return;
      }

      if (st.screen === 'TITLE_MENU') {
        if (key === 'arrowleft' || key === 'a' || key === 'arrowright' || key === 'd') {
          retroAudio.playBlip();
          setTitleChoiceIdx((prev) => (prev === 0 ? 1 : 0));
          return;
        }
        if (key === ' ' || key === 'enter') {
          handleActionA();
          return;
        }
        return;
      }

      if (st.screen === 'STARTER_SELECT') {
        if (st.starterConfirmOpen) {
          if (key === 'arrowleft' || key === 'a' || key === 'arrowright' || key === 'd') {
            retroAudio.playBlip();
            setStarterConfirmIdx((prev) => (prev === 0 ? 1 : 0));
            return;
          }
          if (key === 'escape' || key === 'b') {
            retroAudio.playBlip();
            setStarterConfirmOpen(false);
            return;
          }
          if (key === ' ' || key === 'enter') {
            handleActionA();
            return;
          }
          return;
        }

        if (key === 'arrowleft' || key === 'a') {
          cycleStarter(-1);
          return;
        }
        if (key === 'arrowright' || key === 'd') {
          cycleStarter(1);
          return;
        }
        if (key === ' ' || key === 'enter') {
          handleActionA();
          return;
        }
        return;
      }

      if (
        st.screen === 'OVERWORLD' &&
        st.dialogue &&
        st.dialogue.choices &&
        st.dialogue.index + 1 >= st.dialogue.lines.length
      ) {
        if (key === 'arrowup' || key === 'w') {
          retroAudio.playBlip();
          const len = st.dialogue.choices.length;
          setDialogueChoiceIdx((prev) => (prev - 1 + len) % len);
          return;
        }
        if (key === 'arrowdown' || key === 's') {
          retroAudio.playBlip();
          const len = st.dialogue.choices.length;
          setDialogueChoiceIdx((prev) => (prev + 1) % len);
          return;
        }
      }

      if (key === 'escape') {
        if (st.dialogue && st.dialogue.choices && st.dialogue.index + 1 >= st.dialogue.lines.length) {
          retroAudio.playBlip();
          st.dialogue.choices[st.dialogue.choices.length - 1].onSelect();
          return;
        }
        if (st.inspectedMonster) {
          setInspectedMonster(null);
          return;
        }
        if (st.screen === 'MENU_MODAL' || st.screen === 'SHOP_MODAL') {
          setScreen('OVERWORLD');
        }
        return;
      }

      if (
        (key === 'b' || key === 'm') &&
        (st.screen === 'OVERWORLD' || st.screen === 'MENU_MODAL')
      ) {
        handleActionB();
        return;
      }

      if (key === 'i' && st.screen === 'OVERWORLD') {
        inspectOnDemand();
        return;
      }

      if (key === ' ' || key === 'enter') {
        handleActionA();
        return;
      }

      simRef.current.keysDown.add(key);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keysDown.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [cycleStarter, handleActionA, handleActionB, inspectOnDemand]);

  useEffect(() => {
    const sim = simRef.current;
    const map = INITIAL_MAPS[mapId];
    setZoneTitle(getZoneName(map, sim.tx, sim.ty, lang));
  }, [lang, mapId]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const stepLoop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const sim = simRef.current;
      const st = stateRef.current;
      const map = INITIAL_MAPS[sim.mapId];

      if (sim.healFlashAlpha > 0) {
        sim.healFlashAlpha = Math.max(0, sim.healFlashAlpha - dt * 1.6);
      }

      if (st.screen === 'OVERWORLD' || st.screen === 'TITLE_MENU') {
        for (const rw of sim.roamingWilds) {
          if (rw.mapId !== sim.mapId) continue;
          rw.moveTimer -= dt;
          if (rw.moveTimer <= 0) {
            rw.moveTimer = 1.2 + Math.random() * 1.4;
            const dirs: Direction[] = ['up', 'down', 'left', 'right'];
            const pick = dirs[Math.floor(Math.random() * dirs.length)];
            rw.dir = pick;
            const nx = rw.x + (pick === 'left' ? -1 : pick === 'right' ? 1 : 0);
            const ny = rw.y + (pick === 'up' ? -1 : pick === 'down' ? 1 : 0);
            const distHome = Math.abs(nx - rw.homeX) + Math.abs(ny - rw.homeY);
            const blockedByNpc = map.npcs.some((n) => n.x === nx && n.y === ny);
            const blockedByPlayer = nx === sim.tx && ny === sim.ty;
            if (distHome <= 2 && isTileWalkable(map, nx, ny) && !blockedByNpc && !blockedByPlayer) {
              rw.x = nx;
              rw.y = ny;
            }
          }
        }
      }

      if (
        st.screen === 'OVERWORLD' &&
        !st.dialogue &&
        !st.encounterFlash &&
        !st.blackoutActive &&
        !st.isHealingAnim &&
        !st.autoHealActive &&
        !st.screenFade &&
        !st.introCutsceneActive &&
        !sim.isTransitioning
      ) {
        if (sim.moveProgress < 1) {
          sim.moveProgress = Math.min(1, sim.moveProgress + dt * 6.0);
          const t = sim.moveProgress;
          sim.x = sim.startX + (sim.targetX - sim.startX) * t;
          sim.y = sim.startY + (sim.targetY - sim.startY) * t;
          sim.partnerX = sim.partnerStartX + (sim.partnerTargetX - sim.partnerStartX) * t;
          sim.partnerY = sim.partnerStartY + (sim.partnerTargetY - sim.partnerStartY) * t;

          if (sim.moveProgress >= 1) {
            sim.tx = sim.targetX;
            sim.ty = sim.targetY;
            sim.x = sim.tx;
            sim.y = sim.ty;
            sim.partnerX = sim.partnerTargetX;
            sim.partnerY = sim.partnerTargetY;

            const nextZone = getZoneName(map, sim.tx, sim.ty, st.lang);
            setZoneTitle((prev) => (prev !== nextZone ? nextZone : prev));

            const portal = map.portals.find((p) => p.x === sim.tx && p.y === sim.ty);
            if (portal) {
              performPortalTransition(portal);
            } else {
              const fdDx = sim.dir === 'left' ? -1 : sim.dir === 'right' ? 1 : 0;
              const fdDy = sim.dir === 'up' ? -1 : sim.dir === 'down' ? 1 : 0;
              const aheadDoor =
                map.portals.find(
                  (p) => p.isDoor && p.x === sim.tx + fdDx && p.y === sim.ty + fdDy
                ) || null;
              setFacingDoorPortal((prev) => (prev === aheadDoor ? prev : aheadDoor));

              const hitWild = sim.roamingWilds.find(
                (rw) => rw.mapId === sim.mapId && rw.x === sim.tx && rw.y === sim.ty
              );
              const steppedTile = map.tiles[sim.ty]?.[sim.tx];
              const encounterRate = getTileEncounterRate(map, steppedTile);

              if (hitWild) {
                sim.encounterCooldownSteps = map.encounterConfig.cooldownSteps;
                setCooldownStepsUi(sim.encounterCooldownSteps);
                triggerBattle({
                  kind: 'wild',
                  enemyTeam: [createMonster(hitWild.speciesId, hitWild.level)],
                  enemyIndex: 0,
                  roamingUid: hitWild.uid,
                  rewardCoins: 50,
                });
              } else if (sim.encounterCooldownSteps > 0) {
                sim.encounterCooldownSteps -= 1;
                setCooldownStepsUi(sim.encounterCooldownSteps);
              } else if (encounterRate > 0 && Math.random() < encounterRate) {
                sim.encounterCooldownSteps = map.encounterConfig.cooldownSteps;
                setCooldownStepsUi(sim.encounterCooldownSteps);
                const zone =
                  map.zones.find(
                    (z) =>
                      z.speciesPool &&
                      sim.tx >= z.minX &&
                      sim.tx <= z.maxX &&
                      sim.ty >= z.minY &&
                      sim.ty <= z.maxY
                  ) || map.zones[map.zones.length - 1];
                const pool = zone?.speciesPool || [{ speciesId: 'zephywing', minLv: 4, maxLv: 5 }];
                const pick = pool[Math.floor(Math.random() * pool.length)];
                const lv = pick.minLv + Math.floor(Math.random() * (pick.maxLv - pick.minLv + 1));
                triggerBattle({
                  kind: 'wild',
                  enemyTeam: [createMonster(pick.speciesId, lv)],
                  enemyIndex: 0,
                  rewardCoins: 50,
                });
              }
            }
          }
        }

        if (sim.moveProgress >= 1 && !sim.isTransitioning) {
          let moveDir: Direction | null = null;
          const k = sim.keysDown;
          if (k.has('w') || k.has('arrowup')) moveDir = 'up';
          else if (k.has('s') || k.has('arrowdown')) moveDir = 'down';
          else if (k.has('a') || k.has('arrowleft')) moveDir = 'left';
          else if (k.has('d') || k.has('arrowright')) moveDir = 'right';

          if (moveDir) {
            sim.dir = moveDir;
            const dx = moveDir === 'left' ? -1 : moveDir === 'right' ? 1 : 0;
            const dy = moveDir === 'up' ? -1 : moveDir === 'down' ? 1 : 0;
            const nx = sim.tx + dx;
            const ny = sim.ty + dy;

            const aheadDoor =
              map.portals.find((p) => p.isDoor && p.x === nx && p.y === ny) || null;
            setFacingDoorPortal((prev) => (prev === aheadDoor ? prev : aheadDoor));

            const wildOnTile = sim.roamingWilds.find(
              (rw) => rw.mapId === sim.mapId && rw.x === nx && rw.y === ny
            );

            const npcBlocking = map.npcs.some((n) => n.x === nx && n.y === ny);
            const pickupBlocking = map.pickups.some(
              (p) => p.x === nx && p.y === ny && !st.collectedPickups.has(p.id)
            );

            if (wildOnTile) {
              triggerBattle({
                kind: 'wild',
                enemyTeam: [createMonster(wildOnTile.speciesId, wildOnTile.level)],
                enemyIndex: 0,
                roamingUid: wildOnTile.uid,
                rewardCoins: 50,
              });
            } else if (isTileWalkable(map, nx, ny) && !npcBlocking && !pickupBlocking) {
              retroAudio.playStep(map.tiles[ny]?.[nx] === 'tall_grass');
              sim.startX = sim.tx;
              sim.startY = sim.ty;
              sim.targetX = nx;
              sim.targetY = ny;

              sim.partnerStartX = sim.partnerX;
              sim.partnerStartY = sim.partnerY;
              sim.partnerTargetX = sim.tx;
              sim.partnerTargetY = sim.ty;
              if (sim.tx > sim.partnerStartX) sim.partnerDir = 'right';
              else if (sim.tx < sim.partnerStartX) sim.partnerDir = 'left';
              else if (sim.ty > sim.partnerStartY) sim.partnerDir = 'down';
              else if (sim.ty < sim.partnerStartY) sim.partnerDir = 'up';

              sim.moveProgress = 0;
            }
          }
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const leadSpeciesId = st.party[0]?.speciesId || 'leafkit';
          renderOverworld(ctx, canvasSizeRef.current.w, canvasSizeRef.current.h, {
            map,
            lang: st.lang,
            playerX: sim.x,
            playerY: sim.y,
            playerDir: sim.dir,
            playerMoving: sim.moveProgress < 1,
            partnerSpeciesId: leadSpeciesId,
            partnerX: sim.partnerX,
            partnerY: sim.partnerY,
            partnerDir: sim.partnerDir,
            roamingWilds: sim.roamingWilds,
            collectedPickups: st.collectedPickups,
            defeatedTamers: st.defeatedTamers,
            timeSec: now / 1000,
            healFlashAlpha: sim.healFlashAlpha,
          });
        }
      }

      rafId = requestAnimationFrame(stepLoop);
    };

    rafId = requestAnimationFrame(stepLoop);
    return () => cancelAnimationFrame(rafId);
  }, [performPortalTransition, triggerBattle]);

  const handleBattleEnd = useCallback(
    (result: {
      outcome: 'win' | 'caught' | 'run' | 'fainted';
      rewardCoins: number;
      tamerId?: string;
      isArenaMaster?: boolean;
      crestNameKo?: string;
      crestNameEn?: string;
      roamingUid?: string;
    }) => {
      setBattle(null);
      setFacingDoorPortal(null);
      setScreen('OVERWORLD');

      if (result.rewardCoins > 0) {
        setCoins((c) => c + result.rewardCoins);
      }

      if (result.roamingUid && (result.outcome === 'win' || result.outcome === 'caught')) {
        simRef.current.roamingWilds = simRef.current.roamingWilds.filter(
          (r) => r.uid !== result.roamingUid
        );
      }

      if (result.tamerId && result.outcome === 'win') {
        setDefeatedTamers((prev) => new Set(prev).add(result.tamerId!));

        if (result.isArenaMaster) {
          const crestKo = result.crestNameKo || '청람 배지';
          const crestEn = result.crestNameEn || 'Azure Crest';
          setHasArenaCrest(true);
          setEarnedCrest({ ko: crestKo, en: crestEn });
          retroAudio.playVictoryFanfare();
          setDialogue({
            speaker: lang === 'ko' ? '아레나 마스터 서진' : 'Arena Master Seojin',
            lines:
              lang === 'ko'
                ? [
                    `눈부신 승부였어! 너와 파트너 포켓몬의 호흡에 완전히 매료됐는걸! 상금 ${result.rewardCoins}G를 받아 줘.`,
                    `승리의 증표로 청람 아스트랄 아레나의 '${crestKo}'를 수여할게! 축하해, 아스트리아 명예의 전당 등록을 시작하자!`,
                  ]
                : [
                    `What a dazzling match! The bond with your Pokémon completely blew me away! Take ${result.rewardCoins}G as your reward.`,
                    `As proof of your triumph, I present you with the ${crestEn}! Congratulations—let us record your team in the Hall of Legends!`,
                  ],
            index: 0,
            onComplete: () => {
              retroAudio.playVictoryFanfare();
              setScreen('GAME_CLEAR');
            },
          });
        } else {
          const tNameKo = result.tamerId === 'tamer_yuna' ? '유나' : '도윤';
          const tNameEn = result.tamerId === 'tamer_yuna' ? 'Yuna' : 'Doyun';
          showToast(
            lang === 'ko'
              ? `${tNameKo}와(과)의 대결에서 승리! 상금 ${result.rewardCoins}G 획득!`
              : `Defeated ${tNameEn}! Earned ${result.rewardCoins}G!`
          );
        }
      }

      if (result.outcome !== 'fainted') {
        const currentCd = INITIAL_MAPS[simRef.current.mapId].encounterConfig.cooldownSteps;
        simRef.current.encounterCooldownSteps = currentCd;
        setCooldownStepsUi(currentCd);
      }

      if (result.outcome === 'fainted') {
        if (blackoutLockRef.current) return;
        blackoutLockRef.current = true;
        simRef.current.keysDown.clear();
        setDialogue(null);
        setInspectedMonster(null);
        setBlackoutActive(true);
      }
    },
    [lang, showToast]
  );

  const handleBlackoutTeleport = useCallback(() => {
    const sim = simRef.current;
    const targetCenter = stateRef.current.lastHealCenter;
    sim.mapId = targetCenter;
    // Position player directly in front of the Center Nurse NPC counter (Nurse is at 6,2; counter at 6,3)
    sim.tx = 6;
    sim.ty = 4;
    sim.x = 6;
    sim.y = 4;
    sim.startX = 6;
    sim.startY = 4;
    sim.targetX = 6;
    sim.targetY = 4;
    sim.dir = 'up';
    sim.partnerX = 6;
    sim.partnerY = 5;
    sim.partnerStartX = 6;
    sim.partnerStartY = 5;
    sim.partnerTargetX = 6;
    sim.partnerTargetY = 5;
    sim.partnerDir = 'up';
    sim.moveProgress = 1;
    sim.encounterCooldownSteps = 0;
    sim.keysDown.clear();
    setCooldownStepsUi(0);
    setMapId(targetCenter);
    const hsTitle = getZoneName(INITIAL_MAPS[targetCenter], 6, 4, stateRef.current.lang);
    setZoneTitle(hsTitle);
  }, []);

  const handleBlackoutComplete = useCallback(() => {
    setBlackoutActive(false);
    const targetCenter = stateRef.current.lastHealCenter;
    const hsTitle = getZoneName(INITIAL_MAPS[targetCenter], 6, 4, stateRef.current.lang);
    triggerLocationBanner(hsTitle);
    // Automatically run the Nurse greeting -> free full recovery -> completion dialogue sequence
    startAutoBlackoutHealing(targetCenter);
  }, [startAutoBlackoutHealing, triggerLocationBanner]);

  const handleCatchMonster = useCallback(
    (caught: MonsterInstance): CatchMonsterResult => {
      setCaughtSpecies((prev) => {
        const next = new Set(prev).add(caught.speciesId);
        if (next.size === 8 && prev.size < 8) {
          showToast(
            lang === 'ko'
              ? '축하합니다! 포켓몬 도감 8종을 모두 완성했습니다!'
              : 'Amazing! You completed the Pokédex (8/8)!'
          );
        }
        return next;
      });

      const currentParty = stateRef.current.party;
      if (currentParty.length < MAX_PARTY_SIZE) {
        const nextParty = [...currentParty, caught];
        stateRef.current.party = nextParty;
        setParty(nextParty);
        return { destination: 'party' };
      }

      // Party is full (6/6): NEVER overwrite or remove existing party members — auto-transfer to first empty PC BOX slot!
      const inserted = insertMonsterIntoPc(stateRef.current.pcBoxes, caught);
      if (inserted) {
        stateRef.current.pcBoxes = inserted.boxes;
        setPcBoxes(inserted.boxes);
        return { destination: 'pc', boxNumber: inserted.boxNumber };
      }

      return { destination: 'full' };
    },
    [lang, showToast]
  );

  const leadMon = party[0];
  const leadSpecies = SPECIES[leadMon.speciesId];
  const leadType = TYPE_COLORS[leadSpecies.type];
  const leadStatus = getHpStatus(leadMon.hp, leadMon.maxHp, lang, leadMon.status);
  const hpPercent = Math.max(0, Math.round((leadMon.hp / leadMon.maxHp) * 100));

  const bLabelMode: 'menu' | 'cancel' =
    screen === 'MENU_MODAL' ||
    screen === 'SHOP_MODAL' ||
    screen === 'PC_MODAL' ||
    screen === 'BATTLE' ||
    Boolean(dialogue) ||
    Boolean(inspectedMonster)
      ? 'cancel'
      : 'menu';

  return (
    <div
      ref={rootRef}
      className={
        isExpanded
          ? 'fixed inset-0 z-50 w-screen h-[100dvh] bg-[#0B0E14] text-[#F1F5F9] flex flex-col items-center justify-between p-0 sm:p-2 overflow-hidden'
          : 'min-h-[100dvh] w-full bg-[#0B0E14] text-[#F1F5F9] flex flex-col items-center justify-between sm:justify-center px-0 py-1 sm:px-6 sm:py-4'
      }
    >
      {/* Retro Header Strip */}
      <header
        className={`w-full ${
          isExpanded ? 'max-w-none px-2.5 py-1.5' : 'max-w-[960px] px-2.5 sm:px-0 mb-1.5 sm:mb-3'
        } flex items-center justify-between gap-2 sm:gap-4 shrink-0`}
      >
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="font-pixel text-sm sm:text-lg tracking-tight text-white whitespace-nowrap truncate">
            {lang === 'ko' ? '아스트랄 크로니클 2.5D' : 'ASTRAL CHRONICLE 2.5D'}
          </h1>
          <span className="hidden md:inline text-xs text-[#94A3B8] whitespace-nowrap">
            {lang === 'ko'
              ? '포켓몬 수집 2.5D 도트 RPG'
              : '2.5D Pixel Pokémon RPG'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="flex items-center bg-[#141923] border border-[#323E54] p-0.5">
            <button
              onClick={() => {
                retroAudio.playBlip();
                setLang('ko');
              }}
              className={`px-2 py-1 text-xs font-bold cursor-pointer transition-colors ${
                lang === 'ko' ? 'bg-[#253247] text-[#38BDF8]' : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              한국어
            </button>
            <button
              onClick={() => {
                retroAudio.playBlip();
                setLang('en');
              }}
              className={`px-2 py-1 text-xs font-bold cursor-pointer transition-colors ${
                lang === 'en' ? 'bg-[#253247] text-[#38BDF8]' : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          <button
            onClick={toggleExpandFullscreen}
            aria-label={
              lang === 'ko'
                ? isExpanded
                  ? '화면 축소'
                  : '전체화면 / 확대'
                : isExpanded
                ? 'Exit expanded view'
                : 'Fullscreen / Expand view'
            }
            className={`gen5-btn px-2 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              isExpanded
                ? 'bg-[#0F766E] border-[#2DD4BF] text-white'
                : 'bg-[#19202D] text-[#38BDF8]'
            }`}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>
              {lang === 'ko' ? (isExpanded ? '축소' : '확대') : isExpanded ? 'Exit' : 'Expand'}
            </span>
          </button>

          <button
            onClick={() => {
              retroAudio.playBlip();
              simRef.current.keysDown.clear();
              setBgmModalOpen(true);
            }}
            aria-label={lang === 'ko' ? 'BGM 관리' : 'BGM Manager'}
            className="gen5-btn bg-[#19202D] text-[#38BDF8] px-2 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Music className="w-3.5 h-3.5" />
            <span>{lang === 'ko' ? 'BGM' : 'BGM'}</span>
          </button>

          <button
            onClick={() => {
              const nextMuted = !muted;
              retroAudio.setMuted(nextMuted);
              setMuted(nextMuted);
              if (!nextMuted) retroAudio.playBlip();
            }}
            aria-label={
              lang === 'ko'
                ? muted
                  ? '소리 켜기'
                  : '음소거'
                : muted
                ? 'Unmute audio'
                : 'Mute audio'
            }
            className="gen5-btn bg-[#19202D] text-[#CBD5E1] p-1.5 sm:p-2 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => {
              retroAudio.playBlip();
              clearAutoHealTimers();
              autoHealLockRef.current = false;
              blackoutLockRef.current = false;
              setAutoHealActive(false);
              setAutoHealTypedText('');
              setIsHealingAnim(false);
              setDialogue(null);
              persistCurrentProgress();
              setSavedGame(loadSavedGame());
              setTitleHintMsg(null);
              setStarterConfirmOpen(false);
              setScreen('TITLE_MENU');
            }}
            className="gen5-btn bg-[#19202D] text-[#CBD5E1] px-2 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden xs:inline sm:inline">{lang === 'ko' ? '타이틀' : 'Title'}</span>
          </button>
        </div>
      </header>

      {/* Main 2.5D Pixel Viewport */}
      <main
        className={`relative w-full bg-[#090C11] border-y-2 sm:border-4 border-[#273142] shadow-2xl overflow-hidden ${
          isExpanded
            ? 'flex-1 max-w-none border-x-0 sm:border-x-2'
            : screen === 'OVERWORLD'
            ? 'max-w-[960px] aspect-[13/10] sm:aspect-[16/10]'
            : 'max-w-[960px] min-h-[430px] sm:min-h-0 sm:aspect-[16/10]'
        }`}
      >
        <canvas
          ref={canvasRef}
          width={canvasSize.w}
          height={canvasSize.h}
          className="w-full h-full block pixelated object-contain"
        />

        {/* Dark Retro Overworld HUD */}
        {screen !== 'BATTLE' &&
          screen !== 'TITLE_MENU' &&
          screen !== 'STARTER_SELECT' &&
          screen !== 'GAME_CLEAR' && (
          <div className="absolute top-0 left-0 right-0 z-20 p-2 sm:p-3 flex items-start justify-between gap-2 pointer-events-none">
            <div className="gen5-plaque px-2.5 py-1.5 sm:px-4 sm:py-2 flex items-center gap-1.5 sm:gap-2 pointer-events-auto max-w-[52%] sm:max-w-none">
              <span className="inline-block w-2 h-2 rotate-45 bg-[#2DD4BF] shrink-0" />
              <span className="font-bold text-xs sm:text-sm text-white truncate">
                {zoneTitle}
              </span>
              {!INDOOR_MAP_IDS.has(mapId) && cooldownStepsUi > 0 && (
                <span className="hidden md:inline font-pixel text-[10px] text-[#38BDF8] tabular-nums whitespace-nowrap">
                  · {lang === 'ko' ? `안전 ${cooldownStepsUi}보` : `Safe ${cooldownStepsUi}`}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto shrink-0">
              <button
                onClick={() => {
                  if (autoHealActive || isHealingAnim || blackoutActive) return;
                  retroAudio.playBlip();
                  setInspectedMonster((prev) =>
                    prev?.isPartner
                      ? null
                      : { monster: leadMon, isPartner: true, caught: true }
                  );
                }}
                aria-label={lang === 'ko' ? '파트너 포켓몬 도감 정보 보기' : 'Inspect partner Pokémon'}
                className="gen5-panel px-2.5 py-1.5 flex items-center gap-2 hover:border-[#38BDF8] cursor-pointer text-left"
              >
                <PixelSprite speciesId={leadMon.speciesId} size={28} animate={false} />
                <div className="flex flex-col">
                  <div className="flex items-center justify-between gap-1.5 text-xs font-bold leading-none mb-1">
                    <span className="text-white whitespace-nowrap">
                      {lang === 'ko' ? leadSpecies.nameKo : leadSpecies.nameEn}
                    </span>
                    <span
                      className="hidden sm:inline px-1 py-0.5 text-[9px] font-pixel shrink-0"
                      style={{ backgroundColor: leadType.bg, color: leadType.text }}
                    >
                      {lang === 'ko' ? leadType.labelKo : leadType.labelEn}
                    </span>
                    <span className="font-pixel text-[10px] text-[#38BDF8] tabular-nums">
                      Lv.{leadMon.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-20 sm:w-24 h-2.5 bg-[#090C11] border border-[#3C4A62]">
                      <div
                        className={`h-full transition-all duration-200 ${leadStatus.colorClass}`}
                        style={{ width: `${hpPercent}%` }}
                      />
                    </div>
                    <span className="font-pixel text-[10px] text-[#E2E8F0] tabular-nums">
                      {leadStatus.label}
                    </span>
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  if (autoHealActive || isHealingAnim || blackoutActive) return;
                  retroAudio.playBlip();
                  setInspectedMonster(null);
                  setScreen((prev) => (prev === 'MENU_MODAL' ? 'OVERWORLD' : 'MENU_MODAL'));
                }}
                className="gen5-panel px-2.5 py-2 hover:border-[#38BDF8] cursor-pointer flex items-center gap-1.5"
                aria-label={lang === 'ko' ? '메뉴 열기' : 'Open menu'}
              >
                <img
                  src={sprites.icons.bag}
                  alt={lang === 'ko' ? '메뉴 가방' : 'Menu'}
                  className="w-5 h-5 pixelated"
                />
                <span className="font-pixel text-[11px] text-white hidden sm:inline">
                  {lang === 'ko' ? '메뉴' : 'MENU'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* On-Demand Overworld Monster Codex Inspection Card */}
        {inspectedMonster && screen === 'OVERWORLD' && (
          <div className="absolute top-16 right-3 z-20">
            <PokemonMiniDexCard
              lang={lang}
              monster={inspectedMonster.monster}
              isPartner={inspectedMonster.isPartner}
              caught={inspectedMonster.caught}
              compact={true}
              onClose={() => setInspectedMonster(null)}
            />
          </div>
        )}

        {/* Location Slide-In Banner on Map / Area Entry */}
        {locationBanner && screen === 'OVERWORLD' && (
          <div
            key={locationBanner.key}
            className="animate-location-banner absolute top-16 left-2.5 sm:left-3 z-20 gen5-plaque px-4 py-2 pointer-events-none"
          >
            <div className="text-[11px] font-pixel text-[#2DD4BF] tracking-wider mb-0.5">
              {lang === 'ko' ? '현재 지역' : 'AREA'}
            </div>
            <div className="font-bold text-base sm:text-lg text-white whitespace-nowrap">
              {locationBanner.title}
            </div>
          </div>
        )}

        {toastMsg && screen === 'OVERWORLD' && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 gen5-panel px-4 py-2 text-sm font-bold text-[#38BDF8] whitespace-nowrap pointer-events-none">
            {toastMsg}
          </div>
        )}

        {/* Area Transition Fade Curtain */}
        <div
          className={`absolute inset-0 z-30 bg-[#090C11] pointer-events-none transition-opacity duration-150 ${
            mapFade ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {encounterFlash && (
          <div className="absolute inset-0 z-40 bg-white animate-pulse pointer-events-none" />
        )}

        {/* Interactive Door Entry / Exit Prompt */}
        {facingDoorPortal && !dialogue && !blackoutActive && !isHealingAnim && screen === 'OVERWORLD' && (
          <button
            onClick={() => performPortalTransition(facingDoorPortal)}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 gen5-plaque px-4 py-2 flex items-center gap-2 hover:border-[#38BDF8] cursor-pointer"
          >
            <span className="font-pixel text-[11px] text-[#38BDF8]">A</span>
            <span className="text-sm font-bold text-white whitespace-nowrap">
              {INDOOR_MAP_IDS.has(mapId)
                ? lang === 'ko'
                  ? `나가기 · ${facingDoorPortal.labelKo}`
                  : `Exit · ${facingDoorPortal.labelEn}`
                : lang === 'ko'
                ? `들어가기 · ${facingDoorPortal.labelKo}`
                : `Enter · ${facingDoorPortal.labelEn}`}
            </span>
          </button>
        )}

        {/* Semi-Transparent On-Screen Virtual D-Pad & A/B Overlay (Landscape / Tablet / Desktop Overworld) */}
        {screen === 'OVERWORLD' && !dialogue && !blackoutActive && !isHealingAnim && (
          <div className="hidden md:block">
            <TouchControls
              lang={lang}
              variant="overlay"
              bLabelMode={bLabelMode}
              onDirectionChange={handleDirectionInput}
              onActionA={handleActionA}
              onActionB={handleActionB}
            />
          </div>
        )}

        {/* Healing Machine Ceremony Animation Overlay */}
        {isHealingAnim && screen === 'OVERWORLD' && (
          <div className="absolute inset-0 z-30 bg-[#071318]/65 flex items-center justify-center p-4 pointer-events-auto">
            <div className="gen5-panel border-[#2DD4BF] px-5 py-4 text-center max-w-xs w-full">
              <div className="font-pixel text-[11px] text-[#2DD4BF] tracking-wider mb-2">
                {lang === 'ko' ? '포켓몬 회복 중...' : 'RESTORING PARTY...'}
              </div>
              <div className="flex items-center justify-center gap-2.5 my-3">
                {party.map((mon) => (
                  <div
                    key={mon.uid}
                    className="w-10 h-10 rounded-full bg-[#0F292E] border-2 border-[#2DD4BF] flex items-center justify-center shadow-[0_0_14px_rgba(45,212,191,0.75)] animate-pulse"
                  >
                    <PixelSprite speciesId={mon.speciesId} size={30} animate={true} />
                  </div>
                ))}
              </div>
              <div className="text-xs font-bold text-[#CCFBF1]">
                {lang === 'ko'
                  ? 'HP · PP · 상태 이상 완전 회복 중 (무료)'
                  : 'Restoring HP, PP & Status Conditions (Free)'}
              </div>
            </div>
          </div>
        )}

        {/* Retro Dialogue Box with Optional Yes/No Choice Menu */}
        {dialogue && screen === 'OVERWORLD' && !blackoutActive && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 z-20 flex flex-col items-end gap-2">
            {dialogue.choices && dialogue.index + 1 >= dialogue.lines.length && (
              <div
                className="gen5-panel p-1.5 flex flex-col gap-1 min-w-[136px] sm:min-w-[156px]"
                role="menu"
                aria-label={lang === 'ko' ? '회복 선택지' : 'Dialogue choices'}
              >
                {dialogue.choices.map((choice, idx) => {
                  const selected = dialogueChoiceIdx === idx;
                  return (
                    <button
                      key={choice.label}
                      type="button"
                      onMouseEnter={() => setDialogueChoiceIdx(idx)}
                      onClick={(e) => {
                        e.stopPropagation();
                        retroAudio.playBlip();
                        choice.onSelect();
                      }}
                      className={`px-3.5 py-2 text-left text-sm sm:text-base font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#0F766E] text-white border border-[#2DD4BF]'
                          : 'bg-[#141923] text-[#CBD5E1] border border-transparent hover:border-[#495974]'
                      }`}
                    >
                      <span>{choice.label}</span>
                      <span className="font-pixel text-xs text-[#CCFBF1]">
                        {selected ? '◀' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div
              onClick={dialogue.autoAdvance ? undefined : handleInteract}
              className={`w-full gen5-dialogue p-4 ${
                dialogue.autoAdvance ? 'cursor-default' : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-sm sm:text-base text-[#38BDF8]">
                  {dialogue.speaker}
                </span>
                <span className="font-pixel text-[11px] text-[#CBD5E1]">
                  {dialogue.autoAdvance
                    ? lang === 'ko'
                      ? '자동 회복 진행 중...'
                      : 'AUTO HEAL...'
                    : `${dialogue.index + 1}/${dialogue.lines.length} · A ▼`}
                </span>
              </div>
              <p className="text-[15px] sm:text-base font-medium text-white leading-relaxed min-h-[1.6rem]">
                {dialogue.autoAdvance ? autoHealTypedText : dialogue.lines[dialogue.index]}
              </p>
            </div>
          </div>
        )}

        {/* CLASSIC TITLE SCREEN (NO IMMEDIATE STARTER SELECTION) */}
        {screen === 'TITLE_MENU' && (
          <div className="absolute inset-0 z-30 bg-gradient-to-b from-[#070B12]/88 via-[#0B1220]/82 to-[#070B12]/94 flex flex-col items-center justify-center p-4 sm:p-6">
            <div className="gen5-panel max-w-md w-full p-5 sm:p-7 text-center relative overflow-hidden">
              <div className="font-pixel text-[10px] text-[#2DD4BF] tracking-[0.2em] mb-1.5">
                {lang === 'ko'
                  ? '아스트리아 대륙 · 2.5D 픽셀 RPG'
                  : 'ASTRIA CONTINENT · 2.5D PIXEL RPG'}
              </div>
              <h2 className="font-pixel text-2xl sm:text-3xl text-white tracking-tight mb-1">
                {lang === 'ko' ? '아스트랄 크로니클' : 'ASTRAL CHRONICLE'}
              </h2>
              <div className="mx-auto w-24 h-0.5 bg-gradient-to-r from-transparent via-[#2DD4BF] to-transparent mb-5" />

              {/* Center Adventure Prompt */}
              <div className="bg-[#0D131E] border-2 border-[#324158] px-4 py-4 mb-4">
                <p className="text-base sm:text-lg font-bold text-white tracking-wide">
                  {lang === 'ko'
                    ? '모험을 시작하겠습니까?'
                    : 'Would you like to begin your adventure?'}
                </p>
                {titleHintMsg && (
                  <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">{titleHintMsg}</p>
                )}
              </div>

              {/* Bottom Yes / No Options */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onMouseEnter={() => setTitleChoiceIdx(0)}
                  onClick={() => handleTitleDecision(true)}
                  className={`gen5-btn py-2.5 px-4 font-bold text-sm sm:text-base cursor-pointer transition-all flex items-center justify-center gap-2 ${
                    titleChoiceIdx === 0
                      ? 'bg-[#0F766E] border-[#2DD4BF] text-white shadow-[0_0_14px_rgba(45,212,191,0.35)]'
                      : 'bg-[#172030] border-[#334155] text-[#CBD5E1] hover:border-[#556888]'
                  }`}
                >
                  <span className="font-pixel text-xs text-[#CCFBF1]">
                    {titleChoiceIdx === 0 ? '▶' : ''}
                  </span>
                  <span>{lang === 'ko' ? '예' : 'Yes'}</span>
                </button>
                <button
                  type="button"
                  onMouseEnter={() => setTitleChoiceIdx(1)}
                  onClick={() => handleTitleDecision(false)}
                  className={`gen5-btn py-2.5 px-4 font-bold text-sm sm:text-base cursor-pointer transition-all flex items-center justify-center gap-2 ${
                    titleChoiceIdx === 1
                      ? 'bg-[#263349] border-[#38BDF8] text-white'
                      : 'bg-[#172030] border-[#334155] text-[#CBD5E1] hover:border-[#556888]'
                  }`}
                >
                  <span className="font-pixel text-xs text-[#38BDF8]">
                    {titleChoiceIdx === 1 ? '▶' : ''}
                  </span>
                  <span>{lang === 'ko' ? '아니요' : 'No'}</span>
                </button>
              </div>

              {/* Continue Saved Adventure Option (Skips Starter Selection) */}
              {savedGame && (
                <div className="mt-4 pt-3.5 border-t border-[#2A3548]">
                  <button
                    type="button"
                    onClick={() => loadSavedAdventure(savedGame)}
                    className="gen5-btn w-full bg-[#1E293B] hover:bg-[#243247] border-[#38BDF8]/70 text-white py-2 px-3.5 cursor-pointer flex items-center justify-between gap-2 text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PixelSprite
                        speciesId={savedGame.party[0]?.speciesId || savedGame.selectedStarter}
                        size={30}
                        animate={false}
                      />
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-[#38BDF8]">
                          {lang === 'ko' ? '저장된 모험 이어하기' : 'Continue Saved Game'}
                        </div>
                        <div className="text-[11px] text-[#CBD5E1] truncate">
                          {lang === 'ko'
                            ? `${getZoneName(
                                INITIAL_MAPS[savedGame.mapId] || INITIAL_MAPS.house_2f,
                                savedGame.tx,
                                savedGame.ty,
                                'ko'
                              )} · 파티 ${savedGame.party.length}마리`
                            : `${getZoneName(
                                INITIAL_MAPS[savedGame.mapId] || INITIAL_MAPS.house_2f,
                                savedGame.tx,
                                savedGame.ty,
                                'en'
                              )} · Party ${savedGame.party.length}`}
                        </div>
                      </div>
                    </div>
                    <span className="font-pixel text-[10px] text-[#FACC15] shrink-0">
                      Lv.{savedGame.party[0]?.level || 5}
                    </span>
                  </button>
                </div>
              )}
              {/* Credits Button on Title Screen */}
              <div className="mt-3 pt-3 border-t border-[#2A3548]">
                <button
                  type="button"
                  onClick={() => {
                    retroAudio.playBlip();
                    simRef.current.keysDown.clear();
                    setCreditsModalOpen(true);
                  }}
                  className="gen5-btn w-full bg-[#141C2B] hover:bg-[#1D283B] border-[#3C4A62] text-[#E2E8F0] hover:text-white py-2 px-3.5 text-xs sm:text-sm font-bold cursor-pointer flex items-center justify-center gap-2"
                >
                  <ScrollText className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
                  <span>
                    {lang === 'ko'
                      ? 'Credits (제작 정보 및 출처)'
                      : 'Credits (Project Info & Sources)'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DEDICATED STARTER POKEMON SELECTION SCREEN */}
        {screen === 'STARTER_SELECT' && (
          <div className="absolute inset-0 z-30 bg-[#080C14]/92 flex flex-col items-center justify-center p-4 sm:p-6">
            <div className="gen5-panel max-w-xl w-full p-4 sm:p-6 text-center relative">
              {/* Top Selection Prompt */}
              <div className="font-pixel text-[10px] text-[#2DD4BF] tracking-widest mb-1">
                {lang === 'ko' ? '파트너 선택' : 'PARTNER SELECTION'}
              </div>
              <h2 className="text-base sm:text-xl font-bold text-white mb-4 sm:mb-5">
                {lang === 'ko'
                  ? '함께 모험할 포켓몬을 선택해 주세요!'
                  : 'Choose the Pokémon that will join your adventure!'}
              </h2>

              {/* 3 Starters Side-by-Side */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-4">
                {(['leafkit', 'emberpup', 'droplette'] as const).map((id) => {
                  const sp = SPECIES[id];
                  const tInfo = TYPE_COLORS[sp.type];
                  const active = selectedStarter === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onMouseEnter={() => {
                        if (!starterConfirmOpen && !starterFlash) {
                          setSelectedStarter(id);
                        }
                      }}
                      onClick={() => {
                        if (starterFlash || introCutsceneActive) return;
                        retroAudio.playBlip();
                        setSelectedStarter(id);
                        setStarterConfirmIdx(0);
                        setStarterConfirmOpen(true);
                      }}
                      className={`p-3 sm:p-4 border-2 flex flex-col items-center cursor-pointer transition-all duration-150 ${
                        active
                          ? 'bg-[#1B283C] border-[#2DD4BF] shadow-[0_0_18px_rgba(45,212,191,0.38)] -translate-y-0.5'
                          : 'bg-[#111722] border-[#2C374B] hover:border-[#38BDF8] hover:bg-[#172030]'
                      }`}
                    >
                      <div className="mb-1.5">
                        <PixelSprite speciesId={id} size={64} animate={active} />
                      </div>
                      <span className="font-bold text-sm sm:text-base text-white">
                        {lang === 'ko' ? sp.nameKo : sp.nameEn}
                      </span>
                      <span
                        className="font-pixel text-[10px] px-2 py-0.5 mt-1.5"
                        style={{ backgroundColor: tInfo.bg, color: tInfo.text }}
                      >
                        {lang === 'ko' ? tInfo.labelKo : tInfo.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="text-xs text-[#94A3B8]">
                {lang === 'ko'
                  ? '원하는 포켓몬을 클릭하거나 방향키 · 확인(A) 버튼으로 선택하세요.'
                  : 'Click a Pokémon or use Arrow keys & Confirm (A) to choose.'}
              </div>

              {/* Starter Confirmation Modal */}
              {starterConfirmOpen && (
                <div className="absolute inset-0 z-20 bg-[#070A10]/82 flex items-center justify-center p-4">
                  <div className="gen5-panel border-[#2DD4BF] max-w-sm w-full p-4 sm:p-5 text-center shadow-2xl">
                    <div className="flex justify-center mb-2">
                      <PixelSprite speciesId={selectedStarter} size={60} animate={true} />
                    </div>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <span className="font-bold text-base text-white">
                        {lang === 'ko'
                          ? SPECIES[selectedStarter].nameKo
                          : SPECIES[selectedStarter].nameEn}
                      </span>
                      <span
                        className="font-pixel text-[10px] px-1.5 py-0.5"
                        style={{
                          backgroundColor: TYPE_COLORS[SPECIES[selectedStarter].type].bg,
                          color: TYPE_COLORS[SPECIES[selectedStarter].type].text,
                        }}
                      >
                        {lang === 'ko'
                          ? TYPE_COLORS[SPECIES[selectedStarter].type].labelKo
                          : TYPE_COLORS[SPECIES[selectedStarter].type].labelEn}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-[#F1F5F9] mb-4">
                      {lang === 'ko'
                        ? '이 포켓몬을 선택하시겠습니까?'
                        : 'Would you like to choose this Pokémon?'}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onMouseEnter={() => setStarterConfirmIdx(0)}
                        onClick={() => confirmStarterSelection(selectedStarter)}
                        className={`gen5-btn py-2 px-4 font-bold text-sm cursor-pointer ${
                          starterConfirmIdx === 0
                            ? 'bg-[#0F766E] border-[#2DD4BF] text-white'
                            : 'bg-[#172030] border-[#334155] text-[#CBD5E1]'
                        }`}
                      >
                        {starterConfirmIdx === 0 ? '▶ ' : ''}
                        {lang === 'ko' ? '예' : 'Yes'}
                      </button>
                      <button
                        type="button"
                        onMouseEnter={() => setStarterConfirmIdx(1)}
                        onClick={() => {
                          retroAudio.playBlip();
                          setStarterConfirmOpen(false);
                        }}
                        className={`gen5-btn py-2 px-4 font-bold text-sm cursor-pointer ${
                          starterConfirmIdx === 1
                            ? 'bg-[#263349] border-[#38BDF8] text-white'
                            : 'bg-[#172030] border-[#334155] text-[#CBD5E1]'
                        }`}
                      >
                        {starterConfirmIdx === 1 ? '▶ ' : ''}
                        {lang === 'ko' ? '아니요' : 'No'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Selection Cry Flash Burst */}
              {starterFlash && (
                <div className="absolute inset-0 z-30 bg-[#2DD4BF]/35 animate-pulse pointer-events-none flex items-center justify-center">
                  <div className="w-28 h-28 rounded-full bg-[#FEF08A]/40 blur-md" />
                </div>
              )}
            </div>
          </div>
        )}

        {screen === 'BATTLE' && battle && (
          <div className="absolute inset-0 z-30">
            <BattleView
              lang={lang}
              battle={battle}
              party={party}
              inventory={inventory}
              caughtSpecies={caughtSpecies}
              onUpdateParty={setParty}
              onUpdateInventory={setInventory}
              onCatchMonster={handleCatchMonster}
              onBattleEnd={handleBattleEnd}
              inputBridgeRef={battleInputRef}
            />
          </div>
        )}

        {screen === 'MENU_MODAL' && (
          <BagPartyModal
            lang={lang}
            party={party}
            inventory={inventory}
            coins={coins}
            caughtSpecies={caughtSpecies}
            currentLocation={zoneTitle}
            onSetLead={(idx) => {
              setParty((prev) => {
                const chosen = prev[idx];
                if (!chosen || isMonsterFainted(chosen)) return prev;
                const rest = prev.filter((_, i) => i !== idx);
                return [chosen, ...rest];
              });
            }}
            onUseItemOnParty={(item, idx) => {
              const target = party[idx];
              if (!target || isMonsterFainted(target)) return;
              const healAmt = item === 'star_gelato' ? 60 : item === 'super_potion' ? 50 : 22;
              retroAudio.playHealJingle();
              setInventory((prev) => ({ ...prev, [item]: prev[item] - 1 }));
              setParty((prev) =>
                prev.map((m, i) =>
                  i === idx ? { ...m, hp: Math.min(m.maxHp, m.hp + healAmt) } : m
                )
              );
            }}
            onOpenCredits={() => {
              simRef.current.keysDown.clear();
              setScreen('OVERWORLD');
              setCreditsModalOpen(true);
            }}
            onClose={() => setScreen('OVERWORLD')}
          />
        )}

        {screen === 'SHOP_MODAL' && (
          <ShopModal
            lang={lang}
            coins={coins}
            inventory={inventory}
            onBuy={(item, cost) => {
              if (coins < cost) return;
              setCoins((c) => c - cost);
              setInventory((prev) => ({ ...prev, [item]: prev[item] + 1 }));
            }}
            onClose={() => setScreen('OVERWORLD')}
          />
        )}

        {screen === 'PC_MODAL' && (
          <PcStorageModal
            lang={lang}
            party={party}
            pcBoxes={pcBoxes}
            onUpdatePartyAndBoxes={(nextParty, nextBoxes) => {
              stateRef.current.party = nextParty;
              stateRef.current.pcBoxes = nextBoxes;
              setParty(nextParty);
              setPcBoxes(nextBoxes);
            }}
            onClose={() => setScreen('OVERWORLD')}
            inputBridgeRef={pcInputRef}
          />
        )}

        {screen === 'GAME_CLEAR' && (
          <HallOfFameOverlay
            lang={lang}
            party={party}
            caughtCount={caughtSpecies.size}
            coins={coins}
            crestNameKo={earnedCrest.ko}
            crestNameEn={earnedCrest.en}
            onContinueExploring={() => setScreen('OVERWORLD')}
            onPlayAgain={() => setScreen('TITLE_MENU')}
          />
        )}

        {/* Smooth Screen Transition Fade Curtain (Title <-> Starter <-> Loaded Game) */}
        <div
          className={`absolute inset-0 z-40 bg-black pointer-events-none transition-opacity duration-300 ${
            screenFade ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* New Game Intro Cutscene: Fade-out -> Typewriter -> 2F Bedroom -> Fade-in */}
        {introCutsceneActive && (
          <IntroCutsceneOverlay
            lang={lang}
            onSetupRoom={handleIntroSetupRoom}
            onComplete={handleIntroComplete}
          />
        )}

        {/* Battle Defeat / Blackout Fade-Out -> Typewriter -> Center Teleport -> Fade-In Sequence */}
        {blackoutActive && (
          <BlackoutOverlay
            lang={lang}
            onTeleport={handleBlackoutTeleport}
            onComplete={handleBlackoutComplete}
          />
        )}

        {/* BGM Manager Settings Modal (Flow Music + IndexedDB Custom Audio Files + Volume) */}
        {bgmModalOpen && (
          <BgmManagerModal
            lang={lang}
            muted={muted}
            onToggleMute={() => {
              const nextMuted = !muted;
              retroAudio.setMuted(nextMuted);
              setMuted(nextMuted);
              if (!nextMuted) retroAudio.playBlip();
            }}
            onClose={() => setBgmModalOpen(false)}
          />
        )}

        {/* Credits (Project Info, Roles, AI Disclosure & Sources) Modal */}
        {creditsModalOpen && (
          <CreditsModal lang={lang} onClose={() => setCreditsModalOpen(false)} />
        )}
      </main>

      {/* Mobile Handheld Virtual Gamepad Deck (Never overlaps canvas, dialogue, or battle buttons) */}
      {screen !== 'GAME_CLEAR' && (
        <div className="w-full max-w-[960px] md:hidden shrink-0">
          <TouchControls
            lang={lang}
            variant="deck"
            bLabelMode={bLabelMode}
            onDirectionChange={handleDirectionInput}
            onActionA={handleActionA}
            onActionB={handleActionB}
          />
        </div>
      )}

      {/* Bottom Controls & Status Strip */}
      {!isExpanded && (
        <footer className="w-full max-w-[960px] mt-1.5 sm:mt-3 px-2.5 sm:px-0 pb-1 sm:pb-0 flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs text-[#94A3B8] shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <span className="hidden md:inline">
            {lang === 'ko'
              ? 'WASD/방향키 이동 · Space 대화/조사 · I 포켓몬 도감 · M 메뉴'
              : 'WASD / Arrows Move · Space Interact · I Pokédex · M Menu'}
          </span>
          <span className="hidden md:inline" aria-hidden="true">
            ·
          </span>
          <span className="font-pixel text-[#CBD5E1] tabular-nums">
            {lang === 'ko' ? `포켓몬 도감 ${caughtSpecies.size}/8` : `Pokédex ${caughtSpecies.size}/8`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-pixel text-[#38BDF8] tabular-nums">{`${coins}G`}</span>
          <span aria-hidden="true">·</span>
          <span className="font-pixel text-[#CBD5E1] tabular-nums">
            {lang === 'ko'
              ? `캡처 큐브 ${inventory.capture_cube}개`
              : `Cubes x${inventory.capture_cube}`}
          </span>
          {hasArenaCrest && (
            <>
              <span aria-hidden="true">·</span>
              <button
                onClick={() => {
                  retroAudio.playBlip();
                  setScreen('GAME_CLEAR');
                }}
                className="inline-flex items-center gap-1 font-pixel text-[#FACC15] hover:underline cursor-pointer"
                title={lang === 'ko' ? '명예의 전당 화면 다시 보기' : 'View Hall of Legends'}
              >
                <img
                  src={sprites.icons.arenaCrest}
                  alt={lang === 'ko' ? earnedCrest.ko : earnedCrest.en}
                  className="w-3.5 h-3.5 pixelated"
                />
                <span>{lang === 'ko' ? earnedCrest.ko : earnedCrest.en}</span>
              </button>
            </>
          )}
        </div>
      </footer>
      )}
    </div>
  );
}
