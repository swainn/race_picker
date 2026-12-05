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
  ICICLES_PER_ROW: 16,         // the fringe along each eave; runners pass beneath it
} as const;

/** Beats of a round in ms, before the speed multiplier. */
export const ICE_T = { countdown: 900, melt: 7000, fall: 480, puff: 900, done: 500 } as const;

/**
 * One participant's tier and starting place. Everyone runs along the tier from
 * here once the sun is out; the eave, tip and hat lines are shared by the tier.
 */
export interface DropSpot {
  x: number;
  footY: number;   // boots
  headY: number;   // top of the hat: footY - FIGURE_H * scale
  eaveY: number;   // where the icicle is rooted: footY - EAVE_DY * scale
  tipY: number;    // resting tip of the tier's icicles: eaveY + ICICLE_LEN * scale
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

// ---- Running under the eaves ---------------------------------------------

/** Ground speed in logical px per ms at scale 1, and how the runs are shaped. */
export const RUN = {
  SPEED_MIN: 0.13, SPEED_MAX: 0.24,
  MIN_RANGE: 0.5,   // a runner's beat covers at least this much of the strip
  CLEAR: 1.15,      // nobody else in the tier is within this many figure widths at impact
  STRIDE: 34,       // px of ground per full stride, at scale 1
  REDRAWS: 60,      // tries at a bystander's run before it is steered away outright
} as const;

/** Run-clock ms (before pacing) at which the icicle lands: the melt, then the fall. */
export const RUN_END = ICE_T.melt + ICE_T.fall;

/** x of every icicle along an eave, left to right. The same for every tier. */
export function icicleXs(): number[] {
  const step = (ICE.LINE_R - ICE.LINE_L) / ICE.ICICLES_PER_ROW;
  return Array.from({ length: ICE.ICICLES_PER_ROW }, (_, k) => ICE.LINE_L + step * (k + 0.5));
}

/**
 * One runner's beat: back and forth between `lo` and `hi`. The phase `p0 + v * t`
 * counts crossings, so even whole parts run left to right and odd ones back.
 */
export interface RunPlan { lo: number; hi: number; p0: number; v: number }

const tri = (p: number) => {
  const m = ((p % 2) + 2) % 2;
  return m <= 1 ? m : 2 - m;
};

/** Where the runner is at run-clock time `t` (ms, clamped to the round). */
export function runnerX(run: RunPlan, t: number): number {
  const c = Math.min(RUN_END, Math.max(0, t));
  return run.lo + (run.hi - run.lo) * tri(run.p0 + run.v * c);
}

/** Which way the runner is heading at `t`: 1 right, -1 left. */
export function runnerDir(run: RunPlan, t: number): 1 | -1 {
  const c = Math.min(RUN_END, Math.max(0, t));
  const m = (((run.p0 + run.v * c) % 2) + 2) % 2;
  return m < 1 ? 1 : -1;
}

/** Ground covered by `t`, for the stride animation. */
export function runnerDistance(run: RunPlan, t: number): number {
  return (run.hi - run.lo) * run.v * Math.min(RUN_END, Math.max(0, t));
}

/** The phase nearest `near` at which a runner on `run`'s beat stands at `x`. */
function phaseAt(run: RunPlan, x: number, near: number): number {
  const u = (x - run.lo) / (run.hi - run.lo);
  const base = Math.floor(near / 2) * 2;
  let best = near;
  let bestGap = Infinity;
  for (const cand of [base - 2 + u, base - u, base + u, base + 2 - u, base + 2 + u, base + 4 - u]) {
    const gap = Math.abs(cand - near);
    if (cand > run.p0 && gap < bestGap) { best = cand; bestGap = gap; }
  }
  return best;
}

export interface RunScript {
  runs: RunPlan[];
  /** Index into icicleXs() of the icicle that falls, in the chosen runner's tier. -1 if nothing falls. */
  icicle: number;
}

/**
 * Everyone's run for the round. The pick is already made: this only arranges
 * the scene so the chosen runner is exactly under icicle `icicle` at RUN_END
 * and nobody else in their tier is close enough to be mistaken for the target.
 * Every runner starts at their spot.
 */
export function planRuns(spots: DropSpot[], chosenIdx: number, rand: () => number = Math.random): RunScript {
  const draw = (spot: DropSpot): RunPlan => {
    const half = (ICE.FIGURE_W * spot.scale) / 2;
    const minX = ICE.LINE_L + half;
    const maxX = ICE.LINE_R - half;
    const full = maxX - minX;
    const width = full * (RUN.MIN_RANGE + rand() * (1 - RUN.MIN_RANGE));
    // Any beat of this width that contains the starting spot.
    const loMin = Math.max(minX, spot.x - width);
    const loMax = Math.min(spot.x, maxX - width);
    const lo = loMin + rand() * Math.max(0, loMax - loMin);
    const u0 = Math.min(1, Math.max(0, (spot.x - lo) / width));
    const speed = (RUN.SPEED_MIN + rand() * (RUN.SPEED_MAX - RUN.SPEED_MIN)) * spot.scale;
    return { lo, hi: lo + width, p0: rand() < 0.5 ? u0 : 2 - u0, v: speed / width };
  };
  /** Nudge the pace so the run ends standing at `x`. */
  const endAt = (run: RunPlan, x: number): RunPlan => {
    const end = phaseAt(run, x, run.p0 + run.v * RUN_END);
    return { ...run, v: (end - run.p0) / RUN_END };
  };

  const chosenSpot = spots[chosenIdx];
  if (spots.length <= 1 || !chosenSpot) return { runs: spots.map(draw), icicle: -1 };

  const xs = icicleXs();
  let chosenRun = draw(chosenSpot);
  // The icicle nearest where they would have ended up, among those over their beat.
  const rawEnd = runnerX(chosenRun, RUN_END);
  let icicle = -1;
  for (let k = 0; k < xs.length; k++) {
    if (xs[k] < chosenRun.lo || xs[k] > chosenRun.hi) continue;
    if (icicle < 0 || Math.abs(xs[k] - rawEnd) < Math.abs(xs[icicle] - rawEnd)) icicle = k;
  }
  chosenRun = endAt(chosenRun, xs[icicle]);
  const hitX = xs[icicle];
  const clear = ICE.FIGURE_W * chosenSpot.scale * RUN.CLEAR;

  const runs = spots.map((spot, i) => {
    if (i === chosenIdx) return chosenRun;
    let run = draw(spot);
    if (spot.row !== chosenSpot.row) return run;
    for (let tries = 0; tries < RUN.REDRAWS && Math.abs(runnerX(run, RUN_END) - hitX) < clear; tries++) {
      run = draw(spot);
    }
    if (Math.abs(runnerX(run, RUN_END) - hitX) < clear) {
      // Out of luck: send them to whichever end of their beat is farther from the drop.
      run = endAt(run, Math.abs(run.lo - hitX) > Math.abs(run.hi - hitX) ? run.lo : run.hi);
    }
    return run;
  });
  return { runs, icicle };
}
