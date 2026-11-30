import { describe, expect, it } from 'vitest';
import { MAX_PARTICIPANTS } from '../../../constants';
import type { Entry } from '../../../types';
import { ICE, fallTipY, layoutSpots, pickDropped, rowsFor } from './icicleEngine';

const COUNTS = Array.from({ length: MAX_PARTICIPANTS }, (_, i) => i + 1);

describe('layoutSpots', () => {
  it('places everyone, and nobody for an empty lodge', () => {
    for (const n of COUNTS) expect(layoutSpots(n), `${n}`).toHaveLength(n);
    expect(layoutSpots(0)).toEqual([]);
    expect(layoutSpots(-3)).toEqual([]);
  });

  it('keeps every figure on the canvas, under an icicle that clears its hat', () => {
    for (const n of COUNTS) for (const s of layoutSpots(n)) {
      const half = (ICE.FIGURE_W * s.scale) / 2;
      expect(s.x - half, `${n}`).toBeGreaterThanOrEqual(ICE.LINE_L - 1e-6);
      expect(s.x + half, `${n}`).toBeLessThanOrEqual(ICE.LINE_R + 1e-6);
      expect(s.footY, `${n}`).toBeLessThanOrEqual(ICE.FRONT_Y);
      expect(s.eaveY, `${n}`).toBeGreaterThanOrEqual(ICE.ROOF_MIN_Y);
      // One x for figure and icicle, so "directly above" only needs the y order.
      expect(s.tipY, `${n}`).toBeGreaterThan(s.eaveY);
      expect(s.headY, `${n}`).toBeLessThan(s.footY);
      expect(s.headY - s.tipY, `${n}`).toBeGreaterThanOrEqual(ICE.MIN_CLEARANCE);
    }
  });

  it('never overlaps two figures, in a tier or between tiers', () => {
    for (const n of COUNTS) {
      const spots = layoutSpots(n);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const [a, b] = [spots[i], spots[j]];
        if (a.row === b.row) {
          expect(Math.abs(a.x - b.x), `${n}: ${i},${j}`).toBeGreaterThanOrEqual(ICE.FIGURE_W * a.scale - 1e-6);
          continue;
        }
        // The upper tier stands on the roof the lower tier's icicles hang from.
        const [upper, lower] = a.row < b.row ? [a, b] : [b, a];
        expect(upper.footY, `${n}: ${i},${j}`).toBeLessThanOrEqual(lower.eaveY);
      }
    }
  });

  it('adds a tier only when the eave is full', () => {
    expect([0, ICE.MAX_PER_ROW, ICE.MAX_PER_ROW + 1, MAX_PARTICIPANTS].map(rowsFor)).toEqual([0, 1, 2, 3]);
    for (const n of COUNTS) {
      const perRow = new Map<number, number>();
      for (const s of layoutSpots(n)) perRow.set(s.row, (perRow.get(s.row) ?? 0) + 1);
      for (const got of perRow.values()) expect(got, `${n}`).toBeLessThanOrEqual(ICE.MAX_PER_ROW);
    }
  });
});

describe('pickDropped', () => {
  const entries: Entry[] = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, name: `P${i + 1}` }));

  it('drops on every participant equally often (fairness)', () => {
    const trials = 16000;
    const counts = new Map<number, number>();
    for (let t = 0; t < trials; t++) {
      const c = pickDropped(entries);
      counts.set(c.id, (counts.get(c.id) ?? 0) + 1);
    }
    const expected = trials / entries.length;
    for (const e of entries) {
      expect(counts.get(e.id) ?? 0, e.name).toBeGreaterThan(expected * 0.9);
      expect(counts.get(e.id) ?? 0, e.name).toBeLessThan(expected * 1.1);
    }
  });

  it('does not care where someone stands (fairness)', () => {
    const trials = 16000;
    const bySpot = new Array<number>(entries.length).fill(0);
    for (let t = 0; t < trials; t++) bySpot[entries.indexOf(pickDropped(entries))]++;
    const expected = trials / entries.length;
    for (const [i, got] of bySpot.entries()) {
      expect(got, `spot ${i}`).toBeGreaterThan(expected * 0.9);
      expect(got, `spot ${i}`).toBeLessThan(expected * 1.1);
    }
  });
});

describe('fallTipY', () => {
  it('starts at the eave, speeds up, and ends on the hat', () => {
    for (const s of layoutSpots(MAX_PARTICIPANTS)) {
      expect([-1, 0, 1, 2].map((u) => fallTipY(s, u))).toEqual([s.tipY, s.tipY, s.headY, s.headY]);
      let prev = s.tipY;
      let prevStep = 0;
      for (let k = 1; k <= 20; k++) {
        const y = fallTipY(s, k / 20);
        expect(y, `${k}`).toBeGreaterThan(prev);
        expect(y - prev, `${k}`).toBeGreaterThan(prevStep - 1e-9);
        prevStep = y - prev;
        prev = y;
      }
    }
  });
});
