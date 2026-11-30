# Present Unwrap Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `present-unwrap` game mode: one big present sits under a garland of gift tags, one tag per participant. Each layer of wrapping paper that tears off drops a batch of tags, and the last tag left when the lid pops is the round's pick.

**Architecture:** A self-contained folder under `src/components/modes/PresentUnwrapMode/`, laid out like `TrickOrTreatMode`. The pick is drawn uniformly before the countdown; a pure planner then writes the nested sets of tags that survive each layer so that exactly that tag is last. The canvas component only plays the plan back.

**Tech Stack:** React 19 + TypeScript (strict), Vite, Canvas 2D, Vitest. No new dependencies.

**Spec:** None. The Design section below is the design. It is a proposal and has not been approved yet, so read it first and correct anything before Task 1.

## Design

- **What you see:** a living room on Christmas morning: tree on the left, fireplace glow on the right, and one big wrapped present centre stage on a rug. An arch of garland hangs over the present with one gift tag per remaining participant, in up to three rows. Each tag is in the participant's player colour with their avatar or initials and their name. After a 3-2-1 countdown the outer paper shakes, tears and flies off in scraps, and a batch of tags flutters off the garland and drops away: those participants are not in the box. The tags that remain glow brighter. This repeats with a different paper for each layer. When the last layer tears, the lid pops, confetti bursts, and the one remaining tag flies to the centre.
- **Who wins:** the last tag on the garland. That participant is the round's pick and **places first**, so standings order like Racing and Trick-or-Treat (no `survivalOrder`). Tags dropping away is theatre inside one round and records nothing.
- **Layers:** 1 participant gets one layer that simply reveals them; 2 get 1 tear; 3–5 get 2; 6–12 get 3; 13–30 get 4. Stage sizes shrink roughly geometrically (30 → 12 → 5 → 2 → 1), and from 3 participants up the last-but-one stage is always 2, a final head-to-head.
- **Fairness:** `pickGift` draws uniformly before the countdown. `planLayers` takes the chosen index as an input; which other tags survive each layer is decided after the draw and never feeds back into it.
- **Settings:** pacing (slow / normal / fast), use participant photos on the tags, sound effects, music.
- **Christmas mode:** a separate plan adds an app-wide "Christmas mode" toggle. This mode is always Christmas-themed and does not read that toggle.
- **Not included:** player control, more than one reveal per round, replay.

## Global Constraints

- The pick is `shuffle(entries)[0]` from `src/utils/array.ts`, taken before the animation starts. Nothing drawn or planned may change it.
- The garland must hang `MAX_PARTICIPANTS` (30, from `src/constants.ts`) tags and must work for 1.
- No new runtime dependencies.
- Animation runs in one `requestAnimationFrame` loop mounted once; per-frame state lives in `useRef`, and the loop reads props through a `propsRef`.
- Read images only through `getEntryImages` / `getPreferredEntryImage` from `src/utils/entryImages.ts`.
- Settings persist through a module singleton + `useSyncExternalStore`, with `localStorage` wrapped in try/catch. Storage key: `gamified_picker_present_unwrap_settings`.
- `onWinner` is called at the **end** of the reveal beat, because the winner card covers the canvas.
- The canvas backing store matches its displayed size in device pixels. At the top of every frame:

```ts
const dpr = window.devicePixelRatio || 1;
const w = Math.max(UNWRAP.CANVAS_W, Math.round(canvas.clientWidth * dpr));
const h = Math.round(w * (UNWRAP.CANVAS_H / UNWRAP.CANVAS_W));
if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
const scale = canvas.width / UNWRAP.CANVAS_W;
ctx.setTransform(scale, 0, 0, scale, 0, 0);
```

  `shadowBlur` ignores the transform. The sprites in this mode do not use it; every glow is a radial gradient.
- Verification for every task: `npm run build`, `npm run lint`, `npm run test -- --run`. Dev server for manual checks: `npm run dev -- --port 5174`.
- Work on a branch `feat/present-unwrap-mode` cut from an up-to-date `main`.

## Review Focus

1. **One participant.** The start button shows at one entry; the round must tear a single layer, drop no tags and reveal that tag. Test in Task 1 (`layerCount(1)`, `stageSizes(1)`, `shedAt` on a one-tag plan), by eye in Task 4.
2. **Thirty participants.** Three rows of tags must fit inside the canvas, with no two tags overlapping and none over the present. Test in Task 1.
3. **The chosen tag dropping, or two tags left.** The chosen index must be in every stage and alone in the last, and every other tag must drop exactly once. Test in Task 1 for every count 1–30 over five seeds.
4. **The theatre hinting at the pick.** Which tags survive to the head-to-head must not depend on where they hang. Test in Task 1 (rival uniformity over 1000 trials per tag).
5. **Reset or mode switch mid-round.** The mode remounts; the music and the delayed chime and fanfare notes must stop, and no `onWinner` may fire afterward. Manual check in Task 4.

## File Structure

```
src/components/modes/PresentUnwrapMode/
  unwrapEngine.ts                  pure: constants, garland layout, the pick, the layer plan
  unwrapEngine.test.ts
  unwrapSprites.ts                 pure painting: room, present, paper scraps, garland, tag, confetti
  unwrapAudio.ts                   synth sound on utils/synth
  presentUnwrapSettingsStore.ts    persisted settings
  PresentUnwrapSettings.tsx        settings panel
  PresentUnwrapGame.tsx            canvas + loop + WinnerDialog
  PresentUnwrapGame.css
  PresentUnwrapMode.tsx            ModeViewProps wrapper + start/reset buttons

src/components/modes/types.ts      MODIFY: add 'present-unwrap' to GameMode
src/components/modes/themes.ts     MODIFY: add presentUnwrapTheme
src/components/modes/registry.ts   MODIFY: lazy import + registry entry
README.md, CLAUDE.md               MODIFY: mode lists
```

---

### Task 1: Engine — garland layout, pick and layer plan

**Files:**
- Create: `src/components/modes/PresentUnwrapMode/unwrapEngine.ts`
- Test: `src/components/modes/PresentUnwrapMode/unwrapEngine.test.ts`

**Interfaces:**
- Consumes: `shuffle` from `src/utils/array.ts`, `Entry` from `src/types`, `MAX_PARTICIPANTS` from `src/constants`.
- Produces:

```ts
export const UNWRAP = {
  CANVAS_W: 720, CANVAS_H: 560,
  LINE_L: 40, LINE_R: 680,          // strip of wall the garland may span
  BOTTOM_ROW_Y: 192,                // centre of the lowest row of tags, at the middle of the arch
  ROW_GAP: 66,                      // rows stack upward from BOTTOM_ROW_Y
  ARC_DROP: 50,                     // how far the ends of the arch hang below its middle
  TAG_W: 48, TAG_H: 46,
  MAX_PER_ROW: 10,
  PRESENT_X: 360, PRESENT_BASE: 490, PRESENT_W: 160, PRESENT_H: 140,
  BOX_L: 280, BOX_T: 306, BOX_R: 440, BOX_B: 490,   // the present with its bow; no tag may enter
} as const;

/** Beats of a round in ms, before the speed multiplier. shake/tear/settle repeat per layer. */
export const UNWRAP_T = {
  countdown: 1800, shake: 700, tear: 650, settle: 900, pop: 700, reveal: 1600, done: 1000,
} as const;

/** Centre of a tag. Tags are TAG_W*scale by TAG_H*scale. */
export interface TagSpot { x: number; y: number; row: number; scale: number }

export function rowsFor(count: number): number;
export function layoutTags(count: number): TagSpot[];
export function pickGift(entries: Entry[]): Entry;
/** How many layers of paper tear in a round. */
export function layerCount(count: number): number;
/** Tags on the garland before the first tear and after each one. */
export function stageSizes(count: number): number[];
/** Nested candidate sets, one per stage, each sorted ascending. */
export function planLayers(count: number, chosenIdx: number, rand?: () => number): number[][];
/** Indices that leave the garland when layer `tear` (0-based) comes off. */
export function shedAt(stages: number[][], tear: number): number[];
```

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { MAX_PARTICIPANTS } from '../../../constants';
import type { Entry } from '../../../types';
import {
  UNWRAP, UNWRAP_T,
  layerCount, layoutTags, pickGift, planLayers, rowsFor, shedAt, stageSizes,
} from './unwrapEngine';

const COUNTS = Array.from({ length: MAX_PARTICIPANTS }, (_, i) => i + 1);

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

describe('layoutTags', () => {
  it('hangs a tag for everyone, and none on an empty garland', () => {
    for (const n of COUNTS) expect(layoutTags(n), `${n}`).toHaveLength(n);
    expect(layoutTags(0)).toEqual([]);
    expect(layoutTags(-3)).toEqual([]);
  });

  it('keeps every tag inside the canvas', () => {
    for (const n of COUNTS) for (const s of layoutTags(n)) {
      const hw = (UNWRAP.TAG_W * s.scale) / 2;
      const hh = (UNWRAP.TAG_H * s.scale) / 2;
      expect(s.x - hw, `${n}`).toBeGreaterThanOrEqual(UNWRAP.LINE_L - 1e-6);
      expect(s.x + hw, `${n}`).toBeLessThanOrEqual(UNWRAP.LINE_R + 1e-6);
      expect(s.y - hh, `${n}`).toBeGreaterThan(20); // room for the cord above the top row
      expect(s.y + hh, `${n}`).toBeLessThan(UNWRAP.CANVAS_H);
    }
  });

  it('never hangs two tags on top of each other', () => {
    for (const n of COUNTS) {
      const spots = layoutTags(n);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = spots[i];
        const b = spots[j];
        const clearX = Math.abs(a.x - b.x) >= (UNWRAP.TAG_W * (a.scale + b.scale)) / 2;
        const clearY = Math.abs(a.y - b.y) >= (UNWRAP.TAG_H * (a.scale + b.scale)) / 2;
        expect(clearX || clearY, `${n}: ${i},${j}`).toBe(true);
      }
    }
  });

  it('keeps every tag clear of the present', () => {
    for (const n of COUNTS) for (const s of layoutTags(n)) {
      const hw = (UNWRAP.TAG_W * s.scale) / 2;
      const hh = (UNWRAP.TAG_H * s.scale) / 2;
      const outside =
        s.x + hw <= UNWRAP.BOX_L || s.x - hw >= UNWRAP.BOX_R ||
        s.y + hh <= UNWRAP.BOX_T || s.y - hh >= UNWRAP.BOX_B;
      expect(outside, `${n}`).toBe(true);
    }
  });

  it('adds a row only when the garland runs out', () => {
    expect(rowsFor(0)).toBe(0);
    expect(rowsFor(UNWRAP.MAX_PER_ROW)).toBe(1);
    expect(rowsFor(UNWRAP.MAX_PER_ROW + 1)).toBe(2);
    expect(rowsFor(MAX_PARTICIPANTS)).toBe(3);
  });
});

describe('pickGift', () => {
  const entries: Entry[] = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, name: `P${i + 1}` }));

  it('picks every participant equally often (fairness)', () => {
    const trials = 16000;
    const counts = new Map<number, number>();
    for (let t = 0; t < trials; t++) {
      const c = pickGift(entries);
      counts.set(c.id, (counts.get(c.id) ?? 0) + 1);
    }
    const expected = trials / entries.length;
    for (const e of entries) {
      expect(counts.get(e.id) ?? 0, e.name).toBeGreaterThan(expected * 0.9);
      expect(counts.get(e.id) ?? 0, e.name).toBeLessThan(expected * 1.1);
    }
  });

  it('does not care where a tag hangs on the garland (fairness)', () => {
    const trials = 16000;
    const byTag = new Array<number>(entries.length).fill(0);
    for (let t = 0; t < trials; t++) byTag[entries.indexOf(pickGift(entries))]++;
    const expected = trials / entries.length;
    for (const [i, got] of byTag.entries()) {
      expect(got, `tag ${i}`).toBeGreaterThan(expected * 0.9);
      expect(got, `tag ${i}`).toBeLessThan(expected * 1.1);
    }
  });
});

describe('layerCount and stageSizes', () => {
  it('wraps the present in more paper for a bigger crowd', () => {
    const want = (n: number) => (n <= 2 ? 1 : n <= 5 ? 2 : n <= 12 ? 3 : 4);
    for (const n of COUNTS) expect(layerCount(n), `${n}`).toBe(want(n));
    expect(layerCount(0)).toBe(0);
  });

  it('shrinks the field to a head-to-head and then to one', () => {
    expect(stageSizes(0)).toEqual([]);
    expect(stageSizes(1)).toEqual([1]);
    expect(stageSizes(2)).toEqual([2, 1]);
    expect(stageSizes(5)).toEqual([5, 2, 1]);
    expect(stageSizes(12)).toEqual([12, 5, 2, 1]);
    expect(stageSizes(13)).toEqual([13, 7, 4, 2, 1]);
    expect(stageSizes(30)).toEqual([30, 12, 5, 2, 1]);
    for (const n of COUNTS) {
      const sizes = stageSizes(n);
      expect(sizes[0]).toBe(n);
      expect(sizes[sizes.length - 1]).toBe(1);
      expect(sizes, `${n}`).toHaveLength(n === 1 ? 1 : layerCount(n) + 1);
      for (let k = 1; k < sizes.length; k++) expect(sizes[k], `${n}`).toBeLessThan(sizes[k - 1]);
    }
  });
});

describe('planLayers', () => {
  const cases = COUNTS.flatMap((n) => [1, 2, 3, 4, 5].map((seed) => ({ n, seed, chosen: (seed * 7) % n })));

  it('plans nothing for an empty garland', () => {
    expect(planLayers(0, 0, seeded(1))).toEqual([]);
  });

  it('starts with everyone and follows the stage sizes', () => {
    for (const { n, seed, chosen } of cases) {
      const stages = planLayers(n, chosen, seeded(seed));
      expect(stages[0]).toEqual(Array.from({ length: n }, (_, i) => i));
      expect(stages.map((s) => s.length), `${n}/${seed}`).toEqual(stageSizes(n));
    }
  });

  it('makes every stage a strict subset of the one before, in garland order', () => {
    for (const { n, seed, chosen } of cases) {
      const stages = planLayers(n, chosen, seeded(seed));
      for (let k = 1; k < stages.length; k++) {
        expect(stages[k].length, `${n}/${seed}/${k}`).toBeLessThan(stages[k - 1].length);
        for (const i of stages[k]) expect(stages[k - 1], `${n}/${seed}/${k}`).toContain(i);
      }
      // Sorted, so the order of a stage can never hint at who is in the box.
      for (const s of stages) expect(s).toEqual([...s].sort((a, b) => a - b));
    }
  });

  it('keeps the chosen tag on the garland to the end, alone (fairness)', () => {
    for (const { n, seed, chosen } of cases) {
      const stages = planLayers(n, chosen, seeded(seed));
      for (const s of stages) expect(s, `${n}/${seed}`).toContain(chosen);
      expect(stages[stages.length - 1]).toEqual([chosen]);
    }
  });

  it('ends on a head-to-head whenever there are three or more', () => {
    for (const { n, seed, chosen } of cases) {
      if (n < 3) continue;
      const stages = planLayers(n, chosen, seeded(seed));
      expect(stages[stages.length - 2], `${n}/${seed}`).toHaveLength(2);
    }
  });

  it('tears exactly layerCount layers, and every other tag drops exactly once', () => {
    for (const { n, seed, chosen } of cases) {
      const stages = planLayers(n, chosen, seeded(seed));
      expect(Math.max(1, stages.length - 1), `${n}/${seed}`).toBe(layerCount(n));
      const dropped = stages.flatMap((_, k) => shedAt(stages, k));
      expect([...dropped, chosen].sort((a, b) => a - b), `${n}/${seed}`).toEqual(stages[0]);
      if (n >= 2) for (let k = 0; k < stages.length - 1; k++) expect(shedAt(stages, k).length).toBeGreaterThan(0);
    }
    expect(shedAt(planLayers(1, 0, seeded(1)), 0)).toEqual([]);
  });

  it('gives every other tag the same chance of reaching the final two (fairness)', () => {
    for (const { n, chosen } of [{ n: 9, chosen: 4 }, { n: 30, chosen: 0 }, { n: 30, chosen: 29 }]) {
      const rand = seeded(1000 + n + chosen);
      const perTag = 1000;
      const trials = perTag * (n - 1);
      const rival = new Array<number>(n).fill(0);
      for (let t = 0; t < trials; t++) {
        const stages = planLayers(n, chosen, rand);
        rival[stages[stages.length - 2].find((i) => i !== chosen)!]++;
      }
      expect(rival[chosen]).toBe(0);
      for (let i = 0; i < n; i++) {
        if (i === chosen) continue;
        expect(rival[i], `${n}: tag ${i}`).toBeGreaterThan(perTag * 0.85);
        expect(rival[i], `${n}: tag ${i}`).toBeLessThan(perTag * 1.15);
      }
    }
  });
});

describe('timing', () => {
  it('gives every beat a positive length', () => {
    for (const [name, ms] of Object.entries(UNWRAP_T)) expect(ms, name).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm run test -- --run src/components/modes/PresentUnwrapMode/unwrapEngine.test.ts`
Expected: FAIL, cannot resolve `./unwrapEngine`.

- [ ] **Step 3: Implement `unwrapEngine.ts`**

`rowsFor` and `pickGift` are `rowsFor` and `pickTreated` from `TrickOrTreatMode/treatEngine.ts` under new names. `shedAt` returns the members of `stages[tear]` that are not in `stages[tear + 1]`, and `[]` when either stage is missing. `rand` defaults to `Math.random`.

`layoutTags` splits into rows the way `layoutKids` does (`perRow = Math.ceil(count / rows)`, a short last row spread across the full span, no stagger), then hangs each row on a parabola so the arch is highest in the middle:

```
span  = LINE_R - LINE_L          cx = (LINE_L + LINE_R) / 2
x     = LINE_L + (span / rowCount) * (inRow + 0.5)
a     = (x - cx) / (span / 2)                         // -1 at the left end, 1 at the right
y     = BOTTOM_ROW_Y - (rows - 1 - row) * ROW_GAP + ARC_DROP * a * a
scale = rows === 1 ? 1.25 : 1                         // row 0 is the top row
```

`stageSizes` and `planLayers` are the algorithms the signatures do not determine:

```
stageSizes(count):
  count <= 0 -> []        count === 1 -> [1]
  tears = layerCount(count)
  sizes = [count]
  for k = 1 .. tears - 2:  push round(count * (2 / count) ^ (k / (tears - 1)))
  if count >= 3: push 2
  push 1

planLayers(count, chosenIdx, rand):
  count <= 0 -> []
  stages = [[0, 1, .. count - 1]]
  for each later size s in stageSizes(count):
    pool = previous stage without chosenIdx
    Fisher-Yates shuffle pool with rand      // j = floor(rand() * (i + 1)), as in utils/array.ts
    push sort ascending ([chosenIdx, ...first s - 1 of pool])
```

The shuffle is written out here with `rand` rather than calling `shuffle`, because `shuffle` is not seedable and the tests need a seed.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run test -- --run src/components/modes/PresentUnwrapMode/unwrapEngine.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/modes/PresentUnwrapMode/unwrapEngine.ts src/components/modes/PresentUnwrapMode/unwrapEngine.test.ts
git commit -m "feat(present-unwrap): add engine with garland layout, pick and layer plan"
```

---

### Task 2: Sprites and audio

**Files:**
- Create: `src/components/modes/PresentUnwrapMode/unwrapSprites.ts`
- Create: `src/components/modes/PresentUnwrapMode/unwrapAudio.ts`

**Interfaces:**
- Consumes: `UNWRAP`, `TagSpot` from Task 1; `tone`, `noise`, `createBus`, `getAudioContext`, `resumeAudio` from `src/utils/synth.ts`; `isGlobalMuted` from `src/utils/globalAudioStore.ts`.
- Produces:

```ts
// unwrapSprites.ts — pure painting; the caller decides positions and state.
export interface Paper { base: string; accent: string; pattern: 'stripes' | 'dots' | 'stars' | 'plaid' }
/** Outermost first. Layer k of a round wears PAPERS[k % PAPERS.length]. */
export const PAPERS: readonly Paper[];
export function drawRoom(ctx: CanvasRenderingContext2D, now: number): void;
export interface PresentOptions {
  paper: Paper | null;   // null once the last layer is off: the plain gold box
  shake: number;         // 0..1 through the shake beat
  lidLift: number;       // 0..1 through the pop beat
  glow: number;          // 0..1 light spilling from under the lid
}
export function drawPresent(ctx: CanvasRenderingContext2D, o: PresentOptions): void;
/** Torn scraps of `paper` flying outward from the present; t is 0..1 through the tear beat. */
export function drawScraps(ctx: CanvasRenderingContext2D, paper: Paper, t: number): void;
/** The cord each row of tags hangs from. */
export function drawGarland(ctx: CanvasRenderingContext2D, spots: readonly TagSpot[], now: number): void;
export interface TagOptions {
  color: string; initials: string; name: string; avatar: HTMLImageElement | null;
  swing: number;   // radians, idle sway about the string
  glow: number;    // 0..1, brighter with every layer survived
  fall: number;    // 0 on the garland .. 1 gone off the bottom
}
export function drawTag(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, o: TagOptions): void;
export function drawConfetti(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void;
export function drawCountdown(ctx: CanvasRenderingContext2D, label: string, t: number): void;

// unwrapAudio.ts
export function resumeUnwrapAudio(): void;
export function setUnwrapMuted(m: boolean): void;
export function setUnwrapMusicMuted(m: boolean): void;
export function playCountBeep(final: boolean): void;
export function playRustle(): void;
export function playRip(): void;
/** `layer` is 0-based; each layer's chime is a step higher than the last. */
export function playChime(layer: number): void;
export function playPop(): void;
export function playFanfare(): void;
export function startTrack(): void;
export function stopTrack(): void;
```

- [ ] **Step 1: Implement `unwrapSprites.ts`**

Room: deep-green wallpaper, a window with falling snow top right, a brick fireplace on the right whose glow flickers with `now`, a decorated tree on the left edge with blinking lights, a plank floor and an oval red rug under the present. The present is a box `PRESENT_W` by `PRESENT_H` standing on `PRESENT_BASE`, centred on `PRESENT_X`, painted in `paper` with a ribbon cross and a bow that stays inside `BOX_T`; `shake` rocks it a few degrees about its base; with `paper: null` it is a plain gold box whose lid rises and tilts with `lidLift` while `glow` spills out. `PAPERS` has four entries: red stripes, green dots, blue stars, gold plaid. Scraps are about fourteen irregular quads in the paper's colours on fixed pseudo-random headings (indexed, not `Math.random()` per frame) that fly out, tumble, fall and fade with `t`.

A tag is a rounded luggage-label shape `TAG_W` by `TAG_H` in `color` with a punched hole and a string up to the cord. The upper part holds the avatar clipped to a circle on a **black** disc when present, `initials` otherwise; the lower part holds `name` in 9 px bold, truncated with an ellipsis to fit the width. `swing` rotates the tag about the top of its string. `glow` adds a gold radial halo behind it. `fall` moves it down by `fall * 420` px with a side-to-side flutter and fades it over the last third. No `shadowBlur` anywhere, as in `PieEatingMode/pieSprites.ts`.

`drawGarland` strokes one evergreen cord per row through the points 6 px above each tag in that row, extended to `LINE_L` and `LINE_R` along the same parabola `layoutTags` uses. `drawCountdown` matches `drawCountdown` in `PieEatingMode/pieSprites.ts`.

- [ ] **Step 2: Implement `unwrapAudio.ts`**

Follow `TrickOrTreatMode/treatAudio.ts` exactly for the mute flags, the `isGlobalMuted()` checks and the `setInterval` track with `stopTrack`. Every note fired from a `setTimeout` re-checks `muted` inside the callback, as `playChant` does.

| Sound | Recipe |
| --- | --- |
| `playCountBeep(final)` | `tone(final ? 880 : 587, final ? 0.3 : 0.14, 'square', 0.05)` |
| `playRustle` | `noise(0.12, 0.1, 3200, 1200)` |
| `playRip` | `noise(0.3, 0.32, 6500, 700)` then `noise(0.16, 0.2, 2400, 500)` 90 ms later |
| `playChime(layer)` | `f = [523, 659, 784, 1047][Math.min(layer, 3)]`; `tone(f, 0.5, 'sine', 0.07)` and `tone(f * 2, 0.35, 'sine', 0.03)` |
| `playPop` | `tone(220, 0.18, 'triangle', 0.09, 660)` and `noise(0.1, 0.25, 4000, 800)` |
| `playFanfare` | `[523, 659, 784, 1047, 1319]` as `'square'` at gain 0.055, 0.26 s each, 110 ms apart; return early when `!getAudioContext() || isGlobalMuted()` like `playCheer` |
| track | bus `createBus(0.05)`; a major-key music-box vamp `[392, 494, 587, 494, 440, 523, 659, 523]` as `'triangle'`, 0.3 s notes every 300 ms, with a `'sine'` note an octave down on every fourth step |

- [ ] **Step 3: Verify**

Run: `npm run build` then `npm run lint`
Expected: both exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/modes/PresentUnwrapMode/unwrapSprites.ts src/components/modes/PresentUnwrapMode/unwrapAudio.ts
git commit -m "feat(present-unwrap): add sprites and synth audio"
```

---

### Task 3: Settings store and panel

**Files:**
- Create: `src/components/modes/PresentUnwrapMode/presentUnwrapSettingsStore.ts`
- Create: `src/components/modes/PresentUnwrapMode/PresentUnwrapSettings.tsx`

**Interfaces:**
- Produces:

```ts
export type UnwrapSpeed = 'slow' | 'normal' | 'fast';
export interface PresentUnwrapSettings { speed: UnwrapSpeed; useAvatars: boolean; sound: boolean; music: boolean }
export function usePresentUnwrapSettings(): PresentUnwrapSettings;
export function updatePresentUnwrapSettings(next: Partial<PresentUnwrapSettings>): void;
/** Multiplier on every UNWRAP_T duration: slow 1.4, normal 1, fast 0.62. */
export function unwrapSpeedFactor(speed: UnwrapSpeed): number;
export function PresentUnwrapSettings(): JSX.Element; // from PresentUnwrapSettings.tsx
```

- [ ] **Step 1: Implement both files**

Copy the structure of `trickOrTreatSettingsStore.ts` and `TrickOrTreatSettings.tsx`. Defaults: `speed: 'normal'`, the three booleans `true`. Storage key `gamified_picker_present_unwrap_settings`. Fieldset legends: "Pacing", "Gift tags" ("Use participant photos on the tags"), "Sound" ("Unwrapping sound effects", "Music box"). Radio group name `present-unwrap-speed`.

- [ ] **Step 2: Verify**

Run: `npm run build` then `npm run lint`
Expected: both exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/modes/PresentUnwrapMode/presentUnwrapSettingsStore.ts src/components/modes/PresentUnwrapMode/PresentUnwrapSettings.tsx
git commit -m "feat(present-unwrap): add persisted settings and panel"
```

---

### Task 4: Game component, mode wrapper and registration

**Files:**
- Create: `src/components/modes/PresentUnwrapMode/PresentUnwrapGame.tsx`
- Create: `src/components/modes/PresentUnwrapMode/PresentUnwrapGame.css`
- Create: `src/components/modes/PresentUnwrapMode/PresentUnwrapMode.tsx`
- Modify: `src/components/modes/types.ts` (add `| 'present-unwrap'` to `GameMode`)
- Modify: `src/components/modes/themes.ts` (add `presentUnwrapTheme`)
- Modify: `src/components/modes/registry.ts` (theme import, settings import, lazy view import, registry entry)

**Interfaces:**
- Consumes: everything produced by Tasks 1–3; `WinnerDialog` from `src/components/shared/WinnerDialog/WinnerDialog`, `ModeViewProps` from `../types`, `WinnerTheme` from `../themes`, `generateColor` from `src/utils/colors.ts`, `getEntryImages` / `getPreferredEntryImage` from `src/utils/entryImages.ts`.
- Produces: `export function PresentUnwrapMode(props: ModeViewProps)`, `export function PresentUnwrapGame(props)`, and

```ts
export interface UnwrapWinnerDisplay {
  name: string; imageDataUrl?: string; allImages?: string[];
  isLastPlayer?: boolean; isChampion?: boolean;
}
```

- [ ] **Step 1: Add the theme, the union member and the registry entry**

```ts
// themes.ts
/** Present Unwrap — ribbon red and gold on an evergreen. */
export const presentUnwrapTheme: WinnerTheme = {
  accent: '#E63946',
  accentSoft: 'rgba(230, 57, 70, 0.45)',
  bgGradient: 'linear-gradient(145deg, #1f5a3a, #0b2a1b)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#FFD77A',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

// registry.ts
const PresentUnwrapMode = lazy(() => import('./PresentUnwrapMode/PresentUnwrapMode').then((m) => ({ default: m.PresentUnwrapMode })));

// The last tag left on the garland is the pick, so this orders like Racing: first unwrapped places first.
'present-unwrap':  { View: PresentUnwrapMode, Settings: PresentUnwrapSettings, theme: presentUnwrapTheme, label: '🎄 Present Unwrap' },
```

`MODE_LIST` sorts itself by label, so the dropdown needs no other change.

- [ ] **Step 2: Implement `PresentUnwrapGame.tsx` and its CSS**

Model it on `TrickOrTreatGame.tsx`: same `Props` shape (with `UnwrapWinnerDisplay`), the same `propsRef` / `speedRef` / `avatarsRef`, the same `computeInitials` and `imageFor` helpers, the same `setPhase(next, now, ms)` with `dur(ms) = ms * unwrapSpeedFactor(speedRef.current)`, the same lobby reseeding by roster signature, the same unmount effect calling `audio.stopTrack()`, and the same `WinnerDialog` block. The loop starts each frame with the sizing snippet from Global Constraints, as `PieEatingGame.tsx` does. CSS is `TrickOrTreatGame.css` with the class names `present-unwrap-game` / `present-unwrap-canvas-host`, border colour `#7a1f28` and background `#0b2a1b`.

Per-tag state, seeded by `seedTags(list)` from `layoutTags(list.length)`:

```ts
interface Tag {
  entry: Entry; color: string; initials: string; spot: TagSpot;
  swing: number;                    // random phase, cosmetic only
  avatar: HTMLImageElement | null;
  droppedAt: number | null;         // performance.now() when it left the garland
  dropDelay: number;                // ms stagger inside its batch, cosmetic only
}
```

`color` is `generateColor(index in allEntries)` exactly as `seedKids` computes it.

Phases: `'ready' | 'countdown' | 'shake' | 'tear' | 'settle' | 'pop' | 'reveal' | 'done'`, with refs `stagesRef: number[][]`, `tearRef` (0-based layer being torn), `chosenRef`, `declaredRef`.

- On `isRacing` going true with at least one entry: `resumeUnwrapAudio()`, `seedTags(entries)`, `chosen = pickGift(entries)`, `chosenRef = tags.findIndex(id match)`, `stagesRef = planLayers(count, chosenRef)`, `tearRef = 0`, `declaredRef = false`, first beep, `startTrack()`, enter `countdown`.
- `countdown` shows "3", "2", "1", "UNWRAP!" in equal quarters of `UNWRAP_T.countdown`, with `playCountBeep` on each change (`final` on the last).
- End of `countdown`, and end of every `settle`: `playRustle()`, enter `shake`.
- End of `shake`: `playRip()`, `playChime(tearRef)`; for each index in `shedAt(stagesRef, tearRef)` set `droppedAt = now` and `dropDelay = position in batch * 40`; enter `tear`.
- End of `tear`: `tearRef++`. If `tearRef < layerCount(count)` enter `settle`; otherwise `playPop()` and enter `pop`.
- End of `pop`: `playFanfare()`, enter `reveal`. During `reveal` the chosen tag eases (a local copy of `easeInOut` from `treatEngine.ts`, defined in the Game file) from its spot to `(PRESENT_X, BOX_T - 70)` and grows to scale 2.2, and `drawConfetti` runs from the box.
- End of `reveal`: if `!declaredRef` set it and call `onWinner(tags[chosenRef].entry)`; enter `done`.

Draw order each frame: room, garland, tags still hanging, present (`paper` is `PAPERS[tearRef % PAPERS.length]` while `tearRef < layerCount(count)`, else `null`), scraps of the layer being torn during `tear`, dropping tags (`fall = (now - droppedAt - dropDelay) / dur(900)`, clamped to 0..1, skipped at 1), confetti, the revealed tag, countdown label, caption. A hanging tag's `glow` is `tearRef / layerCount(count)`.

Captions along the bottom: `ready` → "UNWRAP THE PRESENT" (or "NO TAGS ON THE GARLAND"); `countdown` → "WHO IS IT FOR…?"; `shake` / `tear` / `settle` → "IT'S ONE OF THESE TWO…" when two tags hang, otherwise "NOT YOU… NOT YOU…"; `pop` → "IT'S FOR…"; `reveal` / `done` → "MERRY CHRISTMAS!".

`WinnerDialog` copy: `headline` is `'🏆 FIRST GIFT OF THE MORNING 🏆'` when `isChampion`, otherwise `'🎁 THIS ONE IS FOR YOU'`; `finalsHeadline` is `'🎄 LAST TAG ON THE GARLAND'` when `isLastPlayer`, otherwise `'🏆 FIRST GIFT OF THE MORNING 🏆'`; `nextLabel` is `'🎁 Next Present'`; `goldTreatment={cw?.isChampion ?? false}`; `autoMinimize={false}`.

- [ ] **Step 3: Implement `PresentUnwrapMode.tsx`**

Copy `TrickOrTreatMode.tsx`, including its four prop-sync effects and `isChampion: winOrder.size === 0`. Wrapper class `present-unwrap-mode`. Start button text: `🎁 Unwrap the Present ({entries.length})`.

- [ ] **Step 4: Verify**

Run: `npm run build`, `npm run lint`, `npm run test -- --run`
Expected: all exit 0; `registry.test.ts` still passes with the new entry.

- [ ] **Step 5: Manual check in the browser**

Run: `npm run dev -- --port 5174`, select "🎄 Present Unwrap".
Expected, each confirmed by eye:
- 1, 2, 3, 5, 6, 12, 13 and 30 participants tear 1, 1, 2, 2, 3, 3, 4 and 4 layers.
- With 1 participant no tag drops and that tag is revealed.
- With 3 or more, exactly two tags hang before the last tear.
- Exactly one tag is left when the lid pops; the winner card names that tag and appears only after it has flown to the centre.
- At 10, 11, 20, 21 and 30 participants no tag overlaps another or the present.
- Reset mid-round stops the music, no chime or fanfare note sounds afterward, and no winner card appears.
- Switching to another mode mid-round does the same.
- Changing pacing or the photo setting mid-round does not re-hang or re-plan the tags; pacing applies from the next beat.
- The global mute silences everything, including a fanfare already under way.
- The canvas is sharp on a Retina display.

- [ ] **Step 6: Commit**

```bash
git add src/components/modes/PresentUnwrapMode src/components/modes/types.ts src/components/modes/themes.ts src/components/modes/registry.ts
git commit -m "feat(present-unwrap): add playable Present Unwrap mode"
```

---

### Task 5: Documentation

**Files:**
- Modify: `README.md` (intro sentence, mode list, and the list of modes with a Settings button)
- Modify: `CLAUDE.md` (mode list in "What this is")

- [ ] **Step 1: Add the mode to the lists**

README entry, after Corn Maze, in the same style as its neighbours: what you see, that the last tag on the garland is the pick and places first, that the pick is drawn uniformly before the countdown and the surviving tags of each layer are then planned around it, the layer table and the final head-to-head, and the settings. Add "Present Unwrap" after "Corn Maze" in the Settings-button sentence. In the intro sentence add "or a present unwrapped layer by layer on Christmas morning", and set the mode count to the number of keys in `MODE_REGISTRY` after Task 4 (twenty-one; the sentence currently says "seventeen").

CLAUDE.md: add "Present Unwrap" after "Corn Maze" in the parenthesised mode list.

- [ ] **Step 2: Commit**

```bash
git add README.md CLAUDE.md
git commit -m "docs: describe Present Unwrap mode"
```
