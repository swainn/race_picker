import type { Entry } from '../../../types';
import { shuffle } from '../../../utils/array';

/**
 * The park, the teams and the pick for Snowball Fight.
 *
 * Fairness: the kid who gets hit is drawn uniformly *before* the fight starts.
 * Which fort a kid stands in, which rank they are in and where the snowballs
 * fly are all derived from list position for layout only; the throwing script
 * takes the chosen kid as an input and can only ever end on that one, so none
 * of it has any bearing on who is hit. snowballEngine.test.ts proves the draw
 * is uniform over participants and over list positions.
 */
export const PARK = {
  CANVAS_W: 720,
  CANVAS_H: 560,
  MID_X: 360,
  /** The face of each fort wall that looks at the other fort is this far from MID_X. */
  WALL_GAP: 60,
  /** Wall thickness, behind that face. */
  WALL_W: 14,
  /** Left fort: column nearest the wall; the right fort mirrors it. */
  FRONT_X: 262,
  /** Centre line of the front rank. */
  FRONT_Y: 452,
  /** Column pitch within a rank. */
  SLOT_W: 46,
  /** Vertical gap between ranks. */
  RANK_GAP: 56,
  PER_RANK: 5,
  /** Body radius at scale 1. */
  KID_R: 20,
  BALL_R: 6,
} as const;

/** Body scale per rank, front to back. */
export const RANK_SCALE = [1, 0.88, 0.76] as const;
export const MAX_PER_SIDE = 15;

/** 0 = left fort, 1 = right fort. */
export type Side = 0 | 1;
export interface Point {
  x: number;
  y: number;
}
/** (x, y) is the centre of the kid's body circle, radius KID_R * scale. */
export interface KidSpot extends Point {
  side: Side;
  rank: number;
  scale: number;
}

export function pickHit(entries: Entry[]): Entry {
  return shuffle(entries)[0];
}

/** Kid i stands in fort i % 2. Empty for count <= 0. */
export function assignSides(count: number): Side[] {
  const n = Math.max(0, Math.floor(count));
  return Array.from({ length: n }, (_, i) => (i % 2) as Side);
}

/** One spot per kid, parallel to `sides`. */
export function layoutKids(sides: readonly Side[]): KidSpot[] {
  const taken: [number, number] = [0, 0];
  return sides.map((side) => {
    const s = taken[side]++;
    const rank = Math.floor(s / PARK.PER_RANK);
    const col = s % PARK.PER_RANK;
    // Odd ranks stand half a slot further from the wall, so faces show between the heads in front.
    const leftX = PARK.FRONT_X - col * PARK.SLOT_W - (rank % 2 === 1 ? PARK.SLOT_W / 2 : 0);
    const x = side === 0 ? leftX : PARK.CANVAS_W - leftX;
    const y = PARK.FRONT_Y - rank * PARK.RANK_GAP;
    return { x, y, side, rank, scale: RANK_SCALE[rank] };
  });
}
