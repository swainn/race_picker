import type { Entry } from '../../../types';
import { shuffle } from '../../../utils/array';

/**
 * Geometry and the pick for Santa's Chimney Drop.
 *
 * Fairness: the house that gets the present is drawn uniformly *before* the
 * sleigh moves, and the sleigh is then flown to whichever chimney belongs to
 * that entry. The teases, the dangles and the order the sleigh visits houses
 * are theatre only. Because the draw happens before the street matters to
 * anything, where a house stands (front row, back row, far left) has no bearing
 * on whether it gets the present. chimneyEngine.test.ts proves that uniformity.
 */
export const CHIMNEY = {
  CANVAS_W: 720,
  CANVAS_H: 560,
  /** The strip of street the houses may occupy. */
  LINE_L: 40,
  LINE_R: 680,
  /** Ground line of the front row, and the gap between terraces. */
  FRONT_Y: 506,
  ROW_GAP: 104,
  /** Scale lost per row back. */
  ROW_SHRINK: 0.1,
  /** HOUSE_H runs from the ground line to the chimney top. */
  HOUSE_W: 54,
  HOUSE_H: 84,
  /** Name plate, hanging below the ground line. */
  PLATE_H: 14,
  /** Chimney centre, right of the house centre. */
  CHIMNEY_DX: 14,
  /** Sleigh height above a chimney top, and how far the ribbon lowers. */
  HOVER_GAP: 64,
  DANGLE: 34,
  /** Cruising altitude; no chimney may rise above SKY_FLOOR. */
  SKY_Y: 96,
  SKY_FLOOR: 170,
  /** Sleigh plus reindeer, nose to tail. */
  SLEIGH_W: 150,
  /** Strip along the bottom kept clear for the caption. */
  CAPTION_H: 36,
  MAX_PER_ROW: 10,
} as const;

export interface HouseSpot {
  /** Centre of the house. */
  x: number;
  /** Ground line of its terrace. */
  y: number;
  /** 0 is the back row. */
  row: number;
  /** 1 in the front row. */
  scale: number;
}

export interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}

export function rowsFor(count: number): number {
  if (count <= 0) return 0;
  return Math.ceil(count / CHIMNEY.MAX_PER_ROW);
}

/** Front row lowest, no stagger, a short last row spread across the street. */
export function layoutHouses(count: number): HouseSpot[] {
  if (count <= 0) return [];
  const rows = rowsFor(count);
  const perRow = Math.ceil(count / rows);
  const span = CHIMNEY.LINE_R - CHIMNEY.LINE_L;

  const spots: HouseSpot[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / perRow);
    const inRow = i % perRow;
    // The last row can be short; spread whatever it holds along the street.
    const rowCount = Math.min(perRow, count - row * perRow);
    const step = span / rowCount;
    const fromFront = rows - 1 - row;
    spots.push({
      x: CHIMNEY.LINE_L + step * (inRow + 0.5),
      y: CHIMNEY.FRONT_Y - fromFront * CHIMNEY.ROW_GAP,
      row,
      scale: 1 - fromFront * CHIMNEY.ROW_SHRINK,
    });
  }
  return spots;
}

/** Everything a house paints: walls, roof, chimney and name plate. */
export function houseBox(spot: HouseSpot): Box {
  const halfW = (CHIMNEY.HOUSE_W * spot.scale) / 2;
  return {
    l: spot.x - halfW,
    r: spot.x + halfW,
    t: spot.y - CHIMNEY.HOUSE_H * spot.scale,
    b: spot.y + CHIMNEY.PLATE_H * spot.scale,
  };
}

/** The mouth of the chimney: where a dropped present ends up. */
export function chimneyTop(spot: HouseSpot): { x: number; y: number } {
  return {
    x: spot.x + CHIMNEY.CHIMNEY_DX * spot.scale,
    y: spot.y - CHIMNEY.HOUSE_H * spot.scale,
  };
}

/** Where the sleigh stops to dangle a present over this house. */
export function hoverPoint(spot: HouseSpot): { x: number; y: number } {
  const top = chimneyTop(spot);
  return { x: top.x, y: top.y - CHIMNEY.HOVER_GAP };
}

/** The house that gets the present. Uniform over everyone still on the street. */
export function pickHouse(entries: Entry[]): Entry {
  return shuffle(entries)[0];
}

/** Beats of a pass in ms, before the speed multiplier. */
export const CHIMNEY_T = {
  /** From off-stage down to the hover point, slowing. */
  enter: 650,
  /** The present comes down on its ribbon. */
  lower: 360,
  /** Decoy passes only: it is pulled back up. */
  tease: 420,
  /** Decoy passes only: up and away off the far side. */
  exit: 520,
  /** Final pass only: the present falls into the chimney. */
  drop: 560,
  /** Final pass only: house lit, smoke, the sleigh leaves. */
  glow: 1100,
} as const;

export const MIN_DECOYS = 2;
export const MAX_DECOYS = 3;
/** 1 flies left to right. */
export type PassDir = 1 | -1;
export interface Pass {
  dir: PassDir;
  target: number;
  drops: boolean;
}

/** Near-misses before the delivery: 0, 1, 2 for 1, 2, 3 houses; 2 or 3 from 4 houses up. */
export function decoyCount(houses: number, rand: () => number = Math.random): number {
  const want = MIN_DECOYS + (houses >= 4 && rand() < 0.5 ? 1 : 0);
  return Math.max(0, Math.min(houses - 1, want));
}

/** The whole flight. Decoys first, then exactly one dropping pass at chosenIdx. [] when houses <= 0. */
export function planFlight(houses: number, chosenIdx: number, rand: () => number = Math.random): Pass[] {
  if (houses <= 0) return [];
  const others: number[] = [];
  for (let i = 0; i < houses; i++) if (i !== chosenIdx) others.push(i);
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  const decoys = others.slice(0, decoyCount(houses, rand));
  let dir: PassDir = rand() < 0.5 ? 1 : -1;
  const passes: Pass[] = [];
  for (const target of [...decoys, chosenIdx]) {
    passes.push({ dir, target, drops: target === chosenIdx });
    dir = dir === 1 ? -1 : 1;
  }
  return passes;
}

/** Off-stage point a pass starts from, at cruising altitude. */
export function entryPoint(dir: PassDir): { x: number; y: number } {
  return {
    x: dir === 1 ? -CHIMNEY.SLEIGH_W : CHIMNEY.CANVAS_W + CHIMNEY.SLEIGH_W,
    y: CHIMNEY.SKY_Y,
  };
}

/** Off-stage point a pass leaves to, on the far side. */
export function exitPoint(dir: PassDir): { x: number; y: number } {
  return entryPoint(dir === 1 ? -1 : 1);
}

export function easeInOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export function easeInQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c;
}

export function easeOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - (1 - c) * (1 - c);
}
