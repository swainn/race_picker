import { describe, expect, it } from 'vitest';
import { MAX_PARTICIPANTS } from '../../../constants';
import type { Entry } from '../../../types';
import { CHIMNEY, chimneyTop, houseBox, hoverPoint, layoutHouses, pickHouse, rowsFor } from './chimneyEngine';

const COUNTS = Array.from({ length: MAX_PARTICIPANTS }, (_, i) => i + 1);

describe('layoutHouses', () => {
  it('builds a house for everyone', () => {
    for (const n of COUNTS) expect(layoutHouses(n), `${n}`).toHaveLength(n);
    expect(layoutHouses(0)).toEqual([]);
    expect(layoutHouses(-4)).toEqual([]);
  });

  it('keeps every house inside the canvas and under the sleigh lane', () => {
    for (const n of COUNTS) {
      for (const s of layoutHouses(n)) {
        const b = houseBox(s);
        expect(b.l, `${n}`).toBeGreaterThanOrEqual(CHIMNEY.LINE_L - 1e-6);
        expect(b.r, `${n}`).toBeLessThanOrEqual(CHIMNEY.LINE_R + 1e-6);
        expect(b.t, `${n}`).toBeGreaterThanOrEqual(CHIMNEY.SKY_FLOOR);
        expect(b.b, `${n}`).toBeLessThanOrEqual(CHIMNEY.CANVAS_H - CHIMNEY.CAPTION_H);
      }
    }
  });

  // Two houses sharing pixels would make it unclear whose chimney was hit.
  it('never overlaps two houses, in a row or across terraces', () => {
    for (const n of COUNTS) {
      const boxes = layoutHouses(n).map(houseBox);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const apart = a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t;
        expect(apart, `${n}: ${i} and ${j}`).toBe(true);
      }
    }
  });

  it('adds a terrace only when the street runs out of width', () => {
    expect([0, 1, 10, 11, 20, 21, 30].map(rowsFor)).toEqual([0, 1, 1, 2, 2, 3, 3]);
    expect(CHIMNEY.MAX_PER_ROW).toBe(10);
  });

  it('builds the back rows smaller and further up the hill', () => {
    const spots = layoutHouses(CHIMNEY.MAX_PER_ROW * 2);
    const back = spots.find((s) => s.row === 0)!;
    const front = spots.find((s) => s.row === 1)!;
    expect(back.y).toBeLessThan(front.y);
    expect(back.scale).toBeLessThan(front.scale);
    expect([front.y, front.scale]).toEqual([CHIMNEY.FRONT_Y, 1]);
  });

  it('hovers the sleigh straight above the chimney it is aimed at', () => {
    for (const s of layoutHouses(MAX_PARTICIPANTS)) {
      const box = houseBox(s);
      const top = chimneyTop(s);
      const hover = hoverPoint(s);
      expect(top.y).toBe(box.t);
      expect(top.x > box.l && top.x < box.r).toBe(true);
      expect(hover.x).toBe(top.x);
      // A lowered present must stop short of the chimney, or a tease reads as a delivery.
      expect(hover.y + CHIMNEY.DANGLE).toBeLessThan(top.y);
      expect(hover.y).toBeGreaterThanOrEqual(CHIMNEY.SKY_Y);
    }
  });
});

describe('pickHouse', () => {
  const entries: Entry[] = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, name: `P${i + 1}` }));

  it('delivers to every participant equally often (fairness)', () => {
    const trials = 16000;
    const counts = new Map<number, number>();
    for (let t = 0; t < trials; t++) {
      const chosen = pickHouse(entries);
      counts.set(chosen.id, (counts.get(chosen.id) ?? 0) + 1);
    }
    const expected = trials / entries.length;
    for (const e of entries) {
      const got = counts.get(e.id) ?? 0;
      expect(got, `${e.name} picked ${got} times, expected ~${expected}`).toBeGreaterThan(expected * 0.9);
      expect(got).toBeLessThan(expected * 1.1);
    }
  });
});
