import { UNWRAP, type TagSpot } from './unwrapEngine';
import { drawBauble, festiveColor } from '../../../utils/festiveDraw';

/**
 * Canvas drawing for Present Unwrap. Everything here is pure painting: the
 * caller decides where things are and what state they are in.
 *
 * Nothing here uses `shadowBlur`, which ignores the canvas transform and would
 * need the device-pixel scale passed in. Every glow is a radial gradient.
 */

export interface Paper {
  base: string;
  accent: string;
  pattern: 'stripes' | 'dots' | 'stars' | 'plaid';
}

/** Outermost first. Layer k of a round wears PAPERS[k % PAPERS.length]. */
export const PAPERS: readonly Paper[] = [
  { base: '#c62834', accent: '#fbf3e4', pattern: 'stripes' },
  { base: '#1e7a3e', accent: '#f6d36b', pattern: 'dots' },
  { base: '#1f3f94', accent: '#eef2fb', pattern: 'stars' },
  { base: '#d8a83c', accent: '#a51f2d', pattern: 'plaid' },
];

/** Ribbon and bow colour for each paper, picked to stand off its pattern. */
const RIBBON: Record<Paper['pattern'], string> = {
  stripes: '#f2c14e',
  dots: '#d12b3a',
  stars: '#e3e8f2',
  plaid: '#1e6b38',
};

/** Where the wall meets the plank floor. */
const FLOOR_Y = 412;
/** Height of the present's lid band. */
const LID_H = 26;
/** Length of string between the cord and the top of a tag. */
const STRING = 6;
/** Depth of a tag's punched hole below its top edge, in tag units. */
const HOLE_Y = 5.5;

const PALETTE = ['#e63946', '#f4c430', '#2a9d8f', '#ffffff', '#4cc9f0', '#90be6d', '#ff8fab'];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/** A fixed pseudo-random number in [0, 1) for item `i`, channel `k`. */
function hash(i: number, k: number): number {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function darken(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * (1 - amount));
  const g = Math.round(((n >> 8) & 255) * (1 - amount));
  const b = Math.round((n & 255) * (1 - amount));
  return `rgb(${r},${g},${b})`;
}

function lighten(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  return `rgb(${mix((n >> 16) & 255)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

function withAlpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function starPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, outer: number, inner: number): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function radialGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rgb: string,
  alpha: number
): void {
  if (alpha <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------------------
// The room
// ---------------------------------------------------------------------------

function drawWallpaper(ctx: CanvasRenderingContext2D): void {
  const W = UNWRAP.CANVAS_W;
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#0b2e1d');
  wall.addColorStop(1, '#134a2f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, FLOOR_Y);

  // Broad pale stripes with a thin gold pinline down each edge
  for (let x = 0; x < W; x += 48) {
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.fillRect(x, 0, 22, FLOOR_Y);
    ctx.fillStyle = 'rgba(214,178,94,0.16)';
    ctx.fillRect(x, 0, 1, FLOOR_Y);
    ctx.fillRect(x + 21, 0, 1, FLOOR_Y);
  }
  // A small gold diamond in each dark stripe
  ctx.fillStyle = 'rgba(214,178,94,0.13)';
  for (let x = 35; x < W; x += 48) {
    for (let y = 18, r = 0; y < FLOOR_Y; y += 34, r++) {
      const cy = y + (r % 2) * 17;
      ctx.beginPath();
      ctx.moveTo(x, cy - 4);
      ctx.lineTo(x + 3.5, cy);
      ctx.lineTo(x, cy + 4);
      ctx.lineTo(x - 3.5, cy);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Wainscot below a chair rail
  const RAIL_Y = 322;
  ctx.fillStyle = '#0a2418';
  ctx.fillRect(0, RAIL_Y, W, FLOOR_Y - RAIL_Y);
  ctx.strokeStyle = 'rgba(214,178,94,0.14)';
  ctx.lineWidth = 1.5;
  for (let x = 12; x < W; x += 72) {
    ctx.strokeRect(x, RAIL_Y + 16, 56, FLOOR_Y - RAIL_Y - 34);
  }
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(0, RAIL_Y - 4, W, 8);
  ctx.fillStyle = 'rgba(255,220,160,0.18)';
  ctx.fillRect(0, RAIL_Y - 4, W, 2);
  // Skirting board
  ctx.fillStyle = '#3a2414';
  ctx.fillRect(0, FLOOR_Y - 10, W, 10);
}

function drawFloor(ctx: CanvasRenderingContext2D): void {
  const W = UNWRAP.CANVAS_W;
  const H = UNWRAP.CANVAS_H;
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
  floor.addColorStop(0, '#5b3a22');
  floor.addColorStop(1, '#8e5e36');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);

  // Seams widen toward the viewer, which is most of the depth cue.
  ctx.strokeStyle = 'rgba(30,14,6,0.35)';
  ctx.lineWidth = 1.5;
  let top = FLOOR_Y;
  for (let gap = 10, row = 0; top < H; gap += 4, row++) {
    const bottom = top + gap;
    ctx.beginPath();
    ctx.moveTo(0, bottom);
    ctx.lineTo(W, bottom);
    // Staggered butt joints between planks
    for (let x = (row * 97) % 170; x < W; x += 170) {
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
    }
    ctx.stroke();
    top = bottom;
  }
}

function drawWindow(ctx: CanvasRenderingContext2D, now: number): void {
  const X = 548;
  const Y = 44;
  const WW = 112;
  const WH = 112;
  const FRAME = 7;

  // Curtain rod and swags either side
  ctx.fillStyle = '#7a5520';
  ctx.fillRect(X - 26, Y - 14, WW + 52, 5);
  for (const side of [-1, 1]) {
    const edge = side < 0 ? X - 2 : X + WW + 2;
    const out = edge + side * 22;
    ctx.fillStyle = '#8e1a26';
    ctx.beginPath();
    ctx.moveTo(edge, Y - 10);
    ctx.lineTo(out, Y - 10);
    ctx.lineTo(out + side * 2, Y + WH + 26);
    ctx.quadraticCurveTo(edge + side * 4, Y + WH + 14, edge + side * 2, Y + 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,0,6,0.45)';
    ctx.lineWidth = 1.5;
    for (let k = 1; k <= 2; k++) {
      const fx = edge + side * k * 7;
      ctx.beginPath();
      ctx.moveTo(fx, Y - 8);
      ctx.lineTo(fx + side * 2, Y + WH + 18);
      ctx.stroke();
    }
  }

  // Night outside
  const sky = ctx.createLinearGradient(0, Y, 0, Y + WH);
  sky.addColorStop(0, '#0c1a3a');
  sky.addColorStop(1, '#2b4377');
  ctx.fillStyle = sky;
  ctx.fillRect(X, Y, WW, WH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(X, Y, WW, WH);
  ctx.clip();
  // Falling snow: fixed flakes on fixed speeds, wrapping top to bottom
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 28; i++) {
    const speed = 14 + hash(i, 3) * 22;
    const y = Y + ((hash(i, 2) * WH + (now / 1000) * speed) % WH);
    const x = X + hash(i, 1) * WW + Math.sin(now / 900 + i * 1.3) * 4;
    ctx.beginPath();
    ctx.arc(x, y, 0.9 + hash(i, 4) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Snow banked against the bottom of the panes
  ctx.fillStyle = '#eef3fb';
  ctx.beginPath();
  ctx.moveTo(X, Y + WH);
  ctx.lineTo(X, Y + WH - 8);
  ctx.quadraticCurveTo(X + WW * 0.25, Y + WH - 15, X + WW * 0.5, Y + WH - 9);
  ctx.quadraticCurveTo(X + WW * 0.78, Y + WH - 3, X + WW, Y + WH - 11);
  ctx.lineTo(X + WW, Y + WH);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Frame, mullions and sill
  ctx.strokeStyle = '#efe6d2';
  ctx.lineWidth = FRAME;
  ctx.strokeRect(X - FRAME / 2, Y - FRAME / 2, WW + FRAME, WH + FRAME);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(X + WW / 2, Y);
  ctx.lineTo(X + WW / 2, Y + WH);
  ctx.moveTo(X, Y + WH / 2);
  ctx.lineTo(X + WW, Y + WH / 2);
  ctx.stroke();
  ctx.fillStyle = '#d9ccb0';
  ctx.fillRect(X - 12, Y + WH + FRAME / 2, WW + 24, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(X - 10, Y + WH + FRAME / 2 + 7, WW + 20, 3);
}

function drawFireplace(ctx: CanvasRenderingContext2D, now: number): void {
  const L = 556;
  const R = UNWRAP.CANVAS_W;
  const TOP = 302;
  const OL = 598;
  const OR = 678;
  const OT = 344;
  const flicker = 0.78 + 0.14 * Math.sin(now / 97) + 0.08 * Math.sin(now / 41 + 1.7);

  // Warm light thrown across the wall, floor and rug
  radialGlow(ctx, (OL + OR) / 2, FLOOR_Y - 10, 230, '255,150,60', 0.2 * flicker);

  // Brick face
  ctx.save();
  ctx.beginPath();
  ctx.rect(L, TOP, R - L, FLOOR_Y - TOP);
  ctx.clip();
  ctx.fillStyle = '#8a3a28';
  ctx.fillRect(L, TOP, R - L, FLOOR_Y - TOP);
  const BH = 11;
  const BW = 24;
  ctx.strokeStyle = 'rgba(48,18,10,0.55)';
  ctx.lineWidth = 1.5;
  for (let y = TOP, row = 0; y < FLOOR_Y; y += BH, row++) {
    ctx.beginPath();
    ctx.moveTo(L, y);
    ctx.lineTo(R, y);
    for (let x = L + (row % 2) * (BW / 2); x < R; x += BW) {
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + BH);
    }
    ctx.stroke();
    // A few bricks a shade off, so the wall is not a grid
    for (let x = L + (row % 2) * (BW / 2), c = 0; x < R; x += BW, c++) {
      const v = hash(row * 13 + c, 7);
      if (v > 0.72) {
        ctx.fillStyle = v > 0.86 ? 'rgba(0,0,0,0.14)' : 'rgba(255,200,170,0.08)';
        ctx.fillRect(x + 1, y + 1, BW - 2, BH - 2);
      }
    }
  }
  ctx.restore();

  // Firebox with an arched top
  ctx.fillStyle = '#4a1c12';
  ctx.beginPath();
  ctx.moveTo(OL - 6, FLOOR_Y);
  ctx.lineTo(OL - 6, OT + 6);
  ctx.quadraticCurveTo((OL + OR) / 2, OT - 14, OR + 6, OT + 6);
  ctx.lineTo(OR + 6, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#140806';
  ctx.beginPath();
  ctx.moveTo(OL, FLOOR_Y);
  ctx.lineTo(OL, OT + 10);
  ctx.quadraticCurveTo((OL + OR) / 2, OT - 6, OR, OT + 10);
  ctx.lineTo(OR, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  radialGlow(ctx, (OL + OR) / 2, FLOOR_Y - 8, 60, '255,120,40', 0.55 * flicker);
  // Flames, each with its own beat so the fire never pulses as one
  const base = FLOOR_Y - 12;
  for (let i = 0; i < 5; i++) {
    const fx = OL + 14 + i * 13;
    const h = 24 + 10 * Math.sin(now / 120 + i * 1.7) + 5 * Math.sin(now / 53 + i * 2.3) - Math.abs(i - 2) * 4;
    const sway = Math.sin(now / 160 + i) * 3;
    for (const [colour, w, k] of [['#ff6a1a', 9, 1], ['#ffc847', 5, 0.62]] as const) {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(fx - w, base);
      ctx.quadraticCurveTo(fx - w * 0.8, base - h * k * 0.55, fx + sway, base - h * k);
      ctx.quadraticCurveTo(fx + w * 0.8, base - h * k * 0.55, fx + w, base);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Logs in front of the flames
  ctx.fillStyle = '#4b2a16';
  ctx.beginPath();
  ctx.roundRect(OL + 6, base - 2, OR - OL - 12, 9, 4);
  ctx.fill();
  ctx.fillStyle = '#5e361d';
  ctx.beginPath();
  ctx.roundRect(OL + 14, base + 4, OR - OL - 28, 8, 4);
  ctx.fill();
  ctx.fillStyle = `rgba(255,140,50,${0.7 * flicker})`;
  ctx.fillRect(OL + 18, base + 5, 6, 2);
  ctx.fillRect(OR - 30, base - 1, 8, 2);
  ctx.restore();

  // Mantel shelf
  ctx.fillStyle = '#4a2a14';
  ctx.fillRect(L - 10, TOP - 12, R - L + 10, 12);
  ctx.fillStyle = 'rgba(255,220,170,0.22)';
  ctx.fillRect(L - 10, TOP - 12, R - L + 10, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(L, TOP, R - L, 3);

  // Holly in the middle of the mantel
  const hx = (OL + OR) / 2;
  const hy = TOP - 13;
  ctx.fillStyle = '#1f6b34';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(hx + side * 7, hy, 8, 3.5, side * -0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d0202e';
  for (const [dx, dy] of [[-2, -3], [2, -3], [0, -6]] as const) {
    ctx.beginPath();
    ctx.arc(hx + dx, hy + dy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stockings hung either side of the firebox
  for (const [sx, colour, toe] of [[577, '#c62834', -1], [699, '#1e7a3e', 1]] as const) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(sx - 8, TOP + 8);
    ctx.lineTo(sx + 8, TOP + 8);
    ctx.lineTo(sx + 8, TOP + 34);
    if (toe < 0) {
      ctx.quadraticCurveTo(sx + 8, TOP + 46, sx - 4, TOP + 46);
      ctx.lineTo(sx - 14, TOP + 46);
      ctx.quadraticCurveTo(sx - 20, TOP + 40, sx - 8, TOP + 34);
    } else {
      ctx.lineTo(sx + 14, TOP + 34);
      ctx.quadraticCurveTo(sx + 20, TOP + 40, sx + 14, TOP + 46);
      ctx.lineTo(sx + 4, TOP + 46);
      ctx.quadraticCurveTo(sx - 8, TOP + 46, sx - 8, TOP + 34);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7f1e6';
    ctx.beginPath();
    ctx.roundRect(sx - 10, TOP + 1, 20, 10, 3);
    ctx.fill();
  }

  // Hearth stone
  ctx.fillStyle = '#6d6058';
  ctx.fillRect(L - 8, FLOOR_Y, R - L + 8, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(L - 8, FLOOR_Y, R - L + 8, 2);
}

const TREE_X = 66;
const TREE_TIERS = [
  { apex: 284, base: 334, hw: 36 },
  { apex: 308, base: 370, hw: 52 },
  { apex: 338, base: 408, hw: 66 },
];

/** A point inside tier `k`: `t` runs apex (0) to base (1) down the side curve, `u` -1..1 across. */
function treePoint(k: number, t: number, u: number): [number, number] {
  const { apex, base, hw } = TREE_TIERS[k];
  const y = (1 - t) * (1 - t) * apex + 2 * t * (1 - t) * (base - 10) + t * t * base;
  return [TREE_X + u * hw * t, y];
}

function drawTree(ctx: CanvasRenderingContext2D, now: number): void {
  // Pot, trunk and a gift waiting underneath
  ctx.fillStyle = '#4a2a14';
  ctx.fillRect(TREE_X - 7, 404, 14, 14);
  ctx.fillStyle = '#8e1a26';
  ctx.beginPath();
  ctx.moveTo(TREE_X - 18, 414);
  ctx.lineTo(TREE_X + 18, 414);
  ctx.lineTo(TREE_X + 14, 432);
  ctx.lineTo(TREE_X - 14, 432);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e2b54a';
  ctx.fillRect(TREE_X - 18, 414, 36, 3);

  for (const [gx, gy, gw, gh, body, ribbon] of [
    [96, 412, 30, 22, '#2a5bb8', '#f2c14e'],
    [8, 416, 26, 18, '#d8a83c', '#c62834'],
  ] as const) {
    ctx.fillStyle = body;
    ctx.fillRect(gx, gy, gw, gh);
    ctx.fillStyle = ribbon;
    ctx.fillRect(gx + gw / 2 - 2.5, gy, 5, gh);
    ctx.fillRect(gx, gy + gh / 2 - 2, gw, 4);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(gx + gw * 0.62, gy, gw * 0.38, gh);
  }

  // Tiers, back to front
  for (let t = TREE_TIERS.length - 1; t >= 0; t--) {
    const { apex, base, hw } = TREE_TIERS[t];
    ctx.fillStyle = '#145a2c';
    ctx.beginPath();
    ctx.moveTo(TREE_X, apex);
    ctx.quadraticCurveTo(TREE_X + hw * 0.5, base - 10, TREE_X + hw, base);
    ctx.quadraticCurveTo(TREE_X, base + 8, TREE_X - hw, base);
    ctx.quadraticCurveTo(TREE_X - hw * 0.5, base - 10, TREE_X, apex);
    ctx.closePath();
    ctx.fill();
    // A dark hem so each tier stands off the one behind it
    ctx.strokeStyle = '#0b3a1b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(TREE_X + hw, base);
    ctx.quadraticCurveTo(TREE_X, base + 8, TREE_X - hw, base);
    ctx.stroke();
    // Shade on the right half
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.moveTo(TREE_X, apex);
    ctx.quadraticCurveTo(TREE_X + hw * 0.5, base - 10, TREE_X + hw, base);
    ctx.quadraticCurveTo(TREE_X + hw * 0.5, base + 6, TREE_X, base + 4);
    ctx.closePath();
    ctx.fill();
    // Gold tinsel swag
    ctx.strokeStyle = 'rgba(242,193,78,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const [sx0, sy0] = treePoint(t, 0.72, -0.9);
    const [sx1, sy1] = treePoint(t, 0.66, 0.9);
    ctx.moveTo(sx0, sy0);
    ctx.quadraticCurveTo(TREE_X, base - 2, sx1, sy1);
    ctx.stroke();
  }

  // Baubles
  for (const [k, t, u, colour] of [
    [0, 0.6, -0.45, '#d0202e'],
    [1, 0.62, 0.5, '#f2c14e'],
    [2, 0.55, -0.6, '#4cc9f0'],
    [2, 0.9, 0.12, '#d0202e'],
    [2, 0.88, 0.75, '#f2c14e'],
  ] as const) {
    const [bx, by] = treePoint(k, t, u);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(bx - 1.4, by - 1.4, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Blinking lights, in three strands that light in turn
  const COLOURS = ['255,77,77', '255,211,77', '77,210,255', '125,255,122', '255,138,240'];
  const lights: [number, number][] = [];
  TREE_TIERS.forEach((_, k) => {
    const n = 3 + k;
    for (let j = 0; j < n; j++) {
      const u = -0.8 + (1.6 * j) / (n - 1);
      const [x, y] = treePoint(k, 0.8, u);
      lights.push([x, y + (1 - u * u) * 4]); // the strand sags between branches
    }
  });
  lights.forEach(([x, y], i) => {
    const on = Math.sin(now / 420 + (i % 3) * 2.1) > -0.2;
    const rgb = COLOURS[i % COLOURS.length];
    if (on) radialGlow(ctx, x, y, 9, rgb, 0.55);
    ctx.fillStyle = on ? `rgb(${rgb})` : `rgba(${rgb},0.3)`;
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Star on top
  const pulse = 0.75 + 0.25 * Math.sin(now / 500);
  radialGlow(ctx, TREE_X, TREE_TIERS[0].apex - 2, 22, '255,220,110', 0.5 * pulse);
  ctx.fillStyle = '#ffd84a';
  starPath(ctx, TREE_X, TREE_TIERS[0].apex - 2, 10, 4.2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawRug(ctx: CanvasRenderingContext2D): void {
  const cx = UNWRAP.PRESENT_X;
  const cy = UNWRAP.PRESENT_BASE + 4;
  ctx.fillStyle = '#8e1726';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 186, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e2b54a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 174, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#6a0f1b';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 160, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  // A ring of little gold diamonds
  ctx.fillStyle = 'rgba(226,181,74,0.75)';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const x = cx + Math.cos(a) * 167;
    const y = cy + Math.sin(a) * 31;
    ctx.beginPath();
    ctx.moveTo(x, y - 2.5);
    ctx.lineTo(x + 3, y);
    ctx.lineTo(x, y + 2.5);
    ctx.lineTo(x - 3, y);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * The wallpaper and floor never change, and filling them is most of the
 * room's cost at device resolution, so they are painted once per backing-store
 * size onto an offscreen canvas and blitted each frame.
 */
let staticRoom: { canvas: HTMLCanvasElement; key: string } | null = null;

function drawStaticRoom(ctx: CanvasRenderingContext2D): void {
  const m = ctx.getTransform();
  // Only a plain scale-and-translate maps the cached pixels one to one.
  if (typeof document === 'undefined' || m.b !== 0 || m.c !== 0) {
    drawWallpaper(ctx);
    drawFloor(ctx);
    return;
  }
  const { width, height } = ctx.canvas;
  const key = `${width}x${height}:${m.a},${m.d},${m.e},${m.f}`;
  if (!staticRoom || staticRoom.key !== key) {
    const canvas = staticRoom?.canvas ?? document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const off = canvas.getContext('2d');
    if (!off) {
      drawWallpaper(ctx);
      drawFloor(ctx);
      return;
    }
    off.setTransform(m);
    drawWallpaper(off);
    drawFloor(off);
    staticRoom = { canvas, key };
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(staticRoom.canvas, 0, 0);
  ctx.restore();
}

/** The living room on Christmas morning. Everything behind the garland and present. */
export function drawRoom(ctx: CanvasRenderingContext2D, now: number): void {
  ctx.save();
  drawStaticRoom(ctx);
  drawWindow(ctx, now);
  drawFireplace(ctx, now);
  drawTree(ctx, now);
  drawRug(ctx);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// The present
// ---------------------------------------------------------------------------

/** Paint `paper`'s pattern over the rectangle; the caller has clipped to its shape. */
function fillPaper(ctx: CanvasRenderingContext2D, paper: Paper, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = paper.base;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = paper.accent;
  ctx.strokeStyle = paper.accent;
  switch (paper.pattern) {
    case 'stripes': {
      // Candy-cane diagonals: a broad band and a thin one
      for (let d = -h; d < w + h; d += 24) {
        ctx.beginPath();
        ctx.moveTo(x + d, y);
        ctx.lineTo(x + d + 9, y);
        ctx.lineTo(x + d + 9 - h, y + h);
        ctx.lineTo(x + d - h, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + d + 15, y);
        ctx.lineTo(x + d + 15 - h, y + h);
        ctx.stroke();
      }
      break;
    }
    case 'dots': {
      for (let row = 0, py = y + 6; py < y + h + 10; py += 18, row++) {
        for (let px = x + 6 + (row % 2) * 10; px < x + w + 10; px += 20) {
          ctx.beginPath();
          ctx.arc(px, py, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'stars': {
      for (let row = 0, py = y + 10; py < y + h + 14; py += 26, row++) {
        for (let px = x + 12 + (row % 2) * 14; px < x + w + 14; px += 28) {
          starPath(ctx, px, py, 5.5, 2.3);
          ctx.fill();
          // A twinkle between the stars
          ctx.beginPath();
          ctx.arc(px + 14, py + 3, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'plaid': {
      const bands = withAlpha(paper.accent, 0.3);
      ctx.fillStyle = bands;
      for (let px = x + 6; px < x + w; px += 28) ctx.fillRect(px, y, 10, h);
      for (let py = y + 6; py < y + h; py += 28) ctx.fillRect(x, py, w, 10);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let px = x + 11; px < x + w; px += 28) {
        ctx.moveTo(px, y);
        ctx.lineTo(px, y + h);
      }
      for (let py = y + 11; py < y + h; py += 28) {
        ctx.moveTo(x, py);
        ctx.lineTo(x + w, py);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,248,225,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let px = x + 22; px < x + w; px += 28) {
        ctx.moveTo(px, y);
        ctx.lineTo(px, y + h);
      }
      for (let py = y + 22; py < y + h; py += 28) {
        ctx.moveTo(x, py);
        ctx.lineTo(x + w, py);
      }
      ctx.stroke();
      break;
    }
  }
}

/** Lit from the left: a soft highlight fading to shade on the right. */
function shadeBox(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.16)');
  g.addColorStop(0.45, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.24)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function ribbonBand(
  ctx: CanvasRenderingContext2D,
  colour: string,
  x: number,
  y: number,
  w: number,
  h: number,
  vertical: boolean
): void {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = darken(colour, 0.28);
  if (vertical) {
    ctx.fillRect(x, y, 1.5, h);
    ctx.fillRect(x + w - 1.5, y, 1.5, h);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 4, y, 2, h);
  } else {
    ctx.fillRect(x, y, w, 1.5);
    ctx.fillRect(x, y + h - 1.5, w, 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x, y + 4, w, 2);
  }
}

/** The bow tied on top of the lid, its knot at (x, y). Stays within 40 px above y. */
function drawBow(ctx: CanvasRenderingContext2D, colour: string, x: number, y: number): void {
  const edge = darken(colour, 0.35);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = edge;

  // Tails, behind the loops
  for (const side of [-1, 1]) {
    ctx.fillStyle = darken(colour, 0.08);
    ctx.beginPath();
    ctx.moveTo(x - side * 3, y - 2);
    ctx.lineTo(x + side * 6, y - 2);
    ctx.lineTo(x + side * 24, y + 22);
    ctx.lineTo(x + side * 16, y + 19);
    ctx.lineTo(x + side * 14, y + 27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Loops
  for (const side of [-1, 1]) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.bezierCurveTo(x + side * 12, y - 40, x + side * 48, y - 34, x + side * 42, y - 12);
    ctx.bezierCurveTo(x + side * 38, y - 2, x + side * 16, y + 1, x, y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Inner fold
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.moveTo(x + side * 6, y - 6);
    ctx.quadraticCurveTo(x + side * 22, y - 22, x + side * 34, y - 16);
    ctx.stroke();
    ctx.strokeStyle = edge;
  }
  // Knot
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x - 8, y - 11, 16, 13, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x - 5, y - 9, 3, 8);
}

export interface PresentOptions {
  paper: Paper | null; // null once the last layer is off: the plain gold box
  shake: number; // 0..1 through the shake beat
  lidLift: number; // 0..1 through the pop beat
  glow: number; // 0..1 light spilling from under the lid
}

export function drawPresent(ctx: CanvasRenderingContext2D, o: PresentOptions): void {
  const W = UNWRAP.PRESENT_W;
  const H = UNWRAP.PRESENT_H;
  const cx = UNWRAP.PRESENT_X;
  const base = UNWRAP.PRESENT_BASE;
  const left = cx - W / 2;
  const top = base - H;
  const bodyL = left + 5;
  const bodyW = W - 10;
  const bodyT = top + LID_H - 2;
  const bodyH = base - bodyT;

  ctx.save();

  // Contact shadow on the rug
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, base + 1, W / 2 + 8, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rock about whichever bottom corner it is tipping onto
  const s = clamp01(o.shake);
  const tilt = Math.sin(s * Math.PI * 6) * Math.sin(s * Math.PI) * 0.07;
  if (tilt !== 0) {
    const px = tilt > 0 ? left + W - 5 : left + 5;
    ctx.translate(px, base);
    ctx.rotate(tilt);
    ctx.translate(-px, -base);
  }

  const glow = clamp01(o.glow);

  if (o.paper) {
    const paper = o.paper;
    const ribbon = RIBBON[paper.pattern];

    // Body
    ctx.save();
    ctx.beginPath();
    ctx.rect(bodyL, bodyT, bodyW, bodyH);
    ctx.clip();
    fillPaper(ctx, paper, bodyL, bodyT, bodyW, bodyH);
    ribbonBand(ctx, ribbon, bodyL, bodyT + bodyH / 2 - 8, bodyW, 16, false);
    ribbonBand(ctx, ribbon, cx - 9, bodyT, 18, bodyH, true);
    shadeBox(ctx, bodyL, bodyT, bodyW, bodyH);
    // The lid's shadow across the top of the body
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(bodyL, bodyT, bodyW, 6);
    ctx.restore();
    ctx.strokeStyle = darken(paper.base, 0.5);
    ctx.lineWidth = 2;
    ctx.strokeRect(bodyL, bodyT, bodyW, bodyH);

    // Lid
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, W, LID_H);
    ctx.clip();
    fillPaper(ctx, paper, left, top, W, LID_H);
    ribbonBand(ctx, ribbon, cx - 9, top, 18, LID_H, true);
    shadeBox(ctx, left, top, W, LID_H);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(left, top, W, 2);
    ctx.restore();
    ctx.strokeStyle = darken(paper.base, 0.5);
    ctx.lineWidth = 2;
    ctx.strokeRect(left, top, W, LID_H);

    if (glow > 0) drawLight(ctx, cx, bodyT, glow);
    drawBow(ctx, ribbon, cx, top);
  } else {
    // The plain gold box under all the paper
    const gold = ctx.createLinearGradient(bodyL, 0, bodyL + bodyW, 0);
    gold.addColorStop(0, '#fbe08a');
    gold.addColorStop(0.4, '#e9bd45');
    gold.addColorStop(1, '#b8871c');
    ctx.fillStyle = gold;
    ctx.fillRect(bodyL, bodyT, bodyW, bodyH);
    // Embossed panel
    ctx.strokeStyle = 'rgba(120,80,10,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bodyL + 12, bodyT + 14, bodyW - 24, bodyH - 26);
    ctx.strokeStyle = 'rgba(255,248,210,0.4)';
    ctx.strokeRect(bodyL + 13.5, bodyT + 15.5, bodyW - 24, bodyH - 26);
    ctx.strokeStyle = '#8a6410';
    ctx.lineWidth = 2;
    ctx.strokeRect(bodyL, bodyT, bodyW, bodyH);

    if (glow > 0) drawLight(ctx, cx, bodyT, glow);

    // The lid pops up and tips back
    const l = clamp01(o.lidLift);
    const rise = (1 - Math.pow(1 - l, 3)) * 78;
    const lean = -(1 - Math.pow(1 - l, 2)) * 0.38;
    ctx.save();
    ctx.translate(cx, top + LID_H / 2 - rise);
    ctx.rotate(lean);
    const lid = ctx.createLinearGradient(-W / 2, 0, W / 2, 0);
    lid.addColorStop(0, '#fde9a6');
    lid.addColorStop(0.4, '#f0c85a');
    lid.addColorStop(1, '#c49324');
    ctx.fillStyle = lid;
    ctx.fillRect(-W / 2, -LID_H / 2, W, LID_H);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(-W / 2, -LID_H / 2, W, 2);
    ctx.strokeStyle = '#8a6410';
    ctx.lineWidth = 2;
    ctx.strokeRect(-W / 2, -LID_H / 2, W, LID_H);
    ctx.restore();
  }

  ctx.restore();
}

/** Light spilling up out of the open box: a fan of beams and a bright core. */
function drawLight(ctx: CanvasRenderingContext2D, cx: number, y: number, glow: number): void {
  const len = 120 + 140 * glow;
  const RAYS = 7;
  for (let i = 0; i < RAYS; i++) {
    const a = -Math.PI / 2 + (i - (RAYS - 1) / 2) * 0.24;
    const ex = cx + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len;
    const nx = -Math.sin(a) * 18;
    const ny = Math.cos(a) * 18;
    const beam = ctx.createLinearGradient(cx, y, ex, ey);
    beam.addColorStop(0, `rgba(255,244,190,${0.55 * glow})`);
    beam.addColorStop(1, 'rgba(255,244,190,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx + (i - (RAYS - 1) / 2) * 10 - 4, y);
    ctx.lineTo(ex + nx, ey + ny);
    ctx.lineTo(ex - nx, ey - ny);
    ctx.lineTo(cx + (i - (RAYS - 1) / 2) * 10 + 4, y);
    ctx.closePath();
    ctx.fill();
  }
  radialGlow(ctx, cx, y, 40 + 110 * glow, '255,236,160', 0.85 * glow);
}

/** One scrap's accent mark, so a scrap still reads as its paper. */
function scrapMark(ctx: CanvasRenderingContext2D, paper: Paper, sz: number): void {
  ctx.fillStyle = paper.accent;
  ctx.strokeStyle = paper.accent;
  switch (paper.pattern) {
    case 'stripes':
      ctx.beginPath();
      ctx.moveTo(-sz * 0.1, -sz);
      ctx.lineTo(sz * 0.25, -sz);
      ctx.lineTo(-sz * 0.65 + sz * 0.35, sz);
      ctx.lineTo(-sz * 0.65, sz);
      ctx.closePath();
      ctx.fill();
      break;
    case 'dots':
      ctx.beginPath();
      ctx.arc(sz * 0.1, -sz * 0.05, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'stars':
      starPath(ctx, 0, 0, 4.5, 1.9);
      ctx.fill();
      break;
    case 'plaid':
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-sz, sz * 0.1);
      ctx.lineTo(sz, sz * 0.1);
      ctx.moveTo(sz * 0.1, -sz);
      ctx.lineTo(sz * 0.1, sz);
      ctx.stroke();
      break;
  }
}

/** Torn scraps of `paper` flying outward from the present; t is 0..1 through the tear beat. */
export function drawScraps(ctx: CanvasRenderingContext2D, paper: Paper, t: number): void {
  const tt = clamp01(t);
  if (tt >= 1) return;
  const COUNT = 14;
  const cx = UNWRAP.PRESENT_X;
  const W = UNWRAP.PRESENT_W;
  const H = UNWRAP.PRESENT_H;
  const base = UNWRAP.PRESENT_BASE;
  const alpha = tt < 0.55 ? 1 : 1 - (tt - 0.55) / 0.45;

  ctx.save();
  ctx.lineJoin = 'round';
  for (let i = 0; i < COUNT; i++) {
    const sx = cx + (hash(i, 1) - 0.5) * (W - 24);
    const sy = base - H * 0.15 - hash(i, 2) * H * 0.75;
    // Outward from wherever on the box it tore, mostly upward
    const heading = -Math.PI / 2 + ((sx - cx) / (W / 2)) * 0.9 + (hash(i, 3) - 0.5) * 0.7;
    const speed = 210 + hash(i, 4) * 190;
    const x = sx + Math.cos(heading) * speed * tt;
    const y = sy + Math.sin(heading) * speed * tt + 520 * tt * tt;
    const sz = 7 + hash(i, 5) * 7;
    const spin = (hash(i, 6) - 0.5) * 16 * tt;
    // Tumbling: the scrap turns over and shows the paper's white back
    const flip = Math.cos(tt * (7 + hash(i, 7) * 8) + i);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.scale(Math.max(0.15, Math.abs(flip)), 1);
    ctx.beginPath();
    ctx.moveTo(-sz + hash(i, 8) * sz * 0.4, -sz + hash(i, 9) * sz * 0.3);
    ctx.lineTo(sz - hash(i, 10) * sz * 0.3, -sz + hash(i, 11) * sz * 0.5);
    ctx.lineTo(sz - hash(i, 12) * sz * 0.4, sz - hash(i, 13) * sz * 0.3);
    ctx.lineTo(-sz + hash(i, 14) * sz * 0.5, sz - hash(i, 15) * sz * 0.4);
    ctx.closePath();
    if (flip >= 0) {
      ctx.fillStyle = paper.base;
      ctx.fill();
      ctx.save();
      ctx.clip();
      scrapMark(ctx, paper, sz);
      ctx.restore();
    } else {
      ctx.fillStyle = '#f4ecdc';
      ctx.fill();
    }
    // The torn white edge
    ctx.strokeStyle = 'rgba(255,250,240,0.75)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// The garland and its tags
// ---------------------------------------------------------------------------

/** The arch a row hangs on, as layoutTags builds it: `midY` is the row's centre at the middle. */
function archY(midY: number, x: number): number {
  const cx = (UNWRAP.LINE_L + UNWRAP.LINE_R) / 2;
  const a = (x - cx) / ((UNWRAP.LINE_R - UNWRAP.LINE_L) / 2);
  return midY + UNWRAP.ARC_DROP * a * a;
}

function drawCord(ctx: CanvasRenderingContext2D, cordY: (x: number) => number, now: number, row: number): void {
  const L = UNWRAP.LINE_L;
  const R = UNWRAP.LINE_R;
  const path = () => {
    ctx.beginPath();
    for (let x = L; x <= R; x += 8) {
      if (x === L) ctx.moveTo(x, cordY(x));
      else ctx.lineTo(x, cordY(x));
    }
    ctx.lineTo(R, cordY(R));
  };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0c3519';
  ctx.lineWidth = 8;
  path();
  ctx.stroke();
  ctx.strokeStyle = '#1d6631';
  ctx.lineWidth = 5;
  path();
  ctx.stroke();

  // Needles: short strokes bristling off the cord in two greens
  ctx.lineWidth = 1.4;
  for (let x = L + 3, i = 0; x < R; x += 5, i++) {
    const y = cordY(x);
    const up = i % 2 === 0 ? -1 : 1;
    const lean = (hash(i + row * 200, 1) - 0.5) * 4;
    ctx.strokeStyle = i % 3 === 0 ? '#2f8a46' : '#14502a';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean, y + up * 5.5);
    ctx.stroke();
  }

  // Warm fairy lights twinkling along it
  for (let x = L + 20, i = 0; x < R; x += 40, i++) {
    const y = cordY(x);
    const tw = 0.55 + 0.45 * Math.sin(now / 350 + i * 1.9 + row * 0.7);
    radialGlow(ctx, x, y, 7, '255,214,120', 0.45 * tw);
    ctx.fillStyle = `rgba(255,236,170,${0.5 + 0.5 * tw})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // A red bow pinning each end to the wall
  for (const ex of [L, R]) {
    const ey = cordY(ex);
    ctx.fillStyle = '#c62834';
    ctx.strokeStyle = '#6e0f17';
    ctx.lineWidth = 1;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.quadraticCurveTo(ex + side * 12, ey - 10, ex + side * 10, ey + 1);
      ctx.quadraticCurveTo(ex + side * 6, ey + 4, ex, ey);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + side * 6, ey + 14);
      ctx.lineTo(ex + side * 2, ey + 12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(ex, ey, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Christmas mode: a bauble hanging from the cord in each gap between two tags
 * of a row, and one outside each end tag. A gap too narrow to fit one is left bare.
 */
function drawGarlandBaubles(
  ctx: CanvasRenderingContext2D,
  row: readonly TagSpot[],
  cordY: (x: number) => number,
  seed: number,
): void {
  if (row.length === 0) return;
  const xs = row.map((t) => t.x).sort((a, b) => a - b);
  const tagW = UNWRAP.TAG_W * row[0].scale;
  const r = Math.max(3, 5.5 * row[0].scale);
  const hang = (x: number, i: number) => drawBauble(ctx, x, cordY(x) + r + 5, r, festiveColor(seed * 3 + i));
  for (let i = 1; i < xs.length; i++) {
    if (xs[i] - xs[i - 1] >= tagW + 2 * r + 6) hang((xs[i] + xs[i - 1]) / 2, i);
  }
  const outside = tagW / 2 + r + 8;
  if (xs[0] - outside > UNWRAP.LINE_L + r) hang(xs[0] - outside, 0);
  if (xs[xs.length - 1] + outside < UNWRAP.LINE_R - r) hang(xs[xs.length - 1] + outside, xs.length);
}

/** The cord each row of tags hangs from. */
export function drawGarland(
  ctx: CanvasRenderingContext2D,
  spots: readonly TagSpot[],
  now: number,
  festive = false,
): void {
  ctx.save();
  if (spots.length === 0) {
    // Nobody to hang: the bare garland where the one row would be.
    const off = UNWRAP.TAG_H / 2 + STRING;
    drawCord(ctx, (x) => archY(UNWRAP.BOTTOM_ROW_Y, x) - off, now, 0);
    ctx.restore();
    return;
  }
  const rows = new Map<number, TagSpot>();
  for (const s of spots) if (!rows.has(s.row)) rows.set(s.row, s);
  for (const [row, s] of rows) {
    const midY = s.y - archY(0, s.x);
    const off = (UNWRAP.TAG_H * s.scale) / 2 + STRING;
    const cordY = (x: number) => archY(midY, x) - off;
    drawCord(ctx, cordY, now, row);
    if (festive) drawGarlandBaubles(ctx, spots.filter((t) => t.row === row), cordY, row);
  }
  ctx.restore();
}

export interface TagOptions {
  color: string;
  initials: string;
  name: string;
  avatar: HTMLImageElement | null;
  swing: number; // radians, idle sway about the string
  glow: number; // 0..1, brighter with every layer survived
  fall: number; // 0 on the garland .. 1 gone off the bottom
}

/** Shorten `text` with an ellipsis until it fits `max` in the current font. */
function fitText(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  let s = text;
  while (s.length > 0 && ctx.measureText(s + '…').width > max) s = s.slice(0, -1);
  return s.trimEnd() + '…';
}

/** Width available to the name on a tag's strip, in tag units. */
const LABEL_MAX = UNWRAP.TAG_W - 10;
const LABEL_SIZES = [9, 8.5, 8];
const labelFont = (px: number) => `bold ${px}px system-ui, sans-serif`;

interface Label {
  text: string;
  px: number;
}

/** Fitted labels by name. Measuring is costly and the answer never changes. */
const labelCache = new Map<string, Label>();

/**
 * What to print on a tag's name strip: the whole name if it fits at any
 * label size, else the first name, and only then an ellipsis. The initials
 * on the face already tell apart two people with the same first name.
 */
function fitLabel(ctx: CanvasRenderingContext2D, name: string): Label {
  const hit = labelCache.get(name);
  if (hit) return hit;
  const full = name.trim();
  const first = full.split(/\s+/)[0] ?? full;
  let label: Label | null = null;
  ctx.save();
  for (const text of first === full ? [full] : [full, first]) {
    for (const px of LABEL_SIZES) {
      ctx.font = labelFont(px);
      if (ctx.measureText(text).width <= LABEL_MAX) {
        label = { text, px };
        break;
      }
    }
    if (label) break;
  }
  if (!label) {
    const px = LABEL_SIZES[LABEL_SIZES.length - 1];
    ctx.font = labelFont(px);
    label = { text: fitText(ctx, first, LABEL_MAX), px };
  }
  ctx.restore();
  labelCache.set(name, label);
  return label;
}

/**
 * A luggage-label gift tag centred on (x, y), hanging on a short string from
 * the cord just above it. `scale` sizes the tag; the string stays STRING px.
 */
export function drawTag(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, o: TagOptions): void {
  const fall = clamp01(o.fall);
  if (fall >= 1) return;
  const TW = UNWRAP.TAG_W;
  const TH = UNWRAP.TAG_H;
  const hw = TW / 2;

  // Falling: drop away with a leaf-like side-to-side flutter, fading at the end.
  const ramp = Math.min(1, fall * 4);
  const flutterX = Math.sin(fall * 13) * 16 * ramp;
  const flutterRot = Math.sin(fall * 13 + 1.2) * 0.45 * ramp;
  const alpha = fall > 2 / 3 ? (1 - fall) * 3 : 1;

  ctx.save();
  ctx.globalAlpha = alpha;
  // Pivot at the top of the string, on the cord
  ctx.translate(x + flutterX, y - (TH * scale) / 2 - STRING + fall * 420);
  ctx.rotate(o.swing + flutterRot);

  const glow = clamp01(o.glow);
  if (glow > 0) {
    radialGlow(ctx, 0, STRING + (TH * scale) / 2, TW * scale * 0.85, '255,214,90', 0.65 * glow);
  }

  ctx.save();
  ctx.translate(0, STRING);
  ctx.scale(scale, scale);

  // Label body: bevelled top corners, rounded bottom ones
  const B = 9;
  const R = 5;
  ctx.beginPath();
  ctx.moveTo(-hw + B, 0);
  ctx.lineTo(hw - B, 0);
  ctx.lineTo(hw, B);
  ctx.lineTo(hw, TH - R);
  ctx.quadraticCurveTo(hw, TH, hw - R, TH);
  ctx.lineTo(-hw + R, TH);
  ctx.quadraticCurveTo(-hw, TH, -hw, TH - R);
  ctx.lineTo(-hw, B);
  ctx.closePath();
  const body = ctx.createLinearGradient(0, 0, 0, TH);
  body.addColorStop(0, lighten(o.color, 0.18));
  body.addColorStop(1, o.color);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = darken(o.color, 0.45);
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Punched hole with a paper reinforcement ring
  ctx.fillStyle = '#f3ead2';
  ctx.beginPath();
  ctx.arc(0, HOLE_Y, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0b2a1b';
  ctx.beginPath();
  ctx.arc(0, HOLE_Y, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Face: the avatar on a black disc, or initials
  const FY = 20;
  const FR = 10;
  const photo = o.avatar && o.avatar.complete && o.avatar.naturalWidth > 0 ? o.avatar : null;
  if (photo) {
    // Participant pictures are often cut-outs; the black keeps the tag from showing through.
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(0, FY, FR, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, FY, FR, 0, Math.PI * 2);
    ctx.clip();
    const fit = Math.max((FR * 2) / photo.naturalWidth, (FR * 2) / photo.naturalHeight);
    const w = photo.naturalWidth * fit;
    const h = photo.naturalHeight * fit;
    ctx.drawImage(photo, -w / 2, FY - h / 2, w, h);
    ctx.restore();
  } else {
    ctx.fillStyle = lighten(o.color, 0.6);
    ctx.beginPath();
    ctx.arc(0, FY, FR, 0, Math.PI * 2);
    ctx.fill();
    const initials = o.initials.slice(0, 3);
    ctx.font = `bold ${initials.length > 2 ? 8 : 10}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = darken(o.color, 0.65);
    ctx.fillText(initials, 0, FY + 0.5);
  }
  ctx.strokeStyle = darken(o.color, 0.4);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, FY, FR, 0, Math.PI * 2);
  ctx.stroke();

  // Name on a cream strip, so it reads on every tag colour
  const NY = 32;
  const NH = 11;
  ctx.fillStyle = '#fbf5e6';
  ctx.beginPath();
  ctx.roundRect(-hw + 3, NY, TW - 6, NH, 2.5);
  ctx.fill();
  const label = fitLabel(ctx, o.name);
  ctx.font = labelFont(label.px);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2a1a10';
  ctx.fillText(label.text, 0, NY + NH / 2 + 0.5);
  ctx.restore();

  // String from the cord down through the hole, drawn last so it threads it
  ctx.strokeStyle = '#d9c9a0';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, STRING + HOLE_Y * scale);
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Celebration and countdown
// ---------------------------------------------------------------------------

/** A single burst of confetti from (x, y). `t` is 0..1 through the burst. */
export function drawConfetti(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const tt = clamp01(t);
  if (tt >= 1) return;
  const COUNT = 44;
  ctx.save();
  ctx.globalAlpha = tt < 0.7 ? 1 : 1 - (tt - 0.7) / 0.3;
  for (let i = 0; i < COUNT; i++) {
    const heading = -Math.PI / 2 + (hash(i, 21) - 0.5) * 2.3;
    const speed = 240 + hash(i, 22) * 280;
    const px = x + Math.cos(heading) * speed * tt + Math.sin(tt * 10 + i) * 8 * tt;
    const py = y + Math.sin(heading) * speed * tt + 460 * tt * tt;
    const spin = (hash(i, 23) - 0.5) * 18 * tt;
    const flip = Math.cos(tt * (9 + hash(i, 24) * 9) + i);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(spin);
    ctx.fillStyle = PALETTE[i % PALETTE.length];
    if (i % 4 === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.scale(1, Math.max(0.2, Math.abs(flip)));
      ctx.fillRect(-4, -2.2, 8, 4.4);
    }
    ctx.restore();
  }
  ctx.restore();
}

/** A big "3 / 2 / 1 / UNWRAP!" over the room. `t` is 0..1 through this label. */
export function drawCountdown(ctx: CanvasRenderingContext2D, label: string, t: number): void {
  const c = Math.max(0, Math.min(1, t));
  // Pops in oversized, settles, then fades toward the next one.
  const pop = 1 + Math.max(0, 1 - c * 4) * 0.5;
  ctx.save();
  ctx.translate(UNWRAP.CANVAS_W / 2, UNWRAP.CANVAS_H / 2 - 40);
  ctx.scale(pop, pop);
  ctx.globalAlpha = Math.min(1, (1 - c) * 2.5);
  ctx.font = `bold ${label.length > 1 ? 84 : 120}px "Arial Black", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#4a0d14';
  ctx.lineWidth = 12;
  ctx.strokeText(label, 0, 0);
  ctx.fillStyle = '#FFE9A8';
  ctx.fillText(label, 0, 0);
  ctx.restore();
}
