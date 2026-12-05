import { PARK, RANK_SCALE } from './snowballEngine';
import type { Side, VolleyPose } from './snowballEngine';
import { drawBauble, drawLightString, drawSantaHat, festiveColor } from '../../../utils/festiveDraw';

/**
 * Canvas drawing for Snowball Fight. Everything here is pure painting: the
 * caller decides where things are and what state they are in.
 *
 * The view is side-on with a little depth: ranks further back stand higher on
 * the screen and smaller, so the fort walls run up the screen as a strip and
 * get thinner toward the back.
 *
 * Nothing here uses `shadowBlur`, which ignores the canvas transform and would
 * need the device-pixel scale passed in.
 */

const W = PARK.CANVAS_W;
const H = PARK.CANVAS_H;

/** A standing kid's boots are this far below the body centre, at scale 1. */
const FOOT = PARK.KID_R + 4;
/** Where the front rank's boots meet the snow. */
const GROUND_Y = PARK.FRONT_Y + FOOT + 2;
/** Centre line of the back rank. */
const BACK_RANK_Y = PARK.FRONT_Y - (RANK_SCALE.length - 1) * PARK.RANK_GAP;
/** The walls rise to the back rank's waist, with a little to spare behind. */
const WALL_TOP = BACK_RANK_Y - 24;
const WALL_BOTTOM = GROUND_Y + 2;
/** The near end of the wall: two courses of blocks, waist high to the front rank. */
const END_H = 24;
/** Length of a snow block along the wall, at scale 1. */
const BLOCK_L = 15;
/** Where the near pines stand and the snowfield begins. */
const SNOW_TOP = 300;

/** Head-group geometry, measured from the neck at scale 1. */
const NECK_Y = -18;
const FACE_R = 14;
const FACE_Y = -FACE_R; // face centre above the neck
const HAT_Y = -24; // bottom of the hat's cuff above the neck
const HEAD_TOP = 48; // top of the bobble above the neck
const SCARF_BOTTOM = 2.5; // the scarf's lower edge below the neck
/** Where the name badge sits on a buried kid's mound, below the body centre. */
const BURIED_BADGE_Y = 2;
const KID_TOP = NECK_Y - HEAD_TOP;

const BALL_FILL = ['#ffffff', '#eaf1f8', '#c5d5e5'] as const;
const SNOW_EDGE = '#9fb5cb';

// ---------------------------------------------------------------------------
// Small helpers

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Deterministic 0..1 noise, so the scenery and the bursts are steady frame to frame. */
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function rgbOf(color: string): [number, number, number] {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return [136, 136, 136];
  const hex = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
  const n = parseInt(hex, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** amount < 0 darkens toward black, amount > 0 lightens toward white. */
function shade(color: string, amount: number): string {
  const [r, g, b] = rgbOf(color);
  const f = (c: number) =>
    Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

/** Rank scale for a point at screen height y: 1 at the front rank, smaller toward the back. */
function depthScale(y: number): number {
  const perRank = 1 - RANK_SCALE[1];
  return Math.max(0.6, Math.min(1.1, 1 - ((PARK.FRONT_Y - y) / PARK.RANK_GAP) * perRank));
}

/** A lumpy outline: stroke wide, then fill over it, so only the outer edge of overlapping shapes shows. */
function outlineThenFill(ctx: CanvasRenderingContext2D, fill: string | CanvasGradient, edge: string, edgeW: number): void {
  ctx.lineJoin = 'round';
  ctx.strokeStyle = edge;
  ctx.lineWidth = edgeW * 2;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

// ---------------------------------------------------------------------------
// The park

interface Pine {
  x: number;
  base: number;
  h: number;
}

/** The ridge of low hills the far pines stand on. */
function hillY(x: number): number {
  return 246 + 14 * Math.sin(x / 130 + 1) + 6 * Math.sin(x / 53);
}

/** The top edge of the snowfield, in front of the near pines. */
function fieldY(x: number): number {
  return SNOW_TOP + 6 * Math.sin(x / 97 + 0.8) + 3 * Math.sin(x / 41 + 2.1);
}

const FAR_PINES: Pine[] = [];
for (let i = 0, x = -14; x < W + 20; i++) {
  FAR_PINES.push({ x, base: hillY(x) + 4, h: 34 + hash(i + 11) * 24 });
  x += 26 + hash(i + 3) * 18;
}
const NEAR_PINES: Pine[] = [];
for (let i = 0, x = -6; x < W + 30; i++) {
  NEAR_PINES.push({ x, base: fieldY(x) + 6, h: 68 + hash(i + 41) * 40 });
  x += 46 + hash(i + 29) * 34;
}

const FLAKE_COUNT = 70;

/** A snow-capped pine: three tiers, a shaded right half, and a cap of snow on each tier. */
function drawPine(ctx: CanvasRenderingContext2D, p: Pine, green: string, shadeGreen: string, snow: string): void {
  const { x, base, h } = p;
  ctx.fillStyle = '#4e3b2c';
  ctx.fillRect(x - h * 0.035, base - h * 0.12, h * 0.07, h * 0.12);
  for (let k = 0; k < 3; k++) {
    const top = base - h + k * h * 0.25;
    const th = h * (0.36 + k * 0.04);
    const bot = top + th;
    const half = h * (0.15 + 0.07 * k);
    ctx.fillStyle = green;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x - half, bot);
    ctx.lineTo(x + half, bot);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shadeGreen;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bot);
    ctx.lineTo(x + half, bot);
    ctx.closePath();
    ctx.fill();
    // Snow on the tier: a cap with a scalloped hem, and a line along the boughs.
    const capY = top + th * 0.48;
    const capHalf = half * 0.48;
    ctx.fillStyle = snow;
    ctx.beginPath();
    ctx.moveTo(x, top - 1);
    ctx.lineTo(x - capHalf, capY);
    ctx.quadraticCurveTo(x - capHalf / 2, capY + th * 0.12, x, capY - th * 0.02);
    ctx.quadraticCurveTo(x + capHalf / 2, capY + th * 0.12, x + capHalf, capY);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - half, bot);
    ctx.quadraticCurveTo(x - half / 2, bot - th * 0.1, x, bot - th * 0.03);
    ctx.quadraticCurveTo(x + half / 2, bot - th * 0.1, x + half, bot);
    ctx.quadraticCurveTo(x, bot + 2, x - half, bot);
    ctx.fill();
  }
}

/** Fill the band under a curve: from curve(x) down to the canvas bottom. */
function fillBelow(ctx: CanvasRenderingContext2D, curve: (x: number) => number, fill: string | CanvasGradient): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 8) ctx.lineTo(x, curve(x));
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}

/** A drift crest: a soft blue shadow tucked under a gently rolling line. */
function drawDriftCrest(ctx: CanvasRenderingContext2D, curve: (x: number) => number, depth: number, alpha: number): void {
  const top = curve(0) - 10;
  const g = ctx.createLinearGradient(0, top, 0, top + depth + 20);
  g.addColorStop(0, `rgba(150,180,212,${alpha})`);
  g.addColorStop(1, 'rgba(150,180,212,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 8) {
    if (x === 0) ctx.moveTo(x, curve(x));
    else ctx.lineTo(x, curve(x));
  }
  for (let x = W; x >= 0; x -= 8) ctx.lineTo(x, curve(x) + depth);
  ctx.closePath();
  ctx.fill();
}

/** The winter park behind the forts: sky, two rows of pines, rolling drifts, and falling snow. */
/** Christmas mode: a few baubles hung on the boughs of a near pine. */
function drawPineBaubles(ctx: CanvasRenderingContext2D, p: Pine, index: number): void {
  const { x, base, h } = p;
  for (let k = 0; k < 3; k++) {
    const top = base - h + k * h * 0.25;
    const th = h * (0.36 + k * 0.04);
    const half = h * (0.15 + 0.07 * k);
    for (const side of [-1, 1]) {
      const n = index * 6 + k * 2 + (side + 1) / 2;
      const bx = x + side * half * (0.3 + hash(n + 71) * 0.35);
      const by = top + th * (0.72 + hash(n + 13) * 0.14);
      drawBauble(ctx, bx, by, Math.max(2, h * 0.036), festiveColor(n));
    }
  }
}

export function drawPark(ctx: CanvasRenderingContext2D, now: number, festive = false): void {
  // Pale winter sky with a low, washed-out sun.
  const sky = ctx.createLinearGradient(0, 0, 0, SNOW_TOP);
  sky.addColorStop(0, '#a9c9e4');
  sky.addColorStop(1, '#e6f0f8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, SNOW_TOP + 20);
  const sunX = 590;
  const sunY = 78;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 110);
  glow.addColorStop(0, 'rgba(255,248,226,0.75)');
  glow.addColorStop(1, 'rgba(255,248,226,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 110, sunY - 110, 220, 220);
  ctx.fillStyle = 'rgba(255,252,240,0.95)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
  ctx.fill();

  // Far hills and the far row of pines, hazy with distance.
  fillBelow(ctx, hillY, '#dbe7f2');
  for (const p of FAR_PINES) drawPine(ctx, p, '#7f9fa2', '#71918f', '#eef4f9');
  fillBelow(ctx, (x) => hillY(x) + 10 + 3 * Math.sin(x / 37), '#e6eef6');

  // Near row of pines.
  NEAR_PINES.forEach((p, i) => {
    drawPine(ctx, p, '#2f5e4c', '#244b3d', '#f7fbff');
    if (festive) drawPineBaubles(ctx, p, i);
  });

  // The snowfield, rolling in drifts toward the viewer.
  const field = ctx.createLinearGradient(0, SNOW_TOP - 10, 0, H);
  field.addColorStop(0, '#eef4fa');
  field.addColorStop(1, '#fbfdff');
  fillBelow(ctx, fieldY, field);
  drawDriftCrest(ctx, fieldY, 10, 0.35);
  drawDriftCrest(ctx, (x) => 362 + 5 * Math.sin(x / 83 + 2.4) + 3 * Math.sin(x / 31), 14, 0.22);
  drawDriftCrest(ctx, (x) => 418 + 4 * Math.sin(x / 71 + 0.3) + 3 * Math.sin(x / 29 + 1), 14, 0.2);

  // The ground the front rank stands on, and the near bank in front of it.
  const bank = (x: number) => GROUND_Y + 2 * Math.sin(x / 61 + 1.7) + 1.5 * Math.sin(x / 23);
  drawDriftCrest(ctx, bank, 16, 0.3);
  fillBelow(ctx, (x) => bank(x) + 2, '#fdfeff');
  ctx.strokeStyle = 'rgba(120,152,190,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 8) {
    if (x === 0) ctx.moveTo(x, bank(x) + 1);
    else ctx.lineTo(x, bank(x) + 1);
  }
  ctx.stroke();
  // One soft drift across the near bank, so the strip under the names isn't blank.
  drawDriftCrest(ctx, (x) => 522 + 4 * Math.sin(x / 90 + 1.3) + 2 * Math.sin(x / 33), 16, 0.16);

  // Falling snow: each flake drifts down at its own pace and sways a little.
  const sec = now / 1000;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < FLAKE_COUNT; i++) {
    const speed = 18 + hash(i * 3 + 1) * 26;
    const r = 1 + hash(i * 3 + 2) * 1.7;
    const y = (((hash(i * 3) * (H + 20) + sec * speed) % (H + 20)) + (H + 20)) % (H + 20) - 10;
    const x = hash(i * 7 + 5) * W + Math.sin(sec * (0.6 + hash(i) * 0.8) + i) * 10;
    ctx.globalAlpha = 0.55 + hash(i * 5 + 4) * 0.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------------
// The forts

/**
 * One fort's wall: snow blocks PARK.WALL_W thick, whose face toward the other
 * fort is at MID_X ∓ WALL_GAP. Seen from above and in front, it runs from the
 * front rank's feet back past the last rank, thinning with distance: the long
 * packed-snow top shows the blocks laid in two staggered rows, and the near
 * end shows two courses of blocks, waist high to the front rank.
 */
export function drawFort(ctx: CanvasRenderingContext2D, side: Side): void {
  const face = side === 0 ? PARK.MID_X - PARK.WALL_GAP : PARK.MID_X + PARK.WALL_GAP;
  const out = side === 0 ? -1 : 1; // the wall's body lies away from the middle
  const widthAt = (y: number) => PARK.WALL_W * depthScale(y);
  const topW = widthAt(WALL_TOP);
  const botW = widthAt(WALL_BOTTOM);
  const endTop = WALL_BOTTOM - END_H;
  /** The wall's footprint between two heights, as a closed path. */
  const band = (y0: number, y1: number) => {
    ctx.beginPath();
    ctx.moveTo(face, y0);
    ctx.lineTo(face + out * widthAt(y0), y0);
    ctx.lineTo(face + out * widthAt(y1), y1);
    ctx.lineTo(face, y1);
    ctx.closePath();
  };

  ctx.save();

  // Its shadow on the snow, away from the low sun on the right.
  const shadeX = Math.min(face, face + out * botW);
  const sh = ctx.createLinearGradient(shadeX, 0, shadeX - 9, 0);
  sh.addColorStop(0, 'rgba(110,140,180,0.28)');
  sh.addColorStop(1, 'rgba(110,140,180,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.moveTo(Math.min(face, face + out * topW), WALL_TOP + 4);
  ctx.lineTo(shadeX, WALL_BOTTOM);
  ctx.lineTo(shadeX - 9, WALL_BOTTOM);
  ctx.lineTo(Math.min(face, face + out * topW) - 6, WALL_TOP + 4);
  ctx.closePath();
  ctx.fill();

  // Snow heaped against the foot of the wall.
  ctx.beginPath();
  ctx.ellipse(face + (out * botW) / 2, WALL_BOTTOM - 1, botW / 2 + 9, 5.5, 0, Math.PI, Math.PI * 2);
  ctx.closePath();
  outlineThenFill(ctx, '#f7fbff', 'rgba(130,160,195,0.55)', 0.75);

  // The long top of the wall, packed snow with slightly ragged edges, lit
  // from the low sun on the right and shaded on the left.
  const STEP = 3;
  const lump = (y: number, k: number) => Math.sin(y * 0.23 + k) * 0.45 + Math.sin(y * 0.09 + k * 2) * 0.4;
  ctx.beginPath();
  ctx.moveTo(face, WALL_TOP);
  for (let y = WALL_TOP; y <= endTop; y += STEP) ctx.lineTo(face + lump(y, 1) * 0.5, y);
  ctx.lineTo(face, endTop);
  ctx.lineTo(face + out * widthAt(endTop), endTop);
  for (let y = endTop; y >= WALL_TOP; y -= STEP) ctx.lineTo(face + out * (widthAt(y) + lump(y, 4)), y);
  ctx.closePath();
  const lit = Math.max(face, face + out * botW);
  const top = ctx.createLinearGradient(lit - botW, 0, lit, 0);
  top.addColorStop(0, '#c9d8e7');
  top.addColorStop(0.45, '#eef4fa');
  top.addColorStop(1, '#ffffff');
  outlineThenFill(ctx, top, '#7f98b2', 0.8);

  // Blocks seen from above: two rows laid along the wall, joints staggered.
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(120,148,180,0.55)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let y = WALL_TOP; y < endTop; y += 2) {
    ctx.moveTo(face + out * widthAt(y) * 0.5, y);
    ctx.lineTo(face + out * widthAt(y + 2) * 0.5, y + 2);
  }
  for (let row = 0; row < 2; row++) {
    let y = endTop - (row === 0 ? 0 : (BLOCK_L * depthScale(endTop)) / 2);
    while (y > WALL_TOP + 2) {
      const w = widthAt(y);
      ctx.moveTo(face + out * w * (row === 0 ? 0.5 : 0), y);
      ctx.lineTo(face + out * w * (row === 0 ? 1 : 0.5), y);
      y -= BLOCK_L * depthScale(y);
    }
  }
  ctx.stroke();
  ctx.restore();

  // The near end: two staggered courses of blocks in the shade of the wall.
  band(endTop, WALL_BOTTOM);
  ctx.fillStyle = '#9fb6cc';
  ctx.fill();
  const courseH = END_H / 2;
  for (let c = 0; c < 2; c++) {
    const yt = endTop + c * courseH;
    const cuts = c === 0 ? [0, 0.58, 1] : [0, 0.3, 1];
    for (let k = 0; k < cuts.length - 1; k++) {
      const a = face + out * (cuts[k] * botW + 0.6);
      const b = face + out * (cuts[k + 1] * botW - 0.6);
      ctx.fillStyle = '#d6e3ef';
      ctx.beginPath();
      ctx.roundRect(Math.min(a, b), yt + 0.6, Math.abs(b - a), courseH - 1.2, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(Math.min(a, b) + 1, yt + 1.2, Math.abs(b - a) - 2, 1.2);
    }
  }
  band(endTop, WALL_BOTTOM);
  ctx.strokeStyle = '#7f98b2';
  ctx.lineWidth = 1;
  ctx.stroke();

  // A dusting of fresh snow on the back end.
  ctx.beginPath();
  ctx.ellipse(face + (out * topW) / 2, WALL_TOP, topW / 2 + 2, 3, 0, 0, Math.PI * 2);
  outlineThenFill(ctx, '#ffffff', SNOW_EDGE, 0.6);

  // A small flag in a neutral tan, streaming away from the middle.
  const poleX = face + (out * topW) / 2;
  const poleBase = WALL_TOP;
  const poleTop = poleBase - 32;
  ctx.strokeStyle = '#5c4a3a';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(poleX, poleBase - 1);
  ctx.lineTo(poleX, poleTop);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(poleX, poleTop + 1.5);
  ctx.quadraticCurveTo(poleX + out * 11, poleTop + 3, poleX + out * 22, poleTop + 8);
  ctx.quadraticCurveTo(poleX + out * 11, poleTop + 11, poleX, poleTop + 14.5);
  ctx.closePath();
  ctx.fillStyle = '#cfae72';
  ctx.fill();
  ctx.strokeStyle = '#7d6238';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath();
  ctx.arc(poleX, poleTop - 1, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Christmas mode: a string of lights sagging between the two forts' flagpoles. */
export function drawFortLights(ctx: CanvasRenderingContext2D, now: number): void {
  const halfTop = (PARK.WALL_W * depthScale(WALL_TOP)) / 2;
  const x0 = PARK.MID_X - PARK.WALL_GAP - halfTop;
  const x1 = PARK.MID_X + PARK.WALL_GAP + halfTop;
  const y = WALL_TOP - 30;
  const SEGMENTS = 6;
  const SAG = 12;
  const at = (k: number) => {
    const u = k / SEGMENTS;
    return { x: lerp(x0, x1, u), y: y + SAG * 4 * u * (1 - u) };
  };
  for (let k = 0; k < SEGMENTS; k++) {
    const a = at(k);
    const b = at(k + 1);
    drawLightString(ctx, a.x, a.y, b.x, b.y, 2, now + k * 137);
  }
}

// ---------------------------------------------------------------------------
// The kids

export interface KidOptions {
  color: string;
  initials: string;
  avatar: HTMLImageElement | null;
  /** Kids face the other fort. */
  side: Side;
  scale: number;
  pose: VolleyPose | 'cheer';
  /** 0..1 through the pose, for the wind-up and the duck. */
  poseT: number;
  now: number;
  /** Christmas mode: a Santa hat in place of the bobble hat. */
  santaHat?: boolean;
}

interface Palette {
  coat: string;
  coatLight: string;
  coatShade: string;
  /** Scarf, hat and mittens. */
  knit: string;
  cuff: string;
  outline: string;
  faceFill: string;
  faceText: string;
}

function paletteFor(color: string): Palette {
  return {
    coat: color,
    coatLight: shade(color, 0.3),
    coatShade: shade(color, -0.14),
    knit: shade(color, -0.32),
    cuff: shade(color, -0.42),
    outline: shade(color, -0.58),
    faceFill: shade(color, 0.62),
    faceText: shade(color, -0.66),
  };
}

type ArmLayer = 'back' | 'mid' | 'front';
interface Arm {
  sx: number;
  sy: number;
  /** Elbow; a straight arm when absent. */
  ex?: number;
  ey?: number;
  hx: number;
  hy: number;
  layer: ArmLayer;
  ball: boolean;
}

function drawArm(ctx: CanvasRenderingContext2D, a: Arm, pal: Palette): void {
  const ex = a.ex ?? (a.sx + a.hx) / 2;
  const ey = a.ey ?? (a.sy + a.hy) / 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(a.sx, a.sy);
  ctx.lineTo(ex, ey);
  ctx.lineTo(a.hx, a.hy);
  ctx.stroke();
  ctx.strokeStyle = pal.coat;
  ctx.lineWidth = 6;
  ctx.stroke();
  drawMitten(ctx, a.hx, a.hy, Math.atan2(a.hy - ey, a.hx - ex), pal);
  if (a.ball) {
    ctx.save();
    ctx.translate(a.hx - 1, a.hy - 6);
    paintBall(ctx, PARK.BALL_R, 0);
    ctx.restore();
  }
}

/** A mitten at (x, y) on an arm pointing along `angle`, thumb toward the front. */
function drawMitten(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, pal: Palette): void {
  const tx = x + Math.cos(angle - 1.3) * 4.2;
  const ty = y + Math.sin(angle - 1.3) * 4.2;
  ctx.fillStyle = pal.knit;
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(tx, ty, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/** A bobble hat whose cuff sits on y = 0; the dome and the bobble rise above it. */
function drawHat(ctx: CanvasRenderingContext2D, pal: Palette, santa = false): void {
  if (santa) {
    // It replaces the kid's own hat, so it stays in the head's frame and
    // tilts with it. The face's centre is FACE_R below the cuff line here.
    drawSantaHat(ctx, 0, FACE_Y - HAT_Y, FACE_R);
    return;
  }
  const domeR = 12.5;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = pal.outline;

  ctx.fillStyle = pal.knit;
  ctx.beginPath();
  ctx.arc(0, -6, domeR, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = pal.coat;
  ctx.fillRect(-domeR, -13.5, domeR * 2, 3); // a stripe in the coat colour
  ctx.restore();
  ctx.stroke();

  ctx.fillStyle = pal.cuff;
  ctx.beginPath();
  ctx.roundRect(-15, -7, 30, 7, 3);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  for (let rx = -11; rx <= 11; rx += 4) {
    ctx.beginPath();
    ctx.moveTo(rx, -5.5);
    ctx.lineTo(rx, -1.5);
    ctx.stroke();
  }

  ctx.fillStyle = '#fbfdff';
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-3, -20, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/** The face disc, upright whichever way the kid faces: a photo on a black disc, or initials. */
function drawFace(ctx: CanvasRenderingContext2D, o: KidOptions, pal: Palette): void {
  const photo = o.avatar && o.avatar.complete && o.avatar.naturalWidth > 0 ? o.avatar : null;
  ctx.beginPath();
  ctx.arc(0, 0, FACE_R, 0, Math.PI * 2);
  if (photo) {
    // Participant pictures are often cut-outs; the black disc keeps the snow
    // from showing straight through the face.
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.save();
    ctx.clip();
    const fit = Math.max((FACE_R * 2) / photo.naturalWidth, (FACE_R * 2) / photo.naturalHeight);
    const w = photo.naturalWidth * fit;
    const h = photo.naturalHeight * fit;
    ctx.drawImage(photo, -w / 2, -h / 2, w, h);
    ctx.restore();
  } else {
    ctx.fillStyle = pal.faceFill;
    ctx.fill();
    const text = o.initials.slice(0, 3);
    ctx.font = `bold ${text.length > 2 ? 10 : 12}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pal.faceText;
    ctx.fillText(text, 0, 2); // a touch low: the hat's cuff covers the top of the disc
  }
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, FACE_R, 0, Math.PI * 2);
  ctx.stroke();
}

/** A knitted scarf around the neck (y = 0) with its tail streaming behind. */
function drawScarf(ctx: CanvasRenderingContext2D, pal: Palette, flutter: number): void {
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = pal.outline;
  ctx.fillStyle = pal.knit;
  ctx.beginPath();
  ctx.moveTo(-8, -1);
  ctx.lineTo(-4, 1);
  ctx.lineTo(-8 - flutter, 15);
  ctx.lineTo(-14 - flutter, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-12.5, -5, 25, 7.5, 3.5);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = pal.coatLight;
  ctx.lineWidth = 1.6;
  for (const sx of [-5, 3]) {
    ctx.beginPath();
    ctx.moveTo(sx, -4);
    ctx.lineTo(sx, 1.5);
    ctx.stroke();
  }
}

/** How far down a duck is, 0..1: drop fast, hold, and only come back up as the ball lands. */
function duckAmount(poseT: number): number {
  const t = clamp01(poseT);
  const k = clamp01(Math.min(t / 0.18, (1 - t) / 0.08));
  return k * k * (3 - 2 * k);
}

/** The head shrinks a little in a duck, so it stays round while the body squashes. */
function headScale(duck: number): number {
  return 1 - 0.15 * duck;
}

/** Height of the neck above the body centre, for a duck 0..1. */
function neckYAt(duck: number): number {
  const sy = 1 - 0.4 * duck;
  return FOOT - (FOOT - KID_TOP) * sy + HEAD_TOP * headScale(duck);
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** Neighbours bob and wave out of step with each other: a per-kid phase from where they stand. */
function motionPhase(x: number, y: number): number {
  return x * 0.07 + y * 0.03;
}

/**
 * How a standing kid's whole body moves: `hop` lifts it (negative is up), and
 * `lean` tips it back about the boots, in the kid's own frame facing +x.
 * Shared with the name badge so it rides along with the coat it is pinned to.
 */
function standingMotion(pose: VolleyPose | 'cheer', poseT: number, now: number, phase: number) {
  const t = clamp01(poseT);
  let lean = 0;
  let hop = 0;
  let windup = 0;
  if (pose === 'idle') hop = Math.sin(now / 420 + phase) * 0.8;
  if (pose === 'windup') {
    windup = easeOutCubic(t);
    lean = -0.22 * windup;
  }
  if (pose === 'cheer') hop = -Math.abs(Math.sin(now / 150 + phase)) * 7;
  return { hop, lean, windup };
}

/** A kid on their feet: idle, winding up, ducking or cheering. Drawn in a frame facing +x. */
function drawStandingKid(ctx: CanvasRenderingContext2D, o: KidOptions, pal: Palette, dir: number, phase: number): void {
  const t = clamp01(o.poseT);
  const { hop, lean, windup } = standingMotion(o.pose, o.poseT, o.now, phase);
  const duck = o.pose === 'duck' ? duckAmount(t) : 0; // 0 standing .. 1 fully ducked

  const sy = 1 - 0.4 * duck;
  const sx = 1 + 0.12 * duck;
  const hs = headScale(duck);
  /** Squash a resting height toward the feet. */
  const Y = (v: number) => FOOT + (v - FOOT) * sy;
  const neckY = neckYAt(duck);

  ctx.translate(0, hop);
  ctx.translate(0, FOOT);
  ctx.rotate(lean);
  ctx.translate(0, -FOOT);

  // Arms: idle at the sides; the wind-up raises the back one with a ball; the
  // duck crosses both over the head; the cheer throws both up.
  const shoulderY = Y(-9);
  const back: Arm = { sx: -8 * sx, sy: shoulderY, hx: -19, hy: 11, layer: 'back', ball: false };
  const front: Arm = { sx: 8 * sx, sy: shoulderY, hx: 17, hy: 11, layer: 'mid', ball: false };
  if (o.pose === 'windup') {
    back.hx = lerp(-19, -24, windup);
    back.hy = lerp(11, -34, windup);
    back.ball = true;
    front.hx = lerp(17, 28, windup);
    front.hy = lerp(11, -12, windup);
  } else if (o.pose === 'duck') {
    // Elbows out round the face, forearms crossed over the hat's brim, so the
    // face still shows under the arms.
    const brimY = neckY + (HAT_Y - 10) * hs;
    const elbowY = neckY + (FACE_Y - 6) * hs;
    for (const [arm, side] of [[back, -1], [front, 1]] as const) {
      const ix = arm.hx;
      const iy = arm.hy;
      arm.ex = lerp((arm.sx + ix) / 2, side * 21, duck);
      arm.ey = lerp((arm.sy + iy) / 2, elbowY, duck);
      arm.hx = lerp(ix, -side * 12, duck);
      arm.hy = lerp(iy, brimY + (side > 0 ? -1 : 0), duck);
    }
    if (duck > 0.35) {
      back.layer = 'front';
      front.layer = 'front';
    }
  } else if (o.pose === 'cheer') {
    const wave = Math.sin(o.now / 110 + phase) * 3;
    back.hx = -23 - wave;
    back.hy = -50 + wave;
    front.hx = 23 + wave;
    front.hy = -50 - wave;
    back.layer = 'mid';
  }
  const arms = [back, front];

  for (const a of arms) if (a.layer === 'back') drawArm(ctx, a, pal);

  // Boots
  ctx.fillStyle = '#2d3340';
  ctx.beginPath();
  ctx.ellipse(-7, FOOT - 3.5, 6.5, 3.8, 0, 0, Math.PI * 2);
  ctx.moveTo(14, FOOT - 3.5);
  ctx.ellipse(6.5, FOOT - 3.5, 7.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // The round coat
  const bodyY = Y(0);
  const rx = PARK.KID_R * sx;
  const ry = PARK.KID_R * sy;
  const coat = ctx.createRadialGradient(-7, bodyY - 8 * sy, 2, 0, bodyY, PARK.KID_R + 3);
  coat.addColorStop(0, pal.coatLight);
  coat.addColorStop(0.55, pal.coat);
  coat.addColorStop(1, pal.coatShade);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(0, bodyY, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = pal.outline;
  for (const by of [-6, 4]) {
    ctx.beginPath();
    ctx.arc(12.5 * sx, Y(by), 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const a of arms) if (a.layer === 'mid') drawArm(ctx, a, pal);

  // Head: scarf, face and hat move and shrink together.
  ctx.save();
  ctx.translate(0, neckY);
  ctx.scale(hs, hs);
  ctx.save();
  ctx.translate(0, FACE_Y);
  ctx.scale(dir, 1); // undo the mirror so photos and initials read the right way round
  drawFace(ctx, o, pal);
  ctx.restore();
  drawScarf(ctx, pal, Math.sin(o.now / 180 + phase) * 1.5 + windup * 3);
  ctx.translate(0, HAT_Y);
  drawHat(ctx, pal, o.santaHat);
  ctx.restore();

  for (const a of arms) if (a.layer === 'front') drawArm(ctx, a, pal);
}

/** Buried: a mound of snow, the hat on top and one mitten sticking out. Drawn in a frame facing +x. */
function drawBuriedKid(ctx: CanvasRenderingContext2D, o: KidOptions, pal: Palette, phase: number): void {
  // The mitten, waving feebly, goes in first so the mound covers its sleeve.
  ctx.save();
  ctx.translate(15, 4);
  ctx.rotate(0.45 + Math.sin(o.now / 170 + phase) * 0.18);
  drawArm(ctx, { sx: 0, sy: 0, hx: 0, hy: -20, layer: 'mid', ball: false }, pal);
  ctx.restore();

  const mound = ctx.createLinearGradient(0, -20, 0, FOOT);
  mound.addColorStop(0, '#ffffff');
  mound.addColorStop(1, '#d6e3ef');
  ctx.beginPath();
  ctx.moveTo(-30, FOOT + 1);
  ctx.bezierCurveTo(-28, 0, -14, -12, 0, -12);
  ctx.bezierCurveTo(14, -12, 28, 0, 30, FOOT + 1);
  ctx.closePath();
  for (const [cx, cy, r] of [[-15, -2, 10], [13, 0, 10], [1, -9, 10]] as const) {
    ctx.moveTo(cx + r, cy);
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  }
  outlineThenFill(ctx, mound, SNOW_EDGE, 1);

  // The hat, knocked askew, with a dusting of snow on it.
  ctx.save();
  ctx.translate(-2, -16);
  ctx.rotate(-0.2);
  drawHat(ctx, pal, o.santaHat);
  ctx.beginPath();
  ctx.ellipse(1, -16.5, 7, 3, 0, 0, Math.PI * 2);
  outlineThenFill(ctx, '#ffffff', SNOW_EDGE, 0.5);
  ctx.restore();
}

/** Badge type sizes to try, largest first, at scale 1. */
const LABEL_PX = [10, 9, 8] as const;
/** Gap kept between the badges of two kids side by side in a rank. */
const LABEL_GAP = 3;

interface FittedLabel {
  text: string;
  font: string;
}

// Fitted labels by scale and name: measuring every kid every frame is wasteful.
const labelCache = new Map<string, FittedLabel>();

/**
 * The badge text for `name` at rank scale `s`, so the pill stays inside one
 * column of the rank. In order: the whole name at the largest size that fits;
 * the first name alone, likewise; the first name cut with an ellipsis at the
 * smallest size.
 */
function fitLabel(ctx: CanvasRenderingContext2D, name: string, s: number, pad: number): FittedLabel {
  const key = `${s}|${name}`;
  const hit = labelCache.get(key);
  if (hit) return hit;
  const maxW = PARK.SLOT_W - LABEL_GAP - pad * 2;
  const fontAt = (px: number) => `bold ${px * s}px system-ui, sans-serif`;
  const fits = (text: string, font: string) => {
    ctx.font = font;
    return ctx.measureText(text).width <= maxW;
  };
  const first = name.trim().split(/\s+/)[0] ?? name;
  let out: FittedLabel | undefined;
  for (const text of first === name ? [name] : [name, first]) {
    const px = LABEL_PX.find((p) => fits(text, fontAt(p)));
    if (px !== undefined) {
      out = { text, font: fontAt(px) };
      break;
    }
  }
  if (!out) {
    const font = fontAt(LABEL_PX[LABEL_PX.length - 1]);
    let n = first.length - 1;
    while (n > 1 && !fits(first.slice(0, n) + '…', font)) n--;
    out = { text: first.slice(0, n) + '…', font };
  }
  if (labelCache.size > 512) labelCache.clear();
  labelCache.set(key, out);
  return out;
}

export interface KidLabelOptions {
  name: string;
  scale: number;
  /** The kid's current pose and progress through it: the badge moves when the kid ducks or is buried. */
  pose: VolleyPose | 'cheer';
  poseT: number;
  /** The kid's fort and the clock, so the badge hops and leans with the coat. */
  side: Side;
  now: number;
}

/**
 * The name of the kid whose body centre is (x, y), as a white badge pinned to
 * the front of their coat, just under the scarf (on the mound when buried,
 * over the head while ducking).
 *
 * Two-pass contract: paint every kid with `drawKid` first, then every label
 * with this. A back-rank badge overlaps the tops of the hats in the rank in
 * front, so it must be painted after them; it never reaches a face, at any
 * participant count. The text is bold, 10 down to 8 px times the scale, and
 * the pill stays inside one column of the rank (see `fitLabel`), so badges
 * side by side never touch.
 */
export function drawKidLabel(ctx: CanvasRenderingContext2D, x: number, y: number, o: KidLabelOptions): void {
  if (!o.name) return;
  const s = o.scale;
  ctx.save();
  const pad = 2.5 * s;
  const ph = 12 * s;
  const { text: label, font } = fitLabel(ctx, o.name, s, pad);
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText(label).width;

  // On the coat under the scarf. A ducking kid squashes down, so the badge
  // rides down with the scarf as it fades (never over the chin), then
  // reappears just over the ducked head (over the rank behind's coats, never
  // their faces), and goes back the same way as they rise.
  let local = NECK_Y + SCARF_BOTTOM + 1 + ph / s / 2;
  let dx = 0;
  if (o.pose === 'buried') {
    local = BURIED_BADGE_Y;
  } else if (o.pose === 'duck') {
    const duck = duckAmount(o.poseT);
    local = duck >= 0.5
      ? FOOT - (FOOT - KID_TOP) * (1 - 0.4 * duck) - 1 - ph / s / 2
      : neckYAt(duck) + SCARF_BOTTOM * headScale(duck) + 1 + ph / s / 2;
    ctx.globalAlpha = Math.abs(1 - 2 * duck);
  } else {
    // The hop lifts the coat and the wind-up tips it back about the boots;
    // the badge is pinned to it, so it goes too.
    const { hop, lean } = standingMotion(o.pose, o.poseT, o.now, motionPhase(x, y));
    const dir = o.side === 0 ? 1 : -1;
    dx = -dir * (local - FOOT) * Math.sin(lean) * s;
    local = FOOT + (local - FOOT) * Math.cos(lean) + hop;
  }
  const cy = y + local * s;
  const cx = x + dx;

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = 'rgba(27,43,64,0.45)';
  ctx.lineWidth = Math.max(0.75, s);
  ctx.beginPath();
  ctx.roundRect(cx - tw / 2 - pad, cy - ph / 2, tw + pad * 2, ph, ph / 2);
  ctx.stroke();
  ctx.fill();
  ctx.fillStyle = '#1b2b40';
  ctx.fillText(label, cx, cy + 0.5 * s);
  ctx.restore();
}

/**
 * One kid around their body centre (x, y), facing the other fort. The name is
 * not part of this: it is painted in a second pass with `drawKidLabel`, after
 * every kid, so the ranks never cover each other's names.
 */
export function drawKid(ctx: CanvasRenderingContext2D, x: number, y: number, o: KidOptions): void {
  const s = o.scale;
  const dir = o.side === 0 ? 1 : -1;
  const pal = paletteFor(o.color);
  // Neighbours bob and wave out of step with each other.
  const phase = motionPhase(x, y);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(70,100,140,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, FOOT + 0.5, o.pose === 'buried' ? 31 : 18, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(dir, 1);
  if (o.pose === 'buried') drawBuriedKid(ctx, o, pal, phase);
  else drawStandingKid(ctx, o, pal, dir, phase);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Snowballs and snow

/** A snowball of radius r at the origin, shaded from the top left; specks turn with `spin`. */
function paintBall(ctx: CanvasRenderingContext2D, r: number, spin: number): void {
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  g.addColorStop(0, BALL_FILL[0]);
  g.addColorStop(0.6, BALL_FILL[1]);
  g.addColorStop(1, BALL_FILL[2]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7f98b2';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.save();
  ctx.rotate(spin);
  ctx.fillStyle = 'rgba(126,152,180,0.75)';
  for (const [px, py, pr] of [[0.35, 0.2, 0.15], [-0.3, 0.42, 0.12], [0.12, -0.45, 0.11]] as const) {
    ctx.beginPath();
    ctx.arc(px * r, py * r, pr * r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A snowball in flight at (x, y), turned by `spin` radians. */
export function drawSnowball(ctx: CanvasRenderingContext2D, x: number, y: number, spin: number): void {
  ctx.save();
  ctx.translate(x, y);
  paintBall(ctx, PARK.BALL_R, spin);
  ctx.restore();
}

/** Uneven arm lengths for the splat star, so it never looks stamped. */
const SPLAT_ARMS = [1, 0.68, 0.95, 0.6, 1.08, 0.74, 0.9, 0.64, 1.02] as const;

/** A snowball bursting flat at (x, y): a star of snow that pops out and fades. `t` is 0..1. */
export function drawSplat(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const c = clamp01(t);
  if (c >= 1) return;
  const grow = easeOutCubic(Math.min(1, c / 0.12));
  const R = 12 * (0.5 + 0.5 * grow);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = c < 0.35 ? 1 : 1 - (c - 0.35) / 0.65;

  const n = SPLAT_ARMS.length;
  ctx.beginPath();
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + 0.3;
    const mid = a + Math.PI / n;
    const ox = Math.cos(a) * R * SPLAT_ARMS[k];
    const oy = Math.sin(a) * R * SPLAT_ARMS[k] * 0.85;
    if (k === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(Math.cos(mid) * R * 0.45, Math.sin(mid) * R * 0.45 * 0.85);
  }
  ctx.closePath();
  outlineThenFill(ctx, '#ffffff', SNOW_EDGE, 0.8);

  // Droplets thrown clear of the star.
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.7;
    const d = R * (1.15 + 0.35 * grow) + (k % 2) * 3;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d * 0.85, 1.6 + (k % 3) * 0.4, 0, Math.PI * 2);
    outlineThenFill(ctx, '#ffffff', SNOW_EDGE, 0.5);
  }
  ctx.restore();
}

const CHUNKS = 14;
const CHUNK_G = 700;

/**
 * The burst over a freshly buried kid at body centre (x, y): a puff, then a
 * ring of snow chunks flying outward and settling on the snow. `t` is 0..1.
 */
export function drawBurial(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, t: number): void {
  const c = clamp01(t);
  if (c >= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // The puff of powder and a ring of it running out over the ground.
  if (c < 0.4) {
    const e = c / 0.4;
    ctx.globalAlpha = 0.75 * (1 - e) ** 2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -6, 14 + 34 * easeOutCubic(e), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.6 * (1 - e);
    ctx.strokeStyle = '#a9bfd6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, FOOT, 14 + 46 * e, 3 + 6 * e, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.globalAlpha = c < 0.75 ? 1 : 1 - (c - 0.75) / 0.25;
  for (let i = 0; i < CHUNKS; i++) {
    // Fanned over the upper half-circle, each with its own speed and landing spot.
    const a = -Math.PI + ((i + 0.5) / CHUNKS) * Math.PI + (hash(i + 7) - 0.5) * 0.25;
    const sp = 0.7 + 0.6 * hash(i + 19);
    const vx = Math.cos(a) * 150 * sp;
    const vy = Math.sin(a) * 270 * sp - 40;
    const y0 = -8;
    const ground = FOOT + (hash(i + 31) - 0.5) * 8;
    const landT = (-vy + Math.sqrt(vy * vy + 4 * CHUNK_G * (ground - y0))) / (2 * CHUNK_G);
    const r = 2.6 + hash(i + 53) * 2;
    ctx.beginPath();
    if (c < landT) {
      const px = vx * c;
      const py = y0 + vy * c + CHUNK_G * c * c;
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.moveTo(px + r * 0.9 + r * 0.6, py - r * 0.4);
      ctx.arc(px + r * 0.9, py - r * 0.4, r * 0.6, 0, Math.PI * 2);
    } else {
      // Settled: flattened into the snow where it came down.
      ctx.ellipse(vx * landT, ground, r * 1.35, r * 0.7, 0, 0, Math.PI * 2);
    }
    outlineThenFill(ctx, '#ffffff', SNOW_EDGE, 0.8);
  }
  ctx.restore();
}

/** A big "3 / 2 / 1 / THROW!" over the park in ice blue. `t` is 0..1 through this label. */
export function drawCountdown(ctx: CanvasRenderingContext2D, label: string, t: number): void {
  const c = clamp01(t);
  // Pops in oversized, settles, then fades toward the next one.
  const pop = 1 + Math.max(0, 1 - c * 4) * 0.5;
  ctx.save();
  ctx.translate(PARK.CANVAS_W / 2, PARK.CANVAS_H / 2 - 40);
  ctx.scale(pop, pop);
  ctx.globalAlpha = Math.min(1, (1 - c) * 2.5);
  ctx.font = `bold ${label.length > 1 ? 84 : 120}px "Arial Black", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#123a5c';
  ctx.lineWidth = 12;
  ctx.strokeText(label, 0, 0);
  ctx.fillStyle = '#c4ecff';
  ctx.fillText(label, 0, 0);
  ctx.restore();
}
