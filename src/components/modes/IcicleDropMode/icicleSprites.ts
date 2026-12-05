import { ICE, ICE_T, type DropSpot } from './icicleEngine';
import { drawLightString, drawSantaHat } from '../../../utils/festiveDraw';

/**
 * Canvas drawing for Icicle Drop. Everything here is pure painting: the caller
 * decides where things are and what state they are in.
 *
 * Nothing here uses `shadowBlur`, which ignores the canvas transform and would
 * need the device-pixel scale passed in.
 */

/** Height of the timber board along each eave; icicles hang from its underside. */
const FASCIA_H = 12;
/** Depth of the snow piled on each eave, measured up from the top of the fascia. */
const SNOW_H = 20;
/** Most the roof above the top eave may rise, so the sun always has sky to sit in. */
const ROOF_MAX_H = 70;

type Rgb = readonly [number, number, number];

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function parseHex(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgb(c: Rgb): string {
  return `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
}

function darken(hex: string, amount: number): string {
  const [r, g, b] = parseHex(hex);
  return rgb([r * (1 - amount), g * (1 - amount), b * (1 - amount)]);
}

function lighten(hex: string, amount: number): string {
  const mix = (c: number) => c + (255 - c) * amount;
  const [r, g, b] = parseHex(hex);
  return rgb([mix(r), mix(g), mix(b)]);
}

/** Blend two hex colours, `t` = 0 is `a`, 1 is `b`. */
function blend(a: string, b: string, t: number): string {
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  return rgb([ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t]);
}

/** A steady pseudo-random value in [0, 1) for an integer seed: layout jitter that doesn't shimmer. */
function hash01(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Bumpy top edge of a snow bank from x0 to x1, its base at baseY and its crest about topY. */
function snowBankPath(ctx: CanvasRenderingContext2D, x0: number, x1: number, baseY: number, topY: number, seed: number): void {
  ctx.beginPath();
  ctx.moveTo(x0, baseY);
  ctx.lineTo(x0, topY + 3);
  const step = 26;
  let x = x0;
  let i = 0;
  while (x < x1) {
    const nx = Math.min(x1, x + step * (0.75 + hash01(seed + i) * 0.5));
    const lift = 2 + hash01(seed + i + 50) * 4;
    ctx.quadraticCurveTo((x + nx) / 2, topY - lift, nx, topY + 2);
    x = nx;
    i++;
  }
  ctx.lineTo(x1, baseY);
  ctx.closePath();
}

/** The sun, peeking out from behind its cloud as `sun` goes 0 → 1. */
function drawSunAndCloud(ctx: CanvasRenderingContext2D, now: number, sun: number): void {
  const sx = 600 + 68 * sun;
  const sy = 54 - 20 * sun;
  const R = 22;

  if (sun > 0.01) {
    const glow = ctx.createRadialGradient(sx, sy, R * 0.6, sx, sy, R * 4);
    glow.addColorStop(0, `rgba(255,226,140,${0.55 * sun})`);
    glow.addColorStop(1, 'rgba(255,226,140,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, R * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = blend('#f4ecd0', '#ffe27a', sun);
  ctx.beginPath();
  ctx.arc(sx, sy, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,240,0.6)';
  ctx.beginPath();
  ctx.arc(sx - 5, sy - 5, R * 0.45, 0, Math.PI * 2);
  ctx.fill();

  // The cloud drifts a touch and thins as the sun wins.
  const drift = Math.sin(now / 4200) * 3 - sun * 6;
  const PUFFS: readonly (readonly [number, number, number])[] = [
    [548, 64, 14], [570, 58, 20], [596, 46, 26], [600, 64, 20], [624, 56, 22], [646, 64, 14],
  ];
  ctx.fillStyle = blend('#dfe5ee', '#fff6ea', sun);
  ctx.globalAlpha = 0.97 - 0.12 * sun;
  ctx.beginPath();
  for (const [px, py, pr] of PUFFS) {
    ctx.moveTo(px + drift + pr, py);
    ctx.arc(px + drift, py, pr, 0, Math.PI * 2);
  }
  ctx.fill();
  // Shaded underside
  ctx.fillStyle = 'rgba(120,140,170,0.25)';
  ctx.beginPath();
  ctx.ellipse(597 + drift, 76, 46, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Snowy peaks and a pine line behind the lodge, standing on `baseY`. */
function drawBackdrop(ctx: CanvasRenderingContext2D, baseY: number, sun: number): void {
  const W = ICE.CANVAS_W;
  const rise = Math.min(130, baseY - 20);
  if (rise <= 10) return;

  const PEAKS: readonly (readonly [number, number])[] = [
    [-20, 0.3], [90, 0.85], [190, 0.45], [300, 1], [400, 0.55], [470, 0.75], [580, 0.4], [690, 0.8], [760, 0.3],
  ];
  ctx.fillStyle = blend('#8a9db8', '#a9a4c0', sun);
  ctx.beginPath();
  ctx.moveTo(-20, baseY);
  for (const [px, h] of PEAKS) ctx.lineTo(px, baseY - rise * h);
  ctx.lineTo(W + 20, baseY);
  ctx.closePath();
  ctx.fill();
  // Snow on the summits: a jagged cap a quarter of the way down each slope
  ctx.fillStyle = blend('#eef3fa', '#fff3e4', sun);
  for (let i = 1; i < PEAKS.length - 1; i++) {
    const [px, h] = PEAKS[i];
    const [lx, lh] = PEAKS[i - 1];
    const [rx, rh] = PEAKS[i + 1];
    if (h <= lh || h <= rh) continue;
    const top = baseY - rise * h;
    const K = 0.24;
    const left: [number, number] = [px + (lx - px) * K, top + rise * (h - lh) * K];
    const right: [number, number] = [px + (rx - px) * K, top + rise * (h - rh) * K];
    ctx.beginPath();
    ctx.moveTo(px, top);
    ctx.lineTo(right[0], right[1]);
    ctx.lineTo(px + (right[0] - px) * 0.5, (top + right[1]) / 2 + 4);
    ctx.lineTo(px, (top + Math.min(left[1], right[1])) / 2 + 6);
    ctx.lineTo(px + (left[0] - px) * 0.5, (top + left[1]) / 2 + 3);
    ctx.lineTo(left[0], left[1]);
    ctx.closePath();
    ctx.fill();
  }

  // A row of pines along the foot of the slope
  ctx.fillStyle = blend('#33495a', '#3d4f55', sun);
  for (let i = 0; i < 26; i++) {
    const tx = i * 29 + hash01(i) * 14 - 6;
    const th = 22 + hash01(i + 9) * 22;
    ctx.beginPath();
    ctx.moveTo(tx, baseY - th);
    ctx.lineTo(tx + th * 0.32, baseY + 2);
    ctx.lineTo(tx - th * 0.32, baseY + 2);
    ctx.closePath();
    ctx.fill();
  }
}

/** A lit lodge window centred at (cx, cy). */
function drawWindow(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, now: number, seed: number): void {
  const flicker = 0.9 + 0.1 * Math.sin(now / 330 + seed * 2.1);
  const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, w);
  halo.addColorStop(0, `rgba(255,190,90,${0.28 * flicker})`);
  halo.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(cx - w, cy - w, w * 2, w * 2);

  const x = cx - w / 2;
  const y = cy - h / 2;
  ctx.fillStyle = '#2a170b';
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
  const glass = ctx.createLinearGradient(0, y, 0, y + h);
  glass.addColorStop(0, `rgba(255,224,150,${flicker})`);
  glass.addColorStop(1, `rgba(244,160,70,${flicker})`);
  ctx.fillStyle = glass;
  ctx.fillRect(x, y, w, h);
  // Mullions
  ctx.fillStyle = '#2a170b';
  ctx.fillRect(cx - 1.5, y, 3, h);
  ctx.fillRect(x, cy - 1.5, w, 3);
  // Frost in the bottom corners
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + 3, y + h - 9, x + 11, y + h);
  ctx.moveTo(x + w, y + h);
  ctx.quadraticCurveTo(x + w - 3, y + h - 8, x + w - 10, y + h);
  ctx.fill();
  // A snowy sill
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(x - 7, y + h + 3, w + 14, 4);
  ctx.fillStyle = '#f2f6fb';
  ctx.beginPath();
  ctx.roundRect(x - 7, y + h, w + 14, 4, 2);
  ctx.fill();
}

/** Timber fascia whose underside is at `eaveY`, with its snow cap on top. */
function drawEave(ctx: CanvasRenderingContext2D, eaveY: number, sun: number, seed: number): void {
  const W = ICE.CANVAS_W;
  const top = eaveY - FASCIA_H;

  // The overhang throws a shadow on the logs below it.
  const shade = ctx.createLinearGradient(0, eaveY, 0, eaveY + 12);
  shade.addColorStop(0, 'rgba(10,4,0,0.45)');
  shade.addColorStop(1, 'rgba(10,4,0,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, eaveY, W, 12);

  // Fascia board
  ctx.fillStyle = '#3a200f';
  ctx.fillRect(0, top, W, FASCIA_H);
  ctx.fillStyle = 'rgba(255,214,160,0.16)';
  ctx.fillRect(0, top, W, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, eaveY - 2, W, 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1;
  for (let x = 90 + (seed % 3) * 40; x < W; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, top + 1);
    ctx.lineTo(x, eaveY - 1);
    ctx.stroke();
  }

  // Thick snow cap; its crest is the ledge the tier above stands on.
  const crest = top - SNOW_H;
  const snow = ctx.createLinearGradient(0, crest, 0, top + 3);
  snow.addColorStop(0, blend('#ffffff', '#fffaf0', sun));
  snow.addColorStop(1, blend('#c9daec', '#e6dccd', sun));
  ctx.fillStyle = snow;
  snowBankPath(ctx, -4, W + 4, top + 3, crest, seed * 37);
  ctx.fill();
  // Snow lolling over the front edge of the board
  ctx.fillStyle = blend('#dde8f4', '#f1e9dc', sun);
  for (let i = 0; i < 14; i++) {
    const lx = 20 + i * 52 + hash01(seed * 13 + i) * 30;
    const lw = 10 + hash01(seed * 7 + i) * 14;
    const lh = 2 + hash01(seed * 3 + i) * 3;
    ctx.beginPath();
    ctx.ellipse(lx, top + 2, lw, lh, 0, 0, Math.PI);
    ctx.fill();
  }
  // Sparkle along the crest
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 18; i++) {
    const gx = hash01(seed * 17 + i) * W;
    const gy = crest + 4 + hash01(seed * 19 + i) * (SNOW_H - 8);
    ctx.fillRect(gx, gy, 1.5, 1.5);
  }
}

/** Sky, sun, log wall, windows and one snow-capped eave per tier. sun is 0 (overcast) to 1 (out). */
export function drawLodge(
  ctx: CanvasRenderingContext2D,
  now: number,
  eaveYs: readonly number[],
  sun: number,
  festive = false,
): void {
  const W = ICE.CANVAS_W;
  const H = ICE.CANVAS_H;
  const s = clamp01(sun);
  const eaves = [...eaveYs].sort((a, b) => a - b);
  const topEave = eaves.length > 0 ? eaves[0] : ICE.FRONT_Y - ICE.EAVE_DY;
  const topCrest = topEave - FASCIA_H - SNOW_H;
  const roofH = Math.max(0, Math.min(ROOF_MAX_H, (topCrest - 70) * 0.5));
  const roofTop = topCrest - roofH;

  // Everything below sets fill, stroke and line state; hand the context back as we found it.
  ctx.save();

  // Sky: cold and flat while overcast, blue overhead and warm at the horizon once the sun is out.
  const sky = ctx.createLinearGradient(0, 0, 0, Math.max(roofTop, 120));
  sky.addColorStop(0, blend('#6f88a8', '#4a95dc', s));
  sky.addColorStop(1, blend('#c6d2df', '#ffdcae', s));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  drawSunAndCloud(ctx, now, s);
  drawBackdrop(ctx, roofTop + 4, s);

  // Snow-covered roof above the top eave, with a chimney when there is room.
  if (roofH > 0) {
    if (roofH > 40) {
      const cx = 140;
      const cTop = roofTop - 30;
      ctx.fillStyle = '#7d4a3a';
      ctx.fillRect(cx - 16, cTop, 32, roofTop - cTop + 10);
      ctx.strokeStyle = 'rgba(40,16,8,0.45)';
      ctx.lineWidth = 1;
      for (let y = cTop + 8; y < roofTop + 8; y += 8) {
        ctx.beginPath();
        ctx.moveTo(cx - 16, y);
        ctx.lineTo(cx + 16, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#f4f8fc';
      ctx.beginPath();
      ctx.roundRect(cx - 20, cTop - 6, 40, 8, 4);
      ctx.fill();
      // Wood smoke
      for (let i = 0; i < 4; i++) {
        const p = ((now / 2600 + i / 4) % 1 + 1) % 1;
        ctx.fillStyle = `rgba(235,235,240,${0.45 * (1 - p)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.sin(p * 5 + i) * 6 + p * 18, cTop - 10 - p * 50, 6 + p * 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const roofSnow = ctx.createLinearGradient(0, roofTop, 0, topCrest);
    roofSnow.addColorStop(0, blend('#ffffff', '#fffaf0', s));
    roofSnow.addColorStop(1, blend('#b9cbe0', '#dcc9b2', s));
    ctx.fillStyle = roofSnow;
    snowBankPath(ctx, -4, W + 4, topCrest + 4, roofTop, 911);
    ctx.fill();
    // Wind-sculpted drifts across the roof: a blue shadow under a bright lip
    for (let y = roofTop + 18, k = 0; y < topCrest - 6; y += 16, k++) {
      for (const [dy, style] of [[1.5, 'rgba(130,160,200,0.35)'], [0, 'rgba(255,255,255,0.7)']] as const) {
        ctx.strokeStyle = style;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 16) {
          const wy = y + dy + Math.sin(x / 70 + k * 1.7) * 2.5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
    }
  }

  // Log wall from the top eave down to the porch
  const wallTop = topEave - FASCIA_H;
  const wallBottom = ICE.FRONT_Y;
  ctx.fillStyle = '#4b2d18';
  ctx.fillRect(0, wallTop, W, wallBottom - wallTop);
  const LOG = 15;
  for (let y = wallTop, i = 0; y < wallBottom; y += LOG, i++) {
    const log = ctx.createLinearGradient(0, y, 0, y + LOG);
    log.addColorStop(0, '#6e4527');
    log.addColorStop(0.45, '#5a361d');
    log.addColorStop(1, '#3a210f');
    ctx.fillStyle = log;
    ctx.fillRect(0, y + 1, W, LOG - 2);
    // A knot here and there
    ctx.fillStyle = 'rgba(30,14,4,0.45)';
    for (let k = 0; k < 3; k++) {
      const kx = hash01(i * 5 + k) * W;
      ctx.beginPath();
      ctx.ellipse(kx, y + LOG / 2, 3, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Corner posts with the log ends showing
  for (const px of [0, W - 22]) {
    ctx.fillStyle = '#3a200f';
    ctx.fillRect(px, wallTop, 22, wallBottom - wallTop);
    ctx.fillStyle = '#7a5130';
    for (let y = wallTop + LOG / 2; y < wallBottom; y += LOG) {
      ctx.beginPath();
      ctx.arc(px + 11, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Lit windows in each storey, between its eave and the ledge (or porch) below
  for (let i = 0; i < eaves.length; i++) {
    const bandTop = eaves[i];
    const bandBottom = i + 1 < eaves.length ? eaves[i + 1] - FASCIA_H - SNOW_H : ICE.FRONT_Y;
    const bandH = bandBottom - bandTop;
    if (bandH < 50) continue;
    const wh = Math.min(42, bandH * 0.42);
    const ww = wh * 1.2;
    const cy = bandTop + bandH * 0.42;
    for (const [k, wx] of [130, 360, 590].entries()) {
      drawWindow(ctx, wx + (i % 2 === 0 ? 0 : 55), cy, ww, wh, now, i * 3 + k);
    }
  }

  // Porch: snow drifted across the boards at the front
  ctx.fillStyle = '#3a200f';
  ctx.fillRect(0, ICE.FRONT_Y - 6, W, 8);
  const porch = ctx.createLinearGradient(0, ICE.FRONT_Y - 8, 0, H);
  porch.addColorStop(0, blend('#ffffff', '#fffaf0', s));
  porch.addColorStop(1, blend('#bfd2e6', '#e3d4c0', s));
  ctx.fillStyle = porch;
  snowBankPath(ctx, -4, W + 4, H + 2, ICE.FRONT_Y - 4, 503);
  ctx.fill();

  for (let i = 0; i < eaves.length; i++) {
    drawEave(ctx, eaves[i], s, i + 1);
    // Christmas mode: lights strung under the eave; the icicles hang in front of them.
    if (festive) drawLightString(ctx, 8, eaves[i] + 1, W - 8, eaves[i] + 1, 24, now + i * 300);
  }

  // A low winter light on everything once the sun is out
  if (s > 0) {
    ctx.fillStyle = `rgba(255,190,110,${0.07 * s})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/** A bobble hat whose cuff is centred at (0, cuffY) in the current transform. */
function drawHat(ctx: CanvasRenderingContext2D, color: string, cuffY: number, santa = false): void {
  if (santa) {
    // In place of the figure's own hat, so it ducks and tilts with the head.
    drawSantaHat(ctx, 0, cuffY + HAT_CUFF_ABOVE_FACE, FACE_R);
    return;
  }
  const edge = darken(color, 0.45);
  // Crown
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, cuffY + 1, 12, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = darken(color, 0.18);
  ctx.lineWidth = 1.2;
  for (let x = -9; x <= 9; x += 4.5) {
    ctx.beginPath();
    ctx.moveTo(x * 0.6, cuffY - 12);
    ctx.lineTo(x, cuffY + 1);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, cuffY + 1, 12, Math.PI, 0);
  ctx.stroke();
  // Turned-up cuff with a knit rib
  ctx.fillStyle = darken(color, 0.2);
  ctx.beginPath();
  ctx.roundRect(-14, cuffY - 3, 28, 6, 3);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  for (let x = -11; x <= 11; x += 3.5) {
    ctx.beginPath();
    ctx.moveTo(x, cuffY - 2);
    ctx.lineTo(x, cuffY + 2);
    ctx.stroke();
  }
  // Bobble
  ctx.fillStyle = '#f7f3ea';
  ctx.beginPath();
  ctx.arc(0, cuffY - 12, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,90,110,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

/** A mitten at (x, y); `side` is -1 for the left hand, 1 for the right. */
function drawMitten(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, side: number): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = darken(color, 0.45);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x + side * 3.5, y - 2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f7f3ea';
  ctx.fillRect(x - 4, y + 2.6, 8, 2);
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1);
  return `${t}…`;
}

/** flinch 0..1 ducks with arms over the head; cheer is the champion's arms-up pose. */
export interface FigureOptions {
  color: string; initials: string; name: string; avatar: HTMLImageElement | null;
  flinch: number; cheer: boolean; now: number;
  /** Christmas mode: a Santa hat in place of the bobble hat. */
  santaHat?: boolean;
  /** Running: the stride phase in radians (one full stride per 2π). Leave out to stand. */
  stride?: number;
  /** Which way a runner is heading: 1 right, -1 left. */
  facing?: number;
}

/** Face disc centre and radius, at scale 1, relative to the shoulders frame. */
const FACE_Y = -53;
const FACE_R = 13;
/** The hat's cuff sits this far above the face's centre. */
const HAT_CUFF_ABOVE_FACE = 11;

/** One bundled-up participant, standing or running, with boots at (spot.x, spot.footY). */
export function drawFigure(ctx: CanvasRenderingContext2D, spot: DropSpot, o: FigureOptions): void {
  const f = clamp01(o.flinch);
  const edge = darken(o.color, 0.45);

  ctx.save();
  ctx.translate(spot.x, spot.footY);
  ctx.scale(spot.scale, spot.scale);

  // Shadow in the snow
  ctx.fillStyle = 'rgba(40,60,95,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const shiver = f > 0 ? Math.sin(o.now / 28) * f * 1.3 : 0;
  const hop = o.cheer ? -Math.abs(Math.sin(o.now / 150)) * 6 : 0;
  const duck = f * 8;
  const running = o.stride !== undefined;
  const swing = running ? Math.sin(o.stride ?? 0) : 0;
  const dir = (o.facing ?? 1) < 0 ? -1 : 1;
  // Two bounces per stride, one on each footfall.
  const bob = running ? -Math.abs(Math.cos(o.stride ?? 0)) * 2.5 : 0;
  ctx.translate(shiver, hop);

  const legTop = -17 + duck;
  if (running) {
    // One leg reaches ahead as the other trails; the trailing boot kicks up.
    for (const side of [-1, 1]) {
      const reach = swing * side * dir;            // 1 fully ahead, -1 fully behind
      const bx = side * 4 + reach * dir * 9;
      const by = -3 - Math.max(0, -reach) * 6;
      ctx.strokeStyle = '#2e3a4c';
      ctx.lineCap = 'round';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(side * 4, legTop + bob + 2);
      ctx.lineTo(bx, by - 3);
      ctx.stroke();
      ctx.fillStyle = '#2b1d14';
      ctx.beginPath();
      ctx.roundRect(bx - 5 + dir * 1.5, by - 3, 10, 6, 2.5);
      ctx.fill();
    }
  } else {
    // Boots
    ctx.fillStyle = '#2b1d14';
    ctx.beginPath();
    ctx.roundRect(-12, -6, 10, 6, 2.5);
    ctx.roundRect(2, -6, 10, 6, 2.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(-11, -6, 8, 1.5);
    ctx.fillRect(3, -6, 8, 1.5);

    // Snow trousers, bending at the knee as they duck
    ctx.fillStyle = '#2e3a4c';
    ctx.beginPath();
    ctx.roundRect(-9, legTop, 18, -5 - legTop, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, legTop + 2);
    ctx.lineTo(0, -5);
    ctx.stroke();
  }

  // Everything from the waist up drops with the duck, and bounces and leans into a run.
  ctx.translate(0, duck + bob);
  if (running) {
    ctx.translate(0, -16);
    ctx.rotate(dir * 0.1);
    ctx.translate(0, 16);
  }

  // Where the mittens end up
  const wave = o.cheer ? Math.sin(o.now / 110) * 3 : 0;
  const hand = (side: number): [number, number] => {
    if (o.cheer) return [side * (23 + wave * side), -70];
    const restX = side * 19;
    // A runner's arms pump, each opposite its leg.
    const restY = running ? -24 - swing * side * dir * 8 : -18;
    const overX = side * 7;
    const overY = -77;
    return [restX + (overX - restX) * f, restY + (overY - restY) * f];
  };

  // Sleeves sit behind the coat and the face, so the face stays clear when they come up.
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const [hx, hy] = hand(side);
    const sx = side * 12;
    const sy = -36;
    // Raised arms bow well out from the face so they read as arms, not a hood.
    const elbowX = side * (o.cheer ? 22 : 20 + 14 * f);
    const elbowY = (sy + hy) / 2 + 4 * f;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(elbowX, elbowY, hx, hy);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 7.4;
    ctx.stroke();
  }

  // Puffy coat
  ctx.beginPath();
  ctx.roundRect(-15, -40, 30, 26, 9);
  ctx.fillStyle = o.color;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = darken(o.color, 0.22);
  ctx.lineWidth = 1.4;
  for (const qy of [-31, -23]) {
    ctx.beginPath();
    ctx.moveTo(-16, qy);
    ctx.quadraticCurveTo(0, qy + 2.5, 16, qy);
    ctx.stroke();
  }
  ctx.strokeStyle = darken(o.color, 0.32);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.lineTo(0, -14);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.ellipse(-8, -32, 4, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-15, -40, 30, 26, 9);
  ctx.stroke();

  // Scarf, with a tail that stirs in the cold
  const SCARF = '#f4efe4';
  const stripe = darken(o.color, 0.25);
  const sway = Math.sin(o.now / 420) * 1.5 + shiver;
  ctx.fillStyle = SCARF;
  ctx.beginPath();
  ctx.roundRect(4, -40, 7, 17, 2);
  ctx.fill();
  ctx.fillStyle = stripe;
  ctx.fillRect(4, -31, 7, 2.2);
  ctx.strokeStyle = SCARF;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(5.5 + i * 2, -23);
    ctx.lineTo(5.5 + i * 2 + sway * 0.6, -19.5);
    ctx.stroke();
  }
  ctx.fillStyle = SCARF;
  ctx.beginPath();
  ctx.roundRect(-15, -44, 30, 8, 4);
  ctx.fill();
  ctx.fillStyle = stripe;
  ctx.fillRect(-9, -44, 2.2, 8);
  ctx.fillRect(7, -44, 2.2, 8);
  ctx.strokeStyle = 'rgba(80,70,60,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(-15, -44, 30, 8, 4);
  ctx.stroke();

  // Face disc
  const photo = o.avatar && o.avatar.complete && o.avatar.naturalWidth > 0 ? o.avatar : null;
  if (photo) {
    // Black behind it: participant pictures are often cut-outs, and the logs
    // would otherwise show straight through the face.
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(0, FACE_Y, FACE_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, FACE_Y, FACE_R, 0, Math.PI * 2);
    ctx.clip();
    const fit = Math.max((FACE_R * 2) / photo.naturalWidth, (FACE_R * 2) / photo.naturalHeight);
    const w = photo.naturalWidth * fit;
    const h = photo.naturalHeight * fit;
    ctx.drawImage(photo, -w / 2, FACE_Y - h / 2, w, h);
    ctx.restore();
  } else {
    ctx.fillStyle = lighten(o.color, 0.62);
    ctx.beginPath();
    ctx.arc(0, FACE_Y, FACE_R, 0, Math.PI * 2);
    ctx.fill();
    const label = o.initials.slice(0, 3);
    ctx.font = `bold ${label.length > 2 ? 9.5 : 11.5}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = darken(o.color, 0.68);
    ctx.fillText(label, 0, FACE_Y + 2.5);
  }
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, FACE_Y, FACE_R, 0, Math.PI * 2);
  ctx.stroke();

  drawHat(ctx, o.color, FACE_Y - HAT_CUFF_ABOVE_FACE, o.santaHat);

  // Mittens last, so a flinch's hands sit on top of the hat
  for (const side of [-1, 1]) {
    const [hx, hy] = hand(side);
    drawMitten(ctx, o.color, hx, hy, side);
  }
  ctx.restore();

  // Name under the boots, unscaled by the hop or shiver so it stays put.
  const s = spot.scale;
  ctx.save();
  ctx.font = `bold ${11 * s}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const label = fitText(ctx, o.name, 58 * s);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(16,26,46,0.9)';
  ctx.lineWidth = 3 * s;
  ctx.strokeText(label, spot.x, spot.footY + 3 * s);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, spot.x, spot.footY + 3 * s);
  ctx.restore();
}

/** wobble 0..1 from wobbleAt; cracked draws a fracture near the root; melted is a harmless stub. */
export interface IcicleOptions { wobble: number; cracked: boolean; melted: boolean; now: number }

/** The icicle at rest on its eave. tipY overrides the resting tip while it falls. */
export function drawIcicle(ctx: CanvasRenderingContext2D, spot: DropSpot, o: IcicleOptions, tipY?: number): void {
  const s = spot.scale;
  const drop = tipY === undefined ? 0 : tipY - spot.tipY;
  const L = ICE.ICICLE_LEN * (o.melted ? 0.32 : 1);
  const W = ICE.ICICLE_W * (o.melted ? 0.7 : 1);

  ctx.save();
  ctx.translate(spot.x, spot.eaveY + drop);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(o.now / 60) * o.wobble * 0.22);

  // A lumpy taper: wider at the root, the right side carrying a little bulge.
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(-W / 2, 0);
    ctx.quadraticCurveTo(-W * 0.4, L * 0.35, -W * 0.16, L * 0.66);
    ctx.quadraticCurveTo(-W * 0.06, L * 0.88, 0, L);
    ctx.quadraticCurveTo(W * 0.1, L * 0.8, W * 0.2, L * 0.56);
    ctx.quadraticCurveTo(W * 0.42, L * 0.36, W * 0.38, L * 0.18);
    ctx.quadraticCurveTo(W * 0.5, L * 0.08, W / 2, 0);
    ctx.closePath();
  };

  const ice = ctx.createLinearGradient(-W / 2, 0, W / 2, 0);
  ice.addColorStop(0, 'rgba(196,228,255,0.88)');
  ice.addColorStop(0.45, 'rgba(236,248,255,0.8)');
  ice.addColorStop(1, 'rgba(128,182,232,0.9)');
  body();
  ctx.fillStyle = ice;
  ctx.fill();
  ctx.strokeStyle = 'rgba(92,146,204,0.95)';
  ctx.lineWidth = 1.1;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Growth rings near the root
  ctx.save();
  body();
  ctx.clip();
  ctx.strokeStyle = 'rgba(120,170,220,0.4)';
  ctx.lineWidth = 0.8;
  for (const ry of [0.12, 0.24, 0.38]) {
    ctx.beginPath();
    ctx.moveTo(-W / 2, L * ry);
    ctx.quadraticCurveTo(0, L * ry + 2, W / 2, L * ry);
    ctx.stroke();
  }
  ctx.restore();

  // White highlight down the lit side
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-W * 0.24, L * 0.08);
  ctx.quadraticCurveTo(-W * 0.2, L * 0.4, -W * 0.08, L * 0.7);
  ctx.stroke();

  if (o.melted) {
    // A drop of meltwater hanging from the stub
    ctx.fillStyle = 'rgba(170,214,250,0.95)';
    ctx.beginPath();
    ctx.arc(0, L + 2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  if (o.cracked) {
    // A jagged fracture just under the root, dark with a bright lip
    const cy = L * 0.2;
    const jag: readonly (readonly [number, number])[] = [
      [-W * 0.46, cy - 1], [-W * 0.22, cy + 2], [-W * 0.06, cy - 2], [W * 0.12, cy + 2.2], [W * 0.26, cy - 0.8], [W * 0.42, cy + 1.5],
    ];
    ctx.lineJoin = 'miter';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(jag[0][0], jag[0][1] + 1.3);
    for (const [jx, jy] of jag) ctx.lineTo(jx, jy + 1.3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(22,48,88,0.95)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(jag[0][0], jag[0][1]);
    for (const [jx, jy] of jag) ctx.lineTo(jx, jy);
    // A short branch running down
    ctx.moveTo(-W * 0.06, cy - 2);
    ctx.lineTo(-W * 0.02, cy + 6);
    ctx.stroke();
  }

  ctx.restore();
}

/** A falling drop of meltwater centred at (x, y). */
export function drawDrop(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, -4.5);
  ctx.quadraticCurveTo(2.8, -0.6, 2.8, 1.2);
  ctx.arc(0, 1.2, 2.8, 0, Math.PI);
  ctx.quadraticCurveTo(-2.8, -0.6, 0, -4.5);
  ctx.closePath();
  ctx.fillStyle = 'rgba(178,220,255,0.95)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,130,200,0.9)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.arc(-0.9, 0.6, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Shards and a snow burst at the hat line; t is ms since impact. */
export function drawSnowPuff(ctx: CanvasRenderingContext2D, spot: DropSpot, t: number): void {
  const LIFE = ICE_T.puff;
  if (t < 0 || t >= LIFE) return;
  const u = t / LIFE;
  const sec = t / 1000;
  const s = spot.scale;
  const ease = 1 - (1 - u) * (1 - u);

  ctx.save();
  ctx.translate(spot.x, spot.headY);
  ctx.scale(s, s);

  // The main cloud billows up and out from the hat line, then thins away.
  ctx.globalAlpha = Math.min(1, (1 - u) * 1.6);
  const PUFFS = 11;
  for (let i = 0; i < PUFFS; i++) {
    const a = -Math.PI + (i / (PUFFS - 1)) * Math.PI;
    const reach = (14 + hash01(i) * 22) * ease;
    const px = Math.cos(a) * reach * 1.5;
    const py = Math.sin(a) * reach * 0.8 + 10;
    const r = (8 + hash01(i + 20) * 7) * (0.6 + 0.6 * ease);
    ctx.fillStyle = i % 3 === 0 ? '#dce9f6' : '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 14, 22 + 16 * ease, 16 + 8 * ease, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flakes thrown wide that drift back down
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI * (0.1 + 0.8 * hash01(i + 40));
    const v = 60 + hash01(i + 60) * 90;
    const px = Math.cos(a) * v * sec * 1.4;
    const py = Math.sin(a) * v * sec + 140 * sec * sec;
    ctx.beginPath();
    ctx.arc(px, py, 1.4 + hash01(i + 80) * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ice shards spinning off
  ctx.globalAlpha = Math.min(1, (1 - u) * 2);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * (0.08 + 0.84 * (i / 6)) + (hash01(i + 100) - 0.5) * 0.3;
    const v = 120 + hash01(i + 120) * 80;
    const px = Math.cos(a) * v * sec;
    const py = Math.sin(a) * v * sec + 380 * sec * sec;
    const len = 5 + hash01(i + 140) * 5;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a + sec * (6 + i) * (i % 2 === 0 ? 1 : -1));
    ctx.beginPath();
    ctx.moveTo(-len / 2, -1.8);
    ctx.lineTo(len / 2, 0);
    ctx.lineTo(-len / 2, 1.8);
    ctx.closePath();
    ctx.fillStyle = 'rgba(200,232,255,0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,140,205,0.95)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** The snow mound with the participant's hat on top, in `color`. */
export function drawBuried(ctx: CanvasRenderingContext2D, spot: DropSpot, color: string, santaHat = false): void {
  ctx.save();
  ctx.translate(spot.x, spot.footY);
  ctx.scale(spot.scale, spot.scale);

  ctx.fillStyle = 'rgba(40,60,95,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 30, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const LUMPS: readonly (readonly [number, number, number])[] = [
    [-22, -9, 11], [22, -9, 11], [-12, -20, 15], [12, -22, 15], [-2, -36, 16], [8, -42, 11], [-9, -44, 10],
  ];
  const mound = () => {
    ctx.beginPath();
    for (const [lx, ly, lr] of LUMPS) {
      ctx.moveTo(lx + lr, ly);
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    }
    ctx.rect(-32, -12, 64, 12);
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(-40, -80, 80, 80);
  ctx.clip();
  const snow = ctx.createLinearGradient(0, -58, 0, 0);
  snow.addColorStop(0, '#ffffff');
  snow.addColorStop(1, '#c9dbee');
  mound();
  ctx.fillStyle = snow;
  ctx.fill('nonzero');
  // Blue shade on the right of each lump
  ctx.fillStyle = 'rgba(150,182,220,0.35)';
  for (const [lx, ly, lr] of LUMPS) {
    ctx.beginPath();
    ctx.arc(lx + lr * 0.35, ly + lr * 0.2, lr * 0.65, -0.6, 1.9);
    ctx.fill();
  }
  ctx.restore();

  // Shards of the icicle stuck in the snow
  const SHARDS: readonly (readonly [number, number, number])[] = [[-17, -22, -0.5], [15, -14, 0.6], [15, -38, 0.35]];
  for (const [sx, sy, sa] of SHARDS) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(sa);
    ctx.beginPath();
    ctx.moveTo(-2.4, 0);
    ctx.lineTo(0, -8);
    ctx.lineTo(2.4, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(200,232,255,0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,140,205,0.95)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  }

  // The hat, knocked askew on top
  ctx.save();
  ctx.translate(-1, -56);
  ctx.rotate(-0.22);
  drawHat(ctx, color, 0, santaHat);
  ctx.restore();

  // Fresh snow spilling over the hat brim
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-2, -51, 12, 3, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A big "3 / 2 / 1 / SUN'S OUT!" over the lodge. `t` is 0..1 through this label. */
export function drawCountdown(ctx: CanvasRenderingContext2D, label: string, t: number): void {
  const c = clamp01(t);
  // Pops in oversized, settles, then fades toward the next one.
  const pop = 1 + Math.max(0, 1 - c * 4) * 0.5;
  ctx.save();
  ctx.translate(ICE.CANVAS_W / 2, ICE.CANVAS_H / 2 - 40);
  ctx.scale(pop, pop);
  ctx.globalAlpha = Math.min(1, (1 - c) * 2.5);
  let size = label.length > 2 ? 72 : 120;
  ctx.font = `bold ${size}px "Arial Black", system-ui, sans-serif`;
  const maxW = ICE.CANVAS_W * 0.8;
  const w = ctx.measureText(label).width;
  if (w > maxW) {
    size = Math.floor(size * (maxW / w));
    ctx.font = `bold ${size}px "Arial Black", system-ui, sans-serif`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#14304f';
  ctx.lineWidth = size / 11;
  ctx.strokeText(label, 0, 0);
  const fill = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  fill.addColorStop(0, '#ffffff');
  fill.addColorStop(1, '#a9dcff');
  ctx.fillStyle = fill;
  ctx.fillText(label, 0, 0);
  ctx.restore();
}
