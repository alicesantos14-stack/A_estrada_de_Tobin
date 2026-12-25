import { ExpressionId, SceneData, SceneProp, SceneTheme } from './types';
import {
  boilFrame,
  drawHatchRect,
  drawOilLampOrFire,
  drawSketchBat,
  drawSketchBoulder,
  drawSketchBridge,
  drawSketchCastle,
  drawSketchCloud,
  drawSketchCottage,
  drawSketchLog,
  drawSketchMountain,
  drawSketchPine,
  drawSketchPumpkin,
  drawSketchShip,
  drawSketchTreeOak,
  SKETCH_CRIMSON,
  SKETCH_GOLD,
  SKETCH_INK,
  SKETCH_PAPER,
  sketchLine,
} from './sketchPrimitives';
import { drawChibiMigalha, drawChibiNPC, drawChibiTobin } from './chibiSprites';
import {
  drawAnimatedAnimal,
  drawAnimatedBuilding,
  drawAnimatedLightProp,
  drawAnimatedTree,
  drawCatalogAnimal,
  drawCatalogObject,
  drawWorldPropSprite,
} from './worldSprites';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

const INK = SKETCH_INK;
const PARCHMENT = SKETCH_PAPER;
const GOLD = SKETCH_GOLD;
const CRIMSON = SKETCH_CRIMSON;

let paperPatternCanvas: HTMLCanvasElement | null = null;

function getPaperGrainCanvas(): HTMLCanvasElement {
  if (paperPatternCanvas) return paperPatternCanvas;
  const c = document.createElement('canvas');
  c.width = 200;
  c.height = 200;
  const g = c.getContext('2d');
  if (g) {
    // Cold-press watercolor paper tooth & subtle diagonal sketchbook hatching
    for (let i = 0; i < 950; i++) {
      const rx = (i * 73) % 200;
      const ry = (i * 137) % 200;
      g.fillStyle = i % 3 === 0 ? 'rgba(30,22,16,0.04)' : 'rgba(255,248,228,0.042)';
      g.fillRect(rx, ry, 2, 1.5);
    }
    g.strokeStyle = 'rgba(30, 22, 16, 0.032)';
    g.lineWidth = 0.85;
    for (let i = -200; i < 400; i += 11) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 200, 200);
      g.stroke();
    }
  }
  paperPatternCanvas = c;
  return c;
}

export function initParticles(count = 60): Particle[] {
  const arr: Particle[] = [];
  for (let i = 0; i < count; i++) {
    arr.push({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.03,
      vy: 0.02 + Math.random() * 0.08,
      size: 1.5 + Math.random() * 3.5,
      alpha: 0.25 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return arr;
}

export function drawSkyAndCelestial(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: SceneTheme,
  time: number,
  cameraX: number
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.78);
  grad.addColorStop(0, theme.skyTop);
  grad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal ink engraving sky lines
  ctx.strokeStyle = 'rgba(30, 23, 18, 0.07)';
  ctx.lineWidth = 1;
  for (let y = 16; y < h * 0.56; y += 13) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Storm lightning flash
  if (theme.weather === 'storm') {
    const flash = Math.sin(time * 0.9) > 0.968 || Math.sin(time * 2.3 + 1.2) > 0.992;
    if (flash) {
      ctx.fillStyle = 'rgba(250, 240, 204, 0.24)';
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Celestial body (ink-outlined sun or crescent moon)
  const cx = w * theme.sunX - cameraX * 0.04;
  const cy = h * theme.sunY;
  const r = Math.min(w, h) * 0.068;

  if (theme.sunOrMoon === 'sun' || theme.sunOrMoon === 'dawn' || theme.sunOrMoon === 'dusk') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = theme.sunOrMoon === 'sun' ? 'rgba(246, 218, 134, 0.52)' : 'rgba(232, 186, 128, 0.34)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 + time * 0.03;
      const len = i % 2 === 0 ? r * 1.98 : r * 1.48;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.fillStyle = theme.sunOrMoon === 'sun' ? '#F2D074' : '#E3AB6D';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.restore();
  } else if (theme.sunOrMoon === 'moon' || theme.sunOrMoon === 'eclipse') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#EFE6D2';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.stroke();
    if (theme.sunOrMoon === 'eclipse') {
      ctx.fillStyle = theme.skyTop;
      ctx.beginPath();
      ctx.arc(r * 0.28, -r * 0.08, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Stippled ink-and-wash clouds (from the mountain sheet!)
  for (let i = 0; i < 5; i++) {
    const px = ((i * 310 + time * (7 + i * 2) - cameraX * 0.08) % (w + 380)) - 190;
    const py = h * (0.14 + (i % 3) * 0.095);
    drawSketchCloud(
      ctx,
      px,
      py,
      115 + (i % 2) * 58,
      36 + (i % 2) * 14,
      'rgba(244, 237, 222, 0.24)',
      'rgba(30, 23, 18, 0.32)'
    );
  }

  // Flapping gothic bats on dark/dusk/storm/baron/swamp scenes!
  const darkScene =
    theme.landmark === 'baron_hall' ||
    theme.landmark === 'burning_tower' ||
    theme.landmark === 'foggy_swamp' ||
    theme.landmark === 'reaper_crossroads' ||
    theme.sunOrMoon === 'moon';
  if (darkScene) {
    for (let i = 0; i < 3; i++) {
      const bx = ((w * 0.2 + i * w * 0.32 + Math.sin(time * 0.6 + i) * 120 - cameraX * 0.12) % (w + 120));
      const by = h * (0.18 + (i % 2) * 0.12);
      drawSketchBat(ctx, bx, by, 0.58 + (i % 2) * 0.22, time, i * 2.1);
    }
  }
}

export function drawHillsAndGround(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: SceneTheme,
  cameraX: number,
  groundY: number,
  time = 0
): void {
  const treeTint: 'olive' | 'autumn' | 'mist' | 'snow' =
    theme.weather === 'snow'
      ? 'snow'
      : theme.weather === 'mist'
      ? 'mist'
      : theme.weather === 'leaves'
      ? 'autumn'
      : 'olive';

  // Far sketched mountains with ridge fissures & optional waterfall (parallax 0.16)
  for (let i = -1; i < 6; i++) {
    const mx = i * 320 + 140 - cameraX * 0.16;
    const mh = 185 + ((i * 53) % 70);
    if (mx < -260 || mx > w + 260) continue;
    drawSketchMountain(
      ctx,
      mx,
      groundY - 12,
      360,
      mh,
      theme.hillFar,
      'rgba(28, 22, 16, 0.24)',
      i + 12,
      i === 1 && (theme.landmark === 'starlit_lake' || theme.landmark === 'bridge_abyss' || theme.landmark === 'mountain_lion'),
      time
    );
  }

  // Distant rolling sketchbook hills (parallax 0.34)
  ctx.fillStyle = theme.hillMid;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-20, h);
  for (let sx = -20; sx <= w + 40; sx += 26) {
    const wx = sx + cameraX * 0.34;
    const hy = groundY - 52 - Math.sin(wx * 0.0065 + 1.2) * 24 - Math.cos(wx * 0.013) * 10;
    ctx.lineTo(sx, hy);
  }
  ctx.lineTo(w + 40, h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Distant bobbing sketched sailing ships (nod to the attached Ships sheet!)
  if (
    theme.landmark === 'bridge_abyss' ||
    theme.landmark === 'starlit_lake' ||
    theme.landmark === 'church_pillars'
  ) {
    drawSketchShip(ctx, w * 0.22 - cameraX * 0.12, groundY - 38, 0.72, time);
    drawSketchShip(ctx, w * 0.78 - cameraX * 0.12, groundY - 46, 0.56, time + 1.4);
  }

  // Real hand-drawn swaying spruce pines along mid hills (parallax 0.48)
  const pineIds = ['pine_a', 'pine_b', 'pine_c'] as const;
  for (let i = 0; i < 14; i++) {
    const worldX = i * 165 + 35;
    const sx = worldX - cameraX * 0.48;
    if (sx < -80 || sx > w + 80) continue;
    drawAnimatedTree(
      ctx,
      pineIds[i % 3],
      sx,
      groundY - 4,
      108 + (i % 3) * 26,
      time,
      i * 1.1,
      0.036,
      i % 2 === 1
    );
  }

  // Atmospheric watercolor mist wash above ground
  const mist = ctx.createLinearGradient(0, groundY - 82, 0, groundY + 12);
  mist.addColorStop(0, 'rgba(0,0,0,0)');
  mist.addColorStop(1, theme.fogColor);
  ctx.fillStyle = mist;
  ctx.fillRect(0, groundY - 82, w, 96);

  // Foreground earth road
  const gGrad = ctx.createLinearGradient(0, groundY, 0, h);
  gGrad.addColorStop(0, theme.groundTop);
  gGrad.addColorStop(1, theme.groundBottom);
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, groundY, w, h - groundY);

  // Heavy double-inked ground horizon line
  sketchLine(ctx, 0, groundY, w, groundY, boilFrame(time, 3) + 10, 1.4, 2.6, INK);

  // Real mossy boulders & fallen logs scrolling 1:1 with the road
  const startTile = Math.floor(cameraX / 210) * 210;
  for (let wx = startTile - 210; wx < cameraX + w + 210; wx += 210) {
    const sx = wx - cameraX;
    const mod = Math.abs(Math.floor(wx / 210)) % 4;
    if (mod === 0) {
      drawWorldPropSprite(ctx, 'boulder_b', sx + 48, groundY + 6, 76);
    } else if (mod === 2) {
      drawWorldPropSprite(ctx, 'log_a', sx + 96, groundY + 14, 118);
    } else if (mod === 3) {
      drawWorldPropSprite(ctx, 'boulder_a', sx + 60, groundY + 8, 56);
    }
    // Sketch road texture lines
    sketchLine(ctx, sx + 14, groundY + 22, sx + 54, groundY + 22, wx + 2, 1, 1.1, 'rgba(30,22,16,0.28)');
    sketchLine(ctx, sx + 82, groundY + 36, sx + 132, groundY + 36, wx + 5, 1.1, 1.1, 'rgba(30,22,16,0.22)');
  }

  // Real hand-drawn swaying oak trees framing the road (parallax 0.85)
  const oaks: Array<[number, 'tree_oak_a' | 'tree_oak_b' | 'tree_oak_mid', number, boolean]> = [
    [130, 'tree_oak_a', 240, false],
    [1140, 'tree_oak_b', 252, false],
  ];
  for (const [worldX, id, th, flip] of oaks) {
    const tx = worldX - cameraX * 0.85;
    if (tx > -180 && tx < w + 180) {
      drawAnimatedTree(ctx, id, tx, groundY + 4, th, time, worldX * 0.01, 0.028, flip);
    }
  }
}

export function drawLandmark(
  ctx: CanvasRenderingContext2D,
  landmark: SceneTheme['landmark'],
  npcScreenX: number,
  groundY: number,
  time: number,
  theme: SceneTheme
): void {
  ctx.save();
  const x = npcScreenX;

  switch (landmark) {
    case 'fundavale_door': {
      drawAnimatedBuilding(ctx, 'fundavale', x, groundY, 210, time, { warmGlow: true });
      drawAnimatedAnimal(ctx, 'galo', x - 165, groundY, 54, time, 0.4);
      drawCatalogAnimal(ctx, 'galinha', x - 122, groundY, 42, time, { phase: 1.4 });
      drawAnimatedAnimal(ctx, 'porcos', x + 158, groundY, 48, time, 1.8);
      drawCatalogAnimal(ctx, 'gato_cabana', x + 215, groundY, 40, time, { phase: 0.7 });
      drawAnimatedLightProp(ctx, 'lantern_pendant', x - 122, groundY, 60, time, 0.4);
      break;
    }

    case 'morvan_workshop': {
      drawAnimatedBuilding(ctx, 'casa_morvan', x, groundY, 232, time, { smokeXOffset: 52, warmGlow: true });
      drawWorldPropSprite(ctx, 'mesa', x - 152, groundY, 76);
      drawWorldPropSprite(ctx, 'banquinho', x - 92, groundY, 40);
      drawWorldPropSprite(ctx, 'bau_trancas', x + 132, groundY, 66);
      drawCatalogAnimal(ctx, 'mula_morvan', x - 216, groundY, 82, time, { phase: 0.5 });
      drawCatalogAnimal(ctx, 'gato_cabana', x + 188, groundY, 38, time, { phase: 1.3 });
      drawAnimatedLightProp(ctx, 'campfire_ring', x + 232, groundY, 52, time, 0.6);
      break;
    }

    case 'fundavale_shop': {
      drawCatalogObject(ctx, 'loja_sapatos', x - 18, groundY, 178, time);
      drawAnimatedBuilding(ctx, 'forja', x + 148, groundY, 198, time, { smokeXOffset: 38, warmGlow: true });
      drawAnimatedBuilding(ctx, 'chiqueiro', x - 218, groundY, 148, time, { warmGlow: false });
      drawAnimatedAnimal(ctx, 'ganso', x - 115, groundY, 52, time, 1.2);
      drawCatalogAnimal(ctx, 'pombos', x - 18, groundY - 170, 38, time, { phase: 0.8 });
      drawAnimatedLightProp(ctx, 'lantern_pendant', x + 245, groundY, 58, time, 1.1);
      break;
    }

    case 'church_pillars': {
      drawCatalogObject(ctx, 'igreja_pedra', x, groundY, 224, time, { glow: 'rgba(255, 224, 148, 0.25)' });
      drawCatalogAnimal(ctx, 'pombos', x - 108, groundY - 120, 42, time, { phase: 0.5 });
      drawAnimatedLightProp(ctx, 'candle_tall', x - 146, groundY, 74, time, 0.3);
      drawAnimatedLightProp(ctx, 'candle_tall', x + 146, groundY, 74, time, 1.6);
      break;
    }

    case 'orchard_gate': {
      drawAnimatedBuilding(ctx, 'portao', x, groundY, 226, time, { warmGlow: true });
      drawAnimatedTree(ctx, 'tree_oak_mid', x - 165, groundY, 210, time, 0.8, 0.032);
      drawAnimatedTree(ctx, 'tree_oak_a', x + 170, groundY, 200, time, 2.1, 0.03, true);
      drawAnimatedAnimal(ctx, 'ganso', x + 108, groundY, 52, time, 0.9, true);
      drawCatalogAnimal(ctx, 'raposa', x - 118, groundY, 50, time, { phase: 1.5 });
      break;
    }

    case 'stone_throne': {
      drawAnimatedBuilding(ctx, 'valmora', x, groundY, 226, time, { warmGlow: true });
      drawCatalogObject(ctx, 'trono_castor', x - 138, groundY, 106, time);
      drawCatalogAnimal(ctx, 'cavalo_viagem', x + 152, groundY, 92, time, { phase: 0.6, flip: true });
      drawAnimatedLightProp(ctx, 'lantern_pendant', x - 188, groundY, 64, time, 0.2);
      drawAnimatedLightProp(ctx, 'lantern_pendant', x + 212, groundY, 64, time, 1.8);
      break;
    }

    case 'baron_hall': {
      drawCatalogObject(ctx, 'torre_barao', x, groundY, 250, time, { glow: 'rgba(182, 74, 52, 0.26)' });
      drawCatalogAnimal(ctx, 'corvo', x - 118, groundY - 128, 48, time, { phase: 0.4 });
      drawCatalogAnimal(ctx, 'morcego', x + 102, groundY - 190, 56, time, { phase: 1.2, airborne: true });
      drawAnimatedLightProp(ctx, 'campfire_big', x - 150, groundY, 76, time, 0.7);
      drawAnimatedLightProp(ctx, 'lantern_pendant', x + 150, groundY, 64, time, 2.2);
      break;
    }

    case 'snow_chapel': {
      drawAnimatedBuilding(ctx, 'cottage_hearth', x, groundY, 248, time, { smokeXOffset: 64, warmGlow: true });
      drawCatalogAnimal(ctx, 'lobo_serra', x - 178, groundY, 68, time, { phase: 0.9 });
      drawCatalogAnimal(ctx, 'cervo', x + 185, groundY, 84, time, { phase: 1.7, flip: true });
      drawAnimatedLightProp(ctx, 'campfire_ring', x - 122, groundY, 58, time, 1.4);
      break;
    }

    case 'bridge_abyss': {
      drawCatalogObject(ctx, 'ponte_pedra', x, groundY + 12, 168, time);
      drawCatalogAnimal(ctx, 'patos', x + 132, groundY + 10, 44, time, { phase: 0.8 });
      drawCatalogAnimal(ctx, 'bois_tracao', x - 165, groundY, 82, time, { phase: 0.4 });
      drawAnimatedLightProp(ctx, 'lantern_pendant', x - 220, groundY, 62, time, 0.5);
      break;
    }

    case 'windmill': {
      drawAnimatedBuilding(ctx, 'cottage_windmill', x, groundY, 260, time, { spinSails: true, warmGlow: true });
      drawCatalogAnimal(ctx, 'ovelha', x - 158, groundY, 52, time, { phase: 0.6 });
      drawCatalogAnimal(ctx, 'lebre', x + 168, groundY, 42, time, { phase: 1.1 });
      drawAnimatedLightProp(ctx, 'campfire_ring', x - 115, groundY, 50, time, 0.9);
      break;
    }

    case 'market_court': {
      drawCatalogObject(ctx, 'mercado_vila', x - 64, groundY, 198, time);
      drawCatalogObject(ctx, 'balanca', x + 128, groundY, 96, time, { glow: 'rgba(246, 208, 108, 0.28)' });
      drawCatalogAnimal(ctx, 'pombos', x - 64, groundY - 190, 38, time, { phase: 0.6 });
      break;
    }

    case 'mountain_lion': {
      drawAnimatedTree(ctx, 'pine_a', x - 170, groundY, 224, time, 0.4, 0.028);
      drawAnimatedTree(ctx, 'pine_b', x + 175, groundY, 212, time, 1.3, 0.028, true);
      drawCatalogAnimal(ctx, 'urso', x + 98, groundY, 88, time, { phase: 0.5 });
      drawCatalogAnimal(ctx, 'dragao', x - 48, groundY - 210, 86, time, { phase: 0.9, airborne: true });
      break;
    }

    case 'snowy_peak': {
      drawAnimatedTree(ctx, 'pine_c', x - 165, groundY, 228, time, 0.5, 0.024);
      drawCatalogAnimal(ctx, 'coruja', x + 108, groundY - 82, 68, time, { phase: 0.7 });
      drawCatalogAnimal(ctx, 'lobo_serra', x - 102, groundY, 64, time, { phase: 1.5 });
      drawAnimatedLightProp(ctx, 'lantern_pendant', x, groundY, 68, time, 0.4);
      break;
    }

    case 'reaper_crossroads': {
      drawAnimatedTree(ctx, 'tree_oak_b', x - 150, groundY, 250, time, 0.4, 0.026);
      drawCatalogAnimal(ctx, 'corvo', x + 115, groundY - 96, 54, time, { phase: 0.6 });
      drawCatalogAnimal(ctx, 'morcego', x - 48, groundY - 185, 58, time, { phase: 1.8, airborne: true });
      break;
    }

    case 'hanging_tree': {
      drawAnimatedTree(ctx, 'tree_oak_b', x - 40, groundY, 278, time, 0.5, 0.03);
      drawCatalogAnimal(ctx, 'corvo', x + 64, groundY - 120, 48, time, { phase: 0.9 });
      drawWorldPropSprite(ctx, 'log_a', x + 98, groundY + 10, 124);
      drawAnimatedLightProp(ctx, 'campfire_big', x + 125, groundY, 62, time, 1.5);
      break;
    }

    case 'burning_tower': {
      drawCatalogObject(ctx, 'torre_barao', x, groundY, 260, time, { glow: 'rgba(255, 168, 56, 0.36)' });
      if (Math.sin(time * 3.1) > -0.25) {
        ctx.save();
        ctx.strokeStyle = '#FFE482';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(x - 108, 12);
        ctx.lineTo(x - 32, groundY - 280);
        ctx.lineTo(x + 14, groundY - 295);
        ctx.lineTo(x - 12, groundY - 208);
        ctx.stroke();
        ctx.restore();
      }
      drawCatalogAnimal(ctx, 'dragao', x + 145, groundY - 210, 82, time, { phase: 1.1, airborne: true, flip: true });
      drawAnimatedLightProp(ctx, 'campfire_big', x - 86, groundY, 82, time, 0.3);
      drawAnimatedLightProp(ctx, 'campfire_ring', x + 86, groundY, 68, time, 1.4);
      break;
    }

    case 'starlit_lake': {
      ctx.fillStyle = '#2B4C66';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(x, groundY + 12, 165, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCatalogObject(ctx, 'estrela_lago', x, groundY + 16, 76, time, { glow: 'rgba(182, 224, 255, 0.44)', noShadow: true });
      drawCatalogAnimal(ctx, 'garca', x + 118, groundY + 6, 72, time, { phase: 0.5 });
      drawCatalogAnimal(ctx, 'patos', x - 118, groundY + 8, 42, time, { phase: 1.4 });
      drawAnimatedLightProp(ctx, 'candle_tall', x - 158, groundY, 72, time, 0.4);
      drawAnimatedLightProp(ctx, 'candle_tall', x + 158, groundY, 72, time, 1.7);
      break;
    }

    case 'sun_meadow': {
      drawCatalogObject(ctx, 'girassois', x - 135, groundY, 108, time, { sway: true, phase: 0.2 });
      drawCatalogObject(ctx, 'girassois', x + 135, groundY, 114, time, { sway: true, phase: 1.4, flip: true });
      drawCatalogAnimal(ctx, 'cavalo_branco', x - 195, groundY, 96, time, { phase: 0.6 });
      drawCatalogAnimal(ctx, 'lebre', x + 200, groundY, 44, time, { phase: 1.3 });
      break;
    }

    case 'trumpet_hill': {
      drawCatalogObject(ctx, 'trombeta', x - 112, groundY - 122, 76, time, { glow: 'rgba(255, 224, 128, 0.35)', noShadow: true, phase: 0.4 });
      drawCatalogAnimal(ctx, 'pombos', x + 128, groundY - 110, 48, time, { phase: 0.9 });
      break;
    }

    case 'dancer_arch': {
      drawCatalogObject(ctx, 'aro_danca', x, groundY - 22, 218, time, { glow: 'rgba(255, 220, 120, 0.28)', noShadow: true });
      drawAnimatedLightProp(ctx, 'lantern_pendant', x - 132, groundY, 62, time, 0.3);
      drawAnimatedLightProp(ctx, 'lantern_pendant', x + 132, groundY, 62, time, 1.9);
      break;
    }

    case 'tarot_sanctum': {
      drawCatalogObject(ctx, 'mesa_banquete', x, groundY, 118, time, { glow: 'rgba(246, 206, 112, 0.28)' });
      drawAnimatedLightProp(ctx, 'candle_tall', x - 138, groundY, 62, time, 0.4);
      drawAnimatedLightProp(ctx, 'candle_tall', x + 138, groundY, 62, time, 1.6);
      break;
    }

    default: {
      drawAnimatedBuilding(ctx, theme.landmark === 'foggy_swamp' ? 'cottage_stilt' : 'cottage_inn', x, groundY, 232, time, { warmGlow: true });
      drawAnimatedLightProp(ctx, 'campfire_big', x - 135, groundY, 68, time, 0.8);
      if (theme.landmark === 'foggy_swamp') {
        drawAnimatedTree(ctx, 'tree_oak_b', x + 150, groundY, 224, time, 1.2, 0.032);
        drawCatalogAnimal(ctx, 'sapo', x - 178, groundY + 6, 48, time, { phase: 0.7 });
      }
      break;
    }
  }

  ctx.restore();
}

export function drawTobin(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  groundY: number,
  facing: number,
  walkPhase: number,
  moving: boolean,
  time: number,
  hasLantern = false,
  hasRedRibbon = false,
  expression: ExpressionId = 'neutral',
  isSpeaking = false,
  speakFrame = 0
): void {
  drawChibiTobin(
    ctx,
    screenX,
    groundY,
    facing,
    walkPhase,
    moving,
    time,
    hasLantern,
    hasRedRibbon,
    expression,
    isSpeaking,
    speakFrame
  );
}

export function drawMigalha(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  groundY: number,
  facing: number,
  runPhase: number,
  moving: boolean,
  time: number,
  expression: ExpressionId = 'neutral',
  isSpeaking = false
): void {
  drawChibiMigalha(ctx, screenX, groundY, facing, runPhase, moving, time, expression, isSpeaking);
}

export function drawChapterNPC(
  ctx: CanvasRenderingContext2D,
  scene: SceneData,
  screenX: number,
  groundY: number,
  time: number,
  highlight: boolean,
  liveOpts?: { expression?: ExpressionId; isSpeaking?: boolean; speakFrame?: number }
): void {
  drawChibiNPC(ctx, scene.portrait, screenX, groundY, time, highlight, liveOpts);
}

export function drawProp(
  ctx: CanvasRenderingContext2D,
  prop: SceneProp,
  screenX: number,
  groundY: number,
  time: number,
  highlight: boolean
): void {
  ctx.save();
  ctx.translate(screenX, groundY);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;

  if (highlight) {
    ctx.fillStyle = 'rgba(224, 182, 86, 0.34)';
    ctx.beginPath();
    ctx.arc(0, -18, 32, 0, Math.PI * 2);
    ctx.fill();
  }

  switch (prop.kind) {
    case 'hay':
      drawWorldPropSprite(ctx, 'monte_feno', 0, 0, 88);
      break;
    case 'lantern':
      drawAnimatedLightProp(ctx, 'lantern_pendant', 0, 0, 56, time, 0.5);
      break;
    case 'sign':
      ctx.fillStyle = '#5E4631';
      ctx.fillRect(-3, -48, 6, 48);
      ctx.fillStyle = '#B89E74';
      ctx.fillRect(-22, -46, 44, 18);
      ctx.strokeRect(-22, -46, 44, 18);
      break;
    case 'flower':
      drawCatalogObject(ctx, 'girassois', 0, 0, 56, time, { sway: true, phase: 0.4 });
      break;
    case 'cauldron':
      drawAnimatedLightProp(ctx, 'campfire_ring', 0, 0, 44, time, 0.7);
      drawCatalogObject(ctx, 'caldeirao', 0, -4, 48, time, { noShadow: true });
      break;
    case 'bell':
      drawCatalogObject(ctx, 'sino_igreja', 0, -18, 56, time, { swing: true, phase: 0.3 });
      break;
    case 'cart':
      drawCatalogObject(ctx, 'carroca', 0, 0, 72, time);
      break;
    case 'bench':
      drawCatalogObject(ctx, 'banco_tribunal', 0, 0, 44, time);
      break;
    case 'cup':
      drawCatalogObject(ctx, 'tacas_festa', 0, 0, 42, time);
      break;
    case 'sword':
      drawCatalogObject(ctx, 'espada_verena', 0, 0, 48, time, { sway: true });
      break;
    case 'chain':
      drawCatalogObject(ctx, 'correntes', 0, 0, 42, time);
      break;
    case 'crayfish':
      ctx.fillStyle = '#A64B38';
      ctx.beginPath();
      ctx.ellipse(0, -10, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'coin':
      drawCatalogObject(ctx, 'moeda_cobre', 0, -Math.abs(Math.sin(time * 2.5)) * 4, 28, time, { noShadow: true, glow: 'rgba(246, 206, 98, 0.42)' });
      break;
    default:
      drawWorldPropSprite(ctx, 'banquinho', 0, 0, 42);
      break;
  }

  ctx.restore();
}

export function drawFloatingPrompt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  canvasWidth?: number,
  canvasHeight?: number
): void {
  ctx.save();
  ctx.font = '600 12px "Cinzel", Georgia, serif';
  const text = `E · ${label}`;
  const tw = ctx.measureText(text).width;
  const bw = tw + 22;
  const bh = 27;

  // Clamp inside safe viewport margins (below top HUD bar & inside screen edges)
  const cx = canvasWidth
    ? Math.max(bw / 2 + 12, Math.min(canvasWidth - bw / 2 - 12, x))
    : x;
  const minY = bh + 56;
  const maxY = canvasHeight ? canvasHeight - 54 : y;
  const cy = Math.max(minY, Math.min(maxY, y));
  const tailX = Math.max(cx - bw / 2 + 12, Math.min(cx + bw / 2 - 12, x));

  // Crisp drop shadow so label lifts cleanly over cottages, trees, and characters
  ctx.fillStyle = 'rgba(12, 8, 5, 0.58)';
  ctx.fillRect(cx - bw / 2 + 2, cy - bh + 3, bw, bh);

  ctx.fillStyle = 'rgba(26, 19, 14, 0.96)';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.6;
  ctx.fillRect(cx - bw / 2, cy - bh, bw, bh);
  ctx.strokeRect(cx - bw / 2, cy - bh, bw, bh);

  ctx.beginPath();
  ctx.moveTo(tailX - 6, cy);
  ctx.lineTo(tailX + 6, cy);
  ctx.lineTo(tailX, cy + 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PARCHMENT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy - bh / 2);
  ctx.restore();
}

export function drawWeatherAndGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: SceneTheme,
  particles: Particle[],
  dt: number,
  time: number
): void {
  const weather = theme.weather;
  if (weather !== 'none') {
    for (const p of particles) {
      if (weather === 'rain' || weather === 'storm') {
        p.x -= dt * 0.16;
        p.y += dt * (weather === 'storm' ? 0.98 : 0.72);
        if (p.y > 1) { p.y = -0.05; p.x = Math.random() * 1.1; }
        if (p.x < -0.05) p.x = 1.05;
        // Pencil-slanted rain strokes matching the lonely Knight in Rain drawing!
        ctx.strokeStyle = `rgba(220, 224, 226, ${p.alpha * 0.5})`;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(p.x * w, p.y * h);
        ctx.lineTo(p.x * w - 7, p.y * h + 20);
        ctx.stroke();
      } else if (weather === 'snow') {
        p.x += Math.sin(time + p.phase) * dt * 0.03;
        p.y += dt * (0.09 + p.size * 0.02);
        if (p.y > 1) { p.y = -0.02; p.x = Math.random(); }
        ctx.fillStyle = `rgba(242, 240, 232, ${p.alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else if (weather === 'leaves') {
        p.x += (Math.sin(time * 1.5 + p.phase) * 0.04 + 0.03) * dt;
        p.y += dt * (0.08 + p.size * 0.015);
        if (p.y > 1) { p.y = -0.03; p.x = Math.random(); }
        if (p.x > 1.05) p.x = -0.05;
        ctx.fillStyle = `rgba(196, 132, 58, ${p.alpha * 0.75})`;
        ctx.beginPath();
        ctx.ellipse(p.x * w, p.y * h, p.size * 1.3, p.size * 0.65, time + p.phase, 0, Math.PI * 2);
        ctx.fill();
      } else if (weather === 'fireflies') {
        p.x += Math.sin(time * 0.6 + p.phase) * dt * 0.025;
        p.y += Math.cos(time * 0.7 + p.phase * 1.3) * dt * 0.02;
        const glow = (0.35 + Math.sin(time * 3 + p.phase) * 0.45) * p.alpha;
        ctx.fillStyle = `rgba(246, 206, 108, ${Math.max(0.1, glow)})`;
        ctx.beginPath();
        ctx.arc(((p.x + 1) % 1) * w, ((p.y + 1) % 1) * h * 0.86, p.size * 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else if (weather === 'ashes') {
        p.x -= dt * 0.035;
        p.y += dt * 0.07;
        if (p.y > 1) { p.y = -0.02; p.x = Math.random() * 1.1; }
        ctx.fillStyle = `rgba(170, 148, 128, ${p.alpha * 0.5})`;
        ctx.fillRect(p.x * w, p.y * h, p.size * 0.8, p.size * 0.8);
      }
    }
  }

  if (weather === 'sunbeams') {
    ctx.save();
    ctx.fillStyle = 'rgba(248, 226, 152, 0.08)';
    for (let i = 0; i < 4; i++) {
      const bx = w * (0.18 + i * 0.22);
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 70, 0);
      ctx.lineTo(bx - 120, h);
      ctx.lineTo(bx - 210, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Subtle foreground inked grass/ferns framing corners for painterly depth
  ctx.save();
  ctx.fillStyle = 'rgba(20, 16, 12, 0.42)';
  for (let i = 0; i < 12; i++) {
    const gx = i < 6 ? i * 26 - 10 : w - (i - 5) * 28 + 14;
    const gh = 34 + (i % 3) * 18;
    const sw = Math.sin(time * 1.6 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 8, h + 4);
    ctx.quadraticCurveTo(gx + sw, h - gh * 0.6, gx + sw * 1.4, h - gh);
    ctx.quadraticCurveTo(gx + 10 + sw * 0.5, h - gh * 0.45, gx + 12, h + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Cold-press watercolor paper grain overlay
  const grain = getPaperGrainCanvas();
  const pat = ctx.createPattern(grain, 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }

  // Theatrical vignette
  const vig = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.74);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(18, 12, 8, 0.56)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

/**
 * Upgraded 3-act animated Prologue ("O Salto") drawn in the exact sketchbook style!
 */
export function drawPrologueScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  actIndex: number,
  actProgress: number,
  time: number,
  particles: Particle[],
  dt: number
): void {
  const groundY = h * 0.74;

  if (actIndex === 0) {
    const theme: SceneTheme = {
      skyTop: '#5E6E78',
      skyBottom: '#DFCA9A',
      hillFar: '#6E6659',
      hillMid: '#8A7B64',
      groundTop: '#A19074',
      groundBottom: '#423528',
      accent: GOLD,
      fogColor: 'rgba(232, 218, 188, 0.18)',
      weather: 'none',
      sunOrMoon: 'sun',
      sunX: 0.82,
      sunY: 0.22,
      landmark: 'stone_throne',
    };
    drawSkyAndCelestial(ctx, w, h, theme, time, 0);
    drawHillsAndGround(ctx, w, h, theme, 0, groundY, time);
    drawAnimatedBuilding(ctx, 'valmora', w * 0.78, groundY, 232, time, { warmGlow: true });
    drawAnimatedBuilding(ctx, 'portao', w * 0.14, groundY, 214, time, { warmGlow: true });
    drawWorldPropSprite(ctx, 'banquinho', w * 0.22, groundY, 38);

    // Mud puddle
    ctx.fillStyle = '#3B2C1F';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(w * 0.44, groundY + 12, 46, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hand-drawn medieval nobleman walking right with swinging legs & arms
    const nobleX = w * (0.48 + actProgress * 0.34);
    drawChibiNPC(ctx, 'fidalgo', nobleX, groundY, time, false, {
      facing: 1,
      moving: true,
      walkPhase: time * 7.6,
      height: 118,
    });

    // Spinning coin falling into mud
    const coinT = Math.min(1, actProgress * 2.2);
    const coinX = w * 0.44;
    const coinY = coinT < 0.7
      ? groundY - 95 + Math.sin(coinT / 0.7 * Math.PI) * -55 + (coinT / 0.7) * 105
      : groundY + 10;
    ctx.save();
    ctx.translate(coinX, coinY);
    ctx.fillStyle = GOLD;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(2, Math.abs(Math.cos(coinT < 0.7 ? time * 18 : 0)) * 7.5), 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawTobin(ctx, w * 0.28 + Math.max(0, actProgress - 0.65) * 90, groundY, 1, time * 7, actProgress > 0.65, time);
    drawWeatherAndGrain(ctx, w, h, theme, particles, dt, time);
  } else if (actIndex === 1) {
    const theme: SceneTheme = {
      skyTop: '#4A5F72',
      skyBottom: '#D6B982',
      hillFar: '#545F66',
      hillMid: '#686655',
      groundTop: '#8C7A58',
      groundBottom: '#342A1E',
      accent: GOLD,
      fogColor: 'rgba(220, 208, 182, 0.2)',
      weather: 'leaves',
      sunOrMoon: 'sun',
      sunX: 0.74,
      sunY: 0.2,
      landmark: 'orchard_gate',
    };
    drawSkyAndCelestial(ctx, w, h, theme, time, actProgress * 180);
    drawHillsAndGround(ctx, w, h, theme, actProgress * 180, groundY, time);
    drawAnimatedBuilding(ctx, 'portao', w * 0.14 - actProgress * 60, groundY, 232, time, { warmGlow: true });

    // Hand-drawn knight guard at Valmora gate
    const gx = w * 0.34 - actProgress * 40;
    const guardSpeaking = actProgress > 0.22 && actProgress < 0.56;
    drawChibiNPC(ctx, 'guarda', gx, groundY, time, false, {
      facing: 1,
      expression: guardSpeaking ? 'stern' : 'neutral',
      isSpeaking: guardSpeaking,
      speakFrame: Math.floor(time * 7) % 3,
      height: 122,
    });

    const tx = w * (0.28 + actProgress * 0.44);
    const tobinSpeaking = actProgress >= 0.58;
    drawMigalha(ctx, tx - 56, groundY, 1, time * 11, true, time);
    drawTobin(
      ctx,
      tx,
      groundY,
      1,
      time * 8,
      true,
      time,
      false,
      false,
      tobinSpeaking ? 'happy' : 'neutral',
      tobinSpeaking,
      Math.floor(time * 7) % 3
    );

    drawWeatherAndGrain(ctx, w, h, theme, particles, dt, time);

    // Draw speech bubbles AFTER all characters & weather so text is never obscured
    if (guardSpeaking) {
      drawFloatingSpeech(ctx, gx, groundY - 142, '— Para onde vai?', w);
    }
    if (tobinSpeaking) {
      drawFloatingSpeech(ctx, tx, groundY - 134, '— Quando chegar, eu aviso!', w);
    }
  } else {
    const isFall = actProgress > 0.42 && actProgress < 0.68;
    const isDusk = actProgress >= 0.68;

    const theme: SceneTheme = isDusk
      ? {
          skyTop: '#24313D',
          skyBottom: '#6D645A',
          hillFar: '#31373C',
          hillMid: '#3B342D',
          groundTop: '#564734',
          groundBottom: '#2B2118',
          accent: GOLD,
          fogColor: 'rgba(213, 204, 192, 0.24)',
          weather: 'fireflies',
          sunOrMoon: 'moon',
          sunX: 0.22,
          sunY: 0.24,
          landmark: 'fundavale_door',
        }
      : {
          skyTop: '#4A6E82',
          skyBottom: '#D6CCB4',
          hillFar: '#54666E',
          hillMid: '#687059',
          groundTop: '#7D6A46',
          groundBottom: '#342A1B',
          accent: GOLD,
          fogColor: 'rgba(220, 214, 198, 0.2)',
          weather: 'mist',
          sunOrMoon: 'sun',
          sunX: 0.65,
          sunY: 0.22,
          landmark: 'bridge_abyss',
        };

    drawSkyAndCelestial(ctx, w, h, theme, time, actProgress * 260);
    drawHillsAndGround(ctx, w, h, theme, actProgress * 260, groundY, time);

    if (!isDusk) {
      // Wild goose silhouette in the sky
      const gooseX = w * (0.18 + actProgress * 0.9);
      const gooseY = h * 0.22 + Math.sin(time * 3) * 8;
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(gooseX - 24, gooseY - Math.sin(time * 8) * 12);
      ctx.quadraticCurveTo(gooseX - 8, gooseY - 12, gooseX, gooseY);
      ctx.quadraticCurveTo(gooseX + 12, gooseY - 10, gooseX + 26, gooseY - Math.sin(time * 8) * 10);
      ctx.stroke();
      ctx.restore();

      // Hatched cliff drop
      const cliffX = w * 0.64;
      ctx.fillStyle = '#2A221B';
      ctx.fillRect(cliffX, groundY, w - cliffX + 40, h - groundY);
      drawHatchRect(ctx, cliffX, groundY, w - cliffX + 40, h - groundY, 7, true, 0.25, '#111');

      if (!isFall) {
        const tx = w * (0.15 + actProgress * 1.1);
        drawMigalha(ctx, tx - 38, groundY, 1, time * 12, true, time);
        drawTobin(ctx, tx, groundY, 1, time * 8, true, time);
      } else {
        const fT = (actProgress - 0.42) / 0.26;
        const tx = cliffX + fT * 80;
        const ty = groundY - 20 + fT * fT * 210;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(fT * Math.PI * 2.4);
        drawTobin(ctx, 0, 36, 1, time * 12, true, time);
        ctx.restore();
      }
    } else {
      drawLandmark(ctx, 'fundavale_door', w * 0.72, groundY, time, theme);
      ctx.fillStyle = '#C49A48';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.2, groundY, 34, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const walkT = (actProgress - 0.68) / 0.32;
      const tx = w * (0.24 + walkT * 0.32);
      drawMigalha(ctx, tx - 46, groundY, 1, time * 9, true, time);
      drawTobin(ctx, tx, groundY, 1, time * 6.5, true, time);
    }

    drawWeatherAndGrain(ctx, w, h, theme, particles, dt, time);
  }
}

function drawFloatingSpeech(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  canvasWidth?: number
): void {
  ctx.save();
  ctx.font = 'italic 14px "Lora", Georgia, serif';
  const tw = ctx.measureText(text).width;
  const bw = tw + 24;
  const bh = 30;
  const cx = canvasWidth
    ? Math.max(bw / 2 + 12, Math.min(canvasWidth - bw / 2 - 12, x))
    : x;
  const cy = Math.max(bh + 56, y);
  const tailX = Math.max(cx - bw / 2 + 14, Math.min(cx + bw / 2 - 14, x));

  ctx.fillStyle = 'rgba(18, 12, 8, 0.35)';
  ctx.fillRect(cx - bw / 2 + 2, cy - bh + 3, bw, bh);

  ctx.fillStyle = PARCHMENT;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(cx - bw / 2, cy - bh, bw, bh);
  ctx.strokeRect(cx - bw / 2, cy - bh, bw, bh);

  // Speech tail pointing down to speaker
  ctx.beginPath();
  ctx.moveTo(tailX - 6, cy);
  ctx.lineTo(tailX + 6, cy);
  ctx.lineTo(tailX, cy + 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy - bh / 2);
  ctx.restore();
}
