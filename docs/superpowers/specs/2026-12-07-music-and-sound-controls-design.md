# Longer music and separate music / sound-effect controls — design

Date: 2026-12-07
Status: draft, awaiting approval

## Intent

The background music in every mode is an 8- or 16-note loop that repeats every
2–5 seconds. Over a full ranking run the repetition "sort of drives me crazy".
The user still wants to hear the sound effects. Two changes follow:

1. **Longer, more varied music.** Each mode's loop is replaced with a
   hand-written song of 60–90 seconds before it repeats, with contrasting
   sections.
2. **Separate controls.** Music and sound effects each get their own on/off
   and volume, app-wide, so music can be turned down or off while effects play.

## Goals

- Every mode that has music today plays a hand-written song that runs 60–90 s
  before it repeats, made of several distinct sections (e.g. intro, A, B,
  bridge/breakdown, A′ with variation, turnaround back to the top).
- Each song keeps the mode's current character: key, tempo, instrument
  timbres, mood (music box for Icicle Drop, minor march for Angry Birds,
  spooky for Trick-or-Treat, and so on). The existing loop may be reused as
  the song's main motif.
- Header menu has two rows, **🎵 Music** and **🔊 Sound effects**, each an
  on/off toggle plus a volume slider. Both persist in `localStorage` and apply
  to every mode immediately, mid-game included.
- Music off silences only music; effects off silences only effects.

## Non-goals

- No generative / procedural music engine (option 2), and no random
  re-arrangement of sections (option 3). Songs play in a fixed order and loop
  from the top.
- No music added to modes that have none today (Wheel, Poker, Racing, Plinko,
  Battle Bots, Light Cycles, Wall Climber, Battleship, Space Invaders, Kung Fu's
  idle scene unless it already has music).
- No changes to sound effects themselves.
- Per-mode "sound" / "music" checkboxes in each mode's 🎛 Settings are kept
  unchanged; they sit underneath the global controls.

## Anti-goals

- A song that still sounds like a short loop (one phrase repeated with tiny
  changes) fails even if it is technically 60 s long.
- Turning music off must never silence an effect, and vice versa. Today about
  half the modes play music through the SFX primitive `tone()`, so this is a
  real risk, not a theoretical one.
- No change to any pick, engine, timing constant or `onWinner` call. Audio is
  presentation only.
- No new runtime dependency (no audio library, no sample files). Everything
  stays synthesized on the shared Web Audio context.

## Current state (what the builder will find)

- `src/utils/synth.ts` — one `AudioContext`, one SFX master bus (gain 0.35),
  `tone()` / `noise()` primitives (gated by `isGlobalMuted()`), and
  `createBus()` which makes a separate bus straight to the destination.
- `src/utils/globalAudioStore.ts` — single app-wide mute, key
  `gamified_picker_global_muted`, singleton + `useSyncExternalStore`. Shown in
  `App.tsx` header menu as "🔊 Sound: On/Off".
- Two styles of music code across 15 audio modules:
  - **`setInterval` beat style** (Chimney Drop, Corn Maze, Icicle Drop,
    Penguin Curling, Pie Eating, Present Unwrap, Snowball Fight, Trick-or-Treat,
    Turkey Escape): a `beat()` every 190–360 ms calls `tone()` / `noise()`,
    which go to the **SFX** bus. They also call `createBus()` but never use the
    bus.
  - **Lookahead scheduler style** (Alien Abduction, Angry Birds, Claw,
    Whac-a-Mole, Duel/Kung Fu): `setInterval(scheduler, 25)` scheduling MIDI
    notes 120 ms ahead onto a private music bus from `createBus()`.
- Kung Fu (`DuelMode/duelAudio.ts`) has **25** tracks: 16 stages
  (`TRACKS`) plus 9 galaxy-theme overrides (`GALAXY_TRACKS`), each a 16-step
  `Track {bpm, lead, bass, leadWave, bassWave, hats, leadGain}`.
- Space Invaders' `playMarchTick` is a gameplay sound tied to the alien march,
  not a soundtrack — it stays an effect.
- Mode components call `startTrack()` / `stopTrack()`; the per-mode settings
  call `setXMusicMuted()`. Those call sites and signatures stay as they are.

## Approaches considered

1. **Hand-written longer songs (chosen by the user).** Each mode gets a fixed
   60–90 s composition written out note by note. Most predictable sound; most
   composing work; repeats every 60–90 s.
2. **Generative engine.** A per-mode "style" and an engine that improvises.
   Never repeats exactly, but tends to sound aimless and needs heavy tuning.
3. **Hybrid.** Hand-written sections arranged randomly by an engine with
   layers added and dropped. Most variety per note written, more machinery.

The user picked **1**.

## Design

### Audio routing (`src/utils/synth.ts`)

- Two master buses under one context: `sfxMaster` (existing master, base gain
  0.35) and a new `musicMaster` (base gain chosen so current music levels are
  roughly preserved at 100 % volume).
- Effective gain = base × volume (0–1), or 0 when that channel is off. Applied
  with a short ramp (~50 ms) so toggling doesn't click, and re-applied whenever
  the store changes.
- `tone()` / `noise()` stay the SFX primitives and route to `sfxMaster`.
- New music primitives (e.g. `musicNote(...)`, `musicNoise(...)`) that take an
  explicit start time and route to `musicMaster`. `createBus()` used for music
  is replaced by a helper that makes a sub-bus feeding `musicMaster`, so
  per-mode music levels still mix under the global music volume.

### Settings store (`src/utils/globalAudioStore.ts`)

- Holds `{ musicOn, musicVolume, sfxOn, sfxVolume }`, same singleton +
  `useSyncExternalStore` pattern, persisted under a new key.
- Migration: if the old `gamified_picker_global_muted` is `true` and the new key
  is absent, start with both channels off. Volumes default to 100 %.
- `isGlobalMuted()` is removed or narrowed; every current caller either moves
  to the bus gain (preferred — the gain does the silencing) or to the
  channel-specific check.

### Header menu (`App.tsx`)

Replace the single Sound row with:

```
🎵 Music          [On ]  ───●──── 70%
🔊 Sound effects  [On ]  ───────● 100%
```

Toggles keep `role="menuitemcheckbox"`; sliders are `<input type="range">`
with labels, and interacting with them must not close the menu.

### Song format and player (`src/utils/music.ts`, new)

- A shared data shape for a song: tempo, step size, and a list of **sections**
  played in a fixed order; each section has per-voice note arrays (lead,
  harmony/counter-melody, bass, percussion), using MIDI numbers with 0 = rest
  (same convention as today's scheduler modules), plus per-voice wave type,
  gain and note-length factor.
- One shared lookahead player (the existing 25 ms / 120 ms pattern) that plays
  a song on `musicMaster`, loops from the top, exposes `start(song)` / `stop()`,
  and keeps advancing silently while the music channel is off so it resumes in
  place.
- Each mode's audio module keeps its public functions (`startTrack`,
  `stopTrack`, `setXMusicMuted`) and becomes a thin wrapper that hands its song
  to the shared player. Duel's `startTrack(stage, theme)` picks the song by
  stage/theme as now.

### Kung Fu (decided by the user: option A)

- All **25** Kung Fu tracks become full 60–90 s songs: the 16 stage songs in
  `TRACKS` and the 9 galaxy-theme songs in `GALAXY_TRACKS`. Each galaxy song is
  its own composition, not a re-voicing of its street counterpart.
- Behaviour is unchanged: each fight starts its stage's song from the top
  (`DuelGame.tsx` `startTrack(stage, theme)`), and the KO stops it. The user
  accepted that mostly the opening of each song will be heard.
- `duelThemes.test.ts` currently asserts each track is exactly 16 steps and
  that every galaxy stage has its own track. It is rewritten to assert the new
  song shape (60–90 s, ≥ 4 sections) while keeping the "every galaxy stage has
  its own, distinct song" check.
- Songs live beside the mode, e.g. `<Mode>/<mode>Song.ts`, as plain data.

### Songs

- 60–90 s per song at the mode's current tempo, at least four distinct sections
  with real melodic contrast (not the same phrase transposed), plus at least
  one change of texture (e.g. a section where the lead drops out or the bass
  pattern changes).
- Where today's track is good, it becomes the A section's motif.

### Tests (vitest, pure logic)

- Every registered song is 60–90 s long (computed from tempo × steps).
- Every section's voices have equal length; all notes are 0 or in a sane MIDI
  range.
- Each song has ≥ 4 sections and no two sections are identical.
- Store: defaults, persistence, migration from the old muted key.
- Gain helper: effective gain = base × volume, 0 when off.

## Constraints

- Strict TypeScript; `npm run build`, `npm run lint`, `npm run test` all pass.
- Christmas mode stays appearance-only; audio must not read `isFestive()`.
- Everything a mode starts is stopped on unmount (the mode remounts on every
  reset), as today.

## Scope summary

38 songs: 13 non-Kung-Fu modes (Alien Abduction, Angry Birds, Chimney
Drop, Claw, Corn Maze, Icicle Drop, Penguin Curling, Pie Eating, Present
Unwrap, Snowball Fight, Trick-or-Treat, Turkey Escape, Whac-a-Mole) plus 25
Kung Fu songs, the shared player and music bus, the new store and the header
controls.

## Calls made by the designer (not the user)

- The two header rows (toggle + slider for each) — proposed, not objected to.
- Per-mode sound/music checkboxes stay.
- Space Invaders' march tick counts as a sound effect.
- Songs loop from the top; a muted channel keeps the song advancing silently.
- Old global mute migrates to both channels off.

## Left to the builder

- Exact base gains, slider step size, and how the sliders look in the menu.
- Exact song lengths within 60–90 s and the section structure of each song.
- Whether the music primitives live in `synth.ts` or `music.ts`.
