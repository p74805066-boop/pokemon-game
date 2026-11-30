import {
  BuildingFootprint,
  EncounterConfig,
  MapId,
  NpcEntity,
  PickupEntity,
  PortalTransition,
  RoamingWild,
  TileKind,
} from './types';

export interface GameMap {
  id: MapId;
  width: number;
  height: number;
  tiles: TileKind[][];
  buildings: BuildingFootprint[];
  fountainPos?: { x: number; y: number; w: number; h: number };
  portals: PortalTransition[];
  encounterConfig: EncounterConfig;
  npcs: NpcEntity[];
  pickups: PickupEntity[];
  zones: {
    nameEn: string;
    nameKo: string;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    speciesPool?: { speciesId: string; minLv: number; maxLv: number }[];
  }[];
}

export const INDOOR_MAP_IDS: ReadonlySet<MapId> = new Set<MapId>([
  'pokecenter',
  'pokemart',
  'house',
  'cafe',
]);

// 1. Castelia City - Central Plaza (34x24)
function buildCasteliaPlazaTiles(): TileKind[][] {
  const W = 34;
  const H = 24;
  const grid: TileKind[][] = Array.from({ length: H }, () =>
    Array.from({ length: W }, () => 'plaza_stone' as TileKind)
  );

  const set = (x: number, y: number, t: TileKind) => {
    if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = t;
  };
  const rect = (x1: number, y1: number, x2: number, y2: number, t: TileKind) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        set(x, y, t);
      }
    }
  };

  for (let x = 0; x < W; x++) {
    set(x, 0, 'plaza_border');
    set(x, 1, 'plaza_border');
  }
  for (let y = 0; y < H; y++) {
    set(0, y, 'tree');
    set(W - 1, y, 'tree');
  }

  // Southern Harbor Pier overlook
  rect(0, 21, W - 1, 23, 'water');
  rect(1, 20, W - 2, 20, 'plaza_border');
  rect(14, 20, 18, 22, 'plaza_mosaic');

  // Central Fountain Plaza mosaic
  rect(11, 8, 20, 15, 'plaza_mosaic');
  rect(14, 10, 16, 12, 'fountain_basin');

  // Grand boulevards extending to West Gate (Route 1) & East Gate (Clockwork Cave)
  rect(14, 6, 16, 8, 'plaza_mosaic');
  rect(14, 15, 16, 19, 'plaza_mosaic');
  rect(1, 11, 11, 12, 'plaza_mosaic');
  rect(20, 11, 32, 12, 'plaza_mosaic');

  // Welcome mosaic approach tiles in front of all 4 enterable buildings
  rect(5, 6, 5, 10, 'plaza_mosaic');
  rect(13, 6, 13, 8, 'plaza_mosaic');
  rect(24, 6, 24, 10, 'plaza_mosaic');
  rect(5, 18, 13, 18, 'plaza_mosaic');

  // Transition Gateways on West and East edges
  set(0, 11, 'portal_gate');
  set(0, 12, 'portal_gate');
  set(33, 11, 'portal_gate');
  set(33, 12, 'portal_gate');

  // Castelia Park Sanctuary (South-East)
  rect(23, 13, 32, 19, 'grass');
  rect(25, 14, 29, 17, 'tall_grass');
  set(23, 13, 'tree');
  set(31, 13, 'tree');
  set(32, 16, 'tree');
  set(24, 18, 'tree');
  set(31, 18, 'tree');

  // Side avenue trees
  set(2, 6, 'tree');
  set(2, 15, 'tree');
  set(2, 18, 'tree');
  set(29, 4, 'tree');
  set(30, 6, 'tree');
  set(31, 9, 'tree');

  // Planters, benches, street lamps
  set(10, 9, 'planter');
  set(21, 9, 'planter');
  set(10, 14, 'planter');
  set(21, 14, 'planter');
  set(12, 16, 'bench');
  set(19, 16, 'bench');
  set(8, 14, 'bench');

  set(12, 8, 'lamp');
  set(19, 8, 'lamp');
  set(12, 14, 'lamp');
  set(19, 14, 'lamp');
  set(21, 7, 'lamp');
  set(26, 7, 'lamp');
  set(2, 10, 'lamp');
  set(31, 10, 'lamp');
  set(7, 17, 'lamp');

  return grid;
}

// 2. Pokemon Center Interior (13x10)
function buildPokeCenterInterior(): TileKind[][] {
  const W = 13;
  const H = 10;
  const grid: TileKind[][] = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (y === 0 || y === 1 || x === 0 || x === W - 1 || y === H - 1) {
        return 'wall_center' as TileKind;
      }
      return 'floor_center' as TileKind;
    })
  );

  // Healing counter & Pokéball recovery pad
  for (let x = 4; x <= 8; x++) {
    grid[3][x] = 'counter';
  }
  grid[3][6] = 'heal_pad';

  // Center welcome rug
  for (let y = 5; y <= 6; y++) {
    for (let x = 5; x <= 7; x++) {
      grid[y][x] = 'rug';
    }
  }

  // PC terminal, bookshelf, plants, and cozy waiting lounge
  grid[2][10] = 'pc_terminal';
  grid[2][2] = 'bookshelf';
  grid[2][1] = 'indoor_plant';
  grid[2][11] = 'indoor_plant';
  grid[6][2] = 'sofa';
  grid[6][3] = 'table';
  grid[6][9] = 'table';
  grid[6][10] = 'sofa';

  // Bottom exit mat
  grid[8][6] = 'exit_mat';
  grid[9][6] = 'exit_mat';
  return grid;
}

// 3. Poké Mart Interior (13x10)
function buildPokeMartInterior(): TileKind[][] {
  const W = 13;
  const H = 10;
  const grid: TileKind[][] = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (y === 0 || y === 1 || x === 0 || x === W - 1 || y === H - 1) {
        return 'wall_mart' as TileKind;
      }
      return 'floor_mart' as TileKind;
    })
  );

  // L-shaped checkout counter on left side
  for (let y = 2; y <= 5; y++) {
    grid[y][3] = 'counter';
  }
  grid[5][1] = 'counter';
  grid[5][2] = 'counter';

  // Stocked merchandise display shelves
  grid[3][6] = 'mart_shelf';
  grid[3][7] = 'mart_shelf';
  grid[4][6] = 'mart_shelf';
  grid[4][7] = 'mart_shelf';

  grid[3][9] = 'mart_shelf';
  grid[3][10] = 'mart_shelf';
  grid[4][9] = 'mart_shelf';
  grid[4][10] = 'mart_shelf';

  grid[6][9] = 'mart_shelf';
  grid[6][10] = 'mart_shelf';

  // Decorative plants
  grid[2][11] = 'indoor_plant';
  grid[7][1] = 'indoor_plant';

  // Bottom exit mat
  grid[8][6] = 'exit_mat';
  grid[9][6] = 'exit_mat';
  return grid;
}

// 4. Residential House Interior (13x10)
function buildHouseInterior(): TileKind[][] {
  const W = 13;
  const H = 10;
  const grid: TileKind[][] = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (y === 0 || y === 1 || x === 0 || x === W - 1 || y === H - 1) {
        return 'wall_house' as TileKind;
      }
      return 'floor_wood' as TileKind;
    })
  );

  // Warm central woven rug
  for (let y = 4; y <= 6; y++) {
    for (let x = 4; x <= 8; x++) {
      grid[y][x] = 'rug';
    }
  }

  // Cozy home furniture
  grid[2][1] = 'bed';
  grid[3][1] = 'bed';
  grid[2][3] = 'bookshelf';
  grid[2][4] = 'bookshelf';
  grid[2][6] = 'tv';
  grid[5][6] = 'table';
  grid[4][10] = 'table';
  grid[5][10] = 'sofa';
  grid[2][11] = 'indoor_plant';
  grid[7][1] = 'indoor_plant';

  // Bottom exit mat
  grid[8][6] = 'exit_mat';
  grid[9][6] = 'exit_mat';
  return grid;
}

// 5. Café Sonata Interior (13x10)
function buildCafeInterior(): TileKind[][] {
  const W = 13;
  const H = 10;
  const grid: TileKind[][] = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (y === 0 || y === 1 || x === 0 || x === W - 1 || y === H - 1) {
        return 'wall_house' as TileKind;
      }
      return 'floor_wood' as TileKind;
    })
  );

  // Espresso & Casteliacone counter
  for (let x = 4; x <= 8; x++) {
    grid[3][x] = 'counter';
  }

  // Center carpet runner
  for (let y = 5; y <= 6; y++) {
    for (let x = 5; x <= 7; x++) {
      grid[y][x] = 'rug';
    }
  }

  // Café tables, booths, menu bookshelf & greenery
  grid[2][2] = 'bookshelf';
  grid[5][2] = 'sofa';
  grid[5][3] = 'table';
  grid[5][9] = 'table';
  grid[5][10] = 'sofa';
  grid[2][1] = 'indoor_plant';
  grid[2][11] = 'indoor_plant';
  grid[7][1] = 'indoor_plant';
  grid[7][11] = 'indoor_plant';

  // Bottom exit mat
  grid[8][6] = 'exit_mat';
  grid[9][6] = 'exit_mat';
  return grid;
}

// 6. Unova Route 1 - Green Meadows (26x18)
function buildRoute1Tiles(): TileKind[][] {
  const W = 26;
  const H = 18;
  const grid: TileKind[][] = Array.from({ length: H }, () =>
    Array.from({ length: W }, () => 'grass' as TileKind)
  );
  const set = (x: number, y: number, t: TileKind) => {
    if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = t;
  };
  const rect = (x1: number, y1: number, x2: number, y2: number, t: TileKind) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) set(x, y, t);
    }
  };

  for (let x = 0; x < W; x++) {
    set(x, 0, 'tree');
    set(x, 1, 'tree');
    set(x, H - 1, 'tree');
    set(x, H - 2, 'tree');
  }
  for (let y = 0; y < H; y++) {
    set(0, y, 'tree');
    set(1, y, 'tree');
    set(W - 1, y, 'tree');
  }

  // Winding dirt path from East Gate (Castelia Plaza) to West Meadow
  rect(14, 9, 24, 10, 'path_dirt');
  rect(13, 6, 15, 10, 'path_dirt');
  rect(5, 6, 14, 7, 'path_dirt');
  rect(5, 7, 6, 13, 'path_dirt');
  rect(6, 12, 12, 13, 'path_dirt');

  // Tall grass patches
  rect(17, 4, 21, 7, 'tall_grass');
  rect(7, 9, 11, 11, 'tall_grass');
  rect(15, 12, 20, 14, 'tall_grass');
  rect(3, 3, 6, 5, 'tall_grass');

  // Scenic pond
  rect(8, 2, 12, 4, 'water');

  // Lamps
  set(23, 8, 'lamp');
  set(12, 5, 'lamp');

  // East Portal Gate back to Castelia Plaza
  set(25, 9, 'portal_gate');
  set(25, 10, 'portal_gate');

  return grid;
}

// 7. Clockwork Cave - Crystal Cavern (22x16)
function buildCaveTiles(): TileKind[][] {
  const W = 22;
  const H = 16;
  const grid: TileKind[][] = Array.from({ length: H }, () =>
    Array.from({ length: W }, () => 'cave_floor' as TileKind)
  );
  const set = (x: number, y: number, t: TileKind) => {
    if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = t;
  };
  const rect = (x1: number, y1: number, x2: number, y2: number, t: TileKind) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) set(x, y, t);
    }
  };

  rect(0, 0, W - 1, 1, 'cave_wall');
  rect(0, H - 2, W - 1, H - 1, 'cave_wall');
  rect(0, 0, 0, H - 1, 'cave_wall');
  rect(W - 2, 0, W - 1, H - 1, 'cave_wall');

  rect(6, 4, 7, 5, 'cave_wall');
  rect(14, 4, 15, 6, 'cave_wall');
  rect(10, 10, 12, 11, 'cave_wall');

  set(5, 3, 'cave_crystal');
  set(16, 3, 'cave_crystal');
  set(9, 7, 'cave_crystal');
  set(17, 11, 'cave_crystal');
  set(5, 12, 'cave_crystal');

  rect(14, 8, 16, 10, 'water');

  set(0, 9, 'portal_gate');
  set(0, 10, 'portal_gate');

  return grid;
}

export const INITIAL_MAPS: Record<MapId, GameMap> = {
  plaza: {
    id: 'plaza',
    width: 34,
    height: 24,
    tiles: buildCasteliaPlazaTiles(),
    fountainPos: { x: 14, y: 10, w: 3, h: 3 },
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0.08,
      caveFloorRate: 0,
      cooldownSteps: 6,
    },
    buildings: [
      {
        id: 'castelia_pokemart',
        kind: 'pokemart',
        x: 3,
        y: 2,
        w: 5,
        h: 4,
        doorX: 5,
        doorY: 6,
        labelEn: 'Poké Mart',
        labelKo: '프렌들리숍',
      },
      {
        id: 'castelia_cafe',
        kind: 'cafe_boutique',
        x: 11,
        y: 2,
        w: 4,
        h: 4,
        doorX: 13,
        doorY: 6,
        labelEn: 'Café Sonata',
        labelKo: '카페 소나타',
      },
      {
        id: 'castelia_pokecenter',
        kind: 'pokecenter',
        x: 22,
        y: 2,
        w: 5,
        h: 4,
        doorX: 24,
        doorY: 6,
        labelEn: 'Pokémon Center',
        labelKo: '포켓몬센터',
      },
      {
        id: 'castelia_house',
        kind: 'residential_house',
        x: 3,
        y: 14,
        w: 4,
        h: 4,
        doorX: 5,
        doorY: 18,
        labelEn: "Trainer's House",
        labelKo: '트레이너의 집',
      },
    ],
    portals: [
      {
        x: 0,
        y: 11,
        targetMap: 'route1',
        targetX: 23,
        targetY: 9,
        targetDir: 'left',
        arrowDir: 'left',
        labelKo: '하나 1번 도로',
        labelEn: 'Unova Route 1',
      },
      {
        x: 0,
        y: 12,
        targetMap: 'route1',
        targetX: 23,
        targetY: 10,
        targetDir: 'left',
        arrowDir: 'left',
        labelKo: '하나 1번 도로',
        labelEn: 'Unova Route 1',
      },
      {
        x: 33,
        y: 11,
        targetMap: 'cave',
        targetX: 2,
        targetY: 9,
        targetDir: 'right',
        arrowDir: 'right',
        labelKo: '태엽 동굴',
        labelEn: 'Clockwork Cave',
      },
      {
        x: 33,
        y: 12,
        targetMap: 'cave',
        targetX: 2,
        targetY: 10,
        targetDir: 'right',
        arrowDir: 'right',
        labelKo: '태엽 동굴',
        labelEn: 'Clockwork Cave',
      },
      {
        x: 5,
        y: 5,
        targetMap: 'pokemart',
        targetX: 6,
        targetY: 7,
        targetDir: 'up',
        arrowDir: 'up',
        labelKo: '프렌들리숍',
        labelEn: 'Poké Mart',
        isDoor: true,
      },
      {
        x: 13,
        y: 5,
        targetMap: 'cafe',
        targetX: 6,
        targetY: 7,
        targetDir: 'up',
        arrowDir: 'up',
        labelKo: '카페 소나타',
        labelEn: 'Café Sonata',
        isDoor: true,
      },
      {
        x: 24,
        y: 5,
        targetMap: 'pokecenter',
        targetX: 6,
        targetY: 7,
        targetDir: 'up',
        arrowDir: 'up',
        labelKo: '포켓몬센터',
        labelEn: 'Pokémon Center',
        isDoor: true,
      },
      {
        x: 5,
        y: 17,
        targetMap: 'house',
        targetX: 6,
        targetY: 7,
        targetDir: 'up',
        arrowDir: 'up',
        labelKo: '트레이너의 집',
        labelEn: "Trainer's House",
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'rival_cheren',
        sprite: 'cheren',
        x: 18,
        y: 12,
        dir: 'left',
        nameEn: 'Cheren',
        nameKo: '체렌',
        isTrainer: true,
        trainerTeam: [
          { speciesId: 'purrloin', level: 5 },
          { speciesId: 'pidove', level: 6 },
        ],
        rewardCoins: 350,
        dialogueEn: [
          'Welcome to Castelia City Central Plaza! Your partner looks ready for action.',
          "Let's test how strong our teams have grown right here by the fountain!",
        ],
        dialogueKo: [
          '구름시티 중앙 광장에 잘 왔어! 네 파트너도 컨디션이 아주 좋아 보이는걸.',
          '분수대 앞에서 우리 실력이 얼마나 늘었는지 정식 배틀로 겨뤄보자!',
        ],
      },
      {
        id: 'friend_bianca',
        sprite: 'bianca',
        x: 13,
        y: 13,
        dir: 'right',
        nameEn: 'Bianca',
        nameKo: '벨',
        dialogueEn: [
          'Every building around the plaza is open! You can walk inside the Poké Mart, Café Sonata, Pokémon Center, or the cozy house to the southwest.',
          'Press Space in front of any door or step right through to explore inside!',
        ],
        dialogueKo: [
          '광장 주변 건물들은 모두 안으로 들어가 볼 수 있어! 북쪽의 프렌들리숍, 카페 소나타, 포켓몬센터와 남서쪽 트레이너의 집에 들러 봐!',
          '문 앞으로 걸어가거나 문 앞에서 Space 키를 누르면 바로 실내로 들어갈 수 있어!',
        ],
      },
    ],
    pickups: [
      {
        id: 'sign_plaza',
        kind: 'sign',
        x: 17,
        y: 9,
        titleEn: 'Castelia Plaza Directory',
        titleKo: '구름시티 중앙 광장 안내판',
        textEn:
          'North: Poké Mart · Café Sonata · Pokémon Center | Southwest: Trainer House | West: Route 1 | East: Clockwork Cave',
        textKo:
          '북쪽: 프렌들리숍 · 카페 소나타 · 포켓몬센터 / 남서쪽: 트레이너의 집 / 서쪽: 1번 도로 / 동쪽: 태엽 동굴',
      },
      {
        id: 'item_ball_park',
        kind: 'pokeball_item',
        x: 30,
        y: 15,
        itemId: 'pokeball',
        amount: 5,
        textEn: 'Found 5 Pokéballs tucked behind the park trees!',
        textKo: '공원 나무 뒤에서 몬스터볼 5개를 발견했다!',
      },
      {
        id: 'item_ball_pier',
        kind: 'pokeball_item',
        x: 16,
        y: 21,
        itemId: 'super_potion',
        amount: 2,
        textEn: 'Found 2 Super Potions at the end of Castelia Pier!',
        textKo: '구름 항구 부두 끝에서 좋은상처약 2개를 발견했다!',
      },
    ],
    zones: [
      {
        nameEn: 'Castelia City - Harbor Pier',
        nameKo: '구름시티 - 항구 부두',
        minX: 0,
        maxX: 33,
        minY: 19,
        maxY: 23,
      },
      {
        nameEn: 'Castelia City - Park Sanctuary',
        nameKo: '구름시티 - 공원 풀숲',
        minX: 22,
        maxX: 33,
        minY: 12,
        maxY: 19,
        speciesPool: [
          { speciesId: 'pidove', minLv: 4, maxLv: 6 },
          { speciesId: 'purrloin', minLv: 4, maxLv: 6 },
          { speciesId: 'pikachu', minLv: 5, maxLv: 6 },
        ],
      },
      {
        nameEn: 'Castelia City - Central Plaza',
        nameKo: '구름시티 - 중앙 광장',
        minX: 0,
        maxX: 33,
        minY: 0,
        maxY: 23,
        speciesPool: [
          { speciesId: 'pidove', minLv: 4, maxLv: 5 },
          { speciesId: 'purrloin', minLv: 4, maxLv: 5 },
        ],
      },
    ],
  },

  pokecenter: {
    id: 'pokecenter',
    width: 13,
    height: 10,
    tiles: buildPokeCenterInterior(),
    buildings: [],
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0,
      caveFloorRate: 0,
      cooldownSteps: 0,
    },
    portals: [
      {
        x: 6,
        y: 8,
        targetMap: 'plaza',
        targetX: 24,
        targetY: 6,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
        isDoor: true,
      },
      {
        x: 6,
        y: 9,
        targetMap: 'plaza',
        targetX: 24,
        targetY: 6,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'nurse_joy',
        sprite: 'nurse',
        x: 6,
        y: 2,
        dir: 'down',
        isHealer: true,
        nameEn: 'Nurse Joy',
        nameKo: '간호순',
        dialogueEn: [
          'Welcome to the Castelia City Pokémon Center! Let me restore your Pokémon to full energy!',
        ],
        dialogueKo: [
          '구름시티 포켓몬센터에 어서 오세요! 지친 포켓몬들을 바로 회복시켜 드릴게요.',
        ],
      },
      {
        id: 'pc_visitor',
        sprite: 'citizen',
        x: 9,
        y: 5,
        dir: 'down',
        nameEn: 'Young Trainer',
        nameKo: '포켓몬 트레이너',
        dialogueEn: [
          'You can heal your whole team for free at the counter, and check your Pokédex progress on the PC in the corner!',
        ],
        dialogueKo: [
          '카운터에서 언제든지 무료로 포켓몬을 회복할 수 있어요! 오른쪽 위 PC에서는 도감과 파티 현황도 확인할 수 있답니다.',
        ],
      },
    ],
    pickups: [
      {
        id: 'pc_pokecenter',
        kind: 'pc',
        x: 10,
        y: 2,
        titleEn: "Amanita's PC",
        titleKo: '송화의 PC',
        textEn: 'Connected to the Unova Pokémon Storage & Pokédex Network.',
        textKo: '하나지방 포켓몬 전송 시스템에 접속했습니다.',
      },
      {
        id: 'book_pokecenter',
        kind: 'sign',
        x: 2,
        y: 2,
        titleEn: 'Trainer Care Guide',
        titleKo: '포켓몬센터 안내 책자',
        textEn:
          'Tip: Press [I] in the overworld or during battle to inspect a Pokémon’s type and Pokédex entry anytime.',
        textKo:
          '안내: 필드나 배틀 중에 [I] 키를 누르면 포켓몬의 타입과 도감 설명을 원할 때 바로 확인할 수 있습니다.',
      },
    ],
    zones: [
      {
        nameEn: 'Castelia City - Pokémon Center',
        nameKo: '구름시티 - 포켓몬센터',
        minX: 0,
        maxX: 12,
        minY: 0,
        maxY: 9,
      },
    ],
  },

  pokemart: {
    id: 'pokemart',
    width: 13,
    height: 10,
    tiles: buildPokeMartInterior(),
    buildings: [],
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0,
      caveFloorRate: 0,
      cooldownSteps: 0,
    },
    portals: [
      {
        x: 6,
        y: 8,
        targetMap: 'plaza',
        targetX: 5,
        targetY: 6,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
        isDoor: true,
      },
      {
        x: 6,
        y: 9,
        targetMap: 'plaza',
        targetX: 5,
        targetY: 6,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'mart_clerk',
        sprite: 'clerk',
        x: 2,
        y: 4,
        dir: 'right',
        isShopkeeper: true,
        nameEn: 'Poké Mart Clerk',
        nameKo: '프렌들리숍 점원',
        dialogueEn: [
          'Welcome to the Castelia Poké Mart! Stock up on Pokéballs, Potions, and Casteliacones.',
        ],
        dialogueKo: [
          '구름시티 프렌들리숍에 어서 오세요! 몬스터볼과 상처약, 구름아이스를 준비해 두었습니다.',
        ],
      },
      {
        id: 'mart_shopper',
        sprite: 'citizen',
        x: 8,
        y: 6,
        dir: 'right',
        nameEn: 'Castelia Shopper',
        nameKo: '구름시티 시민',
        dialogueEn: [
          'Before heading into Clockwork Cave, I always grab extra Pokéballs and Super Potions here.',
        ],
        dialogueKo: [
          '동쪽 태엽 동굴에 들어가기 전에는 꼭 여기서 몬스터볼과 좋은상처약을 넉넉히 챙겨 가요!',
        ],
      },
    ],
    pickups: [
      {
        id: 'shelf_pokemart',
        kind: 'sign',
        x: 6,
        y: 4,
        titleEn: 'Poké Mart Shelves',
        titleKo: '프렌들리숍 진열대',
        textEn:
          'Neatly stocked rows of Pokéballs, Potions, Super Potions, and freshly chilled Casteliacones!',
        textKo:
          '진열대에 몬스터볼, 상처약, 좋은상처약, 그리고 시원한 구름아이스가 가지런히 놓여 있다!',
      },
    ],
    zones: [
      {
        nameEn: 'Castelia City - Poké Mart',
        nameKo: '구름시티 - 프렌들리숍',
        minX: 0,
        maxX: 12,
        minY: 0,
        maxY: 9,
      },
    ],
  },

  house: {
    id: 'house',
    width: 13,
    height: 10,
    tiles: buildHouseInterior(),
    buildings: [],
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0,
      caveFloorRate: 0,
      cooldownSteps: 0,
    },
    portals: [
      {
        x: 6,
        y: 8,
        targetMap: 'plaza',
        targetX: 5,
        targetY: 18,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
        isDoor: true,
      },
      {
        x: 6,
        y: 9,
        targetMap: 'plaza',
        targetX: 5,
        targetY: 18,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'house_elder',
        sprite: 'elder',
        x: 5,
        y: 4,
        dir: 'down',
        nameEn: 'Pokémon Researcher',
        nameKo: '포켓몬 연구가 할아버지',
        givesGiftItem: { itemId: 'pokeball', amount: 3 },
        dialogueEn: [
          'Oh, a young trainer visiting my home! It warms my heart to see your partner walking beside you.',
          'Take these 3 Pokéballs—try completing all 8 entries in your Unova Pokédex!',
        ],
        dialogueKo: [
          '허허, 우리 집에 젊은 트레이너가 찾아왔구나! 파트너 포켓몬과 사이좋게 걷는 모습이 참 보기 좋구나.',
          '모험에 보탬이 되도록 몬스터볼 3개를 줄 테니 하나지방 도감 8종 완성에 도전해 보렴!',
        ],
      },
      {
        id: 'house_resident',
        sprite: 'citizen',
        x: 9,
        y: 5,
        dir: 'left',
        nameEn: 'Castelia Resident',
        nameKo: '구름시티 주민',
        dialogueEn: [
          'If you look closely in Clockwork Cave, you can spot rare Roggenrola and Woobat glowing beside the crystals.',
        ],
        dialogueKo: [
          '동쪽 태엽 동굴 깊숙한 곳에는 푸른 수정 옆에서 단굴과 또르박쥐가 살고 있다고 해요!',
        ],
      },
    ],
    pickups: [
      {
        id: 'house_tv',
        kind: 'sign',
        x: 6,
        y: 2,
        titleEn: 'Unova News TV',
        titleKo: '텔레비전',
        textEn:
          'TV Broadcast: "Sunny skies over Castelia Harbor today! Great weather for exploring Route 1."',
        textKo:
          'TV 방송: "오늘 구름시티 항구는 맑고 화창합니다! 1번 도로 산책과 포켓몬 훈련에 딱 좋은 날씨네요."',
      },
      {
        id: 'house_bookshelf',
        kind: 'sign',
        x: 4,
        y: 2,
        titleEn: 'Pokédex Field Notes',
        titleKo: '포켓몬 연구 노트',
        textEn:
          'Type Advantage Notes: Grass beats Water & Rock, Fire beats Grass, Water beats Fire & Rock, Electric beats Water & Flying!',
        textKo:
          '타입 상성 메모: 풀은 물·바위에 강하고, 불꽃은 풀에, 물은 불꽃·바위에, 전기는 물·비행에 효과가 뛰어나다!',
      },
    ],
    zones: [
      {
        nameEn: "Castelia City - Trainer's House",
        nameKo: '구름시티 - 트레이너의 집',
        minX: 0,
        maxX: 12,
        minY: 0,
        maxY: 9,
      },
    ],
  },

  cafe: {
    id: 'cafe',
    width: 13,
    height: 10,
    tiles: buildCafeInterior(),
    buildings: [],
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0,
      caveFloorRate: 0,
      cooldownSteps: 0,
    },
    portals: [
      {
        x: 6,
        y: 8,
        targetMap: 'plaza',
        targetX: 13,
        targetY: 6,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
        isDoor: true,
      },
      {
        x: 6,
        y: 9,
        targetMap: 'plaza',
        targetX: 13,
        targetY: 6,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'cafe_barista',
        sprite: 'barista',
        x: 6,
        y: 2,
        dir: 'down',
        nameEn: 'Café Barista',
        nameKo: '카페 바리스타',
        givesGiftItem: { itemId: 'casteliacone', amount: 1 },
        dialogueEn: [
          'Welcome inside Café Sonata! Here is a freshly made Casteliacone on the house for your journey!',
        ],
        dialogueKo: [
          '카페 소나타에 어서 오세요! 방금 만든 구름시티 명물 구름아이스를 서비스로 드릴게요!',
        ],
      },
      {
        id: 'cafe_patron',
        sprite: 'citizen',
        x: 9,
        y: 4,
        dir: 'down',
        nameEn: 'Café Regular',
        nameKo: '카페 단골 손님',
        dialogueEn: [
          'Nothing beats relaxing in Café Sonata with a Casteliacone after a tough trainer battle.',
        ],
        dialogueKo: [
          '치열한 포켓몬 배틀을 마치고 카페 소나타에서 구름아이스를 먹으며 쉬는 게 최고랍니다.',
        ],
      },
    ],
    pickups: [
      {
        id: 'cafe_menu',
        kind: 'sign',
        x: 2,
        y: 2,
        titleEn: 'Café Sonata Menu',
        titleKo: '카페 소나타 메뉴판',
        textEn:
          "Today's Special: Casteliacone (Restores 60 HP) · Fresh Berry Blend · Castelia Roast",
        textKo:
          '오늘의 추천 메뉴: 구름아이스 (체력 60 회복) · 신선한 열매 블렌드 · 구름시티 로스트 커피',
      },
    ],
    zones: [
      {
        nameEn: 'Castelia City - Café Sonata',
        nameKo: '구름시티 - 카페 소나타',
        minX: 0,
        maxX: 12,
        minY: 0,
        maxY: 9,
      },
    ],
  },

  route1: {
    id: 'route1',
    width: 26,
    height: 18,
    tiles: buildRoute1Tiles(),
    buildings: [],
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0.09,
      caveFloorRate: 0,
      cooldownSteps: 7,
    },
    portals: [
      {
        x: 25,
        y: 9,
        targetMap: 'plaza',
        targetX: 2,
        targetY: 11,
        targetDir: 'right',
        arrowDir: 'right',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
      },
      {
        x: 25,
        y: 10,
        targetMap: 'plaza',
        targetX: 2,
        targetY: 12,
        targetDir: 'right',
        arrowDir: 'right',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
      },
    ],
    npcs: [
      {
        id: 'trainer_hilda',
        sprite: 'hilda',
        x: 11,
        y: 6,
        dir: 'down',
        nameEn: 'Ace Trainer Hilda',
        nameKo: '트레이너 투지',
        isTrainer: true,
        trainerTeam: [
          { speciesId: 'pikachu', level: 6 },
          { speciesId: 'oshawott', level: 7 },
        ],
        rewardCoins: 420,
        dialogueEn: [
          'This meadow on Route 1 is great for training! Ready for a quick Pokémon battle?',
        ],
        dialogueKo: [
          '1번 도로의 푸른 들판은 훈련하기 딱 좋은 곳이지! 나와 포켓몬 승부 한 판 어때?',
        ],
      },
    ],
    pickups: [
      {
        id: 'sign_route1',
        kind: 'sign',
        x: 21,
        y: 8,
        textEn: 'UNOVA ROUTE 1 · East: Castelia City Central Plaza',
        textKo: '하나 1번 도로 - 푸른 들판 · 동쪽 출구: 구름시티 중앙 광장',
      },
      {
        id: 'item_ball_r1',
        kind: 'pokeball_item',
        x: 4,
        y: 13,
        itemId: 'potion',
        amount: 3,
        textEn: 'Found 3 Potions beside the Route 1 trail!',
        textKo: '1번 도로 들판 끝에서 상처약 3개를 발견했다!',
      },
    ],
    zones: [
      {
        nameEn: 'Unova Route 1 - Green Meadows',
        nameKo: '하나 1번 도로 - 푸른 들판',
        minX: 0,
        maxX: 25,
        minY: 0,
        maxY: 17,
        speciesPool: [
          { speciesId: 'pidove', minLv: 4, maxLv: 6 },
          { speciesId: 'pikachu', minLv: 5, maxLv: 7 },
          { speciesId: 'snivy', minLv: 5, maxLv: 6 },
          { speciesId: 'tepig', minLv: 5, maxLv: 6 },
          { speciesId: 'oshawott', minLv: 5, maxLv: 6 },
        ],
      },
    ],
  },

  cave: {
    id: 'cave',
    width: 22,
    height: 16,
    tiles: buildCaveTiles(),
    buildings: [],
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0,
      caveFloorRate: 0.045,
      cooldownSteps: 10,
    },
    portals: [
      {
        x: 0,
        y: 9,
        targetMap: 'plaza',
        targetX: 31,
        targetY: 11,
        targetDir: 'left',
        arrowDir: 'left',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
      },
      {
        x: 0,
        y: 10,
        targetMap: 'plaza',
        targetX: 31,
        targetY: 12,
        targetDir: 'left',
        arrowDir: 'left',
        labelKo: '구름시티 - 중앙 광장',
        labelEn: 'Castelia City - Central Plaza',
      },
    ],
    npcs: [],
    pickups: [
      {
        id: 'sign_cave',
        kind: 'sign',
        x: 3,
        y: 8,
        textEn: 'CLOCKWORK CAVE · Watch out for wild Roggenrola and Woobat!',
        textKo: '태엽 동굴 안내 · 동굴 안에서는 야생 단굴과 또르박쥐가 서식하고 있습니다!',
      },
      {
        id: 'item_ball_cave',
        kind: 'pokeball_item',
        x: 18,
        y: 4,
        itemId: 'pokeball',
        amount: 5,
        textEn: 'Found 5 Pokéballs glowing near the cavern crystal!',
        textKo: '빛나는 수정 옆에서 몬스터볼 5개를 발견했다!',
      },
      {
        id: 'item_ball_cave2',
        kind: 'pokeball_item',
        x: 18,
        y: 12,
        itemId: 'casteliacone',
        amount: 2,
        textEn: 'Found 2 Casteliacones inside an explorer pack!',
        textKo: '탐험가 배낭에서 구름아이스 2개를 발견했다!',
      },
    ],
    zones: [
      {
        nameEn: 'Clockwork Cave - Crystal Cavern',
        nameKo: '태엽 동굴 - 수정 동굴',
        minX: 0,
        maxX: 21,
        minY: 0,
        maxY: 15,
        speciesPool: [
          { speciesId: 'roggenrola', minLv: 5, maxLv: 7 },
          { speciesId: 'woobat', minLv: 5, maxLv: 7 },
          { speciesId: 'purrloin', minLv: 5, maxLv: 6 },
        ],
      },
    ],
  },
};

export function createInitialRoamingWilds(): RoamingWild[] {
  return [
    // Castelia Park
    {
      uid: 'rw_pidove1',
      mapId: 'plaza',
      speciesId: 'pidove',
      level: 4,
      x: 26,
      y: 15,
      homeX: 26,
      homeY: 15,
      dir: 'left',
      moveTimer: 1.0,
    },
    {
      uid: 'rw_purrloin',
      mapId: 'plaza',
      speciesId: 'purrloin',
      level: 5,
      x: 28,
      y: 16,
      homeX: 28,
      homeY: 16,
      dir: 'right',
      moveTimer: 1.3,
    },
    {
      uid: 'rw_pikachu',
      mapId: 'plaza',
      speciesId: 'pikachu',
      level: 5,
      x: 26,
      y: 17,
      homeX: 26,
      homeY: 17,
      dir: 'down',
      moveTimer: 1.1,
    },
    // Route 1 Meadows
    {
      uid: 'rw_r1_1',
      mapId: 'route1',
      speciesId: 'pidove',
      level: 5,
      x: 18,
      y: 6,
      homeX: 18,
      homeY: 6,
      dir: 'left',
      moveTimer: 1.1,
    },
    {
      uid: 'rw_r1_2',
      mapId: 'route1',
      speciesId: 'pikachu',
      level: 6,
      x: 9,
      y: 10,
      homeX: 9,
      homeY: 10,
      dir: 'right',
      moveTimer: 1.4,
    },
    {
      uid: 'rw_r1_3',
      mapId: 'route1',
      speciesId: 'tepig',
      level: 5,
      x: 17,
      y: 13,
      homeX: 17,
      homeY: 13,
      dir: 'up',
      moveTimer: 1.2,
    },
    // Clockwork Cave
    {
      uid: 'rw_cave_1',
      mapId: 'cave',
      speciesId: 'roggenrola',
      level: 6,
      x: 10,
      y: 6,
      homeX: 10,
      homeY: 6,
      dir: 'down',
      moveTimer: 1.5,
    },
    {
      uid: 'rw_cave_2',
      mapId: 'cave',
      speciesId: 'woobat',
      level: 6,
      x: 13,
      y: 12,
      homeX: 13,
      homeY: 12,
      dir: 'left',
      moveTimer: 0.9,
    },
    {
      uid: 'rw_cave_3',
      mapId: 'cave',
      speciesId: 'roggenrola',
      level: 7,
      x: 18,
      y: 8,
      homeX: 18,
      homeY: 8,
      dir: 'left',
      moveTimer: 1.3,
    },
  ];
}

export function isTileWalkable(map: GameMap, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= map.width || y >= map.height) return false;
  const tile = map.tiles[y][x];
  if (
    tile === 'tree' ||
    tile === 'water' ||
    tile === 'fountain_basin' ||
    tile === 'planter' ||
    tile === 'bench' ||
    tile === 'lamp' ||
    tile === 'wall_center' ||
    tile === 'wall_mart' ||
    tile === 'wall_house' ||
    tile === 'counter' ||
    tile === 'heal_pad' ||
    tile === 'pc_terminal' ||
    tile === 'mart_shelf' ||
    tile === 'bookshelf' ||
    tile === 'bed' ||
    tile === 'table' ||
    tile === 'tv' ||
    tile === 'sofa' ||
    tile === 'indoor_plant' ||
    tile === 'plaza_border' ||
    tile === 'cave_wall' ||
    tile === 'cave_crystal'
  ) {
    return false;
  }

  for (const b of map.buildings) {
    if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) {
      if (b.doorX !== undefined && b.doorY !== undefined && x === b.doorX && y === b.doorY - 1) {
        return true;
      }
      return false;
    }
  }
  return true;
}

export function getZoneName(map: GameMap, x: number, y: number, lang: 'en' | 'ko'): string {
  for (const z of map.zones) {
    if (x >= z.minX && x <= z.maxX && y >= z.minY && y <= z.maxY) {
      return lang === 'ko' ? z.nameKo : z.nameEn;
    }
  }
  return lang === 'ko' ? '구름시티 - 중앙 광장' : 'Castelia City - Central Plaza';
}

export function getTileEncounterRate(map: GameMap, tile: TileKind | undefined): number {
  if (!tile) return 0;
  if (tile === 'tall_grass') return map.encounterConfig.tallGrassRate;
  if (tile === 'cave_floor') return map.encounterConfig.caveFloorRate;
  return map.encounterConfig.safeTileRate;
}
