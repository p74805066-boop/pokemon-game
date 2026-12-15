import React, { useEffect, useRef, useState } from 'react';
import { retroAudio } from '../game/audio';
import { getGen5Sprites } from '../game/gen5Sprites';
import {
  applyLevelUp,
  getHpStatus,
  getTypeEffectiveness,
  isMonsterFainted,
  MOVES,
  SPECIES,
  TYPE_COLORS,
} from '../game/pokedex';
import { BattleContext, Inventory, Language, MonsterInstance } from '../game/types';
import { PixelSprite } from './PixelSprite';
import { PokemonMiniDexCard } from './PokemonMiniDexCard';

export type CatchMonsterResult =
  | { destination: 'party' }
  | { destination: 'pc'; boxNumber: number }
  | { destination: 'full' };

interface BattleViewProps {
  lang: Language;
  battle: BattleContext;
  party: MonsterInstance[];
  inventory: Inventory;
  caughtSpecies: Set<string>;
  onUpdateParty: (nextParty: MonsterInstance[]) => void;
  onUpdateInventory: (nextInv: Inventory) => void;
  onCatchMonster: (caught: MonsterInstance) => CatchMonsterResult;
  onBattleEnd: (result: {
    outcome: 'win' | 'caught' | 'run' | 'fainted';
    rewardCoins: number;
    tamerId?: string;
    isArenaMaster?: boolean;
    crestNameKo?: string;
    crestNameEn?: string;
    roamingUid?: string;
  }) => void;
  inputBridgeRef?: React.MutableRefObject<
    ((action: 'up' | 'down' | 'left' | 'right' | 'confirm' | 'cancel') => void) | null
  >;
}

type BattleMenu = 'ROOT' | 'FIGHT' | 'BAG' | 'PARTY' | 'BUSY';

export const BattleView: React.FC<BattleViewProps> = ({
  lang,
  battle,
  party,
  inventory,
  caughtSpecies,
  onUpdateParty,
  onUpdateInventory,
  onCatchMonster,
  onBattleEnd,
  inputBridgeRef,
}) => {
  const sprites = getGen5Sprites();
  const [enemyTeam, setEnemyTeam] = useState<MonsterInstance[]>(() =>
    battle.enemyTeam.map((m) => ({ ...m }))
  );
  const [enemyIdx, setEnemyIdx] = useState(battle.enemyIndex);
  const [activeIdx, setActiveIdx] = useState(() => {
    const alive = party.findIndex((p) => !isMonsterFainted(p));
    return alive >= 0 ? alive : 0;
  });
  const [menu, setMenu] = useState<BattleMenu>('ROOT');
  const [cursorIdx, setCursorIdx] = useState<number>(0);
  const [showCodexCard, setShowCodexCard] = useState<boolean>(false);
  const [enemyShake, setEnemyShake] = useState(false);
  const [playerShake, setPlayerShake] = useState(false);
  const [cubeState, setCubeState] = useState<'none' | 'wobble' | 'caught'>('none');
  const battleEndedRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const finishBattleOnce = (result: Parameters<BattleViewProps['onBattleEnd']>[0]) => {
    if (battleEndedRef.current) return;
    battleEndedRef.current = true;
    setMenu('BUSY');
    onBattleEnd(result);
  };

  const activeEnemy = enemyTeam[enemyIdx];
  const activePlayer = party[activeIdx] || party[0];
  const enemySpecies = SPECIES[activeEnemy.speciesId];
  const playerSpecies = SPECIES[activePlayer.speciesId];
  const enemyStatus = getHpStatus(activeEnemy.hp, activeEnemy.maxHp, lang, activeEnemy.status);
  const playerStatus = getHpStatus(activePlayer.hp, activePlayer.maxHp, lang, activePlayer.status);

  const [message, setMessage] = useState<string>(() => {
    const eName = lang === 'ko' ? enemySpecies.nameKo : enemySpecies.nameEn;
    if (battle.kind === 'tamer') {
      const tName = lang === 'ko' ? battle.tamerNameKo : battle.tamerNameEn;
      if (battle.isArenaMaster) {
        return lang === 'ko'
          ? `${tName}이(가) 정식 승부를 걸어왔다! 첫 번째 포켓몬 ${eName} 등장!`
          : `${tName} challenges you! Sent out ${eName}!`;
      }
      return lang === 'ko'
        ? `${tName}이(가) ${eName}을(를) 내보냈다!`
        : `${tName} sent out ${eName}!`;
    }
    return lang === 'ko'
      ? `야생의 ${eName}(이)가 나타났다!`
      : `A wild ${eName} appeared!`;
  });

  useEffect(() => {
    battleEndedRef.current = false;
    setMenu('ROOT');
    setCursorIdx(0);
    setShowCodexCard(false);
  }, [battle]);

  useEffect(() => {
    setCursorIdx(0);
  }, [menu]);

  useEffect(() => {
    setShowCodexCard(false);
  }, [enemyIdx]);

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const typeBattleMessage = async (fullText: string, charDelayMs = 28) => {
    if (!mountedRef.current) return;
    setMessage('');
    for (let i = 1; i <= fullText.length; i++) {
      if (!mountedRef.current) return;
      setMessage(fullText.slice(0, i));
      await wait(charDelayMs);
    }
  };

  const getHpColor = (hp: number, maxHp: number) => {
    const ratio = hp / maxHp;
    if (ratio > 0.5) return 'bg-[#22C55E]';
    if (ratio > 0.22) return 'bg-[#F59E0B]';
    return 'bg-[#EF4444]';
  };

  const calculateDamage = (
    attacker: MonsterInstance,
    defender: MonsterInstance,
    moveId: string
  ) => {
    const move = MOVES[moveId] || MOVES.dash_strike;
    const atkSp = SPECIES[attacker.speciesId];
    const defSp = SPECIES[defender.speciesId];
    const stab = atkSp.type === move.type ? 1.25 : 1;
    const eff = getTypeEffectiveness(move.type, defSp.type);
    const rand = 0.9 + Math.random() * 0.15;
    const raw =
      (((2 * attacker.level) / 5 + 2) * move.power * (attacker.atk / Math.max(1, defender.def))) /
        14 +
      2;
    const dmg = Math.max(2, Math.round(raw * stab * eff * rand));
    return { dmg, eff, move };
  };

  const runEnemyTurn = async (
    currentParty: MonsterInstance[],
    currentActiveIdx: number,
    currentEnemy: MonsterInstance
  ) => {
    if (battleEndedRef.current || isMonsterFainted(currentEnemy)) return;
    const target = currentParty[currentActiveIdx];
    if (!target || isMonsterFainted(target)) return;

    const eSp = SPECIES[currentEnemy.speciesId];
    const eName = lang === 'ko' ? eSp.nameKo : eSp.nameEn;
    const pSp = SPECIES[target.speciesId];
    const pName = lang === 'ko' ? pSp.nameKo : pSp.nameEn;

    const enemyMoveInst =
      currentEnemy.moves[Math.floor(Math.random() * currentEnemy.moves.length)] ||
      currentEnemy.moves[0];
    const { dmg, eff, move } = calculateDamage(currentEnemy, target, enemyMoveInst.moveId);
    const moveName = lang === 'ko' ? move.nameKo : move.nameEn;

    setMessage(lang === 'ko' ? `${eName}의 ${moveName}!` : `Foe ${eName} used ${moveName}!`);
    await wait(450);

    retroAudio.playHit(eff > 1 ? 'super' : eff < 1 ? 'weak' : 'normal');
    setPlayerShake(true);
    setTimeout(() => setPlayerShake(false), 320);

    const newHp = Math.max(0, target.hp - dmg);
    const isNowFainted = newHp <= 0;
    const nextParty = currentParty.map((p, idx) =>
      idx === currentActiveIdx
        ? { ...p, hp: newHp, status: isNowFainted ? ('fainted' as const) : p.status }
        : p
    );
    onUpdateParty(nextParty);

    if (eff > 1) {
      setMessage(lang === 'ko' ? '효과가 굉장했다!' : "It's super effective!");
      await wait(520);
    } else if (eff < 1) {
      setMessage(lang === 'ko' ? '효과가 별로인 듯하다...' : "It's not very effective...");
      await wait(480);
    }

    if (isNowFainted) {
      retroAudio.playFaint();
      setMessage(lang === 'ko' ? `${pName}은(는) 쓰러졌다!` : `${pName} fainted!`);
      await wait(650);
      const nextAlive = nextParty.findIndex((p) => !isMonsterFainted(p));
      if (nextAlive >= 0) {
        setMenu('PARTY');
        setCursorIdx(nextAlive);
        setMessage(
          lang === 'ko' ? '다음으로 내보낼 포켓몬을 선택하세요!' : 'Choose your next Pokémon!'
        );
      } else {
        finishBattleOnce({ outcome: 'fainted', rewardCoins: 0 });
      }
      return;
    }

    setMenu('ROOT');
  };

  const handleUseMove = async (moveIdx: number) => {
    if (battleEndedRef.current || menu !== 'FIGHT' || isMonsterFainted(activePlayer)) return;
    const moveInst = activePlayer.moves[moveIdx];
    if (!moveInst || moveInst.pp <= 0) return;

    setMenu('BUSY');
    retroAudio.playBlip();

    const pName = lang === 'ko' ? playerSpecies.nameKo : playerSpecies.nameEn;
    const eName = lang === 'ko' ? enemySpecies.nameKo : enemySpecies.nameEn;
    const { dmg, eff, move } = calculateDamage(activePlayer, activeEnemy, moveInst.moveId);
    const moveName = lang === 'ko' ? move.nameKo : move.nameEn;

    let updatedParty = party.map((p, idx) =>
      idx === activeIdx
        ? {
            ...p,
            moves: p.moves.map((m, mi) =>
              mi === moveIdx ? { ...m, pp: Math.max(0, m.pp - 1) } : m
            ),
          }
        : p
    );
    onUpdateParty(updatedParty);

    setMessage(lang === 'ko' ? `${pName}의 ${moveName}!` : `${pName} used ${moveName}!`);
    await wait(450);

    retroAudio.playHit(eff > 1 ? 'super' : eff < 1 ? 'weak' : 'normal');
    setEnemyShake(true);
    setTimeout(() => setEnemyShake(false), 320);

    const newEnemyHp = Math.max(0, activeEnemy.hp - dmg);
    const updatedEnemy = {
      ...activeEnemy,
      hp: newEnemyHp,
      status: newEnemyHp <= 0 ? ('fainted' as const) : activeEnemy.status,
    };
    const nextEnemyTeam = enemyTeam.map((e, i) => (i === enemyIdx ? updatedEnemy : e));
    setEnemyTeam(nextEnemyTeam);

    if (eff > 1) {
      setMessage(lang === 'ko' ? '효과가 굉장했다!' : "It's super effective!");
      await wait(520);
    } else if (eff < 1) {
      setMessage(lang === 'ko' ? '효과가 별로인 듯하다...' : "It's not very effective...");
      await wait(480);
    }

    if (newEnemyHp <= 0) {
      retroAudio.playFaint();
      setMessage(lang === 'ko' ? `상대 ${eName}은(는) 쓰러졌다!` : `Foe ${eName} fainted!`);
      await wait(650);

      const gainedXp = Math.round(activeEnemy.level * 14 + (battle.kind === 'tamer' ? 12 : 0));
      const { updated: leveledMon, leveledUp } = applyLevelUp(updatedParty[activeIdx], gainedXp);
      updatedParty = updatedParty.map((p, i) => (i === activeIdx ? leveledMon : p));
      onUpdateParty(updatedParty);

      setMessage(
        lang === 'ko'
          ? `${pName}은(는) 경험치 ${gainedXp}을(를) 얻었다!`
          : `${pName} gained ${gainedXp} EXP!`
      );
      await wait(650);

      if (leveledUp) {
        retroAudio.playLevelUp();
        setMessage(
          lang === 'ko'
            ? `${pName}의 레벨이 ${leveledMon.level}(으)로 올랐다!`
            : `${pName} grew to Lv. ${leveledMon.level}!`
        );
        await wait(850);
      }

      if (enemyIdx + 1 < nextEnemyTeam.length) {
        const nextEIdx = enemyIdx + 1;
        setEnemyIdx(nextEIdx);
        const nextESp = SPECIES[nextEnemyTeam[nextEIdx].speciesId];
        setMessage(
          lang === 'ko'
            ? `상대는 다음으로 ${nextESp.nameKo}을(를) 내보냈다!`
            : `Opponent sent out ${nextESp.nameEn}!`
        );
        await wait(650);
        setMenu('ROOT');
        return;
      }

      finishBattleOnce({
        outcome: 'win',
        rewardCoins: battle.rewardCoins,
        tamerId: battle.tamerId,
        isArenaMaster: battle.isArenaMaster,
        crestNameKo: battle.crestNameKo,
        crestNameEn: battle.crestNameEn,
        roamingUid: battle.roamingUid,
      });
      return;
    }

    await runEnemyTurn(updatedParty, activeIdx, updatedEnemy);
  };

  const handleThrowCaptureCube = async () => {
    if (battle.kind === 'tamer') {
      setMessage(
        lang === 'ko'
          ? '다른 트레이너의 포켓몬에게는 캡처 큐브를 던질 수 없다!'
          : "You can't capture another Trainer's Pokémon!"
      );
      return;
    }
    if (inventory.capture_cube <= 0) {
      setMessage(lang === 'ko' ? '캡처 큐브가 부족합니다!' : 'No Capture Cubes left!');
      return;
    }

    setMenu('BUSY');
    onUpdateInventory({ ...inventory, capture_cube: inventory.capture_cube - 1 });
    retroAudio.playBallThrow();
    setCubeState('wobble');

    const eName = lang === 'ko' ? enemySpecies.nameKo : enemySpecies.nameEn;
    setMessage(lang === 'ko' ? `${eName}에게 캡처 큐브를 던졌다!` : `Threw a Capture Cube at ${eName}!`);
    await wait(600);

    retroAudio.playBallWobble();
    await wait(520);
    retroAudio.playBallWobble();
    await wait(520);

    const hpFactor = (1 - activeEnemy.hp / activeEnemy.maxHp) * 0.55;
    const catchChance = Math.min(0.96, enemySpecies.catchRate * 0.6 + hpFactor + 0.2);

    if (Math.random() <= catchChance) {
      setCubeState('caught');
      retroAudio.playCatchSuccess();
      const catchResult = onCatchMonster({ ...activeEnemy, status: 'none' });

      await typeBattleMessage(
        lang === 'ko'
          ? `야생의 ${eName}을(를) 잡았다!`
          : `Wild ${eName} was caught!`,
        32
      );
      await wait(950);

      if (catchResult.destination === 'pc') {
        await typeBattleMessage(
          lang === 'ko'
            ? '현재 파티가 가득 차 있다!'
            : 'Your party is currently full!',
          32
        );
        await wait(950);
        await typeBattleMessage(
          lang === 'ko'
            ? `${eName}은(는) PC의 BOX ${catchResult.boxNumber}로 전송되었다!`
            : `${eName} was sent to BOX ${catchResult.boxNumber} on the PC!`,
          32
        );
        await wait(1150);
      } else if (catchResult.destination === 'full') {
        await typeBattleMessage(
          lang === 'ko'
            ? '현재 파티와 PC의 모든 BOX가 가득 차 있다!'
            : 'Both your party and all PC BOXes are full!',
          32
        );
        await wait(1000);
      } else {
        await typeBattleMessage(
          lang === 'ko'
            ? `${eName}은(는) 파티에 합류했다!`
            : `${eName} joined your party!`,
          30
        );
        await wait(900);
      }

      if (!mountedRef.current) return;
      finishBattleOnce({
        outcome: 'caught',
        rewardCoins: 60,
        roamingUid: battle.roamingUid,
      });
    } else {
      setCubeState('none');
      setMessage(
        lang === 'ko'
          ? `앗! ${eName}(이)가 캡처 큐브에서 빠져나왔다!`
          : `Oh no! ${eName} broke free!`
      );
      await wait(650);
      await runEnemyTurn(party, activeIdx, activeEnemy);
    }
  };

  const handleUseHealItem = async (
    itemKey: 'potion' | 'super_potion' | 'star_gelato',
    amount: number
  ) => {
    if (battleEndedRef.current || inventory[itemKey] <= 0 || isMonsterFainted(activePlayer)) return;
    if (activePlayer.hp >= activePlayer.maxHp) {
      setMessage(lang === 'ko' ? '이미 체력이 가득 차 있습니다!' : 'HP is already full!');
      return;
    }
    setMenu('BUSY');
    retroAudio.playHealJingle();
    onUpdateInventory({ ...inventory, [itemKey]: inventory[itemKey] - 1 });

    const healedHp = Math.min(activePlayer.maxHp, activePlayer.hp + amount);
    const nextParty = party.map((p, idx) => (idx === activeIdx ? { ...p, hp: healedHp } : p));
    onUpdateParty(nextParty);

    const pName = lang === 'ko' ? playerSpecies.nameKo : playerSpecies.nameEn;
    setMessage(
      lang === 'ko'
        ? `${pName}의 체력이 ${healedHp - activePlayer.hp} 회복되었다!`
        : `${pName} recovered ${healedHp - activePlayer.hp} HP!`
    );
    await wait(700);
    await runEnemyTurn(nextParty, activeIdx, activeEnemy);
  };

  const handleSwitchParty = async (newIdx: number) => {
    if (battleEndedRef.current || newIdx === activeIdx || isMonsterFainted(party[newIdx])) return;
    const wasFainted = isMonsterFainted(activePlayer);
    setMenu('BUSY');
    retroAudio.playBlip();
    setActiveIdx(newIdx);
    const sp = SPECIES[party[newIdx].speciesId];
    setMessage(lang === 'ko' ? `부탁해! ${sp.nameKo}!` : `Go! ${sp.nameEn}!`);
    await wait(550);
    if (wasFainted) {
      setMenu('ROOT');
    } else {
      await runEnemyTurn(party, newIdx, activeEnemy);
    }
  };

  const handleRun = async () => {
    if (battleEndedRef.current) return;
    if (battle.isArenaMaster) {
      retroAudio.playHit('weak');
      setMessage(
        lang === 'ko'
          ? '아레나 마스터와의 공식 승부에서는 절대 도망칠 수 없다!'
          : "You can't run away from an official Arena Master battle!"
      );
      return;
    }
    if (battle.kind === 'tamer') {
      retroAudio.playHit('weak');
      setMessage(
        lang === 'ko'
          ? '테이머와의 승부에서는 도망칠 수 없다!'
          : "Can't run from a Tamer battle!"
      );
      return;
    }
    retroAudio.playDoor();
    setMenu('BUSY');
    setMessage(lang === 'ko' ? '무사히 도망쳤다!' : 'Got away safely!');
    await wait(550);
    finishBattleOnce({ outcome: 'run', rewardCoins: 0 });
  };

  // Unified keyboard + virtual D-pad/A/B battle selection logic
  const handleBattleInputRef = useRef<
    (action: 'up' | 'down' | 'left' | 'right' | 'confirm' | 'cancel') => void
  >(() => {});

  handleBattleInputRef.current = (action) => {
    if (action === 'cancel') {
      if (showCodexCard) {
        retroAudio.playBlip();
        setShowCodexCard(false);
        return;
      }
      if (
        menu === 'FIGHT' ||
        menu === 'BAG' ||
        (menu === 'PARTY' && !isMonsterFainted(activePlayer))
      ) {
        retroAudio.playBlip();
        setMenu('ROOT');
      }
      return;
    }

    if (menu === 'BUSY' || battleEndedRef.current) return;

    const itemCount =
      menu === 'ROOT'
        ? 4
        : menu === 'FIGHT'
        ? activePlayer.moves.length + 1
        : menu === 'BAG'
        ? 4
        : party.length + (!isMonsterFainted(activePlayer) ? 1 : 0);

    const cols = 2;

    if (action === 'left' || action === 'right' || action === 'up' || action === 'down') {
      retroAudio.playBlip();
      setCursorIdx((prev) => {
        if (action === 'left') return (prev - 1 + itemCount) % itemCount;
        if (action === 'right') return (prev + 1) % itemCount;
        if (action === 'up') return (prev - cols + itemCount) % itemCount;
        return (prev + cols) % itemCount;
      });
      return;
    }

    if (action === 'confirm') {
      if (menu === 'ROOT') {
        if (cursorIdx === 0) {
          retroAudio.playBlip();
          setMenu('FIGHT');
        } else if (cursorIdx === 1) {
          retroAudio.playBlip();
          setMenu('BAG');
        } else if (cursorIdx === 2) {
          retroAudio.playBlip();
          setMenu('PARTY');
        } else {
          handleRun();
        }
      } else if (menu === 'FIGHT') {
        if (cursorIdx < activePlayer.moves.length) {
          if (activePlayer.moves[cursorIdx].pp > 0) handleUseMove(cursorIdx);
        } else {
          retroAudio.playBlip();
          setMenu('ROOT');
        }
      } else if (menu === 'BAG') {
        if (cursorIdx === 0) {
          if (battle.kind === 'tamer') {
            if (inventory.super_potion > 0) handleUseHealItem('super_potion', 50);
          } else if (inventory.capture_cube > 0) {
            handleThrowCaptureCube();
          }
        } else if (cursorIdx === 1) {
          if (inventory.potion > 0) handleUseHealItem('potion', 22);
        } else if (cursorIdx === 2) {
          if (inventory.star_gelato > 0) handleUseHealItem('star_gelato', 60);
        } else {
          retroAudio.playBlip();
          setMenu('ROOT');
        }
      } else if (menu === 'PARTY') {
        if (cursorIdx < party.length) {
          const target = party[cursorIdx];
          if (target && cursorIdx !== activeIdx && !isMonsterFainted(target)) {
            handleSwitchParty(cursorIdx);
          }
        } else if (!isMonsterFainted(activePlayer)) {
          retroAudio.playBlip();
          setMenu('ROOT');
        }
      }
    }
  };

  useEffect(() => {
    if (inputBridgeRef) {
      inputBridgeRef.current = (action) => handleBattleInputRef.current(action);
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'i') {
        retroAudio.playBlip();
        setShowCodexCard((prev) => !prev);
      } else if (k === 'escape' || k === 'b') {
        handleBattleInputRef.current('cancel');
      } else if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        handleBattleInputRef.current('up');
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        handleBattleInputRef.current('down');
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        handleBattleInputRef.current('left');
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        handleBattleInputRef.current('right');
      } else if (k === 'enter' || k === ' ') {
        e.preventDefault();
        handleBattleInputRef.current('confirm');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (inputBridgeRef) inputBridgeRef.current = null;
    };
  }, [inputBridgeRef]);

  const focusRing = (idx: number) =>
    cursorIdx === idx ? 'ring-2 ring-[#38BDF8] border-[#38BDF8]' : '';

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none bg-[#10151E]">
      {/* Battle Stage (Starlight Stadium for Arena Master, Scenic Horizon otherwise) */}
      <div className="relative flex-1 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: battle.isArenaMaster
              ? 'linear-gradient(180deg, #090D18 0%, #162038 38%, #1E293B 50%, #24334C 52%, #0F172A 100%)'
              : 'linear-gradient(180deg, #1E293B 0%, #334155 40%, #64748B 50%, #7A889C 51%, #4C586B 100%)',
          }}
        />
        {battle.isArenaMaster ? (
          <svg
            viewBox="0 0 640 160"
            preserveAspectRatio="none"
            className="absolute top-0 left-0 w-full h-[55%] opacity-55 pointer-events-none"
          >
            <polygon points="80,0 160,160 20,160" fill="#38BDF8" opacity="0.16" />
            <polygon points="320,0 410,160 230,160" fill="#FACC15" opacity="0.18" />
            <polygon points="560,0 620,160 480,160" fill="#38BDF8" opacity="0.16" />
            <rect x="0" y="138" width="640" height="4" fill="#FACC15" opacity="0.65" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 640 120"
            preserveAspectRatio="none"
            className="absolute top-[22%] left-0 w-full h-[30%] opacity-40 pointer-events-none"
          >
            <rect x="20" y="30" width="55" height="90" fill="#0F172A" />
            <rect x="90" y="10" width="70" height="110" fill="#1E293B" />
            <rect x="180" y="40" width="60" height="80" fill="#0F172A" />
            <rect x="420" y="20" width="75" height="100" fill="#1E293B" />
            <rect x="515" y="35" width="65" height="85" fill="#0F172A" />
          </svg>
        )}

        {/* Arena Master Boss Match Banner (Top-Right) */}
        {battle.isArenaMaster && (
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 gen5-plaque border-[#FACC15] px-3 py-1.5 flex items-center gap-2">
            <img
              src={sprites.icons.arenaCrest}
              alt={lang === 'ko' ? '청람 배지' : 'Azure Crest'}
              className="w-4 h-4 pixelated shrink-0"
            />
            <div className="text-right">
              <div className="font-pixel text-[9px] text-[#FACC15] leading-none mb-0.5">
                ARENA MASTER BOSS
              </div>
              <div className="font-bold text-xs text-white flex items-center gap-1.5">
                <span>{lang === 'ko' ? battle.tamerNameKo : battle.tamerNameEn}</span>
                <span className="font-pixel text-[9px] text-[#38BDF8] tabular-nums">
                  ({enemyIdx + 1}/{enemyTeam.length})
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Enemy Info Box (Top-Left) */}
        <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 z-10 gen5-panel px-2.5 py-1.5 sm:px-3 sm:py-2 w-52 sm:w-72">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-bold text-sm text-white truncate">
                {lang === 'ko' ? enemySpecies.nameKo : enemySpecies.nameEn}
              </span>
              <span className="font-pixel text-[9px] text-[#94A3B8] shrink-0">
                {caughtSpecies.has(activeEnemy.speciesId)
                  ? lang === 'ko'
                    ? '· 포획함'
                    : '· Owned'
                  : lang === 'ko'
                  ? '· 미포획'
                  : '· New'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-pixel text-[11px] text-[#38BDF8] tabular-nums">
                Lv.{activeEnemy.level}
              </span>
              <button
                onClick={() => {
                  retroAudio.playBlip();
                  setShowCodexCard((prev) => !prev);
                }}
                className={`gen5-btn font-pixel text-[9px] px-1.5 py-0.5 cursor-pointer ${
                  showCodexCard
                    ? 'bg-[#253247] border-[#38BDF8] text-[#38BDF8]'
                    : 'bg-[#19202D] text-[#CBD5E1]'
                }`}
                aria-label={lang === 'ko' ? '몬스터 도감 정보 보기' : 'Toggle Monster Codex info'}
              >
                {lang === 'ko' ? '도감 [I]' : 'INFO [I]'}
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="font-pixel text-[9px] px-1.5 py-0.5 shrink-0"
              style={{
                backgroundColor: TYPE_COLORS[enemySpecies.type].bg,
                color: TYPE_COLORS[enemySpecies.type].text,
              }}
            >
              {lang === 'ko'
                ? TYPE_COLORS[enemySpecies.type].labelKo
                : TYPE_COLORS[enemySpecies.type].labelEn}
            </span>
            <div className="flex-1 h-2.5 bg-[#090C11] border border-[#3C4A62] p-[1px]">
              <div
                className={`h-full transition-all duration-300 ${getHpColor(
                  activeEnemy.hp,
                  activeEnemy.maxHp
                )}`}
                style={{
                  width: `${Math.max(0, (activeEnemy.hp / activeEnemy.maxHp) * 100)}%`,
                }}
              />
            </div>
          </div>
          <div className="flex items-center justify-between text-[10px] font-pixel tabular-nums">
            <span
              className="px-1 py-0.5 text-[9px]"
              style={{ backgroundColor: enemyStatus.badgeBg, color: enemyStatus.badgeText }}
            >
              {enemyStatus.label}
            </span>
            <span className="text-[#94A3B8]">
              {lang === 'ko' ? '체력' : 'HP'} {activeEnemy.hp} / {activeEnemy.maxHp}
            </span>
          </div>
        </div>

        {/* On-Demand Monster Codex Info Card */}
        {showCodexCard && (
          <div className="absolute top-[102px] sm:top-[106px] left-3 sm:left-4 z-10">
            <PokemonMiniDexCard
              lang={lang}
              monster={activeEnemy}
              caught={caughtSpecies.has(activeEnemy.speciesId)}
              compact={true}
              onClose={() => setShowCodexCard(false)}
            />
          </div>
        )}

        {/* Enemy Platform & Animated Creature Sprite */}
        <div className="absolute top-[18%] sm:top-[20%] right-[6%] sm:right-[14%] flex flex-col items-center scale-[0.78] sm:scale-100 origin-top-right">
          <div
            className={`relative z-10 transition-transform duration-150 ${
              enemyShake ? 'translate-x-2 -translate-y-1 opacity-75' : ''
            }`}
          >
            {cubeState === 'none' ? (
              <PixelSprite speciesId={activeEnemy.speciesId} size={108} animate={true} />
            ) : (
              <img
                src={sprites.icons.captureCube}
                alt={lang === 'ko' ? '캡처 큐브' : 'Capture Cube'}
                className={`w-12 h-12 pixelated my-7 ${
                  cubeState === 'wobble' ? 'animate-bounce' : 'brightness-125'
                }`}
              />
            )}
          </div>
          <div className="w-40 h-9 -mt-4 bg-[#64748B] border-2 border-[#1E293B] rounded-full shadow-lg" />
        </div>

        {/* Player Platform & Animated Partner Sprite */}
        <div className="absolute bottom-[4%] sm:bottom-[6%] left-[4%] sm:left-[12%] flex flex-col items-center scale-[0.76] sm:scale-100 origin-bottom-left">
          <div
            className={`relative z-10 transition-transform duration-150 ${
              playerShake ? '-translate-x-2 translate-y-1 opacity-75' : ''
            }`}
          >
            <PixelSprite speciesId={activePlayer.speciesId} size={120} flipX={true} animate={true} />
          </div>
          <div className="w-44 h-10 -mt-5 bg-[#475569] border-2 border-[#0F172A] rounded-full shadow-lg" />
        </div>

        {/* Player Info Box (Bottom-Right) */}
        <div className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 z-10 gen5-panel px-2.5 py-2 sm:px-3.5 sm:py-2.5 w-52 sm:w-72">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-bold text-sm text-white truncate">
                {lang === 'ko' ? playerSpecies.nameKo : playerSpecies.nameEn}
              </span>
              <span
                className="font-pixel text-[9px] px-1 py-0.5 shrink-0"
                style={{
                  backgroundColor: TYPE_COLORS[playerSpecies.type].bg,
                  color: TYPE_COLORS[playerSpecies.type].text,
                }}
              >
                {lang === 'ko'
                  ? TYPE_COLORS[playerSpecies.type].labelKo
                  : TYPE_COLORS[playerSpecies.type].labelEn}
              </span>
            </div>
            <span className="font-pixel text-[11px] text-[#38BDF8] tabular-nums shrink-0">
              Lv.{activePlayer.level}
            </span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="font-pixel text-[9px] px-1 py-0.5 shrink-0"
              style={{ backgroundColor: playerStatus.badgeBg, color: playerStatus.badgeText }}
            >
              {playerStatus.label}
            </span>
            <div className="flex-1 h-2.5 bg-[#090C11] border border-[#3C4A62] p-[1px]">
              <div
                className={`h-full transition-all duration-300 ${getHpColor(
                  activePlayer.hp,
                  activePlayer.maxHp
                )}`}
                style={{
                  width: `${Math.max(0, (activePlayer.hp / activePlayer.maxHp) * 100)}%`,
                }}
              />
            </div>
          </div>
          <div className="flex items-center justify-between text-[10px] font-pixel text-[#94A3B8] tabular-nums">
            <span>
              {lang === 'ko' ? '경험치' : 'EXP'} {activePlayer.xp}/{activePlayer.nextLevelXp}
            </span>
            <span className="text-white">
              {lang === 'ko' ? '체력' : 'HP'} {activePlayer.hp} / {activePlayer.maxHp}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Retro Command Console */}
      <div className="gen5-panel border-x-0 border-b-0 p-3 grid grid-cols-1 md:grid-cols-12 gap-3 min-h-[140px]">
        <div className="md:col-span-6 gen5-dialogue p-3.5 flex items-center text-sm sm:text-base text-white leading-relaxed">
          <p>{message}</p>
        </div>

        <div className="md:col-span-6 flex flex-col justify-center">
          {menu === 'ROOT' && (
            <div className="grid grid-cols-2 gap-2 h-full">
              <button
                onMouseEnter={() => setCursorIdx(0)}
                onClick={() => {
                  retroAudio.playBlip();
                  setMenu('FIGHT');
                }}
                className={`gen5-btn bg-[#B91C1C] text-white font-bold text-sm py-2.5 px-3 cursor-pointer whitespace-nowrap ${focusRing(0)}`}
              >
                {lang === 'ko' ? '싸우기' : 'FIGHT'}
              </button>
              <button
                onMouseEnter={() => setCursorIdx(1)}
                onClick={() => {
                  retroAudio.playBlip();
                  setMenu('BAG');
                }}
                className={`gen5-btn bg-[#B45309] text-white font-bold text-sm py-2.5 px-3 cursor-pointer whitespace-nowrap ${focusRing(1)}`}
              >
                {lang === 'ko' ? '가방' : 'BAG'}
              </button>
              <button
                onMouseEnter={() => setCursorIdx(2)}
                onClick={() => {
                  retroAudio.playBlip();
                  setMenu('PARTY');
                }}
                className={`gen5-btn bg-[#15803D] text-white font-bold text-sm py-2.5 px-3 cursor-pointer whitespace-nowrap ${focusRing(2)}`}
              >
                {lang === 'ko' ? '포켓몬 교체' : 'PARTY'}
              </button>
              <button
                onMouseEnter={() => setCursorIdx(3)}
                onClick={handleRun}
                className={`gen5-btn font-bold text-sm py-2.5 px-3 cursor-pointer whitespace-nowrap ${
                  battle.isArenaMaster
                    ? 'bg-[#263042] text-[#94A3B8]'
                    : 'bg-[#1D4ED8] text-white'
                } ${focusRing(3)}`}
              >
                {battle.isArenaMaster
                  ? lang === 'ko'
                    ? '도망 불가'
                    : 'NO RUN'
                  : lang === 'ko'
                  ? '도망치기'
                  : 'RUN'}
              </button>
            </div>
          )}

          {menu === 'FIGHT' && (
            <div className="grid grid-cols-2 gap-2">
              {activePlayer.moves.map((mInst, i) => {
                const md = MOVES[mInst.moveId];
                const tStyle = TYPE_COLORS[md.type];
                return (
                  <button
                    key={mInst.moveId}
                    disabled={mInst.pp <= 0}
                    onMouseEnter={() => setCursorIdx(i)}
                    onClick={() => handleUseMove(i)}
                    className={`gen5-btn bg-[#232B3A] text-left px-2.5 py-2 text-white cursor-pointer disabled:opacity-40 ${focusRing(i)}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-xs sm:text-sm truncate">
                        {lang === 'ko' ? md.nameKo : md.nameEn}
                      </span>
                      <span
                        className="font-pixel text-[9px] px-1 py-0.5 shrink-0"
                        style={{ backgroundColor: tStyle.bg, color: tStyle.text }}
                      >
                        {lang === 'ko' ? tStyle.labelKo : tStyle.labelEn}
                      </span>
                    </div>
                    <div className="font-pixel text-[10px] text-[#94A3B8] tabular-nums mt-0.5">
                      PP {mInst.pp}/{mInst.maxPp} · {lang === 'ko' ? '위력' : 'PWR'} {md.power}
                    </div>
                  </button>
                );
              })}
              <button
                onMouseEnter={() => setCursorIdx(activePlayer.moves.length)}
                onClick={() => setMenu('ROOT')}
                className={`gen5-btn bg-[#161B24] text-[#CBD5E1] font-bold text-xs py-2 px-3 cursor-pointer ${focusRing(activePlayer.moves.length)}`}
              >
                {lang === 'ko' ? '← 뒤로' : '← BACK'}
              </button>
            </div>
          )}

          {menu === 'BAG' && (
            <div className="grid grid-cols-2 gap-2">
              {battle.kind === 'tamer' ? (
                <button
                  onMouseEnter={() => setCursorIdx(0)}
                  onClick={() => handleUseHealItem('super_potion', 50)}
                  disabled={inventory.super_potion <= 0}
                  className={`gen5-btn bg-[#232B3A] text-white px-2.5 py-2 flex items-center gap-2 text-left cursor-pointer disabled:opacity-45 ${focusRing(0)}`}
                >
                  <img
                    src={sprites.icons.superPotion}
                    alt={lang === 'ko' ? '고급 회복 포션' : 'Hi-Potion'}
                    className="w-6 h-6 pixelated shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-xs truncate">
                      {lang === 'ko' ? '고급 포션 (+50)' : 'Hi-Potion (+50)'}
                    </div>
                    <div className="font-pixel text-[10px] text-[#38BDF8] tabular-nums">
                      {lang === 'ko' ? `${inventory.super_potion}개` : `x${inventory.super_potion}`}
                    </div>
                  </div>
                </button>
              ) : (
                <button
                  onMouseEnter={() => setCursorIdx(0)}
                  onClick={handleThrowCaptureCube}
                  disabled={inventory.capture_cube <= 0}
                  className={`gen5-btn bg-[#232B3A] text-white px-2.5 py-2 flex items-center gap-2 text-left cursor-pointer disabled:opacity-45 ${focusRing(0)}`}
                >
                  <img
                    src={sprites.icons.captureCube}
                    alt={lang === 'ko' ? '캡처 큐브' : 'Capture Cube'}
                    className="w-6 h-6 pixelated shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-xs truncate">
                      {lang === 'ko' ? '캡처 큐브' : 'Capture Cube'}
                    </div>
                    <div className="font-pixel text-[10px] text-[#38BDF8] tabular-nums">
                      {lang === 'ko' ? `${inventory.capture_cube}개` : `x${inventory.capture_cube}`}
                    </div>
                  </div>
                </button>
              )}
              <button
                onMouseEnter={() => setCursorIdx(1)}
                onClick={() => handleUseHealItem('potion', 22)}
                disabled={inventory.potion <= 0}
                className={`gen5-btn bg-[#232B3A] text-white px-2.5 py-2 flex items-center gap-2 text-left cursor-pointer disabled:opacity-45 ${focusRing(1)}`}
              >
                <img
                  src={sprites.icons.potion}
                  alt={lang === 'ko' ? '회복 포션' : 'Heal Potion'}
                  className="w-6 h-6 pixelated shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-xs truncate">
                    {lang === 'ko' ? '회복 포션 (+22)' : 'Heal Potion (+22)'}
                  </div>
                  <div className="font-pixel text-[10px] text-[#38BDF8] tabular-nums">
                    {lang === 'ko' ? `${inventory.potion}개` : `x${inventory.potion}`}
                  </div>
                </div>
              </button>
              <button
                onMouseEnter={() => setCursorIdx(2)}
                onClick={() => handleUseHealItem('star_gelato', 60)}
                disabled={inventory.star_gelato <= 0}
                className={`gen5-btn bg-[#232B3A] text-white px-2.5 py-2 flex items-center gap-2 text-left cursor-pointer disabled:opacity-45 ${focusRing(2)}`}
              >
                <img
                  src={sprites.icons.starGelato}
                  alt={lang === 'ko' ? '별빛 젤라토' : 'Starlight Gelato'}
                  className="w-6 h-6 pixelated shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-xs truncate">
                    {lang === 'ko' ? '별빛 젤라토 (+60)' : 'Star Gelato (+60)'}
                  </div>
                  <div className="font-pixel text-[10px] text-[#38BDF8] tabular-nums">
                    {lang === 'ko' ? `${inventory.star_gelato}개` : `x${inventory.star_gelato}`}
                  </div>
                </div>
              </button>
              <button
                onMouseEnter={() => setCursorIdx(3)}
                onClick={() => setMenu('ROOT')}
                className={`gen5-btn bg-[#161B24] text-[#CBD5E1] font-bold text-xs py-2 px-3 cursor-pointer ${focusRing(3)}`}
              >
                {lang === 'ko' ? '← 뒤로' : '← BACK'}
              </button>
            </div>
          )}

          {menu === 'PARTY' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {party.map((mon, idx) => {
                const sp = SPECIES[mon.speciesId];
                const isCurrent = idx === activeIdx;
                const fainted = isMonsterFainted(mon);
                return (
                  <button
                    key={mon.uid}
                    disabled={isCurrent || fainted}
                    onMouseEnter={() => setCursorIdx(idx)}
                    onClick={() => handleSwitchParty(idx)}
                    className={`gen5-btn bg-[#232B3A] text-white px-2 py-1.5 text-left cursor-pointer disabled:opacity-45 ${focusRing(idx)}`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="truncate">{lang === 'ko' ? sp.nameKo : sp.nameEn}</span>
                      <span className="font-pixel text-[10px] tabular-nums">Lv.{mon.level}</span>
                    </div>
                    <div className="flex items-center justify-between font-pixel text-[10px] text-[#94A3B8] tabular-nums">
                      <span>
                        {lang === 'ko' ? '체력' : 'HP'} {mon.hp}/{mon.maxHp}
                      </span>
                      {fainted && (
                        <span className="text-[#F87171] font-bold">
                          {lang === 'ko' ? '기절' : 'FNT'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
              {!isMonsterFainted(activePlayer) && (
                <button
                  onMouseEnter={() => setCursorIdx(party.length)}
                  onClick={() => setMenu('ROOT')}
                  className={`gen5-btn bg-[#161B24] text-[#CBD5E1] font-bold text-xs py-1.5 px-2 cursor-pointer ${focusRing(party.length)}`}
                >
                  {lang === 'ko' ? '← 뒤로' : '← BACK'}
                </button>
              )}
            </div>
          )}

          {menu === 'BUSY' && (
            <div className="flex items-center justify-center font-pixel text-xs text-[#38BDF8]">
              {lang === 'ko' ? '배틀 진행 중...' : 'BATTLE IN PROGRESS...'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
