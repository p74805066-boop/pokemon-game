import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Maximize2, Minimize2 } from 'lucide-react';
import { BagPartyModal } from './components/BagPartyModal';
import { BattleView } from './components/BattleView';
import { HallOfFameOverlay } from './components/HallOfFameOverlay';
import { PixelSprite } from './components/PixelSprite';
import { PokemonMiniDexCard } from './components/PokemonMiniDexCard';
import { ShopModal } from './components/ShopModal';
import { TouchControls } from './components/TouchControls';
import { retroAudio } from './game/audio';
import { getGen5Sprites } from './game/gen5Sprites';
import { createMonster, getHpStatus, SPECIES, TYPE_COLORS } from './game/pokedex';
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

interface DialogueState {
  speaker: string;
  lines: string[];
  index: number;
  onComplete?: () => void;
}

export default function App() {
  const [lang, setLang] = useState<Language>('ko');
  const [selectedStarter, setSelectedStarter] = useState<'leafkit' | 'emberpup' | 'droplette'>('leafkit');
  const [screen, setScreen] = useState<GameScreenState>('TITLE_MENU');
  const [muted, setMuted] = useState(false);

  const [party, setParty] = useState<MonsterInstance[]>(() => [createMonster('leafkit', 5)]);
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
  const [isExpanded, setIsExpanded] = useState(false);
  const [canvasSize, setCanvasSize] = useState<{ w: number; h: number }>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? MOBILE_VIEW : DESKTOP_VIEW
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasSizeRef = useRef(canvasSize);
  canvasSizeRef.current = canvasSize;
  const bannerTimerRef = useRef<number | null>(null);
  const battleInputRef = useRef<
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
    collectedPickups,
    claimedGifts,
    defeatedTamers,
    caughtSpecies,
    party,
    coins,
    hasArenaCrest,
    encounterFlash,
    inspectedMonster,
  });
  stateRef.current = {
    screen,
    lang,
    dialogue,
    collectedPickups,
    claimedGifts,
    defeatedTamers,
    caughtSpecies,
    party,
    coins,
    hasArenaCrest,
    encounterFlash,
    inspectedMonster,
  };

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const triggerBattle = useCallback((ctx: BattleContext) => {
    if (stateRef.current.encounterFlash) return;
    retroAudio.playEncounter();
    setInspectedMonster(null);
    setEncounterFlash(true);
    simRef.current.keysDown.clear();
    setTimeout(() => {
      setEncounterFlash(false);
      setBattle(ctx);
      setScreen('BATTLE');
    }, 420);
  }, []);

  const healWholeParty = useCallback(() => {
    retroAudio.playHealJingle();
    simRef.current.healFlashAlpha = 0.72;
    setParty((prev) =>
      prev.map((mon) => ({
        ...mon,
        hp: mon.maxHp,
        moves: mon.moves.map((m) => ({ ...m, pp: m.maxPp })),
      }))
    );
    showToast(
      stateRef.current.lang === 'ko'
        ? '모든 크리처의 체력과 PP가 완전히 회복되었습니다!'
        : 'All Astral Monsters restored to full HP & PP!'
    );
  }, [showToast]);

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

  const startNewGameWithStarter = useCallback(
    (starterId: 'leafkit' | 'emberpup' | 'droplette') => {
      retroAudio.playBlip();
      setSelectedStarter(starterId);
      setParty([createMonster(starterId, 5)]);
      setInventory({ capture_cube: 8, potion: 3, super_potion: 1, star_gelato: 1 });
      setCoins(200);
      setCaughtSpecies(new Set([starterId]));
      setCollectedPickups(new Set());
      setClaimedGifts(new Set());
      setDefeatedTamers(new Set());
      setHasArenaCrest(false);
      setDialogue(null);
      setBattle(null);
      setInspectedMonster(null);
      setFacingDoorPortal(null);
      setMapId('plaza');
      const initialCooldown = INITIAL_MAPS.plaza.encounterConfig.cooldownSteps;
      setCooldownStepsUi(initialCooldown);
      const startZone = getZoneName(INITIAL_MAPS.plaza, 16, 14, stateRef.current.lang);
      setZoneTitle(startZone);
      triggerLocationBanner(startZone);
      simRef.current = {
        mapId: 'plaza',
        tx: 16,
        ty: 14,
        x: 16,
        y: 14,
        startX: 16,
        startY: 14,
        targetX: 16,
        targetY: 14,
        moveProgress: 1,
        dir: 'up',
        partnerX: 15,
        partnerY: 14,
        partnerStartX: 15,
        partnerStartY: 14,
        partnerTargetX: 15,
        partnerTargetY: 14,
        partnerDir: 'up',
        roamingWilds: createInitialRoamingWilds(),
        healFlashAlpha: 0,
        encounterCooldownSteps: initialCooldown,
        isTransitioning: false,
        keysDown: new Set<string>(),
      };
      setScreen('OVERWORLD');
    },
    [triggerLocationBanner]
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
    if (st.screen !== 'OVERWORLD' || st.encounterFlash) return;

    if (st.inspectedMonster) {
      retroAudio.playBlip();
      setInspectedMonster(null);
      return;
    }

    if (st.dialogue) {
      retroAudio.playBlip();
      if (st.dialogue.index + 1 < st.dialogue.lines.length) {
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
        setDialogue({
          speaker,
          lines: st.lang === 'ko' ? npc.dialogueKo : npc.dialogueEn,
          index: 0,
          onComplete: () => healWholeParty(),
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
                  '청람 배지를 거머쥔 챔피언답게 정말 눈부신 실력이었어! 앞으로도 파트너 크리처와 함께 아스트리아 대륙을 자유롭게 모험해 줘.',
                ]
              : [
                  'You truly shine like a Hall of Legends Champion! Keep exploring Astria alongside your partner creature!',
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
        retroAudio.playBlip();
        const leadName = st.party[0]
          ? st.lang === 'ko'
            ? SPECIES[st.party[0].speciesId]?.nameKo
            : SPECIES[st.party[0].speciesId]?.nameEn
          : '-';
        setDialogue({
          speaker:
            st.lang === 'ko'
              ? pickup.titleKo || '모험가 단말기'
              : pickup.titleEn || 'Explorer Terminal',
          lines:
            st.lang === 'ko'
              ? [
                  `${pickup.textKo} 현재 파티 ${st.party.length}마리 (대표: ${leadName}) · 몬스터 도감 ${st.caughtSpecies.size}/8종 · 소지금 ${st.coins}G.`,
                  '메뉴 [M]에서 파티 순서를 바꾸거나 몬스터 도감 정보를 자세히 확인할 수 있습니다.',
                ]
              : [
                  `${pickup.textEn} Party: ${st.party.length} (Lead: ${leadName}) · Monster Codex: ${st.caughtSpecies.size}/8 · Gold: ${st.coins}G.`,
                  'Open Menu [M] anytime to reorder your party or review Monster Codex entries.',
                ],
          index: 0,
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
  }, [healWholeParty, performPortalTransition, showToast, triggerBattle]);

  const cycleStarter = useCallback((delta: -1 | 1) => {
    const order: ('leafkit' | 'emberpup' | 'droplette')[] = ['leafkit', 'emberpup', 'droplette'];
    retroAudio.playBlip();
    setSelectedStarter((prev) => order[(order.indexOf(prev) + delta + order.length) % order.length]);
  }, []);

  const handleActionA = useCallback(() => {
    const st = stateRef.current;
    if (st.screen === 'TITLE_MENU') {
      startNewGameWithStarter(selectedStarter);
      return;
    }
    if (st.screen === 'BATTLE') {
      battleInputRef.current?.('confirm');
      return;
    }
    if (st.screen === 'GAME_CLEAR') {
      retroAudio.playBlip();
      setScreen('OVERWORLD');
      return;
    }
    handleInteract();
  }, [handleInteract, selectedStarter, startNewGameWithStarter]);

  const handleActionB = useCallback(() => {
    const st = stateRef.current;
    if (st.screen === 'BATTLE') {
      battleInputRef.current?.('cancel');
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
        simRef.current.keysDown.add(mapped);
        const st = stateRef.current;
        if (st.screen === 'TITLE_MENU' && (dir === 'left' || dir === 'right')) {
          cycleStarter(dir === 'left' ? -1 : 1);
        } else if (st.screen === 'BATTLE') {
          battleInputRef.current?.(dir);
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

      if (stateRef.current.screen === 'BATTLE') {
        return;
      }

      if (stateRef.current.screen === 'TITLE_MENU') {
        if (key === 'arrowleft' || key === 'a') {
          cycleStarter(-1);
          return;
        }
        if (key === 'arrowright' || key === 'd') {
          cycleStarter(1);
          return;
        }
      }

      if (key === 'escape') {
        if (stateRef.current.inspectedMonster) {
          setInspectedMonster(null);
          return;
        }
        if (
          stateRef.current.screen === 'MENU_MODAL' ||
          stateRef.current.screen === 'SHOP_MODAL'
        ) {
          setScreen('OVERWORLD');
        }
        return;
      }

      if (
        (key === 'b' || key === 'm') &&
        (stateRef.current.screen === 'OVERWORLD' || stateRef.current.screen === 'MENU_MODAL')
      ) {
        handleActionB();
        return;
      }

      if (key === 'i' && stateRef.current.screen === 'OVERWORLD') {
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

      if (st.screen === 'OVERWORLD' && !st.dialogue && !st.encounterFlash && !sim.isTransitioning) {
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
                    `눈부신 승부였어! 너와 파트너 크리처의 호흡에 완전히 매료됐는걸! 상금 ${result.rewardCoins}G를 받아 줘.`,
                    `승리의 증표로 청람 아스트랄 아레나의 '${crestKo}'를 수여할게! 축하해, 아스트리아 명예의 전당 등록을 시작하자!`,
                  ]
                : [
                    `What a dazzling match! The bond with your Astral Monsters completely blew me away! Take ${result.rewardCoins}G as your reward.`,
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
        simRef.current.mapId = 'healstation';
        simRef.current.tx = 6;
        simRef.current.ty = 5;
        simRef.current.x = 6;
        simRef.current.y = 5;
        simRef.current.startX = 6;
        simRef.current.startY = 5;
        simRef.current.targetX = 6;
        simRef.current.targetY = 5;
        simRef.current.dir = 'up';
        simRef.current.partnerX = 6;
        simRef.current.partnerY = 6;
        simRef.current.partnerStartX = 6;
        simRef.current.partnerStartY = 6;
        simRef.current.partnerTargetX = 6;
        simRef.current.partnerTargetY = 6;
        simRef.current.partnerDir = 'up';
        simRef.current.moveProgress = 1;
        simRef.current.encounterCooldownSteps = 0;
        setCooldownStepsUi(0);
        setMapId('healstation');
        const hsTitle =
          lang === 'ko' ? '별빛마을 - 힐링 스테이션' : 'Starlight Town - Healing Station';
        setZoneTitle(hsTitle);
        triggerLocationBanner(hsTitle);
        healWholeParty();
      }
    },
    [healWholeParty, lang, showToast, triggerLocationBanner]
  );

  const handleCatchMonster = useCallback(
    (caught: MonsterInstance) => {
      setCaughtSpecies((prev) => {
        const next = new Set(prev).add(caught.speciesId);
        if (next.size === 8 && prev.size < 8) {
          showToast(
            lang === 'ko'
              ? '축하합니다! 몬스터 도감 8종을 모두 완성했습니다!'
              : 'Amazing! You completed the Monster Codex (8/8)!'
          );
        }
        return next;
      });
      setParty((prev) => (prev.length < 6 ? [...prev, caught] : [...prev.slice(0, 5), caught]));
    },
    [lang, showToast]
  );

  const leadMon = party[0];
  const leadSpecies = SPECIES[leadMon.speciesId];
  const leadType = TYPE_COLORS[leadSpecies.type];
  const leadStatus = getHpStatus(leadMon.hp, leadMon.maxHp, lang);
  const hpPercent = Math.max(0, Math.round((leadMon.hp / leadMon.maxHp) * 100));

  const bLabelMode: 'menu' | 'cancel' =
    screen === 'MENU_MODAL' ||
    screen === 'SHOP_MODAL' ||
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
              ? '오리지널 크리처 수집 2.5D 도트 RPG'
              : 'Original 2.5D Pixel Creature RPG'}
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
              const nextMuted = !muted;
              retroAudio.muted = nextMuted;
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
        {screen !== 'BATTLE' && screen !== 'TITLE_MENU' && screen !== 'GAME_CLEAR' && (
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
                  retroAudio.playBlip();
                  setInspectedMonster((prev) =>
                    prev?.isPartner
                      ? null
                      : { monster: leadMon, isPartner: true, caught: true }
                  );
                }}
                aria-label={lang === 'ko' ? '파트너 크리처 도감 정보 보기' : 'Inspect partner creature'}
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
        {facingDoorPortal && !dialogue && screen === 'OVERWORLD' && (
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
        {screen === 'OVERWORLD' && !dialogue && (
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

        {/* Retro Dialogue Box */}
        {dialogue && screen === 'OVERWORLD' && (
          <div
            onClick={handleInteract}
            className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 z-20 gen5-dialogue p-4 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-sm sm:text-base text-[#38BDF8]">
                {dialogue.speaker}
              </span>
              <span className="font-pixel text-[11px] text-[#CBD5E1]">
                {dialogue.index + 1}/{dialogue.lines.length} · A ▼
              </span>
            </div>
            <p className="text-[15px] sm:text-base font-medium text-white leading-relaxed">
              {dialogue.lines[dialogue.index]}
            </p>
          </div>
        )}

        {/* ORIGINAL TITLE SCREEN WITH STARTER CREATURE SELECTION */}
        {screen === 'TITLE_MENU' && (
          <div className="absolute inset-0 z-30 bg-[#0B0E14]/78 flex items-center justify-center p-4">
            <div className="gen5-panel max-w-lg w-full p-5 sm:p-6 text-center">
              <div className="font-pixel text-[10px] text-[#2DD4BF] tracking-widest mb-1">
                {lang === 'ko'
                  ? '아스트리아 대륙 · 오리지널 2.5D 도트 RPG'
                  : 'ASTRIA CONTINENT · ORIGINAL 2.5D PIXEL RPG'}
              </div>
              <h2 className="font-pixel text-xl sm:text-2xl text-white mb-2">
                {lang === 'ko' ? '아스트랄 크로니클' : 'ASTRAL CHRONICLE'}
              </h2>
              <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed mb-4">
                {lang === 'ko'
                  ? '별빛마을에서 출발해 산들바람 들판길을 지나 청람시티 아스트랄 아레나에 도전하세요! 첫 파트너 아스트랄 몬스터를 선택해 모험을 시작합니다.'
                  : 'Journey from Starlight Town across Breezy Meadow Trail to challenge the Azure City Astral Arena! Choose your partner creature to begin.'}
              </p>

              {/* Choose Original Starter Creature */}
              <div className="grid grid-cols-3 gap-2.5 mb-4">
                {(['leafkit', 'emberpup', 'droplette'] as const).map((id) => {
                  const sp = SPECIES[id];
                  const tInfo = TYPE_COLORS[sp.type];
                  const active = selectedStarter === id;
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        retroAudio.playBlip();
                        setSelectedStarter(id);
                      }}
                      className={`p-2.5 border-2 flex flex-col items-center cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#222D3F] border-[#2DD4BF]'
                          : 'bg-[#121720] border-[#2C374B] hover:border-[#556888]'
                      }`}
                    >
                      <PixelSprite speciesId={id} size={52} animate={active} />
                      <span className="font-bold text-xs text-white mt-1">
                        {lang === 'ko' ? sp.nameKo : sp.nameEn}
                      </span>
                      <span
                        className="font-pixel text-[9px] px-1.5 py-0.5 mt-0.5"
                        style={{ backgroundColor: tInfo.bg, color: tInfo.text }}
                      >
                        {lang === 'ko' ? tInfo.labelKo : tInfo.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => startNewGameWithStarter(selectedStarter)}
                className="gen5-btn w-full bg-[#0F766E] text-white font-bold text-sm sm:text-base py-2.5 px-6 cursor-pointer"
              >
                {lang === 'ko' ? '모험 시작하기' : 'Enter Starlight Town'}
              </button>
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
                const rest = prev.filter((_, i) => i !== idx);
                return [chosen, ...rest];
              });
            }}
            onUseItemOnParty={(item, idx) => {
              const healAmt = item === 'star_gelato' ? 60 : item === 'super_potion' ? 50 : 22;
              retroAudio.playHealJingle();
              setInventory((prev) => ({ ...prev, [item]: prev[item] - 1 }));
              setParty((prev) =>
                prev.map((m, i) =>
                  i === idx ? { ...m, hp: Math.min(m.maxHp, m.hp + healAmt) } : m
                )
              );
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
              ? 'WASD/방향키 이동 · Space 대화/조사 · I 몬스터 도감 · M 메뉴'
              : 'WASD / Arrows Move · Space Interact · I Codex · M Menu'}
          </span>
          <span className="hidden md:inline" aria-hidden="true">
            ·
          </span>
          <span className="font-pixel text-[#CBD5E1] tabular-nums">
            {lang === 'ko' ? `몬스터 도감 ${caughtSpecies.size}/8` : `Codex ${caughtSpecies.size}/8`}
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
