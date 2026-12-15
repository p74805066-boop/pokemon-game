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
  'healstation',
  'itemshop',
  'house',
  'house_2f',
  'cafe',
  'azure_house',
  'azure_shop',
  'azure_center',
  'arena',
]);

// 1. Starlight Town - Central Plaza (34x24)
function buildStarlightPlazaTiles(): TileKind[][] {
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

  // Southern Starlight Harbor Pier
  rect(0, 21, W - 1, 23, 'water');
  rect(1, 20, W - 2, 20, 'plaza_border');
  rect(14, 20, 18, 22, 'plaza_mosaic');

  // Central Fountain Plaza mosaic
  rect(11, 8, 20, 15, 'plaza_mosaic');
  rect(14, 10, 16, 12, 'fountain_basin');

  // Grand boulevards extending to West Gate (Breezy Meadow Trail) & East Gate (Crystal Cavern)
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

  // Starlight Park Sanctuary (South-East)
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

// 2. Healing Station Interior (13x10)
function buildHealStationInterior(): TileKind[][] {
  const W = 13;
  const H = 10;
  const grid: TileKind[][] = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (y === 0 || y === 1 || x === 0 || x === W - 1 || y === H - 1) {
        return 'wall_station' as TileKind;
      }
      return 'floor_station' as TileKind;
    })
  );

  // Healing counter & emerald recovery pad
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

  // Explorer terminal, bookshelf, plants, waiting lounge
  grid[2][10] = 'terminal';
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

// 3. Item Shop Interior (13x10)
function buildItemShopInterior(): TileKind[][] {
  const W = 13;
  const H = 10;
  const grid: TileKind[][] = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (y === 0 || y === 1 || x === 0 || x === W - 1 || y === H - 1) {
        return 'wall_shop' as TileKind;
      }
      return 'floor_shop' as TileKind;
    })
  );

  for (let y = 2; y <= 5; y++) {
    grid[y][3] = 'counter';
  }
  grid[5][1] = 'counter';
  grid[5][2] = 'counter';

  grid[3][6] = 'shop_shelf';
  grid[3][7] = 'shop_shelf';
  grid[4][6] = 'shop_shelf';
  grid[4][7] = 'shop_shelf';

  grid[3][9] = 'shop_shelf';
  grid[3][10] = 'shop_shelf';
  grid[4][9] = 'shop_shelf';
  grid[4][10] = 'shop_shelf';

  grid[6][9] = 'shop_shelf';
  grid[6][10] = 'shop_shelf';

  grid[2][11] = 'indoor_plant';
  grid[7][1] = 'indoor_plant';

  grid[8][6] = 'exit_mat';
  grid[9][6] = 'exit_mat';
  return grid;
}

// 4. Player's House 1F Interior — Living Room & Kitchen (13x10)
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

  // Cozy living room rug
  for (let y = 4; y <= 6; y++) {
    for (let x = 4; x <= 8; x++) {
      grid[y][x] = 'rug';
    }
  }

  // Kitchen area along top-left wall (counter, sink, stove)
  grid[2][1] = 'counter';
  grid[2][2] = 'counter';
  grid[2][3] = 'counter';

  // Living room media & bookcase along top wall (leaving sunlit windows at x=5, 8 visible)
  grid[2][6] = 'tv';
  grid[2][7] = 'bookshelf';

  // Stairs leading up to 2F bedroom
  grid[2][10] = 'stairs_up';
  grid[2][11] = 'indoor_plant';

  // Living room dining table & sofa
  grid[5][6] = 'table';
  grid[5][8] = 'sofa';

  // Potted houseplants
  grid[7][1] = 'indoor_plant';
  grid[7][11] = 'indoor_plant';

  // Front entrance exit mat leading out to Starlight Town
  grid[8][6] = 'exit_mat';
  grid[9][6] = 'exit_mat';
  return grid;
}

// 4B. Player's House 2F Interior — Player's Bedroom (13x10)
function buildHouse2FInterior(): TileKind[][] {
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

  // Bedroom rug
  for (let y = 4; y <= 6; y++) {
    for (let x = 4; x <= 8; x++) {
      grid[y][x] = 'rug';
    }
  }

  // Bed (player starts directly beside the bed at (2, 3))
  grid[2][1] = 'bed';
  grid[3][1] = 'bed';

  // Desk & personal computer
  grid[2][3] = 'table';
  grid[2][4] = 'terminal';

  // Bookshelves & bedroom TV
  grid[2][6] = 'bookshelf';
  grid[2][7] = 'bookshelf';
  grid[2][8] = 'tv';

  // Stairs leading down to 1F living room
  grid[2][10] = 'stairs_down';
  grid[2][11] = 'indoor_plant';

  // Cozy bedroom accents (leaving center path to stairs wide open)
  grid[5][11] = 'sofa';
  grid[7][1] = 'indoor_plant';
  grid[7][11] = 'indoor_plant';

  return grid;
}

// 5. Starlight Café Interior (13x10)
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

  for (let x = 4; x <= 8; x++) {
    grid[3][x] = 'counter';
  }

  for (let y = 5; y <= 6; y++) {
    for (let x = 5; x <= 7; x++) {
      grid[y][x] = 'rug';
    }
  }

  grid[2][2] = 'bookshelf';
  grid[5][2] = 'sofa';
  grid[5][3] = 'table';
  grid[5][9] = 'table';
  grid[5][10] = 'sofa';
  grid[2][1] = 'indoor_plant';
  grid[2][11] = 'indoor_plant';
  grid[7][1] = 'indoor_plant';
  grid[7][11] = 'indoor_plant';

  grid[8][6] = 'exit_mat';
  grid[9][6] = 'exit_mat';
  return grid;
}

// 6. Breezy Meadow Trail (26x18)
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

  // Winding dirt trail connecting Starlight Town (East) to Azure City (West)
  rect(14, 9, 24, 10, 'path_dirt');
  rect(13, 6, 15, 10, 'path_dirt');
  rect(1, 6, 14, 7, 'path_dirt');
  rect(5, 7, 6, 13, 'path_dirt');
  rect(6, 12, 12, 13, 'path_dirt');

  // Tall grass patches
  rect(17, 4, 21, 7, 'tall_grass');
  rect(7, 9, 11, 11, 'tall_grass');
  rect(15, 12, 20, 14, 'tall_grass');
  rect(3, 3, 6, 5, 'tall_grass');

  // Scenic pond
  rect(8, 2, 12, 4, 'water');

  set(23, 8, 'lamp');
  set(12, 5, 'lamp');
  set(2, 5, 'lamp');

  // East Portal Gate back to Starlight Town
  set(25, 9, 'portal_gate');
  set(25, 10, 'portal_gate');

  // West Portal Gate forward to Azure City
  set(0, 6, 'portal_gate');
  set(0, 7, 'portal_gate');

  return grid;
}

// 7. Azure City - Astral Plaza (26x22, Second Town with Grand Astral Arena & Pokémon Center)
function buildAzureCityTiles(): TileKind[][] {
  const W = 26;
  const H = 22;
  const grid: TileKind[][] = Array.from({ length: H }, () =>
    Array.from({ length: W }, () => 'plaza_stone' as TileKind)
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
    set(x, 0, 'plaza_border');
    set(x, 1, 'plaza_border');
  }
  for (let y = 0; y < H; y++) {
    set(0, y, 'tree');
    set(W - 1, y, 'tree');
  }

  // Southern canal overlook (expanded smoothly by 2 tiles for the new Pokémon Center plaza)
  rect(0, 19, W - 1, 21, 'water');
  rect(1, 18, W - 2, 18, 'plaza_border');

  // Grand mosaic boulevards leading straight to the Astral Arena & all building entrances
  rect(3, 10, 24, 11, 'plaza_mosaic');
  rect(11, 7, 13, 17, 'plaza_mosaic');

  // Welcome mosaic paths to Azure Lounge (House), Azure Spire (Shop), and Azure Pokémon Center
  rect(4, 6, 4, 9, 'plaza_mosaic');
  rect(21, 6, 21, 9, 'plaza_mosaic');
  rect(11, 17, 22, 17, 'plaza_mosaic');
  rect(17, 12, 17, 17, 'plaza_mosaic');

  // Scenic south-west pocket park
  rect(2, 13, 7, 16, 'grass');
  set(2, 16, 'tree');
  set(24, 15, 'tree');

  // Guardian Star Statues flanking the Arena entrance
  set(10, 7, 'arena_statue');
  set(14, 7, 'arena_statue');

  set(8, 9, 'lamp');
  set(16, 9, 'lamp');
  set(8, 12, 'lamp');
  set(16, 12, 'lamp');
  set(23, 9, 'lamp');
  set(23, 12, 'lamp');
  set(9, 14, 'planter');
  set(15, 14, 'planter');
  set(7, 13, 'bench');
  set(15, 15, 'bench');

  // East Portal Gate back to Breezy Meadow Trail
  set(25, 10, 'portal_gate');
  set(25, 11, 'portal_gate');

  return grid;
}

// 7B. Azure City - Residential House Interior (13x10, distinct layout from Player's House)
function buildAzureHouseInterior(): TileKind[][] {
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

  // Cozy left-side living room rug
  for (let y = 4; y <= 6; y++) {
    for (let x = 2; x <= 5; x++) {
      grid[y][x] = 'rug';
    }
  }

  // Kitchenette on top-left
  grid[2][1] = 'counter';
  grid[2][2] = 'counter';

  // Media & bookshelves along upper wall (windows at x=5, 8 remain clear)
  grid[2][4] = 'tv';
  grid[2][6] = 'bookshelf';
  grid[2][7] = 'bookshelf';

  // Study desk & bed in right-hand bedroom alcove
  grid[2][9] = 'table';
  grid[2][11] = 'bed';
  grid[3][11] = 'bed';

  // Dining table & cozy seating
  grid[5][3] = 'table';
  grid[5][2] = 'sofa';
  grid[6][5] = 'sofa';

  // Decorative houseplants
  grid[7][1] = 'indoor_plant';
  grid[7][11] = 'indoor_plant';

  // Bottom exit mat
  grid[8][6] = 'exit_mat';
  grid[9][6] = 'exit_mat';
  return grid;
}

// 7C. Azure City - Spire Boutique & Item Shop Interior (13x10, distinct layout from Starlight Shop)
function buildAzureShopInterior(): TileKind[][] {
  const W = 13;
  const H = 10;
  const grid: TileKind[][] = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (y === 0 || y === 1 || x === 0 || x === W - 1 || y === H - 1) {
        return 'wall_shop' as TileKind;
      }
      return 'floor_shop' as TileKind;
    })
  );

  // Right-side sales counter (clerk stands at (10,3), player talks from (8,3))
  for (let y = 2; y <= 5; y++) {
    grid[y][9] = 'counter';
  }
  grid[5][10] = 'counter';
  grid[5][11] = 'counter';

  // Left & center merchandise display shelves
  grid[3][2] = 'shop_shelf';
  grid[3][3] = 'shop_shelf';
  grid[4][2] = 'shop_shelf';
  grid[4][3] = 'shop_shelf';

  grid[3][5] = 'shop_shelf';
  grid[3][6] = 'shop_shelf';

  grid[6][2] = 'shop_shelf';
  grid[6][3] = 'shop_shelf';

  // Plants & waiting accents
  grid[2][1] = 'indoor_plant';
  grid[7][11] = 'indoor_plant';

  // Bottom exit mat
  grid[8][6] = 'exit_mat';
  grid[9][6] = 'exit_mat';
  return grid;
}

// 8. Azure City - Astral Arena Interior (15x14, Dramatic Battle Court)
function buildArenaInteriorTiles(): TileKind[][] {
  const W = 15;
  const H = 14;
  const grid: TileKind[][] = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => {
      if (y === 0 || y === 1 || x === 0 || x === W - 1 || y === H - 1) {
        return 'arena_wall' as TileKind;
      }
      return 'arena_floor' as TileKind;
    })
  );

  for (let y = 3; y <= 7; y++) {
    for (let x = 4; x <= 10; x++) {
      grid[y][x] = 'arena_court';
    }
  }
  for (let y = 8; y <= 11; y++) {
    for (let x = 6; x <= 8; x++) {
      grid[y][x] = 'arena_court';
    }
  }
  grid[2][6] = 'arena_court';
  grid[2][7] = 'arena_court';
  grid[2][8] = 'arena_court';

  grid[3][3] = 'arena_pillar';
  grid[3][11] = 'arena_pillar';
  grid[6][3] = 'arena_pillar';
  grid[6][11] = 'arena_pillar';
  grid[9][3] = 'arena_pillar';
  grid[9][11] = 'arena_pillar';

  grid[11][5] = 'arena_statue';
  grid[11][9] = 'arena_statue';

  grid[12][7] = 'exit_mat';
  grid[13][7] = 'exit_mat';

  return grid;
}

// 9. Crystal Cavern - Starlight Rift (22x16)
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
    tiles: buildStarlightPlazaTiles(),
    fountainPos: { x: 14, y: 10, w: 3, h: 3 },
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0.08,
      caveFloorRate: 0,
      cooldownSteps: 6,
    },
    buildings: [
      {
        id: 'starlight_shop',
        kind: 'itemshop',
        x: 3,
        y: 2,
        w: 5,
        h: 4,
        doorX: 5,
        doorY: 6,
        labelEn: 'Item Shop',
        labelKo: '아이템 상점',
      },
      {
        id: 'starlight_cafe',
        kind: 'cafe_boutique',
        x: 11,
        y: 2,
        w: 4,
        h: 4,
        doorX: 13,
        doorY: 6,
        labelEn: 'Starlight Café',
        labelKo: '별빛 카페',
      },
      {
        id: 'starlight_healstation',
        kind: 'healstation',
        x: 22,
        y: 2,
        w: 5,
        h: 4,
        doorX: 24,
        doorY: 6,
        labelEn: 'Pokémon Center',
        labelKo: '포켓몬 센터',
      },
      {
        id: 'starlight_house',
        kind: 'residential_house',
        x: 3,
        y: 14,
        w: 4,
        h: 4,
        doorX: 5,
        doorY: 18,
        labelEn: "Player's House",
        labelKo: '주인공의 집',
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
        labelKo: '산들바람 들판길',
        labelEn: 'Breezy Meadow Trail',
      },
      {
        x: 0,
        y: 12,
        targetMap: 'route1',
        targetX: 23,
        targetY: 10,
        targetDir: 'left',
        arrowDir: 'left',
        labelKo: '산들바람 들판길',
        labelEn: 'Breezy Meadow Trail',
      },
      {
        x: 33,
        y: 11,
        targetMap: 'cave',
        targetX: 2,
        targetY: 9,
        targetDir: 'right',
        arrowDir: 'right',
        labelKo: '수정 동굴',
        labelEn: 'Crystal Cavern',
      },
      {
        x: 33,
        y: 12,
        targetMap: 'cave',
        targetX: 2,
        targetY: 10,
        targetDir: 'right',
        arrowDir: 'right',
        labelKo: '수정 동굴',
        labelEn: 'Crystal Cavern',
      },
      {
        x: 5,
        y: 5,
        targetMap: 'itemshop',
        targetX: 6,
        targetY: 7,
        targetDir: 'up',
        arrowDir: 'up',
        labelKo: '아이템 상점',
        labelEn: 'Item Shop',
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
        labelKo: '별빛 카페',
        labelEn: 'Starlight Café',
        isDoor: true,
      },
      {
        x: 24,
        y: 5,
        targetMap: 'healstation',
        targetX: 6,
        targetY: 7,
        targetDir: 'up',
        arrowDir: 'up',
        labelKo: '포켓몬 센터',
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
        labelKo: '주인공의 집 1층',
        labelEn: "Player's House 1F",
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'rival_doyun',
        sprite: 'doyun',
        x: 18,
        y: 12,
        dir: 'left',
        nameEn: 'Rival Doyun',
        nameKo: '라이벌 도윤',
        isTamer: true,
        tamerTeam: [
          { speciesId: 'shadowkit', level: 5 },
          { speciesId: 'zephywing', level: 6 },
        ],
        rewardCoins: 350,
        dialogueEn: [
          'Welcome to Starlight Town Central Plaza! Your partner Pokémon looks full of energy.',
          "Let's test how strong our teams have grown right here by the fountain!",
        ],
        dialogueKo: [
          '별빛마을 중앙 광장에 잘 왔어! 네 파트너 포켓몬도 컨디션이 아주 좋아 보이는걸.',
          '분수대 앞에서 우리 포켓몬들이 얼마나 성장했는지 정식 대결로 겨뤄보자!',
        ],
      },
      {
        id: 'friend_sora',
        sprite: 'sora',
        x: 13,
        y: 13,
        dir: 'right',
        nameEn: 'Friend Sora',
        nameKo: '소꿉친구 소라',
        dialogueEn: [
          'Every building around the plaza is open! And if you travel west along Breezy Meadow Trail, you will reach Azure City and its grand Astral Arena!',
          'Train your Pokémon, stock up on Capture Cubes, and challenge the Arena Master!',
        ],
        dialogueKo: [
          '광장 주변 건물들은 모두 들어갈 수 있어! 그리고 서쪽 산들바람 들판길을 끝까지 건너면 아스트랄 아레나가 있는 청람시티가 나와!',
          '포켓몬들을 단련하고 청람시티 아레나 마스터에게 도전해 봐!',
        ],
      },
    ],
    pickups: [
      {
        id: 'sign_plaza',
        kind: 'sign',
        x: 17,
        y: 9,
        titleEn: 'Starlight Plaza Directory',
        titleKo: '별빛마을 중앙 광장 안내판',
        textEn:
          'North: Item Shop · Starlight Café · Pokémon Center | West: Breezy Meadow Trail → Azure City Arena | East: Crystal Cavern',
        textKo:
          '북쪽: 아이템 상점 · 별빛 카페 · 포켓몬 센터 / 서쪽: 산들바람 들판길 → 청람시티(아레나) / 동쪽: 수정 동굴',
      },
      {
        id: 'item_cube_park',
        kind: 'cube_item',
        x: 30,
        y: 15,
        itemId: 'capture_cube',
        amount: 5,
        textEn: 'Found 5 Capture Cubes tucked behind the park trees!',
        textKo: '공원 나무 뒤에서 캡처 큐브 5개를 발견했다!',
      },
      {
        id: 'item_cube_pier',
        kind: 'cube_item',
        x: 16,
        y: 21,
        itemId: 'super_potion',
        amount: 2,
        textEn: 'Found 2 Hi-Potions at the end of Starlight Pier!',
        textKo: '별빛 항구 부두 끝에서 고급 회복 포션 2개를 발견했다!',
      },
    ],
    zones: [
      {
        nameEn: 'Starlight Town - Harbor Pier',
        nameKo: '별빛마을 - 항구 부두',
        minX: 0,
        maxX: 33,
        minY: 19,
        maxY: 23,
      },
      {
        nameEn: 'Starlight Town - Park Sanctuary',
        nameKo: '별빛마을 - 공원 풀숲',
        minX: 22,
        maxX: 33,
        minY: 12,
        maxY: 19,
        speciesPool: [
          { speciesId: 'zephywing', minLv: 4, maxLv: 6 },
          { speciesId: 'shadowkit', minLv: 4, maxLv: 6 },
          { speciesId: 'sparklynx', minLv: 5, maxLv: 6 },
        ],
      },
      {
        nameEn: 'Starlight Town - Central Plaza',
        nameKo: '별빛마을 - 중앙 광장',
        minX: 0,
        maxX: 33,
        minY: 0,
        maxY: 23,
        speciesPool: [
          { speciesId: 'zephywing', minLv: 4, maxLv: 5 },
          { speciesId: 'shadowkit', minLv: 4, maxLv: 5 },
        ],
      },
    ],
  },

  healstation: {
    id: 'healstation',
    width: 13,
    height: 10,
    tiles: buildHealStationInterior(),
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
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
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
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'medic_hana',
        sprite: 'medic',
        x: 6,
        y: 2,
        dir: 'down',
        isHealer: true,
        nameEn: 'Center Nurse Hana',
        nameKo: '포켓몬 센터 간호사',
        dialogueEn: [
          'Hello! Welcome to the Pokémon Center.',
          'Would you like me to restore your Pokémon to full health?',
        ],
        dialogueKo: [
          '안녕하세요! 포켓몬 센터입니다.',
          '포켓몬을 회복시켜 드릴까요?',
        ],
      },
      {
        id: 'station_visitor',
        sprite: 'citizen',
        x: 9,
        y: 5,
        dir: 'down',
        nameEn: 'Young Tamer',
        nameKo: '모험가 테이머',
        dialogueEn: [
          'You can heal your entire party for free at the counter, and use the PC in the corner to deposit, withdraw, or organize Pokémon in BOX 1–8!',
        ],
        dialogueKo: [
          '카운터에서 언제든지 무료로 포켓몬을 회복할 수 있어요! 오른쪽 위 PC에서는 BOX 1~8에 보관된 포켓몬을 맡기거나 꺼내고 정리할 수도 있답니다.',
        ],
      },
    ],
    pickups: [
      {
        id: 'terminal_station',
        kind: 'terminal',
        x: 10,
        y: 2,
        titleEn: 'Pokémon Center PC',
        titleKo: '포켓몬 센터 PC',
        textEn: 'Connected to the Pokémon Storage System.',
        textKo: '포켓몬 보관 시스템에 접속했습니다.',
      },
      {
        id: 'book_station',
        kind: 'sign',
        x: 2,
        y: 2,
        titleEn: 'Pokémon Center Guide',
        titleKo: '포켓몬 센터 안내 책자',
        textEn:
          'Tip: Press [I] in the overworld or during battle to open the Pokédex summary for a Pokémon anytime.',
        textKo:
          '안내: 필드나 배틀 중에 [I] 키를 누르면 포켓몬의 속성과 포켓몬 도감 설명을 원할 때 바로 확인할 수 있습니다.',
      },
    ],
    zones: [
      {
        nameEn: 'Starlight Town - Pokémon Center',
        nameKo: '별빛마을 - 포켓몬 센터',
        minX: 0,
        maxX: 12,
        minY: 0,
        maxY: 9,
      },
    ],
  },

  itemshop: {
    id: 'itemshop',
    width: 13,
    height: 10,
    tiles: buildItemShopInterior(),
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
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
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
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'shop_clerk',
        sprite: 'clerk',
        x: 2,
        y: 4,
        dir: 'right',
        isShopkeeper: true,
        nameEn: 'Item Shop Clerk',
        nameKo: '아이템 상점 점원',
        dialogueEn: [
          'Welcome to the Starlight Item Shop! Stock up on Capture Cubes, Heal Potions, and Starlight Gelatos.',
        ],
        dialogueKo: [
          '별빛마을 아이템 상점에 어서 오세요! 캡처 큐브와 회복 포션, 별빛 젤라토를 준비해 두었습니다.',
        ],
      },
      {
        id: 'shop_customer',
        sprite: 'citizen',
        x: 8,
        y: 6,
        dir: 'right',
        nameEn: 'Starlight Citizen',
        nameKo: '별빛마을 시민',
        dialogueEn: [
          'Before exploring Crystal Cavern to the east, I always buy extra Capture Cubes and Hi-Potions here.',
        ],
        dialogueKo: [
          '동쪽 수정 동굴에 들어가기 전에는 꼭 여기서 캡처 큐브와 고급 회복 포션을 넉넉히 챙겨 가요!',
        ],
      },
    ],
    pickups: [
      {
        id: 'shelf_itemshop',
        kind: 'sign',
        x: 6,
        y: 4,
        titleEn: 'Item Shop Shelves',
        titleKo: '아이템 상점 진열대',
        textEn:
          'Neatly arranged shelves of glowing Capture Cubes, Heal Potions, Hi-Potions, and chilled Starlight Gelatos!',
        textKo:
          '진열대에 반짝이는 캡처 큐브, 회복 포션, 고급 회복 포션, 그리고 시원한 별빛 젤라토가 가지런히 놓여 있다!',
      },
    ],
    zones: [
      {
        nameEn: 'Starlight Town - Item Shop',
        nameKo: '별빛마을 - 아이템 상점',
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
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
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
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
        isDoor: true,
      },
      {
        x: 10,
        y: 2,
        targetMap: 'house_2f',
        targetX: 9,
        targetY: 2,
        targetDir: 'left',
        arrowDir: 'up',
        labelKo: '주인공의 집 2층',
        labelEn: "Player's Room 2F",
      },
    ],
    npcs: [
      {
        id: 'mom_npc',
        sprite: 'mom',
        x: 4,
        y: 4,
        dir: 'down',
        nameEn: 'Mom',
        nameKo: '엄마',
        dialogueEn: [
          'You are finally setting off on your adventure!',
          'Make lots of wonderful memories together with your Pokémon.',
          'Whenever you feel tired or need a break, come home anytime!',
        ],
        dialogueKo: [
          '드디어 모험을 떠나는구나!',
          '포켓몬과 함께 즐거운 추억을 많이 만들고 오렴.',
          '힘들거나 지치면 언제든지 집으로 돌아오렴!',
        ],
      },
    ],
    pickups: [
      {
        id: 'house_tv',
        kind: 'sign',
        x: 6,
        y: 2,
        titleEn: 'Living Room TV',
        titleKo: '거실 텔레비전',
        textEn:
          'TV Broadcast: "Clear starlit skies over Starlight Town today! A wonderful day to begin a new journey."',
        textKo:
          'TV 방송: "오늘 별빛마을은 맑고 화창합니다! 새로운 모험을 떠나기에 딱 좋은 날씨네요."',
      },
      {
        id: 'house_bookshelf',
        kind: 'sign',
        x: 7,
        y: 2,
        titleEn: 'Adventure Field Notes',
        titleKo: '모험 상성 메모',
        textEn:
          'Elemental Chart: Nature beats Water & Stone, Flame beats Nature, Water beats Flame & Stone, Electric beats Water & Wind!',
        textKo:
          '속성 상성 메모: 자연은 물·바위에 강하고, 불꽃은 자연에, 물은 불꽃·바위에, 전기는 물·바람에 효과가 뛰어나다!',
      },
    ],
    zones: [
      {
        nameEn: "Player's House 1F",
        nameKo: '주인공의 집 1층',
        minX: 0,
        maxX: 12,
        minY: 0,
        maxY: 9,
      },
    ],
  },

  house_2f: {
    id: 'house_2f',
    width: 13,
    height: 10,
    tiles: buildHouse2FInterior(),
    buildings: [],
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0,
      caveFloorRate: 0,
      cooldownSteps: 0,
    },
    portals: [
      {
        x: 10,
        y: 2,
        targetMap: 'house',
        targetX: 9,
        targetY: 2,
        targetDir: 'left',
        arrowDir: 'down',
        labelKo: '주인공의 집 1층',
        labelEn: "Player's House 1F",
      },
    ],
    npcs: [],
    pickups: [
      {
        id: 'house2f_pc',
        kind: 'terminal',
        x: 4,
        y: 2,
        titleEn: 'My Computer',
        titleKo: '내 컴퓨터',
        textEn: 'Logged into your personal Explorer PC!',
        textKo: '내 방 컴퓨터에 접속했습니다!',
      },
      {
        id: 'house2f_bookshelf',
        kind: 'sign',
        x: 6,
        y: 2,
        titleEn: 'Bedroom Bookshelf',
        titleKo: '방 책장',
        textEn:
          'Packed with guides about Starlight Town, Breezy Meadow Trail, and the Azure City Arena!',
        textKo:
          '별빛마을과 산들바람 들판길, 그리고 청람시티 아레나에 대한 모험 안내서가 빼곡히 꽂혀 있다.',
      },
      {
        id: 'house2f_tv',
        kind: 'sign',
        x: 8,
        y: 2,
        titleEn: 'Bedroom TV',
        titleKo: '텔레비전',
        textEn:
          'A special program about young trainers starting their adventure with their partner is playing!',
        textKo:
          '파트너 포켓몬과 함께 첫 모험을 떠나는 트레이너들의 특집 방송이 나오고 있다!',
      },
    ],
    zones: [
      {
        nameEn: "Player's House 2F",
        nameKo: '주인공의 집 2층',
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
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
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
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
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
        nameEn: 'Barista Minsu',
        nameKo: '바리스타 민수',
        givesGiftItem: { itemId: 'star_gelato', amount: 1 },
        dialogueEn: [
          'Welcome to Starlight Café! Please enjoy a freshly chilled Starlight Gelato on the house!',
        ],
        dialogueKo: [
          '별빛 카페에 어서 오세요! 방금 만든 별빛마을 명물 별빛 젤라토를 서비스로 드릴게요!',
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
          'Nothing beats relaxing in Starlight Café with a Starlight Gelato after an intense Pokémon battle.',
        ],
        dialogueKo: [
          '치열한 포켓몬 배틀을 마치고 별빛 카페에서 별빛 젤라토를 먹으며 쉬는 게 최고랍니다.',
        ],
      },
    ],
    pickups: [
      {
        id: 'cafe_menu',
        kind: 'sign',
        x: 2,
        y: 2,
        titleEn: 'Starlight Café Menu',
        titleKo: '별빛 카페 메뉴판',
        textEn:
          "Today's Special: Starlight Gelato (Restores 60 HP) · Meadow Herb Tea · Starlight Roast",
        textKo:
          '오늘의 추천 메뉴: 별빛 젤라토 (체력 60 회복) · 들판 허브티 · 별빛 로스트 커피',
      },
    ],
    zones: [
      {
        nameEn: 'Starlight Town - Starlight Café',
        nameKo: '별빛마을 - 별빛 카페',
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
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
      },
      {
        x: 25,
        y: 10,
        targetMap: 'plaza',
        targetX: 2,
        targetY: 12,
        targetDir: 'right',
        arrowDir: 'right',
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
      },
      {
        x: 0,
        y: 6,
        targetMap: 'azure',
        targetX: 24,
        targetY: 10,
        targetDir: 'left',
        arrowDir: 'left',
        labelKo: '청람시티 - 아스트랄 광장',
        labelEn: 'Azure City - Astral Plaza',
      },
      {
        x: 0,
        y: 7,
        targetMap: 'azure',
        targetX: 24,
        targetY: 11,
        targetDir: 'left',
        arrowDir: 'left',
        labelKo: '청람시티 - 아스트랄 광장',
        labelEn: 'Azure City - Astral Plaza',
      },
    ],
    npcs: [
      {
        id: 'tamer_yuna',
        sprite: 'yuna',
        x: 11,
        y: 6,
        dir: 'down',
        nameEn: 'Ace Tamer Yuna',
        nameKo: '에이스 테이머 유나',
        isTamer: true,
        tamerTeam: [
          { speciesId: 'sparklynx', level: 6 },
          { speciesId: 'droplette', level: 7 },
        ],
        rewardCoins: 420,
        dialogueEn: [
          'Heading west to Azure City Arena? Let me test your Pokémon here on Breezy Meadow Trail first!',
        ],
        dialogueKo: [
          '서쪽 청람시티 아스트랄 아레나에 도전하러 가는 길이야? 그 전에 산들바람 들판길에서 나와 실력을 겨뤄보자!',
        ],
      },
    ],
    pickups: [
      {
        id: 'sign_route1',
        kind: 'sign',
        x: 21,
        y: 8,
        titleEn: 'Meadow Trail Signpost',
        titleKo: '산들바람 들판길 이정표',
        textEn: 'BREEZY MEADOW TRAIL · West: Azure City (Astral Arena) · East: Starlight Town Plaza',
        textKo: '산들바람 들판길 · 서쪽: 청람시티 (아스트랄 아레나) / 동쪽: 별빛마을 중앙 광장',
      },
      {
        id: 'sign_route1_west',
        kind: 'sign',
        x: 3,
        y: 8,
        titleEn: 'Azure City Ahead',
        titleKo: '청람시티 방면 안내',
        textEn: 'WEST EXIT: Azure City — Home of the Grand Astral Arena & Master Seojin!',
        textKo: '서쪽 출구 바로 앞: 청람시티 — 서진 마스터의 아스트랄 아레나가 있는 도시!',
      },
      {
        id: 'item_cube_r1',
        kind: 'cube_item',
        x: 4,
        y: 13,
        itemId: 'potion',
        amount: 3,
        textEn: 'Found 3 Heal Potions beside the meadow trail!',
        textKo: '들판길 풀밭 끝에서 회복 포션 3개를 발견했다!',
      },
    ],
    zones: [
      {
        nameEn: 'Breezy Meadow Trail - Green Fields',
        nameKo: '산들바람 들판길 - 푸른 초원',
        minX: 0,
        maxX: 25,
        minY: 0,
        maxY: 17,
        speciesPool: [
          { speciesId: 'zephywing', minLv: 4, maxLv: 6 },
          { speciesId: 'sparklynx', minLv: 5, maxLv: 7 },
          { speciesId: 'leafkit', minLv: 5, maxLv: 6 },
          { speciesId: 'emberpup', minLv: 5, maxLv: 6 },
          { speciesId: 'droplette', minLv: 5, maxLv: 6 },
        ],
      },
    ],
  },

  azure: {
    id: 'azure',
    width: 26,
    height: 22,
    tiles: buildAzureCityTiles(),
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0,
      caveFloorRate: 0,
      cooldownSteps: 0,
    },
    buildings: [
      {
        id: 'azure_lounge',
        kind: 'residential_house',
        x: 2,
        y: 2,
        w: 4,
        h: 4,
        doorX: 4,
        doorY: 6,
        labelEn: 'Azure Residence',
        labelKo: '청람 관전 주택',
      },
      {
        id: 'azure_arena',
        kind: 'astral_arena',
        x: 9,
        y: 2,
        w: 7,
        h: 5,
        doorX: 12,
        doorY: 7,
        labelEn: 'Azure Astral Arena',
        labelKo: '청람 아스트랄 아레나',
      },
      {
        id: 'azure_tower',
        kind: 'city_tower',
        x: 19,
        y: 2,
        w: 4,
        h: 4,
        doorX: 21,
        doorY: 6,
        labelEn: 'Azure Spire Shop',
        labelKo: '청람 전망타워 상점',
      },
      {
        id: 'azure_center_bldg',
        kind: 'healstation',
        x: 18,
        y: 13,
        w: 5,
        h: 4,
        doorX: 20,
        doorY: 17,
        labelEn: 'Pokémon Center',
        labelKo: '포켓몬 센터',
      },
    ],
    portals: [
      {
        x: 25,
        y: 10,
        targetMap: 'route1',
        targetX: 2,
        targetY: 6,
        targetDir: 'right',
        arrowDir: 'right',
        labelKo: '산들바람 들판길',
        labelEn: 'Breezy Meadow Trail',
      },
      {
        x: 25,
        y: 11,
        targetMap: 'route1',
        targetX: 2,
        targetY: 7,
        targetDir: 'right',
        arrowDir: 'right',
        labelKo: '산들바람 들판길',
        labelEn: 'Breezy Meadow Trail',
      },
      {
        x: 4,
        y: 5,
        targetMap: 'azure_house',
        targetX: 6,
        targetY: 7,
        targetDir: 'up',
        arrowDir: 'up',
        labelKo: '청람 관전 주택',
        labelEn: 'Azure Residence',
        isDoor: true,
      },
      {
        x: 12,
        y: 6,
        targetMap: 'arena',
        targetX: 7,
        targetY: 11,
        targetDir: 'up',
        arrowDir: 'up',
        labelKo: '청람 아스트랄 아레나',
        labelEn: 'Azure Astral Arena',
        isDoor: true,
      },
      {
        x: 21,
        y: 5,
        targetMap: 'azure_shop',
        targetX: 6,
        targetY: 7,
        targetDir: 'up',
        arrowDir: 'up',
        labelKo: '청람 전망타워 상점',
        labelEn: 'Azure Spire Shop',
        isDoor: true,
      },
      {
        x: 20,
        y: 16,
        targetMap: 'azure_center',
        targetX: 6,
        targetY: 7,
        targetDir: 'up',
        arrowDir: 'up',
        labelKo: '청람시티 포켓몬 센터',
        labelEn: 'Azure City Pokémon Center',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'azure_fan',
        sprite: 'citizen',
        x: 16,
        y: 10,
        dir: 'left',
        nameEn: 'Azure Citizen',
        nameKo: '청람시티 시민',
        dialogueEn: [
          'That grand sapphire-and-gold stadium straight ahead is the Azure Astral Arena! Master Seojin awaits challengers inside.',
          'You can heal your party and use the PC at the new Pokémon Center just south-east of the plaza!',
        ],
        dialogueKo: [
          '바로 북쪽에 보이는 웅장한 건물이 청람 아스트랄 아레나예요! 안에서 서진 마스터님이 도전자를 기다리고 있답니다.',
          '광장 남동쪽에 새로 문을 연 포켓몬 센터에서 무료 회복과 PC 보관함을 이용할 수 있어요!',
        ],
      },
      {
        id: 'azure_elder',
        sprite: 'elder',
        x: 6,
        y: 12,
        dir: 'right',
        nameEn: 'Arena Veteran',
        nameKo: '아레나 원로',
        dialogueEn: [
          'You traveled all the way from Starlight Town across Breezy Meadow Trail! Earn the Azure Crest inside to enter the Hall of Legends!',
        ],
        dialogueKo: [
          '별빛마을에서 산들바람 들판길을 지나 청람시티까지 잘 왔구나! 아레나 마스터를 이기고 청람 배지를 손에 넣으면 명예의 전당에 오르게 될 게다!',
        ],
      },
    ],
    pickups: [
      {
        id: 'sign_azure_arena',
        kind: 'sign',
        x: 15,
        y: 7,
        titleEn: 'Azure Astral Arena',
        titleKo: '청람 아스트랄 아레나 안내판',
        textEn: 'AZURE CITY ASTRAL ARENA · Master: Seojin · Prize: The Shining Azure Crest!',
        textKo: '청람시티 아스트랄 아레나 · 마스터: 서진 · 승리 증표: 빛나는 청람 배지!',
      },
      {
        id: 'sign_azure_east',
        kind: 'sign',
        x: 22,
        y: 9,
        titleEn: 'Azure City Welcome',
        titleKo: '청람시티 환영 안내판',
        textEn: 'Welcome to Azure City! North: Arena & Spire Shop · South-East: Pokémon Center · East: Breezy Meadow Trail',
        textKo: '푸른 빛의 도시 청람시티에 오신 것을 환영합니다! 북쪽: 아레나·전망타워 상점 / 남동쪽: 포켓몬 센터 / 동쪽: 들판길',
      },
      {
        id: 'item_cube_azure',
        kind: 'cube_item',
        x: 4,
        y: 14,
        itemId: 'super_potion',
        amount: 2,
        textEn: 'Found 2 Hi-Potions in Azure Park!',
        textKo: '청람시티 공원에서 고급 회복 포션 2개를 발견했다!',
      },
    ],
    zones: [
      {
        nameEn: 'Azure City - Astral Plaza',
        nameKo: '청람시티 - 아스트랄 광장',
        minX: 0,
        maxX: 25,
        minY: 0,
        maxY: 21,
      },
    ],
  },

  azure_house: {
    id: 'azure_house',
    width: 13,
    height: 10,
    tiles: buildAzureHouseInterior(),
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
        targetMap: 'azure',
        targetX: 4,
        targetY: 6,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '청람시티 - 아스트랄 광장',
        labelEn: 'Azure City - Astral Plaza',
        isDoor: true,
      },
      {
        x: 6,
        y: 9,
        targetMap: 'azure',
        targetX: 4,
        targetY: 6,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '청람시티 - 아스트랄 광장',
        labelEn: 'Azure City - Astral Plaza',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'azure_house_host',
        sprite: 'mom',
        x: 4,
        y: 4,
        dir: 'down',
        nameEn: 'Azure Resident Mina',
        nameKo: '청람시티 주민 미나',
        dialogueEn: [
          'Welcome to Azure City!',
          'Astral Plaza is where many Pokémon trainers gather from all across the region.',
          'Before challenging the Gym, it is a great idea to rest and heal at the Pokémon Center!',
          'If you have caught lots of Pokémon, be sure to use the PC inside the Pokémon Center!',
        ],
        dialogueKo: [
          '청람시티에 온 것을 환영해!',
          '아스트랄 광장은 많은 포켓몬 트레이너가 모이는 장소란다.',
          '체육관에 도전하기 전에 포켓몬 센터에서 회복하는 게 좋을 거야!',
          '포켓몬을 많이 잡았다면 포켓몬 센터의 PC를 이용해 봐!',
        ],
      },
      {
        id: 'azure_house_collector',
        sprite: 'elder',
        x: 9,
        y: 5,
        dir: 'left',
        nameEn: 'Veteran Collector',
        nameKo: '포켓몬 연구 애호가',
        givesGiftItem: { itemId: 'capture_cube', amount: 3 },
        dialogueEn: [
          'Lowering a wild Pokémon’s HP first makes catching it much easier—and if your party has 6, it automatically goes straight to PC BOX 1!',
          'Take these 3 Capture Cubes as a welcome gift for visiting Azure City!',
        ],
        dialogueKo: [
          '야생 포켓몬은 체력을 적당히 줄인 뒤 포획하면 성공률이 훨씬 높아진단다! 파티가 6마리로 가득 차도 자동으로 PC BOX에 전송되니 안심해.',
          '청람시티에 온 기념으로 캡처 큐브 3개를 선물할게. 도감 완성에 잘 써 보렴!',
        ],
      },
    ],
    pickups: [
      {
        id: 'azure_house_tv',
        kind: 'sign',
        x: 4,
        y: 2,
        titleEn: 'Azure Channel TV',
        titleKo: '청람 방송 TV',
        textEn:
          'TV Feature: "Arena Master Seojin favors fast Electric, Wind, and Psychic partners—prepare balanced types!"',
        textKo:
          'TV 특집: "아레나 마스터 서진은 빠른 전기·바람·에스퍼 타입을 즐겨 쓰니 상성에 맞춰 파티를 구성해 보세요!"',
      },
      {
        id: 'azure_house_book',
        kind: 'sign',
        x: 7,
        y: 2,
        titleEn: 'Azure Strategy Book',
        titleKo: '청람시티 공략 노트',
        textEn:
          'Tip: Rock-type moves hit Flying-types hard, and Dark-type moves are super effective against Psychic-types!',
        textKo:
          '공략 메모: 바위 기술은 바람 타입에게 큰 피해를 주고, 어둠 기술은 에스퍼 타입에게 효과가 굉장하다!',
      },
    ],
    zones: [
      {
        nameEn: 'Azure City - Residence',
        nameKo: '청람시티 - 청람 관전 주택',
        minX: 0,
        maxX: 12,
        minY: 0,
        maxY: 9,
      },
    ],
  },

  azure_shop: {
    id: 'azure_shop',
    width: 13,
    height: 10,
    tiles: buildAzureShopInterior(),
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
        targetMap: 'azure',
        targetX: 21,
        targetY: 6,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '청람시티 - 아스트랄 광장',
        labelEn: 'Azure City - Astral Plaza',
        isDoor: true,
      },
      {
        x: 6,
        y: 9,
        targetMap: 'azure',
        targetX: 21,
        targetY: 6,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '청람시티 - 아스트랄 광장',
        labelEn: 'Azure City - Astral Plaza',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'azure_clerk',
        sprite: 'clerk',
        x: 10,
        y: 3,
        dir: 'left',
        isShopkeeper: true,
        nameEn: 'Azure Shop Clerk',
        nameKo: '청람 상점 점원',
        dialogueEn: [
          'Welcome to the Azure Spire Item Shop! Stock up on Capture Cubes and recovery items before your Gym match!',
        ],
        dialogueKo: [
          '청람 전망타워 상점에 어서 오세요! 체육관 도전에 필요한 캡처 큐브와 회복약을 준비해 드릴게요!',
        ],
      },
      {
        id: 'azure_shop_guide',
        sprite: 'sora',
        x: 5,
        y: 5,
        dir: 'down',
        nameEn: 'Spire Trainer Sora',
        nameKo: '전망타워 트레이너 소라',
        givesGiftItem: { itemId: 'super_potion', amount: 1 },
        dialogueEn: [
          'Preparing healing items here before entering the Astral Arena makes a huge difference against Master Seojin!',
          'Here—take this spare Hi-Potion from me. Good luck on your challenge!',
        ],
        dialogueKo: [
          '서진 관장님과의 승부는 장기전이 될 수 있어서 회복약을 넉넉히 챙겨 두는 게 정말 중요해요!',
          '응원의 의미로 제가 아껴 둔 고급 회복 포션 1개를 드릴게요. 꼭 승리하세요!',
        ],
      },
    ],
    pickups: [
      {
        id: 'azure_shop_shelf',
        kind: 'sign',
        x: 5,
        y: 3,
        titleEn: 'Azure Spire Display',
        titleKo: '청람 상점 진열대',
        textEn:
          'Best-sellers for Arena Challengers: Capture Cubes, Heal Potions, Hi-Potions, and Starlight Gelatos!',
        textKo:
          '아레나 도전자 추천 상품: 캡처 큐브, 회복 포션, 고급 회복 포션, 별빛 젤라토가 깔끔히 진열되어 있다!',
      },
    ],
    zones: [
      {
        nameEn: 'Azure City - Spire Shop',
        nameKo: '청람시티 - 전망타워 상점',
        minX: 0,
        maxX: 12,
        minY: 0,
        maxY: 9,
      },
    ],
  },

  azure_center: {
    id: 'azure_center',
    width: 13,
    height: 10,
    tiles: buildHealStationInterior(),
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
        targetMap: 'azure',
        targetX: 20,
        targetY: 17,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '청람시티 - 아스트랄 광장',
        labelEn: 'Azure City - Astral Plaza',
        isDoor: true,
      },
      {
        x: 6,
        y: 9,
        targetMap: 'azure',
        targetX: 20,
        targetY: 17,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '청람시티 - 아스트랄 광장',
        labelEn: 'Azure City - Astral Plaza',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'azure_center_nurse',
        sprite: 'medic',
        x: 6,
        y: 2,
        dir: 'down',
        isHealer: true,
        nameEn: 'Azure Center Nurse',
        nameKo: '청람시티 포켓몬 센터 간호사',
        dialogueEn: [
          'Hello! Welcome to the Azure City Pokémon Center.',
          'Would you like me to restore your Pokémon to full health?',
        ],
        dialogueKo: [
          '안녕하세요! 청람시티 포켓몬 센터입니다.',
          '포켓몬을 회복시켜 드릴까요?',
        ],
      },
      {
        id: 'azure_center_trainer',
        sprite: 'yuna',
        x: 4,
        y: 5,
        dir: 'right',
        nameEn: 'Resting Trainer',
        nameKo: '휴식 중인 트레이너',
        dialogueEn: [
          'Resting here after battles feels great! Plus, the PC in the corner shares the exact same BOX 1–8 storage as Starlight Town!',
        ],
        dialogueKo: [
          '배틀 후에 여기서 무료로 회복하니까 정말 든든해! 오른쪽 위 PC는 별빛마을 센터와 BOX 1~8 보관함이 그대로 연동된대.',
        ],
      },
    ],
    pickups: [
      {
        id: 'terminal_azure_center',
        kind: 'terminal',
        x: 10,
        y: 2,
        titleEn: 'Azure Center PC',
        titleKo: '청람시티 포켓몬 센터 PC',
        textEn: 'Connected to the Pokémon Storage System.',
        textKo: '포켓몬 보관 시스템에 접속했습니다.',
      },
      {
        id: 'book_azure_center',
        kind: 'sign',
        x: 2,
        y: 2,
        titleEn: 'Pokémon Center Notice',
        titleKo: '포켓몬 센터 안내 책자',
        textEn:
          'Visiting the Azure City Pokémon Center registers it as your emergency return center whenever all party Pokémon faint.',
        textKo:
          '청람시티 포켓몬 센터를 이용하면 전투에서 모든 포켓몬이 기절했을 때 자동으로 이곳으로 돌아와 회복할 수 있습니다.',
      },
    ],
    zones: [
      {
        nameEn: 'Azure City - Pokémon Center',
        nameKo: '청람시티 - 포켓몬 센터',
        minX: 0,
        maxX: 12,
        minY: 0,
        maxY: 9,
      },
    ],
  },

  arena: {
    id: 'arena',
    width: 15,
    height: 14,
    tiles: buildArenaInteriorTiles(),
    buildings: [],
    encounterConfig: {
      safeTileRate: 0,
      tallGrassRate: 0,
      caveFloorRate: 0,
      cooldownSteps: 0,
    },
    portals: [
      {
        x: 7,
        y: 12,
        targetMap: 'azure',
        targetX: 12,
        targetY: 7,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '청람시티 - 아스트랄 광장',
        labelEn: 'Azure City - Astral Plaza',
        isDoor: true,
      },
      {
        x: 7,
        y: 13,
        targetMap: 'azure',
        targetX: 12,
        targetY: 7,
        targetDir: 'down',
        arrowDir: 'down',
        labelKo: '청람시티 - 아스트랄 광장',
        labelEn: 'Azure City - Astral Plaza',
        isDoor: true,
      },
    ],
    npcs: [
      {
        id: 'arena_master_seojin',
        sprite: 'arena_master',
        x: 7,
        y: 2,
        dir: 'down',
        nameEn: 'Arena Master Seojin',
        nameKo: '아레나 마스터 서진',
        isTamer: true,
        isArenaMaster: true,
        crestNameKo: '청람 배지',
        crestNameEn: 'Azure Crest',
        tamerTeam: [
          { speciesId: 'luminoth', level: 8 },
          { speciesId: 'pebblin', level: 8 },
          { speciesId: 'sparklynx', level: 10 },
        ],
        rewardCoins: 1500,
        dialogueEn: [
          'Welcome to the Azure Astral Arena! I am Seojin, Master of the Starlight Stage.',
          'Show me the bond you and your Pokémon have forged on your journey—no holding back and no retreating!',
        ],
        dialogueKo: [
          '청람 아스트랄 아레나에 잘 왔어! 나는 눈부신 별빛 무대를 지키는 아레나 마스터 서진이야.',
          '별빛마을에서 여기까지 함께 달려온 너와 파트너 포켓몬의 유대를 보여줘! 정식 아레나 승부, 지금 시작할게!',
        ],
      },
      {
        id: 'arena_guide',
        sprite: 'citizen',
        x: 9,
        y: 10,
        dir: 'left',
        nameEn: 'Arena Guide',
        nameKo: '아레나 가이드',
        givesGiftItem: { itemId: 'super_potion', amount: 1 },
        dialogueEn: [
          'Welcome, challenger! Master Seojin commands a fierce 3-Pokémon team led by his Lv.10 Sparklynx.',
          'Take this Hi-Potion on the house and give it everything you have!',
        ],
        dialogueKo: [
          '환영합니다, 도전자님! 북쪽 무대의 서진 마스터는 별빛나방, 돌멩구, 그리고 에이스 찌릿냥(Lv.10)까지 3마리로 승부합니다!',
          '도전을 응원하는 뜻으로 고급 회복 포션 1개를 드릴게요. 준비가 되면 북쪽 무대로 올라가 보세요!',
        ],
      },
    ],
    pickups: [
      {
        id: 'arena_statue_plaque',
        kind: 'sign',
        x: 5,
        y: 11,
        titleEn: 'Azure Arena Statue',
        titleKo: '청람 아스트랄 아레나 석상',
        textEn: 'AZURE ASTRAL ARENA · Master: Seojin · Honored Tamers: Doyun, Yuna',
        textKo: '청람시티 아스트랄 아레나 · 마스터: 서진 · 배지 획득 테이머: 도윤, 유나',
      },
    ],
    zones: [
      {
        nameEn: 'Azure City - Astral Arena',
        nameKo: '청람시티 - 아스트랄 아레나',
        minX: 0,
        maxX: 14,
        minY: 0,
        maxY: 13,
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
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
      },
      {
        x: 0,
        y: 10,
        targetMap: 'plaza',
        targetX: 31,
        targetY: 12,
        targetDir: 'left',
        arrowDir: 'left',
        labelKo: '별빛마을 - 중앙 광장',
        labelEn: 'Starlight Town - Central Plaza',
      },
    ],
    npcs: [],
    pickups: [
      {
        id: 'sign_cave',
        kind: 'sign',
        x: 3,
        y: 8,
        titleEn: 'Crystal Cavern Notice',
        titleKo: '수정 동굴 안내판',
        textEn: 'CRYSTAL CAVERN · Watch out for wild Pebblin and Luminoth!',
        textKo: '수정 동굴 안내 · 동굴 안에서는 야생 돌멩구와 별빛나방이 서식하고 있습니다!',
      },
      {
        id: 'item_cube_cave',
        kind: 'cube_item',
        x: 18,
        y: 4,
        itemId: 'capture_cube',
        amount: 5,
        textEn: 'Found 5 Capture Cubes glowing near the cavern crystal!',
        textKo: '빛나는 수정 옆에서 캡처 큐브 5개를 발견했다!',
      },
      {
        id: 'item_cube_cave2',
        kind: 'cube_item',
        x: 18,
        y: 12,
        itemId: 'star_gelato',
        amount: 2,
        textEn: 'Found 2 Starlight Gelatos inside an explorer pack!',
        textKo: '탐험가 배낭에서 별빛 젤라토 2개를 발견했다!',
      },
    ],
    zones: [
      {
        nameEn: 'Crystal Cavern - Starlight Rift',
        nameKo: '수정 동굴 - 성광의 틈',
        minX: 0,
        maxX: 21,
        minY: 0,
        maxY: 15,
        speciesPool: [
          { speciesId: 'pebblin', minLv: 5, maxLv: 7 },
          { speciesId: 'luminoth', minLv: 5, maxLv: 7 },
          { speciesId: 'shadowkit', minLv: 5, maxLv: 6 },
        ],
      },
    ],
  },
};

export function createInitialRoamingWilds(): RoamingWild[] {
  return [
    // Starlight Park
    {
      uid: 'rw_zephy1',
      mapId: 'plaza',
      speciesId: 'zephywing',
      level: 4,
      x: 26,
      y: 15,
      homeX: 26,
      homeY: 15,
      dir: 'left',
      moveTimer: 1.0,
    },
    {
      uid: 'rw_shadow1',
      mapId: 'plaza',
      speciesId: 'shadowkit',
      level: 5,
      x: 28,
      y: 16,
      homeX: 28,
      homeY: 16,
      dir: 'right',
      moveTimer: 1.3,
    },
    {
      uid: 'rw_spark1',
      mapId: 'plaza',
      speciesId: 'sparklynx',
      level: 5,
      x: 26,
      y: 17,
      homeX: 26,
      homeY: 17,
      dir: 'down',
      moveTimer: 1.1,
    },
    // Breezy Meadow Trail
    {
      uid: 'rw_r1_1',
      mapId: 'route1',
      speciesId: 'zephywing',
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
      speciesId: 'sparklynx',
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
      speciesId: 'emberpup',
      level: 5,
      x: 17,
      y: 13,
      homeX: 17,
      homeY: 13,
      dir: 'up',
      moveTimer: 1.2,
    },
    // Crystal Cavern
    {
      uid: 'rw_cave_1',
      mapId: 'cave',
      speciesId: 'pebblin',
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
      speciesId: 'luminoth',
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
      speciesId: 'pebblin',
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
    tile === 'wall_station' ||
    tile === 'wall_shop' ||
    tile === 'wall_house' ||
    tile === 'counter' ||
    tile === 'heal_pad' ||
    tile === 'terminal' ||
    tile === 'shop_shelf' ||
    tile === 'bookshelf' ||
    tile === 'bed' ||
    tile === 'table' ||
    tile === 'tv' ||
    tile === 'sofa' ||
    tile === 'indoor_plant' ||
    tile === 'arena_wall' ||
    tile === 'arena_pillar' ||
    tile === 'arena_statue' ||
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
  return lang === 'ko' ? '별빛마을 - 중앙 광장' : 'Starlight Town - Central Plaza';
}

export function getTileEncounterRate(map: GameMap, tile: TileKind | undefined): number {
  if (!tile) return 0;
  if (tile === 'tall_grass') return map.encounterConfig.tallGrassRate;
  if (tile === 'cave_floor') return map.encounterConfig.caveFloorRate;
  return map.encounterConfig.safeTileRate;
}
