import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { BagPartyModal } from './components/BagPartyModal';
import { BattleView } from './components/BattleView';
import { PixelSprite } from './components/PixelSprite';
import { PokemonMiniDexCard } from './components/PokemonMiniDexCard';
import { ShopModal } from './components/ShopModal';
import { retroAudio } from './game/audio';
import { getGen5Sprites } from './game/gen5Sprites';
import { createPokemon, getHpStatus, SPECIES, TYPE_COLORS } from './game/pokedex';
import {
  BattleContext,
  Direction,
  GameScreenState,
  Inventory,
  Language,
  MapId,
  NpcEntity,
  PokemonInstance,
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
  pokeball: { ko: '몬스터볼', en: 'Pokéball' },
  potion: { ko: '상처약', en: 'Potion' },
  super_potion: { ko: '좋은상처약', en: 'Super Potion' },
  casteliacone: { ko: '구름아이스', en: 'Casteliacone' },
};

const VIEW_W = 640;
const VIEW_H = 400;

interface DialogueState {
  speaker: string;
  lines: string[];
  index: number;
  onComplete?: () => void;
}

export default function App() {
  const [lang, setLang] = useState<Language>('ko');
  const [selectedStarter, setSelectedStarter] = useState<'snivy' | 'tepig' | 'oshawott'>('snivy');
  const [screen, setScreen] = useState<GameScreenState>('TITLE_MENU');
  const [muted, setMuted] = useState(false);

  const [party, setParty] = useState<PokemonInstance[]>(() => [createPokemon('snivy', 5)]);
  const [inventory, setInventory] = useState<Inventory>({
    pokeball: 8,
    potion: 3,
    super_potion: 1,
    casteliacone: 1,
  });
  const [coins, setCoins] = useState(200);
  const [caughtSpecies, setCaughtSpecies] = useState<Set<string>>(() => new Set(['snivy']));
  const [collectedPickups, setCollectedPickups] = useState<Set<string>>(() => new Set());
  const [claimedGifts, setClaimedGifts] = useState<Set<string>>(() => new Set());
  const [defeatedTrainers, setDefeatedTrainers] = useState<Set<string>>(() => new Set());

  const [mapId, setMapId] = useState<MapId>('plaza');
  const [zoneTitle, setZoneTitle] = useState<string>('구름시티 - 중앙 광장');
  const [locationBanner, setLocationBanner] = useState<{ key: number; title: string } | null>(null);
  const [mapFade, setMapFade] = useState(false);
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [battle, setBattle] = useState<BattleContext | null>(null);
  const [encounterFlash, setEncounterFlash] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [cooldownStepsUi, setCooldownStepsUi] = useState<number>(
    INITIAL_MAPS.plaza.encounterConfig.cooldownSteps
  );
  const [inspectedPokemon, setInspectedPokemon] = useState<{
    pokemon: PokemonInstance;
    isPartner?: boolean;
    caught?: boolean;
  } | null>(null);
  const [facingDoorPortal, setFacingDoorPortal] = useState<PortalTransition | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const sprites = getGen5Sprites();

  const simRef = useRef({
    mapId: 'plaza' as MapId,
    // Spawn in Castelia City Central Plaza facing the Fountain & Red-Dome Pokemon Center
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
    defeatedTrainers,
    caughtSpecies,
    party,
    coins,
    encounterFlash,
    inspectedPokemon,
  });
  stateRef.current = {
    screen,
    lang,
    dialogue,
    collectedPickups,
    claimedGifts,
    defeatedTrainers,
    caughtSpecies,
    party,
    coins,
    encounterFlash,
    inspectedPokemon,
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
    setInspectedPokemon(null);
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
        ? '모든 포켓몬의 체력과 PP가 완전히 회복되었습니다!'
        : 'All Pokémon restored to full HP & PP!'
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
        setInspectedPokemon(null);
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
    (starterId: 'snivy' | 'tepig' | 'oshawott') => {
      retroAudio.playBlip();
      setSelectedStarter(starterId);
      setParty([createPokemon(starterId, 5)]);
      setInventory({ pokeball: 8, potion: 3, super_potion: 1, casteliacone: 1 });
      setCoins(200);
      setCaughtSpecies(new Set([starterId]));
      setCollectedPickups(new Set());
      setClaimedGifts(new Set());
      setDefeatedTrainers(new Set());
      setDialogue(null);
      setBattle(null);
      setInspectedPokemon(null);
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
    if (st.inspectedPokemon) {
      setInspectedPokemon(null);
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
      setInspectedPokemon({
        pokemon: createPokemon(facingWild.speciesId, facingWild.level),
        caught: st.caughtSpecies.has(facingWild.speciesId),
      });
      return;
    }

    if (st.party[0]) {
      setInspectedPokemon({
        pokemon: st.party[0],
        isPartner: true,
        caught: true,
      });
    }
  }, []);

  const handleInteract = useCallback(() => {
    const st = stateRef.current;
    if (st.screen !== 'OVERWORLD' || st.encounterFlash) return;

    if (st.inspectedPokemon) {
      retroAudio.playBlip();
      setInspectedPokemon(null);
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

    // Interactive door entry/exit when pressing Space / Enter / 확인 in front of a door
    const doorPortal = map.portals.find((p) => p.isDoor && p.x === fx && p.y === fy);
    if (doorPortal) {
      performPortalTransition(doorPortal);
      return;
    }

    const tileAhead = map.tiles[fy]?.[fx];
    const canTalkAcrossCounter =
      tileAhead === 'counter' || tileAhead === 'heal_pad' || tileAhead === 'wall_center';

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
                    `방금 드린 ${itemLabel.ko}은(는) 유용하게 쓰고 계신가요? 즐거운 하나지방 여행 되세요!`,
                  ]
                : [
                    `Hope those ${itemLabel.en}s help on your journey! Enjoy exploring Castelia City!`,
                  ],
            index: 0,
          });
        }
        return;
      }

      if (npc.isTrainer && !st.defeatedTrainers.has(npc.id)) {
        setDialogue({
          speaker,
          lines: st.lang === 'ko' ? npc.dialogueKo : npc.dialogueEn,
          index: 0,
          onComplete: () => {
            const team = (npc.trainerTeam || []).map((t) => createPokemon(t.speciesId, t.level));
            triggerBattle({
              kind: 'trainer',
              trainerId: npc.id,
              trainerNameEn: npc.nameEn,
              trainerNameKo: npc.nameKo,
              enemyTeam: team,
              enemyIndex: 0,
              rewardCoins: npc.rewardCoins || 350,
            });
          },
        });
        return;
      }

      const postLines =
        npc.isTrainer && st.defeatedTrainers.has(npc.id)
          ? npc.id === 'trainer_hilda'
            ? st.lang === 'ko'
              ? ['대단한 실력이야! 동쪽의 태엽 동굴에도 희귀한 포켓몬들이 기다리고 있을 거야.']
              : ['Awesome battle! You should explore Clockwork Cave to the east of the plaza too!']
            : st.lang === 'ko'
            ? ['정말 인상적인 배틀이었어. 1번 도로나 태엽 동굴에서도 새로운 포켓몬을 만나봐!']
            : ['Impressive battle! Try exploring Route 1 to the west or Clockwork Cave to the east!']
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
      if (pickup.kind === 'pc') {
        retroAudio.playBlip();
        const leadName = st.party[0]
          ? st.lang === 'ko'
            ? SPECIES[st.party[0].speciesId]?.nameKo
            : SPECIES[st.party[0].speciesId]?.nameEn
          : '-';
        setDialogue({
          speaker: st.lang === 'ko' ? pickup.titleKo || '송화의 PC' : pickup.titleEn || "Amanita's PC",
          lines:
            st.lang === 'ko'
              ? [
                  `${pickup.textKo} 현재 파티 ${st.party.length}마리 (대표: ${leadName}) · 도감 등록 ${st.caughtSpecies.size}/8종 · 소지금 ${st.coins}원.`,
                  '메뉴 [M]에서 파티 순서를 바꾸거나 포켓몬 도감 정보를 자세히 확인할 수 있습니다.',
                ]
              : [
                  `${pickup.textEn} Party: ${st.party.length} (Lead: ${leadName}) · Pokédex: ${st.caughtSpecies.size}/8 · Coins: ${st.coins}P.`,
                  'Open Menu [M] anytime to reorder your party or review Pokédex entries.',
                ],
          index: 0,
        });
      } else if (pickup.kind === 'sign') {
        retroAudio.playBlip();
        setDialogue({
          speaker:
            st.lang === 'ko'
              ? pickup.titleKo || '지역 안내판'
              : pickup.titleEn || 'Area Directory',
          lines: [st.lang === 'ko' ? pickup.textKo : pickup.textEn],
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }

      if (key === 'escape') {
        if (stateRef.current.inspectedPokemon) {
          setInspectedPokemon(null);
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
        retroAudio.playBlip();
        setInspectedPokemon(null);
        setScreen((prev) => (prev === 'MENU_MODAL' ? 'OVERWORLD' : 'MENU_MODAL'));
        return;
      }

      if (key === 'i' && stateRef.current.screen === 'OVERWORLD') {
        inspectOnDemand();
        return;
      }

      if (key === ' ' || key === 'enter') {
        if (stateRef.current.screen === 'TITLE_MENU') {
          startNewGameWithStarter(selectedStarter);
          return;
        }
        handleInteract();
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
  }, [handleInteract, inspectOnDemand, selectedStarter, startNewGameWithStarter]);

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

            // Check multi-map portal transitions (Buildings, Route 1, Clockwork Cave, Central Plaza)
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
                  enemyTeam: [createPokemon(hitWild.speciesId, hitWild.level)],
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
                const pool = zone?.speciesPool || [{ speciesId: 'pidove', minLv: 4, maxLv: 5 }];
                const pick = pool[Math.floor(Math.random() * pool.length)];
                const lv = pick.minLv + Math.floor(Math.random() * (pick.maxLv - pick.minLv + 1));
                triggerBattle({
                  kind: 'wild',
                  enemyTeam: [createPokemon(pick.speciesId, lv)],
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
                enemyTeam: [createPokemon(wildOnTile.speciesId, wildOnTile.level)],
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
          const leadSpeciesId = st.party[0]?.speciesId || 'snivy';
          renderOverworld(ctx, VIEW_W, VIEW_H, {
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
            defeatedTrainers: st.defeatedTrainers,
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
      trainerId?: string;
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

      if (result.trainerId && result.outcome === 'win') {
        setDefeatedTrainers((prev) => new Set(prev).add(result.trainerId!));
        const tNameKo = result.trainerId === 'trainer_hilda' ? '투지' : '체렌';
        const tNameEn = result.trainerId === 'trainer_hilda' ? 'Hilda' : 'Cheren';
        showToast(
          lang === 'ko'
            ? `${tNameKo}와(과)의 배틀에서 승리! 상금 ${result.rewardCoins}원 획득!`
            : `Defeated ${tNameEn}! Earned ${result.rewardCoins}P!`
        );
      }

      if (result.outcome !== 'fainted') {
        const currentCd = INITIAL_MAPS[simRef.current.mapId].encounterConfig.cooldownSteps;
        simRef.current.encounterCooldownSteps = currentCd;
        setCooldownStepsUi(currentCd);
      }

      if (result.outcome === 'fainted') {
        simRef.current.mapId = 'pokecenter';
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
        setMapId('pokecenter');
        const pcTitle =
          lang === 'ko' ? '구름시티 - 포켓몬센터' : 'Castelia City - Pokémon Center';
        setZoneTitle(pcTitle);
        triggerLocationBanner(pcTitle);
        healWholeParty();
      }
    },
    [healWholeParty, lang, showToast, triggerLocationBanner]
  );

  const handleCatchPokemon = useCallback(
    (caught: PokemonInstance) => {
      setCaughtSpecies((prev) => {
        const next = new Set(prev).add(caught.speciesId);
        if (next.size === 8 && prev.size < 8) {
          showToast(
            lang === 'ko'
              ? '축하합니다! 하나지방 도감 8종을 모두 완성했습니다!'
              : 'Amazing! You completed the Unova Pokédex (8/8)!'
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

  const pressVirtualKey = (k: string, down: boolean) => {
    if (down) simRef.current.keysDown.add(k);
    else simRef.current.keysDown.delete(k);
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0E14] text-[#F1F5F9] flex flex-col items-center justify-center px-3 py-4 sm:px-6">
      {/* Sleek Gen 5 DS Header Strip */}
      <header className="w-full max-w-[960px] flex items-center justify-between gap-4 mb-3">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="font-pixel text-base sm:text-lg tracking-tight text-white whitespace-nowrap">
            {lang === 'ko' ? '구름시티 2.5D' : 'UNOVA 2.5D'}
          </h1>
          <span className="hidden sm:inline text-xs text-[#94A3B8] whitespace-nowrap">
            {lang === 'ko'
              ? '블랙 & 화이트 스타일 하나지방 멀티 맵 RPG'
              : 'Gen 5 Castelia City Multi-Area RPG'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center bg-[#141923] border border-[#323E54] p-0.5">
            <button
              onClick={() => {
                retroAudio.playBlip();
                setLang('ko');
              }}
              className={`px-2.5 py-1 text-xs font-bold cursor-pointer transition-colors ${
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
              className={`px-2.5 py-1 text-xs font-bold cursor-pointer transition-colors ${
                lang === 'en' ? 'bg-[#253247] text-[#38BDF8]' : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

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
            className="gen5-btn bg-[#19202D] text-[#CBD5E1] p-2 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => {
              retroAudio.playBlip();
              setScreen('TITLE_MENU');
            }}
            className="gen5-btn bg-[#19202D] text-[#CBD5E1] px-2.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === 'ko' ? '타이틀' : 'Title'}</span>
          </button>
        </div>
      </header>

      {/* Main 2.5D DS Viewport */}
      <main className="relative w-full max-w-[960px] aspect-[16/10] bg-[#090C11] border-4 border-[#273142] shadow-2xl overflow-hidden">
        <canvas
          ref={canvasRef}
          width={VIEW_W}
          height={VIEW_H}
          className="w-full h-full block pixelated"
        />

        {/* Gen 5 Dark Retro Overworld HUD */}
        {screen !== 'BATTLE' && screen !== 'TITLE_MENU' && (
          <div className="absolute top-0 left-0 right-0 z-20 p-2.5 sm:p-3 flex items-start justify-between gap-2 pointer-events-none">
            {/* Location Header Plaque (Gen 5 Style) */}
            <div className="gen5-plaque px-3 py-1.5 sm:px-4 sm:py-2 flex items-center gap-2 pointer-events-auto">
              <span className="inline-block w-2 h-2 rotate-45 bg-[#38BDF8] shrink-0" />
              <span className="font-pixel text-[10px] sm:text-xs text-white whitespace-nowrap">
                {zoneTitle}
              </span>
              {!INDOOR_MAP_IDS.has(mapId) && cooldownStepsUi > 0 && (
                <span className="hidden md:inline font-pixel text-[9px] text-[#38BDF8] tabular-nums whitespace-nowrap">
                  · {lang === 'ko' ? `안전 ${cooldownStepsUi}보` : `Safe ${cooldownStepsUi}`}
                </span>
              )}
            </div>

            {/* Right Cluster: Clickable Partner Status + Retro Menu Button */}
            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                onClick={() => {
                  retroAudio.playBlip();
                  setInspectedPokemon((prev) =>
                    prev?.isPartner
                      ? null
                      : { pokemon: leadMon, isPartner: true, caught: true }
                  );
                }}
                aria-label={lang === 'ko' ? '파트너 포켓몬 정보 보기' : 'Inspect partner Pokémon'}
                className="gen5-panel px-2.5 py-1.5 flex items-center gap-2 hover:border-[#38BDF8] cursor-pointer text-left"
              >
                <PixelSprite speciesId={leadMon.speciesId} size={24} animate={false} />
                <div className="flex flex-col">
                  <div className="flex items-center justify-between gap-1.5 text-[10px] font-pixel leading-none mb-1">
                    <span className="text-white">
                      {lang === 'ko' ? leadSpecies.nameKo : leadSpecies.nameEn}
                    </span>
                    <span
                      className="px-1 py-0.5 text-[8px] shrink-0"
                      style={{ backgroundColor: leadType.bg, color: leadType.text }}
                    >
                      {lang === 'ko' ? leadType.labelKo : leadType.labelEn}
                    </span>
                    <span className="text-[#38BDF8] tabular-nums">
                      Lv.{leadMon.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-16 sm:w-20 h-2 bg-[#090C11] border border-[#3C4A62]">
                      <div
                        className={`h-full transition-all duration-200 ${leadStatus.colorClass}`}
                        style={{ width: `${hpPercent}%` }}
                      />
                    </div>
                    <span className="font-pixel text-[9px] text-[#CBD5E1] tabular-nums">
                      {leadStatus.label}
                    </span>
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  retroAudio.playBlip();
                  setInspectedPokemon(null);
                  setScreen((prev) => (prev === 'MENU_MODAL' ? 'OVERWORLD' : 'MENU_MODAL'));
                }}
                className="gen5-panel px-2.5 py-1.5 hover:border-[#38BDF8] cursor-pointer flex items-center gap-1.5"
              >
                <img
                  src={sprites.icons.bag}
                  alt={lang === 'ko' ? '메뉴 가방' : 'Menu'}
                  className="w-5 h-5 pixelated"
                />
                <span className="font-pixel text-[10px] text-white hidden sm:inline">
                  {lang === 'ko' ? '메뉴' : 'MENU'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Overworld Mini-Pokédex Inspection Card (Partner or Nearby Wild Pokémon) */}
        {inspectedPokemon && screen === 'OVERWORLD' && (
          <div className="absolute top-16 right-3 z-20">
            <PokemonMiniDexCard
              lang={lang}
              pokemon={inspectedPokemon.pokemon}
              isPartner={inspectedPokemon.isPartner}
              caught={inspectedPokemon.caught}
              compact={true}
              onClose={() => setInspectedPokemon(null)}
            />
          </div>
        )}

        {/* Gen 5 Location Slide-In Banner on Map / Area Entry */}
        {locationBanner && screen === 'OVERWORLD' && (
          <div
            key={locationBanner.key}
            className="animate-location-banner absolute top-14 left-3 z-20 gen5-plaque px-4 py-2 pointer-events-none"
          >
            <div className="text-[10px] font-pixel text-[#38BDF8] tracking-wider mb-0.5">
              {lang === 'ko' ? '현재 지역' : 'AREA'}
            </div>
            <div className="font-bold text-sm sm:text-base text-white whitespace-nowrap">
              {locationBanner.title}
            </div>
          </div>
        )}

        {toastMsg && screen === 'OVERWORLD' && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 gen5-panel px-4 py-1.5 text-xs sm:text-sm font-bold text-[#38BDF8] whitespace-nowrap pointer-events-none">
            {toastMsg}
          </div>
        )}

        {/* Smooth Area Transition Fade Curtain */}
        <div
          className={`absolute inset-0 z-30 bg-[#090C11] pointer-events-none transition-opacity duration-150 ${
            mapFade ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {encounterFlash && (
          <div className="absolute inset-0 z-40 bg-white animate-pulse pointer-events-none" />
        )}

        {/* Interactive Door Entry / Exit Prompt when facing a doorway */}
        {facingDoorPortal && !dialogue && screen === 'OVERWORLD' && (
          <button
            onClick={() => performPortalTransition(facingDoorPortal)}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 gen5-plaque px-3.5 py-1.5 flex items-center gap-2 hover:border-[#38BDF8] cursor-pointer"
          >
            <span className="font-pixel text-[10px] text-[#38BDF8]">SPACE</span>
            <span className="text-xs sm:text-sm font-bold text-white whitespace-nowrap">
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

        {/* Gen 5 Dialogue Box */}
        {dialogue && screen === 'OVERWORLD' && (
          <div
            onClick={handleInteract}
            className="absolute bottom-3 left-3 right-3 z-20 gen5-dialogue p-3.5 sm:p-4 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-xs sm:text-sm text-[#38BDF8]">
                {dialogue.speaker}
              </span>
              <span className="font-pixel text-[10px] text-[#94A3B8]">
                {dialogue.index + 1}/{dialogue.lines.length} · SPACE ▼
              </span>
            </div>
            <p className="text-sm sm:text-base font-medium text-white leading-snug">
              {dialogue.lines[dialogue.index]}
            </p>
          </div>
        )}

        {/* GEN 5 TITLE SCREEN WITH STARTER SELECTION */}
        {screen === 'TITLE_MENU' && (
          <div className="absolute inset-0 z-30 bg-[#0B0E14]/78 flex items-center justify-center p-4">
            <div className="gen5-panel max-w-lg w-full p-5 sm:p-6 text-center">
              <div className="font-pixel text-[10px] text-[#38BDF8] tracking-widest mb-1">
                {lang === 'ko'
                  ? '5세대 닌텐도 DS 스타일 RPG'
                  : 'GENERATION 5 · NINTENDO DS INSPIRED'}
              </div>
              <h2 className="font-pixel text-xl sm:text-2xl text-white mb-2">
                {lang === 'ko' ? '구름시티 중앙 광장' : 'CASTELIA CITY PLAZA'}
              </h2>
              <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed mb-4">
                {lang === 'ko'
                  ? '구름시티 중앙 광장의 포켓몬센터·프렌들리숍·카페·트레이너의 집 실내와 1번 도로, 태엽 동굴을 누비는 2.5D 도트 RPG! 스타팅 포켓몬을 선택해 모험을 시작하세요.'
                  : 'Explore Castelia City Plaza, enterable buildings (Pokémon Center, Poké Mart, Café & House), Route 1 & Clockwork Cave in 2.5D DS pixel art!'}
              </p>

              {/* Choose Starter */}
              <div className="grid grid-cols-3 gap-2.5 mb-4">
                {(['snivy', 'tepig', 'oshawott'] as const).map((id) => {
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
                          ? 'bg-[#222D3F] border-[#38BDF8]'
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
                className="gen5-btn w-full bg-[#1D4ED8] text-white font-bold text-sm sm:text-base py-2.5 px-6 cursor-pointer"
              >
                {lang === 'ko' ? '모험 시작하기' : 'Enter Castelia City'}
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
              onCatchPokemon={handleCatchPokemon}
              onBattleEnd={handleBattleEnd}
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
              const healAmt = item === 'casteliacone' ? 60 : item === 'super_potion' ? 50 : 22;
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
      </main>

      {/* Bottom Controls & Status Strip */}
      <footer className="w-full max-w-[960px] mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#94A3B8]">
        <div className="flex items-center gap-3 flex-wrap">
          <span>
            {lang === 'ko'
              ? 'WASD/방향키 이동 · Space 대화/조사 · I 도감 정보 · M 메뉴'
              : 'WASD / Arrows Move · Space Interact · I Info · M Menu'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-pixel text-[#CBD5E1] tabular-nums">
            {lang === 'ko' ? `도감 ${caughtSpecies.size}/8` : `Dex ${caughtSpecies.size}/8`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-pixel text-[#38BDF8] tabular-nums">
            {lang === 'ko' ? `${coins}원` : `${coins} P`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-pixel text-[#CBD5E1] tabular-nums">
            {lang === 'ko' ? `몬스터볼 ${inventory.pokeball}개` : `Balls x${inventory.pokeball}`}
          </span>
        </div>

        {screen === 'OVERWORLD' && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <button
                onPointerDown={() => pressVirtualKey('arrowleft', true)}
                onPointerUp={() => pressVirtualKey('arrowleft', false)}
                onPointerLeave={() => pressVirtualKey('arrowleft', false)}
                className="gen5-btn bg-[#19202D] text-white font-pixel text-xs w-8 h-8 cursor-pointer select-none"
                aria-label={lang === 'ko' ? '왼쪽으로 이동' : 'Move Left'}
              >
                ◀
              </button>
              <button
                onPointerDown={() => pressVirtualKey('arrowup', true)}
                onPointerUp={() => pressVirtualKey('arrowup', false)}
                onPointerLeave={() => pressVirtualKey('arrowup', false)}
                className="gen5-btn bg-[#19202D] text-white font-pixel text-xs w-8 h-8 cursor-pointer select-none"
                aria-label={lang === 'ko' ? '위로 이동' : 'Move Up'}
              >
                ▲
              </button>
              <button
                onPointerDown={() => pressVirtualKey('arrowdown', true)}
                onPointerUp={() => pressVirtualKey('arrowdown', false)}
                onPointerLeave={() => pressVirtualKey('arrowdown', false)}
                className="gen5-btn bg-[#19202D] text-white font-pixel text-xs w-8 h-8 cursor-pointer select-none"
                aria-label={lang === 'ko' ? '아래로 이동' : 'Move Down'}
              >
                ▼
              </button>
              <button
                onPointerDown={() => pressVirtualKey('arrowright', true)}
                onPointerUp={() => pressVirtualKey('arrowright', false)}
                onPointerLeave={() => pressVirtualKey('arrowright', false)}
                className="gen5-btn bg-[#19202D] text-white font-pixel text-xs w-8 h-8 cursor-pointer select-none"
                aria-label={lang === 'ko' ? '오른쪽으로 이동' : 'Move Right'}
              >
                ▶
              </button>
            </div>
            <button
              onClick={handleInteract}
              className="gen5-btn bg-[#1D4ED8] text-white font-pixel text-xs px-3 h-8 cursor-pointer select-none"
            >
              {lang === 'ko' ? '확인' : 'A'}
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
