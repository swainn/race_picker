# Penguin Curling Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `penguin-curling` game mode: every participant is a penguin sliding down a sheet of ice on its belly toward a target, some get bumped to a new spot, and when everything has stopped the penguin closest to the button is the round's pick.

**Architecture:** A self-contained folder under `src/components/modes/PenguinCurlingMode/`, laid out like `PieEatingMode`. The pick is drawn uniformly before the first throw; a pure planner then works backwards from the result, giving every penguin a final resting spot and a scripted slide (and at most one bump) in normalized time. The canvas component only plays that script back. There is no physics simulation.

**Tech Stack:** React 19 + TypeScript (strict), Vite, Canvas 2D, Vitest. No new dependencies (no `matter-js`).

**Spec:** None. The Design section below is the design. It is a proposal and has not been approved yet, so read it first and correct anything before Task 1.

## Design

- **What you see:** a top-down sheet of ice between snowbanks. The penguins queue at the near (left) end; at the far end is the house, three concentric rings around a centre button. Each penguin is a belly-sliding body in the participant's player colour with their photo or initials on its back and a name label. They are thrown in quick succession, in up to five waves, slow down and stop. A few arrivals bonk an earlier penguin and knock it to a new spot. When the ice is still, a measuring ring pulses out from the button and stops on the closest penguin.
- **Who wins:** the penguin closest to the button. It is the round's pick and **places first**, so standings order like Racing and Pie Eating (no `survivalOrder`).
- **Fairness:** `pickClosest` draws uniformly before the first throw. The throwing order is drawn next, without looking at the pick. Resting spots, slides and bumps are written after both and never feed back into the draw.
- **Guaranteed ending:** `planEnd` places the chosen penguin strictly closest to the button by `WIN_MARGIN` and everyone else at distinct spots farther out, then writes the motion that gets them there. Nothing is simulated, so nothing can end differently.
- **Suspense:** the chosen penguin is never the closest at two-thirds of the end. Which of three stories plays depends only on where the pick fell in the throwing order:
  - `last-wave`: it throws in the last wave, after the turn, and slides in to take the button.
  - `bumped-in`: it stops short in the rings, and the last thrower (the hammer) bumps it onto the button.
  - `takeout`: an early penguin sits on the button, and the hammer knocks it out and rolls through, leaving the chosen penguin closest.
- **Two penguins:** with only two, none of the bump stories is possible, so the chosen penguin always throws second. This is the one count where the throwing order follows the pick.
- **Pacing:** all motion is in normalized time, so the pacing setting can change mid-round without changing the result.
- **Settings:** pacing (slow / normal / fast), use participant photos, sound effects, music.
- **Winter theme:** this mode is always winter-themed. A separate plan adds an app-wide "Christmas mode" toggle; this mode does not read it.
- **Not included:** player aiming, sweeping controls, multiple ends, replay.

## Global Constraints

- The pick is `shuffle(entries)[0]` from `src/utils/array.ts`, taken before the animation starts. Nothing drawn or scripted may change it.
- The sheet must hold `MAX_PARTICIPANTS` (30, from `src/constants.ts`) and must work for 1.
- No new runtime dependencies. In particular no `matter-js`: bumps are scripted, not simulated.
- Animation runs in one `requestAnimationFrame` loop mounted once; per-frame state lives in `useRef`, and the loop reads props through a `propsRef`.
- Read images only through `getEntryImages` / `getPreferredEntryImage` from `src/utils/entryImages.ts`.
- Settings persist through a module singleton + `useSyncExternalStore`, with `localStorage` wrapped in try/catch. Storage key: `gamified_picker_penguin_curling_settings`.
- `onWinner` is called at the **end** of the cheer beat, because the winner card covers the canvas.
- The canvas backing store matches its displayed size in device pixels. At the top of every frame:

```ts
const dpr = window.devicePixelRatio || 1;
const w = Math.max(RINK.CANVAS_W, Math.round(canvas.clientWidth * dpr));
const h = Math.round(w * (RINK.CANVAS_H / RINK.CANVAS_W));
if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
const scale = canvas.width / RINK.CANVAS_W;
ctx.setTransform(scale, 0, 0, scale, 0, 0);
```

  Multiply any `shadowBlur` by `scale`; it ignores the transform.
- Verification for every task: `npm run build`, `npm run lint`, `npm run test -- --run`. Dev server for manual checks: `npm run dev -- --port 5174`.
- Work on a branch `feat/penguin-curling-mode` cut from an up-to-date `main`.

## Review Focus

1. **One or two penguins.** One slides to the button with no bump and no turn rule. Two have no third penguin to bump, so the chosen one must throw last. Tests in Task 1 (`solo`, "throws last when there are only two").
2. **Thirty penguins.** Thirty resting spots must be distinct, on the sheet, and all farther out than the pick; the queue must hold thirty without overlap. Tests in Task 1 across every count and six seeds.
3. **A bump that is not a contact.** The bumper must be mid-slide and exactly one body-width from the bumped penguin's spot at the bump time, and the bumped penguin must already be at rest there. Test in Task 1 ("makes every bump a real contact").
4. **Reset or mode switch mid-round.** The mode remounts; audio must stop and no `onWinner` may fire afterward. Manual check in Task 4.
5. **Settings changed mid-round.** A pacing change must not move any penguin or change who is closest, because the script is in normalized time. Manual check in Task 4.

## File Structure

```
src/components/modes/PenguinCurlingMode/
  curlingEngine.ts                  pure: constants, queue layout, the pick, the scripted end
  curlingEngine.test.ts
  curlingSprites.ts                 pure painting: rink, house, penguin, bonk, measuring ring
  curlingAudio.ts                   synth sound on utils/synth
  penguinCurlingSettingsStore.ts    persisted settings
  PenguinCurlingSettings.tsx        settings panel
  PenguinCurlingGame.tsx            canvas + loop + WinnerDialog
  PenguinCurlingGame.css
  PenguinCurlingMode.tsx            ModeViewProps wrapper + start/reset buttons

src/components/modes/types.ts      MODIFY: add 'penguin-curling' to GameMode
src/components/modes/themes.ts     MODIFY: add penguinCurlingTheme
src/components/modes/registry.ts   MODIFY: lazy import + registry entry
README.md, CLAUDE.md               MODIFY: mode lists
```

---

### Task 1: Engine — queue, pick and the scripted end

**Files:**
- Create: `src/components/modes/PenguinCurlingMode/curlingEngine.ts`
- Test: `src/components/modes/PenguinCurlingMode/curlingEngine.test.ts`

**Interfaces:**
- Consumes: `shuffle` from `src/utils/array.ts`, `Entry` from `src/types`, `MAX_PARTICIPANTS` from `src/constants`.
- Produces:

```ts
export const RINK = {
  CANVAS_W: 720, CANVAS_H: 560,
  L: 24, T: 70, R: 696, B: 530,     // inside of the snowbanks
  BUTTON_X: 500, BUTTON_Y: 300,
  HOUSE_R: 130,
  HOG_X: 240,                        // queue stays left of this line, resting spots right of it
  QUEUE_X: 58, QUEUE_COL_GAP: 32, QUEUE_ROWS: 10,
  PENGUIN_R: 14,
  EDGE: 26,                          // closest a planned resting centre comes to a snowbank
} as const;

/** Beats of a round in ms, before the speed multiplier. */
export const CURL_T = { end: 7000, measure: 1300, cheer: 900, done: 500 } as const;

export const TURN_AT = 2 / 3;                 // normalized time at which the pick must not lead
export const WIN_MARGIN = 12;                 // px the pick is closer than anyone else at the finish
export const MIN_SEP = 30;                    // px between any two resting centres
export const CONTACT = 2 * RINK.PENGUIN_R;    // centre distance at the moment of a bump

/** Normalized-time script constants. */
export const CURL_PLAN = {
  FIRST_WAVE_AT: 0.04, LAST_WAVE_AT: 0.7,     // last wave starts after TURN_AT
  STAGGER: 0.012,                             // between throws inside a wave
  SLIDE: 0.16, BUMP: 0.07,                    // durations
  MAX_WAVES: 5, HOUSE_CAP: 12,
} as const;

export interface Vec { x: number; y: number }
export interface Bump { by: number; at: number; until: number }   // bumper index, normalized window
export interface PenguinPlan {
  start: Vec;          // queue spot
  launchAt: number;
  arriveAt: number;    // launchAt + slide duration
  rest: Vec;           // provisional rest; equals `final` when `bump` is null
  bump: Bump | null;
  final: Vec;
}
export type Drama = 'solo' | 'last-wave' | 'bumped-in' | 'takeout';
export interface EndPlan {
  penguins: PenguinPlan[];   // indexed like `entries`
  order: number[];           // order[k] is the index of the k-th thrower
  drama: Drama;
}

export function pickClosest(entries: Entry[]): Entry;
export function layoutQueue(count: number): Vec[];
export function planEnd(count: number, chosenIdx: number, rand?: () => number): EndPlan;
export function positionAt(plan: PenguinPlan, t: number): Vec;
export function isMoving(plan: PenguinPlan, t: number): boolean;
export function distanceToButton(p: Vec): number;
/** Index of the penguin closest to the button at `t`; lowest index on ties, -1 if nobody. */
export function leaderAt(plans: PenguinPlan[], t: number): number;
```

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm run test -- --run src/components/modes/PenguinCurlingMode/curlingEngine.test.ts`
Expected: FAIL, cannot resolve `./curlingEngine`.

- [ ] **Step 3: Implement `curlingEngine.ts`**

Open the file with a fairness comment in the style of the one at the top of `PieEatingMode/pieEngine.ts`.

`layoutQueue`: columns of `QUEUE_ROWS`, filled top to bottom. Entry `i` is in column `floor(i / QUEUE_ROWS)` at `x = QUEUE_X + column * QUEUE_COL_GAP`; a column holding `m` penguins spreads them evenly over `[T + EDGE, B - EDGE]` at `(row + 0.5) * span / m`. Empty for `count <= 0`.

`positionAt`, with `easeOut(u) = 1 - (1 - u)^2` and plain linear interpolation between two points:

```
t >= 1                         -> final   (returned exactly, like progressAt in pieEngine)
t <= launchAt                  -> start
t <  arriveAt                  -> lerp(start, rest, easeOut((t - launchAt) / (arriveAt - launchAt)))
no bump, or t <= bump.at       -> rest
t >= bump.until                -> final
otherwise                      -> lerp(rest, final, easeOut((t - bump.at) / (bump.until - bump.at)))
```

`isMoving` is true strictly inside `(launchAt, arriveAt)` or strictly inside `(bump.at, bump.until)`.

`planEnd` is the one algorithm the signatures do not determine. `polar(r, a)` is the point `r` from the button at angle `a`; `dir(a, b)` is the unit vector from `a` to `b`; `rot(v, deg)` rotates `v`. Draw from `rand` in exactly this order, so a seed reproduces a plan.

```
count <= 0: { penguins: [], order: [], drama: 'solo' }
count == 1: final = polar(rand()*10, rand()*2pi); launchAt 0.1, arriveAt 0.8; drama 'solo'

1. Throwing order. Fisher-Yates over [0..count-1] using rand. chosenIdx is not read here.
   count == 2 only: overwrite with [other, chosen].

2. Throw times. waves = min(count, MAX_WAVES); waveOf(rank) = floor(rank * waves / count).
   launchAt = FIRST_WAVE_AT + (LAST_WAVE_AT - FIRST_WAVE_AT) * wave / (waves - 1)
              + (place within the wave) * STAGGER
   arriveAt = launchAt + SLIDE.   start = layoutQueue(count)[i].

3. Drama, and the cast's spots. d0 is the pick's final distance from the button.
   chosen is in the last wave -> 'last-wave':
     d0 = rand()*16;  chosen.final = polar(d0, rand()*2pi)
   otherwise rand() < 0.5 ? 'bumped-in' : 'takeout', with
     hammer = order[count-1]
     lead   = the earliest thrower that is neither the chosen penguin nor the hammer
   'bumped-in':
     d0 = rand()*16;  q = polar(d0, rand()*2pi);  u = dir(hammer.start, q)
     chosen.final = q
     chosen.rest  = q - u * (70 + rand()*40)          // stops short, on the hammer's line
     hammer.final = chosen.rest - u * 10
     chosen is bumped by hammer
     lead.final   = polar(d0 + 30 + rand()*6, (rand()*100 - 50) degrees)   // behind the button
   'takeout':
     d0 = 38 + rand()*10
     lead.rest    = polar(rand()*4, rand()*2pi)       // on the button
     u = dir(hammer.start, lead.rest);  side = rand() < 0.5 ? 1 : -1
     chosen.final = button + rot(u, side * (80 + rand()*20)) * d0     // beside the hammer's line
     hammer.final = lead.rest + u * (d0 + 50 + rand()*40)             // rolls through
     lead.final   = lead.rest + rot(u, -side * (35 + rand()*25)) * (d0 + 50 + rand()*40)
     lead is bumped by hammer

4. Everyone else, in throwing order. A spot is clear when it is at least d0 + WIN_MARGIN from
   the button and at least MIN_SEP from every spot taken so far (the cast's final AND
   provisional spots count as taken).
   The first HOUSE_CAP of them: up to 80 tries of
     polar(minD + rand()*(HOUSE_R - PENGUIN_R - minD), rand()*2pi),   minD = d0 + WIN_MARGIN
   The rest: up to 80 tries of a uniform point in [HOG_X, R-EDGE] x [T+EDGE, B-EDGE],
     rejected when closer to the button than HOUSE_R + PENGUIN_R.
   If all 80 fail: scan that same rectangle on a 10 px grid, rows top to bottom, and take the
   first clear point.

5. Bump times. For a penguin v bumped by b:
     s  = (|v.rest - b.start| - CONTACT) / |b.final - b.start|
     at = b.launchAt + (1 - sqrt(1 - s)) * SLIDE;   until = at + BUMP
   This is the instant b's eased slide puts it exactly CONTACT short of v.rest.

6. Extra bumps, for colour. Walk the throwers in order. Skip the cast, anyone already in a
   bump, and wave 0; for the rest, with probability 0.35, try to make this thrower b a bumper:
     spot = b.final + dir(b.start, b.final) * (CONTACT - 18);  at = step 5 for that spot
   and take the first earlier thrower v (not cast, not in a bump) with
     v.arriveAt + 0.01 <= at
     MIN_SEP <= |v.final - spot| <= 150
     v.final is ahead of b: (v.final - b.final) . dir(b.start, b.final) > 0
     spot is at least MIN_SEP from every other penguin's rest and final
   Then v.rest = spot and v is bumped by b. Each penguin is in at most one bump.
```

Why this always works: every provisional and final spot is right of `HOG_X`, so it is closer to the button than any queue spot, which is what makes `last-wave` hold. In `bumped-in` the lead rests at most `d0 + 36` out while the pick waits at least `70 - d0` out. In `takeout` the lead is within 4 px of the button until the hammer arrives after `TURN_AT`. The last throw is at `0.76`, so the latest bump ends before `0.99`.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm run test -- --run src/components/modes/PenguinCurlingMode/curlingEngine.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/modes/PenguinCurlingMode/curlingEngine.ts src/components/modes/PenguinCurlingMode/curlingEngine.test.ts
git commit -m "feat(penguin-curling): add engine with queue, pick and scripted end"
```

---

### Task 2: Sprites and audio

**Files:**
- Create: `src/components/modes/PenguinCurlingMode/curlingSprites.ts`
- Create: `src/components/modes/PenguinCurlingMode/curlingAudio.ts`

**Interfaces:**
- Consumes: `RINK`, `Vec` from Task 1; `tone`, `noise`, `createBus`, `getAudioContext`, `resumeAudio` from `src/utils/synth.ts`; `isGlobalMuted` from `src/utils/globalAudioStore.ts`.
- Produces:

```ts
// curlingSprites.ts — pure painting; the caller decides positions and state.
export function drawRink(ctx: CanvasRenderingContext2D, now: number): void;
export interface PenguinOptions {
  color: string; initials: string; avatar: HTMLImageElement | null;
  heading: number;       // radians; the beak points this way
  sliding: boolean;      // flippers back, speed streaks
  spin: number;          // radians added to heading while knocked
  cheering: boolean;     // the pick, flippers up
  now: number;
}
export function drawPenguin(ctx: CanvasRenderingContext2D, x: number, y: number, o: PenguinOptions): void;
export function drawNameLabel(ctx: CanvasRenderingContext2D, x: number, y: number, name: string, highlight: boolean): void;
export function drawBonk(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void;        // t in 0..1
export function drawMeasure(ctx: CanvasRenderingContext2D, radius: number, locked: boolean): void;

// curlingAudio.ts
export function resumeCurlingAudio(): void;
export function setCurlingMuted(m: boolean): void;
export function setCurlingMusicMuted(m: boolean): void;
export function playSlide(): void;     // ice hiss as a penguin is thrown
export function playSweep(): void;     // one stroke of the brushes
export function playBonk(): void;
export function playMeasure(): void;   // rising ping as the ring goes out
export function playCheer(): void;
export function startTrack(): void;
export function stopTrack(): void;
```

- [ ] **Step 1: Implement `curlingSprites.ts`**

Rink: snowbanks fill the canvas outside `L..R` by `T..B`; the sheet is pale blue-white ice with faint pebble speckle and a few drifting snowflakes driven by `now`; a "PENGUIN CURLING" title sits in the top 60 px. The house is three rings at `HOUSE_R`, `HOUSE_R * 0.62` and `HOUSE_R * 0.28` (blue, white, red) around a white button of radius 6 at (`BUTTON_X`, `BUTTON_Y`), with a centre line and a hog line at `HOG_X`. The penguin is drawn top-down inside a circle of radius `PENGUIN_R`, rotated to `heading + spin`: a black oval body, a back panel in `color`, an orange beak and two feet, two flippers. On the back panel the avatar is clipped to a circle of radius 8 on a **black** disc when present, `initials` otherwise; the avatar is drawn unrotated so faces stay upright. The name label is 9 px bold with a dark stroke, centred 12 px below the body, truncated to 9 characters with an ellipsis, gold when `highlight`. The bonk is a white star burst that grows and fades over `t`. The measuring ring is a dashed circle of `radius` around the button, solid gold when `locked`.

- [ ] **Step 2: Implement `curlingAudio.ts`**

Follow `PieEatingMode/pieAudio.ts` exactly for the mute flags, the `isGlobalMuted()` checks, the `setTimeout` guards and the `setInterval` track with `stopTrack`. `playSlide` is `noise(0.5, 0.06, 5200, 900)`; `playSweep` is `noise(0.09, 0.05, 3000 + Math.random() * 1200, 1400)`; `playBonk` is a `tone(170, 0.16, 'sine', 0.12, 70)` with a short `noise(0.05, 0.08, 900, 200)` on top; `playMeasure` is `tone(660, 0.9, 'sine', 0.05, 1320)`. The track is a light music-box waltz in C major at about 280 ms per step.

- [ ] **Step 3: Verify**

Run: `npm run build` then `npm run lint`
Expected: both exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/modes/PenguinCurlingMode/curlingSprites.ts src/components/modes/PenguinCurlingMode/curlingAudio.ts
git commit -m "feat(penguin-curling): add sprites and synth audio"
```

---

### Task 3: Settings store and panel

**Files:**
- Create: `src/components/modes/PenguinCurlingMode/penguinCurlingSettingsStore.ts`
- Create: `src/components/modes/PenguinCurlingMode/PenguinCurlingSettings.tsx`

**Interfaces:**
- Produces:

```ts
export type CurlingSpeed = 'slow' | 'normal' | 'fast';
export interface PenguinCurlingSettings { speed: CurlingSpeed; useAvatars: boolean; sound: boolean; music: boolean }
export function usePenguinCurlingSettings(): PenguinCurlingSettings;
export function updatePenguinCurlingSettings(next: Partial<PenguinCurlingSettings>): void;
/** Multiplier on every CURL_T duration: slow 1.4, normal 1, fast 0.62. */
export function curlingSpeedFactor(speed: CurlingSpeed): number;
export function PenguinCurlingSettings(): JSX.Element; // from PenguinCurlingSettings.tsx
```

- [ ] **Step 1: Implement both files**

Copy the structure of `pieEatingSettingsStore.ts` and `PieEatingSettings.tsx`, including the `loadSettings` validation of `speed`. Defaults: `speed: 'normal'`, the three booleans `true`. Storage key `gamified_picker_penguin_curling_settings`. Fieldset legends: "Pacing", "Penguins" ("Use participant photos on the penguins"), "Sound" ("Rink sound effects", "Rink music"). Radio group name `penguin-curling-speed`.

- [ ] **Step 2: Verify**

Run: `npm run build` then `npm run lint`
Expected: both exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/modes/PenguinCurlingMode/penguinCurlingSettingsStore.ts src/components/modes/PenguinCurlingMode/PenguinCurlingSettings.tsx
git commit -m "feat(penguin-curling): add persisted settings and panel"
```

---

### Task 4: Game component, mode wrapper and registration

**Files:**
- Create: `src/components/modes/PenguinCurlingMode/PenguinCurlingGame.tsx`
- Create: `src/components/modes/PenguinCurlingMode/PenguinCurlingGame.css`
- Create: `src/components/modes/PenguinCurlingMode/PenguinCurlingMode.tsx`
- Modify: `src/components/modes/types.ts` (add `| 'penguin-curling'` to `GameMode`)
- Modify: `src/components/modes/themes.ts` (add `penguinCurlingTheme`)
- Modify: `src/components/modes/registry.ts` (theme import, settings import, lazy import, registry entry)

**Interfaces:**
- Consumes: everything produced by Tasks 1–3; `WinnerDialog` from `src/components/shared/WinnerDialog/WinnerDialog`; `ModeViewProps` from `../types`; `WinnerTheme` from `../themes`; `generateColor` from `src/utils/colors.ts`.
- Produces: `export function PenguinCurlingMode(props: ModeViewProps)`, `export function PenguinCurlingGame(props)`, and

```ts
export interface CurlingWinnerDisplay {
  name: string; imageDataUrl?: string; allImages?: string[];
  isLastPlayer?: boolean; isChampion?: boolean;
}
```

- [ ] **Step 1: Add the theme, the union member and the registry entry**

```ts
// themes.ts
/** Penguin Curling — pebbled-ice blue on a polar-night navy. */
export const penguinCurlingTheme: WinnerTheme = {
  accent: '#7FD4F5',
  accentSoft: 'rgba(127, 212, 245, 0.45)',
  bgGradient: 'linear-gradient(145deg, #12426b, #071a2e)',
  finalsAccent: FINALS_GOLD,
  finalsAccentSoft: FINALS_GOLD_SOFT,
  finalsBgGradient: FINALS_GOLD_GRADIENT,
  headlineColor: '#DFF6FF',
  fontFamily: '"Arial Black", system-ui, sans-serif',
  letterSpacing: '1px',
  buttonStyle: 'solid',
};

// registry.ts
const PenguinCurlingMode = lazy(() => import('./PenguinCurlingMode/PenguinCurlingMode').then((m) => ({ default: m.PenguinCurlingMode })));

// Closest to the button is the pick, so this orders like Racing: the first picked places first.
'penguin-curling': { View: PenguinCurlingMode, Settings: PenguinCurlingSettings, theme: penguinCurlingTheme, label: '🥌 Penguin Curling' },
```

`MODE_LIST` sorts itself by label, so the dropdown needs no other change.

- [ ] **Step 2: Implement `PenguinCurlingGame.tsx` and its CSS**

Model it on `PieEatingGame.tsx`: the same `Props` shape (with `CurlingWinnerDisplay`), the same `propsRef` / `speedRef` / `avatarsRef`, its file-local `computeInitials` and `imageFor` helpers copied over, the same lobby reseeding by roster signature, the same `MAX_FRAME_MS = 250` frame cap, the same branch that drops a round when `isRacing` goes false without a remount, and the same `WinnerDialog` block. CSS is `PieEatingGame.css` with the class names `penguin-curling-game` / `penguin-curling-canvas-host`, border colour `#1c5a8a` and background `#071a2e`.

Phases: `'ready' | 'end' | 'measure' | 'cheer' | 'done'`.

- In `ready` (and once the session is over) every penguin sits at its `layoutQueue` spot in roster order, facing the house.
- On `isRacing` going true: `chosen = pickClosest(entries)`, `plan = planEnd(count, chosenIdx)`, start the track, set the stored normalized time to 0, enter `end`.
- `end` advances a stored normalized `t` by `dt / (CURL_T.end * curlingSpeedFactor(speed))` each frame, reading the speed fresh, exactly as `contestTRef` does in `PieEatingGame.tsx`. Each penguin draws at `positionAt(plan.penguins[i], t)`. Heading is the direction of `start → rest` once thrown and of `rest → final` once bumped; `spin` is `(1 - u) * 4π` over the bump window. Sound: `playSlide` when `t` crosses a `launchAt`, `playBonk` plus a 300 ms `drawBonk` at the contact point when `t` crosses a `bump.at`, and `playSweep` on a 160 ms throttle while any `isMoving` is true.
- At `t >= 1`: `playMeasure`, enter `measure`. The ring radius grows with an ease-out from 0 to `distanceToButton(chosen.final)` over the first 70% of the beat, then draws `locked` with the chosen label highlighted.
- At the end of `measure`: `playCheer`, enter `cheer` with the chosen penguin `cheering`.
- At the end of `cheer`: call `onWinner(chosen)` once (guarded by a `declaredRef`), enter `done`.

Draw order each frame: rink, resting penguins, moving penguins, bonks, measuring ring, then every name label in a second pass so no body covers a name.

Captions along the bottom: `ready` → "SEND THEM SLIDING" (or "THE ICE IS EMPTY", or "EVERYONE HAS HAD A SLIDE!" when the session is over), `end` → "WHO ENDS UP ON THE BUTTON…?", `measure` → "MEASURING…", `cheer`/`done` → "CLOSEST TO THE BUTTON!".

`WinnerDialog` copy: `headline` is `'🏆 ON THE BUTTON 🏆'` when `isChampion`, otherwise `'🥌 CLOSEST TO THE BUTTON!'`; `finalsHeadline` is `'🐧 LAST PENGUIN ON THE ICE'` when `isLastPlayer`, otherwise `'🏆 ON THE BUTTON 🏆'`; `nextLabel` is `'🥌 Next End'`; `goldTreatment={cw?.isChampion ?? false}`; `autoMinimize={false}`.

- [ ] **Step 3: Implement `PenguinCurlingMode.tsx`**

Copy `PieEatingMode.tsx`, including its four prop-sync effects and `isChampion: winOrder.size === 0`. Wrapper class `penguin-curling-mode`. Start button text: `🥌 Start the End ({entries.length})`.

- [ ] **Step 4: Verify**

Run: `npm run build`, `npm run lint`, `npm run test -- --run`
Expected: all exit 0; `registry.test.ts` still passes with the new entry.

- [ ] **Step 5: Manual check in the browser**

Run: `npm run dev -- --port 5174`, select "🥌 Penguin Curling".
Expected, each confirmed by eye:
- 1, 2, 3, 10, 11 and 30 participants all queue cleanly and the end finishes inside the round's time.
- The measuring ring stops on the penguin the winner card then names, and no other penguin is inside the ring.
- Over several rounds all three stories appear, and the pick is never the closest two-thirds of the way through.
- Every bonk happens where two penguins actually touch.
- Reset mid-round stops the music and no winner card appears afterward.
- Changing pacing mid-round changes speed without any penguin jumping.
- The canvas is sharp on a Retina display.

- [ ] **Step 6: Commit**

```bash
git add src/components/modes/PenguinCurlingMode src/components/modes/types.ts src/components/modes/themes.ts src/components/modes/registry.ts
git commit -m "feat(penguin-curling): add playable Penguin Curling mode"
```

---

### Task 5: Documentation

**Files:**
- Modify: `README.md` (mode list under "Game Modes", and the list of modes with a Settings button)
- Modify: `CLAUDE.md` (mode list in "What this is")

- [ ] **Step 1: Add the mode to both lists**

README entry, after Corn Maze, in the same style as its neighbours: what you see, that the penguin closest to the button places first, that the pick is drawn uniformly before the first throw and the whole end is scripted backwards from it rather than simulated, the three stories that keep the pick off the lead until late, and the settings and sounds. Add "Penguin Curling" to the sentence listing modes with a 🎛 Settings button. In `CLAUDE.md`, add "Penguin Curling" to the parenthesised mode list in "What this is".

- [ ] **Step 2: Commit**

```bash
git add README.md CLAUDE.md
git commit -m "docs: describe Penguin Curling mode"
```
