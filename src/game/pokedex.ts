import { ElementType, MonsterInstance, MoveData, SpeciesData, StatusCondition } from './types';

export const MOVES: Record<string, MoveData> = {
  dash_strike: {
    id: 'dash_strike',
    nameEn: 'Dash Strike',
    nameKo: '힘찬 돌진',
    type: 'Normal',
    power: 40,
    accuracy: 100,
    maxPp: 35,
  },
  swift_step: {
    id: 'swift_step',
    nameEn: 'Swift Step',
    nameKo: '신속 돌파',
    type: 'Normal',
    power: 45,
    accuracy: 100,
    maxPp: 30,
  },
  leaf_slash: {
    id: 'leaf_slash',
    nameEn: 'Leaf Slash',
    nameKo: '잎새 베기',
    type: 'Grass',
    power: 45,
    accuracy: 100,
    maxPp: 25,
  },
  petal_whirl: {
    id: 'petal_whirl',
    nameEn: 'Petal Whirl',
    nameKo: '꽃잎 선풍',
    type: 'Grass',
    power: 65,
    accuracy: 95,
    maxPp: 15,
  },
  spark_flame: {
    id: 'spark_flame',
    nameEn: 'Spark Flame',
    nameKo: '불씨 탄환',
    type: 'Fire',
    power: 45,
    accuracy: 100,
    maxPp: 25,
  },
  blazing_rush: {
    id: 'blazing_rush',
    nameEn: 'Blazing Rush',
    nameKo: '화염 질주',
    type: 'Fire',
    power: 62,
    accuracy: 100,
    maxPp: 20,
  },
  aqua_jet: {
    id: 'aqua_jet',
    nameEn: 'Aqua Drop',
    nameKo: '물방울 탄환',
    type: 'Water',
    power: 45,
    accuracy: 100,
    maxPp: 25,
  },
  crystal_wave: {
    id: 'crystal_wave',
    nameEn: 'Crystal Wave',
    nameKo: '수정 파도',
    type: 'Water',
    power: 66,
    accuracy: 95,
    maxPp: 15,
  },
  volt_claw: {
    id: 'volt_claw',
    nameEn: 'Volt Claw',
    nameKo: '전격 할퀴기',
    type: 'Electric',
    power: 46,
    accuracy: 100,
    maxPp: 30,
  },
  plasma_orb: {
    id: 'plasma_orb',
    nameEn: 'Plasma Orb',
    nameKo: '플라즈마 구',
    type: 'Electric',
    power: 65,
    accuracy: 100,
    maxPp: 15,
  },
  wind_blade: {
    id: 'wind_blade',
    nameEn: 'Wind Blade',
    nameKo: '바람 칼날',
    type: 'Flying',
    power: 45,
    accuracy: 100,
    maxPp: 35,
  },
  gale_dive: {
    id: 'gale_dive',
    nameEn: 'Gale Dive',
    nameKo: '돌풍 강하',
    type: 'Flying',
    power: 60,
    accuracy: 95,
    maxPp: 25,
  },
  night_swipe: {
    id: 'night_swipe',
    nameEn: 'Night Swipe',
    nameKo: '어둠 할퀴기',
    type: 'Dark',
    power: 42,
    accuracy: 100,
    maxPp: 35,
  },
  dusk_pounce: {
    id: 'dusk_pounce',
    nameEn: 'Dusk Pounce',
    nameKo: '그림자 습격',
    type: 'Dark',
    power: 56,
    accuracy: 100,
    maxPp: 20,
  },
  stone_toss: {
    id: 'stone_toss',
    nameEn: 'Stone Toss',
    nameKo: '암석 투척',
    type: 'Rock',
    power: 48,
    accuracy: 95,
    maxPp: 25,
  },
  crystal_slam: {
    id: 'crystal_slam',
    nameEn: 'Crystal Slam',
    nameKo: '수정 강타',
    type: 'Rock',
    power: 62,
    accuracy: 95,
    maxPp: 15,
  },
  star_pulse: {
    id: 'star_pulse',
    nameEn: 'Star Pulse',
    nameKo: '별빛 파동',
    type: 'Psychic',
    power: 50,
    accuracy: 100,
    maxPp: 25,
  },
  astral_beam: {
    id: 'astral_beam',
    nameEn: 'Astral Beam',
    nameKo: '아스트랄 광선',
    type: 'Psychic',
    power: 64,
    accuracy: 95,
    maxPp: 15,
  },
};

export const SPECIES: Record<string, SpeciesData> = {
  leafkit: {
    id: 'leafkit',
    dexNo: 1,
    nameEn: 'Leafkit',
    nameKo: '잎새꼬마',
    type: 'Grass',
    baseHp: 48,
    baseAtk: 53,
    baseDef: 54,
    baseSpd: 68,
    catchRate: 0.58,
    moves: ['leaf_slash', 'dash_strike', 'petal_whirl'],
    descEn: 'A nimble sprout-eared forest fox Pokémon whose broad leaf tail senses morning breezes.',
    descKo: '새싹 모양 귀와 커다란 나뭇잎 꼬리를 흔들며 바람의 결을 읽는 영리한 숲여우 포켓몬.',
  },
  emberpup: {
    id: 'emberpup',
    dexNo: 2,
    nameEn: 'Emberpup',
    nameKo: '불꽃치',
    type: 'Fire',
    baseHp: 62,
    baseAtk: 63,
    baseDef: 46,
    baseSpd: 50,
    catchRate: 0.58,
    moves: ['spark_flame', 'dash_strike', 'blazing_rush'],
    descEn: 'A spirited horned flame-hound Pokémon whose glowing crest brightens whenever it is excited.',
    descKo: '작은 뿔과 타오르는 화염 갈기를 지닌 용감한 불꽃 사냥개 포켓몬. 기분이 좋을수록 불빛이 환해진다.',
  },
  droplette: {
    id: 'droplette',
    dexNo: 3,
    nameEn: 'Droplette',
    nameKo: '물방울이',
    type: 'Water',
    baseHp: 56,
    baseAtk: 58,
    baseDef: 50,
    baseSpd: 52,
    catchRate: 0.58,
    moves: ['aqua_jet', 'dash_strike', 'crystal_wave'],
    descEn: 'A cheerful water-spirit Pokémon that balances a shimmering crystal bubble atop its head.',
    descKo: '머리 위에 투명한 수정 물방울을 띄우고 맑은 물가를 헤엄치는 온화한 물정령 포켓몬.',
  },
  sparklynx: {
    id: 'sparklynx',
    dexNo: 4,
    nameEn: 'Sparklynx',
    nameKo: '찌릿냥',
    type: 'Electric',
    baseHp: 46,
    baseAtk: 60,
    baseDef: 44,
    baseSpd: 88,
    catchRate: 0.66,
    moves: ['volt_claw', 'swift_step', 'plasma_orb'],
    descEn: 'A swift electric lynx Pokémon that gathers static sparks in its tufted ears and twin-prong tail.',
    descKo: '뾰족한 귀 털과 두 갈래 꼬리에 번개 기운을 모으며 빠르게 질주하는 전기 스라소니 포켓몬.',
  },
  zephywing: {
    id: 'zephywing',
    dexNo: 5,
    nameEn: 'Zephywing',
    nameKo: '바람새',
    type: 'Flying',
    baseHp: 50,
    baseAtk: 54,
    baseDef: 48,
    baseSpd: 64,
    catchRate: 0.85,
    moves: ['wind_blade', 'swift_step', 'gale_dive'],
    descEn: 'A graceful ribbon-tailed swallow Pokémon that rides warm updrafts above Starlight Town Plaza.',
    descKo: '긴 리본 꼬리깃으로 상승 기류를 타고 별빛마을 하늘을 우아하게 활공하는 바람 제비 포켓몬.',
  },
  shadowkit: {
    id: 'shadowkit',
    dexNo: 6,
    nameEn: 'Shadowkit',
    nameKo: '그림자키',
    type: 'Dark',
    baseHp: 46,
    baseAtk: 57,
    baseDef: 42,
    baseSpd: 74,
    catchRate: 0.8,
    moves: ['night_swipe', 'dusk_pounce', 'swift_step'],
    descEn: 'A playful twilight Pokémon marked with a pale crescent that loves hiding in park shadows.',
    descKo: '이마에 초승달 무늬를 품고 공원의 그림자 사이를 장난스럽게 누비는 황혼의 여우족제비 포켓몬.',
  },
  pebblin: {
    id: 'pebblin',
    dexNo: 7,
    nameEn: 'Pebblin',
    nameKo: '돌멩구',
    type: 'Rock',
    baseHp: 60,
    baseAtk: 62,
    baseDef: 72,
    baseSpd: 26,
    catchRate: 0.78,
    moves: ['stone_toss', 'dash_strike', 'crystal_slam'],
    descEn: 'A sturdy rune-crested stone golem Pokémon living peacefully among the glowing geodes of Crystal Cavern.',
    descKo: '이마에 푸른 룬 수정을 품고 수정 동굴의 바위 틈에서 묵직하게 살아가는 바위 골렘 포켓몬.',
  },
  luminoth: {
    id: 'luminoth',
    dexNo: 8,
    nameEn: 'Luminoth',
    nameKo: '별빛나방',
    type: 'Psychic',
    baseHp: 54,
    baseAtk: 54,
    baseDef: 46,
    baseSpd: 72,
    catchRate: 0.82,
    moves: ['star_pulse', 'wind_blade', 'astral_beam'],
    descEn: 'A luminous luna-moth Pokémon that scatters soothing starlight dust across cavern walls.',
    descKo: '초승달 무늬 날개에서 은은한 별빛 가루를 흩뿌리며 동굴을 밝히는 신비로운 빛나방 포켓몬.',
  },
};

export const TYPE_COLORS: Record<
  ElementType,
  { bg: string; text: string; labelEn: string; labelKo: string }
> = {
  Electric: { bg: '#EAB308', text: '#111827', labelEn: 'ELECTRIC', labelKo: '전기' },
  Normal: { bg: '#94A3B8', text: '#0F172A', labelEn: 'NEUTRAL', labelKo: '일반' },
  Grass: { bg: '#22C55E', text: '#052E16', labelEn: 'NATURE', labelKo: '자연' },
  Fire: { bg: '#EF4444', text: '#FFFFFF', labelEn: 'FLAME', labelKo: '불꽃' },
  Water: { bg: '#3B82F6', text: '#FFFFFF', labelEn: 'WATER', labelKo: '물' },
  Flying: { bg: '#38BDF8', text: '#082F49', labelEn: 'WIND', labelKo: '바람' },
  Dark: { bg: '#475569', text: '#F8FAFC', labelEn: 'SHADOW', labelKo: '어둠' },
  Rock: { bg: '#B45309', text: '#FEF3C7', labelEn: 'STONE', labelKo: '바위' },
  Psychic: { bg: '#C084FC', text: '#1E1B4B', labelEn: 'ASTRAL', labelKo: '별빛' },
};

export function getTypeEffectiveness(moveType: ElementType, defenderType: ElementType): number {
  const chart: Record<ElementType, Partial<Record<ElementType, number>>> = {
    Electric: { Water: 2, Flying: 2, Grass: 0.5, Electric: 0.5 },
    Grass: { Water: 2, Rock: 2, Fire: 0.5, Grass: 0.5, Flying: 0.5 },
    Fire: { Grass: 2, Water: 0.5, Fire: 0.5, Rock: 0.5 },
    Water: { Fire: 2, Rock: 2, Water: 0.5, Grass: 0.5 },
    Flying: { Grass: 2, Electric: 0.5, Rock: 0.5 },
    Dark: { Psychic: 2, Dark: 0.5 },
    Rock: { Fire: 2, Flying: 2 },
    Psychic: { Dark: 0.5, Psychic: 0.5 },
    Normal: { Rock: 0.5 },
  };
  return chart[moveType]?.[defenderType] ?? 1;
}

export function calcStatsForLevel(speciesId: string, level: number) {
  const s = SPECIES[speciesId] || SPECIES.leafkit;
  const maxHp = Math.floor((s.baseHp * 2 * level) / 50) + level + 15;
  const atk = Math.floor((s.baseAtk * 2 * level) / 55) + 6;
  const def = Math.floor((s.baseDef * 2 * level) / 55) + 6;
  const spd = Math.floor((s.baseSpd * 2 * level) / 55) + 6;
  return { maxHp, atk, def, spd };
}

let uidCounter = 1;
export function createMonster(speciesId: string, level: number): MonsterInstance {
  const s = SPECIES[speciesId] || SPECIES.leafkit;
  const { maxHp, atk, def, spd } = calcStatsForLevel(s.id, level);
  const moves = s.moves.map((moveId) => {
    const m = MOVES[moveId];
    return { moveId, pp: m.maxPp, maxPp: m.maxPp };
  });
  return {
    uid: `astral_${s.id}_${Date.now()}_${uidCounter++}`,
    speciesId: s.id,
    level,
    xp: 0,
    nextLevelXp: level * 25,
    hp: maxHp,
    maxHp,
    atk,
    def,
    spd,
    status: 'none',
    moves,
  };
}

export function isMonsterFainted(mon: MonsterInstance | undefined | null): boolean {
  if (!mon) return true;
  return mon.hp <= 0 || mon.status === 'fainted';
}

export function healMonsterFull(mon: MonsterInstance): MonsterInstance {
  return {
    ...mon,
    hp: mon.maxHp,
    status: 'none',
    moves: mon.moves.map((m) => ({ ...m, pp: m.maxPp })),
  };
}

export function applyLevelUp(
  mon: MonsterInstance,
  gainedXp: number
): { updated: MonsterInstance; leveledUp: boolean } {
  let current = { ...mon, xp: mon.xp + gainedXp };
  let leveledUp = false;
  while (current.xp >= current.nextLevelXp && current.level < 50) {
    current.xp -= current.nextLevelXp;
    current.level += 1;
    current.nextLevelXp = current.level * 25;
    const stats = calcStatsForLevel(current.speciesId, current.level);
    const hpDiff = Math.max(1, stats.maxHp - current.maxHp);
    current.maxHp = stats.maxHp;
    if (!isMonsterFainted(current)) {
      current.hp = Math.min(current.maxHp, current.hp + hpDiff);
    }
    current.atk = stats.atk;
    current.def = stats.def;
    current.spd = stats.spd;
    leveledUp = true;
  }
  return { updated: current, leveledUp };
}

export function getHpStatus(
  hp: number,
  maxHp: number,
  lang: 'ko' | 'en',
  status: StatusCondition = 'none'
): { label: string; colorClass: string; badgeBg: string; badgeText: string } {
  if (hp <= 0 || status === 'fainted') {
    return {
      label: lang === 'ko' ? '기절' : 'FAINTED',
      colorClass: 'bg-[#64748B]',
      badgeBg: '#334155',
      badgeText: '#F8FAFC',
    };
  }
  if (status === 'poison') {
    return {
      label: lang === 'ko' ? '독' : 'PSN',
      colorClass: 'bg-[#A855F7]',
      badgeBg: '#7E22CE',
      badgeText: '#FAF5FF',
    };
  }
  if (status === 'paralysis') {
    return {
      label: lang === 'ko' ? '마비' : 'PAR',
      colorClass: 'bg-[#EAB308]',
      badgeBg: '#A16207',
      badgeText: '#FEF9C3',
    };
  }
  if (status === 'burn') {
    return {
      label: lang === 'ko' ? '화상' : 'BRN',
      colorClass: 'bg-[#F97316]',
      badgeBg: '#C2410C',
      badgeText: '#FFEDD5',
    };
  }
  if (status === 'sleep') {
    return {
      label: lang === 'ko' ? '수면' : 'SLP',
      colorClass: 'bg-[#60A5FA]',
      badgeBg: '#1D4ED8',
      badgeText: '#EFF6FF',
    };
  }
  const ratio = hp / Math.max(1, maxHp);
  if (ratio > 0.5) {
    return {
      label: lang === 'ko' ? '양호' : 'HEALTHY',
      colorClass: 'bg-[#22C55E]',
      badgeBg: '#15803D',
      badgeText: '#ECFDF5',
    };
  }
  if (ratio > 0.22) {
    return {
      label: lang === 'ko' ? '주의' : 'CAUTION',
      colorClass: 'bg-[#F59E0B]',
      badgeBg: '#B45309',
      badgeText: '#FEF3C7',
    };
  }
  return {
    label: lang === 'ko' ? '위급' : 'CRITICAL',
    colorClass: 'bg-[#EF4444]',
    badgeBg: '#B91C1C',
    badgeText: '#FEE2E2',
  };
}
