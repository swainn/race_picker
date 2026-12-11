import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  advanceSchedule,
  createSongPlayer,
  midiToHz,
  songDurationSeconds,
  stepAt,
  stepSeconds,
  validateSong,
  type NoteSink,
  type PercHit,
  type Section,
  type Song,
  type VoiceSpec,
} from './music';

const LEAD: VoiceSpec = { wave: 'square', gain: 0.05, length: 0.85 };
const BASS: VoiceSpec = { wave: 'triangle', gain: 0.1, length: 1.8 };

/** A lead of `steps` steps: a note on every other step, walking a distinct
 *  pattern per `k` (k * j mod 7 — 7 is prime, so every k gives a different
 *  interval sequence starting on midi 60). */
function makeLead(steps: number, k: number): number[] {
  return Array.from({ length: steps }, (_, i) => (i % 2 === 0 ? 60 + (((i / 2) * (k + 1)) % 7) : 0));
}

function makeSection(name: string, steps: number, k: number): Section {
  return {
    name,
    lead: makeLead(steps, k),
    bass: Array.from({ length: steps }, (_, i) => (i % 8 === 0 ? 36 + k : 0)),
    perc: Array.from({ length: steps }, (_, i) => ([3, 1, 2, 1] as PercHit[])[i % 4]),
  };
}

function makeSong(stepsPerSection: number, sectionCount = 4): Song {
  return {
    name: 'Fixture',
    bpm: 120,
    stepsPerBeat: 4,
    voices: { lead: LEAD, bass: BASS },
    sections: Array.from({ length: sectionCount }, (_, k) =>
      makeSection(String.fromCharCode(65 + k), stepsPerSection, k)
    ),
  };
}

describe('song helpers', () => {
  const fixture = makeSong(32); // 4 × 32 steps at 0.125 s

  it('computes step length and song duration', () => {
    expect(stepSeconds(fixture)).toBe(0.125);
    expect(songDurationSeconds(fixture)).toBe(128 * 0.125);
    expect(songDurationSeconds(fixture)).toBe(16);
  });

  it('maps a global step index to its section and step, wrapping', () => {
    expect(stepAt(fixture, 33)).toEqual({ section: fixture.sections[1], step: 1 });
    expect(stepAt(fixture, 128)).toEqual({ section: fixture.sections[0], step: 0 });
    expect(stepAt(fixture, 0)).toEqual({ section: fixture.sections[0], step: 0 });
    expect(stepAt(fixture, 127)).toEqual({ section: fixture.sections[3], step: 31 });
  });

  it('converts midi to Hz', () => {
    expect(midiToHz(69)).toBe(440);
    expect(midiToHz(81)).toBeCloseTo(880, 9);
  });
});

describe('advanceSchedule', () => {
  it('leaves an on-time schedule alone', () => {
    expect(advanceSchedule(10.0, 10.05, 0.125)).toEqual({ next: 10.0, skipped: 0 });
  });

  it('jumps a stalled schedule forward by whole steps to the first step at or after now', () => {
    const r = advanceSchedule(10.0, 12.0, 0.125);
    expect(r.next).toBeGreaterThanOrEqual(12.0);
    expect(r.next - 12.0).toBeLessThanOrEqual(0.125);
    expect(r.skipped).toBe(16);
  });
});

describe('validateSong', () => {
  const valid = () => makeSong(120); // 4 × 120 steps × 0.125 s = 60 s

  it('accepts a valid 60 s song', () => {
    expect(songDurationSeconds(valid())).toBe(60);
    expect(validateSong(valid())).toEqual([]);
  });

  it('rejects fewer than 4 sections', () => {
    const song = makeSong(160, 3); // 3 × 160 × 0.125 = 60 s
    expect(validateSong(song)).toContain('has fewer than 4 sections');
  });

  it.each([
    [440, 110, 4], // 59.99999999999999 s in floating point
    [680, 170, 4], // 60.00000000000001 s
    [450, 100, 3], // 89.99999999999999 s
    [486, 108, 3], // 90.00000000000001 s
  ] as const)('accepts exactly 60 s / 90 s despite float error: %i steps @ bpm %i, spb %i', (steps, bpm, spb) => {
    const base = Math.floor(steps / 4);
    const lengths = [0, 1, 2, 3].map((k) => base + (k < steps % 4 ? 1 : 0));
    const song: Song = {
      ...makeSong(1),
      bpm,
      stepsPerBeat: spb,
      sections: lengths.map((n, k) => makeSection(String.fromCharCode(65 + k), n, k)),
    };
    expect(validateSong(song)).toEqual([]);
  });

  it('rejects a song shorter than 60 s or longer than 90 s', () => {
    expect(validateSong(makeSong(24))).toContain('is 12.0 s long (needs 60–90 s)');
    expect(validateSong(makeSong(200))).toContain('is 100.0 s long (needs 60–90 s)');
  });

  it('rejects voices of different lengths within a section', () => {
    const song = valid();
    song.sections[1].bass = song.sections[1].bass!.slice(0, 100);
    expect(validateSong(song)).toContain('section "B": voice lengths differ');
  });

  it('rejects midi notes outside 24–108', () => {
    const song = valid();
    song.sections[0].lead[0] = 120;
    song.sections[0].bass![0] = 23;
    const errors = validateSong(song);
    expect(errors).toContain('section "A": midi 120 out of range');
    expect(errors).toContain('section "A": midi 23 out of range');
  });

  it('rejects invalid percussion values', () => {
    const song = valid();
    song.sections[0].perc![3] = 5 as PercHit;
    expect(validateSong(song)).toContain('section "A": perc 5 invalid');
  });

  it('rejects two identical sections', () => {
    const song = valid();
    song.sections[1] = { ...structuredClone(song.sections[0]), name: 'A2' };
    expect(validateSong(song)).toContain('sections "A" and "A2" are identical');
  });

  it('rejects two sections whose leads are the same melody transposed', () => {
    const song = valid();
    song.sections[1].lead = song.sections[0].lead.map((m) => (m === 0 ? 0 : m + 2));
    const errors = validateSong(song);
    expect(errors).toContain('sections "A" and "B" have the same melody transposed');
    expect(errors).not.toContain('sections "A" and "B" are identical');
  });

  it('allows the same lead over a different texture', () => {
    const song = valid();
    song.sections[1].lead = [...song.sections[0].lead];
    expect(validateSong(song)).toEqual([]);
  });

  it('rejects harmony in a section when the song has no harmony voice', () => {
    const song = valid();
    song.sections[1].harmony = song.sections[1].lead.map((m) => (m === 0 ? 0 : m - 5));
    expect(validateSong(song)).toContain('section "B" uses harmony but the song has no harmony voice');
  });

  it.each([NaN, Infinity, 0, -120])('rejects a bpm of %s', (bpm) => {
    const song = valid();
    song.bpm = bpm;
    expect(validateSong(song)).toContain('bpm must be a finite number above 0');
  });

  it.each([NaN, Infinity, 0, -1])('rejects a voice gain of %s', (gain) => {
    const song = valid();
    song.voices.lead = { ...LEAD, gain };
    expect(validateSong(song)).toContain('lead gain must be a finite number above 0');
  });

  it.each([NaN, Infinity, 0, -1])('rejects a voice length of %s', (length) => {
    const song = valid();
    song.voices.bass = { ...BASS, length };
    expect(validateSong(song)).toContain('bass length must be a finite number above 0');
  });

  it.each([NaN, Infinity, 0, -1])('rejects a voice slide of %s', (slide) => {
    const song = valid();
    song.voices.lead = { ...LEAD, slide };
    expect(validateSong(song)).toContain('lead slide must be a finite number above 0');
  });

  it.each([NaN, Infinity, -0.01])('rejects a voice attack of %s', (attack) => {
    const song = valid();
    song.voices.lead = { ...LEAD, attack };
    expect(validateSong(song)).toContain('lead attack must be a finite number, 0 or more');
  });

  it('accepts an attack of 0 and a slide below 1', () => {
    const song = valid();
    song.voices.lead = { ...LEAD, attack: 0, slide: 0.99 };
    expect(validateSong(song)).toEqual([]);
  });

  it('checks the harmony voice too', () => {
    const song = valid();
    song.voices.harmony = { ...LEAD, gain: NaN };
    expect(validateSong(song)).toContain('harmony gain must be a finite number above 0');
  });

  it.each([NaN, Infinity, 0, -0.05])('rejects a percGain of %s', (percGain) => {
    const song = valid();
    song.percGain = percGain;
    expect(validateSong(song)).toContain('percGain must be a finite number above 0');
  });
});

describe('createSongPlayer', () => {
  interface NoteCall { midi: number; voice: VoiceSpec; time: number; durSec: number }
  interface PercCall { hit: Exclude<PercHit, 0>; time: number; gain: number }

  let clock: number | null;
  let recording: boolean;
  let notes: NoteCall[];
  let percs: PercCall[];
  let sink: NoteSink;

  /** Advance the audio clock and the fake timers together, one 25 ms tick at a time. */
  function run(seconds: number) {
    const ticks = Math.round(seconds / 0.025);
    for (let i = 0; i < ticks; i++) {
      if (clock !== null) clock += 0.025;
      vi.advanceTimersByTime(25);
    }
  }

  beforeEach(() => {
    vi.useFakeTimers();
    clock = 1;
    recording = true;
    notes = [];
    percs = [];
    sink = {
      now: () => clock,
      note: (midi, voice, time, durSec) => {
        if (recording) notes.push({ midi, voice, time, durSec });
      },
      perc: (hit, time, gain) => {
        if (recording) percs.push({ hit, time, gain });
      },
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** Lead-only song where every step is a note whose value is `base` + its
   *  global step index, so a recorded note identifies its own step. (The
   *  fake sink doesn't care that these run past midi 108.) */
  function leadOnlySong(base = 1000): Song {
    return {
      name: 'Lead only',
      bpm: 120,
      stepsPerBeat: 4,
      voices: { lead: LEAD },
      sections: [0, 1, 2, 3].map((k) => ({
        name: `S${k}`,
        lead: Array.from({ length: 32 }, (_, i) => base + k * 32 + i),
      })),
    };
  }

  it("schedules the first section's lead notes in order at stepSeconds spacing", () => {
    const song = makeSong(32);
    const player = createSongPlayer(sink);
    player.start(song);
    expect(player.isPlaying()).toBe(true);
    run(2);
    const lead = notes.filter((n) => n.voice === LEAD);
    const expected = song.sections[0].lead.filter((m) => m !== 0);
    expect(lead.length).toBeGreaterThanOrEqual(8);
    expect(lead.map((n) => n.midi)).toEqual(expected.slice(0, lead.length));
    for (let i = 1; i < lead.length; i++) {
      // a lead note every other step
      expect(lead[i].time - lead[i - 1].time).toBeCloseTo(2 * stepSeconds(song), 9);
    }
    expect(lead[0].durSec).toBeCloseTo(LEAD.length * stepSeconds(song), 9);
    expect(lead.every((n) => n.time >= 1)).toBe(true);
    // perc and bass are scheduled too
    expect(percs.length).toBeGreaterThan(0);
    expect(notes.some((n) => n.voice === BASS)).toBe(true);
    player.stop();
  });

  it('start(sameSong) while playing does not double notes', () => {
    const song = makeSong(32);
    const once = createSongPlayer(sink);
    once.start(song);
    run(1);
    once.stop();
    const single = notes.map((n) => [n.midi, n.time - 1]);

    clock = 1;
    notes = [];
    const twice = createSongPlayer(sink);
    twice.start(song);
    run(0.5);
    twice.start(song);
    run(0.5);
    twice.stop();
    const doubled = notes.map((n) => [n.midi, n.time - 1]);

    expect(doubled.length).toBe(single.length);
    expect(doubled).toEqual(single);
  });

  it('start(otherSong) replaces the current song from its top', () => {
    const a = leadOnlySong(1000);
    const b = leadOnlySong(2000);
    const player = createSongPlayer(sink);
    player.start(a);
    run(0.5);
    const before = notes.length;
    player.start(b);
    expect(player.isPlaying()).toBe(true);
    run(0.5);
    const after = notes.slice(before);
    expect(after.length).toBeGreaterThan(0);
    expect(after.map((n) => n.midi)).toEqual(b.sections[0].lead.slice(0, after.length));
  });

  it('stop() schedules nothing further and isPlaying() is false', () => {
    const player = createSongPlayer(sink);
    player.start(makeSong(32));
    run(0.5);
    player.stop();
    expect(player.isPlaying()).toBe(false);
    const n = notes.length;
    const p = percs.length;
    run(1);
    expect(notes.length).toBe(n);
    expect(percs.length).toBe(p);
  });

  it('stop() asks the sink to silence what it already scheduled', () => {
    const silence = vi.fn();
    sink.silence = silence;
    const player = createSongPlayer(sink);
    player.start(makeSong(32));
    run(0.5);
    silence.mockClear();
    player.stop();
    expect(silence).toHaveBeenCalledTimes(1);
  });

  it('start(song) after stop() begins again at step 0', () => {
    const song = leadOnlySong();
    const player = createSongPlayer(sink);
    player.start(song);
    run(1);
    expect(notes.length).toBeGreaterThan(3);
    player.stop();
    notes = [];
    player.start(song);
    run(0.5);
    expect(notes.length).toBeGreaterThan(0);
    expect(notes[0].midi).toBe(song.sections[0].lead[0]);
    expect(notes.map((n) => n.midi)).toEqual(song.sections[0].lead.slice(0, notes.length));
  });

  it('keeps advancing when the sink drops notes', () => {
    const song = leadOnlySong();
    const player = createSongPlayer(sink);
    recording = false;
    player.start(song);
    const start = clock!;
    run(2);
    recording = true;
    const resumedAt = clock!;
    run(0.5);
    expect(notes.length).toBeGreaterThan(0);
    const dur = stepSeconds(song);
    const first = notes[0];
    const firstIndex = first.midi - 1000; // global step index of the first heard note
    expect(first.time).toBeGreaterThanOrEqual(resumedAt);
    // the step the clock reached (~2 s = 16 steps in), not step 0
    expect(firstIndex).toBeGreaterThanOrEqual(15);
    // and its time is consistent with an unbroken grid from the start
    const stepZeroTime = first.time - firstIndex * dur;
    expect(stepZeroTime).toBeGreaterThanOrEqual(start - 1e-9);
    expect(stepZeroTime).toBeLessThan(start + dur);
    // later notes carry on step by step
    notes.forEach((n, i) => {
      expect(n.midi).toBe(first.midi + i);
      expect(n.time).toBeCloseTo(first.time + i * dur, 9);
    });
    player.stop();
  });

  it('skips ahead after a stall instead of bursting', () => {
    const player = createSongPlayer(sink);
    player.start(leadOnlySong());
    run(0.25);
    const before = notes.length;
    clock! += 3; // the tab was hidden: clock moved, no timers fired
    vi.advanceTimersByTime(25); // one tick
    const burst = notes.slice(before);
    expect(burst.length).toBeGreaterThan(0);
    expect(burst.length).toBeLessThanOrEqual(2);
    expect(burst.every((n) => n.time >= clock!)).toBe(true);
    // the song skipped ahead with the clock: each note's pitch is its grid slot's
    const dur = stepSeconds(leadOnlySong());
    const stepZeroTime = notes[0].time - (notes[0].midi - 1000) * dur;
    for (const n of burst) {
      expect(n.midi - 1000).toBe(Math.round((n.time - stepZeroTime) / dur) % 128);
    }
    player.stop();
  });

  it('does nothing when sink.now() is null', () => {
    clock = null;
    const player = createSongPlayer(sink);
    player.start(makeSong(32));
    run(1);
    expect(notes).toEqual([]);
    expect(percs).toEqual([]);
    expect(player.isPlaying()).toBe(false);
  });
});
