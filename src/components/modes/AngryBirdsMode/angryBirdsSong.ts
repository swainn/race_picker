/**
 * Angry Birds' song: a jaunty E minor march, about 77 s before it repeats.
 * The A section's first bar is the mode's old 16-step loop.
 *
 * One step is a 16th note at 150 BPM (100 ms): 4 steps a beat, 16 steps a
 * bar, one bar per line below. A square lead carries the tune in E4–E5 (the
 * old loop's register), a triangle bass plays roots and fifths around
 * E2–B2 (the old loop's), a short square on the second voice stabs chord
 * tones, and a snare/kick/hat march keeps time.
 *
 * Intro 2 · A 8 · A′ 8 · B 8 · C 6 · A² 8 · Bridge 4 · Outro 4
 * = 48 bars = 768 steps × 0.1 s = 76.8 s.
 */
import type { PercHit, Song } from '../../../utils/music';

/** Join bars (16 steps each) into one section line. */
function cat<T extends number>(...bars: T[][]): T[] {
  return bars.flat();
}

const REST: number[] = new Array<number>(16).fill(0);
const NO_PERC: PercHit[] = new Array<PercHit>(16).fill(0);

/** Bass: root and fifth on every other 16th. */
function pump(root: number, fifth: number): number[] {
  return [root, 0, fifth, 0, root, 0, fifth, 0, root, 0, fifth, 0, root, 0, fifth, 0];
}

/** Bass: four quarter notes. */
function walk(a: number, b: number, c: number, d: number): number[] {
  return [a, 0, 0, 0, b, 0, 0, 0, c, 0, 0, 0, d, 0, 0, 0];
}

/** Bass: a root on beat 1 and a fifth on beat 3. */
function hold(root: number, fifth: number): number[] {
  return [root, 0, 0, 0, 0, 0, 0, 0, fifth, 0, 0, 0, 0, 0, 0, 0];
}

/** Bass: a rolled triad in eighths. */
function roll(a: number, b: number, c: number): number[] {
  return [a, 0, b, 0, c, 0, b, 0, a, 0, b, 0, c, 0, b, 0];
}

/** Harmony: one chord tone on every off-beat eighth. */
function offbeat(n: number): number[] {
  return [0, 0, n, 0, 0, 0, n, 0, 0, 0, n, 0, 0, 0, n, 0];
}

/** Harmony: one chord tone on every beat. */
function beats(n: number): number[] {
  return [n, 0, 0, 0, n, 0, 0, 0, n, 0, 0, 0, n, 0, 0, 0];
}

/** Percussion: kick on 1 and 3, snare on 2 and 4, hats between. */
const MARCH: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0];
/** Percussion: the march with an extra kick leading into beat 4. */
const MARCH_PUSH: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 3, 0, 2, 0, 1, 0];
/** Percussion: hats on every beat. */
const TICKS: PercHit[] = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
/** Percussion: a snare roll into the next section. */
const ROLL: PercHit[] = [0, 0, 0, 0, 2, 0, 0, 0, 2, 0, 2, 0, 2, 2, 2, 2];

export const ANGRY_BIRDS_SONG: Song = {
  name: 'Angry Birds march',
  bpm: 150,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.04, length: 0.8, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.018, length: 0.6, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.07, length: 1.7, attack: 0.01 },
  },
  percGain: 0.03,
  sections: [
    {
      // Em, B7. The march warming up: a rising arpeggio over hats and a roll.
      name: 'Intro',
      lead: cat(
        [64, 0, 0, 0, 67, 0, 0, 0, 71, 0, 0, 0, 67, 0, 0, 0], // Em
        [66, 0, 0, 0, 69, 0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0] //   B7
      ),
      perc: cat(TICKS, ROLL),
    },
    {
      // Em | D | G, Em, C, B7, Em, D, Am | B7, Em. The old loop, then the
      // answer; lead, bass and the full march.
      name: 'A',
      lead: cat(
        [64, 0, 64, 66, 67, 0, 66, 64, 62, 0, 64, 0, 59, 0, 0, 0], // the old loop
        [64, 0, 64, 66, 67, 0, 69, 67, 66, 0, 64, 0, 71, 0, 0, 0], // Em
        [72, 0, 72, 71, 69, 0, 67, 0, 69, 0, 71, 0, 67, 0, 0, 0], //  C
        [66, 0, 69, 0, 71, 0, 69, 66, 63, 0, 66, 0, 71, 0, 0, 0], //  B7
        [64, 0, 64, 66, 67, 0, 71, 67, 69, 0, 67, 0, 64, 0, 0, 0], // Em
        [66, 0, 66, 67, 69, 0, 67, 66, 62, 0, 66, 0, 69, 0, 0, 0], // D
        [69, 0, 72, 0, 71, 0, 69, 0, 67, 0, 66, 0, 63, 0, 66, 0], //  Am, B7
        [64, 0, 0, 0, 67, 0, 71, 0, 64, 0, 0, 0, 0, 0, 0, 0] //       Em
      ),
      bass: cat(
        [40, 0, 47, 0, 40, 0, 47, 0, 38, 0, 45, 0, 43, 0, 43, 0], // the old loop's bass
        pump(40, 47), //                                              Em
        pump(48, 43), //                                              C
        pump(47, 42), //                                              B7
        pump(40, 47), //                                              Em
        pump(38, 45), //                                              D
        [45, 0, 40, 0, 45, 0, 40, 0, 47, 0, 42, 0, 47, 0, 42, 0], //  Am, B7
        hold(40, 47) //                                               Em
      ),
      perc: cat(MARCH, MARCH, MARCH, MARCH, MARCH, MARCH, MARCH, ROLL),
    },
    {
      // Em, C, D, B7, Em, Am, D | B7, Em. The tune up high in 3-3-2 syncopation,
      // chord stabs on the off-beats, the bass walking quarter notes.
      name: 'A′',
      lead: cat(
        [71, 0, 0, 71, 0, 0, 69, 0, 67, 0, 0, 64, 0, 0, 67, 0], // Em
        [72, 0, 0, 72, 0, 0, 71, 0, 67, 0, 0, 64, 0, 0, 60, 0], // C
        [74, 0, 0, 74, 0, 0, 72, 0, 69, 0, 0, 66, 0, 0, 69, 0], // D
        [71, 0, 0, 69, 0, 0, 66, 0, 63, 0, 66, 0, 69, 0, 71, 0], // B7
        [76, 0, 0, 74, 0, 0, 71, 0, 67, 0, 0, 71, 0, 0, 74, 0], // Em
        [72, 0, 0, 71, 0, 0, 69, 0, 72, 0, 0, 76, 0, 0, 72, 0], // Am
        [74, 0, 71, 0, 69, 0, 66, 0, 71, 0, 69, 0, 66, 0, 63, 0], // D, B7
        [64, 0, 67, 0, 71, 0, 76, 0, 71, 0, 0, 0, 64, 0, 0, 0] //   Em
      ),
      harmony: cat(
        offbeat(67), // Em
        offbeat(64), // C
        offbeat(66), // D
        offbeat(63), // B7
        offbeat(67), // Em
        offbeat(64), // Am
        [0, 0, 66, 0, 0, 0, 66, 0, 0, 0, 63, 0, 0, 0, 63, 0], // D, B7
        [0, 0, 67, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 0, 0] //    Em
      ),
      bass: cat(
        walk(40, 43, 47, 43), // Em
        walk(48, 52, 55, 52), // C
        walk(38, 42, 45, 42), // D
        walk(47, 51, 54, 51), // B7
        walk(40, 43, 47, 43), // Em
        walk(45, 48, 52, 48), // Am
        walk(38, 45, 47, 54), // D, B7
        hold(40, 47) //          Em
      ),
      perc: cat(MARCH_PUSH, MARCH_PUSH, MARCH_PUSH, MARCH_PUSH, MARCH_PUSH, MARCH_PUSH, MARCH_PUSH, ROLL),
    },
    {
      // G, D, Em, C, G, D, Am, B7. The relative major: long arching notes, the
      // harmony and the snare drop out and the bass stretches to two a bar.
      name: 'B',
      lead: cat(
        [67, 0, 0, 0, 71, 0, 0, 0, 74, 0, 0, 0, 71, 0, 67, 0], // G
        [69, 0, 0, 0, 74, 0, 0, 0, 78, 0, 76, 0, 74, 0, 0, 0], // D
        [76, 0, 0, 0, 71, 0, 0, 0, 67, 0, 71, 0, 74, 0, 0, 0], // Em
        [72, 0, 0, 0, 76, 0, 0, 0, 79, 0, 0, 0, 76, 0, 72, 0], // C
        [74, 0, 0, 0, 71, 0, 0, 0, 67, 0, 0, 0, 71, 0, 74, 0], // G
        [74, 0, 0, 0, 69, 0, 0, 0, 66, 0, 69, 0, 74, 0, 0, 0], // D
        [72, 0, 0, 0, 69, 0, 0, 0, 64, 0, 0, 0, 69, 0, 72, 0], // Am
        [71, 0, 0, 0, 66, 0, 0, 0, 63, 0, 66, 0, 69, 0, 0, 0] //  B7
      ),
      bass: cat(
        hold(43, 50), // G
        hold(38, 45), // D
        hold(40, 47), // Em
        hold(36, 43), // C
        hold(43, 50), // G
        hold(38, 45), // D
        hold(45, 52), // Am
        hold(47, 54) //  B7
      ),
      perc: cat(TICKS, TICKS, TICKS, TICKS, TICKS, TICKS, TICKS, TICKS),
    },
    {
      // Em, Em, Am, Am, B7, B7. A breakdown: the lead calls and the second
      // voice answers over silence, then the bass and a snare build re-enter.
      name: 'C',
      lead: cat(
        [76, 0, 71, 0, 76, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // Em
        [74, 0, 71, 0, 74, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // Em
        [72, 0, 69, 0, 72, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // Am
        [71, 0, 69, 0, 71, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // Am
        [66, 0, 69, 0, 71, 0, 69, 0, 66, 0, 69, 0, 71, 0, 69, 0], // B7
        [71, 0, 0, 71, 0, 0, 71, 0, 71, 0, 71, 0, 71, 71, 75, 76] // B7, into the march
      ),
      harmony: cat(
        [0, 0, 0, 0, 0, 0, 0, 0, 71, 0, 67, 0, 71, 0, 0, 0], // Em
        [0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 66, 0, 69, 0, 0, 0], // Em
        [0, 0, 0, 0, 0, 0, 0, 0, 76, 0, 72, 0, 76, 0, 0, 0], // Am
        [0, 0, 0, 0, 0, 0, 0, 0, 74, 0, 71, 0, 74, 0, 0, 0], // Am
        REST, //                                                B7
        REST //                                                 B7
      ),
      bass: cat(REST, REST, REST, REST, pump(47, 42), pump(47, 42)),
      perc: cat(NO_PERC, NO_PERC, NO_PERC, NO_PERC, TICKS, ROLL),
    },
    {
      // Em | D | G, Em, C, D, Em, Am, B7, Em. The old loop's bar returns, then
      // wider leaps through the whole range; stabs on every beat, the march
      // pushing into beat 4.
      name: 'A²',
      lead: cat(
        [64, 0, 64, 66, 67, 0, 66, 64, 62, 0, 64, 0, 59, 0, 0, 0], // the old loop
        [64, 0, 66, 67, 71, 0, 0, 69, 67, 0, 66, 0, 64, 0, 0, 0], //  Em
        [72, 0, 71, 72, 76, 0, 74, 72, 71, 0, 69, 0, 67, 0, 0, 0], //  C
        [74, 0, 74, 72, 69, 0, 66, 0, 69, 0, 74, 0, 78, 0, 0, 0], //   D
        [76, 0, 74, 76, 79, 0, 76, 74, 71, 0, 67, 0, 71, 0, 0, 0], //  Em
        [72, 0, 76, 0, 72, 0, 69, 0, 71, 0, 72, 0, 76, 0, 0, 0], //    Am
        [75, 0, 71, 0, 66, 0, 71, 0, 75, 0, 78, 0, 75, 0, 71, 0], //   B7
        [76, 0, 71, 0, 67, 0, 71, 0, 64, 0, 0, 0, 0, 0, 0, 0] //       Em
      ),
      harmony: cat(
        beats(67), // Em
        beats(67), // Em
        beats(64), // C
        beats(66), // D
        beats(67), // Em
        beats(64), // Am
        beats(63), // B7
        [67, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] // Em
      ),
      bass: cat(
        [40, 0, 47, 0, 40, 0, 47, 0, 38, 0, 45, 0, 43, 0, 43, 0], // the old loop's bass
        pump(40, 47), // Em
        pump(48, 43), // C
        pump(38, 45), // D
        pump(40, 47), // Em
        pump(45, 40), // Am
        pump(47, 42), // B7
        hold(40, 47) //  Em
      ),
      perc: cat(MARCH, MARCH_PUSH, MARCH_PUSH, MARCH_PUSH, MARCH_PUSH, MARCH_PUSH, MARCH_PUSH, ROLL),
    },
    {
      // C, Am, D, B7. A half-time pause: high notes hung over rolled triads
      // in eighths, kick only on 1 and 3.
      name: 'Bridge',
      lead: cat(
        [79, 0, 0, 0, 0, 0, 76, 0, 72, 0, 0, 0, 0, 0, 76, 0], // C
        [81, 0, 0, 0, 0, 0, 76, 0, 72, 0, 0, 0, 0, 0, 69, 0], // Am
        [78, 0, 0, 0, 0, 0, 74, 0, 69, 0, 0, 0, 0, 0, 74, 0], // D
        [75, 0, 0, 0, 78, 0, 0, 0, 71, 0, 0, 0, 66, 0, 0, 0] //  B7
      ),
      bass: cat(
        roll(48, 52, 55), // C
        roll(45, 48, 52), // Am
        roll(38, 42, 45), // D
        roll(47, 51, 54) //  B7
      ),
      perc: cat(
        [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0],
        [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0],
        [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0],
        ROLL
      ),
    },
    {
      // Em, C, B7, Em. The tune slows to half speed and the march falls away,
      // landing on B3 to lead back into the intro.
      name: 'Outro',
      lead: cat(
        [64, 0, 0, 0, 66, 0, 67, 0, 66, 0, 64, 0, 62, 0, 0, 0], // Em
        [67, 0, 0, 0, 69, 0, 71, 0, 69, 0, 67, 0, 64, 0, 0, 0], // C
        [66, 0, 0, 0, 69, 0, 71, 0, 69, 0, 66, 0, 63, 0, 0, 0], // B7
        [64, 0, 0, 0, 0, 0, 0, 0, 59, 0, 0, 0, 0, 0, 0, 0] //     Em
      ),
      bass: cat(
        hold(40, 47), // Em
        hold(48, 43), // C
        hold(47, 42), // B7
        hold(40, 0) //   Em
      ),
      perc: cat(
        TICKS,
        TICKS,
        [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
        NO_PERC
      ),
    },
  ],
};
