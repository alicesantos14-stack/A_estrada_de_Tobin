import { ExpressionId, PortraitId } from './types';
import { preloadMigalha } from './migalhaRenderer';

export type PuppetSpriteId = Exclude<PortraitId, 'migalha' | 'torre' | 'nevoal'>;

export const PUPPET_SPRITE_IDS = new Set<PortraitId>([
  'tobin',
  'guarda',
  'fidalgo',
  'morvan',
  'serafina',
  'florencia',
  'castor',
  'benedito',
  'rosalina',
  'brunilda',
  'alba',
  'ansel',
  'fortuna',
  'verena',
  'simao',
  'ceifeiro',
  'celina',
  'barao',
  'estela',
  'solana',
  'gabriela',
  'dancarina',
]);

interface SpriteProfile {
  kind: 'stride' | 'robed';
  /** Natural horizontal facing of the source PNG (+1 right, -1 left) */
  naturalFacing: 1 | -1;
  /** Relative split lines inside the tightly-cropped sprite */
  headBottom: number; // bottom of head/hat region (0..1)
  torsoBottom: number; // top of legs / bottom of torso (0..1)
  leftArmEdge: number; // inner edge of left arm/prop (0..1)
  rightArmEdge: number; // inner edge of right arm/prop (0..1)
  /** Approximate vertical/horizontal center of held glow prop (normalized 0..1) */
  glow?: { x: number; y: number; color: string; r: number };
}

const PROFILES: Record<PuppetSpriteId, SpriteProfile> = {
  tobin:     { kind: 'stride', naturalFacing: 1, headBottom: 0.44, torsoBottom: 0.76, leftArmEdge: 0.27, rightArmEdge: 0.73 },
  fidalgo:   { kind: 'stride', naturalFacing: 1, headBottom: 0.44, torsoBottom: 0.76, leftArmEdge: 0.27, rightArmEdge: 0.74 },
  guarda:    { kind: 'stride', naturalFacing: 1, headBottom: 0.43, torsoBottom: 0.76, leftArmEdge: 0.27, rightArmEdge: 0.72 },
  brunilda:  { kind: 'stride', naturalFacing: 1, headBottom: 0.44, torsoBottom: 0.78, leftArmEdge: 0.29, rightArmEdge: 0.73 },
  barao:     { kind: 'stride', naturalFacing: 1, headBottom: 0.42, torsoBottom: 0.76, leftArmEdge: 0.27, rightArmEdge: 0.73 },
  castor:    { kind: 'stride', naturalFacing: 1, headBottom: 0.43, torsoBottom: 0.76, leftArmEdge: 0.27, rightArmEdge: 0.73 },
  benedito:  { kind: 'robed',  naturalFacing: 1, headBottom: 0.43, torsoBottom: 0.80, leftArmEdge: 0.28, rightArmEdge: 0.72 },
  ansel:     { kind: 'stride', naturalFacing: 1, headBottom: 0.44, torsoBottom: 0.78, leftArmEdge: 0.27, rightArmEdge: 0.70, glow: { x: 0.83, y: 0.43, color: 'rgba(255, 206, 106, 0.56)', r: 0.14 } },
  alba:      { kind: 'robed',  naturalFacing: 1, headBottom: 0.44, torsoBottom: 0.80, leftArmEdge: 0.29, rightArmEdge: 0.72 },
  fortuna:   { kind: 'stride', naturalFacing: 1, headBottom: 0.47, torsoBottom: 0.80, leftArmEdge: 0.28, rightArmEdge: 0.72 },
  florencia: { kind: 'robed',  naturalFacing: 1, headBottom: 0.43, torsoBottom: 0.80, leftArmEdge: 0.28, rightArmEdge: 0.72 },
  rosalina:  { kind: 'robed',  naturalFacing: 1, headBottom: 0.44, torsoBottom: 0.80, leftArmEdge: 0.28, rightArmEdge: 0.72 },
  celina:    { kind: 'robed',  naturalFacing: 1, headBottom: 0.42, torsoBottom: 0.80, leftArmEdge: 0.28, rightArmEdge: 0.68, glow: { x: 0.76, y: 0.45, color: 'rgba(176, 114, 255, 0.58)', r: 0.13 } },
  simao:     { kind: 'stride', naturalFacing: 1, headBottom: 0.43, torsoBottom: 0.72, leftArmEdge: 0.28, rightArmEdge: 0.68, glow: { x: 0.82, y: 0.22, color: 'rgba(255, 218, 98, 0.44)', r: 0.10 } },
  gabriela:  { kind: 'robed',  naturalFacing: 1, headBottom: 0.42, torsoBottom: 0.80, leftArmEdge: 0.28, rightArmEdge: 0.72, glow: { x: 0.50, y: 0.16, color: 'rgba(255, 224, 134, 0.42)', r: 0.16 } },
  morvan:    { kind: 'stride', naturalFacing: 1, headBottom: 0.43, torsoBottom: 0.77, leftArmEdge: 0.26, rightArmEdge: 0.73, glow: { x: 0.80, y: 0.66, color: 'rgba(255, 200, 96, 0.45)', r: 0.10 } },
  serafina:  { kind: 'robed',  naturalFacing: 1, headBottom: 0.42, torsoBottom: 0.80, leftArmEdge: 0.29, rightArmEdge: 0.73 },
  verena:    { kind: 'robed',  naturalFacing: 1, headBottom: 0.42, torsoBottom: 0.79, leftArmEdge: 0.28, rightArmEdge: 0.70 },
  solana:    { kind: 'stride', naturalFacing: 1, headBottom: 0.43, torsoBottom: 0.76, leftArmEdge: 0.27, rightArmEdge: 0.70, glow: { x: 0.82, y: 0.22, color: 'rgba(255, 214, 96, 0.52)', r: 0.13 } },
  ceifeiro:  { kind: 'robed',  naturalFacing: 1, headBottom: 0.40, torsoBottom: 0.80, leftArmEdge: 0.27, rightArmEdge: 0.73 },
  estela:    { kind: 'robed',  naturalFacing: 1, headBottom: 0.42, torsoBottom: 0.80, leftArmEdge: 0.29, rightArmEdge: 0.72, glow: { x: 0.52, y: 0.34, color: 'rgba(182, 216, 255, 0.32)', r: 0.18 } },
  dancarina: { kind: 'stride', naturalFacing: 1, headBottom: 0.43, torsoBottom: 0.76, leftArmEdge: 0.28, rightArmEdge: 0.70, glow: { x: 0.83, y: 0.22, color: 'rgba(255, 214, 102, 0.48)', r: 0.12 } },
};

interface PuppetLayers {
  full: HTMLImageElement;
  head: HTMLCanvasElement;
  torso: HTMLCanvasElement;
  leftArm: HTMLCanvasElement;
  rightArm: HTMLCanvasElement;
  leftLeg: HTMLCanvasElement;
  rightLeg: HTMLCanvasElement;
  w: number;
  h: number;
  profile: SpriteProfile;
}

const cache = new Map<PuppetSpriteId, PuppetLayers | 'loading' | 'error'>();

function makeLayer(
  img: HTMLImageElement,
  w: number,
  h: number,
  weightFn: (nx: number, ny: number) => number
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (px[i + 3] === 0) continue;
      const nx = x / w;
      const wt = Math.max(0, Math.min(1, weightFn(nx, ny)));
      px[i + 3] = Math.round(px[i + 3] * wt);
    }
  }
  ctx.putImageData(data, 0, 0);
  return c;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 0.0001)));
  return t * t * (3 - 2 * t);
}

function sliceSprite(img: HTMLImageElement, profile: SpriteProfile): PuppetLayers {
  const w = img.naturalWidth || 128;
  const h = img.naturalHeight || 144;
  const hb = profile.headBottom;
  const tb = profile.torsoBottom;
  const la = profile.leftArmEdge;
  const ra = profile.rightArmEdge;

  // Soft overlapping masks so every limb pivots cleanly with zero hard seams or gaps!
  const leftLeg = makeLayer(img, w, h, (nx, ny) => {
    if (ny < tb - 0.08) return 0;
    const topFade = smoothstep(tb - 0.08, tb + 0.04, ny);
    const sideFade = 1 - smoothstep(0.47, 0.54, nx);
    return topFade * sideFade;
  });

  const rightLeg = makeLayer(img, w, h, (nx, ny) => {
    if (ny < tb - 0.08) return 0;
    const topFade = smoothstep(tb - 0.08, tb + 0.04, ny);
    const sideFade = smoothstep(0.46, 0.53, nx);
    return topFade * sideFade;
  });

  const leftArm = makeLayer(img, w, h, (nx, ny) => {
    const xFade = 1 - smoothstep(la - 0.04, la + 0.08, nx);
    const yTop = smoothstep(0.10, 0.22, ny);
    const yBot = 1 - smoothstep(tb + 0.08, tb + 0.18, ny);
    return xFade * yTop * yBot;
  });

  const rightArm = makeLayer(img, w, h, (nx, ny) => {
    const xFade = smoothstep(ra - 0.08, ra + 0.04, nx);
    const yTop = smoothstep(0.10, 0.22, ny);
    const yBot = 1 - smoothstep(tb + 0.08, tb + 0.18, ny);
    return xFade * yTop * yBot;
  });

  // Core torso stays opaque in the center to prevent any see-through tearing
  const torso = makeLayer(img, w, h, (nx, ny) => {
    const yTop = smoothstep(hb - 0.12, hb - 0.02, ny);
    const yBot = 1 - smoothstep(tb - 0.02, tb + 0.08, ny);
    const xLeft = smoothstep(la - 0.06, la + 0.05, nx);
    const xRight = 1 - smoothstep(ra - 0.05, ra + 0.06, nx);
    return yTop * yBot * xLeft * xRight;
  });

  const head = makeLayer(img, w, h, (nx, ny) => {
    const yBot = 1 - smoothstep(hb - 0.04, hb + 0.08, ny);
    // Avoid grabbing staff tips floating far left/right of head so they stay attached to arms
    const keepLeft = smoothstep(la - 0.14, la - 0.02, nx);
    const keepRight = 1 - smoothstep(ra + 0.02, ra + 0.14, nx);
    return yBot * (ny < 0.28 ? 1 : Math.max(0.2, keepLeft * keepRight));
  });

  return { full: img, head, torso, leftArm, rightArm, leftLeg, rightLeg, w, h, profile };
}

export function getPuppetLayers(id: PuppetSpriteId): PuppetLayers | null {
  const cached = cache.get(id);
  if (cached && cached !== 'loading' && cached !== 'error') {
    return cached;
  }
  if (cached === 'loading' || cached === 'error') {
    return null;
  }
  cache.set(id, 'loading');
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      cache.set(id, sliceSprite(img, PROFILES[id]));
    } catch {
      cache.set(id, 'error');
    }
  };
  img.onerror = () => cache.set(id, 'error');
  img.src = `/assets/sprites/${id}.png`;
  return null;
}

/** Preload key sprites upfront so scene transitions show real artwork immediately */
export function preloadCorePuppets(): void {
  preloadMigalha();
  const ids: PuppetSpriteId[] = ['tobin', 'fidalgo', 'guarda', 'morvan', 'serafina', 'florencia', 'castor'];
  for (const id of ids) getPuppetLayers(id);
}

export interface PuppetDrawOptions {
  /** Desired rendered height in canvas pixels (default 108 for world scenes) */
  height?: number;
  facing?: number;
  walkPhase?: number;
  moving?: boolean;
  time: number;
  expression?: ExpressionId;
  isSpeaking?: boolean;
  speakFrame?: number;
  highlight?: boolean;
  /** Subtle warm tint filter for evening/mood harmony */
  filter?: string;
}

/**
 * Draws a real hand-drawn medieval sprite with animated independent legs, arms,
 * torso breathing, head nodding/tilting, glowing props, and live emotional reactions!
 */
export function drawPuppetCharacter(
  ctx: CanvasRenderingContext2D,
  id: PuppetSpriteId,
  x: number,
  groundY: number,
  opts: PuppetDrawOptions
): boolean {
  const layers = getPuppetLayers(id);
  if (!layers) return false;

  const {
    height = 112,
    facing = 1,
    walkPhase = 0,
    moving = false,
    time,
    expression = 'neutral',
    isSpeaking = false,
    speakFrame = 0,
    highlight = false,
    filter,
  } = opts;

  const { w, h, profile } = layers;
  const scale = height / h;
  const dw = w * scale;
  const dh = h * scale;
  const isStride = profile.kind === 'stride';

  // Walk cycle vs idle breathing & expressive speech animations
  const walkSin = moving ? Math.sin(walkPhase) : 0;
  const walkCos = moving ? Math.cos(walkPhase) : 0;
  const breath = Math.sin(time * (expression === 'angry' ? 4.4 : 2.3) + x * 0.02);

  // Subtle vertical bobbing
  const walkBob = moving ? -Math.abs(walkSin) * (isStride ? 6.5 : 3.2) * (height / 112) : 0;
  const speakBounce = isSpeaking
    ? (speakFrame === 2 ? -3.4 : speakFrame === 1 ? -1.4 : 0) * (height / 112)
    : 0;
  const exprLift =
    expression === 'surprised'
      ? -4.5 * (height / 112)
      : expression === 'happy'
      ? -Math.abs(Math.sin(time * 5.2)) * 3.5 * (height / 112)
      : expression === 'sad'
      ? 2.2 * (height / 112)
      : 0;

  // Limb angles (radians)
  const leftLegAng = moving
    ? (isStride ? walkSin * 0.30 : walkSin * 0.11)
    : expression === 'happy'
    ? Math.sin(time * 5.2) * 0.05
    : 0;
  const rightLegAng = moving
    ? (isStride ? -walkSin * 0.30 : -walkSin * 0.11)
    : expression === 'happy'
    ? -Math.sin(time * 5.2) * 0.05
    : 0;
  const leftLegLift = moving && isStride ? Math.max(0, walkCos) * 4.5 * (height / 112) : 0;
  const rightLegLift = moving && isStride ? Math.max(0, -walkCos) * 4.5 * (height / 112) : 0;

  // Expressive arm motion (walking swing + lively gesturing while talking/reacting!)
  const talkWave = isSpeaking ? Math.sin(time * 10.5) * 0.14 : 0;
  const idleArm = Math.sin(time * 2.0 + x * 0.03) * 0.045;

  let leftArmAng = moving ? -walkSin * 0.25 : idleArm;
  let rightArmAng = moving ? walkSin * 0.25 : -idleArm;

  if (expression === 'surprised') {
    leftArmAng -= 0.26;
    rightArmAng += 0.26;
  } else if (expression === 'angry') {
    leftArmAng -= 0.14;
    rightArmAng += 0.28 + Math.sin(time * 14) * 0.08;
  } else if (expression === 'happy') {
    leftArmAng -= 0.16 + Math.sin(time * 6) * 0.08;
    rightArmAng += 0.18 - Math.sin(time * 6) * 0.08;
  } else if (expression === 'sad') {
    leftArmAng += 0.12;
    rightArmAng -= 0.12;
  } else if (expression === 'mysterious') {
    leftArmAng -= 0.08 + Math.sin(time * 1.6) * 0.07;
    rightArmAng += 0.08 + Math.cos(time * 1.6) * 0.07;
  }

  if (isSpeaking) {
    rightArmAng += talkWave * 1.1;
    leftArmAng -= talkWave * 0.65;
  }

  // Torso lean & head tilt/nod
  const torsoTilt =
    (moving ? 0.06 : 0) +
    (expression === 'angry' ? 0.07 + Math.sin(time * 24) * 0.018 : 0) +
    (expression === 'sad' ? 0.05 : 0) +
    (expression === 'mysterious' ? Math.sin(time * 1.4) * 0.03 : 0);

  const headTilt =
    (isSpeaking ? Math.sin(time * 9.5) * 0.055 : Math.sin(time * 1.8 + 0.5) * 0.025) +
    (expression === 'mysterious' ? -0.09 : 0) +
    (expression === 'sad' ? 0.10 : 0) +
    (expression === 'happy' ? -0.04 : 0) +
    (expression === 'surprised' ? -0.07 : 0) +
    (expression === 'angry' ? 0.06 : 0);

  const headBob =
    (isSpeaking && speakFrame === 2 ? -2.2 : 0) * (height / 112) +
    breath * 1.1 * (height / 112);

  const shakeX = expression === 'angry' && isSpeaking ? Math.sin(time * 36) * 1.3 : 0;

  ctx.save();

  // Warm grounded contact shadow under boots
  ctx.fillStyle = 'rgba(22, 14, 9, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 2, dw * 0.28, Math.max(4, height * 0.055), 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm interaction halo behind highlighted NPC
  if (highlight) {
    const halo = ctx.createRadialGradient(x, groundY - dh * 0.45, 6, x, groundY - dh * 0.45, dh * 0.62);
    halo.addColorStop(0, 'rgba(232, 188, 92, 0.44)');
    halo.addColorStop(1, 'rgba(232, 188, 92, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, groundY - dh * 0.45, dh * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flip horizontally to match desired facing direction
  const flip = facing * profile.naturalFacing < 0 ? -1 : 1;
  ctx.translate(x + shakeX, groundY + walkBob + speakBounce + exprLift);
  ctx.scale(flip, 1);

  if (filter) ctx.filter = filter;

  // Pivot anchors inside sprite local coordinates (origin = bottom center (0, 0))
  const left = -dw / 2;
  const top = -dh;

  // Helper to draw a slice around a pivot point inside the normalized sprite box
  const drawPart = (
    canvas: HTMLCanvasElement,
    pivotNX: number,
    pivotNY: number,
    angle: number,
    offsetX = 0,
    offsetY = 0,
    scaleX = 1,
    scaleY = 1
  ) => {
    const px = left + pivotNX * dw;
    const py = top + pivotNY * dh;
    ctx.save();
    ctx.translate(px + offsetX, py + offsetY);
    ctx.rotate(angle);
    ctx.scale(scaleX, scaleY);
    ctx.drawImage(canvas, -pivotNX * dw, -pivotNY * dh, dw, dh);
    ctx.restore();
  };

  // Back-to-front draw order for authentic articulated movement:
  // 1. Back leg (left leg)
  drawPart(layers.leftLeg, 0.36, profile.torsoBottom - 0.03, leftLegAng, 0, -leftLegLift);
  // 2. Front leg (right leg)
  drawPart(layers.rightLeg, 0.64, profile.torsoBottom - 0.03, rightLegAng, 0, -rightLegLift);

  // Subtle torso breathing squash & stretch around hips
  const breathSX = 1 - breath * 0.012;
  const breathSY = 1 + breath * 0.016 + (expression === 'sad' ? -0.025 : 0);

  // 3. Back arm + held prop (left side)
  drawPart(layers.leftArm, profile.leftArmEdge + 0.04, 0.44, leftArmAng + torsoTilt * 0.4, 0, breath * 0.8);

  // 4. Core torso/cloak
  drawPart(layers.torso, 0.5, profile.torsoBottom, torsoTilt, 0, 0, breathSX, breathSY);

  // 5. Head + hat + hair
  drawPart(
    layers.head,
    0.5,
    profile.headBottom - 0.04,
    headTilt + torsoTilt * 0.5,
    torsoTilt * dw * 0.08,
    headBob,
    1,
    isSpeaking && speakFrame === 2 ? 1.02 : 1
  );

  // 6. Front arm + held weapon/coin/leash/flask (right side)
  drawPart(layers.rightArm, profile.rightArmEdge - 0.04, 0.44, rightArmAng + torsoTilt * 0.4, 0, breath * 0.8);

  // 7. Ambient magical glow over glowing held props (orb, flame, crystal, lantern, coin!)
  if (profile.glow) {
    const gx = left + profile.glow.x * dw;
    const gy = top + profile.glow.y * dh + breath * 0.8;
    const pulse = 0.82 + Math.sin(time * 5.2 + x * 0.03) * 0.18;
    const gr = profile.glow.r * dh * pulse;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(gx, gy, 1, gx, gy, gr);
    g.addColorStop(0, profile.glow.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 8. Painted subtle ink-and-gold expression cue floating beside the head
  ctx.filter = 'none';
  drawExpressionCue(ctx, dw * 0.34, top + dh * 0.18, flip, expression, isSpeaking, speakFrame, time, height / 112);

  ctx.restore();
  return true;
}

function drawExpressionCue(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flip: number,
  expression: ExpressionId,
  isSpeaking: boolean,
  speakFrame: number,
  time: number,
  s: number
): void {
  if (expression === 'neutral' && !isSpeaking) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);

  if (expression === 'surprised') {
    ctx.fillStyle = '#9E2E24';
    ctx.strokeStyle = '#261A12';
    ctx.lineWidth = 1.6;
    ctx.font = 'bold 20px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.strokeText('!', 0, -Math.abs(Math.sin(time * 9)) * 4);
    ctx.fillText('!', 0, -Math.abs(Math.sin(time * 9)) * 4);
  } else if (expression === 'angry') {
    ctx.strokeStyle = '#B83428';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -3); ctx.lineTo(-2, -3); ctx.lineTo(-2, -7);
    ctx.moveTo(2, -7); ctx.lineTo(2, -3); ctx.lineTo(6, -3);
    ctx.moveTo(6, 1); ctx.lineTo(2, 1); ctx.lineTo(2, 5);
    ctx.moveTo(-2, 5); ctx.lineTo(-2, 1); ctx.lineTo(-6, 1);
    ctx.stroke();
  } else if (expression === 'sad') {
    ctx.fillStyle = '#7FB6D4';
    ctx.strokeStyle = '#261A12';
    ctx.lineWidth = 1.4;
    const dropY = (time * 14) % 8;
    ctx.beginPath();
    ctx.moveTo(0, -6 + dropY * 0.4);
    ctx.quadraticCurveTo(6, 2 + dropY * 0.4, 0, 7 + dropY * 0.4);
    ctx.quadraticCurveTo(-6, 2 + dropY * 0.4, 0, -6 + dropY * 0.4);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'happy') {
    ctx.fillStyle = '#F2C95A';
    ctx.strokeStyle = '#261A12';
    ctx.lineWidth = 1.1;
    const sc = 0.8 + Math.sin(time * 6) * 0.22;
    ctx.scale(sc, sc);
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.lineTo(2.4, -2.4); ctx.lineTo(8, 0);
    ctx.lineTo(2.4, 2.4); ctx.lineTo(0, 8); ctx.lineTo(-2.4, 2.4);
    ctx.lineTo(-8, 0); ctx.lineTo(-2.4, -2.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'mysterious') {
    ctx.fillStyle = '#D9C598';
    ctx.strokeStyle = '#261A12';
    ctx.lineWidth = 1.6;
    ctx.font = 'italic bold 16px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.strokeText('?', 0, Math.sin(time * 2.5) * 3);
    ctx.fillText('?', 0, Math.sin(time * 2.5) * 3);
  } else if (isSpeaking && speakFrame > 0) {
    // Soft ink voice ripples near head while speaking
    ctx.strokeStyle = 'rgba(235, 206, 134, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 4, 5 + speakFrame * 3, -0.7, 0.7);
    ctx.stroke();
  }

  ctx.restore();
}
