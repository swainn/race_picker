/**
 * Shared Christmas-mode canvas decorations. Every festive sprite in every mode
 * is drawn through these helpers so the look stays consistent.
 *
 * Contract for every helper: it wraps its work in ctx.save()/ctx.restore(), so
 * fillStyle, strokeStyle, globalAlpha, lineWidth and the transform come back
 * exactly as the caller left them. shadowBlur is never used (it ignores the
 * canvas transform). Sizes are in canvas units and scale with the arguments,
 * so the same helper reads at a 5 px sprite and a 20 px sprite.
 */

/** Light enough for dark text, used for stripes and baubles. */
export const FESTIVE_COLORS = ['#E8505B', '#5FBF7A', '#F4F1E6', '#F2C94C'] as const;

/** Cycles FESTIVE_COLORS; safe for negative i. */
export function festiveColor(i: number): string {
  const n = FESTIVE_COLORS.length;
  return FESTIVE_COLORS[((Math.trunc(i) % n) + n) % n];
}

const HAT_RED = '#D62839';
const HAT_RED_DARK = '#8E1B26';
const SNOW_WHITE = '#F7F8F4';
const SOFT_OUTLINE = 'rgba(40, 30, 30, 0.35)';

/** Fixed integer hash of (i, salt) mapped to [0, 1). Same input, same output. */
function hash01(i: number, salt: number): number {
  let h = (Math.trunc(i) ^ salt) | 0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/**
 * A Santa hat sitting on a round head: (cx, cy) is the head's centre and r its
 * radius. The brim spans the top of the head; the tip flops to the right, or
 * to the left when `flip` is true. Everything scales with r.
 */
export function drawSantaHat(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  flip = false,
): void {
  if (!(r > 0)) return;
  const dir = flip ? -1 : 1;
  // Outlines keep the hat legible on light and dark sprites alike; never thinner
  // than half a pixel so a 5 px hat still has an edge.
  const line = Math.max(0.5, r * 0.07);

  const brimW = 2.1 * r;
  const brimH = 0.45 * r;
  const brimCy = cy - 0.8 * r;
  const brimTop = brimCy - brimH / 2;
  const tipX = cx + dir * 0.9 * r;
  const tipY = cy - 2.1 * r;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineWidth = line;

  // Cone: from the brim's top corners up to a tip that flops to one side. The
  // trailing edge bulges up and over; the leading edge curves in under the
  // tip, which is what makes it read as soft cloth rather than a party hat.
  const backX = cx - dir * (brimW / 2);
  const frontX = cx + dir * (brimW / 2);
  ctx.beginPath();
  ctx.moveTo(backX, brimTop);
  ctx.quadraticCurveTo(cx - dir * 0.35 * r, cy - 2.65 * r, tipX, tipY);
  ctx.quadraticCurveTo(cx + dir * 0.4 * r, cy - 1.65 * r, frontX, brimTop);
  ctx.closePath();
  ctx.fillStyle = HAT_RED;
  ctx.fill();
  ctx.strokeStyle = HAT_RED_DARK;
  ctx.stroke();

  // Brim: a white rounded rect across the top of the head.
  ctx.beginPath();
  ctx.roundRect(cx - brimW / 2, brimTop, brimW, brimH, brimH / 2);
  ctx.fillStyle = SNOW_WHITE;
  ctx.fill();
  ctx.strokeStyle = SOFT_OUTLINE;
  ctx.stroke();

  // Pom-pom on the tip.
  ctx.beginPath();
  ctx.arc(tipX, tipY, 0.32 * r, 0, Math.PI * 2);
  ctx.fillStyle = SNOW_WHITE;
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/** A glass bauble with a cap and a highlight, centred on (x, y). */
export function drawBauble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
): void {
  if (!(r > 0)) return;
  ctx.save();
  ctx.lineWidth = Math.max(0.5, r * 0.12);

  // Hanging loop, then the metal cap, so the ball overlaps the cap's bottom.
  const capW = r * 0.6;
  const capH = r * 0.35;
  const capTop = y - r - capH * 0.6;
  ctx.beginPath();
  ctx.arc(x, capTop, r * 0.22, Math.PI, 0);
  ctx.strokeStyle = '#B8B2A0';
  ctx.stroke();
  ctx.fillStyle = '#D9C27A';
  ctx.fillRect(x - capW / 2, capTop, capW, capH);

  // Ball.
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = Math.max(0.5, r * 0.08);
  ctx.stroke();

  // Highlight: a soft white glint up and to the left.
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.38, r * 0.28, r * 0.17, -Math.PI / 4, 0, Math.PI * 2);
  ctx.globalAlpha *= 0.7;
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.restore();
}

/** A lumpy white drift lying on top of a horizontal edge from x to x + w at y. */
export function drawSnowCap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  depth = 6,
): void {
  if (!(w > 0) || !(depth > 0)) return;
  const lumps = Math.max(1, Math.round(w / (depth * 3)));
  const step = w / lumps;
  const overhang = depth * 0.3;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + overhang);
  ctx.lineTo(x, y);
  for (let i = 0; i < lumps; i++) {
    const x0 = x + i * step;
    // A quadratic's peak is half its control point's offset, so 1.2–2.0 ×
    // depth here gives lumps 0.6–1.0 × depth tall.
    const lift = depth * (1.2 + 0.8 * hash01(i, 0x51ed27));
    ctx.quadraticCurveTo(x0 + step / 2, y - lift, x0 + step, y);
  }
  ctx.lineTo(x + w, y + overhang);
  // Underside: a gentle scallop hanging just over the edge.
  for (let i = lumps - 1; i >= 0; i--) {
    const x0 = x + i * step;
    ctx.quadraticCurveTo(x0 + step / 2, y + overhang * 2, x0, y + overhang);
  }
  ctx.closePath();
  ctx.fillStyle = SNOW_WHITE;
  ctx.fill();
  ctx.lineWidth = Math.max(0.5, depth * 0.08);
  ctx.strokeStyle = 'rgba(150, 175, 205, 0.6)';
  ctx.stroke();
  ctx.restore();
}

/** Bulbs along the straight line (x1, y1) → (x2, y2), twinkling with `now` (ms). */
export function drawLightString(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  count: number,
  now: number,
): void {
  const n = Math.floor(count);
  if (!(n > 0)) return;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  // Bulbs hang off the wire on the side below it (perpendicular, pointing
  // down-screen for a left-to-right line).
  const nx = len > 0 ? -dy / len : 0;
  const ny = len > 0 ? dx / len : 1;
  const hangX = ny >= 0 ? nx : -nx;
  const hangY = ny >= 0 ? ny : -ny;
  const spacing = len / n;
  const bulbR = Math.min(5, Math.max(1.5, spacing * 0.18));

  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = '#1E3A23';
  ctx.lineWidth = Math.max(1, bulbR * 0.3);
  ctx.stroke();

  const baseAlpha = ctx.globalAlpha;
  const t = now / 1000;
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n;
    const bx = x1 + dx * f + hangX * bulbR * 1.1;
    const by = y1 + dy * f + hangY * bulbR * 1.1;
    const color = festiveColor(i);
    // Each bulb twinkles on its own phase and rate.
    const rate = 1.6 + 1.4 * hash01(i, 0x2b7e15);
    const glow = 0.5 + 0.5 * Math.sin(t * rate * Math.PI * 2 + hash01(i, 0x9e3779) * Math.PI * 2);

    // Halo instead of shadowBlur.
    ctx.globalAlpha = baseAlpha * 0.25 * glow;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(bx, by, bulbR * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = baseAlpha * (0.55 + 0.45 * glow);
    ctx.beginPath();
    ctx.arc(bx, by, bulbR, 0, Math.PI * 2);
    ctx.fill();

    // Socket where the bulb meets the wire.
    ctx.globalAlpha = baseAlpha;
    ctx.fillStyle = '#2C4A31';
    ctx.beginPath();
    ctx.arc(bx - hangX * bulbR * 0.9, by - hangY * bulbR * 0.9, bulbR * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Twinkling bulbs centred on the line (x1, y1) → (x2, y2), one every `spacing`
 * px measured from the start, so a line that grows at its far end keeps the
 * bulbs it already has. `seed` shifts the colours and twinkle so neighbouring
 * lines differ; `r` is the bulb radius. No wire is drawn: the caller's own
 * line is the wire.
 */
export function drawBulbsAlong(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  spacing: number,
  now: number,
  seed = 0,
  r = 2,
): void {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (!(spacing > 0) || !(r > 0) || !(len >= spacing / 2)) return;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  ctx.save();
  const baseAlpha = ctx.globalAlpha;
  const t = now / 1000;
  for (let i = 0, d = spacing / 2; d <= len; i++, d += spacing) {
    const k = i + Math.trunc(seed) * 7;
    const bx = x1 + ux * d;
    const by = y1 + uy * d;
    const rate = 1.2 + 1.2 * hash01(k, 0x2b7e15);
    const glow = 0.5 + 0.5 * Math.sin(t * rate * Math.PI * 2 + hash01(k, 0x9e3779) * Math.PI * 2);
    ctx.fillStyle = festiveColor(k);
    // Halo instead of shadowBlur.
    ctx.globalAlpha = baseAlpha * 0.28 * glow;
    ctx.beginPath();
    ctx.arc(bx, by, r * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = baseAlpha * (0.6 + 0.4 * glow);
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A six-armed snowflake of radius `r` centred on (x, y), turned by `spin` radians. */
export function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  spin = 0,
): void {
  if (!(r > 0)) return;
  ctx.save();
  ctx.strokeStyle = SNOW_WHITE;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(0.6, r * 0.22);
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = spin + (k * Math.PI) / 3;
    const cx = Math.cos(a) * r;
    const cy = Math.sin(a) * r;
    ctx.moveTo(x - cx, y - cy);
    ctx.lineTo(x + cx, y + cy);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * A candy-cane bar from (x1, y1) to (x2, y2), `width` px thick: white with
 * slanted red stripes.
 */
export function drawCandyStripe(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
): void {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (!(len > 0) || !(width > 0)) return;
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(Math.atan2(y2 - y1, x2 - x1));
  ctx.fillStyle = SNOW_WHITE;
  ctx.fillRect(0, -width / 2, len, width);
  ctx.fillStyle = HAT_RED;
  const pitch = width * 1.6;
  for (let s = 0; s < len; s += pitch) {
    const e = Math.min(len, s + pitch / 2);
    ctx.beginPath();
    ctx.moveTo(s, width / 2);
    ctx.lineTo(e, width / 2);
    ctx.lineTo(Math.min(len, e + width * 0.6), -width / 2);
    ctx.lineTo(Math.min(len, s + width * 0.6), -width / 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = SOFT_OUTLINE;
  ctx.lineWidth = Math.max(0.5, width * 0.12);
  ctx.strokeRect(0, -width / 2, len, width);
  ctx.restore();
}

export interface Flake { x: number; y: number; r: number; alpha: number }

const SWAY_PX = 12;

/** Where flake `i` is at time `now` (ms) in a w × h box. Stateless and deterministic. */
export function snowflakeAt(i: number, now: number, w: number, h: number): Flake {
  const r = 1 + 1.6 * hash01(i, 0x1b873593);
  const alpha = 0.35 + 0.5 * hash01(i, 0x68e31da4);
  const speed = 18 + 28 * hash01(i, 0x3c6ef372); // px/s
  const startY = hash01(i, 0x27d4eb2f);
  const homeX = hash01(i, 0x165667b1);
  const swayPhase = hash01(i, 0x5bd1e995) * Math.PI * 2;
  const swayRate = 0.3 + 0.4 * hash01(i, 0x2545f491); // sways per second

  const t = now / 1000;
  const span = h + 2 * r;
  const fallen = startY * span + speed * t;
  // Wrap into [0, span), then shift up by r so a flake enters fully above the
  // top edge and leaves fully below the bottom one.
  const y = (((fallen % span) + span) % span) - r;

  const swayed = homeX * w + SWAY_PX * Math.sin(t * swayRate * Math.PI * 2 + swayPhase);
  let x = ((swayed % w) + w) % w;
  if (!(x < w)) x = 0; // float rounding of a tiny negative can land exactly on w

  return { x, y, r, alpha };
}

/** Paint `count` flakes from snowflakeAt. */
export function drawSnowfall(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  now: number,
  count = 40,
): void {
  if (!(w > 0) || !(h > 0)) return;
  ctx.save();
  const baseAlpha = ctx.globalAlpha;
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < count; i++) {
    const f = snowflakeAt(i, now, w, h);
    ctx.globalAlpha = baseAlpha * f.alpha;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
