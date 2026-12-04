import { describe, expect, it } from 'vitest';
import { MAX_PARTICIPANTS } from '../../../constants';
import type { Entry } from '../../../types';
import {
  CHIMNEY, CHIMNEY_T, MAX_DECOYS, MIN_DECOYS, chimneyTop, decoyCount, easeInOut, easeInQuad, easeOutQuad,
  entryPoint, exitPoint, houseBox, hoverPoint, layoutHouses, pickHouse, planFlight, rowsFor, type PassDir,
} from './chimneyEngine';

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

const SEEDS = [1, 2, 3, 4, 5, 6];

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

describe('decoyCount', () => {
  it('teases fewer houses when there are few, and two or three on a full street', () => {
    for (const seed of SEEDS) {
      expect([0, 1, 2, 3].map((n) => decoyCount(n, seeded(seed)))).toEqual([0, 0, 1, 2]);
    }
    const seen = new Set<number>();
    for (let seed = 1; seed <= 200; seed++) seen.add(decoyCount(30, seeded(seed)));
    expect([...seen].sort()).toEqual([MIN_DECOYS, MAX_DECOYS]);
  });
});

describe('planFlight', () => {
  it('ends on the chosen house and drops nowhere else (fairness)', () => {
    for (const n of COUNTS) for (const seed of SEEDS) {
      const chosen = (seed * 7) % n;
      const plan = planFlight(n, chosen, seeded(seed));
      const last = plan[plan.length - 1];
      expect(last, `${n}/${seed}`).toMatchObject({ target: chosen, drops: true });
      expect(plan.filter((p) => p.drops), `${n}/${seed}`).toHaveLength(1);
      // Never teases the chosen house, or the same house twice.
      const decoys = plan.slice(0, -1).map((p) => p.target);
      expect(decoys, `${n}/${seed}`).not.toContain(chosen);
      expect(new Set(decoys).size, `${n}/${seed}`).toBe(decoys.length);
      expect(decoys.every((d) => Number.isInteger(d) && d >= 0 && d < n), `${n}/${seed}`).toBe(true);
    }
  });

  it('flies the right number of passes for 1, 2, 3 and 30 houses', () => {
    for (const seed of SEEDS) {
      // A lone house: no tease, straight to the delivery.
      expect(planFlight(1, 0, seeded(seed))).toEqual([{ dir: expect.any(Number), target: 0, drops: true }]);
      expect(planFlight(2, 1, seeded(seed))).toHaveLength(2);
      expect(planFlight(3, 0, seeded(seed))).toHaveLength(3);
      expect([MIN_DECOYS + 1, MAX_DECOYS + 1]).toContain(planFlight(30, 17, seeded(seed)).length);
    }
    expect(planFlight(0, 0)).toEqual([]);
  });

  it('alternates direction, starting from either side', () => {
    const firsts = new Set<PassDir>();
    for (let seed = 1; seed <= 60; seed++) {
      const plan = planFlight(12, 5, seeded(seed));
      firsts.add(plan[0].dir);
      for (let i = 1; i < plan.length; i++) expect(plan[i].dir).toBe(-plan[i - 1].dir);
    }
    expect(firsts.size).toBe(2);
  });

  // End to end: the pick, then the script written for it.
  it('does not care where a house stands on the street (fairness)', () => {
    const entries: Entry[] = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, name: `P${i + 1}` }));
    const trials = 16000;
    const bySpot = new Array<number>(entries.length).fill(0);
    for (let t = 0; t < trials; t++) {
      const plan = planFlight(entries.length, entries.indexOf(pickHouse(entries)));
      bySpot[plan[plan.length - 1].target]++;
    }
    const expected = trials / entries.length;
    for (const [i, got] of bySpot.entries()) {
      expect(got, `house ${i}`).toBeGreaterThan(expected * 0.9);
      expect(got, `house ${i}`).toBeLessThan(expected * 1.1);
    }
  });
});

describe('sleigh geometry, timing and easing', () => {
  it('starts and ends every pass fully off the canvas, on opposite sides', () => {
    for (const dir of [1, -1] as PassDir[]) {
      const a = entryPoint(dir);
      const b = exitPoint(dir);
      for (const p of [a, b]) {
        expect(Math.abs(p.x - CHIMNEY.CANVAS_W / 2)).toBeGreaterThanOrEqual(CHIMNEY.CANVAS_W / 2 + CHIMNEY.SLEIGH_W);
        expect(p.y).toBe(CHIMNEY.SKY_Y);
      }
      expect(Math.sign(b.x - a.x)).toBe(dir);
    }
  });

  it('gives every beat a positive length', () => {
    for (const [name, ms] of Object.entries(CHIMNEY_T)) expect(ms, name).toBeGreaterThan(0);
  });

  it('eases from 0 to 1 and stays inside it', () => {
    for (const ease of [easeInOut, easeInQuad, easeOutQuad]) {
      expect(ease(0)).toBeCloseTo(0, 6);
      expect(ease(1)).toBeCloseTo(1, 6);
      for (let t = -0.5; t <= 1.5; t += 0.05) {
        expect(ease(t)).toBeGreaterThanOrEqual(0);
        expect(ease(t)).toBeLessThanOrEqual(1);
      }
    }
    // The sleigh slows as it arrives; the present speeds up as it falls.
    expect(easeOutQuad(0.5)).toBeGreaterThan(0.5);
    expect(easeInQuad(0.5)).toBeLessThan(0.5);
  });
});
