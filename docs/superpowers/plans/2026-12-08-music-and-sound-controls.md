# Longer Music and Separate Music / Sound-Effect Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace every mode's 2–5 s music loop with a hand-written 60–90 s song, and give music and sound effects their own app-wide on/off + volume controls.

**Architecture:** One `AudioContext` with two master buses (`sfxMaster`, `musicMaster`) whose gains follow a new persisted `audioSettings` store. Songs are plain data (`Song` → ordered `Section`s of per-voice MIDI arrays) played by one shared, testable lookahead `SongPlayer` that writes to an injected `NoteSink`; the real sink lives in `synth.ts` and feeds `musicMaster`. Each mode's audio module keeps its public `startTrack` / `stopTrack` / `set…MusicMuted` and becomes a thin wrapper around a player + its song file.

**Tech Stack:** React 19, strict TypeScript, Web Audio API, Vitest (with `vi.useFakeTimers`, `vi.stubGlobal('localStorage', …)` as in `src/utils/festiveStore.test.ts`).

**Spec:** `docs/superpowers/specs/2026-12-07-music-and-sound-controls-design.md`

## Global Constraints

- Every song is 60–90 s long before it repeats, with ≥ 4 sections, no two sections identical, real melodic contrast, and ≥ 1 change of texture.
- Each song keeps its mode's current key, tempo, timbres and mood; today's loop may become the A-section motif.
- Music off silences only music; sound effects off silences only effects; both apply immediately, mid-game.
- No new runtime dependency, no sample files — everything synthesized on the shared context.
- Audio must not read `isFestive()`; no pick, engine, timing constant or `onWinner` call changes.
- Per-mode sound/music checkboxes and the `startTrack` / `stopTrack` / `set…MusicMuted` call sites stay unchanged.
- Space Invaders' `playMarchTick` stays a sound effect.
- Everything a mode starts is stopped on unmount.
- Verification = `npm run build` + `npm run lint` + `npm run test`, then listening in the browser (`npm run dev -- --port 5174`, browser started with `--mute-audio` for automated checks; listening checks are done by the human).
- MIDI notes: `0` = rest, otherwise 24–108. Percussion: `0` rest, `1` hat, `2` snare, `3` kick.

## Review Focus

1. **Tab hidden then shown** — browsers throttle `setInterval` to ~1 s in background tabs; on return the scheduler must not dump a burst of stacked notes. Expected: it skips ahead and resumes in time. (Test in Task 3: `advanceSchedule` catch-up.)
2. **Corrupt or out-of-range saved settings** (`musicVolume: 5`, `"abc"`, missing fields, unparsable JSON) — expected: clamped to 0–1 / defaults, never a crash or NaN gain. (Test in Task 1.)
3. **Slider at 0 % with channel On, and slider mid-way** — expected: 0 % is silent and 50 % sounds about half as loud (perceptual curve: gain = base × volume²). (Test in Task 1: `effectiveGain`.)
4. **`startTrack()` called twice, or a different song started while one plays** — expected: same song is a no-op (no doubled voices); a different song replaces the first from its top. (Test in Task 3.)
5. **Music toggled off then on mid-song** — expected: resumes at the point it would have reached, no restart, no burst. (Test in Task 3: player keeps advancing while the sink reports music off.)

---

## File Structure

| File | Responsibility |
|---|---|
| `src/utils/globalAudioStore.ts` (rewrite) | `AudioSettings` store, migration, `effectiveGain` |
| `src/utils/globalAudioStore.test.ts` (new) | store + gain tests |
| `src/utils/synth.ts` (modify) | two master buses following the store; `createSfxBus`, `createMusicBus`, `createMusicSink`; `createBus` removed |
| `src/utils/music.ts` (new) | `Song` types, pure helpers, `validateSong`, `createSongPlayer` |
| `src/utils/music.test.ts` (new) | helper, validator and player tests |
| `src/components/modes/songs.test.ts` (new) | every `*Song.ts` song validates |
| `src/App.tsx`, `src/App.css` (modify) | two header rows with toggle + slider |
| `src/components/modes/<Mode>/<mode>Song.ts` (13 new) | one song per mode, plain data |
| `src/components/modes/DuelMode/duelSongs.ts` (new) | 16 stage + 9 galaxy songs |
| each `<mode>Audio.ts` with music (modify) | wrapper around a `SongPlayer` |

---

### Task 1: Audio settings store

**Files:**
- Modify (rewrite): `src/utils/globalAudioStore.ts`
- Test: `src/utils/globalAudioStore.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export interface AudioSettings { musicOn: boolean; musicVolume: number; sfxOn: boolean; sfxVolume: number }
  export const DEFAULT_AUDIO_SETTINGS: AudioSettings // all on, volumes 1
  export function getAudioSettings(): AudioSettings
  export function updateAudioSettings(patch: Partial<AudioSettings>): void
  export function subscribeAudioSettings(listener: () => void): () => void
  export function useAudioSettings(): AudioSettings
  export function effectiveGain(base: number, on: boolean, volume: number): number
  /** @deprecated transitional; removed in Task 21. */
  export function isGlobalMuted(): boolean // !musicOn && !sfxOn
  ```
  Storage key `gamified_picker_audio_settings`. Legacy key `gamified_picker_global_muted`.
  `useGlobalMuted` / `setGlobalMuted` are deleted. So the build stays green, this task changes App's existing Sound row into a stopgap that flips both channels together (`updateAudioSettings({ musicOn: x, sfxOn: x })`); Task 4 replaces it with the real two rows.

- [ ] **Step 1: Write the failing tests** (pattern: `stubStorage` + `vi.resetModules()` + dynamic import, copied from `festiveStore.test.ts`)

  ```ts
  it('defaults to everything on at full volume', …) // getAudioSettings() toEqual DEFAULT_AUDIO_SETTINGS
  it('migrates the old global mute to both channels off', …)
    // stubStorage({ gamified_picker_global_muted: 'true' }) → musicOn false, sfxOn false, volumes 1
  it('prefers the new key over the legacy one', …)
    // both keys present, new says musicOn true → musicOn true
  it('repairs corrupt saved values', …)
    // '{"musicVolume":5,"sfxVolume":"abc","musicOn":"yes"}' → musicVolume 1, sfxVolume 1, musicOn true (default)
    // '{"musicVolume":-2}' → 0 ; 'not json' → DEFAULT_AUDIO_SETTINGS
  it('saves, notifies once per real change, and clamps', …)
    // updateAudioSettings({ musicVolume: 0.4 }) twice → listener called 1×, stored JSON has 0.4
    // updateAudioSettings({ sfxVolume: 7 }) → sfxVolume 1
  it('returns a new object on change and the same object otherwise', …) // useSyncExternalStore safety
  describe('effectiveGain', …)
    // effectiveGain(0.35, true, 1) === 0.35
    // effectiveGain(0.35, true, 0.5) toBeCloseTo 0.0875   (volume²)
    // effectiveGain(0.35, true, 0) === 0
    // effectiveGain(0.35, false, 1) === 0
    // effectiveGain(0.35, true, NaN) === 0.35 (NaN treated as default 1)
  ```

- [ ] **Step 2: Run** `npx vitest run src/utils/globalAudioStore.test.ts` — expect FAIL (exports missing).
- [ ] **Step 3: Implement** the store (singleton + listeners + `useSyncExternalStore`, as in `festiveStore.ts`). Sanitise on load and on update: booleans fall back to default, volumes `Number.isFinite` else default, then clamp to [0,1]. Write through `saveToStorage`. Update `App.tsx`'s two usages to the stopgap single toggle described above.
- [ ] **Step 4: Run** `npx vitest run src/utils/globalAudioStore.test.ts` — PASS; `npm run build` — PASS.
- [ ] **Step 5: Commit** `feat(audio): separate music and sound-effect settings store`

---

### Task 2: Two master buses in synth

**Files:**
- Modify: `src/utils/synth.ts`
- Modify (bus calls only): `ClawMode/clawAudio.ts:100,155`, `WhacAMoleMode/whacAMoleAudio.ts:33,103`, `AlienAbductionMode/alienAbductionAudio.ts:178,213`, `AngryBirdsMode/angryBirdsAudio.ts:96`, `DuelMode/duelAudio.ts:302`, `WheelMode/audio.ts:64`, and the unused `createBus(0.05)` lines in the 7 beat-style modules (delete them).

**Interfaces:**
- Consumes: `getAudioSettings`, `subscribeAudioSettings`, `effectiveGain` (Task 1).
- Produces:
  ```ts
  export const SFX_BASE_GAIN = 0.35
  export const MUSIC_BASE_GAIN = 1
  export function createSfxBus(gain: number): GainNode | null   // feeds sfxMaster
  export function createMusicBus(gain: number): GainNode | null // feeds musicMaster
  ```
  `createBus` is removed. `tone()` / `noise()` return early when `!getAudioSettings().sfxOn` (replacing their `isGlobalMuted()` check) and keep routing to `sfxMaster`.

- [ ] **Step 1: Implement.** On context creation build both masters at `effectiveGain(base, on, volume)`; subscribe once to the store and on change call `gain.setTargetAtTime(target, ctx.currentTime, 0.015)` on each master (≈50 ms, no click). Mode SFX sub-buses (Claw `sfxMaster`, Whac `sfxMaster`, Alien `beamMaster`) → `createSfxBus` with their current gain; mode music buses → `createMusicBus` with their current gain; Wheel's `gainNode.connect(ctx.destination)` → connect to a lazily created `createSfxBus(1)`.
- [ ] **Step 2: Verify** `grep -rn "createBus\|\.destination" src` shows only `synth.ts`'s two masters. `npm run build && npm run lint && npm run test` — all PASS.
- [ ] **Step 3: Commit** `feat(audio): route music and sound effects through separate master buses`

---

### Task 3: Song format, validator and player

**Files:**
- Create: `src/utils/music.ts`
- Modify: `src/utils/synth.ts` (add `createMusicSink`)
- Test: `src/utils/music.test.ts`

**Interfaces:**
- Produces (`music.ts`):
  ```ts
  export interface VoiceSpec {
    wave: OscillatorType; gain: number;
    length: number;   // note length in steps (e.g. 0.85, 1.8, 3.2)
    attack?: number;  // seconds, default 0.01
    slide?: number;   // end/start pitch ratio over the note, default 1 (e.g. 0.99 pluck going flat)
  }
  export type PercHit = 0 | 1 | 2 | 3 // rest, hat, snare, kick
  export interface Section { name: string; lead: number[]; harmony?: number[]; bass?: number[]; perc?: PercHit[] }
  export interface Song {
    name: string; bpm: number;
    stepsPerBeat: 1 | 2 | 3 | 4;
    voices: { lead: VoiceSpec; harmony?: VoiceSpec; bass?: VoiceSpec };
    percGain?: number;
    sections: Section[]; // played in order, then loop from the top
  }
  export interface NoteSink {
    now(): number | null; // audio clock in seconds; null when no context
    note(midi: number, voice: VoiceSpec, time: number, durSec: number): void;
    perc(hit: Exclude<PercHit, 0>, time: number, gain: number): void;
  }
  export interface SongPlayer { start(song: Song): void; stop(): void; isPlaying(): boolean }

  export const MIN_SONG_SECONDS = 60, MAX_SONG_SECONDS = 90
  export function midiToHz(midi: number): number
  export function stepSeconds(song: Song): number           // 60 / bpm / stepsPerBeat
  export function songSteps(song: Song): number
  export function songDurationSeconds(song: Song): number
  export function stepAt(song: Song, index: number): { section: Section; step: number } // wraps
  export function advanceSchedule(next: number, now: number, stepDur: number): { next: number; skipped: number }
  export function validateSong(song: Song): string[]         // [] when valid
  export function createSongPlayer(sink: NoteSink): SongPlayer
  ```
- Produces (`synth.ts`): `export function createMusicSink(level: number): NoteSink` — creates its `createMusicBus(level)` lazily on the first `note`/`perc` (never at import time); `note`/`perc` return early when `!getAudioSettings().musicOn`; perc 1 = high-passed noise (≈6.5 kHz, 50 ms, like Duel's `playHatAt`), 2 = band-passed noise (≈1.8 kHz, 120 ms), 3 = sine 120→45 Hz over 150 ms.

- [ ] **Step 1: Write the failing tests**

  ```ts
  // helpers — a 4-section fixture song at bpm 120, stepsPerBeat 4, 32 steps/section
  songDurationSeconds(fixture) === 128 * 0.125           // 16 s
  stepAt(fixture, 33) → { section: sections[1], step: 1 }
  stepAt(fixture, 128) → { section: sections[0], step: 0 }   // wraps
  midiToHz(69) === 440

  // advanceSchedule
  advanceSchedule(10.0, 10.05, 0.125) → { next: 10.0, skipped: 0 }      // on time
  advanceSchedule(10.0, 12.0, 0.125)  → next > 12.0 && next - 12.0 <= 0.125, skipped === 16

  // validateSong — one test per rule, each asserting the message array contains the rule's text
  'has fewer than 4 sections'          // 3 sections
  'is 12.0 s long (needs 60–90 s)'     // too short; also > 90
  'section "B": voice lengths differ'  // bass shorter than lead
  'section "A": midi 120 out of range' // and 23
  'section "A": perc 5 invalid'
  'sections "A" and "A2" are identical'
  'sections "A" and "B" have the same melody transposed' // lead intervals equal
  'section "B" uses harmony but the song has no harmony voice'
  valid fixture of 60 s → []

  // player — vi.useFakeTimers(); fake sink records note/perc calls; sink.now() returns a mutable clock
  'schedules the first section's lead notes in order at stepSeconds spacing'
  'start(sameSong) while playing does not double notes'          // count notes over 1 s equals single-play count
  'start(otherSong) replaces the current song from its top'
  'stop() schedules nothing further and isPlaying() is false'
  'keeps advancing when the sink drops notes'                     // sink.note no-op for 2 s, then records: first recorded note is at the step reached by the clock, not step 0
  'skips ahead after a stall instead of bursting'                 // advance clock 3 s without ticking timers, tick once: ≤ 2 notes scheduled, all at time ≥ now
  'does nothing when sink.now() is null'
  ```

- [ ] **Step 2: Run** `npx vitest run src/utils/music.test.ts` — FAIL.
- [ ] **Step 3: Implement** `music.ts`. Player: `setInterval(tick, 25)`, lookahead 0.12 s; each tick first applies `advanceSchedule` (if `next < now - stepDur`, jump `next` forward by whole steps to the first step ≥ now, and advance the step index by `skipped`), then schedules every step whose time < now + 0.12. Note duration = `voice.length * stepSeconds`. Rests (0) schedule nothing. Implement `createMusicSink` in `synth.ts`.
- [ ] **Step 4: Run** `npx vitest run src/utils/music.test.ts` — PASS; `npm run build && npm run lint` — PASS.
- [ ] **Step 5: Commit** `feat(audio): song format, validator and shared song player`

---

### Task 4: Header controls

**Files:**
- Modify: `src/App.tsx` (header menu, ~lines 326–336), `src/App.css`

**Interfaces:**
- Consumes: `useAudioSettings`, `updateAudioSettings` (Task 1).

- [ ] **Step 1: Implement.** Replace the stopgap toggle with two rows:
  ```
  🎵 Music          [On ]  ───●──── 70%
  🔊 Sound effects  [On ]  ───────● 100%
  ```
  Toggle buttons keep `role="menuitemcheckbox"` + `aria-checked`, labels `🎵 Music: On/Off` and `🔊 Sound effects: On/Off` (🔇 when sound effects off). Sliders: `<input type="range" min={0} max={100} step={5}>` bound to `Math.round(volume * 100)`, `aria-label="Music volume"` / `"Sound effects volume"`, writing `updateAudioSettings({ musicVolume: v / 100 })`. Neither the toggle nor the slider closes the menu (check that pointer/keyboard events on the slider don't reach the menu-closing handlers at lines 289/301). The slider remains usable while its channel is off.
- [ ] **Step 2: Verify** `npm run build && npm run lint && npm run test` — PASS. In the browser on 5174: open the menu, drag both sliders and flip both toggles without the menu closing; reload and confirm the values persisted; in Angry Birds (scheduler music + SFX) confirm Music Off keeps effects and Sound effects Off keeps music.
- [ ] **Step 3: Commit** `feat(audio): separate music and sound-effect controls in the header menu`

---

### Task 5: Song test harness + Icicle Drop song (template task)

This task establishes the per-mode pattern every song task (6–17) repeats.

**Files:**
- Create: `src/components/modes/songs.test.ts`
- Create: `src/components/modes/IcicleDropMode/icicleSong.ts`
- Modify: `src/components/modes/IcicleDropMode/icicleAudio.ts` (`startTrack`, `stopTrack`, `setIcicleMusicMuted`)

**Interfaces:**
- Consumes: `Song`, `validateSong`, `createSongPlayer` (Task 3); `createMusicSink` (Task 3).
- Produces: per mode, `export const ICICLE_SONG: Song` in `<mode>Song.ts` (naming: `<MODE>_SONG`).

- [ ] **Step 1: Write the harness** `songs.test.ts`:
  ```ts
  const modules = import.meta.glob('./*/*Song.ts', { eager: true }) as Record<string, Record<string, unknown>>;
  const songs = Object.entries(modules).flatMap(([file, m]) =>
    Object.entries(m).filter(([, v]) => isSong(v)).map(([name, s]) => [`${file}:${name}`, s as Song] as const));
  it('finds at least one song', () => expect(songs.length).toBeGreaterThan(0));
  it.each(songs)('%s is a valid 60–90 s song', (_, s) => expect(validateSong(s)).toEqual([]));
  ```
  (`isSong` = has `sections` array and `voices.lead`.) In Task 17 the first assertion becomes `toBe(13)`.
- [ ] **Step 2: Compose `ICICLE_SONG`.** Character from today's loop (`icicleAudio.ts:94-116`): C major music-box lullaby, high sine lead (C6–C7 range) with a quiet triangle octave as `harmony`, triangle bass on beats (C3/G2), sleigh-bell hats on off-beats; one step every 280 ms → `bpm ≈ 107.14, stepsPerBeat: 2`. 60–90 s ≈ 215–321 steps. Plan: Intro (lead only, 16) → A (today's arpeggio as motif, 32) → A′ (varied ending, 32) → B (relative minor, bells drop out, 32) → A (32) → Bridge (F→G, bass walks, 32) → Outro/turnaround (16–32) back to the top. Convert Hz to MIDI.
- [ ] **Step 3: Run** `npx vitest run src/components/modes/songs.test.ts` — PASS (fix the song until `validateSong` is empty).
- [ ] **Step 4: Wire the wrapper.**
  ```ts
  const player = createSongPlayer(createMusicSink(SFX_BASE_GAIN)); // keeps today's level (it used to play on the SFX bus)
  startTrack(): if (musicMuted) return; player.start(ICICLE_SONG)
  stopTrack(): player.stop()
  ```
  Delete the old `trackTimer` / `beat` code and any now-unused imports. Leave every SFX function and `cancelPendingSounds` untouched.
- [ ] **Step 5: Verify** `npm run build && npm run lint && npm run test` — PASS. Listen in the browser: the song keeps the music-box feel, runs 60–90 s before repeating, and the 🎛 "Music-box tune" checkbox still stops it.
- [ ] **Step 6: Commit** `feat(icicle-drop): a 60–90 s music-box song in place of the loop`

---

### Tasks 6–17: One song per mode

Each task repeats Task 5 Steps 2–6 for one mode: compose `<MODE>_SONG` in `<Mode>/<mode>Song.ts` (60–90 s, ≥ 4 sections, today's loop as motif, same key/tempo/timbres/mood), make `songs.test.ts` pass, replace the module's old loop with a `createSongPlayer(createMusicSink(level))` wrapper keeping `startTrack` / `stopTrack` / `set…MusicMuted` signatures, verify (build + lint + test + listen), commit `feat(<mode>): a 60–90 s song in place of the loop`.

**Level rule:** beat-style modules (which played on the SFX bus) use `createMusicSink(SFX_BASE_GAIN)`; scheduler-style modules use `createMusicSink(<their current createMusicBus gain>)` and drop their private music bus, `noteAt` and `scheduler`.

| Task | File(s) | Current character → song brief | Step timing |
|---|---|---|---|
| 6 | `ChimneyDropMode/chimneyAudio.ts:75` → `chimneySong.ts` `CHIMNEY_SONG` | G major triangle carol-ish arpeggio, sine bass every 4 | 260 ms/step |
| 7 | `CornMazeMode/mazeAudio.ts:66` → `mazeSong.ts` `MAZE_SONG` | D dorian wandering pluck (triangle, `slide: 0.99`), never quite resolving; sine bass every 4 | 360 ms/step |
| 8 | `PenguinCurlingMode/curlingAudio.ts:84` → `curlingSong.ts` `CURLING_SONG` | C major waltz, 3/4 (`stepsPerBeat: 1`, sections in multiples of 3), triangle lead + sine octave harmony, bass on beat 1 | 280 ms/step |
| 9 | `PieEatingMode/pieAudio.ts:71` → `pieSong.ts` `PIE_SONG` | G major barn-dance fiddle (sawtooth, `slide: 1.01`), triangle G2/D3 bass | 300 ms/step |
| 10 | `PresentUnwrapMode/unwrapAudio.ts:88` → `unwrapSong.ts` `UNWRAP_SONG` | G major triangle present-opening tune, sine bass every 4 | 300 ms/step |
| 11 | `SnowballFightMode/snowballAudio.ts:53` → `snowballSong.ts` `SNOWBALL_SONG` | brisk C major triangle arpeggio, jingle hat every other step | 210 ms/step |
| 12 | `TrickOrTreatMode/treatAudio.ts:75` → `treatSong.ts` `TREAT_SONG` | G minor spooky ostinato with a tritone (C♯) in it, sine bass | 330 ms/step |
| 13 | `TurkeyEscapeMode/turkeyAudio.ts:77` → `turkeySong.ts` `TURKEY_SONG` | banjo forward roll over G/C/D (short sawtooth + triangle octave harmony), triangle bass every 4 | 190 ms/step |
| 14 | `AngryBirdsMode/angryBirdsAudio.ts:80-139` → `angryBirdsSong.ts` `ANGRY_BIRDS_SONG` | jaunty E minor march, square lead 0.8, triangle bass 1.7 | BPM 150, 16ths |
| 15 | `ClawMode/clawAudio.ts:140-199` → `clawSong.ts` `CLAW_SONG` | arcade C major, square lead 0.85, triangle bass 1.8 | BPM 132, 16ths |
| 16 | `WhacAMoleMode/whacAMoleAudio.ts:88-147` → `whacAMoleSong.ts` `WHAC_A_MOLE_SONG` | bouncy C major, square lead 0.8, triangle bass 1.7 | BPM 142, 16ths |
| 17 | `AlienAbductionMode/alienAbductionAudio.ts:183-268` → `alienAbductionSong.ts` `ALIEN_ABDUCTION_SONG` | slow eerie night sky, triangle lead length 3.2 attack 0.06, sine bass length 5 | BPM 76, 16ths |

Task 17 additionally changes `songs.test.ts`'s count assertion to `expect(songs.length).toBe(13)` and keeps Alien Abduction's "plays across rounds, stops at the finale" behaviour (only the wrapper internals change).

---

### Task 18: Kung Fu songs — format, wiring and stages 1–8

**Files:**
- Create: `src/components/modes/DuelMode/duelSongs.ts`
- Modify: `src/components/modes/DuelMode/duelAudio.ts:127-383` (remove `Track`, `TRACKS`, `GALAXY_TRACKS`, `trackFor`, scheduler code)
- Modify: `src/components/modes/DuelMode/duelThemes.test.ts` (the two track tests)

**Interfaces:**
- Produces (`duelSongs.ts`):
  ```ts
  export const STAGE_SONGS: Record<StageId, Song>
  export const GALAXY_SONGS: Partial<Record<StageId, Song>>
  export function songFor(stage: StageId, theme: DuelThemeId): Song // galaxy override else stage song
  ```
  `duelAudio.ts` re-exports nothing track-related; `startTrack(stage, theme)` = `if (musicMuted) return; player.stop(); player.start(songFor(stage, theme))` (stop first keeps today's restart-every-fight behaviour). Player sink: `createMusicSink(0.42)`. Hats map to `perc` hit 1 on even steps where the old track had `hats: true`.

- [ ] **Step 1: Rewrite the tests** in `duelThemes.test.ts`:
  ```ts
  it('plays a valid 60–90 s song for every stage in every theme', …)
    // for each theme/stage: expect(validateSong(songFor(stage, id))).toEqual([])
  it('gives the galaxy roster its own music on every one of its stages', …)
    // for each galaxy stage: GALAXY_SONGS[stage] defined and !== STAGE_SONGS[stage]
    //   and its first section's lead differs from the street song's
  ```
- [ ] **Step 2: Run** `npx vitest run src/components/modes/DuelMode` — FAIL.
- [ ] **Step 3:** Compose stage songs for `city, jungle, space, desert, dojo, harbor, market, casino`, each from its old 16-step `Track` (bpm, waves, leadGain, hats) as motif. `STAGE_SONGS` must stay a complete `Record`, so the 8 later stages and the 9 galaxy entries temporarily use `legacyLoopSong(track)` — a helper in `duelSongs.ts` that wraps an old 16-step track as a one-section `Song` (sound unchanged from today). Export `PENDING_SONGS: ReadonlySet<Song>` listing them; the validity test skips songs in that set. Tasks 19–20 shrink the set; Task 20 deletes the helper and the set.
- [ ] **Step 4: Wire** `duelAudio.ts` as above; run `npm run build && npm run lint && npm run test` — PASS. Listen to two fights.
- [ ] **Step 5: Commit** `feat(kung-fu): song player and full songs for the first eight stages`

### Task 19: Kung Fu stages 9–16

Compose `arena, volcano, frozen, beach, waterfall, train, alley, graveyard` in `duelSongs.ts`, remove them from `PENDING_SONGS`, verify (build + lint + test + listen), commit `feat(kung-fu): full songs for the remaining stages`.

### Task 20: Kung Fu galaxy songs

Compose the 9 galaxy songs (`space, desert, frozen, volcano, jungle, city, alley, arena, train`) from `GALAXY_TRACKS`' old motifs, each its own composition. Delete `legacyLoopSong`, `PENDING_SONGS` and the skip in the test. Verify, commit `feat(kung-fu): full galaxy-theme songs`.

---

### Task 21: Remove the transitional mute and document

**Files:**
- Modify: `src/utils/globalAudioStore.ts` (delete `isGlobalMuted`), every remaining caller (`grep -rn isGlobalMuted src`), `CLAUDE.md` (add an "Audio" section), `src/components/modes/AngryBirdsMode/angryBirdsAudio.ts:4` comment and any other comment naming the old global mute.

- [ ] **Step 1:** Replace each remaining `isGlobalMuted()` guard: in SFX paths with `!getAudioSettings().sfxOn`, in music paths delete it (the music bus gain and sink handle it). `grep -rn "isGlobalMuted\|useGlobalMuted\|setGlobalMuted" src` → empty.
- [ ] **Step 2:** CLAUDE.md "Audio" section (≤ 10 lines): two master buses following `audioSettings`; SFX via `tone`/`noise`/`createSfxBus`; music only via `createSongPlayer(createMusicSink(level))` and a `<MODE>_SONG` in `<mode>Song.ts`; songs must pass `validateSong` (60–90 s, ≥ 4 sections); never connect to `ctx.destination` directly.
- [ ] **Step 3: Verify** `npm run build && npm run lint && npm run test` — all PASS. Browser smoke test on 5174 across three modes (one beat-style, one scheduler-style, Kung Fu): both toggles and sliders behave per Task 4.
- [ ] **Step 4: Commit** `refactor(audio): drop the transitional global mute; document the audio layout`
