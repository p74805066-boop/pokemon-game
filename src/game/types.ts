export type Language = 'ko' | 'en';

export type GameScreenState =
  | 'TITLE_MENU'
  | 'STARTER_SELECT'
  | 'OVERWORLD'
  | 'BATTLE'
  | 'MENU_MODAL'
  | 'SHOP_MODAL'
  | 'PC_MODAL'
  | 'GAME_CLEAR';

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

export type StatusCondition = 'none' | 'fainted' | 'poison' | 'paralysis' | 'burn' | 'sleep';

export interface MonsterInstance {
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
  status: StatusCondition;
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
  | 'floor_station'
  | 'wall_station'
  | 'heal_pad'
  | 'exit_mat'
  | 'floor_shop'
  | 'wall_shop'
  | 'floor_wood'
  | 'wall_house'
  | 'counter'
  | 'terminal'
  | 'shop_shelf'
  | 'bookshelf'
  | 'bed'
  | 'table'
  | 'tv'
  | 'sofa'
  | 'indoor_plant'
  | 'rug'
  | 'stairs_up'
  | 'stairs_down'
  | 'arena_floor'
  | 'arena_court'
  | 'arena_wall'
  | 'arena_pillar'
  | 'arena_statue'
  | 'cave_floor'
  | 'cave_wall'
  | 'cave_crystal'
  | 'portal_gate';

export type MapId =
  | 'plaza'
  | 'healstation'
  | 'itemshop'
  | 'house'
  | 'house_2f'
  | 'cafe'
  | 'route1'
  | 'azure'
  | 'azure_house'
  | 'azure_shop'
  | 'azure_center'
  | 'arena'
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
  kind:
    | 'healstation'
    | 'itemshop'
    | 'residential_house'
    | 'city_tower'
    | 'cafe_boutique'
    | 'astral_arena';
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
  sprite:
    | 'doyun'
    | 'sora'
    | 'medic'
    | 'barista'
    | 'clerk'
    | 'yuna'
    | 'citizen'
    | 'elder'
    | 'mom'
    | 'arena_master';
  x: number;
  y: number;
  dir: Direction;
  nameEn: string;
  nameKo: string;
  dialogueEn: string[];
  dialogueKo: string[];
  isTamer?: boolean;
  isArenaMaster?: boolean;
  crestNameKo?: string;
  crestNameEn?: string;
  tamerTeam?: { speciesId: string; level: number }[];
  rewardCoins?: number;
  isHealer?: boolean;
  isShopkeeper?: boolean;
  givesGiftItem?: { itemId: keyof Inventory; amount: number };
}

export interface PickupEntity {
  id: string;
  kind: 'cube_item' | 'sign' | 'terminal';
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
  capture_cube: number;
  potion: number;
  super_potion: number;
  star_gelato: number;
}

export interface EncounterConfig {
  safeTileRate: number;
  tallGrassRate: number;
  caveFloorRate: number;
  cooldownSteps: number;
}

export interface BattleContext {
  kind: 'wild' | 'tamer';
  isArenaMaster?: boolean;
  crestNameKo?: string;
  crestNameEn?: string;
  tamerId?: string;
  tamerNameEn?: string;
  tamerNameKo?: string;
  enemyTeam: MonsterInstance[];
  enemyIndex: number;
  roamingUid?: string;
  rewardCoins: number;
}
