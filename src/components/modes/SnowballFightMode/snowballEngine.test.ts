import { describe, expect, it } from 'vitest';
import { MAX_PARTICIPANTS } from '../../../constants';
import type { Entry } from '../../../types';
import {
  FLIGHT_T, MAX_BEATS, MAX_PER_SIDE, MAX_SALVO, MIN_BEATS, MIN_BEAT_GAP_MS, PARK, RANK_SCALE, SALVO_SPREAD_T, SNOW_T,
  assignSides, ballAt, beatsFor, landingPoint, layoutKids, pickHit, planVolley, poseAt, salvoFor, throwsFor,
} from './snowballEngine';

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

const SEEDS = [1, 2, 3, 4, 5, 6];
const FIGHTS = COUNTS.filter((n) => n >= 2);
const chosenFor = (n: number, seed: number) => (seed * 5) % n;

/** Seeded PRNG (mulberry32), so every script in these tests is reproducible. */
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

/** The misses grouped into salvos: a new salvo starts after a gap wider than the spread. */
function salvos(n: number, chosen: number, seed: number) {
  const misses = planVolley(n, chosen, seeded(seed)).throws.filter((th) => th.outcome !== 'hit');
  const groups: (typeof misses)[] = [];
  for (const th of misses) {
    const last = groups[groups.length - 1];
    if (last && th.launchT - last[0].launchT <= SALVO_SPREAD_T + 1e-9) last.push(th);
    else groups.push([th]);
  }
  return groups;
}

describe('beatsFor, salvoFor and throwsFor', () => {
  it('adds beats with the crowd and stops at the cap', () => {
    expect([0, 1, 2].map(beatsFor)).toEqual([0, 0, MIN_BEATS + 1]);
    for (let n = 3; n <= MAX_PARTICIPANTS; n++) expect(beatsFor(n), `${n}`).toBeGreaterThanOrEqual(beatsFor(n - 1));
    expect(beatsFor(MAX_PARTICIPANTS)).toBe(MAX_BEATS);
  });

  it('throws at least two snowballs at a time, more with a crowd, never more than there are kids', () => {
    expect([0, 1].map(salvoFor)).toEqual([0, 0]);
    for (let n = 2; n <= MAX_PARTICIPANTS; n++) {
      expect(salvoFor(n), `${n}`).toBeGreaterThanOrEqual(2);
      expect(salvoFor(n), `${n}`).toBeLessThanOrEqual(Math.min(n, MAX_SALVO));
      if (n > 2) expect(salvoFor(n), `${n}`).toBeGreaterThanOrEqual(salvoFor(n - 1));
    }
    expect(salvoFor(MAX_PARTICIPANTS)).toBe(MAX_SALVO);
  });

  it('counts every miss in every salvo, plus the one hit', () => {
    expect([0, 1].map(throwsFor)).toEqual([0, 0]);
    for (let n = 2; n <= MAX_PARTICIPANTS; n++) {
      expect(throwsFor(n), `${n}`).toBe((beatsFor(n) - 1) * salvoFor(n) + 1);
    }
  });
});

describe('planVolley', () => {
  it('has no fight for a lone kid', () => {
    const plan = planVolley(1, 0, seeded(1));
    expect(plan.sides).toEqual(assignSides(1));
    expect(plan.throws).toEqual([]);
    expect(planVolley(0, 0).throws).toEqual([]);
  });

  it('ends on exactly one hit, last to land, on the chosen kid (fairness)', () => {
    for (const n of FIGHTS) for (const seed of SEEDS) {
      const chosen = chosenFor(n, seed);
      const { throws } = planVolley(n, chosen, seeded(seed));
      const hits = throws.filter((th) => th.outcome === 'hit');
      expect(throws, `${n}/${seed}`).toHaveLength(throwsFor(n));
      expect(hits, `${n}/${seed}`).toHaveLength(1);
      expect(hits[0].target, `${n}/${seed}`).toBe(chosen);
      expect(hits[0].landT, `${n}/${seed}`).toBe(1);
      expect(throws[throws.length - 1], `${n}/${seed}`).toBe(hits[0]);
      for (const th of throws) {
        if (th !== hits[0]) expect(th.landT, `${n}/${seed}`).toBeLessThan(hits[0].launchT);
      }
    }
  });

  it('only ever throws from one fort at the other', () => {
    for (const n of FIGHTS) for (const seed of SEEDS) {
      const { sides, throws } = planVolley(n, chosenFor(n, seed), seeded(seed));
      expect(sides, `${n}`).toEqual(assignSides(n));
      for (const th of throws) {
        expect(sides[th.thrower], `${n}/${seed}`).toBeDefined();
        expect(sides[th.target], `${n}/${seed}`).toBeDefined();
        expect(th.thrower, `${n}/${seed}`).not.toBe(th.target);
        expect(sides[th.thrower], `${n}/${seed}`).not.toBe(sides[th.target]);
      }
    }
  });

  it('keeps every throw in order and inside the volley', () => {
    for (const n of FIGHTS) for (const seed of SEEDS) {
      const { throws } = planVolley(n, chosenFor(n, seed), seeded(seed));
      throws.forEach((th, k) => {
        expect(th.launchT, `${n}/${seed}/${k}`).toBeGreaterThanOrEqual(0);
        expect(th.landT, `${n}/${seed}/${k}`).toBeLessThanOrEqual(1);
        expect(th.landT - th.launchT, `${n}/${seed}/${k}`).toBeCloseTo(FLIGHT_T);
        if (k > 0) expect(th.launchT, `${n}/${seed}/${k}`).toBeGreaterThanOrEqual(throws[k - 1].launchT);
      });
    }
  });

  it('throws in salvos: several kids at once, each throwing one ball (the point of the fight)', () => {
    for (const n of FIGHTS) for (const seed of SEEDS) {
      const chosen = chosenFor(n, seed);
      const groups = salvos(n, chosen, seed);
      expect(groups, `${n}/${seed}`).toHaveLength(beatsFor(n) - 1);
      for (const g of groups) {
        expect(g, `${n}/${seed}`).toHaveLength(salvoFor(n));
        expect(new Set(g.map((th) => th.thrower)).size, `${n}/${seed}`).toBe(g.length);
        // Every ball of a salvo is in the air together.
        const lastLaunch = Math.max(...g.map((th) => th.launchT));
        const firstLanding = Math.min(...g.map((th) => th.landT));
        expect(lastLaunch, `${n}/${seed}`).toBeLessThan(firstLanding);
      }
    }
  });

  it('picks up the tempo from salvo to salvo without becoming a blur', () => {
    for (const n of FIGHTS) {
      const starts = salvos(n, 0, n).map((g) => g[0].launchT);
      const gaps = starts.slice(1).map((t, k) => t - starts[k]);
      for (let k = 1; k < gaps.length; k++) expect(gaps[k], `${n}/${k}`).toBeLessThanOrEqual(gaps[k - 1] + 1e-9);
      for (const g of gaps) expect(g * SNOW_T.volley, `${n}`).toBeGreaterThanOrEqual(MIN_BEAT_GAP_MS);
    }
  });

  it('gives the chosen kid a near-miss first when there are three or more', () => {
    for (const n of FIGHTS.filter((c) => c >= 3)) for (const seed of SEEDS) {
      const chosen = chosenFor(n, seed);
      const { throws } = planVolley(n, chosen, seeded(seed));
      expect(
        throws.some((th) => th.target === chosen && (th.outcome === 'duck' || th.outcome === 'wall')),
        `${n}/${seed}`,
      ).toBe(true);
    }
  });
});

describe('landingPoint', () => {
  it('brings only the hit down on a kid', () => {
    for (const n of FIGHTS) for (const seed of SEEDS) {
      const plan = planVolley(n, chosenFor(n, seed), seeded(seed));
      const spots = layoutKids(plan.sides);
      for (const th of plan.throws) {
        const p = landingPoint(th, spots);
        if (th.outcome === 'hit') {
          expect(p).toEqual({ x: spots[th.target].x, y: spots[th.target].y });
          continue;
        }
        for (const s of spots) {
          expect(Math.hypot(p.x - s.x, p.y - s.y), `${n}/${seed}/${th.outcome}`)
            .toBeGreaterThanOrEqual(PARK.KID_R * s.scale + PARK.BALL_R);
        }
      }
    }
  });
});

describe('ballAt', () => {
  it('leaves the thrower, peaks above both ends and arrives at the landing point', () => {
    for (const n of [2, 9, 30]) for (const seed of SEEDS) {
      const plan = planVolley(n, chosenFor(n, seed), seeded(seed));
      const spots = layoutKids(plan.sides);
      for (const th of plan.throws) {
        const from = { x: spots[th.thrower].x, y: spots[th.thrower].y };
        const to = landingPoint(th, spots);
        const start = ballAt(th, th.launchT, from, to);
        const mid = ballAt(th, (th.launchT + th.landT) / 2, from, to);
        const end = ballAt(th, th.landT, from, to);
        expect(start.x).toBeCloseTo(from.x);
        expect(start.y).toBeCloseTo(from.y);
        expect(end.x).toBeCloseTo(to.x);
        expect(end.y).toBeCloseTo(to.y);
        expect(mid.y).toBeLessThan(Math.min(from.y, to.y));
        expect(mid.y).toBeGreaterThan(0);
      }
    }
  });
});

describe('poseAt', () => {
  it('buries the chosen kid at the end and nobody else, ever', () => {
    for (const n of FIGHTS) for (const seed of SEEDS) {
      const chosen = chosenFor(n, seed);
      const plan = planVolley(n, chosen, seeded(seed));
      for (let k = 0; k <= 200; k++) {
        const t = k / 200;
        for (let i = 0; i < n; i++) {
          const buried = poseAt(plan, i, t) === 'buried';
          expect(buried, `${n}/${seed}/${i}/${t}`).toBe(i === chosen && t >= 1);
        }
      }
    }
  });

  it('leaves a lone kid idle', () => {
    expect(poseAt(planVolley(1, 0), 0, 1)).toBe('idle');
  });
});
