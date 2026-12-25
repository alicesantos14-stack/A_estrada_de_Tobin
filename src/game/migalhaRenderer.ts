import { ExpressionId } from './types';

interface MigalhaLayers {
  full: HTMLImageElement;
  tail: HTMLCanvasElement;
  backLegNear: HTMLCanvasElement;
  backLegFar: HTMLCanvasElement;
  frontLegFar: HTMLCanvasElement;
  frontLegNear: HTMLCanvasElement;
  body: HTMLCanvasElement;
  head: HTMLCanvasElement;
  w: number;
  h: number;
}

let cached: MigalhaLayers | 'loading' | 'error' | null = null;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 0.0001)));
  return t * t * (3 - 2 * t);
}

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

function sliceMigalha(img: HTMLImageElement): MigalhaLayers {
  const w = img.naturalWidth || 284;
  const h = img.naturalHeight || 308;

  // Tail plume on left side
  const tail = makeLayer(img, w, h, (nx, ny) => {
    const xFade = 1 - smoothstep(0.20, 0.30, nx);
    const yTop = smoothstep(0.18, 0.28, ny);
    const yBot = 1 - smoothstep(0.54, 0.62, ny);
    return xFade * yTop * yBot;
  });

  // 4 articulated paws/legs with soft feathered hip/shoulder tops tucked under cloak
  const backLegNear = makeLayer(img, w, h, (nx, ny) => {
    const yTop = smoothstep(0.64, 0.74, ny);
    const xFade = 1 - smoothstep(0.32, 0.40, nx);
    return yTop * xFade;
  });

  const backLegFar = makeLayer(img, w, h, (nx, ny) => {
    const yTop = smoothstep(0.68, 0.76, ny);
    const xLeft = smoothstep(0.33, 0.40, nx);
    const xRight = 1 - smoothstep(0.50, 0.56, nx);
    return yTop * xLeft * xRight;
  });

  const frontLegNear = makeLayer(img, w, h, (nx, ny) => {
    const yTop = smoothstep(0.60, 0.70, ny);
    const xLeft = smoothstep(0.49, 0.56, nx);
    const xRight = 1 - smoothstep(0.68, 0.74, nx);
    return yTop * xLeft * xRight;
  });

  const frontLegFar = makeLayer(img, w, h, (nx, ny) => {
    const yTop = smoothstep(0.64, 0.74, ny);
    const xLeft = smoothstep(0.66, 0.72, nx);
    const xRight = 1 - smoothstep(0.84, 0.90, nx);
    return yTop * xLeft * xRight;
  });

  // Core body: leaf cloak, saddlebag, bedroll, wildflower bottle, paw medallion
  const body = makeLayer(img, w, h, (nx, ny) => {
    const xLeft = smoothstep(0.14, 0.24, nx);
    const yTop = smoothstep(0.26, 0.34, ny);
    const yBot = 1 - smoothstep(0.72, 0.80, ny);
    return xLeft * yTop * yBot;
  });

  // Expressive head + floppy ears
  const head = makeLayer(img, w, h, (nx, ny) => {
    const xLeft = smoothstep(0.40, 0.48, nx);
    const yBot = 1 - smoothstep(0.29, 0.37, ny);
    return xLeft * yBot;
  });

  return { full: img, tail, backLegNear, backLegFar, frontLegFar, frontLegNear, body, head, w, h };
}

export function preloadMigalha(): void {
  if (cached) return;
  cached = 'loading';
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      cached = sliceMigalha(img);
    } catch {
      cached = 'error';
    }
  };
  img.onerror = () => {
    cached = 'error';
  };
  img.src = '/assets/sprites/migalha.png';
}

function getLayers(): MigalhaLayers | null {
  if (!cached) {
    preloadMigalha();
    return null;
  }
  if (cached === 'loading' || cached === 'error') return null;
  return cached;
}

function drawPart(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  dw: number,
  dh: number,
  pivotNX: number,
  pivotNY: number,
  angle: number,
  offX = 0,
  offY = 0,
  scaleX = 1,
  scaleY = 1
): void {
  const left = -dw / 2;
  const top = -dh;
  ctx.save();
  ctx.translate(left + pivotNX * dw + offX, top + pivotNY * dh + offY);
  ctx.rotate(angle);
  ctx.scale(scaleX, scaleY);
  ctx.drawImage(canvas, -pivotNX * dw, -pivotNY * dh, dw, dh);
  ctx.restore();
}

function drawMigalhaCue(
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
    ctx.font = 'bold 22px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.strokeText('!', 0, -Math.abs(Math.sin(time * 9)) * 4);
    ctx.fillText('!', 0, -Math.abs(Math.sin(time * 9)) * 4);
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
    ctx.lineWidth = 1.5;
    ctx.font = 'italic bold 18px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.strokeText('?', 0, Math.sin(time * 2.5) * 3);
    ctx.fillText('?', 0, Math.sin(time * 2.5) * 3);
  } else if (expression === 'sad') {
    ctx.fillStyle = '#7FB6D4';
    ctx.strokeStyle = '#261A12';
    ctx.lineWidth = 1.4;
    const dropY = (time * 14) % 8;
    ctx.beginPath();
    ctx.moveTo(0, -5 + dropY * 0.35);
    ctx.quadraticCurveTo(6, 2 + dropY * 0.35, 0, 7 + dropY * 0.35);
    ctx.quadraticCurveTo(-6, 2 + dropY * 0.35, 0, -5 + dropY * 0.35);
    ctx.fill();
    ctx.stroke();
  } else if (isSpeaking && speakFrame > 0) {
    ctx.strokeStyle = 'rgba(235, 206, 134, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 4, 5 + speakFrame * 3, -0.7, 0.7);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws the user's real illustrated Migalha sprite as an articulated 4-legged puppet
 * with wagging tail, diagonal trotting paws, breathing cloak, wildflower jar glow,
 * and expressive nodding head!
 */
export function drawWatercolorMigalha(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  groundY: number,
  facing: number,
  runPhase: number,
  moving: boolean,
  time: number,
  expression: ExpressionId = 'neutral',
  isSpeaking = false,
  speakFrame = 0,
  height = 72
): void {
  const layers = getLayers();
  if (!layers) return;

  const { w, h } = layers;
  const scale = height / h;
  const dw = w * scale;
  const dh = h * scale;
  const flip = facing < 0 ? -1 : 1;

  const stride = moving ? Math.sin(runPhase) : 0;
  const strideCos = moving ? Math.cos(runPhase) : 0;
  const hop = moving ? -Math.abs(stride) * (height * 0.08) : 0;
  const breath = Math.sin(time * (expression === 'happy' ? 4.2 : 2.5));
  const tailWag = Math.sin(time * (moving ? 14 : expression === 'happy' ? 11 : 5.5)) * (moving ? 0.28 : expression === 'happy' ? 0.26 : 0.14);

  const speakBounce = isSpeaking
    ? (speakFrame === 2 ? -3.0 : speakFrame === 1 ? -1.3 : 0) * (height / 72)
    : 0;
  const exprLift =
    expression === 'surprised'
      ? -4 * (height / 72)
      : expression === 'happy'
      ? -Math.abs(Math.sin(time * 5.2)) * 2.5 * (height / 72)
      : expression === 'sad'
      ? 2 * (height / 72)
      : 0;

  const headTilt =
    (isSpeaking ? Math.sin(time * 10) * 0.07 : Math.sin(time * 2.0) * 0.03) +
    (expression === 'mysterious' ? -0.14 : 0) +
    (expression === 'sad' ? 0.14 : 0) +
    (expression === 'happy' ? -0.06 : 0) +
    (expression === 'surprised' ? -0.1 : 0);

  ctx.save();
  ctx.translate(screenX, groundY);

  // Subtle dust puffs trailing behind running paws
  if (moving) {
    for (let i = 0; i < 2; i++) {
      const p = (time * 3.8 + i * 0.5) % 1;
      ctx.fillStyle = `rgba(222, 206, 178, ${(1 - p) * 0.34})`;
      ctx.beginPath();
      ctx.arc(-facing * (14 + p * 22), -2 - p * 8, 2.2 + p * 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soft warm contact shadow beneath paws
  ctx.fillStyle = 'rgba(22, 14, 9, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 2, dw * 0.34, Math.max(4, height * 0.07), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, hop + speakBounce + exprLift);
  ctx.scale(flip, 1);

  // 1. Wagging fluffy tail
  drawPart(ctx, layers.tail, dw, dh, 0.25, 0.49, tailWag);

  // 2. Far legs (diagonal trotting gait!)
  drawPart(
    ctx,
    layers.backLegFar,
    dw,
    dh,
    0.43,
    0.71,
    moving ? -stride * 0.28 : 0,
    0,
    moving ? -Math.max(0, -strideCos) * dh * 0.04 : 0
  );
  drawPart(
    ctx,
    layers.frontLegFar,
    dw,
    dh,
    0.74,
    0.70,
    moving ? stride * 0.28 : 0,
    0,
    moving ? -Math.max(0, strideCos) * dh * 0.04 : 0
  );

  // 3. Near legs (opposite diagonal phase!)
  drawPart(
    ctx,
    layers.backLegNear,
    dw,
    dh,
    0.29,
    0.70,
    moving ? stride * 0.30 : 0,
    0,
    moving ? -Math.max(0, strideCos) * dh * 0.045 : 0
  );
  drawPart(
    ctx,
    layers.frontLegNear,
    dw,
    dh,
    0.61,
    0.68,
    moving ? -stride * 0.30 : 0,
    0,
    moving ? -Math.max(0, -strideCos) * dh * 0.045 : 0
  );

  // 4. Core mossy cloak + saddlebag + bedroll + wildflower bottle (gentle breathing)
  drawPart(
    ctx,
    layers.body,
    dw,
    dh,
    0.52,
    0.65,
    moving ? 0.035 * stride : 0,
    0,
    breath * dh * 0.008,
    1 - breath * 0.012,
    1 + breath * 0.018
  );

  // 5. Gentle sunlit glint on the hanging glass wildflower jar
  const jx = -dw / 2 + 0.40 * dw;
  const jy = -dh + 0.56 * dh + breath * dh * 0.008;
  const jPulse = 0.72 + Math.sin(time * 4.2 + screenX * 0.02) * 0.28;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const jg = ctx.createRadialGradient(jx, jy, 1, jx, jy, dh * 0.10 * jPulse);
  jg.addColorStop(0, 'rgba(255, 232, 156, 0.38)');
  jg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = jg;
  ctx.beginPath();
  ctx.arc(jx, jy, dh * 0.10 * jPulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 6. Expressive head + floppy ears
  drawPart(
    ctx,
    layers.head,
    dw,
    dh,
    0.68,
    0.31,
    headTilt,
    0,
    breath * dh * 0.012 + (isSpeaking && speakFrame === 2 ? -dh * 0.018 : 0),
    1,
    isSpeaking && speakFrame === 2 ? 1.025 : 1
  );

  // 7. Expression reaction cue beside head (un-flipped so ? and ! never mirror)
  drawMigalhaCue(ctx, dw * 0.40, -dh * 0.84, flip, expression, isSpeaking, speakFrame, time, Math.max(0.75, height / 88));

  ctx.restore();
}

/**
 * Live 60fps animated Migalha portrait using the exact real extracted sprite!
 */
export function drawWatercolorMigalhaPortrait(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  expression: ExpressionId,
  isSpeaking: boolean,
  speakFrame: number
): void {
  drawWatercolorMigalha(
    ctx,
    w * 0.52,
    h - 6,
    1,
    time * 4.8,
    isSpeaking && (expression === 'happy' || expression === 'surprised'),
    time,
    expression,
    isSpeaking,
    speakFrame,
    h * 0.88
  );
}
