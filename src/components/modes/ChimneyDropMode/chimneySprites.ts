import { CHIMNEY, type PassDir } from './chimneyEngine';
import { drawLightString } from '../../../utils/festiveDraw';

/**
 * Canvas drawing for Santa's Chimney Drop. Everything here is pure painting:
 * the caller decides where things are and what state they are in.
 *
 * Nothing here uses `shadowBlur`, which ignores the canvas transform and would
 * need the device-pixel scale passed in. Every glow is a radial gradient.
 *
 * Houses are drawn in house units: (0, 0) is the centre of the ground line,
 * the house spans ±HOUSE_W/2, the chimney mouth is at exactly -HOUSE_H and the
 * name plate hangs from 0 to PLATE_H. The caller's `scale` shrinks the back rows.
 */

/** Six roof colours, cosmetic variety only. */
export const ROOF_COLORS: string[] = [
  '#a2333b', // holly red
  '#2f6e57', // fir green
  '#3f5a92', // slate blue
  '#7d4f35', // gingerbread
  '#65448a', // plum
  '#8f6c25', // mustard
];

type RGB = [number, number, number];

const NIGHT: RGB = [34, 42, 70];
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];

function parseColor(c: string): RGB {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return [150, 150, 172];
  const hex = m[1].length === 3 ? m[1].split('').map((ch) => ch + ch).join('') : m[1];
  const n = parseInt(hex, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function css(c: RGB, alpha = 1): string {
  return `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${alpha})`;
}

function luminance(c: RGB): number {
  return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
}

/** A fixed pseudo-random value in [0, 1) for item `i`; the same every frame. */
function hash(i: number, salt: number): number {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/* ------------------------------------------------------------------ night */

/** Where the far ridge of pines meets the sky. */
const RIDGE_Y = 270;
const MOON_X = 612;
const MOON_Y = 76;

function ridgeAt(x: number): number {
  return RIDGE_Y + 12 * Math.sin(x / 110 + 0.6) + 6 * Math.sin(x / 37 + 2.1);
}

/** Sky, moon, stars, the far ridge of pines and the falling snow. */
export function drawNight(ctx: CanvasRenderingContext2D, now: number): void {
  const W = CHIMNEY.CANVAS_W;
  const H = CHIMNEY.CANVAS_H;

  const sky = ctx.createLinearGradient(0, 0, 0, RIDGE_Y + 30);
  sky.addColorStop(0, '#040817');
  sky.addColorStop(0.45, '#0a1533');
  sky.addColorStop(0.85, '#1b2d5c');
  sky.addColorStop(1, '#27417a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars, each twinkling at its own rate.
  for (let i = 0; i < 80; i++) {
    const sx = hash(i, 1) * W;
    const sy = hash(i, 2) * (RIDGE_Y - 50);
    const r = 0.45 + hash(i, 3) * 0.8;
    const tw = 0.55 + 0.45 * Math.sin(now / (380 + hash(i, 4) * 700) + hash(i, 5) * 6.283);
    ctx.fillStyle = `rgba(255,250,232,${0.85 * tw})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // A few bright ones with a cross glint.
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const sx = 40 + hash(i, 21) * (W - 80);
    const sy = 18 + hash(i, 22) * 150;
    const tw = 0.6 + 0.4 * Math.sin(now / 520 + i * 1.7);
    const arm = 3 + 2.5 * tw;
    ctx.strokeStyle = `rgba(255,252,236,${0.75 * tw})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx - arm, sy);
    ctx.lineTo(sx + arm, sy);
    ctx.moveTo(sx, sy - arm);
    ctx.lineTo(sx, sy + arm);
    ctx.stroke();
    ctx.fillStyle = '#fffdf0';
    ctx.beginPath();
    ctx.arc(sx, sy, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // The moon, with a soft halo.
  const halo = ctx.createRadialGradient(MOON_X, MOON_Y, 20, MOON_X, MOON_Y, 120);
  halo.addColorStop(0, 'rgba(232,238,255,0.32)');
  halo.addColorStop(1, 'rgba(232,238,255,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(MOON_X, MOON_Y, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5f2e2';
  ctx.beginPath();
  ctx.arc(MOON_X, MOON_Y, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(150,150,170,0.18)';
  for (const [cx, cy, cr] of [[-9, -7, 6], [8, 5, 7.5], [-4, 12, 3.5], [11, -11, 3]] as const) {
    ctx.beginPath();
    ctx.arc(MOON_X + cx, MOON_Y + cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }

  // The far ridge, a rolling dark line of hills topped with pines.
  ctx.fillStyle = '#0c1834';
  ctx.beginPath();
  ctx.moveTo(-10, H);
  for (let x = -10; x <= W + 10; x += 10) ctx.lineTo(x, ridgeAt(x));
  ctx.lineTo(W + 10, H);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 36; i++) {
    const px = (i + hash(i, 7) * 0.8) * (W / 34) - 12;
    drawPine(ctx, px, ridgeAt(px) + 4, 16 + hash(i, 8) * 28);
  }

  // Moonlit snowfield in front of the ridge.
  const fieldTop = RIDGE_Y + 34;
  const field = ctx.createLinearGradient(0, fieldTop - 12, 0, H);
  field.addColorStop(0, '#3a5288');
  field.addColorStop(1, '#5d75aa');
  ctx.fillStyle = field;
  ctx.beginPath();
  ctx.moveTo(-10, H);
  ctx.lineTo(-10, fieldTop + 6);
  ctx.quadraticCurveTo(W * 0.3, fieldTop - 12, W * 0.55, fieldTop + 2);
  ctx.quadraticCurveTo(W * 0.8, fieldTop + 14, W + 10, fieldTop - 4);
  ctx.lineTo(W + 10, H);
  ctx.closePath();
  ctx.fill();

  // Snowfall. Each flake's position is a function of `now` alone.
  const fallH = H + 20;
  for (let i = 0; i < 90; i++) {
    const speed = 16 + hash(i, 11) * 30;
    const fy = ((hash(i, 12) * fallH + (now / 1000) * speed) % fallH) - 10;
    const sway = Math.sin((now / 1000) * (0.6 + hash(i, 14)) + i) * (5 + hash(i, 15) * 12);
    const fx = hash(i, 13) * W + sway;
    const r = 0.8 + hash(i, 16) * 1.6;
    ctx.fillStyle = `rgba(255,255,255,${0.45 + hash(i, 17) * 0.45})`;
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** One far pine, three tiers, in whatever fill is current. */
function drawPine(ctx: CanvasRenderingContext2D, x: number, base: number, h: number): void {
  const tiers: [number, number, number][] = [
    // [bottom, top, half width] as fractions of h
    [0, 0.62, 0.36],
    [0.3, 0.86, 0.27],
    [0.56, 1, 0.18],
  ];
  ctx.beginPath();
  for (const [b, t, hw] of tiers) {
    ctx.moveTo(x - h * hw, base - h * b);
    ctx.lineTo(x, base - h * t);
    ctx.lineTo(x + h * hw, base - h * b);
    ctx.closePath();
  }
  ctx.fill();
}

/* ---------------------------------------------------------------- terrace */

/** The snowy ledge one row of houses stands on. */
export function drawTerrace(ctx: CanvasRenderingContext2D, y: number, scale: number): void {
  const W = CHIMNEY.CANVAS_W;
  const H = CHIMNEY.CANVAS_H;

  // The face of the slope below, in blue shadow.
  const face = ctx.createLinearGradient(0, y, 0, H);
  face.addColorStop(0, '#8aa2d2');
  face.addColorStop(0.3, '#5a70a6');
  face.addColorStop(1, '#3a4c80');
  ctx.fillStyle = face;
  ctx.fillRect(0, y + 8 * scale, W, H - y);

  // The shadow the drift casts on it.
  const shadow = ctx.createLinearGradient(0, y + 10 * scale, 0, y + 30 * scale);
  shadow.addColorStop(0, 'rgba(24,38,86,0.6)');
  shadow.addColorStop(1, 'rgba(24,38,86,0)');
  ctx.fillStyle = shadow;
  ctx.fillRect(0, y + 10 * scale, W, 20 * scale);

  // The drift itself: a lumpy white top and a scalloped lip.
  const drift = ctx.createLinearGradient(0, y - 6 * scale, 0, y + 18 * scale);
  drift.addColorStop(0, '#ffffff');
  drift.addColorStop(0.65, '#eef3fb');
  drift.addColorStop(1, '#c9d6ee');
  ctx.fillStyle = drift;
  ctx.beginPath();
  ctx.moveTo(-10, y);
  for (let x = -10; x <= W + 10; x += 8) {
    ctx.lineTo(x, y - (4 + 1.6 * Math.sin(x / 23 + y)) * scale);
  }
  for (let x = W + 10; x >= -10; x -= 8) {
    ctx.lineTo(x, y + (14 + 3 * Math.sin(x / 31 + y * 0.7)) * scale);
  }
  ctx.closePath();
  ctx.fill();
}

/* ------------------------------------------------------------------ house */

export interface HouseOptions {
  color: string;
  roof: string;
  initials: string;
  avatar: HTMLImageElement | null;
  name: string;
  hopeful: number;
  delivered: boolean;
  sinceDelivery: number;
  /**
   * Christmas mode: the clock (ms) for strings of lights along the roof's two
   * slopes. Omit for none. The delivery's own lights take over on that house.
   */
  roofLights?: number;
}

const HALF_W = CHIMNEY.HOUSE_W / 2;
const WALL_HALF = HALF_W - 4;
const WALL_TOP = -42;
const EAVE_Y = -39;
const RIDGE_TOP = -70;
const WINDOW_X = 6;
const WINDOW_Y = -21;
const WINDOW_R = 14;

/** One house, drawn from the centre of its ground line at (x, y). */
export function drawHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  o: HouseOptions
): void {
  const since = o.delivered ? Math.max(0, o.sinceDelivery) : 0;
  const lit = o.delivered ? Math.min(1, since / 350) : 0;
  const warm = Math.max(0, Math.min(1, Math.max(o.hopeful, lit)));

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (o.delivered) drawHouseGlow(ctx, lit, since);
  drawChimneyStack(ctx);
  drawWall(ctx, parseColor(o.color), warm);
  drawRoof(ctx, parseColor(o.roof));
  if (o.delivered) drawFairyLights(ctx, since);
  else if (o.roofLights !== undefined) {
    // Offset by position so neighbouring houses twinkle out of step.
    const clock = o.roofLights + x * 7 + y * 13;
    drawLightString(ctx, -HALF_W + 3, EAVE_Y + 2, -1, RIDGE_TOP + 3, 4, clock);
    drawLightString(ctx, 1, RIDGE_TOP + 3, HALF_W - 3, EAVE_Y + 2, 4, clock + 500);
  }
  drawDoor(ctx);
  drawWindow(ctx, o, warm);
  drawPlate(ctx, o.name, o.delivered);

  ctx.restore();
}

function drawHouseGlow(ctx: CanvasRenderingContext2D, lit: number, since: number): void {
  const pulse = 0.85 + 0.15 * Math.sin(since / 260);
  const g = ctx.createRadialGradient(0, -42, 10, 0, -42, 82);
  g.addColorStop(0, `rgba(255,208,92,${0.6 * lit * pulse})`);
  g.addColorStop(0.55, `rgba(255,190,70,${0.25 * lit * pulse})`);
  g.addColorStop(1, 'rgba(255,190,70,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -42, 82, 0, Math.PI * 2);
  ctx.fill();
}

function drawChimneyStack(ctx: CanvasRenderingContext2D): void {
  const cx = CHIMNEY.CHIMNEY_DX;
  const top = -CHIMNEY.HOUSE_H;
  // The stack runs down behind the roof, which is painted over its foot.
  ctx.fillStyle = '#8d3b2e';
  ctx.fillRect(cx - 5.5, top + 4, 11, 36);
  ctx.strokeStyle = 'rgba(40,14,10,0.4)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let row = 0; row < 8; row++) {
    const by = top + 8 + row * 4;
    ctx.moveTo(cx - 5.5, by);
    ctx.lineTo(cx + 5.5, by);
    const bx = cx + (row % 2 ? -1.5 : 2);
    ctx.moveTo(bx, by - 4);
    ctx.lineTo(bx, by);
  }
  ctx.stroke();
  // The cap, with the dark mouth exactly at HOUSE_H.
  ctx.fillStyle = '#6c2a20';
  ctx.fillRect(cx - 7, top, 14, 4.5);
  ctx.fillStyle = '#1a0d0a';
  ctx.fillRect(cx - 5, top, 10, 1.6);
}

function drawWall(ctx: CanvasRenderingContext2D, base: RGB, warm: number): void {
  const wall = mix(base, NIGHT, 0.58);
  const g = ctx.createLinearGradient(0, WALL_TOP, 0, 0);
  g.addColorStop(0, css(mix(wall, WHITE, 0.08)));
  g.addColorStop(1, css(mix(wall, BLACK, 0.25)));
  ctx.fillStyle = g;
  ctx.fillRect(-WALL_HALF, WALL_TOP, WALL_HALF * 2, -WALL_TOP);

  // Clapboard lines and corner boards.
  ctx.strokeStyle = 'rgba(0,0,0,0.13)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let ly = WALL_TOP + 7; ly < 0; ly += 6) {
    ctx.moveTo(-WALL_HALF, ly);
    ctx.lineTo(WALL_HALF, ly);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.fillRect(-WALL_HALF, WALL_TOP, 2, -WALL_TOP);
  ctx.fillRect(WALL_HALF - 2, WALL_TOP, 2, -WALL_TOP);

  // Lamplight from the window, spilling across the wall only.
  ctx.save();
  ctx.beginPath();
  ctx.rect(-WALL_HALF, WALL_TOP, WALL_HALF * 2, -WALL_TOP);
  ctx.clip();
  const halo = ctx.createRadialGradient(WINDOW_X, WINDOW_Y, WINDOW_R * 0.8, WINDOW_X, WINDOW_Y, WINDOW_R * 2.4);
  halo.addColorStop(0, `rgba(255,198,112,${0.16 + 0.56 * warm})`);
  halo.addColorStop(1, 'rgba(255,198,112,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-WALL_HALF, WALL_TOP, WALL_HALF * 2, -WALL_TOP);
  ctx.restore();

  // Shadow under the eave.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(-WALL_HALF, WALL_TOP, WALL_HALF * 2, 4);

  // Snow banked against the foot of the wall.
  ctx.fillStyle = '#f4f7fd';
  ctx.beginPath();
  ctx.ellipse(0, 0, WALL_HALF + 2, 3.2, 0, Math.PI, Math.PI * 2);
  ctx.fill();
}

function roofPath(ctx: CanvasRenderingContext2D, lift = 0): void {
  ctx.beginPath();
  ctx.moveTo(-HALF_W, EAVE_Y - lift);
  ctx.lineTo(0, RIDGE_TOP - lift);
  ctx.lineTo(HALF_W, EAVE_Y - lift);
}

function drawRoof(ctx: CanvasRenderingContext2D, roof: RGB): void {
  roofPath(ctx);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, RIDGE_TOP, 0, EAVE_Y);
  g.addColorStop(0, css(mix(roof, WHITE, 0.08)));
  g.addColorStop(1, css(mix(roof, BLACK, 0.22)));
  ctx.fillStyle = g;
  ctx.fill();

  // Shingle courses, kept inside the gable.
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let ly = EAVE_Y - 7; ly > RIDGE_TOP + 4; ly -= 7) {
    ctx.moveTo(-HALF_W, ly);
    ctx.lineTo(HALF_W, ly);
  }
  ctx.stroke();
  ctx.restore();

  // A thick cap of snow along both slopes, with a blue underside.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  roofPath(ctx, -1.2);
  ctx.strokeStyle = '#b4c5e4';
  ctx.lineWidth = 5;
  ctx.stroke();
  roofPath(ctx, 0.6);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4.2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * (HALF_W - 2.5), EAVE_Y + 0.6, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

const BULB_COLORS = ['#ff4d5e', '#ffd35a', '#4fe08a', '#5ab4ff', '#ff8ad8'];

function drawFairyLights(ctx: CanvasRenderingContext2D, since: number): void {
  const perSide = 6;
  const pts: { x: number; y: number }[] = [];
  for (let k = 0; k <= perSide * 2; k++) {
    const u = k / (perSide * 2); // 0 at the left eave, 1 at the right
    const px = -HALF_W + 2 + u * (HALF_W * 2 - 4);
    const slope = (EAVE_Y - RIDGE_TOP) / HALF_W;
    pts.push({ x: px, y: RIDGE_TOP + Math.abs(px) * slope + 3 });
  }
  // The wire, then the bulbs, which come on one after another.
  ctx.strokeStyle = 'rgba(20,30,20,0.7)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  pts.forEach((p, i) => {
    if (since < i * 35) return;
    const col = parseColor(BULB_COLORS[i % BULB_COLORS.length]);
    const tw = 0.65 + 0.35 * Math.sin(since / 150 + i * 1.3);
    const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, 4.5);
    g.addColorStop(0, css(col, 0.75 * tw));
    g.addColorStop(1, css(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(mix(col, WHITE, 0.35 * tw));
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawDoor(ctx: CanvasRenderingContext2D): void {
  const l = -WALL_HALF + 3;
  const w = 10;
  const top = -21;
  ctx.fillStyle = '#4e3020';
  ctx.beginPath();
  ctx.roundRect(l, top, w, -top, [5, 5, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // A wreath with a red bow.
  const cx = l + w / 2;
  ctx.strokeStyle = '#2f8a46';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(cx, top + 7, 2.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e0283a';
  ctx.beginPath();
  ctx.arc(cx, top + 9.6, 1.1, 0, Math.PI * 2);
  ctx.fill();
  // Knob
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(l + w - 2.2, top + 13, 0.9, 0, Math.PI * 2);
  ctx.fill();
}

function drawWindow(ctx: CanvasRenderingContext2D, o: HouseOptions, warm: number): void {
  const cx = WINDOW_X;
  const cy = WINDOW_Y;
  const r = WINDOW_R;
  const photo = o.avatar && o.avatar.complete && o.avatar.naturalWidth > 0 ? o.avatar : null;

  // Frame: cream, warming to gold as the sleigh nears.
  ctx.fillStyle = css(mix([243, 230, 196], [255, 205, 96], warm));
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2.4, 0, Math.PI * 2);
  ctx.fill();

  if (photo) {
    // A black disc first: participant pictures can be cut-outs.
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const fit = Math.max((r * 2) / photo.naturalWidth, (r * 2) / photo.naturalHeight);
    const w = photo.naturalWidth * fit;
    const h = photo.naturalHeight * fit;
    ctx.drawImage(photo, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
  } else {
    const disc = parseColor(o.color);
    ctx.fillStyle = css(disc);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    const label = o.initials.slice(0, 3);
    const dark = luminance(disc) > 0.6;
    ctx.font = `bold ${label.length >= 3 ? 9.5 : 12}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!dark) {
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.strokeText(label, cx, cy + 0.5);
    }
    ctx.fillStyle = dark ? '#1d2233' : '#ffffff';
    ctx.fillText(label, cx, cy + 0.5);
  }

  // The glass: brightened by lamplight as the sleigh nears, with a sheen.
  ctx.save();
  if (warm > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,170,80,${0.22 * warm})`;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 2.5, Math.PI * 1.05, Math.PI * 1.4);
  ctx.stroke();
  ctx.restore();

  // A snowy sill.
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(cx - 10, cy + r + 1.5, 20, 2);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r + 1.6, 10, 1.4, 0, Math.PI, Math.PI * 2);
  ctx.fill();
}

const PLATE_FONT = 'bold 9px system-ui, -apple-system, "Segoe UI", sans-serif';
/** Truncated plate text by name; the font and plate width never change. */
const plateText = new Map<string, string>();

function fitName(ctx: CanvasRenderingContext2D, name: string, maxW: number): string {
  const hit = plateText.get(name);
  if (hit !== undefined) return hit;
  let out = name;
  if (ctx.measureText(name).width > maxW) {
    let n = name.length - 1;
    while (n > 1 && ctx.measureText(name.slice(0, n).trimEnd() + '…').width > maxW) n--;
    out = name.slice(0, n).trimEnd() + '…';
  }
  plateText.set(name, out);
  return out;
}

function drawPlate(ctx: CanvasRenderingContext2D, name: string, delivered: boolean): void {
  ctx.fillStyle = delivered ? '#efbd4c' : '#2b1d16';
  ctx.strokeStyle = delivered ? '#fff0b8' : '#7a5538';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(-HALF_W + 0.5, 0.5, CHIMNEY.HOUSE_W - 1, CHIMNEY.PLATE_H - 1, 3);
  ctx.fill();
  ctx.stroke();
  ctx.font = PLATE_FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = delivered ? '#2b1d16' : '#fff3d6';
  ctx.fillText(fitName(ctx, name, CHIMNEY.HOUSE_W - 6), 0, CHIMNEY.PLATE_H / 2 + 0.5);
}

/* ----------------------------------------------------------------- sleigh */

export interface SleighOptions {
  dir: PassDir;
  dangle: number;
  holding: boolean;
  now: number;
  /** Sideways swing of a dangling present, in px toward the team's heading. Default 0. */
  sway?: number;
}

/** Half the present's box, in present units. */
const PRESENT_HALF = 9;
/** Centres of the wheel deer and the lead deer, ahead of the ribbon point. */
const DEER_X = [58, 90] as const;
const DEER_Y = -26;

/**
 * Sleigh and reindeer; (x, y) is the point the ribbon hangs from, under the
 * sleigh's floor. A dangling present is centred `dangle` px below it, so the
 * end of the ribbon is (x, y + dangle), moved `sway * dir` px sideways when it
 * swings. The team faces `dir`.
 */
export function drawSleigh(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  o: SleighOptions
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(o.dir, 1);

  // A lowered present comes out from under the floor, so it goes in first.
  if (o.holding && o.dangle > 0) {
    // The ribbon pivots under the floor, so the present tilts with its swing.
    const sway = o.sway ?? 0;
    const tilt = Math.atan2(sway, o.dangle + 6);
    ctx.strokeStyle = '#ffd35a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(sway * ((o.dangle - PRESENT_HALF - 3 + 6) / (o.dangle + 6)), o.dangle - PRESENT_HALF - 3);
    ctx.stroke();
    drawPresent(ctx, sway, o.dangle, 1, -tilt);
  }

  // Traces from the sleigh to each harness, under the deer.
  ctx.strokeStyle = '#5b2a14';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(33, -17);
  ctx.lineTo(DEER_X[0] + 4, DEER_Y);
  ctx.lineTo(DEER_X[1] + 4, DEER_Y);
  ctx.stroke();

  drawReindeer(ctx, DEER_X[0], DEER_Y, o.now, 0, false);
  drawReindeer(ctx, DEER_X[1], DEER_Y, o.now, 1.9, true);

  // Santa and his load sit behind the sleigh's side panel.
  drawSack(ctx);
  if (o.holding && o.dangle <= 0) drawPresent(ctx, -9, -27, 0.85, -0.12);
  drawSanta(ctx);
  drawSleighBody(ctx);

  // Reins from Santa's mitten to the lead deer, over everything.
  ctx.strokeStyle = '#6b3418';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(25, -31);
  ctx.quadraticCurveTo(66, -22, DEER_X[1] + 17, DEER_Y - 12);
  ctx.stroke();

  ctx.restore();
}

function drawSleighBody(ctx: CanvasRenderingContext2D): void {
  // Runners and struts
  ctx.strokeStyle = '#f2c14e';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-31, -1.5);
  ctx.lineTo(30, -1.5);
  ctx.quadraticCurveTo(42, -1.5, 41, -10);
  ctx.quadraticCurveTo(40, -16, 34, -13);
  ctx.moveTo(-20, -1.5);
  ctx.lineTo(-20, -8);
  ctx.moveTo(18, -1.5);
  ctx.lineTo(18, -8);
  ctx.stroke();

  // The red body: high at the back, a scroll at the front.
  const g = ctx.createLinearGradient(0, -40, 0, -7);
  g.addColorStop(0, '#e0303f');
  g.addColorStop(1, '#9c1626');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-33, -7);
  ctx.lineTo(24, -7);
  ctx.quadraticCurveTo(35, -7, 35, -17);
  ctx.quadraticCurveTo(35, -26, 28, -26);
  ctx.lineTo(6, -22);
  ctx.quadraticCurveTo(-14, -20, -22, -31);
  ctx.quadraticCurveTo(-27, -41, -35, -41);
  ctx.quadraticCurveTo(-40, -41, -38, -34);
  ctx.closePath();
  ctx.fill();

  // Gold trim along the rim and a curl on the side panel.
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(28, -26);
  ctx.lineTo(6, -22);
  ctx.quadraticCurveTo(-14, -20, -22, -31);
  ctx.quadraticCurveTo(-27, -41, -35, -41);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-26, -12);
  ctx.quadraticCurveTo(-6, -16, 16, -12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(28, -17, 3, Math.PI * 0.5, Math.PI * 2.1);
  ctx.stroke();
}

function drawSack(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#8a6239';
  ctx.beginPath();
  ctx.ellipse(-23, -32, 9, 10, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e4b2a';
  ctx.beginPath();
  ctx.ellipse(-25, -42, 4, 2.2, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawSanta(ctx: CanvasRenderingContext2D): void {
  // Coat
  ctx.fillStyle = '#d42a3a';
  ctx.beginPath();
  ctx.ellipse(9, -30, 9, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7f4ee';
  ctx.fillRect(13, -40, 3, 16);
  // Arm out to the reins
  ctx.strokeStyle = '#c42433';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -35);
  ctx.lineTo(24, -31);
  ctx.stroke();
  ctx.fillStyle = '#23301f';
  ctx.beginPath();
  ctx.arc(25.5, -31, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Face and beard
  ctx.fillStyle = '#f6c9a6';
  ctx.beginPath();
  ctx.arc(10, -46, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(4, -46);
  ctx.quadraticCurveTo(5, -34, 12, -35);
  ctx.quadraticCurveTo(18, -37, 17, -45);
  ctx.quadraticCurveTo(13, -42, 9, -44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#20202a';
  ctx.beginPath();
  ctx.arc(13, -48, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ee8f86';
  ctx.beginPath();
  ctx.arc(16.3, -46, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Hat, drooping backward, with its pom
  ctx.fillStyle = '#d42a3a';
  ctx.beginPath();
  ctx.moveTo(16.5, -50);
  ctx.quadraticCurveTo(12, -62, 2, -60);
  ctx.quadraticCurveTo(-2, -59, -2.5, -56);
  ctx.lineTo(1, -56.5);
  ctx.quadraticCurveTo(4, -55, 3.5, -50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(2.5, -52, 15, 3.6, 1.8);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-3.2, -56.5, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawReindeer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  now: number,
  phase: number,
  lead: boolean
): void {
  const gallop = Math.sin(now / 85 + phase);
  const cy = baseY + gallop * 1.2;
  const fur = '#8a5a32';
  const dark = '#5a3a1e';

  // Legs: front pair reaching forward, back pair kicking back, far ones darker.
  ctx.lineCap = 'round';
  const leg = (hx: number, ang: number, colour: string) => {
    const kx = hx + Math.sin(ang) * 6;
    const ky = cy + 3 + Math.cos(ang) * 6;
    const fx = kx + Math.sin(ang * 1.4) * 6;
    const fy = ky + Math.cos(ang * 1.4) * 5;
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(hx, cy + 2);
    ctx.lineTo(kx, ky);
    ctx.lineTo(fx, fy);
    ctx.stroke();
  };
  leg(cx + 8, 0.9 + 0.35 * gallop, dark);
  leg(cx - 8, -0.9 - 0.35 * gallop, dark);
  leg(cx + 6, 0.7 - 0.35 * gallop, fur);
  leg(cx - 10, -0.7 + 0.35 * gallop, fur);

  // Body, belly, tail
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 13, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c99d6c';
  ctx.beginPath();
  ctx.ellipse(cx + 1, cy + 3, 9, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3ead8';
  ctx.beginPath();
  ctx.arc(cx - 13, cy - 3, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head
  ctx.strokeStyle = fur;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(cx + 8, cy - 2);
  ctx.lineTo(cx + 15, cy - 11);
  ctx.stroke();
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(cx + 18, cy - 13, 5.5, 3.8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(cx + 13.5, cy - 16, 2.4, 1.2, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16110c';
  ctx.beginPath();
  ctx.arc(cx + 18.5, cy - 14.5, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Antlers, the far one a shade darker
  ctx.lineWidth = 1.4;
  for (const [off, colour] of [[-2, '#c9b58e'], [0, '#ecdcb6']] as const) {
    const ax = cx + 15.5 + off;
    const ay = cy - 16;
    ctx.strokeStyle = colour;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - 3, ay - 9);
    ctx.lineTo(ax - 6.5, ay - 12);
    ctx.moveTo(ax - 1.6, ay - 5);
    ctx.lineTo(ax + 2, ay - 8.5);
    ctx.moveTo(ax - 3, ay - 9);
    ctx.lineTo(ax - 1, ay - 13);
    ctx.stroke();
  }

  // Harness with bells
  ctx.strokeStyle = '#a3192b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx + 3, cy - 6.3);
  ctx.lineTo(cx + 5, cy + 6.3);
  ctx.moveTo(cx + 9, cy - 5);
  ctx.lineTo(cx + 12, cy - 9);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  for (const by of [-3, 1, 5]) {
    ctx.beginPath();
    ctx.arc(cx + 4 + (by + 3) / 6, cy + by, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nose: the lead deer's glows red.
  const nx = cx + 23.5;
  const ny = cy - 11.5;
  if (lead) {
    const glow = ctx.createRadialGradient(nx, ny, 1, nx, ny, 10);
    glow.addColorStop(0, 'rgba(255,70,70,0.65)');
    glow.addColorStop(1, 'rgba(255,70,70,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(nx, ny, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff3b3b';
    ctx.beginPath();
    ctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#1e140c';
    ctx.beginPath();
    ctx.arc(nx - 0.5, ny, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ---------------------------------------------------------------- effects */

/** A wrapped present, centred on (x, y), turned by `spin` radians. */
export function drawPresent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  spin: number
): void {
  const s = PRESENT_HALF;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(spin);

  ctx.fillStyle = '#d3263a';
  ctx.beginPath();
  ctx.roundRect(-s, -s, s * 2, s * 2, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(s * 0.3, -s, s * 0.7, s * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(-s, -s, s * 2, 2.5);

  // Ribbon cross
  ctx.fillStyle = '#ffd35a';
  ctx.fillRect(-1.7, -s, 3.4, s * 2);
  ctx.fillRect(-s, -1.7, s * 2, 3.4);

  // Bow
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 3.6, -s - 2.2, 3.6, 2.3, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8a920';
  ctx.beginPath();
  ctx.arc(0, -s - 1.2, 1.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Smoke curling up from a chimney mouth at (x, y). `t` is time since the
 * delivery in units of the puff lifetime; puffs keep coming for any t >= 0.
 */
export function drawSmoke(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  if (t < 0) return;
  const lanes = 4;
  for (let k = 0; k < lanes; k++) {
    const born = k / lanes;
    if (t < born) continue;
    const p = (t - born) % 1;
    const alpha = 0.55 * (1 - p) * Math.min(1, p * 6);
    if (alpha <= 0.01) continue;
    const px = x + Math.sin(p * 3 + k * 1.7) * 4 + p * 9;
    const py = y - 3 - p * 46;
    const r = 3.5 + p * 9;
    const g = ctx.createRadialGradient(px, py, r * 0.2, px, py, r);
    g.addColorStop(0, `rgba(232,236,246,${alpha})`);
    g.addColorStop(1, 'rgba(232,236,246,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A burst of gold and white stars. `t` runs 0..1; nothing is drawn past 1. */
export function drawSparkles(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  if (t < 0 || t > 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - t;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const d = 8 + t * (36 + (i % 3) * 6);
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d - t * 10;
    const size = 3.6 * (1 - t) + 1.2;
    ctx.fillStyle = i % 2 ? '#ffd35a' : '#fff7d0';
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * 3 + i);
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(0, 0, size, 0);
    ctx.quadraticCurveTo(0, 0, 0, size);
    ctx.quadraticCurveTo(0, 0, -size, 0);
    ctx.quadraticCurveTo(0, 0, 0, -size);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
