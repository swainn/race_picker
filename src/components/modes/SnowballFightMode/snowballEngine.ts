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

/** Beats of a round in ms, before the speed multiplier. */
export const SNOW_T = { countdown: 900, volley: 6500, buried: 1400, cheer: 900 } as const;

export const MIN_BEATS = 4; // salvos in the smallest fight, before the count bonus
export const MAX_BEATS = 14; // hard cap on beats, the final hit's beat included
export const MAX_SALVO = 6; // most snowballs launched together in one beat
/** Everything below is in normalized volley time, 0..1. */
export const FLIGHT_T = 0.11; // how long any ball is in the air
export const MISS_END = 0.78; // no miss launches after this
export const TEMPO = 1.3; // > 1: gaps between launches shrink through the volley
export const WINDUP_T = 0.04; // a thrower winds up this long before launch
export const DUCK_FROM = 0.35; // a target ducks from this fraction of the flight until landing
/** The balls of one salvo launch within this window, so they read as thrown together but not as one. */
export const SALVO_SPREAD_T = 0.01;
/** Shortest real gap between the starts of two salvos at normal pacing, in ms. */
export const MIN_BEAT_GAP_MS = 150;

export const LAND = { BANK_X: 18, HIGH_OUT: 20, HIGH_RISE: 120, ARC_H: 110 } as const;

export type ThrowOutcome = 'duck' | 'wall' | 'high' | 'hit';
export interface Throw {
  thrower: number;
  target: number; // indices into the round's entries
  launchT: number;
  landT: number; // normalized, launchT < landT
  outcome: ThrowOutcome;
}
export interface VolleyPlan {
  sides: Side[];
  throws: Throw[]; // ordered by launchT
}
export type VolleyPose = 'idle' | 'windup' | 'duck' | 'buried';

/** Beats in the volley, the final hit's included: 0 below two kids, else min(MAX_BEATS, MIN_BEATS + floor(count / 2)). */
export function beatsFor(count: number): number {
  if (count < 2) return 0;
  return Math.min(MAX_BEATS, MIN_BEATS + Math.floor(count / 2));
}

/** Snowballs launched together on each miss beat: at least 2, about a quarter of the kids, at most MAX_SALVO. */
export function salvoFor(count: number): number {
  if (count < 2) return 0;
  return Math.min(count, MAX_SALVO, Math.max(2, Math.ceil(count / 4)));
}

/** Every throw of the round: a full salvo on each miss beat, plus the one hit. */
export function throwsFor(count: number): number {
  if (count < 2) return 0;
  return (beatsFor(count) - 1) * salvoFor(count) + 1;
}

function pickFrom<T>(list: readonly T[], rand: () => number): T {
  return list[Math.floor(rand() * list.length)];
}

/** Fisher–Yates with the planner's own rand, so a script is reproducible from its seed. */
function shuffled<T>(list: readonly T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const MISSES: readonly ThrowOutcome[] = ['duck', 'wall', 'high'];

/**
 * The whole round. chosenIdx must be in [0, count). No throws when count < 2.
 *
 * The misses come in salvos: on each beat several different kids throw at
 * once, from both forts. Then a pause, and one last snowball, alone, lands on
 * the chosen kid.
 */
export function planVolley(count: number, chosenIdx: number, rand: () => number = Math.random): VolleyPlan {
  const sides = assignSides(count);
  if (sides.length < 2) return { sides, throws: [] };

  const all = sides.map((_, i) => i);
  const opposite = (idx: number) => all.filter((i) => sides[i] !== sides[idx]);
  const beats = beatsFor(sides.length) - 1;
  const salvo = salvoFor(sides.length);
  // With three or more, one salvo carries a near-miss at the chosen kid.
  const teaseBeat = sides.length >= 3 ? Math.floor(rand() * beats) : -1;

  const throws: Throw[] = [];
  for (let k = 0; k < beats; k++) {
    const beatT = MISS_END * (1 - (1 - k / beats) ** TEMPO);
    // Nobody throws twice in one salvo.
    let throwers = shuffled(all, rand).slice(0, salvo);
    let tease = -1;
    if (k === teaseBeat) {
      tease = pickFrom(opposite(chosenIdx), rand);
      throwers = [tease, ...throwers.filter((i) => i !== tease)].slice(0, salvo);
    }
    throwers.forEach((thrower, j) => {
      // The first ball marks the beat; the rest follow within the spread.
      const launchT = j === 0 ? beatT : beatT + rand() * SALVO_SPREAD_T;
      const teasing = thrower === tease;
      throws.push({
        thrower,
        target: teasing ? chosenIdx : pickFrom(opposite(thrower), rand),
        launchT,
        landT: launchT + FLIGHT_T,
        outcome: teasing ? 'duck' : pickFrom(MISSES, rand),
      });
    });
  }
  throws.sort((a, b) => a.launchT - b.launchT);
  throws.push({
    thrower: pickFrom(opposite(chosenIdx), rand),
    target: chosenIdx,
    launchT: 1 - FLIGHT_T,
    landT: 1,
    outcome: 'hit',
  });
  return { sides, throws };
}

/** Where a throw comes down. Only a hit comes down on a kid. */
export function landingPoint(th: Throw, spots: readonly KidSpot[]): Point {
  const s = spots[th.target];
  const left = s.side === 0;
  switch (th.outcome) {
    case 'hit':
      return { x: s.x, y: s.y };
    case 'duck':
      return { x: left ? LAND.BANK_X : PARK.CANVAS_W - LAND.BANK_X, y: s.y };
    case 'wall':
      return { x: left ? PARK.MID_X - PARK.WALL_GAP : PARK.MID_X + PARK.WALL_GAP, y: s.y };
    case 'high':
      return { x: left ? -LAND.HIGH_OUT : PARK.CANVAS_W + LAND.HIGH_OUT, y: s.y - LAND.HIGH_RISE };
  }
}

/** The ball's position at normalized time t; clamped to `from` before launch and `to` after landing. */
export function ballAt(th: Throw, t: number, from: Point, to: Point): Point {
  const u = Math.min(1, Math.max(0, (t - th.launchT) / (th.landT - th.launchT)));
  const arc = LAND.ARC_H + Math.abs(to.y - from.y) / 2;
  return {
    x: from.x + (to.x - from.x) * u,
    y: from.y + (to.y - from.y) * u - arc * 4 * u * (1 - u),
  };
}

/** What kid `idx` is doing at normalized time t. */
export function poseAt(plan: VolleyPlan, idx: number, t: number): VolleyPose {
  const { throws } = plan;
  if (throws.some((th) => th.outcome === 'hit' && th.target === idx && t >= th.landT)) return 'buried';
  const ducking = throws.some((th) => {
    if (th.outcome !== 'duck' || th.target !== idx) return false;
    const u = (t - th.launchT) / (th.landT - th.launchT);
    return u >= DUCK_FROM && u < 1;
  });
  if (ducking) return 'duck';
  if (throws.some((th) => th.thrower === idx && th.launchT - WINDUP_T <= t && t < th.launchT)) return 'windup';
  return 'idle';
}
