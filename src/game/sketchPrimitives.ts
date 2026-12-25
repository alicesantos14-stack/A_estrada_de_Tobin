// Hand-drawn ink, graphite crosshatching & watercolor animation primitives
// Inspired by the user's attached medieval sketches: castles, bridges, mountains,
// forests, ships, oil lamps, campfires, potions, knights, hooded figures & kings.

export const SKETCH_INK = '#1E1712';
export const SKETCH_INK_SOFT = 'rgba(30, 23, 18, 0.58)';
export const SKETCH_PAPER = '#EFE5CC';
export const SKETCH_GOLD = '#D9A74A';
export const SKETCH_EMBER = '#E8832E';
export const SKETCH_CRIMSON = '#8C352B';

// Deterministic pseudo-random helper so ink jitter stays organic without strobing wildly
export function hashRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Low-framerate "pencil boil" phase (like hand-drawn 8fps studio animation).
 * Returns a small integer that gently steps 6–8 times per second.
 */
export function boilFrame(time: number, fps = 6): number {
  return Math.floor(time * fps) % 3;
}

/**
 * Organic double-pass hand-inked line stroke with subtle wobble.
 */
export function sketchLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed = 1,
  jitter = 1.6,
  lineWidth = 1.7,
  color = SKETCH_INK
): void {
  const mx = (x1 + x2) * 0.5 + (hashRand(seed) - 0.5) * jitter * 2;
  const my = (y1 + y2) * 0.5 + (hashRand(seed + 7) - 0.5) * jitter * 2;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();

  // Faint second sketch pass for authentic graphite/ink feel
  ctx.globalAlpha *= 0.34;
  ctx.lineWidth = lineWidth * 0.72;
  ctx.beginPath();
  ctx.moveTo(x1 + (hashRand(seed + 3) - 0.5) * jitter, y1 + (hashRand(seed + 5) - 0.5) * jitter);
  ctx.quadraticCurveTo(
    mx + (hashRand(seed + 11) - 0.5) * jitter,
    my + (hashRand(seed + 13) - 0.5) * jitter,
    x2 + (hashRand(seed + 17) - 0.5) * jitter,
    y2 + (hashRand(seed + 19) - 0.5) * jitter
  );
  ctx.stroke();
  ctx.restore();
}

/**
 * Diagonal pencil/pen crosshatching inside a rectangular area.
 */
export function drawHatchRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  spacing = 5.5,
  cross = false,
  alpha = 0.28,
  color = SKETCH_INK
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 0.95;

  const span = w + h;
  for (let i = -h; i < span; i += spacing) {
    ctx.beginPath();
    ctx.moveTo(x + i, y + h);
    ctx.lineTo(x + i + h * 0.72, y);
    ctx.stroke();
  }
  if (cross) {
    ctx.globalAlpha = alpha * 0.65;
    for (let i = -h; i < span; i += spacing * 1.25) {
      ctx.beginPath();
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i + h * 0.62, y + h);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Stippled ink-and-wash cloud inspired by the mountain reference sheet.
 */
export function drawSketchCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tint = 'rgba(244, 237, 222, 0.42)',
  inkColor = 'rgba(30, 23, 18, 0.36)'
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = tint;
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.25;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-w * 0.46, h * 0.2);
  ctx.quadraticCurveTo(-w * 0.52, -h * 0.15, -w * 0.28, -h * 0.25);
  ctx.quadraticCurveTo(-w * 0.14, -h * 0.62, w * 0.08, -h * 0.46);
  ctx.quadraticCurveTo(w * 0.26, -h * 0.62, w * 0.36, -h * 0.2);
  ctx.quadraticCurveTo(w * 0.52, -h * 0.08, w * 0.44, h * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal ink hatching under the cloud belly
  ctx.beginPath();
  ctx.moveTo(-w * 0.36, h * 0.12);
  ctx.lineTo(w * 0.34, h * 0.12);
  ctx.moveTo(-w * 0.24, h * 0.2);
  ctx.lineTo(w * 0.22, h * 0.2);
  ctx.strokeStyle = inkColor;
  ctx.globalAlpha = 0.55;
  ctx.stroke();
  ctx.restore();
}

/**
 * Hand-drawn mountain peak with ink ridge fissures, watercolor wash, tiny pines, and optional waterfall.
 */
export function drawSketchMountain(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  washColor: string,
  shadowColor: string,
  seed: number,
  hasWaterfall = false,
  time = 0
): void {
  const hw = w * 0.5;
  const peakX = x + (hashRand(seed) - 0.5) * w * 0.14;
  const peakY = baseY - h;

  ctx.save();
  // Base watercolor silhouette
  ctx.fillStyle = washColor;
  ctx.beginPath();
  ctx.moveTo(x - hw, baseY);
  ctx.lineTo(x - hw * 0.62, baseY - h * 0.46);
  ctx.lineTo(x - hw * 0.28, baseY - h * 0.68);
  ctx.lineTo(peakX, peakY);
  ctx.lineTo(x + hw * 0.34, baseY - h * 0.62);
  ctx.lineTo(x + hw * 0.72, baseY - h * 0.36);
  ctx.lineTo(x + hw, baseY);
  ctx.closePath();
  ctx.fill();

  // Right shadow ridge face
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(peakX + hw * 0.08, baseY - h * 0.58);
  ctx.lineTo(peakX - hw * 0.04, baseY - h * 0.34);
  ctx.lineTo(peakX + hw * 0.18, baseY);
  ctx.lineTo(x + hw, baseY);
  ctx.lineTo(x + hw * 0.72, baseY - h * 0.36);
  ctx.lineTo(x + hw * 0.34, baseY - h * 0.62);
  ctx.closePath();
  ctx.fill();

  // Hatching along shadow ridge
  ctx.save();
  ctx.clip();
  drawHatchRect(ctx, peakX - 10, peakY, hw + 20, h, 7, false, 0.22, SKETCH_INK);
  ctx.restore();

  // Bold ink outer outline
  ctx.strokeStyle = 'rgba(30, 23, 18, 0.72)';
  ctx.lineWidth = 1.65;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - hw, baseY);
  ctx.lineTo(x - hw * 0.62, baseY - h * 0.46);
  ctx.lineTo(x - hw * 0.28, baseY - h * 0.68);
  ctx.lineTo(peakX, peakY);
  ctx.lineTo(x + hw * 0.34, baseY - h * 0.62);
  ctx.lineTo(x + hw * 0.72, baseY - h * 0.36);
  ctx.lineTo(x + hw, baseY);
  ctx.stroke();

  // Spine fissures
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(peakX - hw * 0.06, baseY - h * 0.66);
  ctx.lineTo(peakX + hw * 0.06, baseY - h * 0.42);
  ctx.lineTo(peakX - hw * 0.02, baseY - h * 0.18);
  ctx.stroke();

  // Optional animated mountain waterfall (from the mountain sheet!)
  if (hasWaterfall) {
    const wx = peakX - hw * 0.08;
    const wyTop = baseY - h * 0.52;
    ctx.strokeStyle = 'rgba(205, 228, 238, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx, wyTop);
    ctx.quadraticCurveTo(wx - 8, wyTop + h * 0.25, wx + 2, baseY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 7]);
    ctx.lineDashOffset = -time * 26;
    ctx.beginPath();
    ctx.moveTo(wx, wyTop);
    ctx.quadraticCurveTo(wx - 8, wyTop + h * 0.25, wx + 2, baseY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

/**
 * Lush watercolor & ink oak tree directly inspired by the attached Forest sprite sheet.
 */
export function drawSketchTreeOak(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale = 1,
  sway = 0,
  tint: 'olive' | 'autumn' | 'mist' | 'snow' = 'olive'
): void {
  const palette =
    tint === 'autumn'
      ? { dark: '#543A26', mid: '#8C6232', light: '#C49445', trunk: '#473121' }
      : tint === 'mist'
      ? { dark: '#2E3A36', mid: '#485952', light: '#6B7D72', trunk: '#362C24' }
      : tint === 'snow'
      ? { dark: '#3B4245', mid: '#636E70', light: '#D8DAD2', trunk: '#3E332B' }
      : { dark: '#334529', mid: '#587039', light: '#95AB54', trunk: '#4A3828' };

  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(25, 19, 13, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gnarled trunk with roots
  ctx.fillStyle = palette.trunk;
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-18, 2);
  ctx.quadraticCurveTo(-8, -14, -9, -46);
  ctx.lineTo(-22, -62);
  ctx.lineTo(-14, -64);
  ctx.lineTo(-4, -52);
  ctx.lineTo(4, -52);
  ctx.lineTo(16, -65);
  ctx.lineTo(22, -60);
  ctx.lineTo(9, -44);
  ctx.quadraticCurveTo(9, -14, 20, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bark hatch strokes
  ctx.strokeStyle = 'rgba(20, 14, 9, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.lineTo(-3, -38);
  ctx.moveTo(4, -2);
  ctx.lineTo(2, -32);
  ctx.stroke();

  // Layered leafy canopy with gentle breeze sway
  ctx.translate(sway, -68);
  const drawLobeCluster = (ox: number, oy: number, r: number, color: string, outline: boolean) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.arc(ox - r * 0.58, oy + r * 0.14, r * 0.72, 0, Math.PI * 2);
    ctx.arc(ox + r * 0.58, oy + r * 0.18, r * 0.68, 0, Math.PI * 2);
    ctx.arc(ox - r * 0.25, oy - r * 0.36, r * 0.65, 0, Math.PI * 2);
    ctx.arc(ox + r * 0.28, oy - r * 0.32, r * 0.6, 0, Math.PI * 2);
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = SKETCH_INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  // Back shadow foliage
  drawLobeCluster(0, 6, 30, palette.dark, true);
  drawLobeCluster(-24, 12, 22, palette.dark, true);
  drawLobeCluster(24, 10, 22, palette.dark, true);
  // Mid foliage
  drawLobeCluster(0, -6, 26, palette.mid, false);
  drawLobeCluster(-18, 0, 19, palette.mid, false);
  drawLobeCluster(18, -2, 18, palette.mid, false);
  // Sunlit crown highlights (top-left light like the Forest sheet!)
  drawLobeCluster(-10, -16, 17, palette.light, false);
  drawLobeCluster(10, -14, 14, palette.light, false);

  // Subtle leaf ink arc accents
  ctx.strokeStyle = 'rgba(26, 20, 14, 0.5)';
  ctx.lineWidth = 1.25;
  for (const [lx, ly, lr] of [
    [-26, 4, 10],
    [-8, -26, 12],
    [16, -20, 10],
    [28, 6, 9],
  ]) {
    ctx.beginPath();
    ctx.arc(lx, ly, lr, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Tiered spruce pine tree inspired by the Forest sheet.
 */
export function drawSketchPine(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale = 1,
  sway = 0,
  tint: 'olive' | 'snow' | 'mist' = 'olive'
): void {
  const leafDark = tint === 'snow' ? '#4C575C' : tint === 'mist' ? '#2B3834' : '#324529';
  const leafLight = tint === 'snow' ? '#DCDAD2' : tint === 'mist' ? '#51635B' : '#657D40';

  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  // Trunk
  ctx.fillStyle = '#4A3624';
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(-4, -18, 8, 20);
  ctx.strokeRect(-4, -18, 8, 20);

  // 4 shaggy evergreen bough tiers
  for (let i = 0; i < 4; i++) {
    const ty = -14 - i * 17;
    const tw = 24 - i * 4.5;
    const ox = sway * (i + 1) * 0.28;
    ctx.fillStyle = i < 2 ? leafDark : leafLight;
    ctx.beginPath();
    ctx.moveTo(ox, ty - 24);
    ctx.lineTo(ox - tw, ty + 4);
    ctx.lineTo(ox - tw * 0.45, ty - 1);
    ctx.lineTo(ox, ty + 6);
    ctx.lineTo(ox + tw * 0.45, ty - 1);
    ctx.lineTo(ox + tw, ty + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Faceted mossy rock boulder from the Forest sheet.
 */
export function drawSketchBoulder(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  w = 42,
  h = 26,
  mossy = true,
  seed = 1
): void {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#8C7E6B';
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 2);
  ctx.lineTo(-w * 0.42, -h * 0.58);
  ctx.lineTo(-w * 0.1, -h * (0.95 + hashRand(seed) * 0.15));
  ctx.lineTo(w * 0.28, -h * 0.8);
  ctx.lineTo(w * 0.48, -h * 0.3);
  ctx.lineTo(w * 0.44, 2);
  ctx.closePath();
  ctx.fill();

  // Right shadow facet
  ctx.fillStyle = 'rgba(42, 34, 26, 0.26)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.1, -h);
  ctx.lineTo(w * 0.28, -h * 0.8);
  ctx.lineTo(w * 0.48, -h * 0.3);
  ctx.lineTo(w * 0.44, 2);
  ctx.lineTo(w * 0.04, 2);
  ctx.lineTo(0, -h * 0.46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (mossy) {
    ctx.fillStyle = '#6D8241';
    ctx.beginPath();
    ctx.moveTo(-w * 0.34, -h * 0.65);
    ctx.quadraticCurveTo(-w * 0.05, -h * 1.05, w * 0.22, -h * 0.78);
    ctx.quadraticCurveTo(0, -h * 0.55, -w * 0.34, -h * 0.65);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Fallen wooden log from the Forest sheet.
 */
export function drawSketchLog(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  w = 72
): void {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#9C7A4C';
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.rect(-w / 2, -13, w, 13);
  ctx.fill();
  ctx.stroke();
  // End grain spiral
  ctx.fillStyle = '#C9AE7E';
  ctx.beginPath();
  ctx.ellipse(-w / 2, -6.5, 5, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Bark dashes
  ctx.strokeStyle = 'rgba(30, 22, 16, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.28, -9);
  ctx.lineTo(w * 0.14, -9);
  ctx.moveTo(-w * 0.05, -4);
  ctx.lineTo(w * 0.38, -4);
  ctx.stroke();
  ctx.restore();
}

/**
 * Detailed crosshatched medieval castle inspired by the attached castle drawings!
 */
export function drawSketchCastle(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale = 1,
  variant: 'keep' | 'pointed' | 'dark' = 'keep',
  time = 0
): void {
  const stoneMain = variant === 'dark' ? '#5E5854' : '#C9BFA8';
  const stoneShade = variant === 'dark' ? '#3B3532' : '#968B78';
  const roofColor = variant === 'dark' ? '#3B3C42' : variant === 'pointed' ? '#707880' : '#8A7E6E';

  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 2.1;
  ctx.lineJoin = 'round';

  // Flanking round towers
  for (const tx of [-86, 86]) {
    ctx.fillStyle = stoneMain;
    ctx.fillRect(tx - 24, -142, 48, 142);
    ctx.fillStyle = stoneShade;
    ctx.fillRect(tx, -142, 24, 142);
    drawHatchRect(ctx, tx - 2, -142, 26, 142, 5.5, false, 0.3);
    ctx.strokeRect(tx - 24, -142, 48, 142);

    if (variant === 'pointed' || variant === 'dark') {
      // Conical shingled roof
      ctx.fillStyle = roofColor;
      ctx.beginPath();
      ctx.moveTo(tx - 32, -142);
      ctx.lineTo(tx, -214);
      ctx.lineTo(tx + 32, -142);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Shingle lines
      ctx.lineWidth = 1;
      for (let ry = -156; ry > -204; ry -= 12) {
        const ratio = (ry + 214) / 72;
        ctx.beginPath();
        ctx.moveTo(tx - 28 * ratio, ry);
        ctx.lineTo(tx + 28 * ratio, ry);
        ctx.stroke();
      }
      ctx.lineWidth = 2.1;
      // Finial spike
      sketchLine(ctx, tx, -214, tx, -228, tx, 0.5, 1.8);
    } else {
      // Crenellations
      for (let cx = tx - 26; cx < tx + 26; cx += 14) {
        ctx.fillStyle = stoneMain;
        ctx.fillRect(cx, -156, 9, 14);
        ctx.strokeRect(cx, -156, 9, 14);
      }
    }

    // Slit windows
    ctx.fillStyle = '#241B14';
    ctx.beginPath();
    ctx.arc(tx, -96, 5, Math.PI, 0);
    ctx.lineTo(tx + 5, -78);
    ctx.lineTo(tx - 5, -78);
    ctx.closePath();
    ctx.fill();
  }

  // Central curtain wall
  ctx.fillStyle = stoneMain;
  ctx.fillRect(-62, -108, 124, 108);
  drawHatchRect(ctx, -62, -108, 124, 108, 9, false, 0.14);
  ctx.strokeRect(-62, -108, 124, 108);
  for (let cx = -62; cx < 62; cx += 18) {
    ctx.fillStyle = stoneMain;
    ctx.fillRect(cx, -120, 11, 12);
    ctx.strokeRect(cx, -120, 11, 12);
  }

  // Tall central keep tower
  ctx.fillStyle = stoneMain;
  ctx.fillRect(-38, -222, 76, 114);
  ctx.fillStyle = stoneShade;
  ctx.fillRect(2, -222, 36, 114);
  drawHatchRect(ctx, 2, -222, 36, 114, 5, true, 0.25);
  ctx.strokeRect(-38, -222, 76, 114);

  if (variant === 'pointed' || variant === 'dark') {
    ctx.fillStyle = roofColor;
    ctx.beginPath();
    ctx.moveTo(-48, -222);
    ctx.lineTo(0, -310);
    ctx.lineTo(48, -222);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Little fluttering pennant
    const wave = Math.sin(time * 4.5) * 4;
    ctx.fillStyle = variant === 'dark' ? SKETCH_CRIMSON : SKETCH_GOLD;
    ctx.beginPath();
    ctx.moveTo(0, -326);
    ctx.lineTo(24, -320 + wave);
    ctx.lineTo(0, -312);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    sketchLine(ctx, 0, -310, 0, -330, 5, 0.4, 2);
  } else {
    for (let cx = -42; cx < 42; cx += 15) {
      ctx.fillStyle = stoneMain;
      ctx.fillRect(cx, -238, 10, 16);
      ctx.strokeRect(cx, -238, 10, 16);
    }
  }

  // Keep gothic windows
  ctx.fillStyle = variant === 'dark' ? '#E8832E' : '#241B14';
  for (const [wx, wy] of [[-14, -182], [14, -182], [0, -148]]) {
    ctx.beginPath();
    ctx.arc(wx, wy, 5.5, Math.PI, 0);
    ctx.lineTo(wx + 5.5, wy + 14);
    ctx.lineTo(wx - 5.5, wy + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Arched wooden studded gate
  ctx.fillStyle = variant === 'dark' ? '#36211A' : '#5E442F';
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-24, -52);
  ctx.arc(0, -52, 24, Math.PI, 0);
  ctx.lineTo(24, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Gate planks & crosshatching
  for (let gx = -16; gx <= 16; gx += 8) {
    sketchLine(ctx, gx, 0, gx, -68 + Math.abs(gx) * 0.5, gx + 10, 0.5, 1.1);
  }

  // Tiny ink bushes flanking gate (from watercolor castle sheet!)
  ctx.fillStyle = '#4E6338';
  for (const bx of [-42, -52, 42, 52]) {
    ctx.beginPath();
    ctx.arc(bx, -5, 8, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Half-timbered medieval thatched cottage inspired by the village reference sheets.
 */
export function drawSketchCottage(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale = 1,
  glowingDoor = true,
  time = 0
): void {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';

  // Cozy plaster wall with timber framing
  ctx.fillStyle = '#D9CEB4';
  ctx.fillRect(-86, -118, 172, 118);
  drawHatchRect(ctx, 20, -118, 66, 118, 7, false, 0.16);
  ctx.strokeRect(-86, -118, 172, 118);

  // Dark timber beams
  ctx.strokeStyle = '#4A3525';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-86, -58);
  ctx.lineTo(86, -58);
  ctx.moveTo(-42, -118);
  ctx.lineTo(-42, 0);
  ctx.moveTo(42, -118);
  ctx.lineTo(42, 0);
  ctx.moveTo(-86, -58);
  ctx.lineTo(-42, -118);
  ctx.moveTo(42, -118);
  ctx.lineTo(86, -58);
  ctx.stroke();

  // Chimney & drifting smoke curls
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#8C7E6E';
  ctx.fillRect(42, -206, 22, 68);
  ctx.strokeRect(42, -206, 22, 68);
  for (let i = 0; i < 4; i++) {
    const t = ((time * 0.45 + i * 0.25) % 1);
    const sx = 53 + Math.sin(time * 2 + i) * 8 + t * 24;
    const sy = -212 - t * 68;
    ctx.fillStyle = `rgba(232, 224, 208, ${(1 - t) * 0.45})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 6 + t * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Steep hatched roof
  ctx.fillStyle = '#9C7847';
  ctx.beginPath();
  ctx.moveTo(-106, -112);
  ctx.lineTo(0, -198);
  ctx.lineTo(106, -112);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  drawHatchRect(ctx, -106, -198, 212, 90, 6.5, false, 0.34);
  ctx.restore();
  ctx.stroke();

  // Warm flickering doorway glow
  const flicker = 0.85 + Math.sin(time * 6.4) * 0.12;
  if (glowingDoor) {
    const glow = ctx.createRadialGradient(0, -42, 6, 0, -42, 118);
    glow.addColorStop(0, `rgba(245, 178, 72, ${0.46 * flicker})`);
    glow.addColorStop(1, 'rgba(245, 178, 72, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -42, 118, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = glowingDoor ? '#F0B654' : '#5E442E';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-26, -66);
  ctx.arc(0, -66, 26, Math.PI, 0);
  ctx.lineTo(26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm paned windows
  for (const wx of [-74, 48]) {
    ctx.fillStyle = glowingDoor ? `rgba(242, 188, 86, ${0.88 * flicker})` : '#362B22';
    ctx.fillRect(wx, -96, 24, 26);
    ctx.strokeRect(wx, -96, 24, 26);
    sketchLine(ctx, wx + 12, -96, wx + 12, -70, wx, 0.3, 1.2);
    sketchLine(ctx, wx, -83, wx + 24, -83, wx + 3, 0.3, 1.2);
  }

  ctx.restore();
}

/**
 * Multi-arch stone bridge inspired directly by the attached bridges sheet!
 */
export function drawSketchBridge(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  w = 340
): void {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 2.1;

  // Dark river chasm underneath
  ctx.fillStyle = '#2A3D4A';
  ctx.fillRect(-w * 0.52, 12, w * 1.04, 110);

  // Arched masonry body
  ctx.fillStyle = '#B8AD96';
  ctx.beginPath();
  ctx.moveTo(-w * 0.52, 42);
  ctx.lineTo(-w * 0.52, -16);
  ctx.quadraticCurveTo(0, -44, w * 0.52, -16);
  ctx.lineTo(w * 0.52, 42);
  // Right arch cutout
  ctx.lineTo(w * 0.34, 42);
  ctx.arc(w * 0.2, 42, 42, 0, Math.PI, true);
  // Left arch cutout
  ctx.lineTo(-w * 0.06, 42);
  ctx.arc(-w * 0.2, 42, 42, 0, Math.PI, true);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  drawHatchRect(ctx, -w * 0.52, -44, w * 1.04, 90, 7, false, 0.2);
  ctx.restore();
  ctx.stroke();

  // Parapet stone railing line
  ctx.beginPath();
  ctx.moveTo(-w * 0.52, -4);
  ctx.quadraticCurveTo(0, -32, w * 0.52, -4);
  ctx.stroke();

  // Tiny mossy trees growing from bridge piers (exact motif from the reference sheet!)
  drawSketchTreeOak(ctx, -w * 0.44, -14, 0.32, 0, 'olive');
  drawSketchTreeOak(ctx, w * 0.44, -14, 0.32, 0, 'olive');

  ctx.restore();
}

/**
 * Sketched medieval sailing ship from the attached ships sheet!
 */
export function drawSketchShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  time = 0
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.8 + x * 0.01) * 3.5);
  ctx.rotate(Math.sin(time * 1.3 + x * 0.02) * 0.03);
  ctx.scale(scale, scale);
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';

  // Hull
  ctx.fillStyle = '#B8A689';
  ctx.beginPath();
  ctx.moveTo(-36, -6);
  ctx.lineTo(34, -8);
  ctx.quadraticCurveTo(42, -2, 28, 12);
  ctx.lineTo(-26, 12);
  ctx.quadraticCurveTo(-36, 6, -36, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Masts
  sketchLine(ctx, -8, -6, -8, -58, 1, 0.5, 1.8);
  sketchLine(ctx, 14, -7, 14, -46, 2, 0.5, 1.6);

  // Billowing hatched sails
  for (const [sx, sy, sw, sh] of [[-8, -50, 26, 30], [14, -40, 20, 22]]) {
    ctx.fillStyle = '#EFE6CE';
    ctx.beginPath();
    ctx.moveTo(sx - sw * 0.4, sy);
    ctx.quadraticCurveTo(sx + sw * 0.75, sy + sh * 0.45, sx - sw * 0.25, sy + sh);
    ctx.quadraticCurveTo(sx + sw * 0.15, sy + sh * 0.5, sx - sw * 0.4, sy);
    ctx.fill();
    ctx.stroke();
    // Vertical sail hatching lines
    ctx.lineWidth = 0.85;
    for (let k = -2; k <= 8; k += 5) {
      ctx.beginPath();
      ctx.moveTo(sx + k, sy + 2);
      ctx.lineTo(sx + k + 2, sy + sh - 2);
      ctx.stroke();
    }
    ctx.lineWidth = 1.6;
  }

  // Fluttering pennant
  ctx.fillStyle = SKETCH_CRIMSON;
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.lineTo(-22, -55 + Math.sin(time * 5) * 2);
  ctx.lineTo(-8, -52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Ornate oil lamp, melting candle, or campfire directly inspired by the attached
 * "Carpatian Gypsy Campfire" and "Oil Lamp" sheets!
 */
export function drawOilLampOrFire(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  kind: 'lantern' | 'candle' | 'campfire',
  time: number,
  scale = 1
): void {
  const flicker = 0.88 + Math.sin(time * 8.5 + x) * 0.12;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  // Warm radial amber glow
  const glowR = kind === 'campfire' ? 96 : 64;
  const gY = kind === 'lantern' ? -38 : kind === 'candle' ? -34 : -22;
  const glow = ctx.createRadialGradient(0, gY, 4, 0, gY, glowR * flicker);
  glow.addColorStop(0, `rgba(255, 198, 92, ${0.42 * flicker})`);
  glow.addColorStop(0.45, `rgba(232, 128, 42, ${0.18 * flicker})`);
  glow.addColorStop(1, 'rgba(232, 128, 42, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, gY, glowR * flicker, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 1.9;
  ctx.lineJoin = 'round';

  if (kind === 'lantern') {
    // Iron post
    ctx.fillStyle = '#403025';
    ctx.fillRect(-3, -64, 6, 64);
    ctx.strokeRect(-3, -64, 6, 64);
    // Curved brass lantern guard
    ctx.fillStyle = '#7A5E3E';
    ctx.beginPath();
    ctx.moveTo(-10, -24);
    ctx.lineTo(10, -24);
    ctx.lineTo(12, -46);
    ctx.lineTo(-12, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glass core
    ctx.fillStyle = 'rgba(255, 224, 138, 0.78)';
    ctx.beginPath();
    ctx.arc(0, -35, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawFlame(ctx, 0, -31, 0.62 * flicker, time);
  } else if (kind === 'candle') {
    // Brass holder + melting tallow candle
    ctx.fillStyle = '#7D603B';
    ctx.beginPath();
    ctx.ellipse(0, -2, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E8D8B8';
    ctx.fillRect(-4.5, -30, 9, 28);
    ctx.strokeRect(-4.5, -30, 9, 28);
    drawFlame(ctx, 0, -30, 0.72 * flicker, time);
  } else {
    // Stone ring + crossed firewood logs + roaring layered flame
    ctx.fillStyle = '#756858';
    for (const sx of [-16, -6, 6, 16]) {
      ctx.beginPath();
      ctx.ellipse(sx, -2, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#5C3C24';
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(12, -16);
    ctx.lineTo(14, -10);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.lineTo(-12, -16);
    ctx.lineTo(-14, -10);
    ctx.lineTo(12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawFlame(ctx, 0, -8, 1.45 * flicker, time);
  }

  ctx.restore();
}

function drawFlame(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, time: number): void {
  const sway = Math.sin(time * 9.2 + x) * 2.5 * s;
  ctx.save();
  ctx.translate(x, y);
  // Outer orange flame
  ctx.fillStyle = SKETCH_EMBER;
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-7 * s, 0);
  ctx.quadraticCurveTo(-8 * s, -12 * s, sway, -24 * s);
  ctx.quadraticCurveTo(8 * s, -12 * s, 7 * s, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Bright cream-yellow inner core
  ctx.fillStyle = '#FFE48C';
  ctx.beginPath();
  ctx.moveTo(-3.5 * s, -1 * s);
  ctx.quadraticCurveTo(-3 * s, -8 * s, sway * 0.5, -15 * s);
  ctx.quadraticCurveTo(3 * s, -8 * s, 3.5 * s, -1 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Flapping gothic bat from the attached dark castle sheet!
 */
export function drawSketchBat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  time = 0,
  phase = 0
): void {
  const flap = Math.sin(time * 10 + phase) * 11;
  ctx.save();
  ctx.translate(x, y + Math.cos(time * 3 + phase) * 6);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2B252E';
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.quadraticCurveTo(-12, -14 + flap, -26, -4 + flap);
  ctx.quadraticCurveTo(-18, 4 + flap * 0.5, -10, 2);
  ctx.quadraticCurveTo(-5, 7, 0, 5);
  ctx.quadraticCurveTo(5, 7, 10, 2);
  ctx.quadraticCurveTo(18, 4 + flap * 0.5, 26, -4 + flap);
  ctx.quadraticCurveTo(12, -14 + flap, 0, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Tiny crimson eyes
  ctx.fillStyle = '#D9644A';
  ctx.fillRect(-3, -2, 2, 2);
  ctx.fillRect(1, -2, 2, 2);
  ctx.restore();
}

/**
 * Carved autumn pumpkin prop from the attached gothic castle sheet!
 */
export function drawSketchPumpkin(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#D67B2E';
  ctx.strokeStyle = SKETCH_INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, -14, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Stem
  ctx.fillStyle = '#5C442E';
  ctx.fillRect(-3, -33, 6, 8);
  ctx.strokeRect(-3, -33, 6, 8);
  // Ribbing
  ctx.beginPath();
  ctx.ellipse(0, -14, 9, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Carved grin
  ctx.fillStyle = '#FFE07D';
  ctx.beginPath();
  ctx.moveTo(-7, -18); ctx.lineTo(-3, -15); ctx.lineTo(-8, -14); ctx.closePath();
  ctx.moveTo(7, -18); ctx.lineTo(3, -15); ctx.lineTo(8, -14); ctx.closePath();
  ctx.fill();
  ctx.restore();
}
