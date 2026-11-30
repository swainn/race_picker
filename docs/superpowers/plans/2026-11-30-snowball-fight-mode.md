# Snowball Fight Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `snowball-fight` game mode: the participants are bundled-up kids split between two snow forts, snowballs arc back and forth and miss, then one lands squarely on one kid, who is buried and out. The last kid standing is the champion.

**Architecture:** A self-contained folder under `src/components/modes/SnowballFightMode/`, laid out like `TurkeyEscapeMode`. The kid who gets hit is drawn uniformly before the countdown. A pure planner then writes the whole volley as a script in normalized time (who throws at whom, when each ball launches and lands, and how it misses), ending in exactly one hit on the chosen kid. The canvas component only plays that script back; there is no simulation.

**Tech Stack:** React 19 + TypeScript (strict), Vite, Canvas 2D, Vitest. No new dependencies (no `matter-js`).

**Spec:** None. The Design section below is the design. It is a proposal and has not been approved yet, so read it first and correct anything before Task 1.

## Design

- **What you see:** a snowy park seen side-on, with a snow fort on the left and one on the right. The remaining participants are split between the forts as bundled-up kids: a coat in the participant's player colour, the avatar or initials as the face, and a name label. Up to 15 stand on a side in three staggered ranks, the back ranks smaller. After a 3-2-1 countdown, snowballs fly in arcs between the forts. Most miss: the target ducks and the ball lands in the snowbank behind the fort, or it splats on the fort wall, or it sails overhead and out of the park. The throws come faster and faster. Then one snowball lands squarely on one kid, who disappears in a burst of snow.
- **Who wins:** the buried kid is **out** for that round. This is an elimination mode like Turkey Escape and Whac-a-Mole: the first one hit finishes last, and the last kid standing is the champion. Registry flag `survivalOrder: true`.
- **One participant left:** there is no fight. `App.startRace` and `App.handleRaceComplete` already declare a lone remaining entry after 300 ms without starting a round, and the wrapper turns that into the gold champion card, exactly as `TurkeyEscapeMode.tsx` does. If a round does start with one kid (the roster was edited down mid-round), the script has no throws and the kid gets a short cheer and the champion card, never the buried card.
- **Fairness:** `pickHit` draws uniformly before the countdown. The planner takes the chosen index as an input. Throwers, decoy targets and miss types are chosen after the draw and never feed back into it.
- **Guaranteed ending:** the script is finite and written up front. It holds exactly one throw with outcome `'hit'`; that throw lands last, at normalized time 1, on the chosen kid.
- **Drama:** with three or more kids, the chosen kid is the target of at least one earlier near-miss, so the final hit is not the first time the crowd looks at them.
- **Teams:** kid `i` in the remaining list stands in fort `i % 2`. This is fixed by list position rather than random, so the lobby and the round show the same teams and nobody changes fort when the countdown starts. Teams re-form after each knock-out while the winner card covers the canvas.
- **Pacing changes mid-round:** the script is in normalized time and the component stores its position in it, so changing the pacing setting mid-volley changes the speed and nothing else.
- **Settings:** pacing (slow / normal / fast), use participant photos as faces, sound effects, music.
- **Christmas mode:** a separate plan adds an app-wide "Christmas mode" toggle. This mode is always winter-themed and does not read that toggle.
- **Not included:** player control, hit points, more than one knock-out per round, replay.

## Global Constraints

- The pick is `shuffle(entries)[0]` from `src/utils/array.ts`, taken before the animation starts. Nothing drawn or scripted may change it.
- The forts must hold `MAX_PARTICIPANTS` (30, from `src/constants.ts`), 15 a side, and the mode must work for 1.
- No new runtime dependencies.
- `shuffle` cannot be seeded, so it is used for the pick only. Everything else in the engine takes `rand: () => number = Math.random` so tests can seed it.
- Animation runs in one `requestAnimationFrame` loop mounted once; per-frame state lives in `useRef`, and the loop reads props through a `propsRef`.
- Read images only through `getEntryImages` / `getPreferredEntryImage` from `src/utils/entryImages.ts`.
- Settings persist through a module singleton + `useSyncExternalStore`, with `localStorage` wrapped in try/catch. Storage key: `gamified_picker_snowball_fight_settings`.
- `onWinner` is called at the **end** of the buried beat, because the winner card covers the canvas.
- The canvas backing store matches its displayed size in device pixels. At the top of every frame:

```ts
const dpr = window.devicePixelRatio || 1;
const w = Math.max(PARK.CANVAS_W, Math.round(canvas.clientWidth * dpr));
const h = Math.round(w * (PARK.CANVAS_H / PARK.CANVAS_W));
if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
const scale = canvas.width / PARK.CANVAS_W;
ctx.setTransform(scale, 0, 0, scale, 0, 0);
```

  Multiply any `shadowBlur` by `scale`; it ignores the transform.
- Verification for every task: `npm run build`, `npm run lint`, `npm run test -- --run`. Dev server for manual checks: `npm run dev -- --port 5174`.
- Work on a branch `feat/snowball-fight-mode` cut from an up-to-date `main`.

## Review Focus

1. **One kid.** No opponent to throw at: the script must be empty and the kid must get the champion card, not the buried card. Test in Task 2; manual check in Task 5.
2. **The wrong kid buried.** Exactly one throw may be a hit, it must land last and on the chosen kid, and no pose but the chosen kid's may ever be `'buried'`. Test in Task 2.
3. **A miss that looks like a hit.** A ducked, wall or high ball must never come down on top of another kid. Test in Task 2 (every miss lands clear of every kid).
4. **Thirty kids.** Fifteen a side in three ranks must fit behind their own wall with no two overlapping. Test in Task 1.
5. **Pacing changed, or the tab hidden, mid-volley.** Neither may change who is hit, make a ball jump, or fire a burst of sounds; the stored normalized time and the frame cap cover both. Manual check in Task 5.

## File Structure

```
src/components/modes/SnowballFightMode/
  snowballEngine.ts               pure: constants, teams, layout, the pick, the volley script
  snowballEngine.test.ts
  snowballSprites.ts              pure painting: park, forts, kid, snowball, splat, burial
  snowballAudio.ts                synth sound on utils/synth
  snowballFightSettingsStore.ts   persisted settings
  SnowballFightSettings.tsx       settings panel
  SnowballFightGame.tsx           canvas + loop + WinnerDialog
  SnowballFightGame.css
  SnowballFightMode.tsx           ModeViewProps wrapper + start/reset buttons

src/components/modes/types.ts      MODIFY: add 'snowball-fight' to GameMode
src/components/modes/themes.ts     MODIFY: add snowballFightTheme
src/components/modes/registry.ts   MODIFY: lazy import + registry entry
README.md, CLAUDE.md               MODIFY: mode lists
```

---

### Task 1: Engine — park, teams, layout and pick

**Files:**
- Create: `src/components/modes/SnowballFightMode/snowballEngine.ts`
- Test: `src/components/modes/SnowballFightMode/snowballEngine.test.ts`

**Interfaces:**
- Consumes: `shuffle` from `src/utils/array.ts`, `Entry` from `src/types`, `MAX_PARTICIPANTS` from `src/constants`.
- Produces:

```ts
export const PARK = {
  CANVAS_W: 720, CANVAS_H: 560,
  MID_X: 360,
  WALL_GAP: 60,      // the face of each fort wall that looks at the other fort is this far from MID_X
  WALL_W: 14,        // wall thickness, behind that face
  FRONT_X: 262,      // left fort: column nearest the wall; the right fort mirrors it
  FRONT_Y: 452,      // centre line of the front rank
  SLOT_W: 46,        // column pitch within a rank
  RANK_GAP: 56,      // vertical gap between ranks
  PER_RANK: 5,
  KID_R: 20,         // body radius at scale 1
  BALL_R: 6,
} as const;

/** Body scale per rank, front to back. */
export const RANK_SCALE = [1, 0.88, 0.76] as const;
export const MAX_PER_SIDE = 15;

export type Side = 0 | 1;                       // 0 = left fort, 1 = right fort
export interface Point { x: number; y: number }
/** (x, y) is the centre of the kid's body circle, radius KID_R * scale. */
export interface KidSpot extends Point { side: Side; rank: number; scale: number }

export function pickHit(entries: Entry[]): Entry;
/** Kid i stands in fort i % 2. Empty for count <= 0. */
export function assignSides(count: number): Side[];
/** One spot per kid, parallel to `sides`. */
export function layoutKids(sides: readonly Side[]): KidSpot[];
```

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm run test -- --run src/components/modes/SnowballFightMode/snowballEngine.test.ts`
Expected: FAIL, cannot resolve `./snowballEngine`.

- [ ] **Step 3: Implement the constants, `pickHit`, `assignSides` and `layoutKids`**

`pickHit` is `shuffle(entries)[0]`. The layout is the one rule the signature does not determine. A kid's slot `s` is the number of earlier kids in the same fort; then:

```ts
const rank = Math.floor(s / PARK.PER_RANK);
const col = s % PARK.PER_RANK;
// Odd ranks stand half a slot further from the wall, so faces show between the heads in front.
const leftX = PARK.FRONT_X - col * PARK.SLOT_W - (rank % 2 === 1 ? PARK.SLOT_W / 2 : 0);
const x = side === 0 ? leftX : PARK.CANVAS_W - leftX;
const y = PARK.FRONT_Y - rank * PARK.RANK_GAP;
```

Open the file with a fairness comment in the style of `turkeyEngine.ts`.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run test -- --run src/components/modes/SnowballFightMode/snowballEngine.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/modes/SnowballFightMode/snowballEngine.ts src/components/modes/SnowballFightMode/snowballEngine.test.ts
git commit -m "feat(snowball-fight): add park geometry, teams, layout and uniform pick"
```

---

### Task 2: Engine — the volley script

**Files:**
- Modify: `src/components/modes/SnowballFightMode/snowballEngine.ts`
- Modify: `src/components/modes/SnowballFightMode/snowballEngine.test.ts`

**Interfaces:**
- Consumes: `PARK`, `Side`, `Point`, `KidSpot`, `assignSides`, `layoutKids` from Task 1.
- Produces:

```ts
/** Beats of a round in ms, before the speed multiplier. */
export const SNOW_T = { countdown: 900, volley: 6500, buried: 1400, cheer: 900 } as const;

export const MIN_THROWS = 4;     // throws in the smallest fight, before the count bonus
export const MAX_THROWS = 14;    // hard cap, the hit included
/** Everything below is in normalized volley time, 0..1. */
export const FLIGHT_T = 0.11;    // how long any ball is in the air
export const MISS_END = 0.78;    // no miss launches after this
export const TEMPO = 1.3;        // > 1: gaps between launches shrink through the volley
export const WINDUP_T = 0.04;    // a thrower winds up this long before launch
export const DUCK_FROM = 0.35;   // a target ducks from this fraction of the flight until landing
/** Shortest real gap between two launches at normal pacing, in ms. */
export const MIN_LAUNCH_GAP_MS = 150;

export const LAND = { BANK_X: 18, HIGH_OUT: 20, HIGH_RISE: 120, ARC_H: 110 } as const;

export type ThrowOutcome = 'duck' | 'wall' | 'high' | 'hit';
export interface Throw {
  thrower: number; target: number;   // indices into the round's entries
  launchT: number; landT: number;    // normalized, launchT < landT
  outcome: ThrowOutcome;
}
export interface VolleyPlan { sides: Side[]; throws: Throw[] }   // throws ordered by launchT
export type VolleyPose = 'idle' | 'windup' | 'duck' | 'buried';

/** 0 below two kids; otherwise min(MAX_THROWS, MIN_THROWS + floor(count / 2)), the hit included. */
export function throwsFor(count: number): number;
/** The whole round. chosenIdx must be in [0, count). No throws when count < 2. */
export function planVolley(count: number, chosenIdx: number, rand?: () => number): VolleyPlan;
/** Where a throw comes down. Only a hit comes down on a kid. */
export function landingPoint(th: Throw, spots: readonly KidSpot[]): Point;
/** The ball's position at normalized time t; clamped to `from` before launch and `to` after landing. */
export function ballAt(th: Throw, t: number, from: Point, to: Point): Point;
/** What kid `idx` is doing at normalized time t. */
export function poseAt(plan: VolleyPlan, idx: number, t: number): VolleyPose;
```

- [ ] **Step 1: Write the failing tests** (append to `snowballEngine.test.ts`)

```ts
import {
  FLIGHT_T, MAX_THROWS, MIN_LAUNCH_GAP_MS, MIN_THROWS, SNOW_T,
  ballAt, landingPoint, planVolley, poseAt, throwsFor,
} from './snowballEngine';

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

describe('throwsFor', () => {
  it('grows with the crowd and stops at the cap', () => {
    expect([0, 1, 2].map(throwsFor)).toEqual([0, 0, MIN_THROWS + 1]);
    for (let n = 3; n <= MAX_PARTICIPANTS; n++) expect(throwsFor(n), `${n}`).toBeGreaterThanOrEqual(throwsFor(n - 1));
    expect(throwsFor(MAX_PARTICIPANTS)).toBe(MAX_THROWS);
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
        if (k > 0) expect(th.launchT, `${n}/${seed}/${k}`).toBeGreaterThan(throws[k - 1].launchT);
      });
    }
  });

  it('picks up the tempo without becoming a blur', () => {
    for (const n of FIGHTS) {
      const misses = planVolley(n, 0, seeded(n)).throws.filter((th) => th.outcome !== 'hit');
      const gaps = misses.slice(1).map((th, k) => th.launchT - misses[k].launchT);
      for (let k = 1; k < gaps.length; k++) expect(gaps[k], `${n}/${k}`).toBeLessThanOrEqual(gaps[k - 1] + 1e-9);
      for (const g of gaps) expect(g * SNOW_T.volley, `${n}`).toBeGreaterThanOrEqual(MIN_LAUNCH_GAP_MS);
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
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm run test -- --run src/components/modes/SnowballFightMode/snowballEngine.test.ts`
Expected: FAIL, `planVolley` is not exported.

- [ ] **Step 3: Implement `throwsFor`, `planVolley`, `landingPoint`, `ballAt` and `poseAt`**

The script is the algorithm the signatures do not determine:

```
planVolley(count, chosenIdx, rand)
  sides = assignSides(count); if count < 2 return { sides, throws: [] }
  m = throwsFor(count) - 1                       misses
  miss k (k = 0..m-1):
    launchT = MISS_END * (1 - (1 - k / m) ** TEMPO)
    landT   = launchT + FLIGHT_T
    thrower = a uniform rand pick over all kids
    target  = a uniform rand pick over the fort opposite the thrower
    outcome = a uniform rand pick from 'duck' | 'wall' | 'high'
  if count >= 3: one miss, picked by rand, is rewritten as the near-miss:
    target = chosenIdx, outcome = 'duck',
    thrower = a uniform rand pick over the fort opposite chosenIdx
  the hit, appended last:
    launchT = 1 - FLIGHT_T, landT = 1, outcome = 'hit', target = chosenIdx,
    thrower = a uniform rand pick over the fort opposite chosenIdx

landingPoint(th, spots)   with s = spots[th.target], left = s.side === 0
  hit   (s.x, s.y)
  duck  (left ? LAND.BANK_X : CANVAS_W - LAND.BANK_X, s.y)            the snowbank behind the fort
  wall  (left ? MID_X - WALL_GAP : MID_X + WALL_GAP, s.y)             the face of the wall
  high  (left ? -LAND.HIGH_OUT : CANVAS_W + LAND.HIGH_OUT, s.y - LAND.HIGH_RISE)   out of the park

ballAt(th, t, from, to)
  u = clamp((t - th.launchT) / (th.landT - th.launchT), 0, 1)
  arc = LAND.ARC_H + Math.abs(to.y - from.y) / 2     so the peak clears the higher end by ARC_H
  x = from.x + (to.x - from.x) * u
  y = from.y + (to.y - from.y) * u - arc * 4 * u * (1 - u)

poseAt(plan, idx, t)   first match wins
  buried  the hit targets idx and t >= its landT
  duck    a 'duck' throw targets idx and its flight fraction u is in [DUCK_FROM, 1)
  windup  a throw by idx has launchT - WINDUP_T <= t < launchT
  idle    otherwise
```

Every `rand` pick is `list[Math.floor(rand() * list.length)]`. Nothing in `planVolley` reads `chosenIdx` except the near-miss and the hit.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run test -- --run src/components/modes/SnowballFightMode/snowballEngine.test.ts`
Expected: PASS. If the tempo test fails on the minimum gap, lower `TEMPO` toward 1; do not raise `MAX_THROWS` or `SNOW_T.volley`.

- [ ] **Step 5: Commit**

```bash
git add src/components/modes/SnowballFightMode/snowballEngine.ts src/components/modes/SnowballFightMode/snowballEngine.test.ts
git commit -m "feat(snowball-fight): add scripted volley, ball arc and poses"
```

---

### Task 3: Sprites and audio

**Files:**
- Create: `src/components/modes/SnowballFightMode/snowballSprites.ts`
- Create: `src/components/modes/SnowballFightMode/snowballAudio.ts`

**Interfaces:**
- Consumes: `PARK`, `Side`, `VolleyPose` from Tasks 1–2; `tone`, `noise`, `getAudioContext`, `resumeAudio` from `src/utils/synth.ts`; `isGlobalMuted` from `src/utils/globalAudioStore.ts`.
- Produces:

```ts
// snowballSprites.ts — pure painting; the caller decides positions and state.
export function drawPark(ctx: CanvasRenderingContext2D, now: number): void;
export function drawFort(ctx: CanvasRenderingContext2D, side: Side): void;
export interface KidOptions {
  color: string; initials: string; avatar: HTMLImageElement | null;
  name: string;
  side: Side;            // kids face the other fort
  scale: number;
  pose: VolleyPose | 'cheer';
  poseT: number;         // 0..1 through the pose, for the wind-up and the duck
  now: number;
}
export function drawKid(ctx: CanvasRenderingContext2D, x: number, y: number, o: KidOptions): void;
export function drawSnowball(ctx: CanvasRenderingContext2D, x: number, y: number, spin: number): void;
export function drawSplat(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void;        // t 0..1
export function drawBurial(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, t: number): void; // t 0..1
export function drawCountdown(ctx: CanvasRenderingContext2D, label: string, t: number): void;

// snowballAudio.ts
export function resumeSnowballAudio(): void;
export function setSnowballMuted(m: boolean): void;
export function setSnowballMusicMuted(m: boolean): void;
export function playCountBeep(final: boolean): void;
export function playWhoosh(): void;
export function playSplat(): void;
export function playThump(): void;
export function startTrack(): void;
export function stopTrack(): void;
```

- [ ] **Step 1: Implement `snowballSprites.ts`**

Side-on view. Park: a pale winter sky, two rows of snow-capped pines, rolling drifts, a ground line under `PARK.FRONT_Y`, and slow falling flakes driven by `now`. A fort is a wall of stacked snow blocks `PARK.WALL_W` wide whose face toward the other fort is at `MID_X ∓ WALL_GAP`, tall enough to cover the front rank to the waist, with a small flag in a neutral colour. A kid is drawn around the body centre `(x, y)` at `scale`: a round coat in `color`, a scarf and bobble hat in a darker shade of it, mittens, and a face disc. The face is the avatar clipped to a circle on a **black** disc when present, `initials` otherwise. Under the kid, `name` in a 10 px bold label (multiplied by `scale`), truncated with an ellipsis to fit `PARK.SLOT_W - 4`. Poses: `windup` leans back with one arm raised holding a ball; `duck` squashes the kid to 60% height behind crossed arms; `buried` is a mound of snow with the hat on top and one mitten sticking out; `cheer` has both arms up. `drawBurial` is the burst that plays over the mound: a ring of snow chunks flying outward, then settling. `drawSplat` is a flat star of snow that fades. `drawCountdown` is `pieSprites.drawCountdown` in ice blue.

- [ ] **Step 2: Implement `snowballAudio.ts`**

Follow `TurkeyEscapeMode/turkeyAudio.ts` exactly for the module's `muted` / `musicMuted` flags, `resumeSnowballAudio`, the `isGlobalMuted()` check inside the track's `beat`, and the `setInterval` track with `stopTrack`. The app-wide mute is already enforced inside `tone` and `noise`; this module only adds the mode's own toggles.

- `playCountBeep`: copy `PieEatingMode/pieAudio.ts` (`tone(659, 0.16, 'square', 0.06, 655)`; final `tone(988, 0.42, 'square', 0.07, 1000)`).
- `playWhoosh`: `noise(0.22, 0.14, 600, 3400)`.
- `playSplat`: `noise(0.12, 0.2, 1800, 300)`.
- `playThump`: `noise(0.3, 0.4, 900, 100)` with `tone(96, 0.3, 'sine', 0.14, 42)`.
- Track: a sleigh-bell vamp at 210 ms per step: `tone(f, 0.12, 'triangle', 0.03, f)` over `[523, 659, 784, 659, 587, 698, 880, 698]`, plus a `noise(0.04, 0.05, 9000, 6000)` jingle on every even step.

- [ ] **Step 3: Verify**

Run: `npm run build` then `npm run lint`
Expected: both exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/modes/SnowballFightMode/snowballSprites.ts src/components/modes/SnowballFightMode/snowballAudio.ts
git commit -m "feat(snowball-fight): add sprites and synth audio"
```

---

### Task 4: Settings store and panel

**Files:**
- Create: `src/components/modes/SnowballFightMode/snowballFightSettingsStore.ts`
- Create: `src/components/modes/SnowballFightMode/SnowballFightSettings.tsx`

**Interfaces:**
- Produces:

```ts
export type SnowballSpeed = 'slow' | 'normal' | 'fast';
export interface SnowballFightSettings { speed: SnowballSpeed; useAvatars: boolean; sound: boolean; music: boolean }
export function useSnowballFightSettings(): SnowballFightSettings;
export function updateSnowballFightSettings(next: Partial<SnowballFightSettings>): void;
/** Multiplier on every SNOW_T duration: slow 1.4, normal 1, fast 0.62. */
export function snowballSpeedFactor(speed: SnowballSpeed): number;
export function SnowballFightSettings(): JSX.Element; // from SnowballFightSettings.tsx
```

- [ ] **Step 1: Implement both files**

Copy the structure of `turkeyEscapeSettingsStore.ts` and `TurkeyEscapeSettings.tsx`. Defaults: `speed: 'normal'`, the three booleans `true`. Storage key `gamified_picker_snowball_fight_settings`. Fieldset legends: "Pacing", "Kids" ("Use participant photos as faces"), "Sound" ("Snowball sound effects", "Sleigh-bell music"). Radio group name `snowball-fight-speed`.

Note this factor is a duration multiplier (bigger is slower), like `pieSpeedFactor`, and the inverse of `turkeyTimeScale`. The round is a script in normalized time, so it scales durations rather than a simulation clock.

- [ ] **Step 2: Verify**

Run: `npm run build` then `npm run lint`
Expected: both exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/modes/SnowballFightMode/snowballFightSettingsStore.ts src/components/modes/SnowballFightMode/SnowballFightSettings.tsx
git commit -m "feat(snowball-fight): add persisted settings and panel"
```

---

### Task 5: Game component, mode wrapper and registration

**Files:**
- Create: `src/components/modes/SnowballFightMode/SnowballFightGame.tsx`
- Create: `src/components/modes/SnowballFightMode/SnowballFightGame.css`
- Create: `src/components/modes/SnowballFightMode/SnowballFightMode.tsx`
- Modify: `src/components/modes/types.ts` (add `| 'snowball-fight'` to `GameMode`)
- Modify: `src/components/modes/themes.ts` (add `snowballFightTheme`)
- Modify: `src/components/modes/registry.ts` (theme import, settings import, lazy import, registry entry)

**Interfaces:**
- Consumes: everything produced by Tasks 1–4; `WinnerDialog` from `src/components/shared/WinnerDialog/WinnerDialog`, `ModeViewProps` from `src/components/modes/types.ts`, `WinnerTheme` from `src/components/modes/themes.ts`, `generateColor` from `src/utils/colors.ts`.
- Produces: `export function SnowballFightMode(props: ModeViewProps)`, `export function SnowballFightGame(props)`, and

```ts
export interface SnowballWinnerDisplay {
  name: string; imageDataUrl?: string; allImages?: string[];
  isLastPlayer?: boolean; isChampion?: boolean;
}
```

- [ ] **Step 1: Add the theme, the union member and the registry entry**

```ts
// themes.ts
/** Snowball Fight — ice blue on a deep winter dusk. */
export const snowballFightTheme: WinnerTheme = {
  accent: '#7FD4FF',
  accentSoft: 'rgba(127, 212, 255, 0.45)',
  bgGradient: 'linear-gradient(145deg, #1d4f7a, #0b1f38)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#F2FAFF',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

// registry.ts
import { SnowballFightSettings } from './SnowballFightMode/SnowballFightSettings';
const SnowballFightMode = lazy(() => import('./SnowballFightMode/SnowballFightMode').then((m) => ({ default: m.SnowballFightMode })));
// One snowball lands a round and buries one kid, so the one never hit is champion.
'snowball-fight':  { View: SnowballFightMode, Settings: SnowballFightSettings, theme: snowballFightTheme, label: '☃️ Snowball Fight', survivalOrder: true },
```

`MODE_LIST` sorts itself by name, so the entry's position in the object does not matter; put it after `'corn-maze'`.

- [ ] **Step 2: Implement `SnowballFightGame.tsx` and its CSS**

Model the shell on `TurkeyEscapeGame.tsx`: same `Props` shape (with `SnowballWinnerDisplay`), `propsRef`, settings refs and mute effects, `imageFor` cache, `computeInitials`, the `stopTrack` unmount effect, and the `WinnerDialog` block. CSS is `TurkeyEscapeGame.css` with class names `snowball-fight-game` / `snowball-fight-canvas-host`, border colour `#2c5d86`, background `#cfe6f5`.

Phases: `'lobby' | 'countdown' | 'volley' | 'buried' | 'cheer' | 'done'`. Constants: `COUNT_LABELS = ['3', '2', '1', 'THROW!']`, `MAX_FRAME_MS = 100`.

State held in refs: the phase with its start and end timestamps (the `setPhase` / `phaseT` helpers from `PieEatingGame.tsx`), a `VolleyPlan`, the `KidSpot[]` for it, a parallel array of per-kid cosmetics (`entry`, `color`, `initials`, `avatar`), the chosen index, the normalized volley time `t`, the last frame time, a list of live splats `{ x, y, at }`, the countdown label index, and a `declared` flag.

- Lobby (not racing, no round running): stand the current roster at `layoutKids(assignSides(count))`, rebuilt when the roster signature changes. No plan exists until a round starts. Follow `tendLobby` in `TurkeyEscapeGame.tsx` for the three special cases: a round called off under the loop goes back to the lobby and stops the track; the buried kid stays on show while its card is up; once `entries.length === 0` and `currentWinner.isLastPlayer`, the champion stands alone in the left fort in the `cheer` pose.
- On `isRacing` going true: `resumeSnowballAudio()`, `chosen = pickHit(entries)`, `chosenIdx = entries.findIndex(...)`, `plan = planVolley(entries.length, chosenIdx)`, `spots = layoutKids(plan.sides)`, `t = 0`, start the track. With two or more kids, play the first beep and enter `countdown`. With one kid, enter `cheer` for `SNOW_T.cheer`.
- On `isRacing` going false during `countdown`, `volley`, `buried` or `cheer`: set `declared`, return to `lobby`, stop the track (the same guard as `PieEatingGame.tsx`).
- `countdown`: the four labels in equal quarters of `SNOW_T.countdown * snowballSpeedFactor(speed)`, with `playCountBeep(label === 3)` on each change, then `volley`.
- `volley`: each frame, `dt = min(MAX_FRAME_MS, now - last)`, `prev = t`, `t = min(1, t + dt / (SNOW_T.volley * snowballSpeedFactor(speed)))`. The factor is read fresh every frame and only scales the step. Then for each throw: `prev < launchT <= t` → `playWhoosh`; `prev < landT <= t` → for a miss, `playSplat` and push a splat at `landingPoint`; for the hit, `playThump` and enter `buried` for `SNOW_T.buried`. The first throw launches at `launchT = 0`, so treat `prev === 0 && t > 0` as crossing it.
- End of `buried`: call `onWinner(chosen entry)` once, enter `done`. End of `cheer`: the same call; the wrapper decides the card.
- Draw order: park, both forts, kids sorted by `y` (back rank first), balls in flight, splats (600 ms each), the burial burst, the countdown label, the caption. A kid's pose is `poseAt(plan, i, t)` during `volley`, `buried` and `done`, `cheer` during `cheer`, and `idle` otherwise. A ball is drawn for every throw with `launchT <= t < landT` at `ballAt(th, t, spots[th.thrower], landingPoint(th, spots))`. `avatar` is passed as `null` when the photos setting is off.

Captions along the bottom: lobby → "PACK YOUR SNOWBALLS" (or "THE PARK IS EMPTY", or "LAST ONE STANDING!" once everyone is ranked), `countdown` → "READY…", `volley` → "INCOMING!", `buried`/`done` → "DIRECT HIT!", `cheer` → "NOBODY LEFT TO THROW AT".

`WinnerDialog` copy, following Turkey Escape: `headline` is `'🏆 LAST ONE STANDING 🏆'` when `isChampion`, otherwise `'❄️ BURIED!'`; `finalsHeadline` is `'🏆 SNOWBALL CHAMPION — LAST ONE STANDING 🏆'` when `isLastPlayer`, otherwise `'❄️ BURIED!'`; `nextLabel` is `'☃️ Next Volley'`; `goldTreatment={cw?.isChampion ?? false}`; `autoMinimize={false}`; `isFinals={props.entries.length === 0}`.

- [ ] **Step 3: Implement `SnowballFightMode.tsx`**

Copy `TurkeyEscapeMode.tsx`, including its four prop-sync effects and the `lone` guard in `handleWinner`: a hit sets `isLastPlayer: false, isChampion: false`; a round that started with one kid, and the last kid auto-declared by `App`, set `isLastPlayer: true, isChampion: true`. Wrapper class `snowball-fight-mode`. Start button text: `❄️ Start the Fight ({entries.length})`.

- [ ] **Step 4: Verify**

Run: `npm run build`, `npm run lint`, `npm run test -- --run`
Expected: all exit 0; `registry.test.ts` still passes with the new entry.

- [ ] **Step 5: Manual check in the browser**

Run: `npm run dev -- --port 5174`, select "☃️ Snowball Fight".
Expected, each confirmed by eye:
- 2, 3, 12 and 30 kids all play through to a hit; 2 stand one in each fort, and 30 shows three ranks a side with every name readable.
- Every miss ducks, splats on a wall or sails out; no miss lands on a kid. The throws speed up, there is a clear pause, then the hit.
- The winner card names the buried kid and is not gold. After the last round the survivor gets the gold "LAST ONE STANDING" card with no fight, and final standings list the survivor first. Starting with a single participant gives the same gold card.
- Changing pacing mid-volley changes speed without a ball jumping, and the same kid is hit as would have been (check by logging the pick before the countdown, then remove the log).
- Switching to another tab for 30 seconds mid-volley and back does not fire a burst of splats.
- Reset mid-volley stops the music and no winner card appears afterward.
- With photos off, faces show initials. With the header's global mute on, the mode is silent.
- The canvas is sharp on a Retina display.

- [ ] **Step 6: Commit**

```bash
git add src/components/modes/SnowballFightMode src/components/modes/types.ts src/components/modes/themes.ts src/components/modes/registry.ts
git commit -m "feat(snowball-fight): add playable Snowball Fight mode"
```

---

### Task 6: Documentation

**Files:**
- Modify: `README.md` (mode list, and the list of modes with a Settings button)
- Modify: `CLAUDE.md` (mode list in "What this is"; add Snowball Fight to the `survivalOrder` examples in "The mode contract")

- [ ] **Step 1: Add the mode to both files**

README entry after Corn Maze, separated by a blank line like its neighbours and in the same style: what you see, that this is an elimination mode where the first kid hit finishes last and the last one standing is champion, that the kid is drawn uniformly before the countdown and the volley is a script written to end on that kid (so which fort or rank a kid stands in decides nothing), and the settings and synth sounds. Add "Snowball Fight" to the end of the README sentence listing modes with a 🎛 Settings button.

CLAUDE.md: append "Snowball Fight" to the mode list in "What this is", and to the `survivalOrder?` bullet's examples, which becomes "(Battle Bots, Light Cycles, Battleship, Turkey Escape, Snowball Fight)".

- [ ] **Step 2: Commit**

```bash
git add README.md CLAUDE.md
git commit -m "docs: describe Snowball Fight mode"
```
