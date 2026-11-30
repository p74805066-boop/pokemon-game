export type Language = 'ko' | 'en';

export type GameScreenState =
  | 'TITLE_MENU'
  | 'OVERWORLD'
  | 'BATTLE'
  | 'MENU_MODAL'
  | 'SHOP_MODAL';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type ElementType =
  | 'Electric'
  | 'Normal'
  | 'Grass'
  | 'Fire'
  | 'Water'
  | 'Flying'
  | 'Dark'
  | 'Rock'
  | 'Psychic';

export interface MoveData {
  id: string;
  nameEn: string;
  nameKo: string;
  type: ElementType;
  power: number;
  accuracy: number;
  maxPp: number;
}

export interface MoveInstance {
  moveId: string;
  pp: number;
  maxPp: number;
}

export interface SpeciesData {
  id: string;
  dexNo: number;
  nameEn: string;
  nameKo: string;
  type: ElementType;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  catchRate: number;
  moves: string[];
  descEn: string;
  descKo: string;
}

export interface PokemonInstance {
  uid: string;
  speciesId: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  moves: MoveInstance[];
}

export type TileKind =
  | 'plaza_stone'
  | 'plaza_border'
  | 'plaza_mosaic'
  | 'grass'
  | 'path_dirt'
  | 'tall_grass'
  | 'tree'
  | 'water'
  | 'fountain_basin'
  | 'planter'
  | 'bench'
  | 'lamp'
  | 'floor_center'
  | 'wall_center'
  | 'heal_pad'
  | 'exit_mat'
  | 'floor_mart'
  | 'wall_mart'
  | 'floor_wood'
  | 'wall_house'
  | 'counter'
  | 'pc_terminal'
  | 'mart_shelf'
  | 'bookshelf'
  | 'bed'
  | 'table'
  | 'tv'
  | 'sofa'
  | 'indoor_plant'
  | 'rug'
  | 'cave_floor'
  | 'cave_wall'
  | 'cave_crystal'
  | 'portal_gate';

export type MapId =
  | 'plaza'
  | 'pokecenter'
  | 'pokemart'
  | 'house'
  | 'cafe'
  | 'route1'
  | 'cave';

export interface PortalTransition {
  x: number;
  y: number;
  targetMap: MapId;
  targetX: number;
  targetY: number;
  targetDir: Direction;
  arrowDir: Direction;
  labelKo: string;
  labelEn: string;
  isDoor?: boolean;
}

export interface BuildingFootprint {
  id: string;
  kind: 'pokecenter' | 'pokemart' | 'residential_house' | 'castelia_tower' | 'cafe_boutique';
  x: number;
  y: number;
  w: number;
  h: number;
  doorX?: number;
  doorY?: number;
  labelEn: string;
  labelKo: string;
}

export interface NpcEntity {
  id: string;
  sprite: 'cheren' | 'bianca' | 'nurse' | 'barista' | 'clerk' | 'hilda' | 'citizen' | 'elder';
  x: number;
  y: number;
  dir: Direction;
  nameEn: string;
  nameKo: string;
  dialogueEn: string[];
  dialogueKo: string[];
  isTrainer?: boolean;
  trainerTeam?: { speciesId: string; level: number }[];
  rewardCoins?: number;
  isHealer?: boolean;
  isShopkeeper?: boolean;
  givesGiftItem?: { itemId: keyof Inventory; amount: number };
}

export interface PickupEntity {
  id: string;
  kind: 'pokeball_item' | 'sign' | 'pc';
  x: number;
  y: number;
  itemId?: keyof Inventory;
  amount?: number;
  titleEn?: string;
  titleKo?: string;
  textEn: string;
  textKo: string;
}

export interface RoamingWild {
  uid: string;
  mapId: MapId;
  speciesId: string;
  level: number;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  dir: Direction;
  moveTimer: number;
}

export interface Inventory {
  pokeball: number;
  potion: number;
  super_potion: number;
  casteliacone: number;
}

export interface EncounterConfig {
  safeTileRate: number;
  tallGrassRate: number;
  caveFloorRate: number;
  cooldownSteps: number;
}

export interface BattleContext {
  kind: 'wild' | 'trainer';
  trainerId?: string;
  trainerNameEn?: string;
  trainerNameKo?: string;
  enemyTeam: PokemonInstance[];
  enemyIndex: number;
  roamingUid?: string;
  rewardCoins: number;
}

