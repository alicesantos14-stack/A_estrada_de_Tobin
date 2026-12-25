import { ExpressionId, PortraitId } from './types';
import {
  drawPuppetCharacter,
  PUPPET_SPRITE_IDS,
  PuppetSpriteId,
} from './cutoutAnimator';
import { drawArticulatedCharacter } from './medievalRig';
import { drawWatercolorMigalha } from './migalhaRenderer';

export function drawChibiTobin(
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
  const drawn = drawPuppetCharacter(ctx, 'tobin', screenX, groundY, {
    height: 112,
    facing,
    walkPhase,
    moving,
    time,
    expression,
    isSpeaking,
    speakFrame,
  });

  if (!drawn) {
    drawArticulatedCharacter(ctx, 'tobin', screenX, groundY, facing, walkPhase, moving, time, {
      hasLantern,
      hasRedRibbon,
    });
    return;
  }

  // Optional warm lantern light aura carried by Tobin after receiving Ansel's lantern
  if (hasLantern) {
    const lx = screenX + facing * 26;
    const ly = groundY - 46 + (moving ? -Math.abs(Math.sin(walkPhase)) * 4 : 0);
    const pulse = 0.86 + Math.sin(time * 7) * 0.14;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 58 * pulse);
    glow.addColorStop(0, 'rgba(255, 214, 118, 0.52)');
    glow.addColorStop(1, 'rgba(255, 214, 118, 0)');
    ctx.save();
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 58 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE38A';
    ctx.strokeStyle = '#2A1E15';
    ctx.lineWidth = 1.6;
    ctx.fillRect(lx - 4, ly - 5, 8, 10);
    ctx.strokeRect(lx - 4, ly - 5, 8, 10);
    ctx.restore();
  }

  // Subtle flowing crimson ribbon accent pinned on Tobin's cap/cloak
  if (hasRedRibbon) {
    ctx.save();
    ctx.strokeStyle = '#B8362B';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    const rx = screenX - facing * 16;
    const ry = groundY - 62;
    const flutter = Math.sin(time * (moving ? 12 : 4)) * 7;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx - facing * 12, ry + 4 + flutter * 0.5, rx - facing * 22, ry + 12 + flutter);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawChibiMigalha(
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
  drawWatercolorMigalha(ctx, screenX, groundY, facing, runPhase, moving, time, expression, isSpeaking);
}

export function drawChibiNPC(
  ctx: CanvasRenderingContext2D,
  p: PortraitId,
  screenX: number,
  groundY: number,
  time: number,
  highlight: boolean,
  opts?: {
    facing?: number;
    moving?: boolean;
    walkPhase?: number;
    expression?: ExpressionId;
    isSpeaking?: boolean;
    speakFrame?: number;
    height?: number;
  }
): void {
  const facing = opts?.facing ?? (p === 'guarda' || p === 'fidalgo' ? 1 : -1);
  const moving = opts?.moving ?? false;
  const walkPhase = opts?.walkPhase ?? time * 1.8;
  const expression = opts?.expression ?? 'neutral';
  const isSpeaking = opts?.isSpeaking ?? false;
  const speakFrame = opts?.speakFrame ?? 0;

  if (PUPPET_SPRITE_IDS.has(p)) {
    const height =
      opts?.height ??
      (p === 'barao' || p === 'morvan' || p === 'ceifeiro' || p === 'castor'
        ? 124
        : p === 'tobin' || p === 'simao' || p === 'gabriela'
        ? 112
        : 118);

    const drawn = drawPuppetCharacter(ctx, p as PuppetSpriteId, screenX, groundY, {
      height,
      facing,
      walkPhase,
      moving,
      time,
      expression,
      isSpeaking,
      speakFrame,
      highlight,
    });
    if (drawn) return;
  }

  // Fallback for Migalha, Torre, Nevoal (Lagostim), or initial sprite load frame
  drawArticulatedCharacter(ctx, p, screenX, groundY, facing, walkPhase, moving, time, {
    highlight,
  });
}
