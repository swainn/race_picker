import { describe, expect, it } from 'vitest';
import { MAX_PARTICIPANTS } from '../../../constants';
import type { Entry } from '../../../types';
import {
  CRACK_SPAN, DRIP, ICE, MAX_FAKE_OUTS, RUN, RUN_END, WOBBLE,
  crackPulseAt, dripRateAt, fakeOutsFor, fallTipY, icicleXs, layoutSpots, pickDropped, planMelt, planRuns,
  rowsFor, runnerDir, runnerDistance, runnerX, wobbleAt,
} from './icicleEngine';

const COUNTS = Array.from({ length: MAX_PARTICIPANTS }, (_, i) => i + 1);

describe('layoutSpots', () => {
  it('places everyone, and nobody for an empty lodge', () => {
    for (const n of COUNTS) expect(layoutSpots(n), `${n}`).toHaveLength(n);
    expect(layoutSpots(0)).toEqual([]);
    expect(layoutSpots(-3)).toEqual([]);
  });

  it('keeps every figure on the canvas, under an eave whose icicles clear its hat', () => {
    for (const n of COUNTS) for (const s of layoutSpots(n)) {
      const half = (ICE.FIGURE_W * s.scale) / 2;
      expect(s.x - half, `${n}`).toBeGreaterThanOrEqual(ICE.LINE_L - 1e-6);
      expect(s.x + half, `${n}`).toBeLessThanOrEqual(ICE.LINE_R + 1e-6);
      expect(s.footY, `${n}`).toBeLessThanOrEqual(ICE.FRONT_Y);
      expect(s.eaveY, `${n}`).toBeGreaterThanOrEqual(ICE.ROOF_MIN_Y);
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

const SEEDS = [1, 2, 3, 4, 5, 6];
const cases = COUNTS.filter((n) => n >= 2).flatMap((n) =>
  SEEDS.map((seed) => ({ n, seed, chosen: (seed * 7) % n }))
);
const cracksOf = <E extends { kind: string }>(events: E[]) => events.filter((e) => e.kind === 'crack');

describe('fakeOutsFor', () => {
  it('scales with the crowd and stops at four', () => {
    expect([0, 1, 2, 3, 4, 5, 30].map(fakeOutsFor)).toEqual([0, 0, 1, 2, 3, 4, 4]);
    expect(MAX_FAKE_OUTS).toBe(4);
  });
});

describe('planMelt', () => {
  it('drops exactly one icicle, last, on the chosen participant (fairness)', () => {
    for (const { n, seed, chosen } of cases) {
      const events = planMelt(n, chosen, seeded(seed));
      expect(events.filter((e) => e.kind === 'fall'), `${n}/${seed}`).toHaveLength(1);
      expect(events[events.length - 1], `${n}/${seed}`).toEqual({ idx: chosen, at: 1, kind: 'fall' });
    }
  });

  it('keeps every event in range and in order', () => {
    for (const { n, seed, chosen } of cases) {
      let prev = 0;
      for (const e of planMelt(n, chosen, seeded(seed))) {
        expect(Number.isInteger(e.idx) && e.idx >= 0 && e.idx < n, `${n}/${seed}: idx ${e.idx}`).toBe(true);
        expect(e.at, `${n}/${seed}`).toBeGreaterThan(prev);
        expect(e.at, `${n}/${seed}`).toBeLessThanOrEqual(1);
        prev = e.at;
      }
    }
  });

  it('cracks the right number of icicles, each at most once', () => {
    let teased = 0;
    for (const { n, seed, chosen } of cases) {
      const cracks = cracksOf(planMelt(n, chosen, seeded(seed)));
      expect(cracks, `${n}/${seed}`).toHaveLength(fakeOutsFor(n));
      const onChosen = cracks.filter((c) => c.idx === chosen).length;
      expect(onChosen, `${n}/${seed}`).toBeLessThanOrEqual(n >= 3 ? 1 : 0);
      teased += onChosen;
      const others = cracks.filter((c) => c.idx !== chosen).map((c) => c.idx);
      expect(new Set(others).size, `${n}/${seed}`).toBe(others.length);
      // The last fake-out always points away from the icicle about to fall.
      expect(cracks[cracks.length - 1].idx, `${n}/${seed}`).not.toBe(chosen);
    }
    // Both branches are live: the chosen icicle is teased in some rounds, not all.
    expect(teased).toBeGreaterThan(0);
    expect(teased).toBeLessThan(cases.filter((c) => c.n >= 3).length);
  });

  it('tightens the gaps toward the drop, never below one crack length', () => {
    for (const { n, seed, chosen } of cases) {
      let prevAt = 0;
      let prevGap = Infinity;
      for (const e of planMelt(n, chosen, seeded(seed))) {
        const gap = e.at - prevAt;
        expect(gap, `${n}/${seed}`).toBeLessThan(prevGap);
        expect(gap, `${n}/${seed}`).toBeGreaterThanOrEqual(CRACK_SPAN);
        prevGap = gap;
        prevAt = e.at;
      }
    }
  });

  it('drops nothing on a lone survivor, and repeats for the same rand', () => {
    expect(planMelt(1, 0, seeded(1))).toEqual([]);
    expect(planMelt(0, 0, seeded(1))).toEqual([]);
    expect(planMelt(12, 3, seeded(9))).toEqual(planMelt(12, 3, seeded(9)));
  });
});

describe('the curves', () => {
  const N = 12;
  const events = planMelt(N, 3, seeded(9));
  const touched = new Set(cracksOf(events).map((c) => c.idx));
  const untouched = Array.from({ length: N }, (_, i) => i).find((i) => i !== 3 && !touched.has(i))!;
  const ts = Array.from({ length: 101 }, (_, k) => k / 100);

  it('spikes on a crack and settles within CRACK_SPAN', () => {
    for (const c of cracksOf(events)) {
      expect(crackPulseAt(events, c.idx, c.at)).toBe(1);
      expect(wobbleAt(events, c.idx, c.at)).toBe(1);
      expect(crackPulseAt(events, c.idx, c.at - 1e-6)).toBe(0);
      expect(crackPulseAt(events, c.idx, c.at + CRACK_SPAN + 1e-9)).toBe(0);
    }
  });

  it('keeps wobble in range and rising on an icicle nobody touched', () => {
    for (let i = 0; i < N; i++) for (const t of ts) {
      const w = wobbleAt(events, i, t);
      expect(w >= 0 && w <= 1, `${i}@${t}: ${w}`).toBe(true);
    }
    expect(wobbleAt(events, untouched, 0)).toBeCloseTo(WOBBLE.BASE, 9);
    expect(wobbleAt(events, untouched, 1)).toBeCloseTo(WOBBLE.PEAK, 9);
    for (let k = 1; k < ts.length; k++) {
      expect(wobbleAt(events, untouched, ts[k])).toBeGreaterThanOrEqual(wobbleAt(events, untouched, ts[k - 1]));
    }
  });

  it('drips faster as the sun works, and never slower', () => {
    for (let i = 0; i < N; i++) for (let k = 0; k < ts.length; k++) {
      const r = dripRateAt(events, i, ts[k]);
      expect(r).toBeGreaterThanOrEqual(DRIP.MIN);
      expect(r).toBeLessThanOrEqual(DRIP.MAX * DRIP.CRACK_BOOST + 1e-9);
      if (k > 0) expect(r).toBeGreaterThanOrEqual(dripRateAt(events, i, ts[k - 1]));
    }
    expect(dripRateAt(events, untouched, 0)).toBeCloseTo(DRIP.MIN, 9);
    expect(dripRateAt(events, untouched, 1)).toBeCloseTo(DRIP.MAX, 9);
  });

  it('gives the chosen icicle no tell before it falls', () => {
    for (const { n, seed, chosen } of cases) {
      const ev = planMelt(n, chosen, seeded(seed));
      const hit = new Set(cracksOf(ev).map((c) => c.idx));
      if (hit.has(chosen)) continue;
      const bystander = Array.from({ length: n }, (_, i) => i).find((i) => i !== chosen && !hit.has(i));
      if (bystander === undefined) continue; // small crowds: everyone else cracked
      for (const t of ts) {
        expect(wobbleAt(ev, chosen, t), `${n}/${seed}`).toBe(wobbleAt(ev, bystander, t));
        expect(dripRateAt(ev, chosen, t), `${n}/${seed}`).toBe(dripRateAt(ev, bystander, t));
      }
    }
  });
});

describe('planRuns', () => {
  const STEPS = Array.from({ length: 201 }, (_, k) => (RUN_END * k) / 200);

  it('hangs the fringe inside the strip, evenly', () => {
    const xs = icicleXs();
    expect(xs).toHaveLength(ICE.ICICLES_PER_ROW);
    for (let k = 0; k < xs.length; k++) {
      expect(xs[k]).toBeGreaterThan(ICE.LINE_L);
      expect(xs[k]).toBeLessThan(ICE.LINE_R);
      if (k > 0) expect(xs[k] - xs[k - 1]).toBeCloseTo(xs[1] - xs[0], 9);
    }
  });

  it('lands the chosen runner exactly under the falling icicle, in every seat (fairness)', () => {
    const xs = icicleXs();
    for (const n of COUNTS.filter((c) => c >= 2)) for (const seed of SEEDS) for (let chosen = 0; chosen < n; chosen++) {
      const spots = layoutSpots(n);
      const { runs, icicle } = planRuns(spots, chosen, seeded(seed * 100 + chosen));
      expect(runs, `${n}/${seed}/${chosen}`).toHaveLength(n);
      expect(icicle >= 0 && icicle < xs.length, `${n}/${seed}/${chosen}: icicle ${icicle}`).toBe(true);
      expect(runnerX(runs[chosen], RUN_END), `${n}/${seed}/${chosen}`).toBeCloseTo(xs[icicle], 6);
    }
  });

  it('keeps everyone else in the tier clear of the drop', () => {
    const xs = icicleXs();
    for (const n of COUNTS.filter((c) => c >= 2)) for (const seed of SEEDS) for (let chosen = 0; chosen < n; chosen++) {
      const spots = layoutSpots(n);
      const { runs, icicle } = planRuns(spots, chosen, seeded(seed * 100 + chosen));
      const clear = ICE.FIGURE_W * spots[chosen].scale * RUN.CLEAR;
      runs.forEach((run, i) => {
        if (i === chosen || spots[i].row !== spots[chosen].row) return;
        expect(Math.abs(runnerX(run, RUN_END) - xs[icicle]), `${n}/${seed}/${chosen}: ${i}`)
          .toBeGreaterThanOrEqual(clear - 1e-6);
      });
    }
  });

  it('still steers a bystander away when every redraw lands on the drop', () => {
    // A rand stuck on one value gives every runner in the tier the same beat and pace.
    for (const stuck of [0, 0.3, 0.5, 0.99]) {
      const spots = layoutSpots(10);
      const { runs, icicle } = planRuns(spots, 4, () => stuck);
      const hitX = icicleXs()[icicle];
      expect(runnerX(runs[4], RUN_END)).toBeCloseTo(hitX, 6);
      const clear = ICE.FIGURE_W * spots[4].scale * RUN.CLEAR;
      runs.forEach((run, i) => {
        if (i !== 4) expect(Math.abs(runnerX(run, RUN_END) - hitX), `${stuck}: ${i}`).toBeGreaterThanOrEqual(clear - 1e-6);
      });
    }
  });

  it('starts everyone at their spot and keeps them on the strip at a running pace', () => {
    for (const n of [2, 7, 10, 11, 23, MAX_PARTICIPANTS]) for (const seed of SEEDS) {
      const spots = layoutSpots(n);
      const { runs } = planRuns(spots, seed % n, seeded(seed));
      runs.forEach((run, i) => {
        const s = spots[i];
        const half = (ICE.FIGURE_W * s.scale) / 2;
        expect(runnerX(run, 0), `${n}/${seed}: ${i}`).toBeCloseTo(s.x, 6);
        expect(run.hi - run.lo, `${n}/${seed}: ${i}`)
          .toBeGreaterThanOrEqual((ICE.LINE_R - ICE.LINE_L - 2 * half) * RUN.MIN_RANGE - 1e-6);
        const speed = run.v * (run.hi - run.lo);
        expect(speed, `${n}/${seed}: ${i}`).toBeGreaterThan(RUN.SPEED_MIN * s.scale * 0.6);
        expect(speed, `${n}/${seed}: ${i}`).toBeLessThan(RUN.SPEED_MAX * s.scale * 1.4);
        let prev = runnerX(run, 0);
        for (const t of STEPS) {
          const x = runnerX(run, t);
          expect(x, `${n}/${seed}: ${i}@${t}`).toBeGreaterThanOrEqual(ICE.LINE_L + half - 1e-6);
          expect(x, `${n}/${seed}: ${i}@${t}`).toBeLessThanOrEqual(ICE.LINE_R - half + 1e-6);
          // No teleporting: a step never covers more ground than the pace allows.
          expect(Math.abs(x - prev), `${n}/${seed}: ${i}@${t}`).toBeLessThanOrEqual(speed * (RUN_END / 200) + 1e-6);
          prev = x;
        }
      });
    }
  });

  it('faces the way it is moving, and counts the ground it covers', () => {
    const spots = layoutSpots(8);
    const { runs } = planRuns(spots, 2, seeded(5));
    for (const run of runs) {
      let turns = 0;
      for (let k = 1; k < STEPS.length; k++) {
        const [a, b] = [STEPS[k - 1], STEPS[k]];
        if (runnerDir(run, a) !== runnerDir(run, b)) { turns++; continue; }
        expect(Math.sign(runnerX(run, b) - runnerX(run, a))).toBe(runnerDir(run, a));
      }
      expect(turns).toBeGreaterThan(0); // back and forth, not one pass
      expect(runnerDistance(run, 0)).toBe(0);
      expect(runnerDistance(run, RUN_END)).toBeCloseTo(run.v * (run.hi - run.lo) * RUN_END, 6);
      expect(runnerDistance(run, RUN_END * 2)).toBe(runnerDistance(run, RUN_END));
    }
  });

  it('drops nothing on a lone runner or an empty lodge, and repeats for the same rand', () => {
    expect(planRuns([], 0, seeded(1))).toEqual({ runs: [], icicle: -1 });
    const alone = planRuns(layoutSpots(1), 0, seeded(1));
    expect(alone.icicle).toBe(-1);
    expect(alone.runs).toHaveLength(1);
    expect(planRuns(layoutSpots(12), 0, seeded(1)).icicle).toBeGreaterThanOrEqual(0);
    expect(planRuns(layoutSpots(12), 3, seeded(9))).toEqual(planRuns(layoutSpots(12), 3, seeded(9)));
  });
});
