# Icicle Drop Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an `icicle-drop` game mode: every participant stands under the eaves of a snowy ski lodge with an icicle overhead, the sun comes out, a few icicles crack and hold, then one snaps and buries the participant beneath it. The last one left standing is the champion.

**Architecture:** A self-contained folder under `src/components/modes/IcicleDropMode/`, laid out like `PieEatingMode`. The dropped participant is drawn uniformly before the countdown. A pure planner then writes the round as an ordered script of crack and fall events in normalized time, with exactly one fall, on that participant. The canvas component only plays the script back.

**Tech Stack:** React 19 + TypeScript (strict), Vite, Canvas 2D, Vitest. No new dependencies (no `matter-js`).

**Spec:** None. The Design section below is the design. It is a proposal and has not been approved yet, so read it first and correct anything before Task 1.

## Design

- **What you see:** the front of a snow-covered ski lodge, face-on, with one to three tiers of eaves: porch at the bottom, balcony above it, roof edge at the top. Each tier holds at most 10 bundled-up figures in a row (coat in the participant's player colour, avatar or initials as the face, name label under the boots); upper tiers are drawn smaller. One icicle hangs directly above each figure. After a countdown the sun comes out and every icicle drips and trembles. An icicle cracks loudly, wobbles, the figure under it flinches, and it holds. That happens up to four times, faster each time, while the drips speed up. Then one icicle snaps and falls, and its figure vanishes into a puff of snow with just a hat on top.
- **Who wins:** the buried participant is **out** for that round. This is an elimination mode like Whac-a-Mole and Turkey Escape: the first one hit finishes last, and the last one standing is the champion. Registry flag `survivalOrder: true`.
- **One left:** nothing falls. `App.startRace` and `App.handleRaceComplete` already auto-declare a lone remaining entry without starting a round; the wrapper turns that into the gold champion card, as `WhacAMoleMode.tsx` does, and the canvas shows the champion alone under a dry eave in full sun.
- **Fairness:** `pickDropped` draws uniformly before the countdown. `planMelt` takes the chosen index as an input. The fake-out cracks are aimed at other participants chosen after the draw, plus at most one on the chosen participant when three or more are in play. The chosen icicle wobbles and drips exactly like an untouched bystander's until it falls, so nothing on screen gives it away.
- **Guaranteed ending:** the script's last event is the fall, at normalized time 1. The script holds no clock time, so changing the pacing setting mid-round changes the speed and nothing else.
- **Settings:** pacing (slow / normal / fast), use participant photos as faces, sound effects, music.
- **Not included:** player control, more than one drop per round, replay.
- **Christmas mode:** a separate plan (`2026-11-30-christmas-mode.md`) adds an app-wide "Christmas mode" toggle. This mode is always winter-themed and does not read that toggle.

## Global Constraints

- The pick is `shuffle(entries)[0]` from `src/utils/array.ts`, taken before the animation starts. Nothing drawn or scripted may change it.
- Layouts must hold `MAX_PARTICIPANTS` (30, from `src/constants.ts`) and must work for 1.
- No new runtime dependencies.
- Animation runs in one `requestAnimationFrame` loop mounted once; per-frame state lives in `useRef`, and the loop reads props through a `propsRef`.
- Read images only through `getEntryImages` / `getPreferredEntryImage`.
- Settings persist through a module singleton + `useSyncExternalStore`, with `localStorage` wrapped in try/catch. Storage key: `gamified_picker_icicle_drop_settings`.
- `onWinner` is called at the **end** of the puff beat, because the winner card covers the canvas.
- The canvas backing store matches its displayed size in device pixels. At the top of every frame:

```ts
const dpr = window.devicePixelRatio || 1;
const w = Math.max(ICE.CANVAS_W, Math.round(canvas.clientWidth * dpr));
const h = Math.round(w * (ICE.CANVAS_H / ICE.CANVAS_W));
if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
const scale = canvas.width / ICE.CANVAS_W;
ctx.setTransform(scale, 0, 0, scale, 0, 0);
```

  Multiply any `shadowBlur` by `scale`; it ignores the transform.
- Verification for every task: `npm run build`, `npm run lint`, `npm run test -- --run`. Dev server for manual checks: `npm run dev -- --port 5174`.
- Work on a branch `feat/icicle-drop-mode` cut from an up-to-date `main`.

## Review Focus

1. **The wrong icicle, or a second one.** Exactly one `'fall'`, last, on the chosen index, for every count and seed. Test in Task 2.
2. **Thirty participants.** Three tiers must fit on the canvas, no two figures overlapping, every icicle tip clear of the hat below it. Test in Task 1.
3. **One participant left.** No round may run and nothing may fall; the survivor gets the gold card. `planMelt(1, 0)` returns `[]` (test in Task 2); manual check in Task 5.
4. **Pacing changed mid-round.** The script must not jump, skip a crack or change who is hit. Manual check in Task 5.
5. **Reset or mode switch mid-round.** The mode remounts; audio must stop and no `onWinner` may fire afterward. Manual check in Task 5.

## File Structure

```
src/components/modes/IcicleDropMode/
  icicleEngine.ts                 pure: constants, tier layout, the pick, the melt script, curves
  icicleEngine.test.ts
  icicleSprites.ts                pure painting: lodge, figure, icicle, drips, snow puff
  icicleAudio.ts                  synth sound on utils/synth
  icicleDropSettingsStore.ts      persisted settings
  IcicleDropSettings.tsx          settings panel
  IcicleDropGame.tsx              canvas + loop + WinnerDialog
  IcicleDropGame.css
  IcicleDropMode.tsx              ModeViewProps wrapper + start/reset buttons

src/components/modes/types.ts      MODIFY: add 'icicle-drop' to GameMode
src/components/modes/themes.ts     MODIFY: add icicleDropTheme
src/components/modes/registry.ts   MODIFY: lazy import + registry entry
README.md, CLAUDE.md               MODIFY: mode lists
```

---

### Task 1: Engine — tiers, pick and the fall curve

**Files:**
- Create: `src/components/modes/IcicleDropMode/icicleEngine.ts`
- Test: `src/components/modes/IcicleDropMode/icicleEngine.test.ts`

**Interfaces:**
- Consumes: `shuffle` from `src/utils/array.ts`, `Entry` from `src/types`, `MAX_PARTICIPANTS` from `src/constants`.
- Produces:

```ts
export const ICE = {
  CANVAS_W: 720, CANVAS_H: 560,
  LINE_L: 50, LINE_R: 670,     // strip the figures may occupy
  FRONT_Y: 506,                // boots line of the front (porch) row
  ROW_GAP: 150,                // vertical gap between tiers
  ROOF_MIN_Y: 90,              // no eave may sit above this line
  FIGURE_W: 54, FIGURE_H: 78,  // at scale 1; FIGURE_H is boots to top of hat
  EAVE_DY: 130,                // eave line above the boots, at scale 1
  ICICLE_LEN: 34, ICICLE_W: 14,
  MIN_CLEARANCE: 12,           // least gap between an icicle tip and the hat below it
  MAX_PER_ROW: 10,
} as const;

/** Beats of a round in ms, before the speed multiplier. */
export const ICE_T = { countdown: 900, melt: 7000, fall: 480, puff: 900, done: 500 } as const;

/** One participant's place. The icicle hangs at the same `x`, so it is directly overhead by construction. */
export interface DropSpot {
  x: number;
  footY: number;   // boots
  headY: number;   // top of the hat: footY - FIGURE_H * scale
  eaveY: number;   // where the icicle is rooted: footY - EAVE_DY * scale
  tipY: number;    // resting icicle tip: eaveY + ICICLE_LEN * scale
  row: number;     // 0 is the back (highest) tier
  scale: number;   // 1 - fromFront * 0.1
}

export function rowsFor(count: number): number;
export function layoutSpots(count: number): DropSpot[];
export function pickDropped(entries: Entry[]): Entry;
/** y of the falling icicle's tip, u in [0, 1] through the fall beat. */
export function fallTipY(spot: DropSpot, u: number): number;
```

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm run test -- --run src/components/modes/IcicleDropMode/icicleEngine.test.ts`
Expected: FAIL, cannot resolve `./icicleEngine`.

- [ ] **Step 3: Implement `icicleEngine.ts`**

`layoutSpots` follows `layoutSeats` in `PieEatingMode/pieEngine.ts`: `rows = ceil(count / MAX_PER_ROW)`, `perRow = ceil(count / rows)`, row 0 at the back, a short last row spread along the full strip, `footY = FRONT_Y - fromFront * ROW_GAP`, `scale = 1 - fromFront * 0.1`; the other fields are derived as the interface comments say. `fallTipY` is `tipY + (headY - tipY) * u * u` with `u` clamped to `[0, 1]`, and returns `headY` itself at `u >= 1` so the landing never depends on rounding.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run test -- --run src/components/modes/IcicleDropMode/icicleEngine.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/modes/IcicleDropMode/icicleEngine.ts src/components/modes/IcicleDropMode/icicleEngine.test.ts
git commit -m "feat(icicle-drop): add tier layout, uniform pick and fall curve"
```

---

### Task 2: Engine — the melt script

**Files:**
- Modify: `src/components/modes/IcicleDropMode/icicleEngine.ts`
- Modify: `src/components/modes/IcicleDropMode/icicleEngine.test.ts`

**Interfaces:**
- Consumes: nothing beyond Task 1.
- Produces:

```ts
export const MAX_FAKE_OUTS = 4;
/** How long a crack's shake lasts, in normalized time. No gap in a script is shorter. */
export const CRACK_SPAN = 0.06;
/** Each gap is the one before it times a ratio drawn once per round from this range. */
export const GAP_RATIO = { MIN: 0.68, MAX: 0.82 } as const;
/** Fraction of full wobble for an icicle that is not cracking: BASE at t = 0, PEAK at t = 1. */
export const WOBBLE = { BASE: 0.08, PEAK: 0.4 } as const;
/** Drips per whole melt beat; an icicle that has cracked drips CRACK_BOOST times faster. */
export const DRIP = { MIN: 4, MAX: 40, CRACK_BOOST: 1.4 } as const;

export type MeltKind = 'crack' | 'fall';
export interface MeltEvent { idx: number; at: number; kind: MeltKind }

/** Cracks before the drop: min(count - 1, MAX_FAKE_OUTS), and 0 for count <= 1. */
export function fakeOutsFor(count: number): number;
/** The round's script, in order. Empty for count <= 1: nothing falls on a lone survivor. */
export function planMelt(count: number, chosenIdx: number, rand?: () => number): MeltEvent[];
/** 1 at the instant icicle `idx` cracks, falling linearly to 0 over CRACK_SPAN; 0 otherwise. */
export function crackPulseAt(events: MeltEvent[], idx: number, t: number): number;
/** Wobble amplitude of icicle `idx` in [0, 1]. */
export function wobbleAt(events: MeltEvent[], idx: number, t: number): number;
/** Drip rate of icicle `idx`, in drips per whole melt beat. */
export function dripRateAt(events: MeltEvent[], idx: number, t: number): number;
```

- [ ] **Step 1: Write the failing tests** (append to `icicleEngine.test.ts`; merge the import into the existing one)

```ts
import {
  CRACK_SPAN, DRIP, MAX_FAKE_OUTS, WOBBLE,
  crackPulseAt, dripRateAt, fakeOutsFor, planMelt, wobbleAt,
} from './icicleEngine';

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
const cracksOf = (events: { kind: string; idx: number }[]) => events.filter((e) => e.kind === 'crack');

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
    for (const c of cracksOf(events) as { idx: number; at: number }[]) {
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
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm run test -- --run src/components/modes/IcicleDropMode/icicleEngine.test.ts`
Expected: FAIL, `planMelt` is not exported.

- [ ] **Step 3: Implement the script and the curves**

`planMelt` is the one algorithm the signatures do not determine. It must draw only from `rand` (default `Math.random`), not from `utils/array`'s `shuffle`, or the seeded tests cannot repeat it.

```
count <= 1          -> []
cracks  = fakeOutsFor(count)
others  = every index except chosenIdx, Fisher-Yates shuffled with rand
targets = others.slice(0, cracks)
if count >= 3 and rand() < 0.5:
    targets[floor(rand() * (cracks - 1))] = chosenIdx     // never the last crack
r       = GAP_RATIO.MIN + rand() * (GAP_RATIO.MAX - GAP_RATIO.MIN)
gap k   = r^k / sum(r^0 .. r^cracks)          k = 0 .. cracks
at k    = gap 0 + ... + gap k                 the last one written as exactly 1
events  = targets as 'crack' at 0 .. cracks-1, then { idx: chosenIdx, at: 1, kind: 'fall' }
```

The curves, with `t` clamped to `[0, 1]`. Both ignore the `'fall'` event, which is what the no-tell test checks.

```
crackPulseAt = for a crack on idx with at <= t < at + CRACK_SPAN: 1 - (t - at) / CRACK_SPAN; else 0
wobbleAt     = max(WOBBLE.BASE + (WOBBLE.PEAK - WOBBLE.BASE) * t*t, crackPulseAt)
dripRateAt   = (DRIP.MIN + (DRIP.MAX - DRIP.MIN) * t*t) * (idx has a crack with at <= t ? DRIP.CRACK_BOOST : 1)
```

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run test -- --run src/components/modes/IcicleDropMode/icicleEngine.test.ts`
Expected: PASS. If the crack-length test fails, raise `GAP_RATIO.MIN`; do not shorten `CRACK_SPAN`.

- [ ] **Step 5: Commit**

```bash
git add src/components/modes/IcicleDropMode/icicleEngine.ts src/components/modes/IcicleDropMode/icicleEngine.test.ts
git commit -m "feat(icicle-drop): add melt script planner and wobble/drip curves"
```

---

### Task 3: Sprites and audio

**Files:**
- Create: `src/components/modes/IcicleDropMode/icicleSprites.ts`
- Create: `src/components/modes/IcicleDropMode/icicleAudio.ts`

**Interfaces:**
- Consumes: `ICE`, `DropSpot` from Task 1; `tone`, `noise`, `createBus`, `getAudioContext`, `resumeAudio` from `src/utils/synth.ts`; `isGlobalMuted` from `src/utils/globalAudioStore.ts`.
- Produces:

```ts
// icicleSprites.ts — pure painting; the caller decides positions and state.
/** Sky, sun, log wall, windows and one snow-capped eave per tier. sun is 0 (overcast) to 1 (out). */
export function drawLodge(ctx: CanvasRenderingContext2D, now: number, eaveYs: readonly number[], sun: number): void;
/** flinch 0..1 ducks with arms over the head; cheer is the champion's arms-up pose. */
export interface FigureOptions {
  color: string; initials: string; name: string; avatar: HTMLImageElement | null;
  flinch: number; cheer: boolean; now: number;
}
export function drawFigure(ctx: CanvasRenderingContext2D, spot: DropSpot, o: FigureOptions): void;
/** wobble 0..1 from wobbleAt; cracked draws a fracture near the root; melted is a harmless stub. */
export interface IcicleOptions { wobble: number; cracked: boolean; melted: boolean; now: number }
/** The icicle at rest on its eave. tipY overrides the resting tip while it falls. */
export function drawIcicle(ctx: CanvasRenderingContext2D, spot: DropSpot, o: IcicleOptions, tipY?: number): void;
export function drawDrop(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void;
/** Shards and a snow burst at the hat line; t is ms since impact. */
export function drawSnowPuff(ctx: CanvasRenderingContext2D, spot: DropSpot, t: number): void;
/** The snow mound with the participant's hat on top, in `color`. */
export function drawBuried(ctx: CanvasRenderingContext2D, spot: DropSpot, color: string): void;
export function drawCountdown(ctx: CanvasRenderingContext2D, label: string, t: number): void;

// icicleAudio.ts
export function resumeIcicleAudio(): void;
export function setIcicleMuted(m: boolean): void;
export function setIcicleMusicMuted(m: boolean): void;
export function playCountBeep(final: boolean): void;
export function playDrip(): void;
export function playCrack(): void;
export function playCreak(): void;
export function playShatter(): void;
export function playThump(): void;
export function startTrack(): void;
export function stopTrack(): void;
```

- [ ] **Step 1: Implement `icicleSprites.ts`**

Face-on lodge: a cold blue sky that warms as `sun` rises, a sun disc top right that slides out from behind a cloud, a dark log wall with lit windows, and for each `eaveYs` entry a timber fascia with a thick snow cap; the snow cap of a lower eave is the ledge the tier above stands on. A figure is a puffy coat and mittens in `color`, a scarf, a bobble hat, and a face disc: the avatar clipped to a circle on a **black** disc when present, `initials` otherwise; `name` is drawn under the boots at `11 * scale` px. Everything in a figure scales by `spot.scale`. An icicle is a tapered translucent cone rooted at `(spot.x, spot.eaveY)`, rotated about its root by `sin(now / 60) * wobble * 0.22` rad, with a white highlight.

- [ ] **Step 2: Implement `icicleAudio.ts`**

Follow `PieEatingMode/pieAudio.ts` exactly for the mute flags, the `isGlobalMuted()` checks and the `setInterval` track with `stopTrack`. Sounds, all built from `tone` and `noise`: the drip is a short `sine` plink sliding up (about 1400 → 2200 Hz, 0.05 s) with its start pitch varied ±15% per call; the crack is a 0.06 s bright `noise` burst plus a `square` click; the creak is a 0.35 s `sawtooth` sliding 180 → 120 Hz, played 120 ms after a crack; the shatter is three staggered high `triangle` tones over a bright `noise` burst; the thump is a 0.25 s low-passed `noise` burst with a 90 → 50 Hz `sine`. The track is a soft music-box vamp with a sleigh-bell tick, about 280 ms per step.

- [ ] **Step 3: Verify**

Run: `npm run build` then `npm run lint`
Expected: both exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/modes/IcicleDropMode/icicleSprites.ts src/components/modes/IcicleDropMode/icicleAudio.ts
git commit -m "feat(icicle-drop): add sprites and synth audio"
```

---

### Task 4: Settings store and panel

**Files:**
- Create: `src/components/modes/IcicleDropMode/icicleDropSettingsStore.ts`
- Create: `src/components/modes/IcicleDropMode/IcicleDropSettings.tsx`

**Interfaces:**
- Produces:

```ts
export type IcicleSpeed = 'slow' | 'normal' | 'fast';
export interface IcicleDropSettings { speed: IcicleSpeed; useAvatars: boolean; sound: boolean; music: boolean }
export function useIcicleDropSettings(): IcicleDropSettings;
export function updateIcicleDropSettings(next: Partial<IcicleDropSettings>): void;
/** Multiplier on every ICE_T duration: slow 1.4, normal 1, fast 0.62. */
export function icicleSpeedFactor(speed: IcicleSpeed): number;
export function IcicleDropSettings(): JSX.Element; // from IcicleDropSettings.tsx
```

- [ ] **Step 1: Implement both files**

Copy the structure of `PieEatingMode/pieEatingSettingsStore.ts` and `TurkeyEscapeMode/TurkeyEscapeSettings.tsx`. Defaults: `speed: 'normal'`, the three booleans `true`. Storage key `gamified_picker_icicle_drop_settings`. Fieldset legends: "Pacing", "Skiers" ("Use participant photos as faces"), "Sound" ("Ice sound effects", "Music-box tune"). Radio group name `icicle-drop-speed`.

This factor is a duration multiplier (smaller is faster), like `pieSpeedFactor` and `whacSpeedFactor`, not a time scale like `turkeyTimeScale`.

- [ ] **Step 2: Verify**

Run: `npm run build` then `npm run lint`
Expected: both exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/modes/IcicleDropMode/icicleDropSettingsStore.ts src/components/modes/IcicleDropMode/IcicleDropSettings.tsx
git commit -m "feat(icicle-drop): add persisted settings and panel"
```

---

### Task 5: Game component, mode wrapper and registration

**Files:**
- Create: `src/components/modes/IcicleDropMode/IcicleDropGame.tsx`
- Create: `src/components/modes/IcicleDropMode/IcicleDropGame.css`
- Create: `src/components/modes/IcicleDropMode/IcicleDropMode.tsx`
- Modify: `src/components/modes/types.ts` (add `| 'icicle-drop'` to `GameMode`)
- Modify: `src/components/modes/themes.ts` (add `icicleDropTheme`)
- Modify: `src/components/modes/registry.ts` (theme import, settings import, lazy import, registry entry)

**Interfaces:**
- Consumes: everything produced by Tasks 1–4; `WinnerDialog` from `src/components/shared/WinnerDialog/WinnerDialog`, `ModeViewProps`, `WinnerTheme`, `generateColor` from `src/utils/colors.ts`.
- Produces: `export function IcicleDropMode(props: ModeViewProps)`, `export function IcicleDropGame(props)`, and

```ts
export interface IcicleWinnerDisplay {
  name: string; imageDataUrl?: string; allImages?: string[];
  isLastPlayer?: boolean; isChampion?: boolean;
}
```

- [ ] **Step 1: Add the theme, the union member and the registry entry**

`MODE_REGISTRY` is a `Record<GameMode, …>`, so the union member and the registry entry must land together or the build fails.

```ts
// themes.ts
/** Icicle Drop — frosty cyan on a deep winter blue. */
export const icicleDropTheme: WinnerTheme = {
  accent: '#8FE3FF',
  accentSoft: 'rgba(143, 227, 255, 0.5)',
  bgGradient: 'linear-gradient(145deg, #12355c, #081a33)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#D6F6FF',
  finalsHeadlineColor: FINALS_GOLD,
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

// registry.ts
const IcicleDropMode = lazy(() => import('./IcicleDropMode/IcicleDropMode').then((m) => ({ default: m.IcicleDropMode })));
// One icicle falls a round, so the one nothing ever lands on is champion.
'icicle-drop': { View: IcicleDropMode, Settings: IcicleDropSettings, theme: icicleDropTheme, label: '🧊 Icicle Drop', survivalOrder: true },
```

- [ ] **Step 2: Implement `IcicleDropGame.tsx` and its CSS**

Model the shell on `PieEatingGame.tsx`: same `Props` shape (with `IcicleWinnerDisplay`), `propsRef`, settings refs, the module-level `imageFor` cache, `computeInitials`, `generateColor` by index in `allEntries`, the `MAX_FRAME_MS` cap on `dt`, the lobby reseeding by roster signature (signature includes `useAvatars`), the "round called off without a remount" branch of the `isRacing` effect, the `done` → `ready` hand-back once the card is dismissed, and the `WinnerDialog` block. CSS is `PieEatingGame.css` with class names `icicle-drop-game` / `icicle-drop-canvas-host`, border colour `#1d4a78`, background `#081a33`.

Phases: `'ready' | 'countdown' | 'melt' | 'fall' | 'puff' | 'done'`. State held in refs: the figures (`entry`, `color`, `initials`, `avatar`, `spot`, `cracked`, `buried`, `dripPhase`), the live drops, the `MeltEvent[]` script, a cursor into it, the normalized melt time `meltT`, and `chosenIdx`.

- On `isRacing` going true with two or more entries: seed figures into `layoutSpots`, `chosen = pickDropped(entries)`, `events = planMelt(count, chosenIdx)`, reset `meltT` and the cursor, start the track, enter `countdown`.
- On `isRacing` going true with exactly one entry (the roster was edited down mid-session): call `onWinner(entries[0])` once and enter `done` without a countdown. Nothing falls.
- `countdown` shows "3", "2", "1", "SUN'S OUT!" in equal quarters of `ICE_T.countdown`, with `playCountBeep` on each change; the `sun` argument of `drawLodge` rises 0 → 1 across it.
- `melt`: `meltT = min(1, meltT + dt / (ICE_T.melt * icicleSpeedFactor(speed)))`, read from the current setting every frame, so a pacing change continues from the same point. While `events[cursor].at <= meltT`: a `'crack'` marks that figure `cracked`, plays `playCrack` and, 120 ms later, `playCreak`; the `'fall'` enters `fall`. Each icicle draws with `wobbleAt(events, i, meltT)`, each figure with `flinch: crackPulseAt(events, i, meltT)`. Each figure's `dripPhase += dripRateAt(events, i, meltT) * dMeltT`; every whole number crossed releases a drop from the tip that falls to the hat line and fades. `playDrip` fires on a release, throttled to one per `420 - 330 * meltT` ms.
- `fall` (`ICE_T.fall`): the chosen icicle draws detached with `tipY = fallTipY(spot, u)`; every other icicle keeps its `meltT = 1` wobble. At the end: `playShatter`, `playThump`, mark the figure `buried`, enter `puff`.
- `puff` (`ICE_T.puff`): `drawSnowPuff` over `drawBuried`. At the end: call `onWinner(chosen)` once, enter `done`.
- Session over (`entries.length === 0` and the current card is the last player's): draw only the champion, centred on a one-tier layout, `cheer: true`, icicle `melted: true`, `sun` 1.

Draw order: lodge, then back tier to front tier, each as icicles, drops, figures (or `drawBuried`), then the puff, the countdown label and the caption.

Captions along the bottom: `ready` → "BRING OUT THE SUN" (or "NOBODY UNDER THE EAVES", or "HIGH AND DRY!" once the session is over), `countdown` → "HERE COMES THE SUN…", `melt` → "DRIP… DRIP…" until the first crack and "IT'S GOING TO GO…" after it, `fall` → "LOOK OUT!", `puff`/`done` → "ICED!".

`WinnerDialog` copy, following Whac-a-Mole: `headline` is `'🏆 HIGH AND DRY 🏆'` when `isChampion`, otherwise `'🧊 ICED!'`; `finalsHeadline` is `'🏆 HIGH AND DRY — LAST ONE STANDING 🏆'` when `isLastPlayer`, otherwise `'🧊 ICED!'`; `nextLabel` is `'🧊 Next Drop'`; `goldTreatment={cw?.isChampion ?? false}`; `autoMinimize={false}`.

- [ ] **Step 3: Implement `IcicleDropMode.tsx`**

Copy `WhacAMoleMode.tsx` (the survival-order wrapper) with its four prop-sync effects: a drop sets `isChampion: false`; the survivor App auto-declares sets `isLastPlayer: true, isChampion: true`. Add the `lone = entries.length === 1` rule from `TurkeyEscapeMode.tsx`'s `handleWinner`, so the one-entry path in Step 2 gets the champion card. Wrapper class `icicle-drop-mode`. Start button text: `☀️ Bring Out the Sun ({entries.length})`.

- [ ] **Step 4: Verify**

Run: `npm run build`, `npm run lint`, `npm run test -- --run`
Expected: all exit 0; `registry.test.ts` still passes with the new entry.

- [ ] **Step 5: Manual check in the browser**

Run: `npm run dev -- --port 5174`, select "🧊 Icicle Drop".
Expected, each confirmed by eye:
- 2, 3, 10, 11, 21 and 30 participants all stand cleanly (one, two and three tiers) and the round ends with one icicle down.
- One crack with 2 participants, two with 3, four from 5 up; each one holds, and the figure under it flinches.
- The winner card names the buried participant; the icicle that fell is the one above them.
- With one participant left no round runs: the gold "HIGH AND DRY" card appears, and final standings list the survivor first and the first one buried last.
- Changing pacing mid-round changes speed without a jump, a skipped crack or a different victim.
- Reset mid-round stops the music and no winner card appears afterward.
- Switching to another tab for 30 seconds mid-round and back resumes the round where it was.
- The global mute silences drips, cracks and music.
- The canvas is sharp on a Retina display.

- [ ] **Step 6: Commit**

```bash
git add src/components/modes/IcicleDropMode src/components/modes/types.ts src/components/modes/themes.ts src/components/modes/registry.ts
git commit -m "feat(icicle-drop): add playable Icicle Drop mode"
```

---

### Task 6: Documentation

**Files:**
- Modify: `README.md` (mode list, and the list of modes with a Settings button)
- Modify: `CLAUDE.md` (mode list in "What this is"; add Icicle Drop to the `survivalOrder` examples in "The mode contract")

- [ ] **Step 1: Add the mode to both files**

README entry after Corn Maze, in the same style as its neighbours: what you see, that this is an elimination mode where the last one standing is champion, that the dropped participant is drawn uniformly before the countdown and the cracks are a script written afterwards that ends in exactly one fall, and the settings. Add "Icicle Drop" to the Settings-button sentence below the list.

In CLAUDE.md, append "Icicle Drop" to the mode list in "What this is" and to the list in the `survivalOrder?` bullet ("Battle Bots, Light Cycles, Battleship, Turkey Escape, Icicle Drop").

- [ ] **Step 2: Commit**

```bash
git add README.md CLAUDE.md
git commit -m "docs: describe Icicle Drop mode"
```
