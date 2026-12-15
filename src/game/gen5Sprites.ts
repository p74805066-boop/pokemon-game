import { Direction } from './types';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

// Crisp integer pixel rectangle helper
function px(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Crisp pixel ellipse helper without anti-aliasing blur
function pxEllipse(
  ctx: CanvasRenderingContext2D,
  color: string,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  outlineColor?: string
) {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(cy - ry - 1);
  const y1 = Math.ceil(cy + ry + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const d = dx * dx + dy * dy;
      if (d <= 1) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      } else if (outlineColor && d <= 1.28) {
        ctx.fillStyle = outlineColor;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

// Build Original 2.5D Explorer / Tamer Character Sprite (28x38)
function buildCharacterFrame(
  dir: Direction,
  step: 0 | 1 | 2,
  variant:
    | 'player'
    | 'doyun'
    | 'sora'
    | 'medic'
    | 'barista'
    | 'clerk'
    | 'yuna'
    | 'citizen'
    | 'elder'
    | 'mom'
    | 'arena_master'
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(28, 38);
  const K = '#141820';

  const themes = {
    player: {
      // Original teal & slate expedition explorer with golden star visor
      hat: '#0F766E',
      hatDark: '#115E59',
      hatAccent: '#FACC15',
      hair: '#2B211E',
      skin: '#FAD2AE',
      skinSh: '#DDA77C',
      jacket: '#1E3A5F',
      jacketHi: '#38BDF8',
      jacketDk: '#132640',
      pants: '#283142',
      bag: '#D97706',
    },
    yuna: {
      hat: '#7C3AED',
      hatDark: '#5B21B6',
      hatAccent: '#FDE047',
      hair: '#3F271E',
      skin: '#FCE0C6',
      skinSh: '#E2B48D',
      jacket: '#312E81',
      jacketHi: '#6366F1',
      jacketDk: '#1E1B4B',
      pants: '#1E293B',
      bag: '#F59E0B',
    },
    doyun: {
      hat: '',
      hatDark: '',
      hatAccent: '',
      hair: '#1E293B',
      skin: '#FAD2AE',
      skinSh: '#DDA77C',
      jacket: '#1F4E5F',
      jacketHi: '#2DD4BF',
      jacketDk: '#133340',
      pants: '#1E2430',
      bag: '#475569',
    },
    sora: {
      hat: '#F97316',
      hatDark: '#C2410C',
      hatAccent: '#FEF3C7',
      hair: '#FBBF24',
      skin: '#FCE0C6',
      skinSh: '#E2B48D',
      jacket: '#0D9488',
      jacketHi: '#5EEAD4',
      jacketDk: '#115E59',
      pants: '#F1F5F9',
      bag: '#EA580C',
    },
    medic: {
      // Original Healing Station Medic: crisp white & emerald-cyan uniform
      hat: '#ECFDF5',
      hatDark: '#A7F3D0',
      hatAccent: '#10B981',
      hair: '#0F766E',
      skin: '#FCE0C6',
      skinSh: '#E2B48D',
      jacket: '#F8FAFC',
      jacketHi: '#CCFBF1',
      jacketDk: '#94A3B8',
      pants: '#0D9488',
      bag: '',
    },
    barista: {
      hat: '#3E2723',
      hatDark: '#1E120F',
      hatAccent: '#D4A373',
      hair: '#5C3A21',
      skin: '#FAD2AE',
      skinSh: '#DDA77C',
      jacket: '#6B4423',
      jacketHi: '#8D5B32',
      jacketDk: '#4A2E17',
      pants: '#1E293B',
      bag: '',
    },
    clerk: {
      hat: '#4338CA',
      hatDark: '#312E81',
      hatAccent: '#FACC15',
      hair: '#334155',
      skin: '#FAD2AE',
      skinSh: '#DDA77C',
      jacket: '#4338CA',
      jacketHi: '#6366F1',
      jacketDk: '#312E81',
      pants: '#1E293B',
      bag: '',
    },
    citizen: {
      hat: '',
      hatDark: '',
      hatAccent: '',
      hair: '#78350F',
      skin: '#FCE0C6',
      skinSh: '#E2B48D',
      jacket: '#0284C7',
      jacketHi: '#38BDF8',
      jacketDk: '#075985',
      pants: '#334155',
      bag: '#F59E0B',
    },
    elder: {
      hat: '#475569',
      hatDark: '#334155',
      hatAccent: '#CBD5E1',
      hair: '#E2E8F0',
      skin: '#F6CCA8',
      skinSh: '#D9A67E',
      jacket: '#6D28D9',
      jacketHi: '#A78BFA',
      jacketDk: '#4C1D95',
      pants: '#1E293B',
      bag: '',
    },
    mom: {
      // Warm homey chestnut hair, coral cardigan & cream apron highlight
      hat: '',
      hatDark: '',
      hatAccent: '',
      hair: '#6B3E26',
      skin: '#FCE0C6',
      skinSh: '#E2B48D',
      jacket: '#E11D48',
      jacketHi: '#FFF1F2',
      jacketDk: '#9F1239',
      pants: '#334155',
      bag: '',
    },
    arena_master: {
      // Original Arena Master Seojin: silver hair, midnight sapphire & gold stage coat
      hat: '',
      hatDark: '',
      hatAccent: '',
      hair: '#E2E8F0',
      skin: '#FCE0C6',
      skinSh: '#E2B48D',
      jacket: '#172554',
      jacketHi: '#38BDF8',
      jacketDk: '#0F172A',
      pants: '#1E293B',
      bag: '#FACC15',
    },
  }[variant];

  const bob = step === 1 ? -1 : 0;
  const legL = step === 1 ? -1 : step === 2 ? 1 : 0;
  const legR = step === 1 ? 1 : step === 2 ? -1 : 0;

  // Legs & Boots
  if (dir === 'left' || dir === 'right') {
    const stride = step === 1 ? 2 : step === 2 ? -2 : 0;
    px(ctx, K, 11 - stride, 28, 5, 7);
    px(ctx, themes.pants, 12 - stride, 28, 3, 5);
    px(ctx, '#E2E8F0', 12 - stride, 33, 4, 2);

    px(ctx, K, 12 + stride, 28, 5, 7);
    px(ctx, themes.pants, 13 + stride, 28, 3, 5);
    px(ctx, '#E2E8F0', 13 + stride, 33, 4, 2);
  } else {
    px(ctx, K, 9, 28 + legL, 5, 7);
    px(ctx, themes.pants, 10, 28 + legL, 3, 5);
    px(ctx, '#E2E8F0', 10, 33 + legL, 3, 2);

    px(ctx, K, 14, 28 + legR, 5, 7);
    px(ctx, themes.pants, 15, 28 + legR, 3, 5);
    px(ctx, '#E2E8F0', 15, 33 + legR, 3, 2);
  }

  // Torso / Coat
  px(ctx, K, 8, 17 + bob, 12, 12);
  px(ctx, themes.jacket, 9, 18 + bob, 10, 10);
  px(ctx, themes.jacketHi, 10, 18 + bob, 4, 8);
  px(ctx, themes.jacketDk, 16, 19 + bob, 3, 8);

  if (dir === 'down') {
    px(ctx, '#F1F5F9', 13, 18 + bob, 2, 9);
    if (variant === 'player') {
      // Explorer ivory scarf & amber straps
      px(ctx, '#FEF3C7', 9, 17 + bob, 10, 2);
      px(ctx, themes.bag, 9, 19 + bob, 2, 6);
      px(ctx, themes.bag, 17, 19 + bob, 2, 6);
    }
  } else if (dir === 'up' && themes.bag) {
    px(ctx, K, 9, 18 + bob, 10, 9);
    px(ctx, themes.bag, 10, 19 + bob, 8, 7);
  }

  // Arms
  if (dir === 'down' || dir === 'up') {
    px(ctx, K, 6, 18 + bob + legR, 3, 9);
    px(ctx, themes.jacket, 7, 19 + bob + legR, 2, 6);
    px(ctx, themes.skin, 7, 25 + bob + legR, 2, 2);

    px(ctx, K, 19, 18 + bob + legL, 3, 9);
    px(ctx, themes.jacket, 19, 19 + bob + legL, 2, 6);
    px(ctx, themes.skin, 19, 25 + bob + legL, 2, 2);
  } else {
    px(ctx, K, 12, 19 + bob, 4, 8);
    px(ctx, themes.jacketHi, 13, 19 + bob, 2, 6);
    px(ctx, themes.skin, 13, 25 + bob, 2, 2);
  }

  // Head
  pxEllipse(ctx, themes.skin, 14, 11 + bob, 6.2, 6, K);
  if (dir === 'up') {
    pxEllipse(ctx, themes.hair, 14, 10 + bob, 6.4, 6, K);
  } else {
    px(ctx, themes.skinSh, 9, 14 + bob, 10, 2);
    px(ctx, themes.hair, 8, 6 + bob, 12, 5);
    px(ctx, themes.hair, 8, 9 + bob, 2, 4);
    px(ctx, themes.hair, 18, 9 + bob, 2, 4);

    if (dir === 'down') {
      px(ctx, '#141820', 11, 11 + bob, 2, 3);
      px(ctx, '#FFFFFF', 11, 11 + bob, 1, 1);
      px(ctx, '#141820', 15, 11 + bob, 2, 3);
      px(ctx, '#FFFFFF', 15, 11 + bob, 1, 1);
    } else if (dir === 'right') {
      px(ctx, themes.hair, 8, 6 + bob, 6, 9);
      px(ctx, '#141820', 16, 11 + bob, 2, 3);
      px(ctx, '#FFFFFF', 16, 11 + bob, 1, 1);
    } else if (dir === 'left') {
      px(ctx, themes.hair, 14, 6 + bob, 6, 9);
      px(ctx, '#141820', 10, 11 + bob, 2, 3);
      px(ctx, '#FFFFFF', 10, 11 + bob, 1, 1);
    }
  }

  // Hats & Character Accents
  if (themes.hat) {
    pxEllipse(ctx, themes.hat, 14, 6 + bob, 6.8, 4.2, K);
    px(ctx, themes.hatDark, 8, 8 + bob, 12, 2);
    if (variant === 'player' && dir !== 'up') {
      // Golden explorer star badge on teal cap
      px(ctx, themes.hatAccent, 13, 4 + bob, 2, 4);
      px(ctx, themes.hatAccent, 12, 5 + bob, 4, 2);
    }
    if (variant === 'medic' && dir !== 'up') {
      // Emerald medical cross on white healing visor
      px(ctx, themes.hatAccent, 13, 4 + bob, 2, 4);
      px(ctx, themes.hatAccent, 12, 5 + bob, 4, 2);
    }
  }
  if (variant === 'doyun' && dir === 'down') {
    // Silver glasses
    px(ctx, '#CBD5E1', 10, 11 + bob, 3, 2);
    px(ctx, '#CBD5E1', 15, 11 + bob, 3, 2);
    px(ctx, '#1E293B', 13, 11 + bob, 2, 1);
  }
  if (variant === 'arena_master') {
    // Glowing golden star-visor diadem & starlight cape accents
    px(ctx, '#FACC15', 8, 5 + bob, 12, 2);
    px(ctx, '#38BDF8', 13, 3 + bob, 2, 3);
    px(ctx, '#FACC15', 11, 20 + bob, 6, 2);
    px(ctx, '#38BDF8', 12, 22 + bob, 4, 2);
  }

  return c;
}

// Build 8 Brand-New 100% Original 2-Frame Animated Pixel-Art Creatures (28x28)
function buildMonsterFrames(speciesId: string): [HTMLCanvasElement, HTMLCanvasElement] {
  const frames: [HTMLCanvasElement, HTMLCanvasElement] = [
    makeCanvas(28, 28)[0],
    makeCanvas(28, 28)[0],
  ];
  const K = '#161B24';

  for (let f = 0; f < 2; f++) {
    const ctx = frames[f].getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const bob = f === 1 ? -1 : 0;
    const wag = f === 1 ? 1 : 0;

    if (speciesId === 'leafkit') {
      // 잎새꼬마 (Leafkit): Sprout-eared emerald forest fox with lush maple/leaf bushy tail
      // Big leaf-shaped bushy tail behind right side
      pxEllipse(ctx, '#16A34A', 21, 15 + bob - wag, 5.2, 6.2, K);
      px(ctx, '#4ADE80', 19, 12 + bob - wag, 4, 5);
      px(ctx, '#BEF264', 20, 13 + bob - wag, 2, 4); // leaf midrib vein
      px(ctx, K, 22, 8 + bob - wag, 3, 2);
      px(ctx, '#22C55E', 22, 9 + bob - wag, 2, 2);

      // Compact fox torso + cream fluffy chest ruff
      pxEllipse(ctx, '#22C55E', 13, 19 + bob, 5.5, 4.8, K);
      px(ctx, '#FEF9C3', 9, 16 + bob, 6, 5);
      px(ctx, '#FDE68A', 10, 19 + bob, 4, 2);

      // Tall twin leaf-blade ears
      px(ctx, K, 6, 2 + bob, 4, 8);
      px(ctx, '#15803D', 7, 3 + bob, 2, 6);
      px(ctx, '#86EFAC', 7, 3 + bob, 1, 4);
      px(ctx, K, 16, 2 + bob, 4, 8);
      px(ctx, '#15803D', 17, 3 + bob, 2, 6);
      px(ctx, '#86EFAC', 18, 3 + bob, 1, 4);

      // Fox head with pointed cream cheeks
      pxEllipse(ctx, '#4ADE80', 13, 11 + bob, 6.2, 5, K);
      px(ctx, '#86EFAC', 10, 7 + bob, 5, 2);
      px(ctx, '#FEF9C3', 8, 12 + bob, 10, 3);
      // Warm amber eyes + tiny dark fox nose
      px(ctx, '#B45309', 9, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 9, 10 + bob, 1, 1);
      px(ctx, '#B45309', 15, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 15, 10 + bob, 1, 1);
      px(ctx, K, 12, 12 + bob, 2, 1);

      // Dark forest-green paws
      px(ctx, K, 9, 23, 3, 3);
      px(ctx, '#15803D', 10, 23, 2, 2);
      px(ctx, K, 15, 23, 3, 3);
      px(ctx, '#15803D', 15, 23, 2, 2);
    } else if (speciesId === 'emberpup') {
      // 불꽃치 (Emberpup): Tiny horned fiery salamander-hound with glowing flame crest
      // Blazing torch tail
      px(ctx, K, 19, 13 + bob - wag, 6, 7);
      px(ctx, '#EF4444', 20, 14 + bob - wag, 4, 5);
      px(ctx, '#F97316', 20, 14 + bob - wag, 3, 4);
      px(ctx, '#FDE047', 21, 13 + bob - wag, 2, 3);
      px(ctx, '#FFFFFF', 22, 14 + bob - wag, 1, 1);

      // Sturdy quadruped crimson-orange body + warm gold underbelly
      pxEllipse(ctx, '#DC2626', 14, 18 + bob, 6.5, 5, K);
      px(ctx, '#F97316', 10, 15 + bob, 7, 4);
      px(ctx, '#FDE68A', 9, 19 + bob, 7, 3);

      // Twin ivory little horns
      px(ctx, K, 7, 4 + bob, 3, 5);
      px(ctx, '#FEF3C7', 8, 5 + bob, 1, 3);
      px(ctx, K, 15, 4 + bob, 3, 5);
      px(ctx, '#FEF3C7', 16, 5 + bob, 1, 3);

      // Glowing flame crest down center of head
      px(ctx, K, 10, 2 + bob - wag, 5, 6);
      px(ctx, '#F97316', 11, 3 + bob - wag, 3, 5);
      px(ctx, '#FDE047', 12, 3 + bob - wag, 2, 3);

      // Expressive hound-salamander head & snout
      pxEllipse(ctx, '#EA580C', 12, 11 + bob, 6, 5, K);
      px(ctx, '#FB923C', 9, 8 + bob, 5, 3);
      px(ctx, '#FDE68A', 6, 12 + bob, 5, 3);
      // Bright cyan-teal eyes for vibrant contrast against crimson fur
      px(ctx, '#0284C7', 9, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 9, 10 + bob, 1, 1);
      px(ctx, '#0284C7', 14, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 14, 10 + bob, 1, 1);

      // Dark charcoal claws/paws
      px(ctx, K, 8, 22, 4, 4);
      px(ctx, '#7C2D12', 9, 23, 2, 2);
      px(ctx, K, 16, 22, 4, 4);
      px(ctx, '#7C2D12', 17, 23, 2, 2);
    } else if (speciesId === 'droplette') {
      // 물방울이 (Droplette): Cute round water-spirit otter with crystal bubble on its head
      // Wavy aqua fin tail
      px(ctx, K, 19, 16 + bob, 6, 6);
      px(ctx, '#0284C7', 20, 17 + bob, 4, 4);
      px(ctx, '#7DD3FC', 21, 17 + bob, 2, 2);

      // Chubby aqua body + pearly white tummy
      pxEllipse(ctx, '#0EA5E9', 14, 19 + bob, 6.2, 5.2, K);
      pxEllipse(ctx, '#E0F2FE', 13, 19 + bob, 3.8, 3.6);
      px(ctx, '#FFFFFF', 12, 18 + bob, 2, 2);

      // Floating glistening crystal bubble atop head!
      pxEllipse(ctx, '#38BDF8', 14, 4 + bob - wag, 4.2, 3.6, '#0369A1');
      px(ctx, '#BAE6FD', 12, 2 + bob - wag, 3, 2);
      px(ctx, '#FFFFFF', 12, 2 + bob - wag, 1, 1);

      // Small rounded water-fin ears
      px(ctx, K, 7, 8 + bob, 3, 4);
      px(ctx, '#0369A1', 8, 9 + bob, 2, 2);
      px(ctx, K, 18, 8 + bob, 3, 4);
      px(ctx, '#0369A1', 18, 9 + bob, 2, 2);

      // Round cyan spirit head + rosy blush
      pxEllipse(ctx, '#38BDF8', 14, 12 + bob, 6.4, 5, K);
      px(ctx, '#7DD3FC', 11, 8 + bob, 6, 2);
      px(ctx, '#F472B6', 9, 13 + bob, 2, 1);
      px(ctx, '#F472B6', 17, 13 + bob, 2, 1);
      // Big sparkly dark-navy eyes
      px(ctx, '#0F172A', 10, 11 + bob, 2, 2);
      px(ctx, '#FFFFFF', 10, 11 + bob, 1, 1);
      px(ctx, '#0F172A', 16, 11 + bob, 2, 2);
      px(ctx, '#FFFFFF', 16, 11 + bob, 1, 1);
      // Tiny smile
      px(ctx, '#0369A1', 13, 13 + bob, 2, 1);

      // Webbed navy flipper feet
      px(ctx, K, 9, 23, 4, 3);
      px(ctx, '#0369A1', 10, 23, 2, 2);
      px(ctx, K, 15, 23, 4, 3);
      px(ctx, '#0369A1', 16, 23, 2, 2);
    } else if (speciesId === 'sparklynx') {
      // 찌릿냥 (Sparklynx): Sleek cobalt & electric-gold lynx cub with tufted ears & forked tail
      // Twin-prong electric tail
      px(ctx, K, 19, 11 + bob - wag, 6, 9);
      px(ctx, '#FACC15', 20, 12 + bob - wag, 4, 3);
      px(ctx, '#38BDF8', 22, 10 + bob - wag, 3, 3);
      px(ctx, '#1D4ED8', 19, 16 + bob - wag, 3, 4);

      // Sleek cobalt lynx body with crisp white ruff
      pxEllipse(ctx, '#1D4ED8', 13, 18 + bob, 5.5, 5, K);
      px(ctx, '#F8FAFC', 9, 15 + bob, 7, 4);
      px(ctx, '#FACC15', 11, 18 + bob, 4, 2);

      // Tufted lynx ears with electric gold tips
      px(ctx, K, 7, 2 + bob, 4, 7);
      px(ctx, '#1E3A8A', 8, 5 + bob, 2, 4);
      px(ctx, '#FACC15', 8, 3 + bob, 2, 2);
      px(ctx, K, 16, 2 + bob, 4, 7);
      px(ctx, '#1E3A8A', 17, 5 + bob, 2, 4);
      px(ctx, '#FACC15', 17, 3 + bob, 2, 2);

      // Feline head with cyan star-mark on forehead
      pxEllipse(ctx, '#2563EB', 13, 11 + bob, 6, 5, K);
      px(ctx, '#60A5FA', 10, 7 + bob, 6, 2);
      px(ctx, '#38BDF8', 12, 7 + bob, 2, 2); // forehead spark star
      px(ctx, '#F8FAFC', 9, 12 + bob, 8, 3);
      // Sharp golden lynx eyes
      px(ctx, '#FACC15', 9, 10 + bob, 3, 2);
      px(ctx, K, 10, 10 + bob, 1, 2);
      px(ctx, '#FACC15', 15, 10 + bob, 3, 2);
      px(ctx, K, 16, 10 + bob, 1, 2);

      // Agile lynx paws
      px(ctx, K, 9, 23, 3, 3);
      px(ctx, '#FACC15', 10, 23, 2, 2);
      px(ctx, K, 15, 23, 3, 3);
      px(ctx, '#FACC15', 15, 23, 2, 2);
    } else if (speciesId === 'zephywing') {
      // 바람새 (Zephywing): Graceful sky-teal & pearl-white ribbon-tailed swallow
      const flap = f === 1 ? -2 : 1;
      // Sweeping ribbon tail feathers
      px(ctx, K, 19, 17 + bob, 7, 4);
      px(ctx, '#0EA5E9', 20, 18 + bob, 5, 2);
      px(ctx, '#99F6E4', 22, 16 + bob + wag, 4, 2);

      // Aerodynamic pearl-white & teal body
      pxEllipse(ctx, '#F8FAFC', 14, 17 + bob, 6.2, 4.8, K);
      px(ctx, '#0D9488', 12, 13 + bob, 7, 5);
      // Flapping wing with mint feather tips
      px(ctx, K, 13, 12 + flap, 8, 6);
      px(ctx, '#14B8A6', 14, 13 + flap, 6, 4);
      px(ctx, '#CCFBF1', 16, 14 + flap, 3, 2);

      // Head with stylish wind-crest plume
      pxEllipse(ctx, '#0D9488', 10, 10 + bob, 4.8, 4.5, K);
      px(ctx, '#99F6E4', 11, 5 + bob, 5, 3); // flowing crest
      px(ctx, '#F8FAFC', 7, 10 + bob, 5, 3);
      // Golden beak
      px(ctx, K, 4, 10 + bob, 4, 3);
      px(ctx, '#FACC15', 5, 11 + bob, 2, 2);
      // Bright amber eye
      px(ctx, '#0F172A', 8, 9 + bob, 2, 2);
      px(ctx, '#FFFFFF', 8, 9 + bob, 1, 1);

      // Slender amber legs
      px(ctx, '#D97706', 12, 22, 1, 4);
      px(ctx, '#D97706', 16, 22, 1, 4);
    } else if (speciesId === 'pebblin') {
      // 돌멩구 (Pebblin): Chubby mossy-granite golem cub with glowing turquoise forehead rune
      // Heavy granite boulder shell
      pxEllipse(ctx, '#57534E', 14, 16 + bob, 7.5, 6.8, K);
      px(ctx, '#78716C', 9, 10 + bob, 10, 6);
      px(ctx, '#A8A29E', 10, 9 + bob, 6, 3);
      // Fresh green moss cap on left shoulder
      px(ctx, '#15803D', 7, 10 + bob, 4, 4);
      px(ctx, '#4ADE80', 8, 10 + bob, 2, 2);

      // Glowing turquoise diamond rune embedded in forehead
      px(ctx, K, 12, 7 + bob, 4, 5);
      px(ctx, '#06B6D4', 13, 8 + bob, 2, 3);
      px(ctx, '#A5F3FC', 13, 8 + bob, 1, 1);

      // Recessed dark face slot with warm glowing amber eyes
      px(ctx, '#1C1917', 9, 14 + bob, 10, 4);
      px(ctx, '#FBBF24', 10, 15 + bob, 2, 2);
      px(ctx, '#FEF3C7', 10, 15 + bob, 1, 1);
      px(ctx, '#FBBF24', 16, 15 + bob, 2, 2);
      px(ctx, '#FEF3C7', 16, 15 + bob, 1, 1);

      // Chunky granite paws
      px(ctx, K, 7, 22, 5, 4);
      px(ctx, '#78716C', 8, 23, 3, 2);
      px(ctx, K, 16, 22, 5, 4);
      px(ctx, '#78716C', 17, 23, 3, 2);
    } else if (speciesId === 'luminoth') {
      // 별빛나방 (Luminoth): Ethereal lavender & star-gold luna-moth spirit
      const wingY = f === 1 ? -2 : 1;
      // Wide scalloped luna-moth wings (left & right)
      pxEllipse(ctx, '#A855F7', 6, 14 + wingY, 5, 6.5, K);
      px(ctx, '#E9D5FF', 4, 11 + wingY, 4, 4);
      px(ctx, '#FACC15', 5, 14 + wingY, 2, 3); // golden crescent wing spot

      pxEllipse(ctx, '#A855F7', 22, 14 + wingY, 5, 6.5, K);
      px(ctx, '#E9D5FF', 20, 11 + wingY, 4, 4);
      px(ctx, '#FACC15', 21, 14 + wingY, 2, 3);

      // Twinkling stardust pixels
      px(ctx, '#FEF08A', 3, 6 + wag, 2, 2);
      px(ctx, '#38BDF8', 23, 7 - wag, 2, 2);

      // Feathered golden antennae
      px(ctx, '#FACC15', 10, 4 + bob, 2, 4);
      px(ctx, '#FACC15', 16, 4 + bob, 2, 4);
      px(ctx, '#FEF08A', 9, 4 + bob, 1, 2);
      px(ctx, '#FEF08A', 18, 4 + bob, 1, 2);

      // Fluffy pearl-cream moth body
      pxEllipse(ctx, '#FAF5FF', 14, 15 + bob, 4.8, 5.8, K);
      px(ctx, '#DDD6FE', 11, 17 + bob, 6, 3);
      // Big starry indigo eyes
      px(ctx, '#312E81', 11, 12 + bob, 2, 3);
      px(ctx, '#FFFFFF', 11, 12 + bob, 1, 1);
      px(ctx, '#312E81', 15, 12 + bob, 2, 3);
      px(ctx, '#FFFFFF', 15, 12 + bob, 1, 1);
    } else {
      // 그림자키 (Shadowkit): Playful midnight-indigo wisp-ferret with glowing crescent mark
      // Swirling smoky shadow tail
      px(ctx, K, 18, 10 + bob - wag, 6, 10);
      px(ctx, '#4C1D95', 19, 11 + bob - wag, 4, 8);
      px(ctx, '#C084FC', 20, 11 + bob - wag, 2, 3);

      // Sleek midnight-indigo body + silver scarf ruff
      pxEllipse(ctx, '#312E81', 13, 18 + bob, 5.2, 5.2, K);
      px(ctx, '#E2E8F0', 10, 15 + bob, 6, 4);

      // Rounded ferret-fox ears
      px(ctx, K, 8, 4 + bob, 4, 5);
      px(ctx, '#6D28D9', 9, 5 + bob, 2, 3);
      px(ctx, K, 16, 4 + bob, 4, 5);
      px(ctx, '#6D28D9', 17, 5 + bob, 2, 3);

      // Head with pale-gold crescent mark
      pxEllipse(ctx, '#3730A3', 14, 10 + bob, 6, 5, K);
      px(ctx, '#FDE047', 13, 7 + bob, 2, 2); // crescent charm
      px(ctx, '#3730A3', 14, 7 + bob, 1, 1);
      px(ctx, '#F1F5F9', 10, 11 + bob, 8, 3);
      // Mischievous golden eyes
      px(ctx, '#FACC15', 10, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 10, 10 + bob, 1, 1);
      px(ctx, '#FACC15', 16, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 16, 10 + bob, 1, 1);

      px(ctx, K, 10, 23, 3, 3);
      px(ctx, '#4C1D95', 11, 23, 2, 2);
      px(ctx, K, 15, 23, 3, 3);
      px(ctx, '#4C1D95', 15, 23, 2, 2);
    }
  }
  return frames;
}

// Build Original 2.5D Emerald-Cyan Dome Healing Station (160x144) — NO red dome, NO Poké Ball!
function buildHealingStation(): HTMLCanvasElement {
  const W = 160;
  const H = 144;
  const [c, ctx] = makeCanvas(W, H);
  const K = '#121822';

  px(ctx, 'rgba(12, 18, 28, 0.32)', 8, H - 14, W - 16, 14);

  // Clean pearl-silver 2.5D facade
  px(ctx, K, 10, 56, W - 20, 78);
  px(ctx, '#E6F4F1', 12, 58, W - 24, 74);
  px(ctx, '#C2DDD7', 12, 118, W - 24, 14);
  px(ctx, '#8FB5AE', 12, 58, W - 24, 6);

  // Brushed teal-slate side pillars
  px(ctx, '#134E4A', 14, 58, 12, 74);
  px(ctx, '#2DD4BF', 16, 58, 4, 74);
  px(ctx, '#134E4A', W - 26, 58, 12, 74);
  px(ctx, '#2DD4BF', W - 24, 58, 4, 74);

  // Illuminated side atrium windows
  const drawWindow = (wx: number) => {
    px(ctx, K, wx, 74, 24, 34);
    px(ctx, '#2DD4BF', wx + 2, 76, 20, 30);
    px(ctx, '#CCFBF1', wx + 4, 78, 6, 24);
    px(ctx, '#0D9488', wx + 2, 98, 20, 8);
  };
  drawWindow(32);
  drawWindow(W - 56);

  // Automatic Sliding Glass Doors (Center, x=62..98)
  px(ctx, K, 62, 72, 36, 60);
  px(ctx, '#0F172A', 64, 74, 32, 58);
  px(ctx, '#2DD4BF', 66, 76, 13, 54);
  px(ctx, '#2DD4BF', 81, 76, 13, 54);
  px(ctx, '#ECFEFF', 68, 78, 4, 48);
  px(ctx, '#ECFEFF', 83, 78, 4, 48);
  px(ctx, '#A7F3D0', 66, 128, 28, 4);

  // Fresh 2.5D Curved Emerald-Teal Dome Roof
  for (let y = 10; y <= 58; y++) {
    const t = (y - 10) / 48;
    const halfSpan = Math.round(28 + Math.sin(t * Math.PI * 0.5) * 46);
    const xStart = 80 - halfSpan;
    const width = halfSpan * 2;
    px(ctx, K, xStart - 2, y, width + 4, 1);
    if (y > 12 && y < 56) {
      const shade = y < 22 ? '#2DD4BF' : y < 40 ? '#0D9488' : '#0F766E';
      px(ctx, shade, xStart, y, width, 1);
      const hiSpan = Math.round(width * 0.34);
      if (y < 48) {
        px(ctx, '#5EEAD4', xStart + 8, y, hiSpan, 1);
      }
      if (y > 16) {
        for (let r = -2; r <= 2; r++) {
          const rx = 80 + Math.round(r * (width * 0.19));
          px(ctx, '#115E59', rx, y, 1, 1);
        }
      }
    }
  }

  // Steel canopy trim
  px(ctx, K, 4, 54, W - 8, 8);
  px(ctx, '#334155', 6, 55, W - 12, 6);
  px(ctx, '#99F6E4', 6, 55, W - 12, 2);

  // Glowing Emerald-Cyan Medical Cross & Star Crest centered above door
  px(ctx, K, 64, 32, 32, 26);
  px(ctx, '#0F172A', 66, 34, 28, 22);
  px(ctx, '#14B8A6', 67, 35, 26, 20);
  px(ctx, '#042F2E', 69, 37, 22, 16);
  // Crisp glowing cyan-white medical cross + center star pixel
  px(ctx, '#5EEAD4', 77, 38, 6, 14);
  px(ctx, '#5EEAD4', 73, 42, 14, 6);
  px(ctx, '#FFFFFF', 78, 39, 4, 12);
  px(ctx, '#FFFFFF', 74, 43, 12, 4);
  px(ctx, '#38BDF8', 79, 44, 2, 2);

  return c;
}

// Build 2.5D Urban Tower / Starlight Café Building (128x160)
function buildUrbanBuilding(variant: 'tower' | 'cafe'): HTMLCanvasElement {
  const W = 128;
  const H = 160;
  const [c, ctx] = makeCanvas(W, H);
  const K = '#11161F';

  px(ctx, 'rgba(10, 15, 24, 0.35)', 4, H - 12, W - 8, 12);

  const wallBase = variant === 'tower' ? '#52627A' : '#8C6D56';
  const wallShade = variant === 'tower' ? '#394659' : '#694F3D';
  const roofTop = variant === 'tower' ? '#2A3445' : '#4A362A';

  px(ctx, K, 4, 10, W - 8, H - 16);
  px(ctx, roofTop, 6, 12, W - 12, 20);
  px(ctx, '#7B8FA8', 8, 14, W - 16, 3);
  px(ctx, K, 6, 32, W - 12, 2);

  px(ctx, wallBase, 6, 34, W - 12, H - 42);
  px(ctx, wallShade, W - 26, 34, 20, H - 42);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = 14 + col * 26;
      const wy = 42 + row * 22;
      px(ctx, K, wx, wy, 18, 14);
      const lit = (row + col) % 2 === 0;
      px(ctx, lit ? '#FDE68A' : '#38BDF8', wx + 2, wy + 2, 14, 10);
      px(ctx, '#FFFFFF', wx + 3, wy + 3, 4, 6);
    }
  }

  if (variant === 'cafe') {
    px(ctx, K, 10, 110, W - 20, 42);
    px(ctx, '#2E231D', 12, 112, W - 24, 38);
    for (let x = 8; x < W - 8; x += 8) {
      px(ctx, (x / 8) % 2 === 0 ? '#0D9488' : '#FEF3C7', x, 106, 8, 10);
    }
    px(ctx, K, 8, 105, W - 16, 2);
    px(ctx, K, 8, 116, W - 16, 2);
    px(ctx, '#38BDF8', 16, 122, 42, 24);
    px(ctx, '#E0F2FE', 20, 124, 10, 18);
    px(ctx, K, 66, 118, 28, 34);
    px(ctx, '#92400E', 68, 120, 24, 30);
    px(ctx, '#BAE6FD', 72, 124, 16, 16);
    px(ctx, '#FACC15', 86, 136, 3, 3);
    px(ctx, '#FEF08A', 68, 148, 24, 4);
  } else {
    px(ctx, K, 14, 114, W - 28, 38);
    px(ctx, '#1E293B', 16, 116, W - 32, 34);
    px(ctx, '#38BDF8', 46, 120, 36, 30);
    px(ctx, '#E0F2FE', 50, 124, 10, 24);
    px(ctx, '#0F172A', 22, 104, W - 44, 10);
    px(ctx, '#38BDF8', 26, 107, W - 52, 4);
  }

  return c;
}

// Build Original 2.5D Indigo-Amber Item Shop (160x144, w:5 h:4, door at x+2 -> px 62..98)
function buildItemShop(): HTMLCanvasElement {
  const W = 160;
  const H = 144;
  const [c, ctx] = makeCanvas(W, H);
  const K = '#121822';

  px(ctx, 'rgba(12, 18, 28, 0.32)', 8, H - 14, W - 16, 14);

  px(ctx, K, 10, 56, W - 20, 78);
  px(ctx, '#E2E8F0', 12, 58, W - 24, 74);
  px(ctx, '#CBD5E1', 12, 118, W - 24, 14);
  px(ctx, '#94A3B8', 12, 58, W - 24, 6);

  // Royal indigo columns
  px(ctx, '#312E81', 14, 58, 12, 74);
  px(ctx, '#6366F1', 16, 58, 4, 74);
  px(ctx, '#312E81', W - 26, 58, 12, 74);
  px(ctx, '#6366F1', W - 24, 58, 4, 74);

  // Storefront merchandise display windows
  const drawShopWindow = (wx: number) => {
    px(ctx, K, wx, 74, 24, 34);
    px(ctx, '#E0E7FF', wx + 2, 76, 20, 30);
    px(ctx, '#818CF8', wx + 2, 92, 20, 14);
    px(ctx, '#38BDF8', wx + 5, 82, 4, 4);
    px(ctx, '#FACC15', wx + 11, 82, 4, 4);
    px(ctx, '#A855F7', wx + 16, 82, 4, 4);
    px(ctx, '#22C55E', wx + 6, 94, 5, 5);
    px(ctx, '#FFFFFF', wx + 14, 94, 5, 5);
  };
  drawShopWindow(32);
  drawShopWindow(W - 56);

  // Automatic Sliding Glass Doors
  px(ctx, K, 62, 72, 36, 60);
  px(ctx, '#1E293B', 64, 74, 32, 58);
  px(ctx, '#818CF8', 66, 76, 13, 54);
  px(ctx, '#818CF8', 81, 76, 13, 54);
  px(ctx, '#EEF2FF', 68, 78, 4, 48);
  px(ctx, '#EEF2FF', 83, 78, 4, 48);
  px(ctx, '#FEF08A', 66, 128, 28, 4);

  // Curved Indigo-Violet Roof
  for (let y = 14; y <= 58; y++) {
    const t = (y - 14) / 44;
    const halfSpan = Math.round(32 + Math.sin(t * Math.PI * 0.5) * 42);
    const xStart = 80 - halfSpan;
    const width = halfSpan * 2;
    px(ctx, K, xStart - 2, y, width + 4, 1);
    if (y > 16 && y < 56) {
      const shade = y < 26 ? '#6366F1' : y < 42 ? '#4338CA' : '#312E81';
      px(ctx, shade, xStart, y, width, 1);
      if (y < 46) {
        px(ctx, '#A5B4FC', xStart + 8, y, Math.round(width * 0.3), 1);
      }
    }
  }

  // Canopy trim
  px(ctx, K, 4, 54, W - 8, 8);
  px(ctx, '#312E81', 6, 55, W - 12, 6);
  px(ctx, '#FACC15', 6, 55, W - 12, 2);

  // Crisp "SHOP" Marquee Sign centered above entrance
  px(ctx, K, 54, 34, 52, 22);
  px(ctx, '#FEF3C7', 56, 36, 48, 18);
  px(ctx, '#312E81', 58, 38, 44, 14);
  // S
  px(ctx, '#FACC15', 62, 41, 6, 2);
  px(ctx, '#FACC15', 62, 43, 2, 2);
  px(ctx, '#FACC15', 62, 44, 6, 2);
  px(ctx, '#FACC15', 66, 46, 2, 2);
  px(ctx, '#FACC15', 62, 47, 6, 2);
  // H
  px(ctx, '#FACC15', 71, 41, 2, 8);
  px(ctx, '#FACC15', 77, 41, 2, 8);
  px(ctx, '#FACC15', 73, 44, 4, 2);
  // O
  px(ctx, '#FACC15', 82, 41, 6, 2);
  px(ctx, '#FACC15', 82, 47, 6, 2);
  px(ctx, '#FACC15', 82, 43, 2, 4);
  px(ctx, '#FACC15', 86, 43, 2, 4);
  // P
  px(ctx, '#FACC15', 91, 41, 2, 8);
  px(ctx, '#FACC15', 93, 41, 4, 2);
  px(ctx, '#FACC15', 96, 43, 2, 2);
  px(ctx, '#FACC15', 93, 45, 4, 2);

  return c;
}

// Build 2.5D Cozy Residential House (128x144, w:4 h:4, door at x+2 -> px 66..94)
function buildResidentialHouse(): HTMLCanvasElement {
  const W = 128;
  const H = 144;
  const [c, ctx] = makeCanvas(W, H);
  const K = '#161B24';

  px(ctx, 'rgba(12, 18, 28, 0.34)', 6, H - 12, W - 12, 12);

  px(ctx, K, 20, 6, 16, 28);
  px(ctx, '#9A3412', 22, 8, 12, 24);
  px(ctx, '#C2410C', 22, 8, 5, 24);
  px(ctx, '#7C2D12', 18, 6, 20, 4);

  px(ctx, K, 10, 56, W - 20, 78);
  px(ctx, '#F1E7D6', 12, 58, W - 24, 74);
  px(ctx, '#D8C9B0', W - 26, 58, 14, 74);
  px(ctx, '#B8A68C', 12, 120, W - 24, 12);
  px(ctx, '#8A7B67', 12, 58, W - 24, 6);

  px(ctx, '#6B4423', 12, 58, 5, 74);
  px(ctx, '#6B4423', W - 17, 58, 5, 74);
  px(ctx, '#6B4423', 12, 88, W - 24, 4);

  px(ctx, K, 22, 72, 30, 26);
  px(ctx, '#FEF08A', 24, 74, 26, 22);
  px(ctx, '#FDE047', 24, 86, 26, 10);
  px(ctx, '#6B4423', 36, 74, 2, 22);
  px(ctx, '#6B4423', 24, 84, 26, 2);

  px(ctx, K, 20, 98, 34, 10);
  px(ctx, '#78350F', 22, 100, 30, 6);
  px(ctx, '#22C55E', 23, 96, 28, 5);
  px(ctx, '#F43F5E', 26, 95, 4, 4);
  px(ctx, '#FACC15', 35, 95, 4, 4);
  px(ctx, '#F43F5E', 43, 95, 4, 4);

  px(ctx, K, 66, 84, 28, 48);
  px(ctx, '#7C4A26', 68, 86, 24, 44);
  px(ctx, '#9A5E34', 70, 88, 20, 40);
  px(ctx, '#FEF08A', 73, 92, 14, 12);
  px(ctx, '#7C4A26', 79, 92, 2, 12);
  px(ctx, '#FACC15', 86, 112, 3, 4);
  px(ctx, '#FEF08A', 68, 128, 24, 4);

  for (let y = 14; y <= 58; y++) {
    const t = (y - 14) / 44;
    const inset = Math.round((1 - t) * 18);
    const xStart = 4 + inset;
    const width = W - 8 - inset * 2;
    px(ctx, K, xStart - 2, y, width + 4, 1);
    if (y > 16 && y < 56) {
      const shingle = y % 6 === 0 ? '#9A3412' : y < 30 ? '#EA580C' : '#C2410C';
      px(ctx, shingle, xStart, y, width, 1);
      if (y < 48) {
        px(ctx, '#FB923C', xStart + 6, y, Math.round(width * 0.28), 1);
      }
    }
  }
  px(ctx, K, 2, 56, W - 4, 6);
  px(ctx, '#7C2D12', 4, 57, W - 8, 4);

  return c;
}

// Build Grand 2.5D Astral Arena Stadium (224x180, w:7 h:5, centered door at tile x+3 -> px 96..128)
function buildAstralArena(): HTMLCanvasElement {
  const W = 224;
  const H = 180;
  const [c, ctx] = makeCanvas(W, H);
  const K = '#0B0F17';

  px(ctx, 'rgba(8, 12, 20, 0.38)', 8, H - 14, W - 16, 14);

  // Monumental deep sapphire & steel stadium facade
  px(ctx, K, 8, 56, W - 16, 112);
  px(ctx, '#23324D', 10, 58, W - 20, 108);
  px(ctx, '#182338', 10, 148, W - 20, 18);
  px(ctx, '#0F172A', 10, 58, W - 20, 8);

  const pillarXs = [16, 48, W - 62, W - 30];
  for (const pxPos of pillarXs) {
    px(ctx, K, pxPos, 58, 14, 108);
    px(ctx, '#3B4D6B', pxPos + 2, 60, 10, 104);
    px(ctx, '#64748B', pxPos + 4, 60, 3, 104);
    px(ctx, '#FACC15', pxPos + 2, 62, 10, 3);
    px(ctx, '#FACC15', pxPos + 2, 152, 10, 3);
  }

  // Radiant Starlight Banners on left & right wings
  const drawBanner = (bx: number) => {
    px(ctx, K, bx, 72, 18, 62);
    px(ctx, '#0284C7', bx + 2, 74, 14, 58);
    px(ctx, '#38BDF8', bx + 4, 76, 10, 50);
    // 4-point Astral Star emblem inside banner
    px(ctx, '#FACC15', bx + 8, 86, 2, 14);
    px(ctx, '#FACC15', bx + 5, 92, 8, 2);
    px(ctx, '#FEF08A', bx + 7, 90, 4, 6);
  };
  drawBanner(30);
  drawBanner(W - 48);

  const drawArenaWindow = (wx: number) => {
    px(ctx, K, wx, 80, 22, 46);
    px(ctx, '#0F172A', wx + 2, 82, 18, 42);
    px(ctx, '#FACC15', wx + 4, 84, 14, 16);
    px(ctx, '#38BDF8', wx + 4, 104, 14, 18);
    px(ctx, '#FFFFFF', wx + 6, 86, 4, 12);
    px(ctx, '#E0F2FE', wx + 6, 106, 4, 14);
  };
  drawArenaWindow(66);
  drawArenaWindow(W - 88);

  // Grand Center Portal Arch & Automatic Double Doors (aligned to tile x+3 -> px 96..128)
  px(ctx, K, 90, 74, 44, 92);
  px(ctx, '#FACC15', 92, 76, 40, 88);
  px(ctx, '#0F172A', 95, 80, 34, 84);
  px(ctx, '#38BDF8', 97, 84, 14, 76);
  px(ctx, '#38BDF8', 113, 84, 14, 76);
  px(ctx, '#E0F2FE', 99, 86, 4, 68);
  px(ctx, '#E0F2FE', 115, 86, 4, 68);
  px(ctx, '#FEF08A', 97, 158, 30, 6);

  // Sweeping 2.5D Stadium Arena Dome
  for (let y = 10; y <= 58; y++) {
    const t = (y - 10) / 48;
    const halfSpan = Math.round(48 + Math.sin(t * Math.PI * 0.5) * 60);
    const xStart = Math.round(W / 2) - halfSpan;
    const width = halfSpan * 2;
    px(ctx, K, xStart - 2, y, width + 4, 1);
    if (y > 12 && y < 56) {
      const shade = y < 22 ? '#334155' : y < 40 ? '#1E293B' : '#0F172A';
      px(ctx, shade, xStart, y, width, 1);
      if (y === 24 || y === 42) {
        px(ctx, '#38BDF8', xStart + 4, y, width - 8, 2);
      }
      if (y < 46) {
        px(ctx, '#475569', xStart + 10, y, Math.round(width * 0.25), 1);
      }
    }
  }

  px(ctx, K, 2, 52, W - 4, 10);
  px(ctx, '#CA8A04', 4, 53, W - 8, 8);
  px(ctx, '#FACC15', 4, 53, W - 8, 3);

  // Illuminated "ARENA" Marquee Crest with Glowing Astral Star (NO Poké Ball!)
  px(ctx, K, 62, 24, 100, 32);
  px(ctx, '#FACC15', 64, 26, 96, 28);
  px(ctx, '#0F172A', 67, 29, 90, 22);

  // Glowing 4-point Astral Star emblem left of lettering
  px(ctx, '#38BDF8', 75, 33, 2, 14);
  px(ctx, '#38BDF8', 69, 39, 14, 2);
  px(ctx, '#FACC15', 73, 37, 6, 6);
  px(ctx, '#FFFFFF', 75, 39, 2, 2);

  // Crisp pixel "ARENA" lettering in electric gold
  // A
  px(ctx, '#FACC15', 89, 34, 6, 2);
  px(ctx, '#FACC15', 88, 36, 2, 10);
  px(ctx, '#FACC15', 94, 36, 2, 10);
  px(ctx, '#FACC15', 90, 40, 4, 2);
  // R
  px(ctx, '#FACC15', 99, 34, 2, 12);
  px(ctx, '#FACC15', 101, 34, 5, 2);
  px(ctx, '#FACC15', 105, 36, 2, 4);
  px(ctx, '#FACC15', 101, 40, 4, 2);
  px(ctx, '#FACC15', 104, 42, 2, 4);
  // E
  px(ctx, '#FACC15', 110, 34, 2, 12);
  px(ctx, '#FACC15', 112, 34, 6, 2);
  px(ctx, '#FACC15', 112, 39, 5, 2);
  px(ctx, '#FACC15', 112, 44, 6, 2);
  // N
  px(ctx, '#FACC15', 121, 34, 2, 12);
  px(ctx, '#FACC15', 123, 36, 2, 3);
  px(ctx, '#FACC15', 125, 39, 2, 3);
  px(ctx, '#FACC15', 127, 34, 2, 12);
  // A
  px(ctx, '#FACC15', 133, 34, 6, 2);
  px(ctx, '#FACC15', 132, 36, 2, 10);
  px(ctx, '#FACC15', 138, 36, 2, 10);
  px(ctx, '#FACC15', 134, 40, 4, 2);

  return c;
}

// Build 2.5D Detailed Deciduous Park Tree (56x72)
function buildParkTree(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(56, 72);
  const K = '#12241A';

  px(ctx, 'rgba(10, 18, 14, 0.32)', 10, 62, 36, 8);
  px(ctx, K, 21, 44, 14, 22);
  px(ctx, '#6E472D', 23, 45, 10, 20);
  px(ctx, '#946240', 24, 46, 4, 18);

  pxEllipse(ctx, '#1E5436', 28, 34, 22, 16, K);
  pxEllipse(ctx, '#2E784B', 20, 30, 14, 12, K);
  pxEllipse(ctx, '#2E784B', 36, 30, 14, 12, K);
  pxEllipse(ctx, '#449C62', 28, 22, 17, 14, K);
  pxEllipse(ctx, '#64C27D', 24, 16, 10, 7);
  px(ctx, '#8AE099', 20, 13, 6, 3);

  return c;
}

function buildCaveCrystal(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 44);
  const K = '#0F172A';
  px(ctx, 'rgba(56, 189, 248, 0.25)', 2, 26, 28, 16);
  px(ctx, K, 11, 4, 10, 34);
  px(ctx, '#0284C7', 12, 6, 8, 30);
  px(ctx, '#38BDF8', 13, 8, 4, 24);
  px(ctx, '#E0F2FE', 14, 10, 2, 12);
  px(ctx, K, 5, 16, 7, 20);
  px(ctx, '#38BDF8', 6, 18, 5, 16);
  px(ctx, K, 20, 18, 7, 18);
  px(ctx, '#0EA5E9', 21, 20, 5, 14);
  return c;
}

export interface SpriteBank {
  player: Record<Direction, [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement]>;
  npcs: Record<
    | 'doyun'
    | 'sora'
    | 'medic'
    | 'barista'
    | 'clerk'
    | 'yuna'
    | 'citizen'
    | 'elder'
    | 'mom'
    | 'arena_master',
    HTMLCanvasElement
  >;
  monsters: Record<string, [HTMLCanvasElement, HTMLCanvasElement]>;
  healstation: HTMLCanvasElement;
  itemshop: HTMLCanvasElement;
  residentialHouse: HTMLCanvasElement;
  astralArena: HTMLCanvasElement;
  cityTower: HTMLCanvasElement;
  cafeBoutique: HTMLCanvasElement;
  tree: HTMLCanvasElement;
  caveCrystal: HTMLCanvasElement;
  icons: {
    captureCube: string;
    potion: string;
    superPotion: string;
    starGelato: string;
    bag: string;
    arenaCrest: string;
  };
}

let cachedSprites: SpriteBank | null = null;

export function getGen5Sprites(): SpriteBank {
  if (cachedSprites) return cachedSprites;

  const makeDirFrames = (d: Direction): [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement] => [
    buildCharacterFrame(d, 0, 'player'),
    buildCharacterFrame(d, 1, 'player'),
    buildCharacterFrame(d, 2, 'player'),
  ];

  const makeSvg = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

  cachedSprites = {
    player: {
      down: makeDirFrames('down'),
      up: makeDirFrames('up'),
      left: makeDirFrames('left'),
      right: makeDirFrames('right'),
    },
    npcs: {
      doyun: buildCharacterFrame('down', 0, 'doyun'),
      sora: buildCharacterFrame('down', 0, 'sora'),
      medic: buildCharacterFrame('down', 0, 'medic'),
      barista: buildCharacterFrame('down', 0, 'barista'),
      clerk: buildCharacterFrame('right', 0, 'clerk'),
      yuna: buildCharacterFrame('down', 0, 'yuna'),
      citizen: buildCharacterFrame('down', 0, 'citizen'),
      elder: buildCharacterFrame('down', 0, 'elder'),
      mom: buildCharacterFrame('down', 0, 'mom'),
      arena_master: buildCharacterFrame('down', 0, 'arena_master'),
    },
    monsters: {
      leafkit: buildMonsterFrames('leafkit'),
      emberpup: buildMonsterFrames('emberpup'),
      droplette: buildMonsterFrames('droplette'),
      sparklynx: buildMonsterFrames('sparklynx'),
      zephywing: buildMonsterFrames('zephywing'),
      shadowkit: buildMonsterFrames('shadowkit'),
      pebblin: buildMonsterFrames('pebblin'),
      luminoth: buildMonsterFrames('luminoth'),
    },
    healstation: buildHealingStation(),
    itemshop: buildItemShop(),
    residentialHouse: buildResidentialHouse(),
    astralArena: buildAstralArena(),
    cityTower: buildUrbanBuilding('tower'),
    cafeBoutique: buildUrbanBuilding('cafe'),
    tree: buildParkTree(),
    caveCrystal: buildCaveCrystal(),
    icons: {
      bag: makeSvg(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="6" y="10" width="20" height="17" rx="3" fill="#0F766E" stroke="#0B0E14" stroke-width="2"/><path d="M12 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#94A3B8" stroke-width="2.5"/><rect x="10" y="15" width="12" height="6" rx="1" fill="#FACC15" stroke="#0B0E14" stroke-width="1.5"/></svg>`
      ),
      // Original Glowing Cyan-and-Silver Isometric Capture Cube (NO Poké Ball!)
      captureCube: makeSvg(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><polygon points="16,3 28,9.5 28,22.5 16,29 4,22.5 4,9.5" fill="#1E293B" stroke="#0B0E14" stroke-width="2"/><polygon points="16,4.5 26.5,10 16,15.5 5.5,10" fill="#7DD3FC"/><polygon points="5.5,10 16,15.5 16,27.5 5.5,22" fill="#0284C7"/><polygon points="26.5,10 16,15.5 16,27.5 26.5,22" fill="#0F172A"/><polygon points="16,11.5 20.5,15.5 16,19.5 11.5,15.5" fill="#FEF08A" stroke="#0B0E14" stroke-width="1.3"/></svg>`
      ),
      potion: makeSvg(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="13" y="4" width="6" height="4" fill="#2DD4BF" stroke="#0B0E14" stroke-width="1.5"/><path d="M11 8h10l3 7v11H8V15z" fill="#10B981" stroke="#0B0E14" stroke-width="2"/><rect x="11" y="16" width="10" height="5" fill="#ECFDF5"/></svg>`
      ),
      superPotion: makeSvg(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="13" y="4" width="6" height="4" fill="#FACC15" stroke="#0B0E14" stroke-width="1.5"/><path d="M11 8h10l3 7v11H8V15z" fill="#3B82F6" stroke="#0B0E14" stroke-width="2"/><rect x="11" y="16" width="10" height="5" fill="#EFF6FF"/></svg>`
      ),
      starGelato: makeSvg(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><polygon points="10,16 22,16 16,29" fill="#D97706" stroke="#0B0E14" stroke-width="2"/><circle cx="16" cy="12" r="6" fill="#BAE6FD" stroke="#0B0E14" stroke-width="2"/><polygon points="16,7 17.5,10.5 21,11.5 17.5,12.5 16,16 14.5,12.5 11,11.5 14.5,10.5" fill="#FACC15"/></svg>`
      ),
      arenaCrest: makeSvg(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="#172554" stroke="#FACC15" stroke-width="2.5"/><polygon points="16,6 19,13 26,16 19,19 16,26 13,19 6,16 13,13" fill="#38BDF8" stroke="#FEF08A" stroke-width="1.2"/><circle cx="16" cy="16" r="2.5" fill="#FFFFFF"/></svg>`
      ),
    },
  };

  return cachedSprites;
}
