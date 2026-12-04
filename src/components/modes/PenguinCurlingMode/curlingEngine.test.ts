import { describe, expect, it } from 'vitest';
import { MAX_PARTICIPANTS } from '../../../constants';
import type { Entry } from '../../../types';
import {
  CONTACT, CURL_T, MIN_SEP, RINK, TURN_AT, WIN_MARGIN,
  distanceToButton, isMoving, layoutQueue, leaderAt, pickClosest, planEnd, positionAt,
} from './curlingEngine';

const COUNTS = Array.from({ length: MAX_PARTICIPANTS }, (_, i) => i + 1);
const SAMPLES = 1200;
const MAX_STEP = 12;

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
const gap = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

describe('layoutQueue', () => {
  it('queues everyone at the near end without overlap', () => {
    expect(layoutQueue(0)).toEqual([]);
    expect(layoutQueue(-3)).toEqual([]);
    for (const n of COUNTS) {
      const q = layoutQueue(n);
      expect(q, `${n}`).toHaveLength(n);
      for (let i = 0; i < n; i++) {
        expect(q[i].x - RINK.PENGUIN_R).toBeGreaterThan(RINK.L);
        expect(q[i].x + RINK.PENGUIN_R).toBeLessThan(RINK.HOG_X);
        expect(q[i].y - RINK.PENGUIN_R).toBeGreaterThan(RINK.T);
        expect(q[i].y + RINK.PENGUIN_R).toBeLessThan(RINK.B);
        for (let j = i + 1; j < n; j++) expect(gap(q[i], q[j]), `${n}: ${i},${j}`).toBeGreaterThanOrEqual(MIN_SEP);
      }
    }
  });
});

describe('pickClosest', () => {
  const entries: Entry[] = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, name: `P${i + 1}` }));
  const trials = 16000;
  const expected = trials / entries.length;

  it('picks every participant equally often (fairness)', () => {
    const counts = new Map<number, number>();
    for (let t = 0; t < trials; t++) {
      const c = pickClosest(entries);
      counts.set(c.id, (counts.get(c.id) ?? 0) + 1);
    }
    for (const e of entries) {
      expect(counts.get(e.id) ?? 0, e.name).toBeGreaterThan(expected * 0.9);
      expect(counts.get(e.id) ?? 0, e.name).toBeLessThan(expected * 1.1);
    }
  });

  it('does not care when a penguin throws (fairness)', () => {
    const byRank = new Array<number>(entries.length).fill(0);
    for (let t = 0; t < trials; t++) {
      const idx = entries.indexOf(pickClosest(entries));
      byRank[planEnd(entries.length, idx).order.indexOf(idx)]++;
    }
    for (const [rank, got] of byRank.entries()) {
      expect(got, `throw ${rank}`).toBeGreaterThan(expected * 0.9);
      expect(got, `throw ${rank}`).toBeLessThan(expected * 1.1);
    }
  });
});

describe('planEnd', () => {
  const cases = COUNTS.flatMap((n) => [1, 2, 3, 4, 5, 6].map((seed) => ({ n, seed, chosen: (seed * 7) % n })));
  const planFor = (c: { n: number; seed: number; chosen: number }) => planEnd(c.n, c.chosen, seeded(c.seed));

  it('writes one plan per penguin and a full throwing order', () => {
    expect(planEnd(0, 0).penguins).toEqual([]);
    for (const c of cases) {
      const plan = planFor(c);
      expect(plan.penguins).toHaveLength(c.n);
      expect([...plan.order].sort((a, b) => a - b)).toEqual(Array.from({ length: c.n }, (_, i) => i));
    }
  });

  it('draws the throwing order without looking at the pick', () => {
    for (const n of COUNTS) {
      if (n < 3) continue;
      expect(planEnd(n, 0, seeded(n)).order, `${n}`).toEqual(planEnd(n, n - 1, seeded(n)).order);
    }
  });

  it('rests the chosen penguin closest to the button by the margin (fairness)', () => {
    for (const c of cases) {
      const { penguins } = planFor(c);
      const best = distanceToButton(positionAt(penguins[c.chosen], 1));
      penguins.forEach((p, i) => {
        if (i === c.chosen) return;
        expect(distanceToButton(positionAt(p, 1)), `${c.n}/${c.seed}/${i}`).toBeGreaterThanOrEqual(best + WIN_MARGIN - 1e-9);
      });
      expect(leaderAt(penguins, 1)).toBe(c.chosen);
    }
  });

  it('never rests two penguins on top of each other', () => {
    for (const c of cases) {
      const { penguins } = planFor(c);
      for (let i = 0; i < c.n; i++) for (let j = i + 1; j < c.n; j++) {
        expect(gap(positionAt(penguins[i], 1), positionAt(penguins[j], 1)), `${c.n}/${c.seed}: ${i},${j}`)
          .toBeGreaterThanOrEqual(MIN_SEP - 1e-9);
      }
    }
  });

  it('keeps every penguin on the sheet and never teleports one', () => {
    for (const c of cases) {
      for (const p of planFor(c).penguins) {
        let prev = positionAt(p, 0);
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, jump = 0;
        for (let s = 0; s <= SAMPLES; s++) {
          const at = positionAt(p, s / SAMPLES);
          minX = Math.min(minX, at.x); maxX = Math.max(maxX, at.x);
          minY = Math.min(minY, at.y); maxY = Math.max(maxY, at.y);
          jump = Math.max(jump, gap(at, prev));
          prev = at;
        }
        const label = `${c.n}/${c.seed}`;
        expect(minX - RINK.PENGUIN_R, label).toBeGreaterThanOrEqual(RINK.L);
        expect(maxX + RINK.PENGUIN_R, label).toBeLessThanOrEqual(RINK.R);
        expect(minY - RINK.PENGUIN_R, label).toBeGreaterThanOrEqual(RINK.T);
        expect(maxY + RINK.PENGUIN_R, label).toBeLessThanOrEqual(RINK.B);
        expect(jump, label).toBeLessThan(MAX_STEP);
      }
    }
  });

  it('starts everyone in the queue and stops everyone before the end', () => {
    for (const c of cases) {
      const { penguins } = planFor(c);
      const queue = layoutQueue(c.n);
      penguins.forEach((p, i) => {
        expect(positionAt(p, 0)).toEqual(queue[i]);
        expect(p.launchAt).toBeGreaterThan(0);
        expect(p.arriveAt).toBeGreaterThan(p.launchAt);
        expect(p.bump ? p.bump.until : p.arriveAt).toBeLessThan(1);
        expect(positionAt(p, 0.999)).toEqual(p.final);
        if (!p.bump) expect(p.rest).toEqual(p.final);
        expect(isMoving(p, 0)).toBe(false);
        expect(isMoving(p, (p.launchAt + p.arriveAt) / 2)).toBe(true);
        expect(isMoving(p, 0.999)).toBe(false);
      });
    }
  });

  it('makes every bump a real contact', () => {
    let bumps = 0;
    for (const c of cases) {
      const { penguins } = planFor(c);
      const bumpers = new Set<number>();
      penguins.forEach((p, i) => {
        if (!p.bump) return;
        bumps++;
        const by = penguins[p.bump.by];
        expect(p.bump.by).not.toBe(i);
        expect(by.bump, 'a bumper is never bumped').toBeNull();
        expect(bumpers.has(p.bump.by), 'one bump per bumper').toBe(false);
        bumpers.add(p.bump.by);
        expect(by.launchAt).toBeLessThan(p.bump.at);
        expect(by.arriveAt).toBeGreaterThan(p.bump.at);
        expect(p.arriveAt).toBeLessThanOrEqual(p.bump.at);
        expect(positionAt(p, p.bump.at)).toEqual(p.rest);
        expect(gap(positionAt(by, p.bump.at), p.rest), `${c.n}/${c.seed}/${i}`).toBeCloseTo(CONTACT, 6);
        expect(p.bump.until).toBeGreaterThan(p.bump.at);
      });
    }
    expect(bumps).toBeGreaterThan(cases.length / 2);
  });

  it('keeps the chosen penguin off the lead at the turn', () => {
    const seen = new Set<string>();
    for (const c of cases) {
      const plan = planFor(c);
      seen.add(plan.drama);
      if (c.n < 2) { expect(plan.drama).toBe('solo'); continue; }
      expect(leaderAt(plan.penguins, TURN_AT), `${c.n}/${c.seed} ${plan.drama}`).not.toBe(c.chosen);
      const p = plan.penguins[c.chosen];
      if (plan.drama === 'last-wave') expect(p.launchAt).toBeGreaterThan(TURN_AT);
      if (plan.drama === 'bumped-in') expect(p.bump?.at ?? 0).toBeGreaterThan(TURN_AT);
      if (plan.drama === 'takeout') {
        const lead = plan.penguins[leaderAt(plan.penguins, TURN_AT)];
        expect(lead.bump?.at ?? 0).toBeGreaterThan(TURN_AT);
      }
    }
    expect([...seen].sort()).toEqual(['bumped-in', 'last-wave', 'solo', 'takeout']);
  });

  // Bodies interpenetrate when centres are closer than CONTACT. The only
  // contacts the script may stage are its bumps.
  const ghostPairs = (n: number, seed: number): string[] => {
    const { penguins } = planEnd(n, (seed * 7) % n, seeded(seed * 101 + n));
    const scripted = (i: number, j: number) => penguins[j].bump?.by === i || penguins[i].bump?.by === j;
    const pairs = new Set<string>();
    for (let s = 0; s <= SAMPLES; s++) {
      const t = s / SAMPLES;
      const pos = penguins.map((p) => positionAt(p, t));
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        if (t <= penguins[i].launchAt || t <= penguins[j].launchAt || scripted(i, j)) continue;
        if (gap(pos[i], pos[j]) < CONTACT - 1e-6) pairs.add(`${n}/${seed}: ${i},${j}`);
      }
    }
    return [...pairs];
  };
  const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const ROOMY = 19;

  it('never lets a penguin on the ice pass through another, up to a roomy sheet', () => {
    const ghosts = COUNTS.filter((n) => n <= ROOMY).flatMap((n) => SEEDS.flatMap((seed) => ghostPairs(n, seed)));
    expect(ghosts).toEqual([]);
  });

  it('keeps pass-throughs rare even on a full sheet', () => {
    // Thirty bodies cannot always be threaded; what is left must stay a rarity
    // (it was about thirty pairs a round before slides were kept apart).
    let total = 0;
    for (const n of COUNTS) {
      if (n <= ROOMY) continue;
      for (const seed of SEEDS) {
        const pairs = ghostPairs(n, seed);
        expect(pairs.length, `${n}/${seed}`).toBeLessThanOrEqual(4);
        total += pairs.length;
      }
    }
    expect(total / ((MAX_PARTICIPANTS - ROOMY) * SEEDS.length)).toBeLessThan(0.5);
  });

  it('sends the front of the queue first inside a wave', () => {
    for (const n of COUNTS) {
      if (n < 3) continue;
      const { penguins, order } = planEnd(n, 0, seeded(n));
      for (let r = 1; r < n; r++) {
        const a = penguins[order[r - 1]], b = penguins[order[r]];
        expect(b.launchAt, `${n}: throw ${r}`).toBeGreaterThan(a.launchAt);
        if (b.launchAt - a.launchAt < 0.02) expect(b.start.x, `${n}: throw ${r}`).toBeLessThanOrEqual(a.start.x);
      }
    }
  });

  it('throws last when there are only two', () => {
    for (const chosen of [0, 1]) {
      const plan = planEnd(2, chosen, seeded(3));
      expect(plan.order).toEqual([1 - chosen, chosen]);
      expect(plan.drama).toBe('last-wave');
    }
  });
});

describe('timing', () => {
  it('gives every beat a positive length', () => {
    for (const [name, ms] of Object.entries(CURL_T)) expect(ms, name).toBeGreaterThan(0);
  });
});
