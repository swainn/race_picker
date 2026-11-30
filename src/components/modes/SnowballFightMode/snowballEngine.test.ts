import { describe, expect, it } from 'vitest';
import { MAX_PARTICIPANTS } from '../../../constants';
import type { Entry } from '../../../types';
import { MAX_PER_SIDE, PARK, RANK_SCALE, assignSides, layoutKids, pickHit } from './snowballEngine';

const COUNTS = Array.from({ length: MAX_PARTICIPANTS }, (_, i) => i + 1);

describe('assignSides', () => {
  it('splits the kids evenly between the forts', () => {
    for (const n of COUNTS) {
      const sides = assignSides(n);
      expect(sides, `${n}`).toHaveLength(n);
      const left = sides.filter((s) => s === 0).length;
      const right = n - left;
      expect(Math.abs(left - right), `${n}`).toBeLessThanOrEqual(1);
      expect(Math.max(left, right), `${n}`).toBeLessThanOrEqual(MAX_PER_SIDE);
    }
    expect(assignSides(2)).toEqual([0, 1]);
    expect(assignSides(0)).toEqual([]);
    expect(assignSides(-2)).toEqual([]);
  });
});

describe('layoutKids', () => {
  const radius = (s: { scale: number }) => PARK.KID_R * s.scale;

  it('keeps everyone inside the canvas and behind their own wall', () => {
    for (const n of COUNTS) {
      const sides = assignSides(n);
      const spots = layoutKids(sides);
      expect(spots, `${n}`).toHaveLength(n);
      spots.forEach((s, i) => {
        const r = radius(s);
        expect(s.side, `${n}/${i}`).toBe(sides[i]);
        expect(s.x - r, `${n}/${i}`).toBeGreaterThanOrEqual(0);
        expect(s.x + r, `${n}/${i}`).toBeLessThanOrEqual(PARK.CANVAS_W);
        expect(s.y - r, `${n}/${i}`).toBeGreaterThanOrEqual(0);
        expect(s.y + r, `${n}/${i}`).toBeLessThanOrEqual(PARK.CANVAS_H);
        if (s.side === 0) expect(s.x + r, `${n}/${i}`).toBeLessThanOrEqual(PARK.MID_X - PARK.WALL_GAP - PARK.WALL_W);
        else expect(s.x - r, `${n}/${i}`).toBeGreaterThanOrEqual(PARK.MID_X + PARK.WALL_GAP + PARK.WALL_W);
      });
    }
    expect(layoutKids([])).toEqual([]);
  });

  it('never overlaps two kids', () => {
    for (const n of COUNTS) {
      const spots = layoutKids(assignSides(n));
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        expect(Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y), `${n}/${i}/${j}`)
          .toBeGreaterThanOrEqual(radius(spots[i]) + radius(spots[j]));
      }
    }
  });

  it('fills ranks front to back, with the back ranks smaller', () => {
    for (const s of layoutKids(assignSides(MAX_PARTICIPANTS))) {
      expect(s.scale).toBe(RANK_SCALE[s.rank]);
      expect(s.y).toBe(PARK.FRONT_Y - s.rank * PARK.RANK_GAP);
    }
    expect(layoutKids(assignSides(1))[0].rank).toBe(0);
  });
});

describe('pickHit', () => {
  const entries: Entry[] = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, name: `P${i + 1}` }));

  it('hits every participant equally often (fairness)', () => {
    const trials = 16000;
    const counts = new Map<number, number>();
    for (let t = 0; t < trials; t++) {
      const c = pickHit(entries);
      counts.set(c.id, (counts.get(c.id) ?? 0) + 1);
    }
    const expected = trials / entries.length;
    for (const e of entries) {
      expect(counts.get(e.id) ?? 0, e.name).toBeGreaterThan(expected * 0.9);
      expect(counts.get(e.id) ?? 0, e.name).toBeLessThan(expected * 1.1);
    }
  });

  it('does not care where a kid is in the list, or which fort that puts them in (fairness)', () => {
    const trials = 16000;
    const byIndex = new Array<number>(entries.length).fill(0);
    for (let t = 0; t < trials; t++) byIndex[entries.indexOf(pickHit(entries))]++;
    const expected = trials / entries.length;
    for (const [i, got] of byIndex.entries()) {
      expect(got, `index ${i}`).toBeGreaterThan(expected * 0.9);
      expect(got, `index ${i}`).toBeLessThan(expected * 1.1);
    }
  });
});
