# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A gamified random-selection tool ("Aquaveo Picker"). One shared participant list is run through one of several **game modes** (Racing, Battle Bots, Light Cycles, Plinko, Wall Climber, Battleship, Wheel, Alien Abduction, Poker Night, The Claw, Whac-a-Mole, Angry Birds, Trick-or-Treat, Pie Eating Contest, Turkey Escape, Corn Maze, Snowball Fight, Penguin Curling, Present Unwrap, Santa's Chimney Drop, Icicle Drop). Each race eliminates the winner from the pool and repeats until everyone is ranked. Pure client-side React app — no backend, all state lives in React state + `localStorage`.

## Commands

```bash
npm run dev      # Vite dev server — see note below
npm run build    # tsc -b (typecheck) then vite build
npm run lint     # eslint . (flat config, TS + react-hooks + react-refresh)
npm run preview  # serve the production build
npm run test     # vitest — unit tests for pure engine/util logic (fairness, shuffle bags, tuning invariants)
```

- **Always start the dev server on port 5174**, not Vite's default 5173: `npm run dev -- --port 5174`.
- **Vitest** covers only pure logic (`*.test.ts` beside the source: engines, pickers, utils) — canvas/UI has no test coverage. "Verification" means `npm run build` (typecheck) + `npm run lint` + `npm run test`, then manual testing in the browser. Fairness-critical pick functions must keep a uniformity test.
- The build runs `tsc -b` first, so a type error fails the build. Strict TypeScript is enforced.

## Architecture

### State orchestration: `src/App.tsx`
`App` owns all cross-mode state and passes it down identically to whichever mode is active:
- `entries` (participants), `eliminatedIds`, `winOrder` (`Map<entryId, finishPosition>`), `winner`, `showRace`, plus saved `groups`.
- All of this is **mode-agnostic** — `App` knows nothing about how any game works.
- Persists `entries`, `gameMode`, and `groups` to `localStorage` via effects.
- `handleWinner` is the funnel every mode calls when a participant wins: records position in `winOrder`, adds to `eliminatedIds`, stops the race.
- The active mode is rendered with `key={`${gameMode}-${resetKey}`}` — changing mode or bumping `resetKey` **fully remounts** the mode component, which is how a race resets. Modes can keep internal canvas/animation state without worrying about stale data across resets.

### The mode contract: `src/components/modes/types.ts` + `registry.ts`
Every mode is a self-contained folder under `src/components/modes/<ModeName>/` and is wired up in one place — `registry.ts` (`MODE_REGISTRY`). A registry entry provides:
- `View` — a `ComponentType<ModeViewProps>` (the playable mode). **Required.**
- `Settings` — optional settings panel component (rendered in the shared `SettingsModal` when present; a 🎛 Settings button appears automatically).
- `theme` — a `WinnerTheme` (see below).
- `label` — dropdown label with emoji.
- `survivalOrder?` — set `true` for elimination modes where the **last survivor wins** (Battle Bots, Light Cycles, Battleship, Turkey Escape, Snowball Fight, Icicle Drop). `winOrder` is recorded in elimination order; `FinalStandingsDialog` reverses the sort so the survivor shows as 1st.

`ModeViewProps` is the full interface between `App` and a mode (entries, eliminatedIds, winOrder, isRacing, currentWinner, and callbacks `onWinner`/`onRaceComplete`/`onShowFinalStandings`/`onStartRace`/`onResetRace`). A mode calls `onWinner(entry, extras?)` to declare a winner; it never mutates shared state directly.

### Shared building blocks (`src/components/shared/`, `src/hooks/`)
- **`WinnerDialog`** + **`themes.ts`** (`src/components/modes/themes.ts`) — the winner announcement card, themed per-mode via CSS custom properties driven by `WinnerTheme`. Add a new mode's colors here rather than building a bespoke dialog.
- **`useWinnerLifecycle`** — drives the expanded → auto-minimized → expand lifecycle of the winner dialog.
- **`useReplayRecorder<TFrame>`** — generic ring-buffer replay system for canvas modes. The mode chooses its own `TFrame` snapshot shape, pushes one per tick via `record()`, and swaps `getCurrentFrame(now)` in for live state during playback (used by Battle Bots, etc.).
- **`SettingsModal`** / **`ManagementDialog`** / **`FinalStandingsDialog`** — shared chrome used by all modes.

### Christmas mode (`src/utils/festiveStore.ts`, `festiveDraw.ts`, `FestiveLayer/`, `themes.ts`)
- **`festiveStore`** — the Christmas switch (`isFestive` / `setFestive` / `useFestive`, key `gamified_picker_festive`), the same singleton + `useSyncExternalStore` shape as `globalAudioStore`. It is **appearance only**: no pick function, engine, timing constant or `onWinner` call may read it.
- **`FestiveLayer`** — `FestiveLayer` (DOM snow, `pointer-events: none`, `z-index: 9` so it falls in front of the game canvas but behind every winner card and dialog) and `FestiveLights` (the header bulb strip), both mounted by `App` only while on. CSS animations only, no rAF; they stop under `prefers-reduced-motion`.
- **`festiveTheme`** (`themes.ts`) — returns any mode's `WinnerTheme` in Christmas colours; `WinnerDialog` applies it when `useFestive()` is true.
- **`festiveDraw`** — the only place festive canvas drawing lives (`drawSantaHat`, `drawBauble`, `drawSnowCap`, `drawLightString`, `drawBulbsAlong`, `drawSnowflake`, `drawCandyStripe`, `drawSnowfall`, `festiveColor`). Each helper wraps its work in `save()`/`restore()` and never uses `shadowBlur`. Modes call these rather than drawing their own.

### Audio (`src/utils/globalAudioStore.ts`, `synth.ts`, `music.ts`)
- Two master buses, **music** and **SFX**, follow `audioSettings` (`musicOn`/`musicVolume`, `sfxOn`/`sfxVolume`; `useAudioSettings`, `effectiveGain`). The header controls drive them; per-mode checkboxes still gate their own mode on top.
- Sound effects go through `tone` / `noise` / `createSfxBus` in `synth.ts`. Music goes only through `createSongPlayer(createMusicSink(level))` (`music.ts` / `synth.ts`), playing a `<MODE>_SONG` defined in `<mode>Song.ts` (Kung Fu's live in `DuelMode/songs/*.ts` and `songs/galaxy/*.ts`, collected by `duelSongs.ts`).
- Every song must pass `validateSong` (60-90 s, at least 4 sections).
- Never connect a node to `ctx.destination` directly, and never let audio read `isFestive()`.

### Per-mode settings stores
Mode settings that must persist (e.g. `wheelSettingsStore.ts`, `racingSettingsStore.ts`) use a **module-level singleton + `useSyncExternalStore`** pattern: a `current` value, a `Set` of listeners, getter/subscribe functions, and setters that write `localStorage` and notify. This keeps settings outside React tree state so the Settings panel and the live game read the same source. Follow this pattern for new persisted settings rather than lifting state into `App`.

### Entry image model (`src/types/index.ts`, `src/utils/entryImages.ts`)
`Entry.imageDataUrls: string[]` is current; `imageDataUrl` is a **deprecated** single-image field tolerated on read only. `App.normalizeEntry` upgrades legacy entries on load. Always read images through `getEntryImages` / `getPreferredEntryImage` / `pickRandomEntryImage` — never touch the raw fields.

## Adding a new game mode

1. Create `src/components/modes/<NewMode>/<NewMode>Mode.tsx` exporting a component typed `(props: ModeViewProps)`. Render its own start/reset controls and call the callbacks from props.
2. Add a `WinnerTheme` for it in `themes.ts`.
3. (Optional) add a `<NewMode>Settings.tsx` panel and a `useSyncExternalStore` settings store.
4. Register all of the above in `MODE_REGISTRY` in `registry.ts` and add the new value to the `GameMode` union in `types.ts`. The dropdown, settings button, and reset-on-switch behavior come for free.
5. (Optional) Christmas touches: when `isFestive()` (or `useFestive()` in an effect-drawn mode), draw through the `festiveDraw` helpers and `festiveColor`. Never branch a pick, engine or timing on it.

## Conventions

- Canvas games run their animation loop with `requestAnimationFrame`; keep mutable per-frame state in `useRef`, not React state.
- Shared utilities live in `src/utils/`: `colors.ts` (`PLAYER_COLORS` / `generateColor`), `array.ts` (`shuffle`), `storage.ts` (`loadFromStorage`/`saveToStorage`), `entryImages.ts`.
- `localStorage` access is always wrapped in try/catch (quota/serialization can throw); follow the existing helpers.
- React 19 + new JSX transform — no `import React` needed.
- **`matter-js` is the only runtime dependency any mode uses**, and only Angry Birds uses it. Every `matter-js` import is confined to `AngryBirdsMode/angryBirdsPhysics.ts` so the rest of that mode stays pure and unit-testable, and so the dependency rides along in the mode's lazy-loaded chunk instead of the initial bundle. Drive it on a fixed timestep (`Engine.update(engine, 1000/60)`), never a variable `dt`, and tear the world down on unmount — the whole mode remounts on every reset.
- `survivalOrder` in the registry is a **static** flag read once at render (`App.tsx` → `FinalStandingsDialog reverseOrder`). A mode whose ordering depends on a runtime setting cannot use it: instead the mode declines to call `onShowFinalStandings` (which keeps App's dialog shut) and renders its own. Angry Birds does this with the shared `FinalStandingsDialog` and a runtime `reverseOrder`; Poker Night does it with a bespoke dialog because it ranks by pots won rather than `winOrder`.
- **Christmas mode reads.** rAF canvas modes (every mode not named in the next sentence) call `isFestive()` **inside the frame**, either in the loop or in the sprite function it calls, so the loop is never torn down on toggle. Anything drawn from a React effect or painted once (Racing, Wall Climber, Battleship, the Wheel's static redraw, and the idle scenes of Kung Fu and the space modes) uses `useFestive()` and lists it in that effect's dependencies. A cached layer that differs in Christmas mode (Corn Maze's corn) keys its cache on the switch. Trick-or-Treat deliberately has no Christmas touches.
- **Hats are drawn upright**, in screen space, after the mode has restored any per-sprite rotation. Pass the head's centre and radius; Whac-a-Mole passes a per-critter anchor because each sprite's head sits differently. The exception is a mode whose sprites already wear a hat (Snowball Fight, Icicle Drop): there the Santa hat replaces it and stays in the head's frame, so it tilts and ducks with the head.
