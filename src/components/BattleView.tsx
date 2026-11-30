import React, { useEffect, useState } from 'react';
import { retroAudio } from '../game/audio';
import { getGen5Sprites } from '../game/gen5Sprites';
import {
  applyLevelUp,
  getHpStatus,
  getTypeEffectiveness,
  MOVES,
  SPECIES,
  TYPE_COLORS,
} from '../game/pokedex';
import { BattleContext, Inventory, Language, PokemonInstance } from '../game/types';
import { PixelSprite } from './PixelSprite';
import { PokemonMiniDexCard } from './PokemonMiniDexCard';

interface BattleViewProps {
  lang: Language;
  battle: BattleContext;
  party: PokemonInstance[];
  inventory: Inventory;
  caughtSpecies: Set<string>;
  onUpdateParty: (nextParty: PokemonInstance[]) => void;
  onUpdateInventory: (nextInv: Inventory) => void;
  onCatchPokemon: (caught: PokemonInstance) => void;
  onBattleEnd: (result: {
    outcome: 'win' | 'caught' | 'run' | 'fainted';
    rewardCoins: number;
    trainerId?: string;
    roamingUid?: string;
  }) => void;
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
  onCatchPokemon,
  onBattleEnd,
}) => {
  const sprites = getGen5Sprites();
  const [enemyTeam, setEnemyTeam] = useState<PokemonInstance[]>(() =>
    battle.enemyTeam.map((m) => ({ ...m }))
  );
  const [enemyIdx, setEnemyIdx] = useState(battle.enemyIndex);
  const [activeIdx, setActiveIdx] = useState(() => {
    const alive = party.findIndex((p) => p.hp > 0);
    return alive >= 0 ? alive : 0;
  });
  const [menu, setMenu] = useState<BattleMenu>('ROOT');
  const [showMiniDex, setShowMiniDex] = useState<boolean>(false);
  const [enemyShake, setEnemyShake] = useState(false);
  const [playerShake, setPlayerShake] = useState(false);
  const [ballState, setBallState] = useState<'none' | 'wobble' | 'caught'>('none');

  const activeEnemy = enemyTeam[enemyIdx];
  const activePlayer = party[activeIdx] || party[0];
  const enemySpecies = SPECIES[activeEnemy.speciesId];
  const playerSpecies = SPECIES[activePlayer.speciesId];
  const enemyStatus = getHpStatus(activeEnemy.hp, activeEnemy.maxHp, lang);
  const playerStatus = getHpStatus(activePlayer.hp, activePlayer.maxHp, lang);

  const [message, setMessage] = useState<string>(() => {
    const eName = lang === 'ko' ? enemySpecies.nameKo : enemySpecies.nameEn;
    if (battle.kind === 'trainer') {
      const tName = lang === 'ko' ? battle.trainerNameKo : battle.trainerNameEn;
      return lang === 'ko'
        ? `${tName}이(가) ${eName}을(를) 내보냈다!`
        : `${tName} sent out ${eName}!`;
    }
    return lang === 'ko'
      ? `야생의 ${eName}(이)가 나타났다!`
      : `A wild ${eName} appeared!`;
  });

  useEffect(() => {
    setMenu('ROOT');
    setShowMiniDex(false);
  }, [battle]);

  useEffect(() => {
    setShowMiniDex(false);
  }, [enemyIdx]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'i') {
        retroAudio.playBlip();
        setShowMiniDex((prev) => !prev);
      } else if (e.key === 'Escape') {
        setShowMiniDex(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const getHpColor = (hp: number, maxHp: number) => {
    const ratio = hp / maxHp;
    if (ratio > 0.5) return 'bg-[#22C55E]';
    if (ratio > 0.22) return 'bg-[#F59E0B]';
    return 'bg-[#EF4444]';
  };

  const calculateDamage = (
    attacker: PokemonInstance,
    defender: PokemonInstance,
    moveId: string
  ) => {
    const move = MOVES[moveId] || MOVES.tackle;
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
    currentParty: PokemonInstance[],
    currentActiveIdx: number,
    currentEnemy: PokemonInstance
  ) => {
    if (currentEnemy.hp <= 0) return;
    const target = currentParty[currentActiveIdx];
    if (!target || target.hp <= 0) return;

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
    const nextParty = currentParty.map((p, idx) =>
      idx === currentActiveIdx ? { ...p, hp: newHp } : p
    );
    onUpdateParty(nextParty);

    if (eff > 1) {
      setMessage(lang === 'ko' ? '효과가 굉장했다!' : "It's super effective!");
      await wait(520);
    } else if (eff < 1) {
      setMessage(lang === 'ko' ? '효과가 별로인 듯하다...' : "It's not very effective...");
      await wait(480);
    }

    if (newHp <= 0) {
      setMessage(lang === 'ko' ? `${pName}은(는) 쓰러졌다!` : `${pName} fainted!`);
      await wait(700);
      const nextAlive = nextParty.findIndex((p) => p.hp > 0);
      if (nextAlive >= 0) {
        setMenu('PARTY');
        setMessage(
          lang === 'ko' ? '다음으로 내보낼 포켓몬을 선택하세요!' : 'Choose your next Pokémon!'
        );
      } else {
        setMessage(
          lang === 'ko'
            ? '눈앞이 캄캄해졌다! 구름시티 포켓몬센터로 돌아갑니다...'
            : 'Your team fainted! Returning to Castelia Pokémon Center...'
        );
        await wait(1100);
        onBattleEnd({ outcome: 'fainted', rewardCoins: 0 });
      }
      return;
    }

    setMenu('ROOT');
  };

  const handleUseMove = async (moveIdx: number) => {
    if (menu !== 'FIGHT') return;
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
    const updatedEnemy = { ...activeEnemy, hp: newEnemyHp };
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
      setMessage(lang === 'ko' ? `상대 ${eName}은(는) 쓰러졌다!` : `Foe ${eName} fainted!`);
      await wait(650);

      const gainedXp = Math.round(activeEnemy.level * 14 + (battle.kind === 'trainer' ? 12 : 0));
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

      onBattleEnd({
        outcome: 'win',
        rewardCoins: battle.rewardCoins,
        trainerId: battle.trainerId,
        roamingUid: battle.roamingUid,
      });
      return;
    }

    await runEnemyTurn(updatedParty, activeIdx, updatedEnemy);
  };

  const handleThrowPokeball = async () => {
    if (battle.kind === 'trainer') {
      setMessage(
        lang === 'ko'
          ? '트레이너의 포켓몬에게는 몬스터볼을 던질 수 없다!'
          : "You can't catch another Trainer's Pokémon!"
      );
      return;
    }
    if (inventory.pokeball <= 0) {
      setMessage(lang === 'ko' ? '몬스터볼이 부족합니다!' : 'No Pokéballs left!');
      return;
    }

    setMenu('BUSY');
    onUpdateInventory({ ...inventory, pokeball: inventory.pokeball - 1 });
    retroAudio.playBallThrow();
    setBallState('wobble');

    const eName = lang === 'ko' ? enemySpecies.nameKo : enemySpecies.nameEn;
    setMessage(lang === 'ko' ? `${eName}에게 몬스터볼을 던졌다!` : `Threw a Pokéball at ${eName}!`);
    await wait(600);

    retroAudio.playBallWobble();
    await wait(520);
    retroAudio.playBallWobble();
    await wait(520);

    const hpFactor = (1 - activeEnemy.hp / activeEnemy.maxHp) * 0.55;
    const catchChance = Math.min(0.96, enemySpecies.catchRate * 0.6 + hpFactor + 0.2);

    if (Math.random() <= catchChance) {
      setBallState('caught');
      retroAudio.playCatchSuccess();
      setMessage(
        lang === 'ko'
          ? `신난다! 야생의 ${eName}을(를) 잡았다!`
          : `Gotcha! ${eName} was caught!`
      );
      onCatchPokemon({ ...activeEnemy });
      await wait(1200);
      onBattleEnd({
        outcome: 'caught',
        rewardCoins: 60,
        roamingUid: battle.roamingUid,
      });
    } else {
      setBallState('none');
      setMessage(
        lang === 'ko'
          ? `앗! ${eName}(이)가 몬스터볼에서 빠져나왔다!`
          : `Oh no! ${eName} broke free!`
      );
      await wait(650);
      await runEnemyTurn(party, activeIdx, activeEnemy);
    }
  };

  const handleUseHealItem = async (
    itemKey: 'potion' | 'super_potion' | 'casteliacone',
    amount: number
  ) => {
    if (inventory[itemKey] <= 0) return;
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
    if (newIdx === activeIdx || party[newIdx].hp <= 0) return;
    const wasFainted = activePlayer.hp <= 0;
    setMenu('BUSY');
    retroAudio.playBlip();
    setActiveIdx(newIdx);
    const sp = SPECIES[party[newIdx].speciesId];
    setMessage(lang === 'ko' ? `가랏! ${sp.nameKo}!` : `Go! ${sp.nameEn}!`);
    await wait(550);
    if (wasFainted) {
      setMenu('ROOT');
    } else {
      await runEnemyTurn(party, newIdx, activeEnemy);
    }
  };

  const handleRun = async () => {
    if (battle.kind === 'trainer') {
      setMessage(
        lang === 'ko'
          ? '트레이너와의 승부에서는 도망칠 수 없다!'
          : "Can't run from a Trainer battle!"
      );
      return;
    }
    retroAudio.playDoor();
    setMenu('BUSY');
    setMessage(lang === 'ko' ? '무사히 도망쳤다!' : 'Got away safely!');
    await wait(550);
    onBattleEnd({ outcome: 'run', rewardCoins: 0 });
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none bg-[#10151E]">
      {/* Gen 5 Castelia Urban Battle Stage */}
      <div className="relative flex-1 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #1E293B 0%, #334155 40%, #64748B 50%, #7A889C 51%, #4C586B 100%)',
          }}
        />
        {/* Subtle Castelia City skyline silhouettes in background */}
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

        {/* Enemy Info Box (Gen 5 Dark Carbon Style, Top-Left) */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 gen5-panel px-3 py-2 w-64 sm:w-72">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-bold text-sm text-white truncate">
                {lang === 'ko' ? enemySpecies.nameKo : enemySpecies.nameEn}
              </span>
              <span className="font-pixel text-[9px] text-[#94A3B8] shrink-0">
                {caughtSpecies.has(activeEnemy.speciesId)
                  ? lang === 'ko'
                    ? '· 포획함'
                    : '· Caught'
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
                  setShowMiniDex((prev) => !prev);
                }}
                className={`gen5-btn font-pixel text-[9px] px-1.5 py-0.5 cursor-pointer ${
                  showMiniDex
                    ? 'bg-[#253247] border-[#38BDF8] text-[#38BDF8]'
                    : 'bg-[#19202D] text-[#CBD5E1]'
                }`}
                aria-label={lang === 'ko' ? '미니 도감 정보 보기' : 'Toggle Pokédex info'}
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

        {/* Mini-Pokédex Encounter Info Card */}
        {showMiniDex && (
          <div className="absolute top-[102px] sm:top-[106px] left-3 sm:left-4 z-10">
            <PokemonMiniDexCard
              lang={lang}
              pokemon={activeEnemy}
              caught={caughtSpecies.has(activeEnemy.speciesId)}
              compact={true}
              onClose={() => setShowMiniDex(false)}
            />
          </div>
        )}

        {/* Enemy Platform & Gen 5 Animated Sprite */}
        <div className="absolute top-[20%] right-[10%] sm:right-[14%] flex flex-col items-center">
          <div
            className={`relative z-10 transition-transform duration-150 ${
              enemyShake ? 'translate-x-2 -translate-y-1 opacity-75' : ''
            }`}
          >
            {ballState === 'none' ? (
              <PixelSprite speciesId={activeEnemy.speciesId} size={108} animate={true} />
            ) : (
              <img
                src={sprites.icons.pokeball}
                alt="몬스터볼"
                className={`w-12 h-12 pixelated my-7 ${
                  ballState === 'wobble' ? 'animate-bounce' : 'brightness-110'
                }`}
              />
            )}
          </div>
          <div className="w-40 h-9 -mt-4 bg-[#64748B] border-2 border-[#1E293B] rounded-full shadow-lg" />
        </div>

        {/* Player Platform & Gen 5 Animated Sprite */}
        <div className="absolute bottom-[6%] left-[8%] sm:left-[12%] flex flex-col items-center">
          <div
            className={`relative z-10 transition-transform duration-150 ${
              playerShake ? '-translate-x-2 translate-y-1 opacity-75' : ''
            }`}
          >
            <PixelSprite speciesId={activePlayer.speciesId} size={120} flipX={true} animate={true} />
          </div>
          <div className="w-44 h-10 -mt-5 bg-[#475569] border-2 border-[#0F172A] rounded-full shadow-lg" />
        </div>

        {/* Player Info Box (Gen 5 Dark Carbon Style, Bottom-Right) */}
        <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10 gen5-panel px-3.5 py-2.5 w-64 sm:w-72">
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

      {/* Bottom Gen 5 DS Touch-Screen Command Console */}
      <div className="gen5-panel border-x-0 border-b-0 p-3 grid grid-cols-1 md:grid-cols-12 gap-3 min-h-[140px]">
        <div className="md:col-span-6 gen5-dialogue p-3.5 flex items-center text-sm sm:text-base text-white leading-relaxed">
          <p>{message}</p>
        </div>

        <div className="md:col-span-6 flex flex-col justify-center">
          {menu === 'ROOT' && (
            <div className="grid grid-cols-2 gap-2 h-full">
              <button
                onClick={() => {
                  retroAudio.playBlip();
                  setMenu('FIGHT');
                }}
                className="gen5-btn bg-[#B91C1C] text-white font-bold text-sm py-2.5 px-3 cursor-pointer whitespace-nowrap"
              >
                {lang === 'ko' ? '싸우기' : 'FIGHT'}
              </button>
              <button
                onClick={() => {
                  retroAudio.playBlip();
                  setMenu('BAG');
                }}
                className="gen5-btn bg-[#B45309] text-white font-bold text-sm py-2.5 px-3 cursor-pointer whitespace-nowrap"
              >
                {lang === 'ko' ? '가방' : 'BAG'}
              </button>
              <button
                onClick={() => {
                  retroAudio.playBlip();
                  setMenu('PARTY');
                }}
                className="gen5-btn bg-[#15803D] text-white font-bold text-sm py-2.5 px-3 cursor-pointer whitespace-nowrap"
              >
                {lang === 'ko' ? '포켓몬 교체' : 'POKéMON'}
              </button>
              <button
                onClick={handleRun}
                className="gen5-btn bg-[#1D4ED8] text-white font-bold text-sm py-2.5 px-3 cursor-pointer whitespace-nowrap"
              >
                {lang === 'ko' ? '도망치기' : 'RUN'}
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
                    onClick={() => handleUseMove(i)}
                    className="gen5-btn bg-[#232B3A] text-left px-2.5 py-2 text-white cursor-pointer disabled:opacity-40"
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
                onClick={() => setMenu('ROOT')}
                className="gen5-btn bg-[#161B24] text-[#CBD5E1] font-bold text-xs py-2 px-3 cursor-pointer"
              >
                {lang === 'ko' ? '← 뒤로' : '← BACK'}
              </button>
            </div>
          )}

          {menu === 'BAG' && (
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleThrowPokeball}
                disabled={inventory.pokeball <= 0 || battle.kind === 'trainer'}
                className="gen5-btn bg-[#232B3A] text-white px-2.5 py-2 flex items-center gap-2 text-left cursor-pointer disabled:opacity-45"
              >
                <img
                  src={sprites.icons.pokeball}
                  alt={lang === 'ko' ? '몬스터볼' : 'Pokeball'}
                  className="w-6 h-6 pixelated shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-xs truncate">
                    {lang === 'ko' ? '몬스터볼' : 'Pokéball'}
                  </div>
                  <div className="font-pixel text-[10px] text-[#38BDF8] tabular-nums">
                    {lang === 'ko' ? `${inventory.pokeball}개` : `x${inventory.pokeball}`}
                  </div>
                </div>
              </button>
              <button
                onClick={() => handleUseHealItem('potion', 22)}
                disabled={inventory.potion <= 0}
                className="gen5-btn bg-[#232B3A] text-white px-2.5 py-2 flex items-center gap-2 text-left cursor-pointer disabled:opacity-45"
              >
                <img
                  src={sprites.icons.potion}
                  alt={lang === 'ko' ? '상처약' : 'Potion'}
                  className="w-6 h-6 pixelated shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-xs truncate">
                    {lang === 'ko' ? '상처약 (+22)' : 'Potion (+22)'}
                  </div>
                  <div className="font-pixel text-[10px] text-[#38BDF8] tabular-nums">
                    {lang === 'ko' ? `${inventory.potion}개` : `x${inventory.potion}`}
                  </div>
                </div>
              </button>
              <button
                onClick={() => handleUseHealItem('casteliacone', 60)}
                disabled={inventory.casteliacone <= 0}
                className="gen5-btn bg-[#232B3A] text-white px-2.5 py-2 flex items-center gap-2 text-left cursor-pointer disabled:opacity-45"
              >
                <img
                  src={sprites.icons.casteliacone}
                  alt={lang === 'ko' ? '구름아이스' : 'Casteliacone'}
                  className="w-6 h-6 pixelated shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-xs truncate">
                    {lang === 'ko' ? '구름아이스 (+60)' : 'Casteliacone (+60)'}
                  </div>
                  <div className="font-pixel text-[10px] text-[#38BDF8] tabular-nums">
                    {lang === 'ko' ? `${inventory.casteliacone}개` : `x${inventory.casteliacone}`}
                  </div>
                </div>
              </button>
              <button
                onClick={() => setMenu('ROOT')}
                className="gen5-btn bg-[#161B24] text-[#CBD5E1] font-bold text-xs py-2 px-3 cursor-pointer"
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
                return (
                  <button
                    key={mon.uid}
                    disabled={isCurrent || mon.hp <= 0}
                    onClick={() => handleSwitchParty(idx)}
                    className="gen5-btn bg-[#232B3A] text-white px-2 py-1.5 text-left cursor-pointer disabled:opacity-45"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="truncate">{lang === 'ko' ? sp.nameKo : sp.nameEn}</span>
                      <span className="font-pixel text-[10px] tabular-nums">Lv.{mon.level}</span>
                    </div>
                    <div className="font-pixel text-[10px] text-[#94A3B8] tabular-nums">
                      {lang === 'ko' ? '체력' : 'HP'} {mon.hp}/{mon.maxHp}
                    </div>
                  </button>
                );
              })}
              {activePlayer.hp > 0 && (
                <button
                  onClick={() => setMenu('ROOT')}
                  className="gen5-btn bg-[#161B24] text-[#CBD5E1] font-bold text-xs py-1.5 px-2 cursor-pointer"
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
