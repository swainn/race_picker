import { describe, expect, it } from 'vitest';
import { MAX_PARTICIPANTS } from '../../../constants';
import type { Entry } from '../../../types';
import {
  UNWRAP, UNWRAP_T,
  layerCount, layoutTags, pickGift, planLayers, rowsFor, shedAt, stageSizes,
} from './unwrapEngine';

const COUNTS = Array.from({ length: MAX_PARTICIPANTS }, (_, i) => i + 1);

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('layoutTags', () => {
  it('hangs a tag for everyone, and none on an empty garland', () => {
    for (const n of COUNTS) expect(layoutTags(n), `${n}`).toHaveLength(n);
    expect(layoutTags(0)).toEqual([]);
    expect(layoutTags(-3)).toEqual([]);
  });

  it('keeps every tag inside the canvas', () => {
    for (const n of COUNTS) for (const s of layoutTags(n)) {
      const hw = (UNWRAP.TAG_W * s.scale) / 2;
      const hh = (UNWRAP.TAG_H * s.scale) / 2;
      expect(s.x - hw, `${n}`).toBeGreaterThanOrEqual(UNWRAP.LINE_L - 1e-6);
      expect(s.x + hw, `${n}`).toBeLessThanOrEqual(UNWRAP.LINE_R + 1e-6);
      expect(s.y - hh, `${n}`).toBeGreaterThan(20); // room for the cord above the top row
      expect(s.y + hh, `${n}`).toBeLessThan(UNWRAP.CANVAS_H);
    }
  });

  it('never hangs two tags on top of each other', () => {
    for (const n of COUNTS) {
      const spots = layoutTags(n);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = spots[i];
        const b = spots[j];
        const clearX = Math.abs(a.x - b.x) >= (UNWRAP.TAG_W * (a.scale + b.scale)) / 2;
        const clearY = Math.abs(a.y - b.y) >= (UNWRAP.TAG_H * (a.scale + b.scale)) / 2;
        expect(clearX || clearY, `${n}: ${i},${j}`).toBe(true);
      }
    }
  });

  it('keeps every tag clear of the present', () => {
    for (const n of COUNTS) for (const s of layoutTags(n)) {
      const hw = (UNWRAP.TAG_W * s.scale) / 2;
      const hh = (UNWRAP.TAG_H * s.scale) / 2;
      const outside =
        s.x + hw <= UNWRAP.BOX_L || s.x - hw >= UNWRAP.BOX_R ||
        s.y + hh <= UNWRAP.BOX_T || s.y - hh >= UNWRAP.BOX_B;
      expect(outside, `${n}`).toBe(true);
    }
  });

  it('adds a row only when the garland runs out', () => {
    expect(rowsFor(0)).toBe(0);
    expect(rowsFor(UNWRAP.MAX_PER_ROW)).toBe(1);
    expect(rowsFor(UNWRAP.MAX_PER_ROW + 1)).toBe(2);
    expect(rowsFor(MAX_PARTICIPANTS)).toBe(3);
  });
});

describe('pickGift', () => {
  const entries: Entry[] = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, name: `P${i + 1}` }));

  it('picks every participant equally often (fairness)', () => {
    const trials = 16000;
    const counts = new Map<number, number>();
    for (let t = 0; t < trials; t++) {
      const c = pickGift(entries);
      counts.set(c.id, (counts.get(c.id) ?? 0) + 1);
    }
    const expected = trials / entries.length;
    for (const e of entries) {
      expect(counts.get(e.id) ?? 0, e.name).toBeGreaterThan(expected * 0.9);
      expect(counts.get(e.id) ?? 0, e.name).toBeLessThan(expected * 1.1);
    }
  });

  it('does not care where a tag hangs on the garland (fairness)', () => {
    const trials = 16000;
    const byTag = new Array<number>(entries.length).fill(0);
    for (let t = 0; t < trials; t++) byTag[entries.indexOf(pickGift(entries))]++;
    const expected = trials / entries.length;
    for (const [i, got] of byTag.entries()) {
      expect(got, `tag ${i}`).toBeGreaterThan(expected * 0.9);
      expect(got, `tag ${i}`).toBeLessThan(expected * 1.1);
    }
  });
});

describe('layerCount and stageSizes', () => {
  it('wraps the present in more paper for a bigger crowd', () => {
    const want = (n: number) => (n <= 2 ? 1 : n <= 5 ? 2 : n <= 12 ? 3 : 4);
    for (const n of COUNTS) expect(layerCount(n), `${n}`).toBe(want(n));
    expect(layerCount(0)).toBe(0);
  });

  it('shrinks the field to a head-to-head and then to one', () => {
    expect(stageSizes(0)).toEqual([]);
    expect(stageSizes(1)).toEqual([1]);
    expect(stageSizes(2)).toEqual([2, 1]);
    expect(stageSizes(5)).toEqual([5, 2, 1]);
    expect(stageSizes(12)).toEqual([12, 5, 2, 1]);
    expect(stageSizes(13)).toEqual([13, 7, 4, 2, 1]);
    expect(stageSizes(30)).toEqual([30, 12, 5, 2, 1]);
    for (const n of COUNTS) {
      const sizes = stageSizes(n);
      expect(sizes[0]).toBe(n);
      expect(sizes[sizes.length - 1]).toBe(1);
      expect(sizes, `${n}`).toHaveLength(n === 1 ? 1 : layerCount(n) + 1);
      for (let k = 1; k < sizes.length; k++) expect(sizes[k], `${n}`).toBeLessThan(sizes[k - 1]);
    }
  });
});

describe('planLayers', () => {
  const cases = COUNTS.flatMap((n) => [1, 2, 3, 4, 5].map((seed) => ({ n, seed, chosen: (seed * 7) % n })));

  it('plans nothing for an empty garland', () => {
    expect(planLayers(0, 0, seeded(1))).toEqual([]);
  });

  it('starts with everyone and follows the stage sizes', () => {
    for (const { n, seed, chosen } of cases) {
      const stages = planLayers(n, chosen, seeded(seed));
      expect(stages[0]).toEqual(Array.from({ length: n }, (_, i) => i));
      expect(stages.map((s) => s.length), `${n}/${seed}`).toEqual(stageSizes(n));
    }
  });

  it('makes every stage a strict subset of the one before, in garland order', () => {
    for (const { n, seed, chosen } of cases) {
      const stages = planLayers(n, chosen, seeded(seed));
      for (let k = 1; k < stages.length; k++) {
        expect(stages[k].length, `${n}/${seed}/${k}`).toBeLessThan(stages[k - 1].length);
        for (const i of stages[k]) expect(stages[k - 1], `${n}/${seed}/${k}`).toContain(i);
      }
      // Sorted, so the order of a stage can never hint at who is in the box.
      for (const s of stages) expect(s).toEqual([...s].sort((a, b) => a - b));
    }
  });

  it('keeps the chosen tag on the garland to the end, alone (fairness)', () => {
    for (const { n, seed, chosen } of cases) {
      const stages = planLayers(n, chosen, seeded(seed));
      for (const s of stages) expect(s, `${n}/${seed}`).toContain(chosen);
      expect(stages[stages.length - 1]).toEqual([chosen]);
    }
  });

  it('ends on a head-to-head whenever there are three or more', () => {
    for (const { n, seed, chosen } of cases) {
      if (n < 3) continue;
      const stages = planLayers(n, chosen, seeded(seed));
      expect(stages[stages.length - 2], `${n}/${seed}`).toHaveLength(2);
    }
  });

  it('tears exactly layerCount layers, and every other tag drops exactly once', () => {
    for (const { n, seed, chosen } of cases) {
      const stages = planLayers(n, chosen, seeded(seed));
      expect(Math.max(1, stages.length - 1), `${n}/${seed}`).toBe(layerCount(n));
      const dropped = stages.flatMap((_, k) => shedAt(stages, k));
      expect([...dropped, chosen].sort((a, b) => a - b), `${n}/${seed}`).toEqual(stages[0]);
      if (n >= 2) for (let k = 0; k < stages.length - 1; k++) expect(shedAt(stages, k).length).toBeGreaterThan(0);
    }
    expect(shedAt(planLayers(1, 0, seeded(1)), 0)).toEqual([]);
  });

  it('gives every other tag the same chance of reaching the final two (fairness)', () => {
    for (const { n, chosen } of [{ n: 9, chosen: 4 }, { n: 30, chosen: 0 }, { n: 30, chosen: 29 }]) {
      const rand = seeded(1000 + n + chosen);
      const perTag = 1000;
      const trials = perTag * (n - 1);
      const rival = new Array<number>(n).fill(0);
      for (let t = 0; t < trials; t++) {
        const stages = planLayers(n, chosen, rand);
        rival[stages[stages.length - 2].find((i) => i !== chosen)!]++;
      }
      expect(rival[chosen]).toBe(0);
      for (let i = 0; i < n; i++) {
        if (i === chosen) continue;
        expect(rival[i], `${n}: tag ${i}`).toBeGreaterThan(perTag * 0.85);
        expect(rival[i], `${n}: tag ${i}`).toBeLessThan(perTag * 1.15);
      }
    }
  });
});

describe('timing', () => {
  it('gives every beat a positive length', () => {
    for (const [name, ms] of Object.entries(UNWRAP_T)) expect(ms, name).toBeGreaterThan(0);
  });
});
