import { shuffle } from '../../../utils/array';
import type { Entry } from '../../../types';

export const UNWRAP = {
  CANVAS_W: 720,
  CANVAS_H: 560,
  LINE_L: 40,
  LINE_R: 680, // strip of wall the garland may span
  BOTTOM_ROW_Y: 192, // centre of the lowest row of tags, at the middle of the arch
  ROW_GAP: 66, // rows stack upward from BOTTOM_ROW_Y
  ARC_DROP: 50, // how far the ends of the arch hang below its middle
  TAG_W: 48,
  TAG_H: 46,
  MAX_PER_ROW: 10,
  PRESENT_X: 360,
  PRESENT_BASE: 490,
  PRESENT_W: 160,
  PRESENT_H: 140,
  BOX_L: 280,
  BOX_T: 306,
  BOX_R: 440,
  BOX_B: 490, // the present with its bow; no tag may enter
} as const;

/** Beats of a round in ms, before the speed multiplier. shake/tear/settle repeat per layer. */
export const UNWRAP_T = {
  countdown: 1800,
  shake: 700,
  tear: 650,
  settle: 900,
  pop: 700,
  reveal: 1600,
  done: 1000,
} as const;

/** Centre of a tag. Tags are TAG_W*scale by TAG_H*scale. */
export interface TagSpot {
  x: number;
  y: number;
  row: number;
  scale: number;
}

export function rowsFor(count: number): number {
  if (count <= 0) return 0;
  return Math.ceil(count / UNWRAP.MAX_PER_ROW);
}

export function layoutTags(count: number): TagSpot[] {
  if (count <= 0) return [];
  const rows = rowsFor(count);
  const perRow = Math.ceil(count / rows);
  const span = UNWRAP.LINE_R - UNWRAP.LINE_L;
  const cx = (UNWRAP.LINE_L + UNWRAP.LINE_R) / 2;

  const spots: TagSpot[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / perRow);
    const inRow = i % perRow;
    const rowCount = Math.min(perRow, count - row * perRow);
    const x = UNWRAP.LINE_L + (span / rowCount) * (inRow + 0.5);
    const a = (x - cx) / (span / 2);
    const y = UNWRAP.BOTTOM_ROW_Y - (rows - 1 - row) * UNWRAP.ROW_GAP + UNWRAP.ARC_DROP * a * a;
    spots.push({ x, y, row, scale: rows === 1 ? 1.25 : 1 });
  }
  return spots;
}

export function pickGift(entries: Entry[]): Entry {
  return shuffle(entries)[0];
}

/** How many layers of paper tear in a round. */
export function layerCount(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 12) return 3;
  return 4;
}

/** Tags on the garland before the first tear and after each one. */
export function stageSizes(count: number): number[] {
  if (count <= 0) return [];
  if (count === 1) return [1];
  const tears = layerCount(count);
  const sizes = [count];
  for (let k = 1; k <= tears - 2; k++) {
    sizes.push(Math.round(count * Math.pow(2 / count, k / (tears - 1))));
  }
  if (count >= 3) sizes.push(2);
  sizes.push(1);
  return sizes;
}

/** Nested candidate sets, one per stage, each sorted ascending. */
export function planLayers(count: number, chosenIdx: number, rand: () => number = Math.random): number[][] {
  if (count <= 0) return [];
  const stages: number[][] = [Array.from({ length: count }, (_, i) => i)];
  const sizes = stageSizes(count);
  for (let k = 1; k < sizes.length; k++) {
    const pool = stages[k - 1].filter((i) => i !== chosenIdx);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    stages.push([chosenIdx, ...pool.slice(0, sizes[k] - 1)].sort((a, b) => a - b));
  }
  return stages;
}

/** Indices that leave the garland when layer `tear` (0-based) comes off. */
export function shedAt(stages: number[][], tear: number): number[] {
  const before = stages[tear];
  const after = stages[tear + 1];
  if (!before || !after) return [];
  return before.filter((i) => !after.includes(i));
}
