/**
 * Song format and shared song player for game-mode music.
 *
 * A `Song` is a list of named sections played in order, then looped from the
 * top. Each section is a step grid: a `lead` line plus optional `harmony`,
 * `bass` and `perc` lines of the same length. MIDI `0` is a rest, otherwise
 * 24–108; percussion is `0` rest, `1` hat, `2` snare, `3` kick.
 *
 * `createSongPlayer(sink)` is a lookahead scheduler (25 ms timer, 0.12 s
 * lookahead) that hands notes to a `NoteSink`. It holds no audio itself, so it
 * is unit-testable with a fake sink; the real Web Audio sink is
 * `createMusicSink` in `synth.ts`. Everything here is pure.
 */

export interface VoiceSpec {
  wave: OscillatorType;
  gain: number;
  /** Note length in steps (e.g. 0.85, 1.8, 3.2). */
  length: number;
  /** Attack in seconds, default 0.01. */
  attack?: number;
  /** End/start pitch ratio over the note, default 1 (e.g. 0.99 pluck going flat). */
  slide?: number;
}

/** 0 rest, 1 hat, 2 snare, 3 kick. */
export type PercHit = 0 | 1 | 2 | 3;

export interface Section {
  name: string;
  lead: number[];
  harmony?: number[];
  bass?: number[];
  perc?: PercHit[];
}

export interface Song {
  name: string;
  bpm: number;
  stepsPerBeat: 1 | 2 | 3 | 4;
  voices: { lead: VoiceSpec; harmony?: VoiceSpec; bass?: VoiceSpec };
  percGain?: number;
  /** Played in order, then loop from the top. */
  sections: Section[];
}

export interface NoteSink {
  /** Audio clock in seconds; null when there is no audio context. */
  now(): number | null;
  note(midi: number, voice: VoiceSpec, time: number, durSec: number): void;
  perc(hit: Exclude<PercHit, 0>, time: number, gain: number): void;
  /** Cut off everything already scheduled (called by the player's `stop()`). */
  silence?(): void;
}

export interface SongPlayer {
  start(song: Song): void;
  stop(): void;
  isPlaying(): boolean;
}

export const MIN_SONG_SECONDS = 60;
export const MAX_SONG_SECONDS = 90;

const MIN_MIDI = 24;
const MAX_MIDI = 108;
const MIN_SECTIONS = 4;
/** Slack for the length check: steps × (60 / bpm / stepsPerBeat) is often
 *  inexact (440 steps at 110 bpm comes out 59.99999999999999 s). */
const DURATION_EPSILON_SEC = 1e-6;

/** Percussion level when a song doesn't set `percGain`. */
const DEFAULT_PERC_GAIN = 0.05;
const TICK_MS = 25;
const LOOKAHEAD_SEC = 0.12;
/** Gap between `start()` and the first step, so step 0 isn't already late. */
const START_DELAY_SEC = 0.05;

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Seconds per step: 60 / bpm / stepsPerBeat. */
export function stepSeconds(song: Song): number {
  return 60 / song.bpm / song.stepsPerBeat;
}

/** Total steps before the song loops (each section's length is its lead's). */
export function songSteps(song: Song): number {
  return song.sections.reduce((sum, s) => sum + s.lead.length, 0);
}

export function songDurationSeconds(song: Song): number {
  return songSteps(song) * stepSeconds(song);
}

/** The section and in-section step for a global step index; wraps at the song's end. */
export function stepAt(song: Song, index: number): { section: Section; step: number } {
  const total = songSteps(song);
  let i = total > 0 ? ((index % total) + total) % total : 0;
  for (const section of song.sections) {
    if (i < section.lead.length) return { section, step: i };
    i -= section.lead.length;
  }
  return { section: song.sections[0], step: 0 };
}

/**
 * Catch a stalled schedule up to the clock. When `next` has fallen more than a
 * step behind `now` (timers throttled, tab hidden), jump it forward by whole
 * steps to the first step at or after `now`, and report how many steps were
 * skipped so the caller can advance its step index to match.
 */
export function advanceSchedule(
  next: number,
  now: number,
  stepDur: number
): { next: number; skipped: number } {
  if (!(stepDur > 0) || next >= now - stepDur) return { next, skipped: 0 };
  // A tiny epsilon keeps float noise from adding a step when now sits on the grid.
  const skipped = Math.ceil((now - next) / stepDur - 1e-9);
  return { next: next + skipped * stepDur, skipped };
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

type PitchedVoice = 'lead' | 'harmony' | 'bass';
const PITCHED_VOICES: PitchedVoice[] = ['lead', 'harmony', 'bass'];

function sectionContent(s: Section): string {
  return JSON.stringify([s.lead, s.harmony ?? null, s.bass ?? null, s.perc ?? null]);
}

/**
 * The lead's shape regardless of key: rest positions plus the successive
 * intervals between its notes. `null` for an all-rest lead.
 */
function melodyShape(lead: number[]): { shape: string; first: number } | null {
  let prev: number | null = null;
  let first: number | null = null;
  const parts: string[] = [];
  for (const m of lead) {
    if (m === 0) {
      parts.push('r');
    } else {
      parts.push(prev === null ? 'n' : String(m - prev));
      if (first === null) first = m;
      prev = m;
    }
  }
  return first === null ? null : { shape: parts.join(','), first };
}

/** Problems with one voice's numbers: a NaN here would make the sink's ramps throw. */
function voiceErrors(name: PitchedVoice, v: VoiceSpec): string[] {
  const errors: string[] = [];
  const positive = (x: number) => Number.isFinite(x) && x > 0;
  if (!positive(v.gain)) errors.push(`${name} gain must be a finite number above 0`);
  if (!positive(v.length)) errors.push(`${name} length must be a finite number above 0`);
  if (v.slide !== undefined && !positive(v.slide)) errors.push(`${name} slide must be a finite number above 0`);
  if (v.attack !== undefined && !(Number.isFinite(v.attack) && v.attack >= 0)) {
    errors.push(`${name} attack must be a finite number, 0 or more`);
  }
  return errors;
}

/**
 * Check a song against the music rules. Returns one message per problem,
 * or `[]` when the song is valid.
 */
export function validateSong(song: Song): string[] {
  const errors: string[] = [];

  if (!(Number.isFinite(song.bpm) && song.bpm > 0)) errors.push('bpm must be a finite number above 0');
  for (const v of PITCHED_VOICES) {
    const spec = song.voices[v];
    if (spec) errors.push(...voiceErrors(v, spec));
  }
  if (song.percGain !== undefined && !(Number.isFinite(song.percGain) && song.percGain > 0)) {
    errors.push('percGain must be a finite number above 0');
  }

  if (song.sections.length < MIN_SECTIONS) errors.push(`has fewer than ${MIN_SECTIONS} sections`);

  const seconds = songDurationSeconds(song);
  if (
    !(
      seconds >= MIN_SONG_SECONDS - DURATION_EPSILON_SEC &&
      seconds <= MAX_SONG_SECONDS + DURATION_EPSILON_SEC
    )
  ) {
    errors.push(`is ${seconds.toFixed(1)} s long (needs ${MIN_SONG_SECONDS}–${MAX_SONG_SECONDS} s)`);
  }

  for (const s of song.sections) {
    const n = s.lead.length;
    if ([s.harmony, s.bass, s.perc].some((line) => line !== undefined && line.length !== n)) {
      errors.push(`section "${s.name}": voice lengths differ`);
    }

    const badMidi = new Set<number>();
    for (const v of PITCHED_VOICES) {
      for (const m of s[v] ?? []) {
        if (m !== 0 && !(m >= MIN_MIDI && m <= MAX_MIDI)) badMidi.add(m);
      }
    }
    for (const m of badMidi) errors.push(`section "${s.name}": midi ${m} out of range`);

    const badPerc = new Set<number>();
    for (const p of s.perc ?? []) {
      if (!(p === 0 || p === 1 || p === 2 || p === 3)) badPerc.add(p);
    }
    for (const p of badPerc) errors.push(`section "${s.name}": perc ${p} invalid`);

    for (const v of ['harmony', 'bass'] as const) {
      if (!song.voices[v] && (s[v] ?? []).some((m) => m !== 0)) {
        errors.push(`section "${s.name}" uses ${v} but the song has no ${v} voice`);
      }
    }
  }

  const contents = song.sections.map(sectionContent);
  const shapes = song.sections.map((s) => melodyShape(s.lead));
  for (let i = 0; i < song.sections.length; i++) {
    for (let j = i + 1; j < song.sections.length; j++) {
      const a = song.sections[i].name;
      const b = song.sections[j].name;
      if (contents[i] === contents[j]) {
        errors.push(`sections "${a}" and "${b}" are identical`);
        continue;
      }
      const si = shapes[i];
      const sj = shapes[j];
      if (si && sj && si.shape === sj.shape && si.first !== sj.first) {
        errors.push(`sections "${a}" and "${b}" have the same melody transposed`);
      }
    }
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

/**
 * A lookahead song player. `start(song)` plays from step 0 (a no-op if that
 * same song object is already playing; a different song replaces it from its
 * top). Every 25 ms it schedules each step due within the next 0.12 s; after a
 * stall it skips ahead to the clock instead of bursting the missed steps.
 * Notes the sink drops (music off) still advance the song. `stop()` also asks
 * the sink to `silence()` notes already scheduled ahead.
 */
export function createSongPlayer(sink: NoteSink): SongPlayer {
  let song: Song | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let stepIndex = 0;
  let nextTime = 0;

  function scheduleStep(s: Song, index: number, time: number, stepDur: number): void {
    const { section, step } = stepAt(s, index);
    for (const v of PITCHED_VOICES) {
      const voice = s.voices[v];
      const midi = section[v]?.[step] ?? 0;
      if (voice && midi !== 0) sink.note(midi, voice, time, voice.length * stepDur);
    }
    const hit = section.perc?.[step] ?? 0;
    if (hit !== 0) sink.perc(hit, time, s.percGain ?? DEFAULT_PERC_GAIN);
  }

  function tick(): void {
    const s = song;
    if (!s) return;
    const now = sink.now();
    if (now === null) return;
    const stepDur = stepSeconds(s);
    const caught = advanceSchedule(nextTime, now, stepDur);
    nextTime = caught.next;
    stepIndex += caught.skipped;
    while (nextTime < now + LOOKAHEAD_SEC) {
      scheduleStep(s, stepIndex, nextTime, stepDur);
      stepIndex++;
      nextTime += stepDur;
    }
  }

  function stop(): void {
    if (timer !== null) clearInterval(timer);
    timer = null;
    song = null;
    sink.silence?.();
  }

  return {
    start(next: Song): void {
      if (song === next && timer !== null) return;
      stop();
      const now = sink.now();
      if (now === null || songSteps(next) === 0 || !(stepSeconds(next) > 0)) return;
      song = next;
      stepIndex = 0;
      nextTime = now + START_DELAY_SEC;
      timer = setInterval(tick, TICK_MS);
      tick();
    },
    stop,
    isPlaying: () => timer !== null,
  };
}
