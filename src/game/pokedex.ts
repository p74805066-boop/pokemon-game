import { ElementType, MoveData, PokemonInstance, SpeciesData } from './types';

export const MOVES: Record<string, MoveData> = {
  tackle: {
    id: 'tackle',
    nameEn: 'Tackle',
    nameKo: '몸통박치기',
    type: 'Normal',
    power: 40,
    accuracy: 100,
    maxPp: 35,
  },
  quick_attack: {
    id: 'quick_attack',
    nameEn: 'Quick Attack',
    nameKo: '전광석화',
    type: 'Normal',
    power: 45,
    accuracy: 100,
    maxPp: 30,
  },
  vine_whip: {
    id: 'vine_whip',
    nameEn: 'Vine Whip',
    nameKo: '덩굴채찍',
    type: 'Grass',
    power: 45,
    accuracy: 100,
    maxPp: 25,
  },
  leaf_tornado: {
    id: 'leaf_tornado',
    nameEn: 'Leaf Tornado',
    nameKo: '그래스믹서',
    type: 'Grass',
    power: 65,
    accuracy: 95,
    maxPp: 15,
  },
  ember: {
    id: 'ember',
    nameEn: 'Ember',
    nameKo: '불꽃세례',
    type: 'Fire',
    power: 45,
    accuracy: 100,
    maxPp: 25,
  },
  flame_charge: {
    id: 'flame_charge',
    nameEn: 'Flame Charge',
    nameKo: '니트로차지',
    type: 'Fire',
    power: 60,
    accuracy: 100,
    maxPp: 20,
  },
  water_gun: {
    id: 'water_gun',
    nameEn: 'Water Gun',
    nameKo: '물대포',
    type: 'Water',
    power: 45,
    accuracy: 100,
    maxPp: 25,
  },
  razor_shell: {
    id: 'razor_shell',
    nameEn: 'Razor Shell',
    nameKo: '셸블레이드',
    type: 'Water',
    power: 68,
    accuracy: 95,
    maxPp: 15,
  },
  thunder_shock: {
    id: 'thunder_shock',
    nameEn: 'Thunder Shock',
    nameKo: '전기쇼크',
    type: 'Electric',
    power: 45,
    accuracy: 100,
    maxPp: 30,
  },
  electro_ball: {
    id: 'electro_ball',
    nameEn: 'Electro Ball',
    nameKo: '일렉트릭볼',
    type: 'Electric',
    power: 65,
    accuracy: 100,
    maxPp: 15,
  },
  gust: {
    id: 'gust',
    nameEn: 'Gust',
    nameKo: '바람일으키기',
    type: 'Flying',
    power: 45,
    accuracy: 100,
    maxPp: 35,
  },
  air_cutter: {
    id: 'air_cutter',
    nameEn: 'Air Cutter',
    nameKo: '에어커터',
    type: 'Flying',
    power: 60,
    accuracy: 95,
    maxPp: 25,
  },
  scratch: {
    id: 'scratch',
    nameEn: 'Scratch',
    nameKo: '할퀴기',
    type: 'Normal',
    power: 40,
    accuracy: 100,
    maxPp: 35,
  },
  pursuit: {
    id: 'pursuit',
    nameEn: 'Pursuit',
    nameKo: '따라가때리기',
    type: 'Dark',
    power: 55,
    accuracy: 100,
    maxPp: 20,
  },
  rock_blast: {
    id: 'rock_blast',
    nameEn: 'Rock Blast',
    nameKo: '락블래스트',
    type: 'Rock',
    power: 50,
    accuracy: 95,
    maxPp: 20,
  },
  confusion: {
    id: 'confusion',
    nameEn: 'Confusion',
    nameKo: '염동력',
    type: 'Psychic',
    power: 50,
    accuracy: 100,
    maxPp: 25,
  },
};

export const SPECIES: Record<string, SpeciesData> = {
  snivy: {
    id: 'snivy',
    dexNo: 495,
    nameEn: 'Snivy',
    nameKo: '주리비얀',
    type: 'Grass',
    baseHp: 45,
    baseAtk: 52,
    baseDef: 55,
    baseSpd: 68,
    catchRate: 0.55,
    moves: ['vine_whip', 'tackle', 'leaf_tornado'],
    descEn: 'A cool-headed Unova Grass Snake Pokémon that basks in sunlight with its tail leaf.',
    descKo: '햇빛을 쬐면 움직임이 더욱 날렵해지는 냉정하고 지적인 풀뱀 포켓몬.',
  },
  tepig: {
    id: 'tepig',
    dexNo: 498,
    nameEn: 'Tepig',
    nameKo: '뚜꾸리',
    type: 'Fire',
    baseHp: 65,
    baseAtk: 63,
    baseDef: 45,
    baseSpd: 45,
    catchRate: 0.55,
    moves: ['ember', 'tackle', 'flame_charge'],
    descEn: 'An energetic Fire Pig Pokémon that blows bright embers from its snout.',
    descKo: '코에서 활기찬 불꽃을 뿜어내며 기운차게 뛰어다니는 불돼지 포켓몬.',
  },
  oshawott: {
    id: 'oshawott',
    dexNo: 501,
    nameEn: 'Oshawott',
    nameKo: '수댕이',
    type: 'Water',
    baseHp: 55,
    baseAtk: 58,
    baseDef: 48,
    baseSpd: 48,
    catchRate: 0.55,
    moves: ['water_gun', 'tackle', 'razor_shell'],
    descEn: 'A brave Sea Otter Pokémon that wields the scalchop shell on its chest like a blade.',
    descKo: '배에 달린 가리비칼로 날카로운 물의 기술을 펼치는 용감한 해달 포켓몬.',
  },
  pikachu: {
    id: 'pikachu',
    dexNo: 25,
    nameEn: 'Pikachu',
    nameKo: '피카츄',
    type: 'Electric',
    baseHp: 42,
    baseAtk: 58,
    baseDef: 42,
    baseSpd: 90,
    catchRate: 0.65,
    moves: ['thunder_shock', 'quick_attack', 'electro_ball'],
    descEn: 'An electric companion spotted near Castelia Park carrying charged cheek pouches.',
    descKo: '볼에 전기를 머금고 구름시티와 1번 도로를 누비는 인기 전기 포켓몬.',
  },
  pidove: {
    id: 'pidove',
    dexNo: 519,
    nameEn: 'Pidove',
    nameKo: '콩둘기',
    type: 'Flying',
    baseHp: 50,
    baseAtk: 55,
    baseDef: 50,
    baseSpd: 48,
    catchRate: 0.85,
    moves: ['gust', 'quick_attack', 'air_cutter'],
    descEn: 'A friendly Unova city pigeon that loves gathering around Castelia Central Plaza.',
    descKo: '구름시티 중앙 광장과 1번 도로에 무리 지어 모이는 순한 아기비둘기 포켓몬.',
  },
  purrloin: {
    id: 'purrloin',
    dexNo: 509,
    nameEn: 'Purrloin',
    nameKo: '쌔비냥',
    type: 'Dark',
    baseHp: 45,
    baseAtk: 55,
    baseDef: 40,
    baseSpd: 72,
    catchRate: 0.8,
    moves: ['scratch', 'pursuit', 'quick_attack'],
    descEn: 'A mischievous alley cat Pokémon that darts between Castelia City street corners.',
    descKo: '귀여운 몸짓으로 시선을 끈 뒤 재빠르게 움직이는 장난꾸러기 포켓몬.',
  },
  roggenrola: {
    id: 'roggenrola',
    dexNo: 524,
    nameEn: 'Roggenrola',
    nameKo: '단굴',
    type: 'Rock',
    baseHp: 58,
    baseAtk: 64,
    baseDef: 70,
    baseSpd: 25,
    catchRate: 0.78,
    moves: ['rock_blast', 'tackle'],
    descEn: 'A sturdy hexagonal-eared rock Pokémon found inside Clockwork Cave.',
    descKo: '태엽 동굴의 단단한 암반 속에서 살아가는 육각형 귀의 바위 포켓몬.',
  },
  woobat: {
    id: 'woobat',
    dexNo: 527,
    nameEn: 'Woobat',
    nameKo: '또르박쥐',
    type: 'Psychic',
    baseHp: 52,
    baseAtk: 48,
    baseDef: 44,
    baseSpd: 72,
    catchRate: 0.82,
    moves: ['confusion', 'gust', 'air_cutter'],
    descEn: 'A cheerful cavern bat that leaves heart-shaped marks on cave walls.',
    descKo: '동굴 벽에 하트 모양 코 자국을 남기며 초음파를 발사하는 박쥐 포켓몬.',
  },
};

export const TYPE_COLORS: Record<ElementType, { bg: string; text: string; labelEn: string; labelKo: string }> = {
  Electric: { bg: '#EAB308', text: '#111827', labelEn: 'ELECTRIC', labelKo: '전기' },
  Normal: { bg: '#94A3B8', text: '#0F172A', labelEn: 'NORMAL', labelKo: '노말' },
  Grass: { bg: '#22C55E', text: '#052E16', labelEn: 'GRASS', labelKo: '풀' },
  Fire: { bg: '#EF4444', text: '#FFFFFF', labelEn: 'FIRE', labelKo: '불꽃' },
  Water: { bg: '#3B82F6', text: '#FFFFFF', labelEn: 'WATER', labelKo: '물' },
  Flying: { bg: '#6366F1', text: '#FFFFFF', labelEn: 'FLYING', labelKo: '비행' },
  Dark: { bg: '#475569', text: '#F8FAFC', labelEn: 'DARK', labelKo: '악' },
  Rock: { bg: '#B45309', text: '#FEF3C7', labelEn: 'ROCK', labelKo: '바위' },
  Psychic: { bg: '#EC4899', text: '#FFFFFF', labelEn: 'PSYCHIC', labelKo: '에스퍼' },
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
  const s = SPECIES[speciesId] || SPECIES.snivy;
  const maxHp = Math.floor((s.baseHp * 2 * level) / 50) + level + 15;
  const atk = Math.floor((s.baseAtk * 2 * level) / 55) + 6;
  const def = Math.floor((s.baseDef * 2 * level) / 55) + 6;
  const spd = Math.floor((s.baseSpd * 2 * level) / 55) + 6;
  return { maxHp, atk, def, spd };
}

let uidCounter = 1;
export function createPokemon(speciesId: string, level: number): PokemonInstance {
  const s = SPECIES[speciesId] || SPECIES.snivy;
  const { maxHp, atk, def, spd } = calcStatsForLevel(s.id, level);
  const moves = s.moves.map((moveId) => {
    const m = MOVES[moveId];
    return { moveId, pp: m.maxPp, maxPp: m.maxPp };
  });
  return {
    uid: `unova_${s.id}_${Date.now()}_${uidCounter++}`,
    speciesId: s.id,
    level,
    xp: 0,
    nextLevelXp: level * 25,
    hp: maxHp,
    maxHp,
    atk,
    def,
    spd,
    moves,
  };
}

export function applyLevelUp(mon: PokemonInstance, gainedXp: number): { updated: PokemonInstance; leveledUp: boolean } {
  let current = { ...mon, xp: mon.xp + gainedXp };
  let leveledUp = false;
  while (current.xp >= current.nextLevelXp && current.level < 50) {
    current.xp -= current.nextLevelXp;
    current.level += 1;
    current.nextLevelXp = current.level * 25;
    const stats = calcStatsForLevel(current.speciesId, current.level);
    const hpDiff = Math.max(1, stats.maxHp - current.maxHp);
    current.maxHp = stats.maxHp;
    current.hp = Math.min(current.maxHp, current.hp + hpDiff);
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
  lang: 'ko' | 'en'
): { label: string; colorClass: string; badgeBg: string; badgeText: string } {
  if (hp <= 0) {
    return {
      label: lang === 'ko' ? '기절' : 'FAINTED',
      colorClass: 'bg-[#64748B]',
      badgeBg: '#334155',
      badgeText: '#F8FAFC',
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

