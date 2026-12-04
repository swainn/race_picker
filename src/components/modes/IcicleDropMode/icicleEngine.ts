import { shuffle } from '../../../utils/array';
import type { Entry } from '../../../types';

export const ICE = {
  CANVAS_W: 720, CANVAS_H: 560,
  LINE_L: 50, LINE_R: 670,     // strip the figures may occupy
  FRONT_Y: 506,                // boots line of the front (porch) row
  ROW_GAP: 150,                // vertical gap between tiers
  ROOF_MIN_Y: 90,              // no eave may sit above this line
  FIGURE_W: 54, FIGURE_H: 78,  // at scale 1; FIGURE_H is boots to top of hat
  EAVE_DY: 130,                // eave line above the boots, at scale 1
  ICICLE_LEN: 34, ICICLE_W: 14,
  MIN_CLEARANCE: 12,           // least gap between an icicle tip and the hat below it
  MAX_PER_ROW: 10,
} as const;

/** Beats of a round in ms, before the speed multiplier. */
export const ICE_T = { countdown: 900, melt: 7000, fall: 480, puff: 900, done: 500 } as const;

/** One participant's place. The icicle hangs at the same `x`, so it is directly overhead by construction. */
export interface DropSpot {
  x: number;
  footY: number;   // boots
  headY: number;   // top of the hat: footY - FIGURE_H * scale
  eaveY: number;   // where the icicle is rooted: footY - EAVE_DY * scale
  tipY: number;    // resting icicle tip: eaveY + ICICLE_LEN * scale
  row: number;     // 0 is the back (highest) tier
  scale: number;   // 1 - fromFront * 0.1
}

/** How many tiers a given crowd needs. */
export function rowsFor(count: number): number {
  if (count <= 0) return 0;
  return Math.ceil(count / ICE.MAX_PER_ROW);
}

/** Place everyone along the eaves, front tier lowest. Row 0 is the back tier. */
export function layoutSpots(count: number): DropSpot[] {
  if (count <= 0) return [];
  const rows = rowsFor(count);
  const perRow = Math.ceil(count / rows);
  const span = ICE.LINE_R - ICE.LINE_L;

  const spots: DropSpot[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / perRow);
    const inRow = i % perRow;
    // The last row can be short; spread whatever it holds along the full strip.
    const rowCount = Math.min(perRow, count - row * perRow);
    const step = span / rowCount;
    const fromFront = rows - 1 - row;
    const scale = 1 - fromFront * 0.1;
    const footY = ICE.FRONT_Y - fromFront * ICE.ROW_GAP;
    const eaveY = footY - ICE.EAVE_DY * scale;
    spots.push({
      x: ICE.LINE_L + step * (inRow + 0.5),
      footY,
      headY: footY - ICE.FIGURE_H * scale,
      eaveY,
      tipY: eaveY + ICE.ICICLE_LEN * scale,
      row,
      scale,
    });
  }
  return spots;
}

/** The participant whose icicle will fall. Uniform over everyone. */
export function pickDropped(entries: Entry[]): Entry {
  return shuffle(entries)[0];
}

/** y of the falling icicle's tip, u in [0, 1] through the fall beat. */
export function fallTipY(spot: DropSpot, u: number): number {
  if (u >= 1) return spot.headY;
  const c = Math.max(0, u);
  return spot.tipY + (spot.headY - spot.tipY) * c * c;
}

export const MAX_FAKE_OUTS = 4;
/** How long a crack's shake lasts, in normalized time. No gap in a script is shorter. */
export const CRACK_SPAN = 0.06;
/** Each gap is the one before it times a ratio drawn once per round from this range. */
export const GAP_RATIO = { MIN: 0.68, MAX: 0.82 } as const;
/** Fraction of full wobble for an icicle that is not cracking: BASE at t = 0, PEAK at t = 1. */
export const WOBBLE = { BASE: 0.08, PEAK: 0.4 } as const;
/** Drips per whole melt beat; an icicle that has cracked drips CRACK_BOOST times faster. */
export const DRIP = { MIN: 4, MAX: 40, CRACK_BOOST: 1.4 } as const;

export type MeltKind = 'crack' | 'fall';
export interface MeltEvent { idx: number; at: number; kind: MeltKind }

/** Cracks before the drop: min(count - 1, MAX_FAKE_OUTS), and 0 for count <= 1. */
export function fakeOutsFor(count: number): number {
  if (count <= 1) return 0;
  return Math.min(count - 1, MAX_FAKE_OUTS);
}

/** The round's script, in order. Empty for count <= 1: nothing falls on a lone survivor. */
export function planMelt(count: number, chosenIdx: number, rand: () => number = Math.random): MeltEvent[] {
  if (count <= 1) return [];
  const cracks = fakeOutsFor(count);

  const others: number[] = [];
  for (let i = 0; i < count; i++) if (i !== chosenIdx) others.push(i);
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  const targets = others.slice(0, cracks);
  if (count >= 3 && rand() < 0.5) {
    targets[Math.floor(rand() * (cracks - 1))] = chosenIdx; // never the last crack
  }

  const r = GAP_RATIO.MIN + rand() * (GAP_RATIO.MAX - GAP_RATIO.MIN);
  const gaps: number[] = [];
  let sum = 0;
  for (let k = 0; k <= cracks; k++) {
    const g = Math.pow(r, k);
    gaps.push(g);
    sum += g;
  }

  const events: MeltEvent[] = [];
  let at = 0;
  for (let k = 0; k < cracks; k++) {
    at += gaps[k] / sum;
    events.push({ idx: targets[k], at, kind: 'crack' });
  }
  events.push({ idx: chosenIdx, at: 1, kind: 'fall' });
  return events;
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** 1 at the instant icicle `idx` cracks, falling linearly to 0 over CRACK_SPAN; 0 otherwise. */
export function crackPulseAt(events: MeltEvent[], idx: number, t: number): number {
  const c = clamp01(t);
  for (const e of events) {
    if (e.kind === 'crack' && e.idx === idx && e.at <= c && c < e.at + CRACK_SPAN) {
      return 1 - (c - e.at) / CRACK_SPAN;
    }
  }
  return 0;
}

/** Wobble amplitude of icicle `idx` in [0, 1]. */
export function wobbleAt(events: MeltEvent[], idx: number, t: number): number {
  const c = clamp01(t);
  const base = WOBBLE.BASE + (WOBBLE.PEAK - WOBBLE.BASE) * c * c;
  return Math.max(base, crackPulseAt(events, idx, c));
}

/** Drip rate of icicle `idx`, in drips per whole melt beat. */
export function dripRateAt(events: MeltEvent[], idx: number, t: number): number {
  const c = clamp01(t);
  const cracked = events.some((e) => e.kind === 'crack' && e.idx === idx && e.at <= c);
  return (DRIP.MIN + (DRIP.MAX - DRIP.MIN) * c * c) * (cracked ? DRIP.CRACK_BOOST : 1);
}
