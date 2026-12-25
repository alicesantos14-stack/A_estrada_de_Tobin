import { PortraitId } from './types';

const INK = '#261A12';
const GOLD = '#C99B43';
const SKIN = '#E8C5A2';
const SKIN_SHADE = '#C99B75';

interface CharPalette {
  tunic: string;
  tunicShade: string;
  accent: string;
  cloak: string;
  hair: string;
  boots: string;
  pants: string;
  skin?: string;
  skinShade?: string;
  prop:
    | 'staff_bundle'
    | 'sword'
    | 'spear'
    | 'orb_cyan'
    | 'flame'
    | 'lantern_green'
    | 'scythe'
    | 'sun_staff'
    | 'bow'
    | 'hammer'
    | 'lute'
    | 'book'
    | 'vial'
    | 'ribbon'
    | 'coin'
    | 'none';
  headgear:
    | 'headband'
    | 'helm'
    | 'helm_gold'
    | 'crown_iron'
    | 'crown_gold'
    | 'wizard_hat'
    | 'witch_hat'
    | 'hood'
    | 'hood_light'
    | 'bard_hat'
    | 'horns'
    | 'noble_cap'
    | 'bare';
  beard?: string;
  mustache?: string;
  cape?: boolean;
  shield?: boolean;
  dress?: boolean;
  eyes?: 'dark' | 'glow_white' | 'laugh' | 'stern';
  broad?: boolean;
  pointyEars?: boolean;
}

const PALETTES: Record<PortraitId, CharPalette> = {
  tobin: {
    tunic: '#556B45', tunicShade: '#38482D', accent: '#A63A2E', cloak: '#96352A',
    hair: '#5E3B24', boots: '#4E3320', pants: '#3F342A',
    prop: 'staff_bundle', headgear: 'headband', cape: true, eyes: 'dark',
  },
  migalha: {
    tunic: '#A87C4F', tunicShade: '#7A5430', accent: '#A63A2E', cloak: '#8C6239',
    hair: '#593A22', boots: '#4E3320', pants: '#7A5430',
    prop: 'none', headgear: 'bare',
  },
  guarda: {
    tunic: '#7D8285', tunicShade: '#54595C', accent: '#C49A48', cloak: '#4E575E',
    hair: '#4A382B', boots: '#3E332A', pants: '#4A4D50',
    prop: 'sword', headgear: 'helm', shield: true, eyes: 'stern',
  },
  fidalgo: {
    tunic: '#6E3235', tunicShade: '#4B2023', accent: '#D6A84C', cloak: '#5B2629',
    hair: '#C79B42', boots: '#3E2B1E', pants: '#3C322D',
    prop: 'coin', headgear: 'noble_cap', cape: true, eyes: 'stern',
  },
  morvan: {
    tunic: '#3D546B', tunicShade: '#28384A', accent: '#C99B43', cloak: '#35495E',
    hair: '#5A6773', boots: '#3D2B1E', pants: '#2B3540',
    prop: 'orb_cyan', headgear: 'wizard_hat', beard: '#5E6C78', mustache: '#6E7D8A',
    cape: true, dress: true, eyes: 'stern',
  },
  serafina: {
    tunic: '#DCD0B6', tunicShade: '#B8A889', accent: '#C99B43', cloak: '#CFC1A4',
    hair: '#C9943E', boots: '#5E462E', pants: '#9E8D6F',
    prop: 'sun_staff', headgear: 'hood_light', dress: true, eyes: 'dark',
  },
  florencia: {
    tunic: '#8E4E38', tunicShade: '#633424', accent: '#C79A4A', cloak: '#733D2B',
    hair: '#B35334', boots: '#472E1E', pants: '#523426',
    prop: 'flame', headgear: 'witch_hat', dress: true, eyes: 'laugh',
  },
  castor: {
    tunic: '#7D3B32', tunicShade: '#542620', accent: '#D1A44A', cloak: '#5E2B25',
    hair: '#7A4C30', boots: '#422B1E', pants: '#3D3530',
    prop: 'hammer', headgear: 'crown_gold', beard: '#8C5636', mustache: '#A36640',
    broad: true, eyes: 'laugh',
  },
  benedito: {
    tunic: '#69523E', tunicShade: '#4A3829', accent: '#B89B6A', cloak: '#574332',
    hair: '#8A8076', boots: '#3D2D20', pants: '#4A3B2E',
    prop: 'book', headgear: 'bare', beard: '#8A8076', dress: true, broad: true, eyes: 'dark',
  },
  rosalina: {
    tunic: '#5E7849', tunicShade: '#415432', accent: '#D4A84E', cloak: '#4F663C',
    hair: '#A85E32', boots: '#4D3522', pants: '#473D30',
    prop: 'flame', headgear: 'witch_hat', dress: true, eyes: 'dark',
  },
  brunilda: {
    tunic: '#7D8285', tunicShade: '#52575A', accent: '#C99B43', cloak: '#3D5061',
    hair: '#4A382B', boots: '#3B3632', pants: '#484C50',
    prop: 'spear', headgear: 'helm_gold', cape: true, shield: true, broad: true, eyes: 'stern',
  },
  alba: {
    tunic: '#557046', tunicShade: '#394D2F', accent: '#CCA24B', cloak: '#485E3B',
    hair: '#C99A44', boots: '#4A3320', pants: '#3B4232',
    prop: 'sun_staff', headgear: 'hood_light', dress: true, eyes: 'dark',
  },
  ansel: {
    tunic: '#4D4842', tunicShade: '#33302B', accent: '#8F7A4D', cloak: '#3E3A35',
    hair: '#36302B', boots: '#2E2822', pants: '#38342F',
    prop: 'lantern_green', headgear: 'hood', cape: true, dress: true, eyes: 'glow_white',
  },
  fortuna: {
    tunic: '#5E4266', tunicShade: '#3F2B45', accent: '#D4A94E', cloak: '#4C3554',
    hair: '#BA8538', boots: '#3D2B24', pants: '#3A2B3D',
    prop: 'sun_staff', headgear: 'hood_light', dress: true, eyes: 'dark',
  },
  verena: {
    tunic: '#7D302A', tunicShade: '#521E1A', accent: '#C99B43', cloak: '#61231E',
    hair: '#3B2822', boots: '#36231C', pants: '#3D2220',
    prop: 'flame', headgear: 'witch_hat', dress: true, eyes: 'stern',
  },
  simao: {
    tunic: '#5E7048', tunicShade: '#3F4C2F', accent: '#A67C46', cloak: '#50613C',
    hair: '#4D3B2B', boots: '#453120', pants: '#3B3F2E',
    prop: 'bow', headgear: 'hood', pointyEars: true, eyes: 'stern',
  },
  ceifeiro: {
    tunic: '#3D3B3D', tunicShade: '#262426', accent: '#7D7872', cloak: '#302E30',
    hair: '#2B2828', boots: '#242120', pants: '#2C2A2B',
    skin: '#D6CFC0', skinShade: '#A8A092',
    prop: 'scythe', headgear: 'hood', cape: true, dress: true, eyes: 'glow_white',
  },
  celina: {
    tunic: '#426B70', tunicShade: '#2C494D', accent: '#C9AE7A', cloak: '#36585C',
    hair: '#96A6AD', boots: '#3E332A', pants: '#334547',
    prop: 'vial', headgear: 'hood_light', dress: true, eyes: 'dark',
  },
  barao: {
    tunic: '#453232', tunicShade: '#2B1E1E', accent: '#B84B3E', cloak: '#382222',
    hair: '#2A2220', boots: '#2B2422', pants: '#2E2626',
    prop: 'spear', headgear: 'crown_iron', beard: '#2E2422', mustache: '#3A2E2B',
    cape: true, shield: true, broad: true, eyes: 'stern',
  },
  torre: {
    tunic: '#7D7A74', tunicShade: '#54524E', accent: '#E88D30', cloak: '#464E59',
    hair: '#464E59', boots: '#464E59', pants: '#54524E',
    prop: 'none', headgear: 'bare',
  },
  estela: {
    tunic: '#3A5878', tunicShade: '#25394F', accent: '#A8DFF0', cloak: '#2E4761',
    hair: '#7898B0', boots: '#303B47', pants: '#263547',
    prop: 'orb_cyan', headgear: 'witch_hat', dress: true, eyes: 'dark',
  },
  nevoal: {
    tunic: '#9E3E32', tunicShade: '#6E2920', accent: '#40302B', cloak: '#7A2E24',
    hair: '#382824', boots: '#3B2820', pants: '#4A332C',
    skin: '#A84235', skinShade: '#7A2D23',
    prop: 'sword', headgear: 'horns', pointyEars: true, eyes: 'stern',
  },
  solana: {
    tunic: '#B88435', tunicShade: '#825B22', accent: '#E3C26B', cloak: '#966826',
    hair: '#C77A32', boots: '#4F351F', pants: '#4A3A28',
    prop: 'lute', headgear: 'bard_hat', eyes: 'laugh',
  },
  gabriela: {
    tunic: '#4B6478', tunicShade: '#324454', accent: '#C99B43', cloak: '#3D5263',
    hair: '#8A482B', boots: '#4A3322', pants: '#3B3630',
    prop: 'lute', headgear: 'bard_hat', eyes: 'laugh',
  },
  dancarina: {
    tunic: '#496E52', tunicShade: '#314C37', accent: '#D9AE52', cloak: '#3C5C44',
    hair: '#6B422B', boots: '#47301F', pants: '#354537',
    prop: 'ribbon', headgear: 'headband', dress: true, eyes: 'laugh',
  },
};

function drawCapsuleLimb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  thickness: number,
  color: string,
  shade: string
) {
  const grad = ctx.createLinearGradient(x - thickness / 2, y, x + thickness / 2, y);
  grad.addColorStop(0, shade);
  grad.addColorStop(0.55, color);
  grad.addColorStop(1, color);
  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.roundRect(x - thickness / 2, y, thickness, len, thickness / 2);
  ctx.fill();
  ctx.stroke();
}

function drawBoot(ctx: CanvasRenderingContext2D, color: string, shade: string) {
  const g = ctx.createLinearGradient(-5, -2, 8, 8);
  g.addColorStop(0, color);
  g.addColorStop(1, shade);
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-5.5, -2);
  ctx.lineTo(4.5, -2);
  ctx.lineTo(6.5, 4);
  ctx.quadraticCurveTo(11, 5, 10.5, 8.5);
  ctx.lineTo(-5.5, 8.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Laced leather cuff highlight
  ctx.strokeStyle = 'rgba(232, 200, 148, 0.35)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(4, 0);
  ctx.stroke();
}

function drawLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  hipAngle: number,
  kneeAngle: number,
  pantsCol: string,
  pantsShade: string,
  bootCol: string
) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(hipAngle);
  drawCapsuleLimb(ctx, 0, -2, 16, 9, pantsCol, pantsShade);
  ctx.translate(0, 13);
  ctx.rotate(kneeAngle);
  drawCapsuleLimb(ctx, 0, -2, 14, 8, bootCol, '#2B1B11');
  ctx.translate(0, 10);
  drawBoot(ctx, bootCol, '#2B1B11');
  ctx.restore();
}

function drawProp(
  ctx: CanvasRenderingContext2D,
  prop: CharPalette['prop'],
  time: number,
  hasLantern: boolean,
  hasRedRibbon: boolean
) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (prop) {
    case 'staff_bundle': {
      // Weathered wooden walking staff + cloth bundle
      ctx.strokeStyle = '#6E492D';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-18, -28);
      ctx.lineTo(20, -34);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      // Tied linen bundle
      ctx.fillStyle = '#CBB891';
      ctx.beginPath();
      ctx.arc(-15, -19, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#8C7046';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-20, -23);
      ctx.lineTo(-10, -14);
      ctx.stroke();
      if (hasRedRibbon) {
        ctx.strokeStyle = '#B83D32';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(15, -33);
        ctx.quadraticCurveTo(28, -22 + Math.sin(time * 6) * 5, 22, -10);
        ctx.stroke();
      }
      if (hasLantern) {
        const lg = ctx.createRadialGradient(20, -18, 2, 20, -18, 30);
        lg.addColorStop(0, 'rgba(255, 218, 112, 0.72)');
        lg.addColorStop(1, 'rgba(255, 170, 50, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(20, -18, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE07D';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7;
        ctx.fillRect(16, -24, 8, 11);
        ctx.strokeRect(16, -24, 8, 11);
      }
      break;
    }
    case 'sword': {
      ctx.fillStyle = '#B9BEC2';
      ctx.beginPath();
      ctx.moveTo(-2, -2);
      ctx.lineTo(-3, -34);
      ctx.lineTo(0, -44);
      ctx.lineTo(3, -34);
      ctx.lineTo(2, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Fuller shine
      ctx.strokeStyle = '#F2F4F5';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, -34);
      ctx.stroke();
      // Crossguard
      ctx.fillStyle = GOLD;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-7, -3, 14, 4);
      ctx.strokeRect(-7, -3, 14, 4);
      break;
    }
    case 'spear': {
      ctx.strokeStyle = '#634329';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(0, -48);
      ctx.stroke();
      ctx.fillStyle = '#C4C9CC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-5.5, -44);
      ctx.lineTo(0, -60);
      ctx.lineTo(5.5, -44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'orb_cyan': {
      const p = 0.9 + Math.sin(time * 4) * 0.12;
      const og = ctx.createRadialGradient(0, -14, 2, 0, -14, 22 * p);
      og.addColorStop(0, 'rgba(196, 244, 255, 0.95)');
      og.addColorStop(0.5, 'rgba(112, 200, 224, 0.42)');
      og.addColorStop(1, 'rgba(100, 180, 210, 0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(0, -14, 22 * p, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#CFF4FC';
      ctx.strokeStyle = '#4B8296';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -14, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'flame': {
      ctx.fillStyle = '#6E492D';
      ctx.fillRect(-2, -10, 4, 18);
      ctx.strokeRect(-2, -10, 4, 18);
      const flick = Math.sin(time * 12) * 2.5;
      const fg = ctx.createRadialGradient(0, -18, 2, 0, -18, 26);
      fg.addColorStop(0, 'rgba(255, 220, 110, 0.72)');
      fg.addColorStop(1, 'rgba(255, 110, 28, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, -18, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F2882A';
      ctx.strokeStyle = '#8F3116';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -32 + flick);
      ctx.quadraticCurveTo(9, -18, 0, -10);
      ctx.quadraticCurveTo(-9, -18, 0, -32 + flick);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF0A0';
      ctx.beginPath();
      ctx.ellipse(0, -17, 3, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'lantern_green': {
      ctx.strokeStyle = '#5C432D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(0, -40);
      ctx.stroke();
      const lg = ctx.createRadialGradient(0, -44, 2, 0, -44, 24);
      lg.addColorStop(0, 'rgba(132, 232, 138, 0.75)');
      lg.addColorStop(1, 'rgba(80, 180, 90, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(0, -44, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#75BF6F';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -44, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'scythe': {
      ctx.strokeStyle = '#593F28';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(0, -54);
      ctx.stroke();
      ctx.fillStyle = '#C4C9CC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -54);
      ctx.quadraticCurveTo(-24, -64, -30, -42);
      ctx.quadraticCurveTo(-14, -46, 0, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'sun_staff': {
      ctx.strokeStyle = '#6E4C2D';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(0, 24);
      ctx.lineTo(0, -40);
      ctx.stroke();
      ctx.fillStyle = GOLD;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(0, -46, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF0A8';
      ctx.beginPath();
      ctx.arc(0, -46, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'bow': {
      ctx.strokeStyle = '#6E472A';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(-4, -8, 22, -1.2, 1.2);
      ctx.stroke();
      ctx.strokeStyle = '#E0D4B8';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(4, -28);
      ctx.lineTo(4, 12);
      ctx.stroke();
      break;
    }
    case 'hammer': {
      ctx.strokeStyle = '#634329';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, -28);
      ctx.stroke();
      ctx.fillStyle = '#7C8082';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.fillRect(-10, -38, 20, 13);
      ctx.strokeRect(-10, -38, 20, 13);
      break;
    }
    case 'lute': {
      ctx.fillStyle = '#A8743E';
      ctx.beginPath();
      ctx.ellipse(-6, -2, 10, 8, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#472B17';
      ctx.beginPath();
      ctx.arc(-6, -2, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5E3D22';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(2, -5);
      ctx.lineTo(16, -15);
      ctx.stroke();
      break;
    }
    case 'book': {
      ctx.fillStyle = '#6E322B';
      ctx.fillRect(-7, -12, 14, 18);
      ctx.strokeRect(-7, -12, 14, 18);
      ctx.fillStyle = '#E6D6B3';
      ctx.fillRect(-4, -9, 8, 12);
      break;
    }
    case 'vial': {
      ctx.fillStyle = '#87D7E6';
      ctx.beginPath();
      ctx.arc(0, -6, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5E422A';
      ctx.fillRect(-2.5, -15, 5, 4);
      break;
    }
    case 'ribbon': {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.bezierCurveTo(18, -14 + Math.sin(time * 5) * 8, 24, 10 + Math.cos(time * 5) * 8, 34, -6);
      ctx.stroke();
      break;
    }
    case 'coin': {
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.arc(0, -6, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    default:
      break;
  }

  ctx.restore();
}

function drawArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  shoulderAngle: number,
  elbowAngle: number,
  sleeveCol: string,
  sleeveShade: string,
  skinCol: string,
  prop?: CharPalette['prop'],
  time = 0,
  hasLantern = false,
  hasRedRibbon = false
) {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(shoulderAngle);
  drawCapsuleLimb(ctx, 0, -3, 14, 8.5, sleeveCol, sleeveShade);
  ctx.translate(0, 10);
  ctx.rotate(elbowAngle);
  drawCapsuleLimb(ctx, 0, -2, 13, 7.5, sleeveCol, sleeveShade);
  ctx.translate(0, 11);
  // Leather glove / hand
  ctx.fillStyle = prop === 'none' ? skinCol : '#5C3C24';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(0, 1, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (prop && prop !== 'none') {
    drawProp(ctx, prop, time, hasLantern, hasRedRibbon);
  }
  ctx.restore();
}

function drawHead(
  ctx: CanvasRenderingContext2D,
  p: CharPalette,
  time: number,
  headBob: number,
  headTilt: number,
  lookX = 2.5
) {
  ctx.save();
  ctx.translate(0, -56 + headBob);
  ctx.rotate(headTilt);

  const skin = p.skin || SKIN;
  const skinShade = p.skinShade || SKIN_SHADE;

  // Pointy ears behind head
  if (p.pointyEars) {
    ctx.fillStyle = skin;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-12, -10);
    ctx.lineTo(-24, -14);
    ctx.lineTo(-14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, -10);
    ctx.lineTo(24, -14);
    ctx.lineTo(14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Head base with warm directional shading matching the cottages & trees
  const hGrad = ctx.createRadialGradient(-4, -14, 2, 0, -10, 19);
  hGrad.addColorStop(0, skin);
  hGrad.addColorStop(0.76, skin);
  hGrad.addColorStop(1, skinShade);
  ctx.fillStyle = hGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-14, -24, 28, 25, 11);
  ctx.fill();
  ctx.stroke();

  // Hood cavity shadow behind face for hooded mystics
  if (p.headgear === 'hood') {
    ctx.fillStyle = 'rgba(28, 20, 16, 0.52)';
    ctx.beginPath();
    ctx.ellipse(0, -16, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive blinking eyes & subtle medieval face
  const blink = Math.sin(time * 0.95 + (p.hair.length * 1.7)) > 0.965;
  const ey = -11;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  for (const dx of [-5.2, 5.2]) {
    const ex = lookX + dx;
    if (blink) {
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(ex - 2.6, ey);
      ctx.quadraticCurveTo(ex, ey + 1.8, ex + 2.6, ey);
      ctx.stroke();
    } else if (p.eyes === 'glow_white') {
      ctx.fillStyle = '#F7F0DC';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 3.2, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.eyes === 'laugh') {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ex - 2.6, ey + 1);
      ctx.quadraticCurveTo(ex, ey - 2.6, ex + 2.6, ey + 1);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#241913';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 2.1, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 0.7, ey - 1, 0.85, 0, Math.PI * 2);
      ctx.fill();
      if (p.eyes === 'stern') {
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(ex - 2.8, ey - 4.4);
        ctx.lineTo(ex + 2.8, ey - (dx < 0 ? 3 : 5));
        ctx.stroke();
      }
    }
  }

  // Beard / Mustache
  if (p.beard) {
    ctx.fillStyle = p.beard;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.quadraticCurveTo(-13, 10, 0, 12);
    ctx.quadraticCurveTo(13, 10, 12, -5);
    ctx.quadraticCurveTo(0, -1, -12, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (p.mustache) {
    ctx.fillStyle = p.mustache;
    ctx.beginPath();
    ctx.ellipse(-3 + lookX * 0.4, -4.5, 6, 2.8, -0.15, 0, Math.PI * 2);
    ctx.ellipse(5 + lookX * 0.4, -4.5, 6, 2.8, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (!p.beard) {
    // Simple friendly/stern mouth
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lookX - 3, -3.5);
    ctx.quadraticCurveTo(lookX, p.eyes === 'laugh' ? -0.5 : p.eyes === 'stern' ? -4.8 : -2, lookX + 3, -3.5);
    ctx.stroke();
  }

  // Headgear!
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  switch (p.headgear) {
    case 'headband': {
      ctx.fillStyle = p.hair;
      ctx.beginPath();
      ctx.arc(0, -17, 15.2, Math.PI * 0.9, Math.PI * 2.1);
      ctx.lineTo(15, -13);
      ctx.quadraticCurveTo(0, -18, -15, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.accent;
      ctx.fillRect(-14, -20, 28, 4);
      ctx.strokeRect(-14, -20, 28, 4);
      break;
    }
    case 'wizard_hat':
    case 'witch_hat': {
      ctx.fillStyle = p.hair;
      ctx.beginPath();
      ctx.arc(-8, -10, 6.5, 0, Math.PI * 2);
      ctx.arc(8, -10, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.tunic;
      ctx.beginPath();
      ctx.ellipse(0, -21, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.quadraticCurveTo(-2, -46, 15, -39);
      ctx.lineTo(12, -21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'hood':
    case 'hood_light': {
      ctx.fillStyle = p.tunic;
      ctx.beginPath();
      ctx.arc(0, -15, 17, Math.PI * 0.88, Math.PI * 2.12);
      ctx.lineTo(17, -6);
      ctx.quadraticCurveTo(10, -18, 0, -19);
      ctx.quadraticCurveTo(-10, -18, -17, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'helm':
    case 'helm_gold': {
      ctx.fillStyle = '#8F9599';
      ctx.beginPath();
      ctx.arc(0, -16, 15.8, Math.PI, 0);
      ctx.lineTo(16, -12);
      ctx.lineTo(-16, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (p.headgear === 'helm_gold') {
        ctx.fillStyle = GOLD;
        ctx.fillRect(-3, -32, 6, 20);
        ctx.strokeRect(-3, -32, 6, 20);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(-6, -22, 4, 2, -0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'crown_gold':
    case 'crown_iron': {
      ctx.fillStyle = p.headgear === 'crown_gold' ? GOLD : '#6E7275';
      ctx.beginPath();
      ctx.moveTo(-13, -22);
      ctx.lineTo(-15, -36);
      ctx.lineTo(-6, -28);
      ctx.lineTo(0, -39);
      ctx.lineTo(6, -28);
      ctx.lineTo(15, -36);
      ctx.lineTo(13, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'bard_hat':
    case 'noble_cap': {
      ctx.fillStyle = p.hair;
      ctx.beginPath();
      ctx.arc(0, -18, 15, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.headgear === 'bard_hat' ? '#5E4630' : '#4B2225';
      ctx.beginPath();
      ctx.ellipse(0, -21, 18, 4.8, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-12, -22);
      ctx.quadraticCurveTo(0, -34, 12, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cream feather
      ctx.fillStyle = '#EFE4C8';
      ctx.beginPath();
      ctx.ellipse(12, -31, 8, 3.2, -0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'horns': {
      ctx.fillStyle = '#3B2822';
      ctx.beginPath();
      ctx.moveTo(-9, -22);
      ctx.quadraticCurveTo(-18, -32, -11, -39);
      ctx.lineTo(-4, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9, -22);
      ctx.quadraticCurveTo(18, -32, 11, -39);
      ctx.lineTo(4, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    default: {
      ctx.fillStyle = p.hair;
      ctx.beginPath();
      ctx.arc(0, -18, 14.5, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

/**
 * Full articulated medieval character renderer with swinging legs, knee bends,
 * independent arms/forearms, fluttering capes, breathing torso & held props!
 */
export function drawArticulatedCharacter(
  ctx: CanvasRenderingContext2D,
  id: PortraitId,
  screenX: number,
  groundY: number,
  facing: number,
  phase: number,
  moving: boolean,
  time: number,
  opts?: { hasLantern?: boolean; hasRedRibbon?: boolean; highlight?: boolean }
): void {
  const p = PALETTES[id] || PALETTES.tobin;
  const highlight = Boolean(opts?.highlight);

  ctx.save();
  ctx.translate(screenX, groundY);

  // Dust puffs kicked up behind boots when walking
  if (moving) {
    for (let i = 0; i < 3; i++) {
      const t = (time * 3.8 + i * 0.33) % 1;
      const dx = -facing * (10 + t * 24);
      const dy = -2 - t * 12;
      ctx.fillStyle = `rgba(214, 196, 166, ${(1 - t) * 0.45})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.8 + t * 5.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Highlight warm lantern aura when interactable
  if (highlight) {
    const aura = ctx.createRadialGradient(0, -48, 8, 0, -48, 74);
    aura.addColorStop(0, 'rgba(246, 206, 108, 0.46)');
    aura.addColorStop(1, 'rgba(246, 206, 108, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -48, 74, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground contact shadow
  ctx.fillStyle = 'rgba(20, 14, 10, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 3, p.broad ? 26 : 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (id === 'simao') {
    ctx.translate(0, -138);
    ctx.scale(1, -1);
    ctx.translate(0, -24);
  }

  if (id === 'torre') {
    const rumble = Math.sin(time * 14) > 0.85 ? Math.sin(time * 40) * 1.4 : 0;
    ctx.translate(rumble, 0);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.fillStyle = '#7D7A74';
    ctx.fillRect(-20, -68, 40, 68);
    ctx.fillStyle = '#57544F';
    ctx.fillRect(0, -68, 20, 68);
    ctx.strokeRect(-20, -68, 40, 68);
    ctx.fillStyle = '#464E59';
    ctx.beginPath();
    ctx.moveTo(-26, -68);
    ctx.lineTo(0, -96);
    ctx.lineTo(26, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = Math.sin(time * 6) > 0 ? '#FFA83E' : '#E88D30';
    ctx.fillRect(-7, -48, 14, 18);
    ctx.strokeRect(-7, -48, 14, 18);
    ctx.restore();
    return;
  }

  ctx.scale(facing, 1);

  // Articulated gait angles!
  const walkSin = moving ? Math.sin(phase) : 0;
  const walkCos = moving ? Math.cos(phase) : 0;
  const bob = moving
    ? Math.abs(Math.sin(phase)) * 4.8
    : Math.sin(time * 2.6 + screenX * 0.02) * 1.8;
  const bodyLean = moving ? 0.06 + walkCos * 0.03 : Math.sin(time * 1.6 + screenX * 0.01) * 0.02;

  // Leg swing & knee bend
  const frontHip = moving ? walkSin * 0.56 : 0.05;
  const backHip = moving ? -walkSin * 0.56 : -0.05;
  const frontKnee = moving ? Math.max(0, -walkCos) * 0.52 : 0.04;
  const backKnee = moving ? Math.max(0, walkCos) * 0.52 : 0.04;

  // Arm swing (opposite the legs while walking; expressive lively gestures while idle!)
  const idleGesture = Math.sin(time * 2.3 + screenX * 0.03);
  const frontShoulder = moving
    ? -walkSin * 0.48 - 0.12
    : (p.prop === 'orb_cyan' || p.prop === 'flame' || p.prop === 'lantern_green' || p.prop === 'sun_staff'
        ? -0.58 + idleGesture * 0.08
        : highlight
        ? -0.45 + Math.sin(time * 5.2) * 0.18
        : -0.18 + idleGesture * 0.1);
  const frontElbow = moving ? -0.35 + walkSin * 0.14 : -0.45 + idleGesture * 0.1;

  const backShoulder = moving ? walkSin * 0.45 + 0.05 : 0.22 - idleGesture * 0.08;
  const backElbow = moving ? -0.25 : -0.3;

  const torsoW = p.broad ? 30 : 24;
  const torsoTop = -55 - bob;
  const hipY = -28 - bob;

  // 1) Fluttering medieval cape / scarf behind character
  if (p.cape || p.cloak) {
    const wave = Math.sin(time * (moving ? 9 : 3.2)) * (moving ? 8 : 4);
    ctx.fillStyle = p.cloak;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-torsoW * 0.42, torsoTop + 3);
    ctx.quadraticCurveTo(-torsoW * 0.9 - (moving ? 10 : 3), torsoTop + 22 + wave * 0.5, -torsoW * 0.85 - (moving ? 14 : 4), -4 - bob * 0.3 + wave * 0.3);
    ctx.lineTo(-4, -8 - bob * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 2) Back leg
  drawLeg(ctx, -4, hipY, backHip, backKnee, p.pants, '#241D18', p.boots);

  // 3) Back arm (with optional shield)
  drawArm(ctx, -torsoW * 0.44, torsoTop + 7, backShoulder, backElbow, p.tunicShade, '#241C16', p.skin || SKIN);
  if (p.shield) {
    ctx.save();
    ctx.translate(-torsoW * 0.52 + Math.sin(backShoulder) * 14, torsoTop + 22);
    ctx.fillStyle = '#8A7B6A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 14, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4) Front leg
  drawLeg(ctx, 4, hipY, frontHip, frontKnee, p.pants, '#241D18', p.boots);

  // 5) Sculpted medieval torso (tunic / robe / armor with belt & buckle)
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(bodyLean);
  ctx.translate(0, -hipY);

  const tGrad = ctx.createLinearGradient(-torsoW / 2, torsoTop, torsoW / 2, torsoTop);
  tGrad.addColorStop(0, p.tunicShade);
  tGrad.addColorStop(0.55, p.tunic);
  tGrad.addColorStop(1, p.tunic);
  ctx.fillStyle = tGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (p.dress) {
    ctx.moveTo(-torsoW * 0.48, torsoTop);
    ctx.lineTo(torsoW * 0.48, torsoTop);
    ctx.lineTo(torsoW * 0.72, -6 - bob);
    ctx.quadraticCurveTo(0, -2 - bob, -torsoW * 0.72, -6 - bob);
    ctx.closePath();
  } else {
    ctx.roundRect(-torsoW / 2, torsoTop, torsoW, 30, 6);
  }
  ctx.fill();
  ctx.stroke();

  // Leather belt & warm brass buckle
  ctx.fillStyle = '#472E1B';
  ctx.fillRect(-torsoW * 0.5, torsoTop + 17, torsoW, 5);
  ctx.strokeRect(-torsoW * 0.5, torsoTop + 17, torsoW, 5);
  ctx.fillStyle = GOLD;
  ctx.fillRect(-3.5, torsoTop + 16, 7, 7);
  ctx.strokeRect(-3.5, torsoTop + 16, 7, 7);

  // Crossed scarf or gold surcoat sash
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.roundRect(-torsoW * 0.48, torsoTop - 1, torsoW * 0.96, 6.5, 3);
  ctx.fill();
  ctx.stroke();

  // Subtle shoulder pauldron armor highlight
  if (p.headgear === 'helm' || p.headgear === 'helm_gold' || p.headgear === 'crown_iron') {
    ctx.fillStyle = '#9BA2A6';
    ctx.beginPath();
    ctx.arc(torsoW * 0.46, torsoTop + 5, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 6) Head with subtle breathing bob & tilt
  drawHead(
    ctx,
    p,
    time,
    -bob,
    Math.sin(time * 2 + screenX * 0.02) * 0.04 + (highlight ? -0.05 : 0),
    2.5
  );

  // 7) Front swinging arm holding the character's signature prop!
  drawArm(
    ctx,
    torsoW * 0.44,
    torsoTop + 7,
    frontShoulder,
    frontElbow,
    p.tunic,
    p.tunicShade,
    p.skin || SKIN,
    p.prop,
    time,
    Boolean(opts?.hasLantern),
    Boolean(opts?.hasRedRibbon)
  );

  ctx.restore();
  ctx.restore();
}

/**
 * Fully articulated 4-legged medieval hound (Migalha) with diagonal trotting gait!
 */
export function drawArticulatedMigalha(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  groundY: number,
  facing: number,
  runPhase: number,
  moving: boolean,
  time: number
): void {
  ctx.save();
  ctx.translate(screenX, groundY);
  ctx.scale(facing, 1);

  const hop = moving ? Math.abs(Math.sin(runPhase)) * 5 : Math.sin(time * 3.1) * 1.1;
  const wag = Math.sin(time * (moving ? 16 : 8)) * 0.55;
  const legA = moving ? Math.sin(runPhase) * 0.62 : 0;
  const legB = moving ? -Math.sin(runPhase) * 0.62 : 0;

  if (moving) {
    const t = (time * 4.5) % 1;
    ctx.fillStyle = `rgba(214, 196, 166, ${(1 - t) * 0.38})`;
    ctx.beginPath();
    ctx.arc(-14 - t * 18, -3 - t * 8, 2.5 + t * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(20, 14, 10, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 16, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -hop);

  // Back-side legs (diagonal trot!)
  const drawDogLeg = (lx: number, ang: number, col: string) => {
    ctx.save();
    ctx.translate(lx, -12);
    ctx.rotate(ang);
    ctx.fillStyle = col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.roundRect(-2.8, 0, 5.6, 11.5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  drawDogLeg(-9, legB, '#6E4C2D');
  drawDogLeg(7, legA, '#6E4C2D');

  // Wagging tail
  ctx.save();
  ctx.translate(-14, -17);
  ctx.rotate(wag - 0.5);
  ctx.fillStyle = '#9C7145';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-6, -3, 7, 3.6, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Warm shaded body
  const bg = ctx.createLinearGradient(0, -24, 0, -8);
  bg.addColorStop(0, '#BD8E5E');
  bg.addColorStop(1, '#855D37');
  ctx.fillStyle = bg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(-1, -15, 14.5, 8.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Front-side legs
  drawDogLeg(-6, legA, '#9E7346');
  drawDogLeg(10, legB, '#9E7346');

  // Red leather collar + brass bell
  ctx.strokeStyle = '#9E3328';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(7, -21);
  ctx.lineTo(12, -12);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(13, -12, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Expressive head + swinging floppy ear
  const hb = Math.sin(time * (moving ? 10 : 3.8)) * 1.4;
  ctx.fillStyle = '#C49464';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(14, -24 + hb, 10.5, 9.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5E3E23';
  ctx.beginPath();
  ctx.ellipse(6.5, -21 + hb, 4, 6.8, 0.25 + (moving ? Math.sin(runPhase) * 0.3 : Math.sin(time * 3.5) * 0.08), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#E8D5B2';
  ctx.beginPath();
  ctx.ellipse(21.5, -21.5 + hb, 4.8, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(25, -23 + hb, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(17.5, -26 + hb, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(16.8, -26.8 + hb, 0.75, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
