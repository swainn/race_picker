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
