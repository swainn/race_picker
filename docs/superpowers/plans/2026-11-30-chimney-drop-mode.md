# Santa's Chimney Drop Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `chimney-drop` game mode: every participant is a house on a snowy night street, Santa's sleigh flies passes overhead, dangles a present over a couple of chimneys and pulls it back, then drops it down one. That house is the round's pick.

**Architecture:** A self-contained folder under `src/components/modes/ChimneyDropMode/`, laid out like `TrickOrTreatMode`. The house is drawn uniformly before the first pass. A pure planner then writes the flight script (a list of passes: direction, hover target, whether it drops) with the chosen index as an input. The canvas component only plays that script back.

**Tech Stack:** React 19 + TypeScript (strict), Vite, Canvas 2D, Vitest. No new dependencies (no `matter-js`).

**Spec:** None. The Design section below is the design. It is a proposal and has not been approved yet, so read it first and correct anything before Task 1.

## Design

- **What you see:** a snowy night street seen side-on. One house per participant, each with a chimney, a lit window showing the participant's photo (or their initials on their player colour) and a name plate under it. Up to ten houses stand in one row; more than that terrace up a hillside in two or three rows, back rows smaller. Santa's sleigh and reindeer fly passes across the sky, alternating direction.
- **Near-misses:** on each early pass the sleigh swoops down and slows over a house, a present lowers on a ribbon, and Santa pulls it back and flies on. Two or three of these with four or more houses, two with three houses, one with two, none with one.
- **Who wins:** on the final pass the present drops down the chosen chimney, the house lights up and the chimney puffs smoke. That participant is the pick and **places first**, so standings order like Racing and Trick-or-Treat (no `survivalOrder`).
- **Fairness:** `pickHouse` draws uniformly before the first pass. `planFlight` takes the chosen index as an input; decoy targets are chosen after the draw from the other houses and never feed back. Only the last pass drops.
- **Between rounds:** the street is rebuilt from the participants still in play, as the porch is in Trick-or-Treat. Once the session is over every house is shown again.
- **Settings:** pacing (slow / normal / fast), show participant photos in the windows, sound effects, music.
- **Audio:** synth only, on `utils/synth`: sleigh bells, a whoosh, a "ho ho ho" of three descending tones, a thud and a chime on delivery, and a bell vamp.
- **Christmas mode:** a separate plan adds an app-wide "Christmas mode" toggle. This mode is always Christmas-themed and does not read that toggle.
- **Not included:** player control, more than one delivery per round, replay.

## Global Constraints

- The pick is `shuffle(entries)[0]` from `src/utils/array.ts`, taken before the animation starts. Nothing drawn or scripted may change it.
- The street must hold `MAX_PARTICIPANTS` (30, from `src/constants.ts`) and must work for 1.
- No new runtime dependencies.
- House `i` is `entries[i]`. The chosen index is found by entry `id`, as `TrickOrTreatGame.startRound` does.
- Animation runs in one `requestAnimationFrame` loop mounted once; per-frame state lives in `useRef`, and the loop reads props through a `propsRef`.
- Read images only through `getEntryImages` / `getPreferredEntryImage`.
- Settings persist through a module singleton + `useSyncExternalStore`, with `localStorage` wrapped in try/catch. Storage key: `gamified_picker_chimney_drop_settings`.
- `onWinner` is called at the **end** of the glow beat, because the winner card covers the canvas.
- The canvas backing store matches its displayed size in device pixels. At the top of every frame:

```ts
const dpr = window.devicePixelRatio || 1;
const w = Math.max(CHIMNEY.CANVAS_W, Math.round(canvas.clientWidth * dpr));
const h = Math.round(w * (CHIMNEY.CANVAS_H / CHIMNEY.CANVAS_W));
if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
const scale = canvas.width / CHIMNEY.CANVAS_W;
ctx.setTransform(scale, 0, 0, scale, 0, 0);
```

  Multiply any `shadowBlur` by `scale`; it ignores the transform. `TrickOrTreatGame.tsx` does not have this block; `PieEatingGame.tsx` does.
- Verification for every task: `npm run build`, `npm run lint`, `npm run test -- --run`. Dev server for manual checks: `npm run dev -- --port 5174`.
- Work on a branch `feat/chimney-drop-mode` cut from an up-to-date `main`.

## Review Focus

1. **One house.** There is nobody to tease; the script must be a single pass that drops. Test in Task 2 ("flies the right number of passes").
2. **Thirty houses.** Three terraces must fit inside the canvas, below the sleigh's cruising lane, with no two houses or name plates overlapping. Test in Task 1 for every count 1..30.
3. **A present down the wrong chimney.** Only the last pass may drop, it must target the chosen index, and no decoy may equal it. Tests in Task 2; the winner card naming the lit house is a manual check in Task 5.
4. **Reset or mode switch mid-flight.** The mode remounts; music must stop and no `onWinner` may fire afterward. Manual check in Task 5.
5. **A background tab.** Returning must not fast-forward through the remaining passes. The phase clock advances by frame deltas capped at `MAX_FRAME_MS`, not by wall-clock deadlines. Manual check in Task 5.

## File Structure

```
src/components/modes/ChimneyDropMode/
  chimneyEngine.ts                pure: constants, street layout, the pick, the flight planner
  chimneyEngine.test.ts
  chimneySprites.ts               pure painting: night, terrace, house, sleigh, present, smoke
  chimneyAudio.ts                 synth sound on utils/synth
  chimneyDropSettingsStore.ts     persisted settings
  ChimneyDropSettings.tsx         settings panel
  ChimneyDropGame.tsx             canvas + loop + WinnerDialog
  ChimneyDropGame.css
  ChimneyDropMode.tsx             ModeViewProps wrapper + start/reset buttons

src/components/modes/types.ts      MODIFY: add 'chimney-drop' to GameMode
src/components/modes/themes.ts     MODIFY: add chimneyDropTheme
src/components/modes/registry.ts   MODIFY: lazy import + registry entry
README.md, CLAUDE.md               MODIFY: mode lists
```

---

### Task 1: Engine — street layout and pick

**Files:**
- Create: `src/components/modes/ChimneyDropMode/chimneyEngine.ts`
- Test: `src/components/modes/ChimneyDropMode/chimneyEngine.test.ts`

**Interfaces:**
- Consumes: `shuffle` from `src/utils/array.ts`, `Entry` from `src/types`, `MAX_PARTICIPANTS` from `src/constants`.
- Produces:

```ts
export const CHIMNEY = {
  CANVAS_W: 720, CANVAS_H: 560,
  LINE_L: 40, LINE_R: 680,        // the strip of street the houses may occupy
  FRONT_Y: 506, ROW_GAP: 104,     // ground line of the front row; gap between terraces
  ROW_SHRINK: 0.1,                // scale lost per row back
  HOUSE_W: 54, HOUSE_H: 84,       // HOUSE_H runs from the ground line to the chimney top
  PLATE_H: 14,                    // name plate, hanging below the ground line
  CHIMNEY_DX: 14,                 // chimney centre, right of the house centre
  HOVER_GAP: 64, DANGLE: 34,      // sleigh height above a chimney top; ribbon fully lowered
  SKY_Y: 96, SKY_FLOOR: 170,      // cruising altitude; no chimney may rise above SKY_FLOOR
  SLEIGH_W: 150,                  // sleigh plus reindeer, nose to tail
  CAPTION_H: 36,                  // strip along the bottom kept clear for the caption
  MAX_PER_ROW: 10,
} as const;

export interface HouseSpot {
  x: number;       // centre of the house
  y: number;       // ground line of its terrace
  row: number;     // 0 is the back row
  scale: number;   // 1 in the front row
}
export interface Box { l: number; r: number; t: number; b: number }

export function rowsFor(count: number): number;
/** Front row lowest, no stagger, a short last row spread across the street. */
export function layoutHouses(count: number): HouseSpot[];
/** Everything a house paints: walls, roof, chimney and name plate. */
export function houseBox(spot: HouseSpot): Box;
/** The mouth of the chimney: where a dropped present ends up. */
export function chimneyTop(spot: HouseSpot): { x: number; y: number };
/** Where the sleigh stops to dangle a present over this house. */
export function hoverPoint(spot: HouseSpot): { x: number; y: number };
/** The house that gets the present. Uniform over everyone still on the street. */
export function pickHouse(entries: Entry[]): Entry;
```

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm run test -- --run src/components/modes/ChimneyDropMode/chimneyEngine.test.ts`
Expected: FAIL, cannot resolve `./chimneyEngine`.

- [ ] **Step 3: Implement the constants, the layout helpers and `pickHouse`**

`layoutHouses` is `layoutSeats` from `PieEatingMode/pieEngine.ts` with `CHIMNEY` in place of `PIE`: `rows = rowsFor(count)`, `perRow = Math.ceil(count / rows)`, `x = LINE_L + step * (inRow + 0.5)`, `fromFront = rows - 1 - row`, `y = FRONT_Y - fromFront * ROW_GAP`, `scale = 1 - fromFront * ROW_SHRINK`. The geometry helpers, all scaled by `spot.scale` except `HOVER_GAP`:

```
houseBox    l/r = x ∓ HOUSE_W * scale / 2,  t = y - HOUSE_H * scale,  b = y + PLATE_H * scale
chimneyTop  (x + CHIMNEY_DX * scale,  y - HOUSE_H * scale)
hoverPoint  (chimneyTop.x,  chimneyTop.y - HOVER_GAP)
```

Carry the fairness comment from the head of `treatEngine.ts` across, reworded for houses.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run test -- --run src/components/modes/ChimneyDropMode/chimneyEngine.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/modes/ChimneyDropMode/chimneyEngine.ts src/components/modes/ChimneyDropMode/chimneyEngine.test.ts
git commit -m "feat(chimney-drop): add street layout and uniform pick"
```

---

### Task 2: Engine — the flight planner

**Files:**
- Modify: `src/components/modes/ChimneyDropMode/chimneyEngine.ts`
- Modify: `src/components/modes/ChimneyDropMode/chimneyEngine.test.ts`

**Interfaces:**
- Consumes: `CHIMNEY` from Task 1.
- Produces:

```ts
/** Beats of a pass in ms, before the speed multiplier. */
export const CHIMNEY_T = {
  enter: 650,    // from off-stage down to the hover point, slowing
  lower: 360,    // the present comes down on its ribbon
  tease: 420,    // decoy passes only: it is pulled back up
  exit: 520,     // decoy passes only: up and away off the far side
  drop: 560,     // final pass only: the present falls into the chimney
  glow: 1100,    // final pass only: house lit, smoke, the sleigh leaves
} as const;

export const MIN_DECOYS = 2;
export const MAX_DECOYS = 3;
export type PassDir = 1 | -1;                 // 1 flies left to right
export interface Pass { dir: PassDir; target: number; drops: boolean }

/** Near-misses before the delivery: 0, 1, 2 for 1, 2, 3 houses; 2 or 3 from 4 houses up. */
export function decoyCount(houses: number, rand?: () => number): number;
/** The whole flight. Decoys first, then exactly one dropping pass at chosenIdx. [] when houses <= 0. */
export function planFlight(houses: number, chosenIdx: number, rand?: () => number): Pass[];
/** Off-stage point a pass starts from, at cruising altitude. */
export function entryPoint(dir: PassDir): { x: number; y: number };
/** Off-stage point a pass leaves to, on the far side. */
export function exitPoint(dir: PassDir): { x: number; y: number };

/** Each clamps t to [0, 1] and maps 0 -> 0, 1 -> 1. */
export function easeInOut(t: number): number;
export function easeInQuad(t: number): number;
export function easeOutQuad(t: number): number;
```

- [ ] **Step 1: Write the failing tests** (append to `chimneyEngine.test.ts`)

```ts
import {
  CHIMNEY_T, MAX_DECOYS, MIN_DECOYS, decoyCount, easeInOut, easeInQuad, easeOutQuad,
  entryPoint, exitPoint, planFlight, type PassDir,
} from './chimneyEngine';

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
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm run test -- --run src/components/modes/ChimneyDropMode/chimneyEngine.test.ts`
Expected: FAIL, `planFlight` is not exported.

- [ ] **Step 3: Implement the planner, the off-stage points and the easings**

`rand` defaults to `Math.random` everywhere. `shuffle` from `utils/array` cannot be seeded, so the planner shuffles with `rand` itself. The script is the part the signatures do not determine:

```
decoyCount   min(houses - 1, MIN_DECOYS + (houses >= 4 && rand() < 0.5 ? 1 : 0)), never below 0
planFlight   others  = every index in [0, houses) except chosenIdx
             decoys  = the first decoyCount(houses, rand) of a Fisher–Yates shuffle of others, driven by rand
             first   = rand() < 0.5 ? 1 : -1
             passes  = decoys as { dir, target, drops: false }, then { dir, target: chosenIdx, drops: true },
                       with dir starting at `first` and flipping every pass
entryPoint   x = dir === 1 ? -SLEIGH_W : CANVAS_W + SLEIGH_W,  y = SKY_Y
exitPoint    entryPoint of the opposite direction
```

`easeInOut` and `easeInQuad` are the ones in `treatEngine.ts`; `easeOutQuad(t)` is `1 - (1 - c) * (1 - c)` on the clamped `c`.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run test -- --run src/components/modes/ChimneyDropMode/chimneyEngine.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/modes/ChimneyDropMode/chimneyEngine.ts src/components/modes/ChimneyDropMode/chimneyEngine.test.ts
git commit -m "feat(chimney-drop): add flight planner with decoy passes"
```

---

### Task 3: Sprites and audio

**Files:**
- Create: `src/components/modes/ChimneyDropMode/chimneySprites.ts`
- Create: `src/components/modes/ChimneyDropMode/chimneyAudio.ts`

**Interfaces:**
- Consumes: `CHIMNEY`, `PassDir` from Tasks 1–2; `tone`, `noise`, `createBus`, `getAudioContext`, `resumeAudio` from `src/utils/synth.ts`; `isGlobalMuted` from `src/utils/globalAudioStore.ts`.
- Produces:

```ts
// chimneySprites.ts — pure painting; the caller decides positions and state.
export const ROOF_COLORS: string[];   // six roof colours, cosmetic variety only
export function drawNight(ctx: CanvasRenderingContext2D, now: number): void;
/** The snowy ledge one row of houses stands on. */
export function drawTerrace(ctx: CanvasRenderingContext2D, y: number, scale: number): void;
export interface HouseOptions {
  color: string; roof: string;         // color fills the window behind the initials
  initials: string; avatar: HTMLImageElement | null;
  name: string;                        // name plate; truncated with an ellipsis to fit
  hopeful: number;                     // 0..1, the window brightens as the sleigh nears
  delivered: boolean;
  sinceDelivery: number;               // ms since the present landed, 0 before
}
/** One house, drawn from the centre of its ground line at (x, y). */
export function drawHouse(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, o: HouseOptions): void;
export interface SleighOptions {
  dir: PassDir;
  dangle: number;                      // px of ribbon out; 0 keeps the present stowed
  holding: boolean;                    // false once the present has been dropped
  now: number;
}
/** Sleigh and reindeer; (x, y) is the point the ribbon hangs from. */
export function drawSleigh(ctx: CanvasRenderingContext2D, x: number, y: number, o: SleighOptions): void;
export function drawPresent(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, spin: number): void;
export function drawSmoke(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void;
export function drawSparkles(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void;

// chimneyAudio.ts
export function resumeChimneyAudio(): void;
export function setChimneyMuted(m: boolean): void;
export function setChimneyMusicMuted(m: boolean): void;
// Each of these takes no arguments and returns void:
// playBells, playWhoosh, playHoHo, playThud, playChime, startTrack, stopTrack
```

- [ ] **Step 1: Implement `chimneySprites.ts`**

Side-on view. Night: a navy gradient, a moon, twinkling stars, a far ridge of pines, and snowfall whose flakes are positioned from `now` alone (no stored particles). A terrace is a white drift with a blue shadow under it. A house is a wall in a muted colour, a pitched roof in `roof` with a snow cap, a brick chimney at `CHIMNEY.CHIMNEY_DX` with its mouth exactly at `HOUSE_H`, a door, one large round window, and a plate of height `PLATE_H` below the ground line carrying `name`. The window shows the avatar clipped to a circle when it is `complete` with `naturalWidth > 0` (the check in `treatSprites.ts`), otherwise `initials` on a `color` disc. `hopeful` warms the window glow; `delivered` adds a gold glow round the whole house and fairy lights along the eaves. The sleigh is drawn facing `dir`: two reindeer on traces ahead of a red sleigh, Santa seated, the present on a ribbon `dangle` px below (x, y) while `holding`. Use no `shadowBlur` (`pieSprites.ts` avoids it for the same reason); build glows from radial gradients.

- [ ] **Step 2: Implement `chimneyAudio.ts`**

Follow `TrickOrTreatMode/treatAudio.ts` exactly for the mute flags, the `isGlobalMuted()` checks and the `setInterval` track with `stopTrack`. `playBells` is four short high `sine` tones (2093, 2637, 2093, 2637 Hz) 70 ms apart over a `noise(0.05, 0.05, 9000, 6000)` jingle. `playWhoosh` is `noise(0.4, 0.16, 600, 3200)`. `playHoHo` is three `sawtooth` tones at 196, 165 and 131 Hz, 170 ms apart, each sliding down a tone. `playThud` is `noise(0.16, 0.3, 900, 120)` with a `tone(110, 0.2, 'sine', 0.09, 60)`. `playChime` is a rising `triangle` arpeggio 523, 659, 784, 1047 Hz, 95 ms apart. The track is an original major-key bell ostinato, `[392, 494, 587, 494, 440, 523, 659, 523]` in `triangle` at 260 ms a step with a `sine` octave below on every fourth step; it does not quote a carol.

- [ ] **Step 3: Verify**

Run: `npm run build` then `npm run lint`
Expected: both exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/modes/ChimneyDropMode/chimneySprites.ts src/components/modes/ChimneyDropMode/chimneyAudio.ts
git commit -m "feat(chimney-drop): add sprites and synth audio"
```

---

### Task 4: Settings store and panel

**Files:**
- Create: `src/components/modes/ChimneyDropMode/chimneyDropSettingsStore.ts`
- Create: `src/components/modes/ChimneyDropMode/ChimneyDropSettings.tsx`

**Interfaces:**
- Produces:

```ts
export type ChimneySpeed = 'slow' | 'normal' | 'fast';
export interface ChimneyDropSettings { speed: ChimneySpeed; useAvatars: boolean; sound: boolean; music: boolean }
export function useChimneyDropSettings(): ChimneyDropSettings;
export function updateChimneyDropSettings(next: Partial<ChimneyDropSettings>): void;
/** Multiplier on every CHIMNEY_T duration: slow 1.4, normal 1, fast 0.62. */
export function chimneySpeedFactor(speed: ChimneySpeed): number;
export function ChimneyDropSettings(): JSX.Element; // from ChimneyDropSettings.tsx
```

- [ ] **Step 1: Implement both files**

Copy the structure of `trickOrTreatSettingsStore.ts` and `TrickOrTreatSettings.tsx`. Defaults: `speed: 'normal'`, the three booleans `true`. Storage key `gamified_picker_chimney_drop_settings`. Fieldset legends: "Pacing", "Houses" ("Show participant photos in the windows"), "Sound" ("Sleigh sound effects", "Sleigh-bell music"). Radio group name `chimney-drop-speed`.

- [ ] **Step 2: Verify**

Run: `npm run build` then `npm run lint`
Expected: both exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/modes/ChimneyDropMode/chimneyDropSettingsStore.ts src/components/modes/ChimneyDropMode/ChimneyDropSettings.tsx
git commit -m "feat(chimney-drop): add persisted settings and panel"
```

---

### Task 5: Game component, mode wrapper and registration

**Files:**
- Create: `src/components/modes/ChimneyDropMode/ChimneyDropGame.tsx`
- Create: `src/components/modes/ChimneyDropMode/ChimneyDropGame.css`
- Create: `src/components/modes/ChimneyDropMode/ChimneyDropMode.tsx`
- Modify: `src/components/modes/types.ts` (add `| 'chimney-drop'` to `GameMode`)
- Modify: `src/components/modes/themes.ts` (add `chimneyDropTheme`)
- Modify: `src/components/modes/registry.ts` (theme import, lazy import, settings import, registry entry)

**Interfaces:**
- Consumes: everything produced by Tasks 1–4; `WinnerDialog` from `src/components/shared/WinnerDialog/WinnerDialog`, `ModeViewProps` from `../types`, `WinnerTheme` from `../themes`, `generateColor` from `src/utils/colors`.
- Produces: `export function ChimneyDropMode(props: ModeViewProps)`, `export function ChimneyDropGame(props)`, and

```ts
export interface ChimneyWinnerDisplay {
  name: string; imageDataUrl?: string; allImages?: string[];
  isLastPlayer?: boolean; isChampion?: boolean;
}
```

- [ ] **Step 1: Add the theme, the union member and the registry entry**

```ts
// themes.ts
/** Santa's Chimney Drop — Santa red on a night-sky navy. */
export const chimneyDropTheme: WinnerTheme = {
  accent: '#D8262E',
  accentSoft: 'rgba(216, 38, 46, 0.45)',
  bgGradient: 'linear-gradient(145deg, #14284d, #070d1f)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#FFE9C9',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

// registry.ts
const ChimneyDropMode = lazy(() => import('./ChimneyDropMode/ChimneyDropMode').then((m) => ({ default: m.ChimneyDropMode })));
// One present goes down one chimney per flight and that house is the pick,
// so this orders like Racing: the first delivery places first.
'chimney-drop': { View: ChimneyDropMode, Settings: ChimneyDropSettings, theme: chimneyDropTheme, label: '🎁 Santa\'s Chimney Drop' },
```

`MODE_LIST` sorts on the label after its emoji, so the dropdown places it under "Santa's" with no further change.

- [ ] **Step 2: Implement `ChimneyDropGame.tsx` and its CSS**

Model the shell on `TrickOrTreatGame.tsx`: same `Props` shape (with `ChimneyWinnerDisplay`), `propsRef`, settings refs and mute effects, the unmount effect that calls `audio.stopTrack()`, `computeInitials`, the `imageFor` cache, and the `WinnerDialog` block. Take the frame head from `PieEatingGame.tsx`: the device-pixel block, the lobby reseed by roster signature (including handing a dismissed `done` scene back to `ready`), and `MAX_FRAME_MS = 250`. CSS is `TrickOrTreatGame.css` with class names `chimney-drop-game` / `chimney-drop-canvas-host`, border colour `#1f3a6b`, background `#070d1f`.

Phases: `'ready' | 'enter' | 'lower' | 'tease' | 'exit' | 'drop' | 'glow' | 'done'`.

State held in refs: the houses (`entry`, `color`, `roof`, `initials`, `spot`, `avatar`, `delivered`), the `Pass[]` script and the index of the current pass, `chosenIdx`, the phase and its elapsed ms, the sleigh position and where it started the phase from, the ribbon length, the falling present, `deliveredAt`, the last frame time, and a `declared` flag. A house's `color` is `generateColor(idx)` and its `roof` is `ROOF_COLORS[idx % ROOF_COLORS.length]`, with `idx` the entry's position in `allEntries`, as `seedKids` does for costumes.

- The phase clock: each frame `dt = min(MAX_FRAME_MS, now - last)`, `elapsed += dt / chimneySpeedFactor(speed)`, `t = min(1, elapsed / CHIMNEY_T[phase])`. A phase ends when `t` reaches 1 and resets `elapsed` to 0. Because the clock is scaled rather than the deadline, a pacing change mid-phase continues from the same point.
- On `isRacing` going true with at least one entry: resume audio, seed houses from `layoutHouses`, `chosen = pickHouse(entries)`, resolve `chosenIdx` by `id`, `plan = planFlight(count, chosenIdx)`, place the sleigh at `entryPoint(plan[0].dir)`, `playBells`, `startTrack`, enter `enter`.
- `enter`: sleigh moves from where it started to `hoverPoint(target spot)` on `easeOutQuad(t)`. `playWhoosh` on entry to the phase. Then → `lower`.
- `lower`: ribbon length is `CHIMNEY.DANGLE * easeInOut(t)`. Then → `tease` when the pass does not drop, `drop` when it does.
- `tease`: ribbon length is `CHIMNEY.DANGLE * (1 - easeInOut(t))`, with a `Math.sin(t * Math.PI) * 4` sway on the present. `playHoHo` on entry. Then → `exit`.
- `exit`: sleigh moves from the hover point to `exitPoint(dir)` on `easeInQuad(t)`. Then the next pass: sleigh to `entryPoint(next.dir)`, → `enter`.
- `drop`: the sleigh holds. The present falls from the ribbon's end to `chimneyTop(spot)` on `easeInQuad(t)`, spinning one turn. At the end: mark the house `delivered`, record `deliveredAt`, `playThud`, `playChime`, → `glow`.
- `glow`: the sleigh leaves to `exitPoint(dir)` on `easeInQuad(t)`. At the end, call `onWinner(chosen entry)` once (guarded by `declared`), → `done`.

Draw order: night; then for each row from the back, its terrace and its houses; smoke and sparkles over the delivered house (`drawSmoke` at `chimneyTop`, `t = sinceDelivery / 900`); then the sleigh, in front of every house; then the falling present; then the caption. `hopeful` for a house is `max(0, 1 - distance from the sleigh to its hover point / 120)`, and 0 once delivered. The sleigh is not drawn in `ready` or `done`.

Captions along the bottom, at `CANVAS_H - 16` as in Trick-or-Treat: `ready` → "SEND THE SLEIGH" (or "THE STREET IS EMPTY"), `enter` → "HERE COMES SANTA…", `lower` → "THIS HOUSE…?", `tease`/`exit` → "NOT THIS ONE!", `drop` → "DOWN THE CHIMNEY!", `glow`/`done` → "MERRY CHRISTMAS".

`WinnerDialog` copy: `headline` is `'🏆 FIRST DOWN THE CHIMNEY 🏆'` when `isChampion`, otherwise `'🎁 SPECIAL DELIVERY'`; `finalsHeadline` is `'🎄 LAST HOUSE ON THE STREET'` when `isLastPlayer`, otherwise `'🏆 FIRST DOWN THE CHIMNEY 🏆'`; `nextLabel` is `'🛷 Next Delivery'`; `goldTreatment={cw?.isChampion ?? false}`; `autoMinimize={false}`.

- [ ] **Step 3: Implement `ChimneyDropMode.tsx`**

Copy `TrickOrTreatMode.tsx`, including its four prop-sync effects and `isChampion: winOrder.size === 0`. Wrapper class `chimney-drop-mode`. Start button text: `🛷 Send the Sleigh ({entries.length})`.

- [ ] **Step 4: Verify**

Run: `npm run build`, `npm run lint`, `npm run test -- --run`
Expected: all exit 0; `registry.test.ts` still passes with the new entry.

- [ ] **Step 5: Manual check in the browser**

Run: `npm run dev -- --port 5174`, select "🎁 Santa's Chimney Drop".
Expected, each confirmed by eye:
- 1, 2, 3, 10, 11, 21 and 30 houses all lay out cleanly, every name plate readable, and the flight ends in a delivery.
- The sleigh teases once with 2 houses, twice with 3, two or three times with more, and never with 1.
- A teased present never touches a chimney; the dropped one goes into the chimney the sleigh is over.
- The winner card names the house that lit up; the first delivery of a session gets the gold card.
- A participant with a photo shows it in the window; one without shows initials on their colour. Turning photos off shows initials for everyone.
- Reset mid-flight stops the music and no winner card appears afterward.
- Switching to another tab for 30 seconds mid-flight and back resumes the pass in progress rather than jumping to the delivery.
- Changing pacing mid-flight changes speed without the sleigh jumping, and the global mute silences effects and music.
- The canvas is sharp on a Retina display.

- [ ] **Step 6: Commit**

```bash
git add src/components/modes/ChimneyDropMode src/components/modes/types.ts src/components/modes/themes.ts src/components/modes/registry.ts
git commit -m "feat(chimney-drop): add playable Santa's Chimney Drop mode"
```

---

### Task 6: Documentation

**Files:**
- Modify: `README.md` (mode list, and the list of modes with a Settings button)
- Modify: `CLAUDE.md` (mode list in "What this is")

- [ ] **Step 1: Add the mode to both files**

README entry after Corn Maze, in the same style as its neighbours: what you see, that the house the present lands in places first, that the house is drawn uniformly before the first pass and the near-misses are chosen from everyone else, the terraced rows for big groups, and the settings and synth sounds. Add "Santa's Chimney Drop" to the sentence listing modes with a 🎛 Settings button, and to the parenthesised mode list in CLAUDE.md after Corn Maze.

- [ ] **Step 2: Commit**

```bash
git add README.md CLAUDE.md
git commit -m "docs: describe Santa's Chimney Drop mode"
```
