import { RINK } from './curlingEngine';
import { drawLightString, drawSantaHat } from '../../../utils/festiveDraw';

/**
 * Canvas drawing for Penguin Curling, seen from straight above. Everything
 * here is pure painting: the caller decides where things are and what state
 * they are in. Nothing uses `shadowBlur`, so nothing needs the canvas scale.
 */

const TAU = Math.PI * 2;
const W = RINK.CANVAS_W;
const H = RINK.CANVAS_H;
const SHEET_W = RINK.R - RINK.L;
const SHEET_H = RINK.B - RINK.T;

/** Height of the title strip across the top of the canvas. */
const TITLE_H = 60;
/** Radius of the face disc (photo or initials) on a penguin's back. */
const FACE_R = 8;
/** The face disc sits this far behind the penguin's centre, leaving room for the head. */
const FACE_BACK = 2.5;
/** Radius of the white button at the centre of the house. */
const BUTTON_R = 6;
/** Name labels sit this far below the penguin's centre, clear of the body and the face disc. */
const LABEL_DY = 19;
const LABEL_MAX = 9;

const ICE_LINE = 'rgba(28,62,104,0.45)';
const FLAKE_EDGE = 'rgba(96,140,190,0.6)';

function parseHex(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function darken(hex: string, amount: number): string {
  const [r, g, b] = parseHex(hex).map((c) => Math.round(c * (1 - amount)));
  return `rgb(${r},${g},${b})`;
}

/** Ink that stays readable on top of `hex`: near-black on light colours, white on dark ones. */
function inkOn(hex: string): string {
  const [r, g, b] = parseHex(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#13202e' : '#ffffff';
}

/** A stable 0..1 value per index, so scenery does not reshuffle every frame. */
function scatter(i: number, salt: number): number {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Frozen-in pebble on the sheet: a light and a dark speckle per spot. */
const PEBBLE = Array.from({ length: 420 }, (_, i) => ({
  x: RINK.L + 3 + scatter(i, 1) * (SHEET_W - 6),
  y: RINK.T + 3 + scatter(i, 2) * (SHEET_H - 6),
  s: 0.8 + scatter(i, 3) * 1.1,
  light: scatter(i, 4) < 0.6,
}));

/** Dimples in the snowbanks, kept off the sheet. */
const DIMPLES = Array.from({ length: 160 }, (_, i) => ({
  x: scatter(i, 5) * W,
  y: TITLE_H * 0.5 + scatter(i, 6) * (H - TITLE_H * 0.5),
  r: 1.5 + scatter(i, 7) * 2.5,
})).filter((d) => d.x < RINK.L - 4 || d.x > RINK.R + 4 || d.y < RINK.T - 6 || d.y > RINK.B + 4);

interface Lump { x: number; y: number; r: number }

/** Rounded mounds of snow along each bank, reaching no more than ~4 px onto the ice. */
const LUMPS: Lump[] = (() => {
  const out: Lump[] = [];
  let i = 0;
  const along = (from: number, to: number, place: (p: number, r: number, j: number) => Lump) => {
    for (let p = from; p <= to; p += 15) {
      const r = 9 + scatter(i, 8) * 5;
      out.push(place(p + (scatter(i, 9) - 0.5) * 6, r, scatter(i, 10)));
      i++;
    }
  };
  along(0, W, (x, r, j) => ({ x, y: RINK.T - r + 3 + j * 1.5, r }));
  along(0, W, (x, r, j) => ({ x, y: RINK.B + r - 3 - j * 1.5, r }));
  along(RINK.T, RINK.B, (y, r, j) => ({ x: RINK.L - r + 3 + j * 1.5, y, r }));
  along(RINK.T, RINK.B, (y, r, j) => ({ x: RINK.R + r - 3 - j * 1.5, y, r }));
  return out;
})();

/** Falling snow: start spot, fall speed (px/ms), sway and size. */
const FLAKES = Array.from({ length: 22 }, (_, i) => ({
  x: scatter(i, 11) * W,
  y: scatter(i, 12) * H,
  fall: 0.012 + scatter(i, 13) * 0.02,
  sway: 6 + scatter(i, 14) * 12,
  phase: scatter(i, 15) * TAU,
  r: 1.4 + scatter(i, 16) * 2.6,
}));

/** A six-armed snowflake, or a dot when it is too small for arms. */
function drawFlake(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, spin: number): void {
  if (r < 2.4) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = FLAKE_EDGE;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.7, 0, TAU);
    ctx.fill();
    ctx.stroke();
    return;
  }
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = spin + (k * Math.PI) / 3;
    ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = FLAKE_EDGE;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.lineCap = 'butt';
}

function drawHouse(ctx: CanvasRenderingContext2D): void {
  const bx = RINK.BUTTON_X;
  const by = RINK.BUTTON_Y;
  const rings: [number, string][] = [
    [RINK.HOUSE_R, '#2c6cc6'],
    [RINK.HOUSE_R * 0.62, '#fbfdff'],
    [RINK.HOUSE_R * 0.28, '#d5363c'],
    [BUTTON_R, '#ffffff'],
  ];
  for (const [r, fill] of rings) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,50,90,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawSheetLines(ctx: CanvasRenderingContext2D): void {
  ctx.strokeStyle = ICE_LINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  // Centre line, the length of the sheet through the button
  ctx.moveTo(RINK.L + 8, RINK.BUTTON_Y);
  ctx.lineTo(RINK.R - 8, RINK.BUTTON_Y);
  // Tee line, across the sheet through the button
  ctx.moveTo(RINK.BUTTON_X, RINK.T + 8);
  ctx.lineTo(RINK.BUTTON_X, RINK.B - 8);
  ctx.stroke();

  // Hog line
  ctx.strokeStyle = 'rgba(200,44,52,0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(RINK.HOG_X, RINK.T + 4);
  ctx.lineTo(RINK.HOG_X, RINK.B - 4);
  ctx.stroke();
}

function drawTitle(ctx: CanvasRenderingContext2D): void {
  const bw = 340;
  const bx = (W - bw) / 2;
  const by = 9;
  const bh = 42;

  ctx.fillStyle = 'rgba(30,70,120,0.22)';
  ctx.beginPath();
  ctx.roundRect(bx + 2, by + 3, bw, bh, 10);
  ctx.fill();
  const sign = ctx.createLinearGradient(0, by, 0, by + bh);
  sign.addColorStop(0, '#2f6fbe');
  sign.addColorStop(1, '#1b4b88');
  ctx.fillStyle = sign;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.strokeStyle = '#bfe0ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx + 4, by + 4, bw - 8, bh - 8, 7);
  ctx.stroke();

  // Snow settled along the top of the sign
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 12; i++) {
    const x = bx + 10 + (i / 11) * (bw - 20);
    ctx.beginPath();
    ctx.arc(x, by + 1, 4 + scatter(i, 17) * 4, Math.PI, TAU);
    ctx.fill();
  }

  ctx.font = 'bold 24px "Arial Black", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0f2d55';
  ctx.lineWidth = 4;
  ctx.strokeText('PENGUIN CURLING', W / 2, by + bh / 2 + 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('PENGUIN CURLING', W / 2, by + bh / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'miter';

  drawFlake(ctx, bx - 22, by + bh / 2, 9, 0.2);
  drawFlake(ctx, bx + bw + 22, by + bh / 2, 9, -0.2);
}

/** Snowbanks, the sheet of ice with its house and lines, the title and falling snow. */
export function drawRink(ctx: CanvasRenderingContext2D, now: number, festive = false): void {
  // Snow everywhere; the sheet is laid on top
  const snow = ctx.createLinearGradient(0, 0, 0, H);
  snow.addColorStop(0, '#f6f9fd');
  snow.addColorStop(1, '#e3edf7');
  ctx.fillStyle = snow;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(150,180,215,0.35)';
  ctx.beginPath();
  for (const d of DIMPLES) {
    ctx.moveTo(d.x + d.r, d.y);
    ctx.ellipse(d.x, d.y, d.r, d.r * 0.6, 0, 0, TAU);
  }
  ctx.fill();

  // The sheet
  const ice = ctx.createLinearGradient(RINK.L, 0, RINK.R, 0);
  ice.addColorStop(0, '#e7f2fa');
  ice.addColorStop(1, '#d9eaf6');
  ctx.fillStyle = ice;
  ctx.fillRect(RINK.L, RINK.T, SHEET_W, SHEET_H);

  ctx.save();
  ctx.beginPath();
  ctx.rect(RINK.L, RINK.T, SHEET_W, SHEET_H);
  ctx.clip();
  // A couple of long glints across the ice
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (const [x0, w] of [[150, 46], [330, 22], [610, 34]] as const) {
    ctx.beginPath();
    ctx.moveTo(x0, RINK.T);
    ctx.lineTo(x0 + w, RINK.T);
    ctx.lineTo(x0 + w - 120, RINK.B);
    ctx.lineTo(x0 - 120, RINK.B);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  drawHouse(ctx);
  drawSheetLines(ctx);

  // Pebble over the paint, so the rings read as frozen under the ice
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  for (const p of PEBBLE) if (p.light) ctx.rect(p.x, p.y, p.s, p.s);
  ctx.fill();
  ctx.fillStyle = 'rgba(70,110,160,0.16)';
  ctx.beginPath();
  for (const p of PEBBLE) if (!p.light) ctx.rect(p.x, p.y, p.s, p.s);
  ctx.fill();

  // Soft shade on the ice where it meets the banks
  const SHADE = 12;
  const shade = (x0: number, y0: number, x1: number, y1: number) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(70,110,160,0.22)');
    g.addColorStop(1, 'rgba(70,110,160,0)');
    return g;
  };
  ctx.fillStyle = shade(0, RINK.T, 0, RINK.T + SHADE);
  ctx.fillRect(RINK.L, RINK.T, SHEET_W, SHADE);
  ctx.fillStyle = shade(0, RINK.B, 0, RINK.B - SHADE);
  ctx.fillRect(RINK.L, RINK.B - SHADE, SHEET_W, SHADE);
  ctx.fillStyle = shade(RINK.L, 0, RINK.L + SHADE, 0);
  ctx.fillRect(RINK.L, RINK.T, SHADE, SHEET_H);
  ctx.fillStyle = shade(RINK.R, 0, RINK.R - SHADE, 0);
  ctx.fillRect(RINK.R - SHADE, RINK.T, SHADE, SHEET_H);

  // The banks: a blue-grey underside, then the white mound over it
  ctx.fillStyle = '#c9d9ea';
  ctx.beginPath();
  for (const l of LUMPS) {
    ctx.moveTo(l.x + 1.5 + l.r, l.y + 2);
    ctx.arc(l.x + 1.5, l.y + 2, l.r, 0, TAU);
  }
  ctx.fill();
  ctx.fillStyle = '#fbfdff';
  ctx.beginPath();
  for (const l of LUMPS) {
    ctx.moveTo(l.x + l.r, l.y);
    ctx.arc(l.x, l.y, l.r, 0, TAU);
  }
  ctx.fill();

  // Christmas mode: lights strung along the far bank (the near one carries the caption).
  if (festive) drawLightString(ctx, RINK.L + 8, RINK.T - 5, RINK.R - 8, RINK.T - 5, 22, now);

  drawTitle(ctx);

  for (const f of FLAKES) {
    const span = H + 20;
    const y = (((f.y + now * f.fall) % span) + span) % span - 10;
    const x = (((f.x + now * 0.006 + Math.sin(now / 1600 + f.phase) * f.sway) % W) + W) % W;
    drawFlake(ctx, x, y, f.r, now / 2400 + f.phase);
  }
}

export interface PenguinOptions {
  color: string;
  initials: string;
  avatar: HTMLImageElement | null;
  /** Radians; the beak points this way. */
  heading: number;
  /** Belly-sliding: flippers back, speed streaks. */
  sliding: boolean;
  /** Radians added to heading while knocked. */
  spin: number;
  /** The pick, flippers up. */
  cheering: boolean;
  /** Clock in milliseconds. */
  now: number;
  /** Christmas mode: a Santa hat on the face disc. */
  hat?: boolean;
}

/** One flipper, from a shoulder at (`px`, `py`), pointing along `a` (radians, penguin frame). */
function drawFlipper(ctx: CanvasRenderingContext2D, px: number, py: number, a: number): void {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(a);
  ctx.fillStyle = '#232938';
  ctx.beginPath();
  ctx.ellipse(6, 0, 7.5, 2.8, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/**
 * A penguin seen from above, centred on (`x`, `y`) and pointing along
 * `heading + spin`. The face disc on its back stays upright so a photo or
 * initials read whichever way the penguin is facing.
 */
export function drawPenguin(ctx: CanvasRenderingContext2D, x: number, y: number, o: PenguinOptions): void {
  const R = RINK.PENGUIN_R;
  const hop = o.cheering ? 1 + 0.08 * Math.abs(Math.sin(o.now / 130)) : 1;

  // Shadow on the ice
  ctx.fillStyle = 'rgba(30,70,115,0.2)';
  ctx.beginPath();
  ctx.ellipse(x + 1.5, y + 2.5, R * hop, (R - 1.5) * hop, 0, 0, TAU);
  ctx.fill();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(o.heading + o.spin);
  ctx.scale(hop, hop);

  // Speed streaks in the ice behind a sliding penguin
  if (o.sliding) {
    ctx.strokeStyle = 'rgba(95,145,200,0.55)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const k of [-7, 0, 7]) {
      const len = 10 + 8 * (0.5 + 0.5 * Math.sin(o.now / 55 + k));
      ctx.moveTo(-R - 4, k);
      ctx.lineTo(-R - 4 - len, k);
    }
    ctx.stroke();
    ctx.lineCap = 'butt';
  }

  // Feet: planted behind the body, or trailing when it slides on its belly
  ctx.fillStyle = '#f29a1d';
  ctx.strokeStyle = '#b9650b';
  ctx.lineWidth = 0.8;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    if (o.sliding) ctx.ellipse(-15.5, side * 3.6, 4.4, 2.3, 0, 0, TAU);
    else ctx.ellipse(-12.5, side * 6.5, 4.2, 2.8, side * -0.35, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }

  // Flippers: swept flat along the flanks when sliding, flapping out when cheering
  const idle = Math.sin(o.now / 420 + x * 0.1) * 0.08;
  for (const side of [-1, 1]) {
    let a: number;
    if (o.cheering) a = Math.PI / 2 - 0.35 + 0.45 * Math.sin(o.now / 85);
    else if (o.sliding) a = Math.PI - 0.18;
    else a = Math.PI - 0.75 + idle;
    drawFlipper(ctx, 1.5, side * 10.5, side * a);
  }

  // Body
  const body = ctx.createRadialGradient(-5, -4, 1, -1, 0, 13.5);
  body.addColorStop(0, '#3e475d');
  body.addColorStop(1, '#151923');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(-1, 0, 13, 11.8, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Back panel in the participant's colour
  ctx.fillStyle = o.color;
  ctx.beginPath();
  ctx.ellipse(-3, 0, 9.8, 9.6, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = darken(o.color, 0.4);
  ctx.lineWidth = 1;
  ctx.stroke();

  // Head, eyes and beak at the front
  ctx.fillStyle = '#1b202b';
  ctx.beginPath();
  ctx.arc(9, 0, 5.8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(10.8, side * 3.4, 1.05, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#f29a1d';
  ctx.strokeStyle = '#b9650b';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(13.6, -2.2);
  ctx.lineTo(18.6, 0);
  ctx.lineTo(13.6, 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // The face disc, unrotated
  const fr = FACE_R * hop;
  const fx = x - Math.cos(o.heading + o.spin) * FACE_BACK * hop;
  const fy = y - Math.sin(o.heading + o.spin) * FACE_BACK * hop;
  const photo = o.avatar && o.avatar.complete && o.avatar.naturalWidth > 0 ? o.avatar : null;
  if (photo) {
    // A black disc behind it: participant pictures are cut-outs, and the
    // panel would otherwise show straight through the face.
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, TAU);
    ctx.clip();
    const fit = Math.max((fr * 2) / photo.naturalWidth, (fr * 2) / photo.naturalHeight);
    const w = photo.naturalWidth * fit;
    const h = photo.naturalHeight * fit;
    ctx.drawImage(photo, fx - w / 2, fy - h / 2, w, h);
    ctx.restore();
  } else {
    // The same colour as the panel, so the initials never sit on the black head.
    ctx.fillStyle = o.color;
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, TAU);
    ctx.fill();
    const text = o.initials.slice(0, 3);
    ctx.font = `bold ${text.length >= 3 ? 7 : 8.5}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = inkOn(o.color);
    ctx.fillText(text, fx, fy + 0.5);
    ctx.textBaseline = 'alphabetic';
  }
  // Upright like the disc it sits on, whichever way the penguin points.
  if (o.hat) drawSantaHat(ctx, fx, fy, fr);
}

/**
 * A name under a penguin, gold for the pick. Draw after every body so none
 * covers a name. `maxWidth` shortens the name further, with an ellipsis, until
 * it fits (the queue's columns are only so wide).
 */
export function drawNameLabel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  name: string,
  highlight: boolean,
  maxWidth = Infinity
): void {
  ctx.font = 'bold 9px system-ui, sans-serif';
  const chars = Array.from(name);
  let keep = chars.length > LABEL_MAX ? LABEL_MAX - 1 : chars.length;
  let label = keep < chars.length ? chars.slice(0, keep).join('') + '…' : name;
  while (keep > 1 && ctx.measureText(label).width > maxWidth) {
    keep--;
    label = chars.slice(0, keep).join('') + '…';
  }
  const ly = y + LABEL_DY;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(10,24,44,0.88)';
  ctx.strokeText(label, x, ly);
  ctx.fillStyle = highlight ? '#ffd34a' : '#ffffff';
  ctx.fillText(label, x, ly);
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'miter';
}

/** The burst where one penguin bonks another. `t` runs 0..1 over its life. */
export function drawBonk(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const u = Math.max(0, Math.min(1, t));
  if (u >= 1) return;
  const grow = 1 - (1 - u) * (1 - u);
  const alpha = 1 - u;
  const outer = 8 + 16 * grow;
  const inner = outer * 0.45;
  const POINTS = 8;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(u * 0.6);
  ctx.beginPath();
  for (let i = 0; i < POINTS * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / POINTS;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(52,110,180,${0.85 * alpha})`;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.fill();

  // Chips of ice thrown clear of the star
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.strokeStyle = `rgba(52,110,180,${0.7 * alpha})`;
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + Math.PI / 6;
    const d = outer + 2 + 8 * grow;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 1.8 * (1 - u * 0.5), 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/** The measuring ring around the button: dashed while it grows, solid gold once it lands on the pick. */
export function drawMeasure(ctx: CanvasRenderingContext2D, radius: number, locked: boolean): void {
  if (radius <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(RINK.BUTTON_X, RINK.BUTTON_Y, radius, 0, TAU);
  if (locked) {
    ctx.strokeStyle = '#6b4a00';
    ctx.lineWidth = 5.5;
    ctx.stroke();
    ctx.strokeStyle = '#ffcc33';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.strokeStyle = '#173f73';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}
