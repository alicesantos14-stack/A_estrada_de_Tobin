export type WorldAssetId =
  | 'cottage_watermill'
  | 'cottage_inn'
  | 'cottage_stilt'
  | 'cottage_moss'
  | 'cottage_windmill'
  | 'cottage_skull'
  | 'cottage_hearth'
  | 'house_timber'
  | 'house_stone'
  | 'house_tower_chapel'
  | 'tree_oak_a'
  | 'tree_oak_b'
  | 'tree_oak_mid'
  | 'pine_a'
  | 'pine_b'
  | 'pine_c'
  | 'boulder_a'
  | 'boulder_b'
  | 'log_a'
  | 'lantern_pendant'
  | 'candle_tall'
  | 'campfire_big'
  | 'campfire_ring'
  | 'fundavale'
  | 'valmora'
  | 'casa_morvan'
  | 'portao'
  | 'porta'
  | 'forja'
  | 'chiqueiro'
  | 'banquinho'
  | 'mesa'
  | 'monte_feno'
  | 'galo'
  | 'porcos'
  | 'ganso'
  | 'bau_trancas';

const WORLD_IDS: WorldAssetId[] = [
  'cottage_watermill',
  'cottage_inn',
  'cottage_stilt',
  'cottage_moss',
  'cottage_windmill',
  'cottage_skull',
  'cottage_hearth',
  'house_timber',
  'house_stone',
  'house_tower_chapel',
  'tree_oak_a',
  'tree_oak_b',
  'tree_oak_mid',
  'pine_a',
  'pine_b',
  'pine_c',
  'boulder_a',
  'boulder_b',
  'log_a',
  'lantern_pendant',
  'candle_tall',
  'campfire_big',
  'campfire_ring',
  'fundavale',
  'valmora',
  'casa_morvan',
  'portao',
  'porta',
  'forja',
  'chiqueiro',
  'banquinho',
  'mesa',
  'monte_feno',
  'galo',
  'porcos',
  'ganso',
  'bau_trancas',
];

const CACHE = new Map<WorldAssetId, HTMLImageElement>();

export function getWorldSprite(id: WorldAssetId): HTMLImageElement | null {
  let img = CACHE.get(id);
  if (!img) {
    img = new Image();
    img.src = `/assets/world/${id}.png`;
    CACHE.set(id, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

if (typeof window !== 'undefined') {
  for (const id of WORLD_IDS) {
    getWorldSprite(id);
  }
}

/**
 * Draw a real hand-illustrated tree/pine firmly rooted at groundY with organic wind-sway motion.
 */
export function drawAnimatedTree(
  ctx: CanvasRenderingContext2D,
  id: 'tree_oak_a' | 'tree_oak_b' | 'tree_oak_mid' | 'pine_a' | 'pine_b' | 'pine_c',
  x: number,
  groundY: number,
  targetHeight: number,
  time: number,
  phase = 0,
  swayAmp = 0.032,
  flip = false
): void {
  const img = getWorldSprite(id);
  if (!img) return;
  const w = (img.naturalWidth / img.naturalHeight) * targetHeight;
  const sway = Math.sin(time * 1.45 + phase) * swayAmp + Math.sin(time * 2.9 + phase * 1.7) * swayAmp * 0.25;

  ctx.save();
  ctx.translate(x, groundY + 6);

  // Soft ground contact shadow under roots
  ctx.fillStyle = 'rgba(20, 14, 10, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, -2, w * 0.34, Math.max(5, targetHeight * 0.035), 0, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal skew pivots cleanly at trunk base (roots stay planted, crown sways in the breeze!)
  ctx.transform(flip ? -1 : 1, 0, sway, 1, 0, 0);
  ctx.drawImage(img, -w / 2, -targetHeight, w, targetHeight);
  ctx.restore();
}

/**
 * Draw a real hand-illustrated mossy boulder or fallen log grounded firmly on the road.
 */
export function drawWorldPropSprite(
  ctx: CanvasRenderingContext2D,
  id: 'boulder_a' | 'boulder_b' | 'log_a' | 'banquinho' | 'mesa' | 'monte_feno' | 'bau_trancas',
  x: number,
  groundY: number,
  targetWidth: number
): void {
  const img = getWorldSprite(id);
  if (!img) return;
  const h = (img.naturalHeight / img.naturalWidth) * targetWidth;

  ctx.save();
  ctx.translate(x, groundY + 8);
  ctx.fillStyle = 'rgba(18, 12, 8, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, -2, targetWidth * 0.45, Math.max(4, h * 0.16), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(img, -targetWidth / 2, -h, targetWidth, h);
  ctx.restore();
}

/**
 * Draw living animated village animals (rooster, pigs, goose) with grounded shadows & breathing/bobbing motion.
 */
export function drawAnimatedAnimal(
  ctx: CanvasRenderingContext2D,
  id: 'galo' | 'porcos' | 'ganso',
  x: number,
  groundY: number,
  targetHeight: number,
  time: number,
  phase = 0,
  flip = false
): void {
  const img = getWorldSprite(id);
  if (!img) return;
  const w = (img.naturalWidth / img.naturalHeight) * targetHeight;

  const bob =
    id === 'galo'
      ? Math.abs(Math.sin(time * 3.4 + phase)) * 2.2
      : id === 'porcos'
      ? Math.sin(time * 2.2 + phase) * 1.4
      : Math.sin(time * 2.8 + phase) * 2.0;
  const tilt =
    id === 'galo'
      ? Math.sin(time * 2.1 + phase) * 0.045
      : id === 'ganso'
      ? Math.sin(time * 1.9 + phase) * 0.055
      : Math.sin(time * 1.6 + phase) * 0.025;
  const sx = (flip ? -1 : 1) * (1 + Math.sin(time * 2.5 + phase) * 0.02);
  const sy = 1 - Math.sin(time * 2.5 + phase) * 0.02;

  ctx.save();
  ctx.translate(x, groundY + 4);
  ctx.fillStyle = 'rgba(20, 14, 9, 0.30)';
  ctx.beginPath();
  ctx.ellipse(0, -1, w * 0.38, Math.max(3, targetHeight * 0.08), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);
  ctx.rotate(tilt);
  ctx.scale(sx, sy);
  ctx.drawImage(img, -w / 2, -targetHeight, w, targetHeight);
  ctx.restore();
}

/**
 * Draw a real hand-illustrated rustic cottage/house with animated chimney smoke,
 * flickering warm window aura, and optional rotating watermill ripple or windmill sails!
 */
export function drawAnimatedBuilding(
  ctx: CanvasRenderingContext2D,
  id:
    | 'cottage_watermill'
    | 'cottage_inn'
    | 'cottage_stilt'
    | 'cottage_moss'
    | 'cottage_windmill'
    | 'cottage_skull'
    | 'cottage_hearth'
    | 'house_timber'
    | 'house_stone'
    | 'house_tower_chapel'
    | 'fundavale'
    | 'valmora'
    | 'casa_morvan'
    | 'portao'
    | 'porta'
    | 'forja'
    | 'chiqueiro',
  x: number,
  groundY: number,
  targetHeight: number,
  time: number,
  opts?: { smokeXOffset?: number; warmGlow?: boolean; waterRipple?: boolean; spinSails?: boolean }
): void {
  const img = getWorldSprite(id);
  if (!img) return;
  const w = (img.naturalWidth / img.naturalHeight) * targetHeight;

  ctx.save();
  ctx.translate(x, groundY + 10);

  // Soft earth contact shadow
  ctx.fillStyle = 'rgba(18, 12, 8, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, -4, w * 0.46, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm breathing window/lantern glow behind cottage
  if (opts?.warmGlow !== false) {
    const pulse = 0.28 + Math.sin(time * 3.4 + x * 0.01) * 0.07 + Math.sin(time * 7.8) * 0.03;
    const g = ctx.createRadialGradient(0, -targetHeight * 0.34, 12, 0, -targetHeight * 0.34, targetHeight * 0.62);
    g.addColorStop(0, `rgba(255, 198, 92, ${pulse})`);
    g.addColorStop(1, 'rgba(255, 150, 48, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -targetHeight * 0.34, targetHeight * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rising drifting chimney smoke wisps (skip on gates, doors, pigsties & town clusters)
  const hasChimney =
    id !== 'portao' &&
    id !== 'porta' &&
    id !== 'chiqueiro' &&
    id !== 'fundavale' &&
    id !== 'valmora';
  if (hasChimney) {
    const sx = opts?.smokeXOffset ?? w * 0.24;
    const sy = -targetHeight * 0.88;
    for (let i = 0; i < 4; i++) {
      const p = ((time * 0.28 + i * 0.25) % 1);
      const px = sx + Math.sin(time * 1.4 + i * 2) * 14 + p * 28;
      const py = sy - p * 82;
      const r = 6 + p * 18;
      ctx.fillStyle = `rgba(226, 222, 212, ${(1 - p) * 0.28})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw the real hand-drawn cottage/house!
  ctx.drawImage(img, -w / 2, -targetHeight, w, targetHeight);

  // Shimmering animated water ripple beneath watermill / stilt cottage
  if (opts?.waterRipple || id === 'cottage_watermill' || id === 'cottage_stilt') {
    ctx.strokeStyle = 'rgba(218, 240, 246, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const rx = -w * 0.32 + i * w * 0.14 + Math.sin(time * 2.2 + i) * 6;
      const rw = 16 + Math.sin(time * 3.1 + i * 1.5) * 6;
      ctx.beginPath();
      ctx.moveTo(rx - rw, -2 + (i % 2) * 5);
      ctx.lineTo(rx + rw, -2 + (i % 2) * 5);
      ctx.stroke();
    }
  }

  // Animated rotating windmill sails overlay on cottage_windmill
  if (opts?.spinSails || id === 'cottage_windmill') {
    ctx.save();
    ctx.translate(w * 0.22, -targetHeight * 0.52);
    ctx.rotate(time * 0.72);
    ctx.strokeStyle = '#3B281B';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = 'rgba(232, 206, 152, 0.78)';
      ctx.fillRect(4, -7, targetHeight * 0.22, 14);
      ctx.strokeRect(4, -7, targetHeight * 0.22, 14);
    }
    ctx.fillStyle = '#5C3C24';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draw animated flickering campfires, candles, or swaying hanging crystal lanterns with rising embers!
 */
export function drawAnimatedLightProp(
  ctx: CanvasRenderingContext2D,
  id: 'campfire_big' | 'campfire_ring' | 'candle_tall' | 'lantern_pendant',
  x: number,
  groundY: number,
  targetHeight: number,
  time: number,
  phase = 0
): void {
  const img = getWorldSprite(id);
  if (!img) return;
  const w = (img.naturalWidth / img.naturalHeight) * targetHeight;

  ctx.save();
  ctx.translate(x, groundY + 4);

  if (id === 'lantern_pendant') {
    // Gently swaying pendulum crystal lantern hanging from an iron post
    const swing = Math.sin(time * 2.1 + phase) * 0.085;
    ctx.fillStyle = '#2B221B';
    ctx.fillRect(-2, -targetHeight - 28, 4, targetHeight + 28);
    ctx.fillRect(-2, -targetHeight - 28, 22, 4);
    ctx.translate(18, -targetHeight - 24);
    ctx.rotate(swing);
    const glow = ctx.createRadialGradient(0, targetHeight * 0.52, 4, 0, targetHeight * 0.52, targetHeight * 0.9);
    glow.addColorStop(0, 'rgba(136, 214, 245, 0.42)');
    glow.addColorStop(1, 'rgba(100, 180, 220, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, targetHeight * 0.52, targetHeight * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(img, -w / 2, 0, w, targetHeight);
    ctx.restore();
    return;
  }

  // Flickering warm amber radial glow behind fire/candle
  const flicker = 0.88 + Math.sin(time * 9.5 + phase) * 0.09 + Math.sin(time * 16.3 + phase) * 0.05;
  const glowR = targetHeight * 1.45 * flicker;
  const g = ctx.createRadialGradient(0, -targetHeight * 0.52, 4, 0, -targetHeight * 0.52, glowR);
  g.addColorStop(0, 'rgba(255, 198, 90, 0.52)');
  g.addColorStop(0.5, 'rgba(255, 130, 42, 0.18)');
  g.addColorStop(1, 'rgba(255, 100, 20, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -targetHeight * 0.52, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Subtle living flame squash-and-stretch flicker on the sprite itself!
  const sx = 1 + Math.sin(time * 11 + phase) * 0.035;
  const sy = 1 + Math.cos(time * 13.5 + phase) * 0.06;
  ctx.scale(sx, sy);
  ctx.drawImage(img, -w / 2, -targetHeight, w, targetHeight);

  // Floating glowing sparks/embers rising upward from fire!
  const sparkCount = id === 'candle_tall' ? 2 : 5;
  for (let i = 0; i < sparkCount; i++) {
    const t = (time * (0.45 + (i % 2) * 0.18) + i * 0.31 + phase) % 1;
    const ex = Math.sin(time * 3.5 + i * 2.4) * (targetHeight * 0.28);
    const ey = -targetHeight * (0.55 + t * 1.15);
    ctx.fillStyle = `rgba(255, 224, 128, ${(1 - t) * 0.85})`;
    ctx.beginPath();
    ctx.arc(ex, ey, (1 - t) * 2.8 + 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export type CatalogAnimalId =
  | 'galinha'
  | 'gato_cabana'
  | 'ovelha'
  | 'bois_tracao'
  | 'cavalo_viagem'
  | 'cavalo_branco'
  | 'mula_morvan'
  | 'pombos'
  | 'patos'
  | 'lobo_serra'
  | 'corvo'
  | 'raposa'
  | 'urso'
  | 'coruja'
  | 'cervo'
  | 'lebre'
  | 'sapo'
  | 'garca'
  | 'morcego'
  | 'dragao';

export type CatalogObjectId =
  | 'moeda_cobre'
  | 'sino_igreja'
  | 'igreja_pedra'
  | 'trono_castor'
  | 'ponte_pedra'
  | 'loja_sapatos'
  | 'carroca'
  | 'balanca'
  | 'banco_tribunal'
  | 'espada_verena'
  | 'mercado_vila'
  | 'caldeirao'
  | 'correntes'
  | 'torre_barao'
  | 'girassois'
  | 'trombeta'
  | 'aro_danca'
  | 'tacas_festa'
  | 'mesa_banquete'
  | 'estrela_lago';

const CATALOG_CACHE = new Map<string, HTMLImageElement>();

function getCatalogImg(src: string): HTMLImageElement | null {
  let img = CATALOG_CACHE.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    CATALOG_CACHE.set(src, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

/**
 * Draw any extracted catalog animal/creature with grounded contact shadow & lifelike ambient motion.
 */
export function drawCatalogAnimal(
  ctx: CanvasRenderingContext2D,
  id: CatalogAnimalId,
  x: number,
  groundY: number,
  targetHeight: number,
  time: number,
  opts?: { phase?: number; flip?: boolean; airborne?: boolean }
): void {
  const img = getCatalogImg(`/assets/animals/${id}.png`);
  if (!img) return;
  const w = (img.naturalWidth / img.naturalHeight) * targetHeight;
  const phase = opts?.phase ?? 0;
  const airborne = opts?.airborne ?? (id === 'dragao' || id === 'morcego');

  const bob = airborne
    ? Math.sin(time * 2.2 + phase) * 8
    : id === 'lebre'
    ? Math.abs(Math.sin(time * 4.2 + phase)) * 6
    : id === 'patos' || id === 'garca' || id === 'sapo'
    ? Math.sin(time * 2.1 + phase) * 2
    : Math.sin(time * 2.4 + phase) * 1.4;
  const tilt = airborne
    ? Math.sin(time * 1.8 + phase) * 0.05
    : id === 'corvo' || id === 'coruja' || id === 'pombos'
    ? Math.sin(time * 1.9 + phase) * 0.03
    : Math.sin(time * 1.5 + phase) * 0.018;
  const breatheX = 1 + Math.sin(time * 2.2 + phase) * 0.02;
  const breatheY = 1 - Math.sin(time * 2.2 + phase) * 0.018;

  ctx.save();
  ctx.translate(x, groundY + 4);
  if (!airborne) {
    ctx.fillStyle = 'rgba(20, 14, 9, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, -1, w * 0.38, Math.max(3, targetHeight * 0.07), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.translate(0, -bob);
  ctx.rotate(tilt);
  ctx.scale((opts?.flip ? -1 : 1) * breatheX, breatheY);
  ctx.drawImage(img, -w / 2, -targetHeight, w, targetHeight);
  ctx.restore();
}

/**
 * Draw any extracted catalog object/landmark prop grounded cleanly with optional gentle sway/swing/glow.
 */
export function drawCatalogObject(
  ctx: CanvasRenderingContext2D,
  id: CatalogObjectId,
  x: number,
  groundY: number,
  targetHeight: number,
  time = 0,
  opts?: { sway?: boolean; swing?: boolean; glow?: string; noShadow?: boolean; phase?: number; flip?: boolean }
): void {
  const img = getCatalogImg(`/assets/objects/${id}.png`);
  if (!img) return;
  const w = (img.naturalWidth / img.naturalHeight) * targetHeight;
  const phase = opts?.phase ?? 0;

  ctx.save();
  ctx.translate(x, groundY + 4);
  if (!opts?.noShadow) {
    ctx.fillStyle = 'rgba(18, 12, 8, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, -1, w * 0.42, Math.max(3, targetHeight * 0.08), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (opts?.glow) {
    const pulse = 0.72 + Math.sin(time * 3.4 + phase) * 0.18;
    const g = ctx.createRadialGradient(0, -targetHeight * 0.5, 4, 0, -targetHeight * 0.5, targetHeight * 0.85 * pulse);
    g.addColorStop(0, opts.glow);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -targetHeight * 0.5, targetHeight * 0.85 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }
  if (opts?.swing) {
    ctx.translate(0, -targetHeight);
    ctx.rotate(Math.sin(time * 2.2 + phase) * 0.075);
    ctx.scale(opts?.flip ? -1 : 1, 1);
    ctx.drawImage(img, -w / 2, 0, w, targetHeight);
  } else if (opts?.sway) {
    ctx.transform(opts?.flip ? -1 : 1, 0, Math.sin(time * 1.5 + phase) * 0.04, 1, 0, 0);
    ctx.drawImage(img, -w / 2, -targetHeight, w, targetHeight);
  } else {
    ctx.scale(opts?.flip ? -1 : 1, 1);
    ctx.drawImage(img, -w / 2, -targetHeight, w, targetHeight);
  }
  ctx.restore();
}

