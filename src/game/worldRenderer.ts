import { getGen5Sprites } from './gen5Sprites';
import { SPECIES, TYPE_COLORS } from './pokedex';
import { Direction, Language, PickupEntity, RoamingWild, TileKind } from './types';
import { GameMap, INDOOR_MAP_IDS } from './worldData';

export const TILE_SIZE = 32;

const INDOOR_FIXTURE_TILES = new Set<TileKind>([
  'counter',
  'heal_pad',
  'terminal',
  'shop_shelf',
  'bookshelf',
  'bed',
  'table',
  'tv',
  'sofa',
  'indoor_plant',
  'arena_pillar',
  'arena_statue',
]);

export interface RenderState {
  map: GameMap;
  lang: Language;
  playerX: number;
  playerY: number;
  playerDir: Direction;
  playerMoving: boolean;
  partnerSpeciesId: string;
  partnerX: number;
  partnerY: number;
  partnerDir: Direction;
  roamingWilds: RoamingWild[];
  collectedPickups: Set<string>;
  defeatedTamers: Set<string>;
  timeSec: number;
  healFlashAlpha: number;
}

function drawIndoorFloorBase(
  ctx: CanvasRenderingContext2D,
  map: GameMap,
  tx: number,
  ty: number,
  sx: number,
  sy: number
) {
  const S = TILE_SIZE;
  if (map.id === 'healstation' || map.id === 'azure_center') {
    ctx.fillStyle = (tx + ty) % 2 === 0 ? '#E6F5F2' : '#D2EBE6';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = 'rgba(13, 148, 136, 0.16)';
    ctx.fillRect(sx, sy + S - 1, S, 1);
    if (ty === 4 && tx >= 4 && tx <= 8) {
      ctx.fillStyle = 'rgba(45, 212, 191, 0.2)';
      ctx.fillRect(sx, sy, S, 4);
    }
  } else if (map.id === 'itemshop' || map.id === 'azure_shop') {
    ctx.fillStyle = (tx + ty) % 2 === 0 ? '#EEF2FF' : '#E0E7FF';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = 'rgba(99, 102, 241, 0.14)';
    ctx.fillRect(sx, sy + S - 1, S, 1);
    ctx.fillRect(sx + S - 1, sy, 1, S);
  } else if (map.id === 'arena') {
    ctx.fillStyle = (tx + ty) % 2 === 0 ? '#182030' : '#131A28';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.10)';
    ctx.fillRect(sx, sy + S - 1, S, 1);
    ctx.fillRect(sx + S - 1, sy, 1, S);
  } else {
    const warm = map.id === 'cafe';
    ctx.fillStyle = warm ? '#B98456' : '#C99768';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = warm ? '#A87448' : '#BC895B';
    ctx.fillRect(sx, sy + 8, S, 7);
    ctx.fillRect(sx, sy + 24, S, 7);
    ctx.fillStyle = warm ? '#7D5332' : '#8F643E';
    ctx.fillRect(sx, sy + 7, S, 1);
    ctx.fillRect(sx, sy + 15, S, 1);
    ctx.fillRect(sx, sy + 23, S, 1);
    ctx.fillRect(sx, sy + 31, S, 1);
    const seamX = (tx + ty) % 2 === 0 ? 10 : 22;
    ctx.fillRect(sx + seamX, sy, 1, 8);
    ctx.fillRect(sx + (seamX + 12) % S, sy + 16, 1, 8);
  }
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileKind,
  tx: number,
  ty: number,
  sx: number,
  sy: number,
  map: GameMap,
  timeSec: number
) {
  const S = TILE_SIZE;

  if (INDOOR_MAP_IDS.has(map.id)) {
    if (tile === 'wall_station') {
      ctx.fillStyle = '#134E4A';
      ctx.fillRect(sx, sy, S, S);
      ctx.fillStyle = '#115E59';
      ctx.fillRect(sx, sy, S, 5);
      if (ty === 1) {
        ctx.fillStyle = '#2DD4BF';
        ctx.fillRect(sx, sy + 14, S, 4);
        ctx.fillStyle = '#CCFBF1';
        ctx.fillRect(sx, sy + 18, S, 10);
      }
      ctx.fillStyle = '#042F2E';
      ctx.fillRect(sx, sy + S - 4, S, 4);
      return;
    }

    if (tile === 'wall_shop') {
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(sx, sy, S, S);
      ctx.fillStyle = '#4338CA';
      ctx.fillRect(sx, sy, S, 5);
      if (ty === 1) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(sx, sy + 14, S, 4);
        ctx.fillStyle = '#E0E7FF';
        ctx.fillRect(sx, sy + 18, S, 10);
      }
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(sx, sy + S - 4, S, 4);
      return;
    }

    if (tile === 'wall_house') {
      const isCafe = map.id === 'cafe';
      ctx.fillStyle = isCafe ? '#4A3122' : '#6B4C35';
      ctx.fillRect(sx, sy, S, S);
      ctx.fillStyle = isCafe ? '#6B4631' : '#8C6648';
      ctx.fillRect(sx, sy, S, 4);
      if (ty === 1) {
        ctx.fillStyle = isCafe ? '#EAD8BE' : '#F3E6D3';
        ctx.fillRect(sx, sy + 4, S, 16);
        ctx.fillStyle = isCafe ? '#784D30' : '#966844';
        ctx.fillRect(sx, sy + 20, S, 8);
        if ((tx === 5 || tx === 8) && !isCafe) {
          ctx.fillStyle = '#523622';
          ctx.fillRect(sx + 6, sy + 5, 20, 14);
          ctx.fillStyle = '#BAE6FD';
          ctx.fillRect(sx + 8, sy + 7, 16, 10);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(sx + 10, sy + 9, 4, 4);
        }
      }
      ctx.fillStyle = '#2A1B12';
      ctx.fillRect(sx, sy + S - 4, S, 4);
      return;
    }

    if (tile === 'arena_wall') {
      ctx.fillStyle = '#0D131F';
      ctx.fillRect(sx, sy, S, S);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(sx, sy, S, 6);
      if (ty === 1) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(sx, sy + 11, S, 3);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(sx, sy + 18, S, 3);
        if (tx % 2 === 1) {
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(sx + 13, sy + 4, 6, 6);
        }
      }
      ctx.fillStyle = '#06090F';
      ctx.fillRect(sx, sy + S - 4, S, 4);
      return;
    }

    drawIndoorFloorBase(ctx, map, tx, ty, sx, sy);

    if (tile === 'arena_court') {
      const glow = 0.25 + 0.12 * Math.sin(timeSec * 3.5);
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#243147' : '#1E293B';
      ctx.fillRect(sx, sy, S, S);
      if (ty === 2 && tx >= 6 && tx <= 8) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
        ctx.fillRect(sx, sy, S, S);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(sx, sy + S - 2, S, 2);
      }
      if (ty === 3 && tx >= 4 && tx <= 10) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(sx, sy, S, 2);
      }
      if (ty === 7 && (tx === 4 || tx === 5 || tx === 9 || tx === 10)) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(sx, sy + S - 2, S, 2);
      }
      if (tx === 4 && ty >= 3 && ty <= 7) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(sx, sy, 2, S);
      }
      if (tx === 10 && ty >= 3 && ty <= 7) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(sx + S - 2, sy, 2, S);
      }
      if (tx === 6 && ty >= 8 && ty <= 11) {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(sx, sy, 2, S);
      }
      if (tx === 8 && ty >= 8 && ty <= 11) {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(sx + S - 2, sy, 2, S);
      }
      // Mid-court starlight line & original 4-point Astral Star emblem (NO Poké Ball!)
      if (ty === 5 && tx >= 4 && tx <= 10) {
        ctx.fillStyle = `rgba(56, 189, 248, ${glow + 0.25})`;
        ctx.fillRect(sx, sy + 14, S, 4);
      }
      if (tx === 7 && ty === 5) {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(sx + 4, sy + 4, 24, 24);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(sx + 14, sy + 5, 4, 22);
        ctx.fillRect(sx + 5, sy + 14, 22, 4);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(sx + 10, sy + 10, 12, 12);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(sx + 13, sy + 13, 6, 6);
      }
      return;
    }

    if (tile === 'rug') {
      if (map.id === 'healstation' || map.id === 'azure_center') {
        ctx.fillStyle = '#0F766E';
        ctx.fillRect(sx + 1, sy + 1, S - 2, S - 2);
        ctx.fillStyle = '#5EEAD4';
        ctx.fillRect(sx + 3, sy + 3, S - 6, S - 6);
        ctx.fillStyle = '#14B8A6';
        ctx.fillRect(sx + 5, sy + 5, S - 10, S - 10);
      } else if (map.id === 'cafe') {
        ctx.fillStyle = '#7C2D12';
        ctx.fillRect(sx + 1, sy + 1, S - 2, S - 2);
        ctx.fillStyle = '#D97706';
        ctx.fillRect(sx + 3, sy + 3, S - 6, S - 6);
        ctx.fillStyle = '#9A3412';
        ctx.fillRect(sx + 5, sy + 5, S - 10, S - 10);
      } else {
        ctx.fillStyle = '#1E3A8A';
        ctx.fillRect(sx + 1, sy + 1, S - 2, S - 2);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(sx + 3, sy + 3, S - 6, S - 6);
        ctx.fillStyle = '#2563EB';
        ctx.fillRect(sx + 5, sy + 5, S - 10, S - 10);
      }
      return;
    }

    if (tile === 'exit_mat') {
      ctx.fillStyle = '#0F766E';
      ctx.fillRect(sx + 2, sy + 6, S - 4, S - 10);
      ctx.fillStyle = '#14B8A6';
      ctx.fillRect(sx + 4, sy + 8, S - 8, S - 14);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx + 4, sy + 8, S - 8, 2);
      ctx.fillRect(sx + 4, sy + S - 8, S - 8, 2);
      return;
    }

    if (tile === 'stairs_up' || tile === 'stairs_down') {
      // Crisp 2.5D wooden staircase landing
      ctx.fillStyle = '#2B1B10';
      ctx.fillRect(sx + 1, sy + 1, S - 2, S - 2);
      const stepCount = 5;
      const stepH = Math.floor((S - 6) / stepCount);
      for (let i = 0; i < stepCount; i++) {
        const yPos = sy + 3 + i * stepH;
        const isUp = tile === 'stairs_up';
        // Rising brightness for stairs going up, deepening shade for stairs going down
        const shadeIdx = isUp ? stepCount - 1 - i : i;
        const treadColors = ['#E3B587', '#D29F6E', '#BA8656', '#9C6B3F', '#7B502B'];
        ctx.fillStyle = treadColors[shadeIdx] || '#A67448';
        ctx.fillRect(sx + 4, yPos, S - 8, stepH - 1);
        ctx.fillStyle = '#52341C';
        ctx.fillRect(sx + 4, yPos + stepH - 1, S - 8, 1);
      }
      // Wooden side railings
      ctx.fillStyle = '#6B4423';
      ctx.fillRect(sx + 2, sy + 2, 2, S - 4);
      ctx.fillRect(sx + S - 4, sy + 2, 2, S - 4);
      // Subtle animated directional chevron indicator
      const bob = Math.round(Math.sin(timeSec * 5) * 1);
      ctx.fillStyle = '#FEF08A';
      if (tile === 'stairs_up') {
        ctx.fillRect(sx + 15, sy + 6 + bob, 2, 2);
        ctx.fillRect(sx + 13, sy + 8 + bob, 6, 2);
      } else {
        ctx.fillRect(sx + 13, sy + 21 + bob, 6, 2);
        ctx.fillRect(sx + 15, sy + 23 + bob, 2, 2);
      }
      return;
    }

    return;
  }

  if (tile === 'cave_floor' || tile === 'cave_crystal') {
    ctx.fillStyle = (tx + ty) % 2 === 0 ? '#2A303D' : '#242A36';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = '#1D222C';
    if ((tx * 7 + ty * 13) % 5 === 0) {
      ctx.fillRect(sx + 6, sy + 10, 4, 2);
      ctx.fillRect(sx + 20, sy + 22, 3, 2);
    }
    return;
  }

  if (tile === 'cave_wall') {
    ctx.fillStyle = '#141821';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = '#333C4D';
    ctx.fillRect(sx + 2, sy + 2, S - 4, 10);
    ctx.fillStyle = '#1E2430';
    ctx.fillRect(sx + 2, sy + 12, S - 4, S - 14);
    return;
  }

  if (tile === 'portal_gate') {
    ctx.fillStyle = map.id === 'cave' ? '#242A36' : '#CBD5E1';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.fillRect(sx + 2, sy + 2, S - 4, S - 4);
    return;
  }

  if (
    tile === 'plaza_stone' ||
    tile === 'lamp' ||
    tile === 'bench' ||
    tile === 'planter' ||
    tile === 'arena_statue'
  ) {
    ctx.fillStyle = (tx + ty) % 2 === 0 ? '#97A3B4' : '#8D99AB';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = '#758294';
    ctx.fillRect(sx, sy + 15, S, 1);
    ctx.fillRect(sx + 15, sy, 1, S);
    ctx.fillStyle = '#ABB7C7';
    ctx.fillRect(sx + 1, sy + 1, 13, 1);
    ctx.fillRect(sx + 17, sy + 17, 13, 1);
  } else if (tile === 'plaza_mosaic') {
    ctx.fillStyle = (tx + ty) % 2 === 0 ? '#CBD5E1' : '#B4C0D0';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(sx + 4, sy + 4, S - 8, 1);
    ctx.fillRect(sx + 4, sy + S - 5, S - 8, 1);
    ctx.fillStyle = '#475569';
    ctx.fillRect(sx + 14, sy + 14, 4, 4);
  } else if (tile === 'path_dirt') {
    ctx.fillStyle = '#C9A978';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = '#B08F5E';
    if ((tx + ty) % 2 === 0) {
      ctx.fillRect(sx + 6, sy + 8, 4, 2);
      ctx.fillRect(sx + 20, sy + 22, 4, 2);
    } else {
      ctx.fillRect(sx + 16, sy + 10, 4, 2);
      ctx.fillRect(sx + 8, sy + 20, 3, 2);
    }
  } else if (tile === 'plaza_border') {
    ctx.fillStyle = '#424E61';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = '#5D6C84';
    ctx.fillRect(sx, sy + 2, S, 3);
    ctx.fillStyle = '#1E2532';
    ctx.fillRect(sx, sy + S - 4, S, 4);
  } else if (tile === 'water') {
    ctx.fillStyle = map.id === 'cave' ? '#0E7490' : '#2563EB';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = map.id === 'cave' ? '#0891B2' : '#1D4ED8';
    ctx.fillRect(sx, sy + 16, S, 16);
    const wave = Math.floor((timeSec * 3.5 + tx + ty) % 6);
    ctx.fillStyle = map.id === 'cave' ? '#67E8F9' : '#60A5FA';
    ctx.fillRect(sx + 4 + wave * 2, sy + 7, 10, 2);
    ctx.fillRect(sx + 14 - wave * 2, sy + 22, 12, 2);
  } else if (tile === 'grass' || tile === 'tree') {
    ctx.fillStyle = (tx + ty) % 2 === 0 ? '#52A868' : '#4B9D60';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = '#3B824E';
    if ((tx + ty) % 3 === 0) {
      ctx.fillRect(sx + 8, sy + 10, 2, 4);
      ctx.fillRect(sx + 20, sy + 22, 2, 4);
    }
  } else if (tile === 'tall_grass') {
    ctx.fillStyle = '#4B9D60';
    ctx.fillRect(sx, sy, S, S);
    const sway = Math.round(Math.sin(timeSec * 4 + tx + ty) * 1.5);
    ctx.fillStyle = '#255E36';
    ctx.fillRect(sx + 2, sy + 14, S - 4, 14);
    for (let bx = 4; bx < S - 4; bx += 6) {
      ctx.fillStyle = '#327A46';
      ctx.fillRect(sx + bx, sy + 10, 4, 18);
      ctx.fillStyle = '#5AC475';
      ctx.fillRect(sx + bx + sway, sy + 5, 4, 12);
      ctx.fillStyle = '#87E89C';
      ctx.fillRect(sx + bx + sway, sy + 5, 2, 4);
    }
  } else if (tile === 'fountain_basin') {
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(sx, sy, S, S);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(sx + 2, sy + 2, S - 4, S - 4);
  }
}

function drawIndoorFixture(
  ctx: CanvasRenderingContext2D,
  tile: TileKind,
  tx: number,
  ty: number,
  sx: number,
  sy: number,
  map: GameMap,
  timeSec: number
) {
  const S = TILE_SIZE;
  if (tile === 'counter' || tile === 'heal_pad') {
    const isShop = map.id === 'itemshop' || map.id === 'azure_shop';
    const isCafe = map.id === 'cafe';
    const isHouse = map.id === 'house' || map.id === 'azure_house';
    const topColor = isHouse ? '#EAD8BE' : isCafe ? '#92400E' : isShop ? '#4338CA' : '#0D9488';
    const topHi = isHouse ? '#FFFBEB' : isCafe ? '#B45309' : isShop ? '#818CF8' : '#5EEAD4';
    const bodyColor = isHouse ? '#A16236' : isCafe ? '#5C341D' : '#E2E8F0';
    const bodyShade = isHouse ? '#784522' : isCafe ? '#3D2111' : '#94A3B8';

    ctx.fillStyle = 'rgba(10, 15, 24, 0.25)';
    ctx.fillRect(sx, sy + 28, S, 4);
    ctx.fillStyle = '#111827';
    ctx.fillRect(sx, sy + 2, S, 28);
    ctx.fillStyle = topColor;
    ctx.fillRect(sx, sy + 3, S, 11);
    ctx.fillStyle = topHi;
    ctx.fillRect(sx, sy + 3, S, 3);
    ctx.fillStyle = bodyColor;
    ctx.fillRect(sx, sy + 14, S, 11);
    ctx.fillStyle = bodyShade;
    ctx.fillRect(sx, sy + 25, S, 4);

    if (tile === 'heal_pad') {
      const glow = 0.5 + 0.5 * Math.sin(timeSec * 5);
      ctx.fillStyle = '#042F2E';
      ctx.fillRect(sx + 6, sy + 4, 20, 10);
      ctx.fillStyle = '#CCFBF1';
      ctx.fillRect(sx + 8, sy + 5, 16, 8);
      // Glowing emerald-cyan star-cross healing pad
      ctx.fillStyle = glow > 0.5 ? '#10B981' : '#38BDF8';
      ctx.fillRect(sx + 14, sy + 6, 4, 6);
      ctx.fillRect(sx + 12, sy + 8, 8, 2);
    } else if (isHouse && tx === 2) {
      // Kitchen stainless sink & faucet
      ctx.fillStyle = '#64748B';
      ctx.fillRect(sx + 6, sy + 5, 20, 8);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(sx + 8, sy + 6, 16, 6);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(sx + 15, sy + 1, 2, 5);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(sx + 14, sy + 8, 4, 2);
    } else if (isHouse && tx === 3) {
      // Kitchen dual-burner stove
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(sx + 6, sy + 5, 8, 7);
      ctx.fillRect(sx + 18, sy + 5, 8, 7);
      ctx.fillStyle = '#475569';
      ctx.fillRect(sx + 8, sy + 7, 4, 3);
      ctx.fillRect(sx + 20, sy + 7, 4, 3);
    } else if (isHouse && tx === 1) {
      // Kitchen cutting board & fruit bowl
      ctx.fillStyle = '#D97706';
      ctx.fillRect(sx + 5, sy + 5, 11, 7);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(sx + 20, sy + 6, 5, 5);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(sx + 22, sy + 5, 2, 2);
    } else if (isCafe && tx === 5) {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(sx + 8, sy - 4, 16, 12);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(sx + 10, sy - 2, 12, 8);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(sx + 12, sy, 4, 3);
    } else if (isCafe && tx === 7) {
      // Display case of Starlight Gelatos
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(sx + 6, sy - 2, 20, 10);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(sx + 9, sy + 3, 4, 4);
      ctx.fillRect(sx + 17, sy + 3, 4, 4);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(sx + 9, sy, 4, 3);
      ctx.fillRect(sx + 17, sy, 4, 3);
    }
    return;
  }

  if (tile === 'terminal') {
    const pulse = Math.sin(timeSec * 4) > 0;
    ctx.fillStyle = 'rgba(10, 15, 24, 0.25)';
    ctx.fillRect(sx + 4, sy + 26, 24, 5);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(sx + 4, sy - 6, 24, 34);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(sx + 6, sy - 4, 20, 30);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(sx + 8, sy - 2, 16, 14);
    ctx.fillStyle = pulse ? '#2DD4BF' : '#0D9488';
    ctx.fillRect(sx + 9, sy - 1, 14, 12);
    ctx.fillStyle = '#CCFBF1';
    ctx.fillRect(sx + 11, sy + 1, 8, 2);
    ctx.fillRect(sx + 11, sy + 5, 10, 2);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(sx + 8, sy + 15, 16, 5);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(sx + 21, sy + 22, 3, 2);
    return;
  }

  if (tile === 'shop_shelf') {
    ctx.fillStyle = 'rgba(10, 15, 24, 0.25)';
    ctx.fillRect(sx + 2, sy + 27, 28, 4);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(sx + 1, sy - 6, 30, 34);
    ctx.fillStyle = '#4338CA';
    ctx.fillRect(sx + 2, sy - 5, 28, 6);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(sx + 2, sy + 1, 28, 24);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(sx + 2, sy + 9, 28, 2);
    ctx.fillRect(sx + 2, sy + 18, 28, 2);
    const colors = ['#38BDF8', '#10B981', '#FACC15', '#818CF8'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = colors[(i + tx) % colors.length];
      ctx.fillRect(sx + 4 + i * 6, sy + 3, 5, 6);
      ctx.fillStyle = colors[(i + ty + 1) % colors.length];
      ctx.fillRect(sx + 4 + i * 6, sy + 12, 5, 6);
    }
    return;
  }

  if (tile === 'bookshelf') {
    ctx.fillStyle = 'rgba(10, 15, 24, 0.28)';
    ctx.fillRect(sx + 2, sy + 27, 28, 4);
    ctx.fillStyle = '#2A1810';
    ctx.fillRect(sx + 2, sy - 8, 28, 36);
    ctx.fillStyle = '#7C4D2B';
    ctx.fillRect(sx + 4, sy - 6, 24, 32);
    ctx.fillStyle = '#3B2314';
    ctx.fillRect(sx + 5, sy - 2, 22, 10);
    ctx.fillRect(sx + 5, sy + 12, 22, 10);
    const bookColors = ['#0D9488', '#2563EB', '#16A34A', '#EAB308', '#9333EA'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = bookColors[(i + tx) % bookColors.length];
      ctx.fillRect(sx + 6 + i * 4, sy - 1, 3, 9);
      ctx.fillStyle = bookColors[(i + 2) % bookColors.length];
      ctx.fillRect(sx + 6 + i * 4, sy + 13, 3, 9);
    }
    return;
  }

  if (tile === 'bed') {
    ctx.fillStyle = '#2A1810';
    ctx.fillRect(sx + 2, sy, 28, S);
    ctx.fillStyle = '#8B5A3C';
    ctx.fillRect(sx + 4, sy + 1, 24, S - 2);
    if (ty === 2) {
      ctx.fillStyle = '#5C3A21';
      ctx.fillRect(sx + 3, sy - 4, 26, 8);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(sx + 6, sy + 6, 20, 12);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(sx + 6, sy + 16, 20, 3);
      ctx.fillStyle = '#0D9488';
      ctx.fillRect(sx + 5, sy + 20, 22, 12);
    } else {
      ctx.fillStyle = '#14B8A6';
      ctx.fillRect(sx + 5, sy, 22, 24);
      ctx.fillStyle = '#99F6E4';
      ctx.fillRect(sx + 5, sy + 4, 22, 4);
      ctx.fillStyle = '#5C3A21';
      ctx.fillRect(sx + 3, sy + 25, 26, 5);
    }
    return;
  }

  if (tile === 'tv') {
    const flicker = Math.floor(timeSec * 3) % 2 === 0;
    ctx.fillStyle = 'rgba(10, 15, 24, 0.25)';
    ctx.fillRect(sx + 3, sy + 27, 26, 4);
    ctx.fillStyle = '#2A1810';
    ctx.fillRect(sx + 3, sy + 10, 26, 18);
    ctx.fillStyle = '#7C4D2B';
    ctx.fillRect(sx + 5, sy + 12, 22, 14);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(sx + 4, sy - 6, 24, 18);
    ctx.fillStyle = flicker ? '#38BDF8' : '#60A5FA';
    ctx.fillRect(sx + 6, sy - 4, 20, 14);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(sx + 8, sy - 2, 10, 3);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx + 18, sy + 3, 5, 5);
    return;
  }

  if (tile === 'table') {
    const isStation = map.id === 'healstation' || map.id === 'azure_center';
    ctx.fillStyle = 'rgba(10, 15, 24, 0.26)';
    ctx.fillRect(sx + 2, sy + 23, 28, 6);
    ctx.fillStyle = isStation ? '#134E4A' : '#2A1810';
    ctx.fillRect(sx + 2, sy + 4, 28, 22);
    ctx.fillStyle = isStation ? '#F1F5F9' : '#B47B48';
    ctx.fillRect(sx + 4, sy + 6, 24, 14);
    ctx.fillStyle = isStation ? '#CBD5E1' : '#85532B';
    ctx.fillRect(sx + 4, sy + 20, 24, 4);
    ctx.fillStyle = map.id === 'cafe' ? '#F8FAFC' : '#2DD4BF';
    ctx.fillRect(sx + 12, sy + 10, 6, 5);
    return;
  }

  if (tile === 'sofa') {
    const isCenter = map.id === 'healstation' || map.id === 'azure_center';
    const cushion =
      isCenter ? '#0D9488' : map.id === 'cafe' ? '#B45309' : '#2563EB';
    const highlight =
      isCenter ? '#2DD4BF' : map.id === 'cafe' ? '#D97706' : '#60A5FA';
    ctx.fillStyle = 'rgba(10, 15, 24, 0.28)';
    ctx.fillRect(sx + 3, sy + 25, 26, 5);
    ctx.fillStyle = '#111827';
    ctx.fillRect(sx + 3, sy + 4, 26, 23);
    ctx.fillStyle = cushion;
    ctx.fillRect(sx + 5, sy + 6, 22, 19);
    ctx.fillStyle = highlight;
    ctx.fillRect(sx + 7, sy + 8, 18, 7);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(sx + 5, sy + 16, 22, 2);
    return;
  }

  if (tile === 'indoor_plant') {
    ctx.fillStyle = 'rgba(10, 15, 24, 0.28)';
    ctx.fillRect(sx + 8, sy + 25, 16, 5);
    ctx.fillStyle = '#2A1810';
    ctx.fillRect(sx + 9, sy + 15, 14, 13);
    ctx.fillStyle = '#C2410C';
    ctx.fillRect(sx + 10, sy + 16, 12, 11);
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(sx + 9, sy + 14, 14, 3);
    ctx.fillStyle = '#14532D';
    ctx.fillRect(sx + 6, sy + 1, 20, 14);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(sx + 8, sy + 2, 16, 10);
    ctx.fillStyle = '#86EFAC';
    ctx.fillRect(sx + 10, sy + 3, 6, 4);
    ctx.fillRect(sx + 17, sy + 5, 4, 4);
    return;
  }

  if (tile === 'arena_pillar') {
    const glow = Math.sin(timeSec * 4.5 + tx + ty) > 0;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(sx + 2, sy + 24, 28, 7);
    ctx.fillStyle = '#090D16';
    ctx.fillRect(sx + 5, sy - 22, 22, 50);
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx + 7, sy - 20, 18, 46);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(sx + 9, sy - 20, 4, 46);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx + 4, sy - 18, 24, 4);
    ctx.fillRect(sx + 4, sy + 22, 24, 5);
    ctx.fillStyle = glow ? '#38BDF8' : '#0EA5E9';
    ctx.fillRect(sx + 14, sy - 12, 4, 32);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(sx + 15, sy - 10, 2, 26);
    return;
  }

  if (tile === 'arena_statue') {
    ctx.fillStyle = 'rgba(8, 12, 20, 0.36)';
    ctx.fillRect(sx + 3, sy + 24, 26, 6);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(sx + 4, sy + 12, 24, 17);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(sx + 6, sy + 14, 20, 13);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(sx + 6, sy + 14, 20, 3);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx + 12, sy + 19, 8, 5);
    // Carved Star-Guardian crystalline spire atop pedestal
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(sx + 8, sy - 12, 16, 25);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(sx + 10, sy - 10, 12, 21);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(sx + 13, sy - 7, 6, 12);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sx + 15, sy - 4, 2, 6);
    ctx.fillRect(sx + 13, sy - 2, 6, 2);
  }
}

function drawFountain25D(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  w: number,
  h: number,
  timeSec: number
) {
  ctx.fillStyle = '#141923';
  ctx.fillRect(sx - 2, sy - 2, w + 4, h + 6);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(sx, sy, w, h);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(sx + 2, sy + 2, w - 4, 6);
  ctx.fillStyle = '#475569';
  ctx.fillRect(sx, sy + h - 8, w, 8);

  ctx.fillStyle = '#0284C7';
  ctx.fillRect(sx + 8, sy + 8, w - 16, h - 18);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(sx + 10, sy + 10, w - 20, h - 22);

  const rTick = Math.floor(timeSec * 5) % 4;
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(sx + 16 + rTick * 2, sy + 22, 16, 2);
  ctx.fillRect(sx + w - 34 - rTick * 2, sy + h - 24, 16, 2);

  const cx = sx + w / 2;
  const cy = sy + h / 2 - 4;
  ctx.fillStyle = '#141923';
  ctx.fillRect(cx - 12, cy - 16, 24, 30);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(cx - 10, cy - 14, 20, 26);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(cx - 10, cy + 4, 20, 8);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(cx - 14, cy - 16, 28, 6);

  const jetH = 12 + Math.round(Math.sin(timeSec * 8) * 3);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(cx - 3, cy - 16 - jetH, 6, jetH);
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(cx - 12, cy - 12 - Math.round(jetH * 0.5), 4, 4);
  ctx.fillRect(cx + 8, cy - 12 - Math.round(jetH * 0.5), 4, 4);
}

export function renderOverworld(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  state: RenderState
) {
  ctx.imageSmoothingEnabled = false;
  const sprites = getGen5Sprites();
  const { map, playerX, playerY, timeSec } = state;

  const mapPxW = map.width * TILE_SIZE;
  const mapPxH = map.height * TILE_SIZE;

  let camX = Math.round(playerX * TILE_SIZE + TILE_SIZE / 2 - viewW / 2);
  let camY = Math.round(playerY * TILE_SIZE + TILE_SIZE / 2 - viewH / 2);

  if (mapPxW <= viewW) camX = Math.round(-(viewW - mapPxW) / 2);
  else camX = Math.max(0, Math.min(mapPxW - viewW, camX));

  if (mapPxH <= viewH) camY = Math.round(-(viewH - mapPxH) / 2);
  else camY = Math.max(0, Math.min(mapPxH - viewH, camY));

  ctx.fillStyle = '#0B0E14';
  ctx.fillRect(0, 0, viewW, viewH);

  const startTX = Math.max(0, Math.floor(camX / TILE_SIZE) - 2);
  const endTX = Math.min(map.width - 1, Math.ceil((camX + viewW) / TILE_SIZE) + 2);
  const startTY = Math.max(0, Math.floor(camY / TILE_SIZE) - 2);
  const endTY = Math.min(map.height - 1, Math.ceil((camY + viewH) / TILE_SIZE) + 2);

  for (let ty = startTY; ty <= endTY; ty++) {
    for (let tx = startTX; tx <= endTX; tx++) {
      const sx = tx * TILE_SIZE - camX;
      const sy = ty * TILE_SIZE - camY;
      drawTile(ctx, map.tiles[ty][tx], tx, ty, sx, sy, map, timeSec);
    }
  }

  for (const portal of map.portals) {
    const sx = portal.x * TILE_SIZE - camX;
    const sy = portal.y * TILE_SIZE - camY;
    const pulse = Math.round(Math.sin(timeSec * 5) * 2);

    if (portal.isDoor && portal.arrowDir === 'up') {
      const matY = sy + TILE_SIZE;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.fillRect(sx + 4, matY + 2, TILE_SIZE - 8, 6);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(sx + 14, matY + 7 + pulse, 4, 6);
      ctx.fillRect(sx + 12, matY + 7 + pulse, 8, 3);
      continue;
    }

    ctx.fillStyle = '#38BDF8';
    if (portal.arrowDir === 'left') {
      ctx.fillRect(sx + 10 + pulse, sy + 14, 8, 4);
      ctx.fillRect(sx + 8 + pulse, sy + 12, 4, 8);
    } else if (portal.arrowDir === 'right') {
      ctx.fillRect(sx + 14 - pulse, sy + 14, 8, 4);
      ctx.fillRect(sx + 20 - pulse, sy + 12, 4, 8);
    } else if (portal.arrowDir === 'down') {
      ctx.fillRect(sx + 14, sy + 12 - pulse, 4, 8);
      ctx.fillRect(sx + 12, sy + 18 - pulse, 8, 4);
    }
  }

  interface Drawable {
    sortY: number;
    draw: () => void;
  }
  const drawables: Drawable[] = [];

  for (const b of map.buildings) {
    const bx = b.x * TILE_SIZE - camX;
    const by = b.y * TILE_SIZE - camY;
    const bw = b.w * TILE_SIZE;
    const bh = b.h * TILE_SIZE;
    drawables.push({
      sortY: (b.y + b.h) * TILE_SIZE - 4,
      draw: () => {
        if (b.kind === 'healstation') {
          ctx.drawImage(sprites.healstation, bx, by - 16, bw, bh + 16);
        } else if (b.kind === 'itemshop') {
          ctx.drawImage(sprites.itemshop, bx, by - 16, bw, bh + 16);
        } else if (b.kind === 'residential_house') {
          ctx.drawImage(sprites.residentialHouse, bx, by - 16, bw, bh + 16);
        } else if (b.kind === 'astral_arena') {
          ctx.drawImage(sprites.astralArena, bx, by - 20, bw, bh + 20);
        } else if (b.kind === 'city_tower') {
          ctx.drawImage(sprites.cityTower, bx, by - 32, bw, bh + 32);
        } else {
          ctx.drawImage(sprites.cafeBoutique, bx, by - 32, bw, bh + 32);
        }

        if (b.doorX !== undefined) {
          const isArena = b.kind === 'astral_arena';
          const label = state.lang === 'ko' ? b.labelKo : b.labelEn;
          ctx.save();
          ctx.font = 'bold 11px "Noto Sans KR", sans-serif';
          const textW = Math.ceil(ctx.measureText(label).width);
          const boxW = textW + 14;
          const boxH = 17;
          const lx = Math.round(bx + bw / 2 - boxW / 2);
          const ly = Math.round(by - (isArena ? 26 : 22));
          ctx.fillStyle = 'rgba(11, 14, 20, 0.94)';
          ctx.fillRect(lx, ly, boxW, boxH);
          ctx.strokeStyle = isArena ? '#FACC15' : '#2DD4BF';
          ctx.lineWidth = 1;
          ctx.strokeRect(lx + 0.5, ly + 0.5, boxW - 1, boxH - 1);
          ctx.fillStyle = isArena ? '#FEF08A' : '#FFFFFF';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, lx + 7, ly + boxH / 2 + 0.5);
          ctx.restore();
        }
      },
    });
  }

  if (map.fountainPos) {
    const f = map.fountainPos;
    const fx = f.x * TILE_SIZE - camX;
    const fy = f.y * TILE_SIZE - camY;
    drawables.push({
      sortY: (f.y + f.h) * TILE_SIZE - 2,
      draw: () => drawFountain25D(ctx, fx, fy, f.w * TILE_SIZE, f.h * TILE_SIZE, timeSec),
    });
  }

  for (let ty = Math.max(0, startTY - 2); ty <= Math.min(map.height - 1, endTY + 2); ty++) {
    for (let tx = Math.max(0, startTX - 1); tx <= Math.min(map.width - 1, endTX + 1); tx++) {
      const t = map.tiles[ty][tx];
      const sx = tx * TILE_SIZE - camX;
      const sy = ty * TILE_SIZE - camY;
      if (INDOOR_FIXTURE_TILES.has(t)) {
        drawables.push({
          sortY: (ty + 0.88) * TILE_SIZE,
          draw: () => drawIndoorFixture(ctx, t, tx, ty, sx, sy, map, timeSec),
        });
      } else if (t === 'tree') {
        drawables.push({
          sortY: (ty + 0.95) * TILE_SIZE,
          draw: () => ctx.drawImage(sprites.tree, sx - 12, sy - 40, 56, 72),
        });
      } else if (t === 'cave_crystal') {
        drawables.push({
          sortY: (ty + 0.94) * TILE_SIZE,
          draw: () => ctx.drawImage(sprites.caveCrystal, sx, sy - 12, 32, 44),
        });
      } else if (t === 'lamp') {
        drawables.push({
          sortY: (ty + 0.92) * TILE_SIZE,
          draw: () => {
            ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
            ctx.fillRect(sx - 8, sy - 8, 48, 48);
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(sx + 13, sy - 22, 6, 48);
            ctx.fillStyle = '#334155';
            ctx.fillRect(sx + 14, sy - 20, 4, 44);
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(sx + 9, sy - 28, 14, 10);
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(sx + 11, sy - 26, 10, 6);
          },
        });
      } else if (t === 'bench') {
        drawables.push({
          sortY: (ty + 0.85) * TILE_SIZE,
          draw: () => {
            ctx.fillStyle = 'rgba(10, 15, 24, 0.28)';
            ctx.fillRect(sx + 2, sy + 20, 28, 8);
            ctx.fillStyle = '#1E140F';
            ctx.fillRect(sx + 2, sy + 6, 28, 18);
            ctx.fillStyle = '#8B5A3C';
            ctx.fillRect(sx + 4, sy + 8, 24, 6);
            ctx.fillStyle = '#A6724E';
            ctx.fillRect(sx + 4, sy + 15, 24, 6);
          },
        });
      } else if (t === 'planter') {
        drawables.push({
          sortY: (ty + 0.88) * TILE_SIZE,
          draw: () => {
            ctx.fillStyle = '#1E2532';
            ctx.fillRect(sx + 2, sy + 8, 28, 20);
            ctx.fillStyle = '#64748B';
            ctx.fillRect(sx + 4, sy + 14, 24, 12);
            ctx.fillStyle = '#2E7D4B';
            ctx.fillRect(sx + 4, sy + 4, 24, 12);
            ctx.fillStyle = '#F43F5E';
            ctx.fillRect(sx + 8, sy + 6, 4, 4);
            ctx.fillStyle = '#FACC15';
            ctx.fillRect(sx + 18, sy + 7, 4, 4);
          },
        });
      }
    }
  }

  const queuePickup = (p: PickupEntity) => {
    if (state.collectedPickups.has(p.id)) return;
    if (p.kind === 'terminal') return;
    const underlyingTile = map.tiles[p.y]?.[p.x];
    if (p.kind === 'sign' && underlyingTile && INDOOR_FIXTURE_TILES.has(underlyingTile)) {
      return;
    }
    const sx = p.x * TILE_SIZE - camX;
    const sy = p.y * TILE_SIZE - camY;
    drawables.push({
      sortY: (p.y + 0.85) * TILE_SIZE,
      draw: () => {
        if (p.kind === 'cube_item') {
          // Floating Glowing Cyan-Gold Capture Cube Item Crate (NO Poké Ball!)
          const floatY = Math.round(Math.sin(timeSec * 3.5 + p.x) * 2);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
          ctx.fillRect(sx + 7, sy + 23, 18, 4);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(sx + 9, sy + 8 + floatY, 14, 14);
          ctx.fillStyle = '#7DD3FC';
          ctx.fillRect(sx + 10, sy + 9 + floatY, 12, 4);
          ctx.fillStyle = '#0284C7';
          ctx.fillRect(sx + 10, sy + 13 + floatY, 6, 8);
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(sx + 16, sy + 13 + floatY, 6, 8);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(sx + 14, sy + 13 + floatY, 4, 4);
        } else if (p.kind === 'sign') {
          ctx.fillStyle = '#0F141D';
          ctx.fillRect(sx + 5, sy + 4, 22, 16);
          ctx.fillRect(sx + 13, sy + 20, 6, 10);
          ctx.fillStyle = '#334155';
          ctx.fillRect(sx + 7, sy + 6, 18, 12);
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(sx + 9, sy + 9, 14, 2);
          ctx.fillStyle = '#CBD5E1';
          ctx.fillRect(sx + 9, sy + 13, 10, 2);
        }
      },
    });
  };
  map.pickups.forEach(queuePickup);

  for (const npc of map.npcs) {
    const sx = npc.x * TILE_SIZE - camX;
    const sy = npc.y * TILE_SIZE - camY;
    const defeated = state.defeatedTamers.has(npc.id);
    drawables.push({
      sortY: (npc.y + 0.92) * TILE_SIZE,
      draw: () => {
        ctx.fillStyle = 'rgba(10, 15, 24, 0.34)';
        ctx.fillRect(sx + 7, sy + 27, 18, 5);
        ctx.drawImage(sprites.npcs[npc.sprite], sx + 2, sy - 8, 28, 38);
        if (npc.isTamer && !defeated) {
          const bounce = Math.round(Math.sin(timeSec * 5) * 2);
          ctx.fillStyle = '#0B0E14';
          ctx.fillRect(sx + 11, sy - 22 + bounce, 10, 12);
          ctx.fillStyle = npc.isArenaMaster ? '#FACC15' : '#EF4444';
          ctx.fillRect(sx + 12, sy - 21 + bounce, 8, 10);
          ctx.fillStyle = npc.isArenaMaster ? '#0B0E14' : '#FFFFFF';
          ctx.fillRect(sx + 15, sy - 19 + bounce, 2, 4);
          ctx.fillRect(sx + 15, sy - 14 + bounce, 2, 2);
        }
      },
    });
  }

  // Roaming Wild Astral Monsters for the current map
  const frameIdx = Math.floor(timeSec * 3.8) % 2;
  for (const rw of state.roamingWilds) {
    if (rw.mapId !== map.id) continue;
    const sx = rw.x * TILE_SIZE - camX;
    const sy = rw.y * TILE_SIZE - camY;
    const pair = sprites.monsters[rw.speciesId] || sprites.monsters.zephywing;
    const sp = pair[frameIdx];
    const spInfo = SPECIES[rw.speciesId];
    const typeInfo = spInfo ? TYPE_COLORS[spInfo.type] : TYPE_COLORS.Normal;
    const tagText = spInfo
      ? `${state.lang === 'ko' ? spInfo.nameKo : spInfo.nameEn} Lv.${rw.level}`
      : `Lv.${rw.level}`;
    drawables.push({
      sortY: (rw.y + 0.9) * TILE_SIZE,
      draw: () => {
        ctx.fillStyle = 'rgba(10, 15, 24, 0.28)';
        ctx.fillRect(sx + 7, sy + 26, 18, 4);
        ctx.save();
        if (rw.dir === 'right') {
          ctx.translate(sx + 30, sy + 2);
          ctx.scale(-1, 1);
          ctx.drawImage(sp, 0, 0, 28, 28);
        } else {
          ctx.drawImage(sp, sx + 2, sy + 2, 28, 28);
        }
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 11px "Noto Sans KR", sans-serif';
        const textW = Math.ceil(ctx.measureText(tagText).width);
        const boxW = textW + 16;
        const boxH = 16;
        const bx = Math.round(sx + TILE_SIZE / 2 - boxW / 2);
        const by = Math.round(sy - 17);
        ctx.fillStyle = 'rgba(11, 14, 20, 0.92)';
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = '#5D7294';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, boxW - 1, boxH - 1);
        ctx.fillStyle = typeInfo.bg;
        ctx.fillRect(bx + 4, by + 5, 6, 6);
        ctx.fillStyle = '#FFFFFF';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagText, bx + 13, by + boxH / 2 + 0.5);
        ctx.restore();
      },
    });
  }

  // Following Partner Astral Monster
  {
    const px = Math.round(state.partnerX * TILE_SIZE - camX);
    const py = Math.round(state.partnerY * TILE_SIZE - camY);
    const pair = sprites.monsters[state.partnerSpeciesId] || sprites.monsters.leafkit;
    const sp = pair[frameIdx];
    drawables.push({
      sortY: (state.partnerY + 0.92) * TILE_SIZE,
      draw: () => {
        ctx.fillStyle = 'rgba(10, 15, 24, 0.3)';
        ctx.fillRect(px + 7, py + 26, 18, 5);
        ctx.save();
        if (state.partnerDir === 'right') {
          ctx.translate(px + 30, py + 2);
          ctx.scale(-1, 1);
          ctx.drawImage(sp, 0, 0, 28, 28);
        } else {
          ctx.drawImage(sp, px + 2, py + 2, 28, 28);
        }
        ctx.restore();
      },
    });
  }

  // Player Tamer
  {
    const sx = Math.round(playerX * TILE_SIZE - camX);
    const sy = Math.round(playerY * TILE_SIZE - camY);
    const walkSequence = [0, 1, 0, 2] as const;
    const walkIdx = state.playerMoving ? walkSequence[Math.floor(timeSec * 9) % 4] : 0;
    const sp = sprites.player[state.playerDir][walkIdx];
    drawables.push({
      sortY: (playerY + 0.96) * TILE_SIZE,
      draw: () => {
        ctx.fillStyle = 'rgba(10, 15, 24, 0.36)';
        ctx.fillRect(sx + 7, sy + 27, 18, 5);
        ctx.drawImage(sp, sx + 2, sy - 8, 28, 38);
      },
    });
  }

  drawables.sort((a, b) => a.sortY - b.sortY);
  for (const d of drawables) d.draw();

  if (state.healFlashAlpha > 0) {
    ctx.fillStyle = `rgba(153, 246, 228, ${state.healFlashAlpha})`;
    ctx.fillRect(0, 0, viewW, viewH);
  }
}
