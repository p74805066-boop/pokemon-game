import { Direction } from './types';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

// Helper for crisp integer pixel rects
function px(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Draw a pixel circle/ellipse cleanly without anti-aliasing blur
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

function flipX(src: HTMLCanvasElement): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(src.width, src.height);
  ctx.translate(src.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, 0, 0);
  return c;
}

// Build Gen 5 Trainer Sprite (28x38 crisp DS pixel proportions)
function buildTrainerFrame(
  dir: Direction,
  step: 0 | 1 | 2,
  variant:
    | 'player'
    | 'cheren'
    | 'bianca'
    | 'nurse'
    | 'barista'
    | 'clerk'
    | 'hilda'
    | 'citizen'
    | 'elder'
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(28, 38);
  const K = '#141820';

  const themes = {
    player: {
      hat: '#D93843',
      hatDark: '#9A1F29',
      hatWhite: '#F4F7FA',
      hair: '#3A2821',
      skin: '#FAD2AE',
      skinSh: '#DDA77C',
      jacket: '#2B62B8',
      jacketHi: '#4A84DB',
      jacketDk: '#1D417A',
      pants: '#2B3442',
      bag: '#8B5A3C',
    },
    hilda: {
      hat: '#F472B6',
      hatDark: '#BE185D',
      hatWhite: '#FFFFFF',
      hair: '#5C3A21',
      skin: '#FCE0C6',
      skinSh: '#E2B48D',
      jacket: '#1E293B',
      jacketHi: '#334155',
      jacketDk: '#0F172A',
      pants: '#3B82F6',
      bag: '#EC4899',
    },
    cheren: {
      hat: '',
      hatDark: '',
      hatWhite: '',
      hair: '#1E2433',
      skin: '#FAD2AE',
      skinSh: '#DDA77C',
      jacket: '#2A437A',
      jacketHi: '#3E5FA6',
      jacketDk: '#1A2B52',
      pants: '#262C38',
      bag: '#334155',
    },
    bianca: {
      hat: '#56B870',
      hatDark: '#35874B',
      hatWhite: '#F4F7FA',
      hair: '#F2C94C',
      skin: '#FCE0C6',
      skinSh: '#E2B48D',
      jacket: '#E87448',
      jacketHi: '#F5966E',
      jacketDk: '#B84E28',
      pants: '#F1F5F9',
      bag: '#D97706',
    },
    nurse: {
      hat: '#FFFFFF',
      hatDark: '#CBD5E1',
      hatWhite: '#E6455E',
      hair: '#F472B6',
      skin: '#FCE0C6',
      skinSh: '#E2B48D',
      jacket: '#FFFFFF',
      jacketHi: '#F8FAFC',
      jacketDk: '#CBD5E1',
      pants: '#F472B6',
      bag: '',
    },
    barista: {
      hat: '#3E2723',
      hatDark: '#1E120F',
      hatWhite: '#D4A373',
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
      hat: '#2563EB',
      hatDark: '#1E40AF',
      hatWhite: '#FFFFFF',
      hair: '#334155',
      skin: '#FAD2AE',
      skinSh: '#DDA77C',
      jacket: '#2563EB',
      jacketHi: '#3B82F6',
      jacketDk: '#1D4ED8',
      pants: '#1E293B',
      bag: '',
    },
    citizen: {
      hat: '',
      hatDark: '',
      hatWhite: '',
      hair: '#78350F',
      skin: '#FCE0C6',
      skinSh: '#E2B48D',
      jacket: '#0D9488',
      jacketHi: '#2DD4BF',
      jacketDk: '#115E59',
      pants: '#334155',
      bag: '#F59E0B',
    },
    elder: {
      hat: '#475569',
      hatDark: '#334155',
      hatWhite: '#CBD5E1',
      hair: '#E2E8F0',
      skin: '#F6CCA8',
      skinSh: '#D9A67E',
      jacket: '#7C3AED',
      jacketHi: '#A78BFA',
      jacketDk: '#5B21B6',
      pants: '#1E293B',
      bag: '',
    },
  }[variant];

  const bob = step === 1 ? -1 : 0;
  const legL = step === 1 ? -1 : step === 2 ? 1 : 0;
  const legR = step === 1 ? 1 : step === 2 ? -1 : 0;

  // Legs & Shoes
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

  // Torso / Gen 5 Jacket
  px(ctx, K, 8, 17 + bob, 12, 12);
  px(ctx, themes.jacket, 9, 18 + bob, 10, 10);
  px(ctx, themes.jacketHi, 10, 18 + bob, 4, 8);
  px(ctx, themes.jacketDk, 16, 19 + bob, 3, 8);

  if (dir === 'down') {
    // Shirt collar / zipper detail
    px(ctx, '#F1F5F9', 13, 18 + bob, 2, 9);
    if (variant === 'player') {
      px(ctx, themes.bag, 9, 18 + bob, 2, 7);
      px(ctx, themes.bag, 17, 18 + bob, 2, 7);
    }
  } else if (dir === 'up' && themes.bag) {
    // Backpack on back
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

  // Head (expressive Gen 5 DS proportions)
  pxEllipse(ctx, themes.skin, 14, 11 + bob, 6.2, 6, K);
  if (dir === 'up') {
    pxEllipse(ctx, themes.hair, 14, 10 + bob, 6.4, 6, K);
  } else {
    // Hair & shading
    px(ctx, themes.skinSh, 9, 14 + bob, 10, 2);
    px(ctx, themes.hair, 8, 6 + bob, 12, 5);
    px(ctx, themes.hair, 8, 9 + bob, 2, 4);
    px(ctx, themes.hair, 18, 9 + bob, 2, 4);

    if (dir === 'down') {
      // Crisp Gen 5 eyes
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

  // Hat / Cap / Glasses
  if (themes.hat) {
    pxEllipse(ctx, themes.hat, 14, 6 + bob, 6.8, 4.2, K);
    px(ctx, themes.hatDark, 8, 8 + bob, 12, 2);
    if (variant === 'player' && dir !== 'up') {
      px(ctx, themes.hatWhite, 11, 4 + bob, 6, 3);
      px(ctx, K, 12, 8 + bob, 4, 1);
    }
    if (variant === 'nurse' && dir !== 'up') {
      px(ctx, themes.hatWhite, 13, 4 + bob, 2, 4);
      px(ctx, themes.hatWhite, 12, 5 + bob, 4, 2);
    }
  }
  if (variant === 'cheren' && dir === 'down') {
    // Cheren's signature rectangular glasses
    px(ctx, '#E2E8F0', 10, 11 + bob, 3, 2);
    px(ctx, '#E2E8F0', 15, 11 + bob, 3, 2);
    px(ctx, '#1E293B', 13, 11 + bob, 2, 1);
  }

  return c;
}

// Build Gen 5 Animated Pokemon Pixel Sprites (28x28 native DS pixel precision)
function buildPokemonFrames(speciesId: string): [HTMLCanvasElement, HTMLCanvasElement] {
  const frames: [HTMLCanvasElement, HTMLCanvasElement] = [
    makeCanvas(28, 28)[0],
    makeCanvas(28, 28)[0],
  ];
  const K = '#161B24';

  for (let f = 0; f < 2; f++) {
    const ctx = frames[f].getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const bob = f === 1 ? -1 : 0;

    if (speciesId === 'snivy') {
      // Leaf tail with midrib highlight
      px(ctx, K, 17, 15 + bob, 8, 7);
      px(ctx, '#38A152', 18, 16 + bob, 6, 5);
      px(ctx, '#7BE079', 19, 16 + bob, 4, 3);
      px(ctx, '#BEF264', 20, 17 + bob, 2, 1);
      // Body & cream belly
      pxEllipse(ctx, '#41AD59', 13, 18 + bob, 5, 6, K);
      px(ctx, '#F7F3D6', 10, 16 + bob, 4, 7);
      // Yellow collar wings with golden edge
      px(ctx, K, 7, 12 + bob, 12, 5);
      px(ctx, '#F5C836', 8, 13 + bob, 10, 3);
      px(ctx, '#FEF08A', 9, 13 + bob, 3, 2);
      // Sleek snout head
      pxEllipse(ctx, '#41AD59', 12, 9 + bob, 6.5, 5, K);
      px(ctx, '#7CE07E', 9, 6 + bob, 5, 2);
      px(ctx, '#F7F3D6', 7, 10 + bob, 6, 3);
      // Cool crimson eye with crisp glint
      px(ctx, '#DC2626', 11, 8 + bob, 3, 2);
      px(ctx, '#FFFFFF', 11, 8 + bob, 1, 1);
      // Feet
      px(ctx, K, 10, 23, 3, 3);
      px(ctx, '#41AD59', 11, 23, 2, 2);
      px(ctx, K, 15, 23, 3, 3);
      px(ctx, '#41AD59', 15, 23, 2, 2);
    } else if (speciesId === 'tepig') {
      // Curly orb tail with glowing ember tip
      px(ctx, K, 20, 14 + bob, 5, 5);
      px(ctx, '#EF4444', 21, 15 + bob, 3, 3);
      px(ctx, '#FDE047', 22, 15 + bob, 1, 1);
      // Dark brown hind & orange body
      pxEllipse(ctx, '#EB6B2D', 14, 17 + bob, 7.5, 6, K);
      px(ctx, '#3E2B26', 15, 14 + bob, 5, 8);
      px(ctx, '#FB923C', 10, 15 + bob, 4, 3);
      // Ears
      px(ctx, K, 8, 4 + bob, 4, 6);
      px(ctx, '#3E2B26', 9, 5 + bob, 2, 4);
      px(ctx, K, 14, 4 + bob, 4, 6);
      px(ctx, '#3E2B26', 15, 5 + bob, 2, 4);
      // Head
      pxEllipse(ctx, '#F27435', 12, 11 + bob, 6.5, 5.5, K);
      px(ctx, '#3E2B26', 9, 6 + bob, 6, 3);
      // Gold band + bright red snout
      px(ctx, '#FACC15', 7, 10 + bob, 5, 2);
      px(ctx, K, 6, 11 + bob, 4, 4);
      px(ctx, '#E11D48', 7, 12 + bob, 2, 2);
      px(ctx, '#FDA4AF', 7, 12 + bob, 1, 1);
      // Eye
      px(ctx, K, 11, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 11, 10 + bob, 1, 1);
      // Trotters
      px(ctx, K, 9, 22, 3, 4);
      px(ctx, '#3E2B26', 10, 22, 2, 3);
      px(ctx, K, 16, 22, 3, 4);
      px(ctx, '#3E2B26', 16, 22, 2, 3);
    } else if (speciesId === 'oshawott') {
      // Blue otter tail
      px(ctx, K, 18, 18 + bob, 6, 5);
      px(ctx, '#1E3A8A', 19, 19 + bob, 4, 3);
      // Sky blue body with highlight
      pxEllipse(ctx, '#58A6E8', 14, 18 + bob, 6, 6, K);
      px(ctx, '#93C5FD', 10, 15 + bob, 3, 3);
      // Yellow scalchop shell on chest
      px(ctx, K, 11, 16 + bob, 6, 6);
      px(ctx, '#FDE047', 12, 17 + bob, 4, 4);
      px(ctx, '#FEF9C3', 13, 17 + bob, 2, 2);
      // Dark blue ears
      px(ctx, K, 7, 6 + bob, 4, 4);
      px(ctx, '#1E3A8A', 8, 7 + bob, 2, 2);
      px(ctx, K, 17, 6 + bob, 4, 4);
      px(ctx, '#1E3A8A', 18, 7 + bob, 2, 2);
      // White rounded head + freckles
      pxEllipse(ctx, '#F8FAFC', 14, 10 + bob, 6.5, 5.5, K);
      px(ctx, '#CBD5E1', 9, 11 + bob, 1, 1);
      px(ctx, '#CBD5E1', 18, 11 + bob, 1, 1);
      // Brown oval nose & expressive eyes
      px(ctx, '#92400E', 13, 10 + bob, 3, 2);
      px(ctx, '#B45309', 13, 10 + bob, 1, 1);
      px(ctx, K, 10, 9 + bob, 2, 2);
      px(ctx, '#FFFFFF', 10, 9 + bob, 1, 1);
      px(ctx, K, 17, 9 + bob, 2, 2);
      px(ctx, '#FFFFFF', 17, 9 + bob, 1, 1);
      // Feet
      px(ctx, K, 10, 23, 3, 3);
      px(ctx, '#1E3A8A', 11, 23, 2, 2);
      px(ctx, K, 15, 23, 3, 3);
      px(ctx, '#1E3A8A', 15, 23, 2, 2);
    } else if (speciesId === 'pikachu') {
      // Lightning tail with brown base
      px(ctx, K, 18, 12 + bob, 7, 9);
      px(ctx, '#FAD02C', 19, 13 + bob, 5, 4);
      px(ctx, '#FAD02C', 19, 17 + bob, 3, 3);
      px(ctx, '#92400E', 18, 18 + bob, 2, 2);
      // Body
      pxEllipse(ctx, '#FAD02C', 13, 18 + bob, 5.5, 5.5, K);
      // Ears
      px(ctx, K, 8, 3 + bob, 3, 6);
      px(ctx, '#161B24', 9, 4 + bob, 2, 2);
      px(ctx, '#FAD02C', 9, 6 + bob, 2, 3);
      px(ctx, K, 16, 3 + bob, 3, 6);
      px(ctx, '#161B24', 16, 4 + bob, 2, 2);
      px(ctx, '#FAD02C', 16, 6 + bob, 2, 3);
      // Head
      pxEllipse(ctx, '#FFE047', 13, 11 + bob, 6, 5, K);
      px(ctx, '#EF4444', 8, 12 + bob, 2, 2);
      px(ctx, '#EF4444', 16, 12 + bob, 2, 2);
      px(ctx, K, 10, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 10, 10 + bob, 1, 1);
      px(ctx, K, 15, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 15, 10 + bob, 1, 1);
      // Feet
      px(ctx, K, 10, 23, 3, 3);
      px(ctx, '#FAD02C', 10, 23, 2, 2);
      px(ctx, K, 15, 23, 3, 3);
      px(ctx, '#FAD02C', 15, 23, 2, 2);
    } else if (speciesId === 'pidove') {
      // City pigeon Pidove with crisp wing stripe
      pxEllipse(ctx, '#94A3B8', 15, 17 + bob, 6.5, 5, K);
      px(ctx, '#475569', 15, 15 + bob, 5, 4);
      px(ctx, '#1E293B', 16, 17 + bob, 4, 1);
      px(ctx, '#E2E8F0', 10, 16 + bob, 4, 5);
      // Head
      pxEllipse(ctx, '#94A3B8', 11, 10 + bob, 4.8, 4.5, K);
      px(ctx, '#CBD5E1', 10, 7 + bob, 3, 2);
      px(ctx, '#F472B6', 6, 10 + bob, 3, 2); // pink heart-like cere
      px(ctx, '#FACC15', 5, 11 + bob, 2, 2); // beak
      px(ctx, K, 9, 9 + bob, 2, 2);
      px(ctx, '#FFFFFF', 9, 9 + bob, 1, 1);
      // Legs
      px(ctx, '#EC4899', 12, 22, 1, 4);
      px(ctx, '#EC4899', 16, 22, 1, 4);
    } else if (speciesId === 'roggenrola') {
      // Roggenrola (Hexagonal rock Pokémon)
      pxEllipse(ctx, '#334155', 14, 15 + bob, 6.5, 7, K);
      px(ctx, '#475569', 10, 10 + bob, 8, 5);
      px(ctx, '#64748B', 11, 9 + bob, 4, 2);
      // Signature hexagonal orange-tan ear/eye center
      px(ctx, K, 11, 12 + bob, 6, 6);
      px(ctx, '#EA580C', 12, 13 + bob, 4, 4);
      px(ctx, '#FDBA74', 13, 14 + bob, 2, 2);
      // Top rock crest
      px(ctx, K, 12, 5 + bob, 4, 4);
      px(ctx, '#F59E0B', 13, 6 + bob, 2, 2);
      // Sturdy stone feet
      px(ctx, K, 8, 21, 5, 4);
      px(ctx, '#B45309', 9, 22, 3, 2);
      px(ctx, K, 15, 21, 5, 4);
      px(ctx, '#B45309', 16, 22, 3, 2);
    } else if (speciesId === 'woobat') {
      // Woobat (Fluffy cyan-blue cave bat)
      const wingY = f === 1 ? -2 : 2;
      // Wings
      px(ctx, K, 3, 10 + wingY, 6, 8);
      px(ctx, '#1E293B', 4, 11 + wingY, 4, 6);
      px(ctx, '#334155', 5, 12 + wingY, 2, 3);
      px(ctx, K, 19, 10 + wingY, 6, 8);
      px(ctx, '#1E293B', 20, 11 + wingY, 4, 6);
      px(ctx, '#334155', 21, 12 + wingY, 2, 3);
      // Fluffy round body
      pxEllipse(ctx, '#60A5FA', 14, 14 + bob, 6.5, 6, K);
      px(ctx, '#93C5FD', 11, 10 + bob, 6, 3);
      px(ctx, '#DBEAFE', 12, 9 + bob, 4, 2);
      // Signature pink heart nose
      px(ctx, '#F472B6', 12, 13 + bob, 4, 3);
      px(ctx, '#EC4899', 13, 15 + bob, 2, 2);
      px(ctx, '#FBCFE8', 12, 13 + bob, 1, 1);
    } else {
      // Purrloin
      px(ctx, K, 19, 11 + bob, 5, 9);
      px(ctx, '#7E22CE', 20, 12 + bob, 3, 7);
      pxEllipse(ctx, '#9333EA', 14, 18 + bob, 5, 5.5, K);
      px(ctx, '#FEF3C7', 12, 16 + bob, 4, 5);
      // Cat ears
      px(ctx, K, 8, 4 + bob, 4, 5);
      px(ctx, '#9333EA', 9, 5 + bob, 2, 3);
      px(ctx, K, 16, 4 + bob, 4, 5);
      px(ctx, '#9333EA', 17, 5 + bob, 2, 3);
      // Head
      pxEllipse(ctx, '#A855F7', 14, 10 + bob, 6, 5, K);
      px(ctx, '#FEF3C7', 10, 10 + bob, 8, 4);
      px(ctx, '#22C55E', 10, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 10, 10 + bob, 1, 1);
      px(ctx, '#22C55E', 16, 10 + bob, 2, 2);
      px(ctx, '#FFFFFF', 16, 10 + bob, 1, 1);
      px(ctx, K, 10, 23, 3, 3);
      px(ctx, '#9333EA', 11, 23, 2, 2);
      px(ctx, K, 15, 23, 3, 3);
      px(ctx, '#9333EA', 15, 23, 2, 2);
    }
  }
  return frames;
}

// Build 2.5D Gen 5 Red-Dome Pokemon Center (160x144 crisp DS pixel art)
function buildGen5PokeCenter(): HTMLCanvasElement {
  const W = 160;
  const H = 144;
  const [c, ctx] = makeCanvas(W, H);
  const K = '#121822';

  // Ground cast shadow
  px(ctx, 'rgba(12, 18, 28, 0.32)', 8, H - 14, W - 16, 14);

  // Lower 2.5D stone/steel-white facade
  px(ctx, K, 10, 56, W - 20, 78);
  px(ctx, '#DCE3EC', 12, 58, W - 24, 74);
  px(ctx, '#BAC6D6', 12, 118, W - 24, 14); // lower plinth
  px(ctx, '#8A99AD', 12, 58, W - 24, 6); // under-eave shadow

  // Sleek dark metallic side pillars (Gen 5 architectural framing!)
  px(ctx, '#2D3748', 14, 58, 12, 74);
  px(ctx, '#4A5970', 16, 58, 4, 74);
  px(ctx, '#2D3748', W - 26, 58, 12, 74);
  px(ctx, '#4A5970', W - 24, 58, 4, 74);

  // Illuminated side storefront windows
  const drawWindow = (wx: number) => {
    px(ctx, K, wx, 74, 24, 34);
    px(ctx, '#38BDF8', wx + 2, 76, 20, 30);
    px(ctx, '#BAE6FD', wx + 4, 78, 6, 24);
    px(ctx, '#0284C7', wx + 2, 98, 20, 8);
  };
  drawWindow(32);
  drawWindow(W - 56);

  // Automatic Sliding Glass Doors (Center)
  px(ctx, K, 62, 72, 36, 60);
  px(ctx, '#1E293B', 64, 74, 32, 58);
  px(ctx, '#38BDF8', 66, 76, 13, 54);
  px(ctx, '#38BDF8', 81, 76, 13, 54);
  px(ctx, '#E0F2FE', 68, 78, 4, 48);
  px(ctx, '#E0F2FE', 83, 78, 4, 48);
  // Warm interior floor glow at door base
  px(ctx, '#FEF08A', 66, 128, 28, 4);

  // Iconic Gen 5 Red Dome Roof (2.5D curved crimson dome!)
  for (let y = 10; y <= 58; y++) {
    const t = (y - 10) / 48; // 0 at apex -> 1 at eaves
    const halfSpan = Math.round(28 + Math.sin(t * Math.PI * 0.5) * 46);
    const xStart = 80 - halfSpan;
    const width = halfSpan * 2;
    px(ctx, K, xStart - 2, y, width + 4, 1);
    if (y > 12 && y < 56) {
      const shade = y < 22 ? '#F26B6B' : y < 40 ? '#D63842' : '#A6212C';
      px(ctx, shade, xStart, y, width, 1);
      // Curved highlight band on left-front of dome
      const hiSpan = Math.round(width * 0.34);
      if (y < 48) {
        px(ctx, '#FF8F8F', xStart + 8, y, hiSpan, 1);
      }
      // Subtle vertical metallic dome ribs
      if (y > 16) {
        for (let r = -2; r <= 2; r++) {
          const rx = 80 + Math.round(r * (width * 0.19));
          px(ctx, '#8F1923', rx, y, 1, 1);
        }
      }
    }
  }

  // Steel canopy trim & overhang
  px(ctx, K, 4, 54, W - 8, 8);
  px(ctx, '#475569', 6, 55, W - 12, 6);
  px(ctx, '#94A3B8', 6, 55, W - 12, 2);

  // Glowing Pokéball Marquee Emblem centered on front gable
  pxEllipse(ctx, '#1E293B', 80, 50, 14, 14, K);
  for (let dy = -11; dy <= 11; dy++) {
    for (let dx = -11; dx <= 11; dx++) {
      if (dx * dx + dy * dy <= 121) {
        const col = dy < -1 ? '#EF4444' : dy > 1 ? '#F8FAFC' : '#1E293B';
        px(ctx, col, 80 + dx, 50 + dy, 1, 1);
      }
    }
  }
  pxEllipse(ctx, '#FFFFFF', 80, 50, 4, 4, K);

  return c;
}

// Build 2.5D Castelia City Urban Building (128x160)
function buildCasteliaBuilding(variant: 'tower' | 'cafe'): HTMLCanvasElement {
  const W = 128;
  const H = 160;
  const [c, ctx] = makeCanvas(W, H);
  const K = '#11161F';

  px(ctx, 'rgba(10, 15, 24, 0.35)', 4, H - 12, W - 8, 12);

  // Main 2.5D facade
  const wallBase = variant === 'tower' ? '#52627A' : '#8C6D56';
  const wallShade = variant === 'tower' ? '#394659' : '#694F3D';
  const roofTop = variant === 'tower' ? '#2A3445' : '#4A362A';

  px(ctx, K, 4, 10, W - 8, H - 16);
  // Roof parapet (top 22px for 2.5D oblique depth)
  px(ctx, roofTop, 6, 12, W - 12, 20);
  px(ctx, '#7B8FA8', 8, 14, W - 16, 3);
  px(ctx, K, 6, 32, W - 12, 2);

  // Upper facade stories
  px(ctx, wallBase, 6, 34, W - 12, H - 42);
  px(ctx, wallShade, W - 26, 34, 20, H - 42); // right-side depth shade

  // Recessed illuminated city windows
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

  // Ground storefront / awning
  if (variant === 'cafe') {
    px(ctx, K, 10, 110, W - 20, 42);
    px(ctx, '#2E231D', 12, 112, W - 24, 38);
    // Striped Castelia Cafe awning
    for (let x = 8; x < W - 8; x += 8) {
      px(ctx, (x / 8) % 2 === 0 ? '#0EA5E9' : '#F8FAFC', x, 106, 8, 10);
    }
    px(ctx, K, 8, 105, W - 16, 2);
    px(ctx, K, 8, 116, W - 16, 2);
    // Shop glass & door aligned cleanly to tile x+2 (pixels 64..96)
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
    // Digital ticker sign
    px(ctx, '#0F172A', 22, 104, W - 44, 10);
    px(ctx, '#38BDF8', 26, 107, W - 52, 4);
  }

  return c;
}

// Build 2.5D Gen 5 Blue-Roof Poké Mart (160x144, w:5 h:4, door at x+2 -> px 62..98)
function buildGen5PokeMart(): HTMLCanvasElement {
  const W = 160;
  const H = 144;
  const [c, ctx] = makeCanvas(W, H);
  const K = '#121822';

  px(ctx, 'rgba(12, 18, 28, 0.32)', 8, H - 14, W - 16, 14);

  // Lower facade
  px(ctx, K, 10, 56, W - 20, 78);
  px(ctx, '#E2E8F0', 12, 58, W - 24, 74);
  px(ctx, '#CBD5E1', 12, 118, W - 24, 14);
  px(ctx, '#94A3B8', 12, 58, W - 24, 6);

  // Cobalt steel side columns
  px(ctx, '#1E3A8A', 14, 58, 12, 74);
  px(ctx, '#3B82F6', 16, 58, 4, 74);
  px(ctx, '#1E3A8A', W - 26, 58, 12, 74);
  px(ctx, '#3B82F6', W - 24, 58, 4, 74);

  // Storefront display windows showing colorful merchandise silhouettes
  const drawMartWindow = (wx: number) => {
    px(ctx, K, wx, 74, 24, 34);
    px(ctx, '#BAE6FD', wx + 2, 76, 20, 30);
    px(ctx, '#38BDF8', wx + 2, 92, 20, 14);
    // Item shelf dots inside glass
    px(ctx, '#EF4444', wx + 5, 82, 4, 4);
    px(ctx, '#FACC15', wx + 11, 82, 4, 4);
    px(ctx, '#A855F7', wx + 16, 82, 4, 4);
    px(ctx, '#22C55E', wx + 6, 94, 5, 5);
    px(ctx, '#FFFFFF', wx + 14, 94, 5, 5);
  };
  drawMartWindow(32);
  drawMartWindow(W - 56);

  // Automatic Sliding Glass Doors (Center, x=62..98)
  px(ctx, K, 62, 72, 36, 60);
  px(ctx, '#1E293B', 64, 74, 32, 58);
  px(ctx, '#60A5FA', 66, 76, 13, 54);
  px(ctx, '#60A5FA', 81, 76, 13, 54);
  px(ctx, '#E0F2FE', 68, 78, 4, 48);
  px(ctx, '#E0F2FE', 83, 78, 4, 48);
  px(ctx, '#FEF08A', 66, 128, 28, 4);

  // Iconic Gen 5 Blue Curved Roof
  for (let y = 14; y <= 58; y++) {
    const t = (y - 14) / 44;
    const halfSpan = Math.round(32 + Math.sin(t * Math.PI * 0.5) * 42);
    const xStart = 80 - halfSpan;
    const width = halfSpan * 2;
    px(ctx, K, xStart - 2, y, width + 4, 1);
    if (y > 16 && y < 56) {
      const shade = y < 26 ? '#38BDF8' : y < 42 ? '#2563EB' : '#1D4ED8';
      px(ctx, shade, xStart, y, width, 1);
      if (y < 46) {
        px(ctx, '#7DD3FC', xStart + 8, y, Math.round(width * 0.3), 1);
      }
    }
  }

  // Steel canopy trim
  px(ctx, K, 4, 54, W - 8, 8);
  px(ctx, '#1E40AF', 6, 55, W - 12, 6);
  px(ctx, '#93C5FD', 6, 55, W - 12, 2);

  // Bright Blue MART Marquee Sign centered above door
  px(ctx, K, 54, 34, 52, 22);
  px(ctx, '#EFF6FF', 56, 36, 48, 18);
  px(ctx, '#1D4ED8', 58, 38, 44, 14);
  // Crisp pixel "MART" lettering
  // M
  px(ctx, '#FFFFFF', 62, 41, 2, 8);
  px(ctx, '#FFFFFF', 64, 42, 2, 2);
  px(ctx, '#FFFFFF', 66, 44, 2, 2);
  px(ctx, '#FFFFFF', 68, 42, 2, 2);
  px(ctx, '#FFFFFF', 70, 41, 2, 8);
  // A
  px(ctx, '#FFFFFF', 75, 41, 6, 2);
  px(ctx, '#FFFFFF', 74, 43, 2, 6);
  px(ctx, '#FFFFFF', 80, 43, 2, 6);
  px(ctx, '#FFFFFF', 76, 45, 4, 2);
  // R
  px(ctx, '#FFFFFF', 84, 41, 2, 8);
  px(ctx, '#FFFFFF', 86, 41, 4, 2);
  px(ctx, '#FFFFFF', 89, 43, 2, 2);
  px(ctx, '#FFFFFF', 86, 45, 3, 2);
  px(ctx, '#FFFFFF', 88, 47, 2, 2);
  // T
  px(ctx, '#FFFFFF', 93, 41, 6, 2);
  px(ctx, '#FFFFFF', 95, 43, 2, 6);

  return c;
}

// Build 2.5D Gen 5 Cozy Residential House (128x144, w:4 h:4, door at x+2 -> px 66..94)
function buildGen5ResidentialHouse(): HTMLCanvasElement {
  const W = 128;
  const H = 144;
  const [c, ctx] = makeCanvas(W, H);
  const K = '#161B24';

  px(ctx, 'rgba(12, 18, 28, 0.34)', 6, H - 12, W - 12, 12);

  // Brick chimney on left roof
  px(ctx, K, 20, 6, 16, 28);
  px(ctx, '#9A3412', 22, 8, 12, 24);
  px(ctx, '#C2410C', 22, 8, 5, 24);
  px(ctx, '#7C2D12', 18, 6, 20, 4);

  // Warm cream plaster walls with timber trim
  px(ctx, K, 10, 56, W - 20, 78);
  px(ctx, '#F1E7D6', 12, 58, W - 24, 74);
  px(ctx, '#D8C9B0', W - 26, 58, 14, 74); // 2.5D side shadow
  px(ctx, '#B8A68C', 12, 120, W - 24, 12); // stone foundation
  px(ctx, '#8A7B67', 12, 58, W - 24, 6); // roof overhang shadow

  // Timber frame accents
  px(ctx, '#6B4423', 12, 58, 5, 74);
  px(ctx, '#6B4423', W - 17, 58, 5, 74);
  px(ctx, '#6B4423', 12, 88, W - 24, 4);

  // Cozy sunlit window + flower box on left
  px(ctx, K, 22, 72, 30, 26);
  px(ctx, '#FEF08A', 24, 74, 26, 22);
  px(ctx, '#FDE047', 24, 86, 26, 10);
  px(ctx, '#6B4423', 36, 74, 2, 22);
  px(ctx, '#6B4423', 24, 84, 26, 2);
  // Flower box beneath window
  px(ctx, K, 20, 98, 34, 10);
  px(ctx, '#78350F', 22, 100, 30, 6);
  px(ctx, '#22C55E', 23, 96, 28, 5);
  px(ctx, '#F43F5E', 26, 95, 4, 4);
  px(ctx, '#FACC15', 35, 95, 4, 4);
  px(ctx, '#F43F5E', 43, 95, 4, 4);

  // Wooden Front Door aligned to tile x+2 (pixels 66..94)
  px(ctx, K, 66, 84, 28, 48);
  px(ctx, '#7C4A26', 68, 86, 24, 44);
  px(ctx, '#9A5E34', 70, 88, 20, 40);
  px(ctx, '#FEF08A', 73, 92, 14, 12); // warm door window pane
  px(ctx, '#7C4A26', 79, 92, 2, 12);
  px(ctx, '#FACC15', 86, 112, 3, 4); // brass handle
  px(ctx, '#FEF08A', 68, 128, 24, 4); // warm threshold glow

  // Pitched Terracotta/Slate Roof (2.5D shingle slope)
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

// Build 2.5D Detailed Gen 5 Deciduous Park Tree (56x72)
function buildGen5Tree(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(56, 72);
  const K = '#12241A';

  px(ctx, 'rgba(10, 18, 14, 0.32)', 10, 62, 36, 8);
  // Thick shaded trunk
  px(ctx, K, 21, 44, 14, 22);
  px(ctx, '#6E472D', 23, 45, 10, 20);
  px(ctx, '#946240', 24, 46, 4, 18);

  // Layered lush Gen 5 leaf canopy clusters
  pxEllipse(ctx, '#1E5436', 28, 34, 22, 16, K);
  pxEllipse(ctx, '#2E784B', 20, 30, 14, 12, K);
  pxEllipse(ctx, '#2E784B', 36, 30, 14, 12, K);
  pxEllipse(ctx, '#449C62', 28, 22, 17, 14, K);
  // Sunlit crown highlights
  pxEllipse(ctx, '#64C27D', 24, 16, 10, 7);
  px(ctx, '#8AE099', 20, 13, 6, 3);

  return c;
}

function buildCaveCrystal(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 44);
  const K = '#0F172A';
  px(ctx, 'rgba(56, 189, 248, 0.25)', 2, 26, 28, 16);
  // Central tall cyan crystal shard
  px(ctx, K, 11, 4, 10, 34);
  px(ctx, '#0284C7', 12, 6, 8, 30);
  px(ctx, '#38BDF8', 13, 8, 4, 24);
  px(ctx, '#E0F2FE', 14, 10, 2, 12);
  // Side shards
  px(ctx, K, 5, 16, 7, 20);
  px(ctx, '#38BDF8', 6, 18, 5, 16);
  px(ctx, K, 20, 18, 7, 18);
  px(ctx, '#0EA5E9', 21, 20, 5, 14);
  return c;
}

export interface Gen5SpriteBank {
  player: Record<Direction, [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement]>;
  npcs: Record<
    'cheren' | 'bianca' | 'nurse' | 'barista' | 'clerk' | 'hilda' | 'citizen' | 'elder',
    HTMLCanvasElement
  >;
  pokemon: Record<string, [HTMLCanvasElement, HTMLCanvasElement]>;
  pokecenter: HTMLCanvasElement;
  pokemart: HTMLCanvasElement;
  residentialHouse: HTMLCanvasElement;
  casteliaTower: HTMLCanvasElement;
  cafeBoutique: HTMLCanvasElement;
  tree: HTMLCanvasElement;
  caveCrystal: HTMLCanvasElement;
  icons: {
    pokeball: string;
    potion: string;
    superPotion: string;
    casteliacone: string;
    bag: string;
  };
}

let cachedGen5: Gen5SpriteBank | null = null;

export function getGen5Sprites(): Gen5SpriteBank {
  if (cachedGen5) return cachedGen5;

  const makeDirFrames = (d: Direction): [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement] => [
    buildTrainerFrame(d, 0, 'player'),
    buildTrainerFrame(d, 1, 'player'),
    buildTrainerFrame(d, 2, 'player'),
  ];

  const makeSvg = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

  cachedGen5 = {
    player: {
      down: makeDirFrames('down'),
      up: makeDirFrames('up'),
      left: makeDirFrames('left'),
      right: makeDirFrames('right'),
    },
    npcs: {
      cheren: buildTrainerFrame('down', 0, 'cheren'),
      bianca: buildTrainerFrame('down', 0, 'bianca'),
      nurse: buildTrainerFrame('down', 0, 'nurse'),
      barista: buildTrainerFrame('down', 0, 'barista'),
      clerk: buildTrainerFrame('right', 0, 'clerk'),
      hilda: buildTrainerFrame('down', 0, 'hilda'),
      citizen: buildTrainerFrame('down', 0, 'citizen'),
      elder: buildTrainerFrame('down', 0, 'elder'),
    },
    pokemon: {
      snivy: buildPokemonFrames('snivy'),
      tepig: buildPokemonFrames('tepig'),
      oshawott: buildPokemonFrames('oshawott'),
      pikachu: buildPokemonFrames('pikachu'),
      pidove: buildPokemonFrames('pidove'),
      purrloin: buildPokemonFrames('purrloin'),
      roggenrola: buildPokemonFrames('roggenrola'),
      woobat: buildPokemonFrames('woobat'),
    },
    pokecenter: buildGen5PokeCenter(),
    pokemart: buildGen5PokeMart(),
    residentialHouse: buildGen5ResidentialHouse(),
    casteliaTower: buildCasteliaBuilding('tower'),
    cafeBoutique: buildCasteliaBuilding('cafe'),
    tree: buildGen5Tree(),
    caveCrystal: buildCaveCrystal(),
    icons: {
      bag: makeSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="6" y="10" width="20" height="17" rx="3" fill="#2563EB" stroke="#0B0E14" stroke-width="2"/><path d="M12 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#94A3B8" stroke-width="2.5"/><rect x="10" y="15" width="12" height="6" rx="1" fill="#38BDF8" stroke="#0B0E14" stroke-width="1.5"/></svg>`),
      pokeball: makeSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#F8FAFC" stroke="#0B0E14" stroke-width="2.5"/><path d="M4 16a12 12 0 0 1 24 0z" fill="#E23D3D" stroke="#0B0E14" stroke-width="2.5"/><circle cx="16" cy="16" r="4" fill="#F8FAFC" stroke="#0B0E14" stroke-width="2.5"/></svg>`),
      potion: makeSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="13" y="4" width="6" height="4" fill="#38BDF8" stroke="#0B0E14" stroke-width="1.5"/><path d="M11 8h10l3 7v11H8V15z" fill="#A855F7" stroke="#0B0E14" stroke-width="2"/><rect x="11" y="16" width="10" height="5" fill="#F8FAFC"/></svg>`),
      superPotion: makeSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="13" y="4" width="6" height="4" fill="#EF4444" stroke="#0B0E14" stroke-width="1.5"/><path d="M11 8h10l3 7v11H8V15z" fill="#3B82F6" stroke="#0B0E14" stroke-width="2"/><rect x="11" y="16" width="10" height="5" fill="#F8FAFC"/></svg>`),
      casteliacone: makeSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><polygon points="10,16 22,16 16,29" fill="#D97706" stroke="#0B0E14" stroke-width="2"/><circle cx="16" cy="12" r="6" fill="#FEF3C7" stroke="#0B0E14" stroke-width="2"/><circle cx="14" cy="10" r="2" fill="#F472B6"/></svg>`),
    },
  };

  void flipX;
  return cachedGen5;
}
