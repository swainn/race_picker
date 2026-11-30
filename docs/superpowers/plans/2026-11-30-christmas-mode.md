# Christmas Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add one persisted "Christmas mode" switch that dresses the whole app (snow, string lights, festive winner card) and adds in-game Christmas touches to eight existing pickers.

**Architecture:** A module-singleton store (`festiveStore`) holds the switch, exactly like `globalAudioStore`. Stage 1 is mode-agnostic: `App` sets `data-festive` on its root, mounts a CSS-only `FestiveLayer`, and `WinnerDialog` re-colours whatever theme it is handed. Stage 2 adds a small pure canvas helper module (`festiveDraw`) that individual modes call from their existing draw code when the switch is on. No mode's engine, pick or timing changes.

**Tech Stack:** React 19 + TypeScript (strict), Vite, Canvas 2D, plain CSS, Vitest. No new dependencies.

**Spec:** None. The Design section below is the design. The owner chose the staged approach ("C": app-wide layer first, then in-game touches mode by mode); everything else in Design is a proposal, so read it and correct anything before Task 1.

## Design

- **The switch:** a `🎄 Christmas: On / Off` item in the header ☰ menu, directly under the Sound item. Persisted in `localStorage`. **Off by default, and never switched on automatically by the date.**
- **Stage 1 — every mode, no per-mode code (Tasks 1–4):**
  - Snow drifts down over the whole window. It is light (36 flakes, low opacity) and ignores the pointer, so it never blocks a click or hides a result.
  - A string of twinkling lights hangs along the bottom edge of the header; the header turns evergreen and the title's 🎮 becomes 🎄.
  - Every winner card is re-coloured red, green and gold, with red/green/gold/white confetti. Fonts, letter spacing and button style of the mode's own theme are kept, so Light Cycles still looks like Light Cycles. The finals gold treatment is unchanged.
  - Final standings and the other dialogs get a festive border and heading colour.
- **Stage 2 — in-game touches (Tasks 5–9):** eight modes, chosen because their avatars and props make it cheap.

  | Mode | Touches |
  |---|---|
  | Racing | Santa hat on every racer; icy track with snowbanks top and bottom |
  | Wall Climber | Santa hat on every climber; snowfall inside the canvas |
  | Plinko | pegs become baubles in four colours; Santa hat on every ball |
  | Wheel | stripes cycle festive red / green / snow / gold |
  | The Claw | Santa hat on every toy; string lights round the glass; snow on the cabinet top |
  | Whac-a-Mole | Santa hat on every critter; snow-dusted lawn |
  | Battle Bots | Santa hat on every bot (live, reveal and replay); snowfall in the arena |
  | Pie Eating Contest | Santa hat on every eater; garland of lights across the hall |

- **Modes that get Stage 1 only:** Light Cycles, Battleship, Kung Fu, Space Invaders, Space Defenders, Street Duel, Alien Abduction, Poker Night, Angry Birds, Trick-or-Treat, Turkey Escape, Corn Maze. They can be added later with the same helpers; each is one more task shaped like Tasks 6–9.
- **Live toggle:** flipping the switch mid-round takes effect on the next frame and never restarts a round.
- **Not included:** Christmas music or sound changes, date-based auto-enable, per-mode opt-out, other holidays. The five new winter modes planned separately are always themed and do not read this switch.

## Global Constraints

- The switch changes **appearance only**. No pick function, engine, timing constant or `onWinner` call may read it. Every existing test must pass unchanged.
- Storage key: `gamified_picker_festive`. Read and write only through `loadFromStorage` / `saveToStorage` from `src/utils/storage.ts`.
- The store follows `src/utils/globalAudioStore.ts` exactly: module-level value, `Set` of listeners, `useSyncExternalStore` hook.
- Canvas modes with a `requestAnimationFrame` loop read `isFestive()` **inside the frame**, not from a hook, so the loop is not torn down on toggle. Modes that draw inside a React effect (Racing) use `useFestive()` and add it to that effect's dependency list.
- All festive canvas drawing goes through `src/utils/festiveDraw.ts`. No mode draws its own hat.
- Every helper in `festiveDraw.ts` wraps its work in `ctx.save()` / `ctx.restore()` and leaves `fillStyle`, `globalAlpha` and the transform as it found them.
- Hats are drawn **upright in screen space**: after the mode has restored any per-sprite rotation.
- `shadowBlur` ignores the canvas transform; do not use it in `festiveDraw.ts`.
- The DOM snow and lights are CSS animations only (no second rAF loop) and stop under `prefers-reduced-motion: reduce`, following the block at the end of `WinnerDialog.css`.
- `FestiveLayer` is `pointer-events: none` and sits at `z-index: 50`: above the game, below the header menu (90/100) and the standings dialog (1000).
- Verification for every task: `npm run build`, `npm run lint`, `npm run test -- --run`. Dev server for manual checks: `npm run dev -- --port 5174`.
- Work on a branch `feat/christmas-mode` cut from an up-to-date `main`. Stage 1 (Tasks 1–4) is shippable on its own.

## Review Focus

1. **Toggling mid-round.** Switching on or off while a race is running must not remount the mode, restart the round or change who wins. Manual check in Task 3; guarded by the "read inside the frame" constraint in Tasks 6–9.
2. **Leaked canvas state.** A helper that forgets to restore leaves every later sprite tinted, translucent or offset. Test in Task 5 with a recording fake context: save and restore calls balance for every helper.
3. **Unreadable text.** Dark stripe text on the Wheel and themed text on the winner card must stay legible on the festive colours. Test in Task 2 (`festiveTheme` keeps the theme's text colours) and Task 7 (every festive wheel colour is light).
4. **Thirty participants.** Thirty hats in Racing's thin lanes or on Plinko's small balls must scale with the sprite and not cover names. Hat size is always derived from the sprite radius; manual check at 30 in Tasks 6 and 7.
5. **Snow covering the result.** DOM snow must not sit on top of the winner card's text or the standings list, and must not intercept clicks. Manual check in Task 3.

## File Structure

```
src/utils/festiveStore.ts                         CREATE  the switch
src/utils/festiveStore.test.ts                    CREATE
src/utils/festiveDraw.ts                          CREATE  pure canvas helpers + snow maths (Stage 2)
src/utils/festiveDraw.test.ts                     CREATE
src/components/shared/FestiveLayer/FestiveLayer.tsx   CREATE  DOM snow + header lights
src/components/shared/FestiveLayer/FestiveLayer.css   CREATE
src/components/modes/themes.ts                    MODIFY  add festiveTheme()
src/components/modes/themes.test.ts               CREATE
src/components/shared/WinnerDialog/WinnerDialog.tsx   MODIFY  apply festiveTheme + confetti colours
src/App.tsx, src/App.css                          MODIFY  menu item, data-festive, layer, header skin
src/components/FinalStandingsDialog.css           MODIFY  festive border / heading
src/components/ManagementDialog.css               MODIFY  festive border / heading
src/components/shared/SettingsModal/SettingsModal.css MODIFY  festive border / heading

Stage 2, one draw file each:
src/components/modes/RacingMode/RacingGame.tsx
src/components/modes/WallClimberMode/WallClimberGame.tsx
src/components/modes/PlinkoMode/PlinkoGame.tsx
src/components/modes/WheelMode/WheelGame.tsx
src/components/modes/ClawMode/ClawGame.tsx, clawToys.ts
src/components/modes/WhacAMoleMode/WhacAMoleGame.tsx, moleSprites.ts
src/components/modes/BattleBotsMode/BattleArena.tsx
src/components/modes/PieEatingMode/PieEatingGame.tsx, pieSprites.ts

README.md, CLAUDE.md                              MODIFY
```

---

## Stage 1 — app-wide layer

### Task 1: The switch

**Files:**
- Create: `src/utils/festiveStore.ts`
- Test: `src/utils/festiveStore.test.ts`

**Interfaces:**
- Consumes: `loadFromStorage`, `saveToStorage` from `src/utils/storage.ts`.
- Produces:

```ts
export const FESTIVE_STORAGE_KEY = 'gamified_picker_festive';
export function isFestive(): boolean;
export function setFestive(on: boolean): void;          // no-op when unchanged
export function subscribeFestive(listener: () => void): () => void;
export function useFestive(): boolean;                   // useSyncExternalStore
```

- [ ] **Step 1: Write the failing tests**

Vitest runs in node here, so stub `localStorage` with `vi.stubGlobal` before importing the module, and re-import per test with `vi.resetModules()`.

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

function stubStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  });
  return data;
}

beforeEach(() => { vi.resetModules(); vi.unstubAllGlobals(); });

describe('festiveStore', () => {
  it('is off by default', async () => {
    stubStorage();
    const { isFestive } = await import('./festiveStore');
    expect(isFestive()).toBe(false);
  });

  it('loads a saved value', async () => {
    stubStorage({ gamified_picker_festive: 'true' });
    const { isFestive } = await import('./festiveStore');
    expect(isFestive()).toBe(true);
  });

  it('saves and notifies on change, and only on change', async () => {
    const data = stubStorage();
    const { isFestive, setFestive, subscribeFestive } = await import('./festiveStore');
    const listener = vi.fn();
    const unsubscribe = subscribeFestive(listener);
    setFestive(true);
    setFestive(true);
    expect(isFestive()).toBe(true);
    expect(data.get('gamified_picker_festive')).toBe('true');
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    setFestive(false);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('stays off when storage throws', async () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { isFestive, setFestive } = await import('./festiveStore');
    expect(isFestive()).toBe(false);
    expect(() => setFestive(true)).not.toThrow();
    expect(isFestive()).toBe(true);
  });
});
```

- [ ] **Step 2: Run to verify it fails** — `npm run test -- --run src/utils/festiveStore.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement `festiveStore.ts`** as a line-for-line sibling of `globalAudioStore.ts`, with the names above.
- [ ] **Step 4: Run to verify it passes.**
- [ ] **Step 5: Commit** — `feat: add festive (Christmas mode) store`

### Task 2: Festive winner card

**Files:**
- Modify: `src/components/modes/themes.ts` (append)
- Create: `src/components/modes/themes.test.ts`
- Modify: `src/components/shared/WinnerDialog/WinnerDialog.tsx`

**Interfaces:**
- Consumes: `WinnerTheme` from `themes.ts`; `useFestive` from Task 1.
- Produces:

```ts
export const FESTIVE = {
  red: '#D62839', green: '#1F8A4C', pine: '#0E3B24', gold: '#FFD23A', snow: '#F6F4EC',
} as const;

/** The same theme in Christmas colours. Pure; never mutates its argument. */
export function festiveTheme(theme: WinnerTheme): WinnerTheme;
```

`festiveTheme` returns `{ ...theme, accent: FESTIVE.red, accentSoft: 'rgba(214, 40, 57, 0.55)', bgGradient: 'linear-gradient(135deg,#0E3B24 0%,#5E0F1A 100%)', headlineColor: FESTIVE.gold, textColor: FESTIVE.snow }`. It leaves every `finals*` field, `fontFamily`, `letterSpacing` and `buttonStyle` alone.

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import * as themes from './themes';
import { FESTIVE, festiveTheme, type WinnerTheme } from './themes';

const ALL: WinnerTheme[] = Object.entries(themes)
  .filter(([name]) => name.endsWith('Theme') && name !== 'festiveTheme')
  .map(([, value]) => value as WinnerTheme);

describe('festiveTheme', () => {
  it('finds every mode theme', () => {
    expect(ALL.length).toBeGreaterThanOrEqual(20);
  });

  it.each(ALL.map((t, i) => [i, t] as const))('recolours theme %i and keeps its character', (_i, theme) => {
    const frozen = Object.freeze({ ...theme });
    const out = festiveTheme(frozen);
    expect(out).not.toBe(frozen);
    expect(out.accent).toBe(FESTIVE.red);
    expect(out.headlineColor).toBe(FESTIVE.gold);
    expect(out.textColor).toBe(FESTIVE.snow);
    expect(out.fontFamily).toBe(theme.fontFamily);
    expect(out.letterSpacing).toBe(theme.letterSpacing);
    expect(out.buttonStyle).toBe(theme.buttonStyle);
    expect(out.finalsAccent).toBe(theme.finalsAccent);
    expect(out.finalsBgGradient).toBe(theme.finalsBgGradient);
    expect(out.finalsTextColor).toBe(theme.finalsTextColor);
  });
});
```

- [ ] **Step 2: Run to verify it fails.**
- [ ] **Step 3: Implement `FESTIVE` and `festiveTheme`** at the end of `themes.ts`.
- [ ] **Step 4: Run to verify it passes.**
- [ ] **Step 5: Wire `WinnerDialog.tsx`.** Call `const festive = useFestive();` at the top of the component (before the early `return null`), then `const theme = festive ? festiveTheme(props.theme) : props.theme;` in place of the destructured `theme`. Add `const FESTIVE_CONFETTI = ['#D62839', '#1F8A4C', '#FFD23A', '#F6F4EC'];`, give `makeConfetti` a second parameter `colors: string[]`, and memoise on `[festive]`. Because `finalsTextColor` falls back to `textColor` in `themeStyle`, pass `theme.finalsTextColor ?? props.theme.textColor ?? '#fff'` for `--wd-finals-text` so the finals card's text colour is exactly what it was before.
- [ ] **Step 6: Verify** — build, lint, test.
- [ ] **Step 7: Commit** — `feat: festive winner card colours`

### Task 3: Menu item, snow and lights

**Files:**
- Create: `src/components/shared/FestiveLayer/FestiveLayer.tsx`, `FestiveLayer.css`
- Modify: `src/App.tsx`, `src/App.css`

**Interfaces:**
- Consumes: `useFestive`, `setFestive` from Task 1.
- Produces: `export function FestiveLayer(): JSX.Element` — renders `<div className="festive-layer" aria-hidden="true">` holding 36 `.festive-layer__flake` spans; and `export function FestiveLights(): JSX.Element` — renders `<div className="festive-lights" aria-hidden="true">` holding 28 `.festive-lights__bulb` spans.

- [ ] **Step 1: Build `FestiveLayer.tsx`.** Generate the flakes once with `useMemo`, the same way `WinnerDialog` builds confetti: each flake gets inline `left` (0–100%), `animationDelay` (0–10 s, negative so the sky is full on first paint), `animationDuration` (7–14 s), font size (8–18 px), opacity (0.35–0.8) and a `--flake-drift` of −40 to 40 px. The glyph is `❄` for one flake in four and `•` otherwise.
- [ ] **Step 2: Write `FestiveLayer.css`.**
  - `.festive-layer { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 50; }`
  - `.festive-layer__flake` is absolutely positioned at `top: -24px`, white, and runs `@keyframes festive-fall` from `translate(0, 0)` to `translate(var(--flake-drift), 105vh)`, linear, infinite.
  - `.festive-lights` is absolutely positioned on the header's bottom edge (`left: 0; right: 0; bottom: -10px; height: 12px; display: flex; justify-content: space-around; pointer-events: none`). Each bulb is a 9×12 px rounded drop; `:nth-child(4n+1)` red `#D62839`, `4n+2` gold `#FFD23A`, `4n+3` green `#1F8A4C`, `4n` blue `#4AD0FF`; `@keyframes festive-twinkle` alternates opacity 1 → 0.35 over 1.6 s, with `animation-delay` staggered by `nth-child(odd)` / `(even)`.
  - `@media (prefers-reduced-motion: reduce)`: `.festive-layer { display: none; }` and bulbs `animation: none`.
- [ ] **Step 3: Wire `App.tsx`.**
  - `const festive = useFestive();`
  - Root becomes `<div className="app" data-festive={festive}>`.
  - The title becomes `<h1>{festive ? '🎄' : '🎮'} Aquaveo Picker</h1>`.
  - `{festive && <FestiveLights />}` as the last child of `<header className="app-header">` (the header is already `position: relative`).
  - `{festive && <FestiveLayer />}` as the last child of the root div.
  - A new menu item directly after the Sound item, same markup: `role="menuitemcheckbox"`, `aria-checked={festive}`, `onClick={() => setFestive(!festive)}`, label `{festive ? '🎄 Christmas: On' : '🎄 Christmas: Off'}`. It does not close the menu, matching Sound.
- [ ] **Step 4: Header skin in `App.css`.** `.app[data-festive='true'] .app-header { background: linear-gradient(90deg, #0E3B24 0%, #1F8A4C 100%); }`
- [ ] **Step 5: Verify** — build, lint, test.
- [ ] **Step 6: Manual check on port 5174.**
  - Toggle on: snow falls, lights twinkle, header is green, title shows 🎄. Reload: still on.
  - Start a Racing round, toggle off and on mid-race: the race keeps running and finishes normally (Review Focus 1).
  - With the winner card up and with the final standings open, snow does not make any text hard to read, and every button under the snow still clicks (Review Focus 5).
  - With the OS "reduce motion" setting on: no snow, lights steady.
- [ ] **Step 7: Commit** — `feat: Christmas mode toggle with snow and header lights`

### Task 4: Festive dialogs

**Files:**
- Modify: `src/components/FinalStandingsDialog.css`, `src/components/ManagementDialog.css`, `src/components/shared/SettingsModal/SettingsModal.css`

**Interfaces:**
- Consumes: the `data-festive` attribute on `.app` from Task 3. All three dialogs render inside `.app` (no portals in this codebase), including the standings dialogs that Angry Birds and Poker Night render themselves.
- Produces: nothing.

- [ ] **Step 1:** In each CSS file, add a block scoped under `.app[data-festive='true']` that gives the dialog's card a `2px solid #D62839` border with a `0 0 0 4px #1F8A4C` outer ring (box-shadow, added to any existing shadow), and colours the dialog's main heading `#FFD23A`. Use each file's existing card and heading selectors; change nothing else.
- [ ] **Step 2: Manual check.** Open Settings, Participants and Final Standings with the switch on and off; with it off they are pixel-identical to before. Check Poker Night's own standings dialog is still readable.
- [ ] **Step 3: Verify** — build, lint, test.
- [ ] **Step 4: Commit** — `feat: festive dialog trim`

---

## Stage 2 — in-game touches

### Task 5: Shared canvas helpers

**Files:**
- Create: `src/utils/festiveDraw.ts`
- Test: `src/utils/festiveDraw.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:

```ts
/** Light enough for dark text, used for stripes and baubles. */
export const FESTIVE_COLORS = ['#E8505B', '#5FBF7A', '#F4F1E6', '#F2C94C'] as const;
export function festiveColor(i: number): string;   // cycles FESTIVE_COLORS; safe for negative i

/**
 * A Santa hat sitting on a round head: (cx, cy) is the head's centre and r its
 * radius. The brim spans the top of the head; the tip flops to the right, or
 * to the left when `flip` is true. Everything scales with r.
 */
export function drawSantaHat(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, flip?: boolean): void;

/** A glass bauble with a cap and a highlight, centred on (x, y). */
export function drawBauble(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void;

/** A lumpy white drift lying on top of a horizontal edge from x to x + w at y. */
export function drawSnowCap(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, depth?: number): void;

/** Bulbs along the straight line (x1, y1) → (x2, y2), twinkling with `now` (ms). */
export function drawLightString(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, count: number, now: number): void;

export interface Flake { x: number; y: number; r: number; alpha: number }
/** Where flake `i` is at time `now` (ms) in a w × h box. Stateless and deterministic. */
export function snowflakeAt(i: number, now: number, w: number, h: number): Flake;
/** Paint `count` flakes from snowflakeAt. */
export function drawSnowfall(ctx: CanvasRenderingContext2D, w: number, h: number, now: number, count?: number): void;  // count defaults to 40
```

`snowflakeAt` derives a per-flake phase, fall speed (18–46 px/s), radius (1–2.6) and alpha (0.35–0.85) from `i` with a fixed integer hash, falls with `now`, wraps `y` modulo `h + 2r`, and sways `x` by a sine of at most 12 px, wrapped into `[0, w)`.

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import {
  FESTIVE_COLORS, drawBauble, drawLightString, drawSantaHat, drawSnowCap, drawSnowfall,
  festiveColor, snowflakeAt,
} from './festiveDraw';

/** Records every call and assignment; enough of a 2D context for balance checks. */
function fakeCtx() {
  const calls: string[] = [];
  const target: Record<string, unknown> = {};
  const ctx = new Proxy(target, {
    get: (t, prop: string) => {
      if (prop in t) return t[prop];
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
        return () => ({ addColorStop: () => {} });
      }
      return (..._args: unknown[]) => { calls.push(prop); };
    },
    set: (t, prop: string, value) => { t[prop] = value; return true; },
  }) as unknown as CanvasRenderingContext2D;
  const count = (name: string) => calls.filter((c) => c === name).length;
  return { ctx, calls, count };
}

describe('festiveColor', () => {
  it('cycles the palette, including for negative indices', () => {
    expect(festiveColor(0)).toBe(FESTIVE_COLORS[0]);
    expect(festiveColor(FESTIVE_COLORS.length)).toBe(FESTIVE_COLORS[0]);
    expect(festiveColor(-1)).toBe(FESTIVE_COLORS[FESTIVE_COLORS.length - 1]);
  });

  it('only holds colours light enough for dark text', () => {
    for (const hex of FESTIVE_COLORS) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      expect(0.2126 * r + 0.7152 * g + 0.0722 * b, hex).toBeGreaterThan(110);
    }
  });
});

describe('canvas helpers', () => {
  const helpers: [string, (ctx: CanvasRenderingContext2D) => void][] = [
    ['drawSantaHat', (ctx) => drawSantaHat(ctx, 50, 50, 12)],
    ['drawSantaHat flipped', (ctx) => drawSantaHat(ctx, 50, 50, 12, true)],
    ['drawBauble', (ctx) => drawBauble(ctx, 10, 10, 5, '#E8505B')],
    ['drawSnowCap', (ctx) => drawSnowCap(ctx, 0, 20, 200)],
    ['drawLightString', (ctx) => drawLightString(ctx, 0, 0, 300, 0, 12, 1234)],
    ['drawSnowfall', (ctx) => drawSnowfall(ctx, 400, 600, 5000)],
  ];

  it.each(helpers)('%s paints something and restores the context', (_name, run) => {
    const { ctx, count } = fakeCtx();
    run(ctx);
    expect(count('fill') + count('stroke') + count('fillRect')).toBeGreaterThan(0);
    expect(count('save')).toBeGreaterThan(0);
    expect(count('restore')).toBe(count('save'));
  });

  it('never uses shadowBlur', () => {
    for (const [, run] of helpers) {
      const { ctx } = fakeCtx();
      run(ctx);
      expect((ctx as unknown as Record<string, unknown>).shadowBlur).toBeUndefined();
    }
  });

  it('does nothing for a zero-size hat', () => {
    const { ctx, calls } = fakeCtx();
    drawSantaHat(ctx, 0, 0, 0);
    expect(calls).toHaveLength(0);
  });
});

describe('snowflakeAt', () => {
  it('keeps every flake inside the box at any time', () => {
    for (let i = 0; i < 60; i++) {
      for (const now of [0, 1, 999, 60_000, 3_600_000, 86_400_000]) {
        const f = snowflakeAt(i, now, 400, 600);
        expect(f.x).toBeGreaterThanOrEqual(0);
        expect(f.x).toBeLessThan(400);
        expect(f.y).toBeGreaterThanOrEqual(-2 * f.r);
        expect(f.y).toBeLessThanOrEqual(600 + 2 * f.r);
        expect(f.r).toBeGreaterThanOrEqual(1);
        expect(f.r).toBeLessThanOrEqual(2.6);
        expect(f.alpha).toBeGreaterThanOrEqual(0.35);
        expect(f.alpha).toBeLessThanOrEqual(0.85);
      }
    }
  });

  it('is deterministic, spreads the flakes out, and falls', () => {
    expect(snowflakeAt(7, 1234, 400, 600)).toEqual(snowflakeAt(7, 1234, 400, 600));
    const xs = new Set(Array.from({ length: 40 }, (_, i) => Math.round(snowflakeAt(i, 0, 400, 600).x)));
    expect(xs.size).toBeGreaterThan(25);
    const a = snowflakeAt(3, 0, 400, 100_000);
    const b = snowflakeAt(3, 1000, 400, 100_000);
    expect(b.y - a.y).toBeGreaterThanOrEqual(18);
    expect(b.y - a.y).toBeLessThanOrEqual(46);
  });
});
```

If the last assertion lands on a wrap for flake 3, pick an index and box height for which it does not; the property under test is the fall speed.

- [ ] **Step 2: Run to verify it fails.**
- [ ] **Step 3: Implement `festiveDraw.ts`.** Hat anatomy, all in units of `r`: white brim a rounded rect `2.1r` wide × `0.45r` tall centred at `cy − 0.8r`; red (`#D62839`) cone from the brim's top corners to a tip at `(cx ± 0.9r, cy − 2.1r)`, drawn with a quadratic curve so it flops; white pom-pom of radius `0.32r` at the tip. `drawSantaHat` returns immediately when `r <= 0`.
- [ ] **Step 4: Run to verify it passes.**
- [ ] **Step 5: Commit** — `feat: shared festive canvas helpers`

### Task 6: Racing and Wall Climber

**Files:**
- Modify: `src/components/modes/RacingMode/RacingGame.tsx`
- Modify: `src/components/modes/WallClimberMode/WallClimberGame.tsx`

**Interfaces:**
- Consumes: `useFestive`, `isFestive` (Task 1); `drawSantaHat`, `drawSnowCap`, `drawSnowfall` (Task 5).
- Produces: nothing.

- [ ] **Step 1: Racing.** This mode draws inside a `useEffect` (the one that starts with `canvas.getContext('2d')` and ends with the dependency list `[racers, particles, allEntries, eliminatedIds, winOrder, tickerTime]`). Add `const festive = useFestive();` to the component and `festive` to that list. When `festive`:
  - the lane fill `'#505050'` becomes `'#5d6b78'`;
  - after the lanes are painted, `drawSnowCap(ctx, 0, trackTop, canvas.width, 6)` and `drawSnowCap(ctx, 0, trackTop + numLanes * trackHeight, canvas.width, 6)`;
  - in the racer loop, immediately after the `ctx.restore()` that follows the `drawCar` / `drawBoat` / … chain, `drawSantaHat(ctx, racer.x, laneY - hatR * 0.4, hatR)` with `const hatR = Math.min(9, trackHeight * 0.28)`.
- [ ] **Step 2: Wall Climber.** This mode has a rAF loop; read `const festive = isFestive();` once at the top of each frame. In the racer loop, after the `ctx.restore()` that closes the "Draw climbers with rotation to face upward" block, `if (festive) drawSantaHat(ctx, laneX, racer.y - 6, 8)`. After all climbers are drawn, `if (festive) drawSnowfall(ctx, canvas.width, canvas.height, performance.now(), 50)` — use the logical width and height the rest of that frame draws in.
- [ ] **Step 3: Verify** — build, lint, test.
- [ ] **Step 4: Manual check.** Both modes with 2 and with 30 participants, switch on: hats sit on the sprite, upright, and do not cover the lane name labels (Review Focus 4). Try every vehicle type in each mode's settings. Toggle mid-race: no restart. Switch off: identical to before.
- [ ] **Step 5: Commit** — `feat: Christmas touches for Racing and Wall Climber`

### Task 7: Plinko and Wheel

**Files:**
- Modify: `src/components/modes/PlinkoMode/PlinkoGame.tsx`
- Modify: `src/components/modes/WheelMode/WheelGame.tsx`

**Interfaces:**
- Consumes: `isFestive` (Task 1); `drawBauble`, `drawSantaHat`, `festiveColor` (Task 5).
- Produces: nothing.

- [ ] **Step 1: Plinko.** In `draw`, read `const festive = isFestive();` beside `currentTime`. In the "Draw pegs" block, when `festive`, replace the arc fill/stroke with `drawBauble(ctx, peg.x, peg.y, peg.radius, festiveColor(i))` using the peg's index. In the "Draw players" loop, after the `ctx.restore()` that undoes `ctx.rotate(player.rotation)`, `if (festive) drawSantaHat(ctx, player.x, player.y, player.radius)`. Peg positions and radii are not touched, so collisions are unchanged.
- [ ] **Step 2: Wheel.** `drawWheel` is a module function called from four places. Inside it, read `const festive = isFestive();` and use `festive ? festiveColor(i) : PALETTE[i % PALETTE.length]` for the stripe fill. `TEXT_COLOR` is `#1a1a1a`, which the Task 5 luminance test guarantees is legible on every festive colour (Review Focus 3). Then subscribe the component to the switch with `useFestive()` and add it to the dependencies of the effect that redraws the idle wheel, so a toggle while the wheel is at rest repaints it.
- [ ] **Step 3: Verify** — build, lint, test.
- [ ] **Step 4: Manual check.** Plinko at 30 participants: baubles the same size as the pegs they replace, balls bounce exactly as before, hats stay upright while balls spin. Wheel: names readable on all four stripe colours; toggling while idle repaints at once; toggling mid-spin does not change where it stops.
- [ ] **Step 5: Commit** — `feat: Christmas touches for Plinko and Wheel`

### Task 8: The Claw and Whac-a-Mole

**Files:**
- Modify: `src/components/modes/ClawMode/clawToys.ts`, `ClawGame.tsx`
- Modify: `src/components/modes/WhacAMoleMode/moleSprites.ts`, `WhacAMoleGame.tsx`

**Interfaces:**
- Consumes: `isFestive` (Task 1); `drawSantaHat`, `drawLightString`, `drawSnowCap` (Task 5).
- Produces: `ToyOptions.hat?: boolean`; `MoleOptions.hat?: boolean`; `drawBoard(ctx, now, festive?: boolean)`.

- [ ] **Step 1: Claw toys.** Add `hat?: boolean` to `ToyOptions`. At the end of `drawAlienToy`, before its final `ctx.restore()` (so the hat bobs and ghosts with the toy), `if (o.hat) drawSantaHat(ctx, 0, headCy, headR)` using the head centre and radius the function already draws the head with.
- [ ] **Step 2: Claw cabinet.** In `ClawGame.tsx`'s `draw`, read `const festive = isFestive();` and pass `hat: festive` in both `drawAlienToy` calls. At the end of `drawCabinet`, when festive: `drawSnowCap(ctx, 14, 18, CLAW.CANVAS_W - 28, 9)` on the cabinet's top edge and `drawLightString` along the top edge of the glass (same y as the glass's top, inset to its left and right edges, 14 bulbs, `now`).
- [ ] **Step 3: Mole sprites.** Add `hat?: boolean` to `MoleOptions`. In `drawMole`, after the head (and photo, if any) is painted and inside the transform that carries the sink, wobble and squash, `if (o.hat && !o.hit) drawSantaHat(ctx, 0, headCy, headR)`: a flattened mole loses its hat. Give `drawBoard` an optional third parameter `festive = false`; when true, after the lawn is painted, wash it with `rgba(246, 244, 236, 0.55)` over the lawn's rect so it reads as snow-dusted while the holes drawn afterwards stay dark.
- [ ] **Step 4: Mole game.** In `WhacAMoleGame.tsx`'s `draw`, read `const festive = isFestive();`, pass it to `drawBoard`, and pass `hat: festive` in every `drawMole` call.
- [ ] **Step 5: Verify** — build, lint, test. The existing `clawEngine` and `moleEngine` tests must pass untouched.
- [ ] **Step 6: Manual check.** Claw: the held toy keeps its hat on the way to the chute; taken toys' hats are ghosted with them. Whac-a-Mole: hats are clipped by the hole mouth like the mole itself, for every critter kind and for photo avatars; the hat disappears on the hit.
- [ ] **Step 7: Commit** — `feat: Christmas touches for The Claw and Whac-a-Mole`

### Task 9: Battle Bots and Pie Eating Contest

**Files:**
- Modify: `src/components/modes/BattleBotsMode/BattleArena.tsx`
- Modify: `src/components/modes/PieEatingMode/pieSprites.ts`, `PieEatingGame.tsx`

**Interfaces:**
- Consumes: `isFestive` (Task 1); `drawSantaHat`, `drawSnowfall`, `drawLightString` (Task 5).
- Produces: `EaterOptions.hat?: boolean`; `drawHall(ctx, now, festive?: boolean)`.

- [ ] **Step 1: Battle Bots.** `BattleArena.tsx` paints bots in three loops: the live `draw`, `drawReveal` and `drawReplay`. Each one translates to the bot and draws either the cropped photo or a coloured circle of radius `BOT_RADIUS - 1.5`. In each of the three, read `const festive = isFestive();` at the top of the frame and, straight after that avatar block and still inside the bot's translate (but outside any rotation applied for facing), `if (festive) drawSantaHat(ctx, 0, 0, BOT_RADIUS)`. In the live `draw` and in `drawReplay`, after everything else is painted, `if (festive) drawSnowfall(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, performance.now(), 30)`. The replay recorder's frame shape is not changed: the hat is derived at paint time, not recorded.
- [ ] **Step 2: Pie sprites.** Add `hat?: boolean` to `EaterOptions`. In `drawEater`, after the head and face are painted and inside the transform that carries the chomp bob, `if (o.hat) drawSantaHat(ctx, 0, headY, headR)` with the head centre and radius the function already uses. Give `drawHall` an optional third parameter `festive = false`; when true, finish with `drawLightString(ctx, 20, 34, PIE.CANVAS_W - 20, 34, 22, now)`.
- [ ] **Step 3: Pie game.** In `PieEatingGame.tsx`'s `draw`, read `const festive = isFestive();`, pass it to `drawHall`, and pass `hat: festive` in the `drawEater` call.
- [ ] **Step 4: Verify** — build, lint, test. `pieEngine.test.ts` must pass untouched.
- [ ] **Step 5: Manual check.** Battle Bots at 30: hats on live bots, on the reveal screen and in the replay; weapons and health bars still visible; frame rate is not visibly worse with snow on. Pie Eating with three rows: hats bob with the heads and the back rows' hats are scaled with them; the garland does not cover the countdown.
- [ ] **Step 6: Commit** — `feat: Christmas touches for Battle Bots and Pie Eating Contest`

### Task 10: Documentation

**Files:**
- Modify: `README.md`, `CLAUDE.md`

- [ ] **Step 1: README.** Add a short "Christmas mode" section: where the switch is, what it changes everywhere, and the eight modes with in-game touches.
- [ ] **Step 2: CLAUDE.md.** Under "Shared building blocks" add `festiveStore` (the switch; appearance only, never read by a pick or engine), `FestiveLayer`, `festiveTheme` and `festiveDraw` (the only place festive canvas drawing lives). Under "Conventions" add: rAF modes read `isFestive()` inside the frame; effect-drawn modes use `useFestive()`; hats are drawn upright after the sprite's rotation is restored. Under "Adding a new game mode" add an optional step: call the `festiveDraw` helpers when `isFestive()`.
- [ ] **Step 3: Commit** — `docs: Christmas mode`
