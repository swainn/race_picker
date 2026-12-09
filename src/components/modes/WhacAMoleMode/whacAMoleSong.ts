/**
 * Whac-a-Mole's song: a bouncy fairground tune in C major, about 74 s before
 * it repeats. The A section's first bar is the mode's old 16-step loop.
 *
 * One step is a 16th note at 142 BPM (about 106 ms): 4 steps a beat, 16 steps
 * a bar, one bar per line below. A square "organ" lead carries the tune in
 * C5-C6 (the old loop's register), a triangle bass plays oom-pah roots and
 * fifths around C2-C3 (the old loop's), a quiet square on the second voice
 * stabs chord tones, and a light kick/snare/hat polka keeps time.
 *
 * Intro 2 · A 8 · A' 8 · B 8 · C 6 · A2 8 · Bridge 4
 * = 44 bars = 704 steps x 0.10563 s = 74.4 s.
 */
import type { PercHit, Song } from '../../../utils/music';

/** Join bars (16 steps each) into one section line. */
function cat<T extends number>(...bars: T[][]): T[] {
  return bars.flat();
}

const REST: number[] = new Array<number>(16).fill(0);
const NO_PERC: PercHit[] = new Array<PercHit>(16).fill(0);

/** Bass: root and fifth on every other 16th (oom-pah). */
function pump(root: number, fifth: number): number[] {
  return [root, 0, fifth, 0, root, 0, fifth, 0, root, 0, fifth, 0, root, 0, fifth, 0];
}

/** Bass: root and fifth pumping for half a bar each of two chords. */
function split(r1: number, f1: number, r2: number, f2: number): number[] {
  return [r1, 0, f1, 0, r1, 0, f1, 0, r2, 0, f2, 0, r2, 0, f2, 0];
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

/** Percussion: a polka, kick on 1 and 3, snare on 2 and 4. */
const POLKA: PercHit[] = [3, 0, 0, 0, 2, 0, 0, 0, 3, 0, 0, 0, 2, 0, 0, 2];
/** Percussion: the polka with off-beat hats between. */
const POLKA_HATS: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 1];
/** Percussion: hats on every beat. */
const TICKS: PercHit[] = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
/** Percussion: a snare roll into the next section. */
const ROLL: PercHit[] = [0, 0, 0, 0, 2, 0, 0, 0, 2, 0, 2, 0, 2, 2, 2, 2];
/** Percussion: kick on 1 and 3 only. */
const KICKS: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0];

export const WHAC_A_MOLE_SONG: Song = {
  name: 'Whac-a-Mole carnival',
  bpm: 142,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.04, length: 0.8, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.018, length: 0.6, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.07, length: 1.7, attack: 0.01 },
  },
  percGain: 0.025,
  sections: [
    {
      // C, G. The booth warming up: a rising arpeggio over hats.
      name: 'Intro',
      lead: cat(
        [72, 0, 0, 0, 76, 0, 0, 0, 79, 0, 0, 0, 76, 0, 0, 0], // C
        [71, 0, 0, 0, 74, 0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 0] //   G
      ),
      bass: cat(hold(36, 43), hold(43, 50)),
      perc: cat(TICKS, TICKS),
    },
    {
      // C-Dm-F | C-G7 | F-C | G | Am | Dm | G | C. The old loop, then the
      // answer; lead, bass and the polka.
      name: 'A',
      lead: cat(
        [72, 0, 76, 0, 79, 76, 72, 0, 74, 0, 77, 0, 81, 0, 77, 0], // the old loop
        [72, 0, 76, 0, 79, 76, 72, 0, 71, 0, 74, 0, 77, 0, 74, 0], // C, G7
        [77, 0, 81, 0, 84, 81, 77, 0, 76, 0, 79, 0, 72, 0, 76, 0], // F, C
        [74, 0, 71, 0, 67, 0, 71, 0, 74, 0, 79, 0, 77, 0, 74, 0], // G
        [69, 0, 72, 0, 76, 72, 69, 0, 72, 0, 76, 0, 81, 0, 76, 0], // Am
        [74, 0, 77, 0, 81, 77, 74, 0, 77, 0, 81, 0, 84, 0, 81, 0], // Dm
        [79, 0, 77, 0, 74, 0, 71, 0, 74, 0, 77, 0, 79, 0, 71, 0], // G
        [72, 0, 0, 76, 0, 0, 79, 0, 76, 0, 72, 0, 0, 0, 0, 0] //    C
      ),
      bass: cat(
        [36, 0, 43, 0, 36, 0, 43, 0, 38, 0, 45, 0, 41, 0, 48, 0], // the old loop's bass
        split(36, 43, 43, 50), //                                      C, G7
        split(41, 48, 36, 43), //                                      F, C
        pump(43, 50), //                                               G
        pump(45, 52), //                                               Am
        pump(38, 45), //                                               Dm
        pump(43, 50), //                                               G
        hold(36, 43) //                                                C
      ),
      perc: cat(POLKA, POLKA, POLKA, POLKA, POLKA, POLKA, POLKA, ROLL),
    },
    {
      // C, F, G, C, Am, Dm, G, C. The tune up high in 3-3-2 syncopation,
      // chord stabs on the off-beats, the bass walking quarter notes.
      name: "A'",
      lead: cat(
        [76, 0, 0, 76, 0, 0, 79, 0, 84, 0, 0, 79, 0, 0, 76, 0], // C
        [77, 0, 0, 77, 0, 0, 81, 0, 84, 0, 0, 81, 0, 0, 77, 0], // F
        [74, 0, 0, 74, 0, 0, 79, 0, 83, 0, 0, 79, 0, 0, 74, 0], // G
        [72, 0, 76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 76, 0, 72, 0], // C
        [81, 0, 0, 81, 0, 0, 76, 0, 72, 0, 0, 76, 0, 0, 81, 0], // Am
        [77, 0, 0, 77, 0, 0, 74, 0, 69, 0, 0, 74, 0, 0, 77, 0], // Dm
        [79, 0, 0, 74, 0, 0, 71, 0, 74, 0, 79, 0, 83, 0, 79, 0], // G
        [84, 0, 79, 0, 76, 0, 72, 0, 67, 0, 0, 0, 72, 0, 0, 0] //   C
      ),
      harmony: cat(
        offbeat(64), // C
        offbeat(69), // F
        offbeat(67), // G
        offbeat(64), // C
        offbeat(64), // Am
        offbeat(65), // Dm
        offbeat(67), // G
        [0, 0, 64, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0, 0, 0] // C
      ),
      bass: cat(
        walk(36, 40, 43, 40), // C
        walk(41, 45, 48, 45), // F
        walk(43, 47, 50, 47), // G
        walk(36, 40, 43, 40), // C
        walk(45, 48, 52, 48), // Am
        walk(38, 41, 45, 41), // Dm
        walk(43, 47, 50, 47), // G
        hold(36, 43) //          C
      ),
      perc: cat(POLKA_HATS, POLKA_HATS, POLKA_HATS, POLKA_HATS, POLKA_HATS, POLKA_HATS, POLKA_HATS, ROLL),
    },
    {
      // F, G, Am, Em, F, Dm, G, G. A slow carousel turn: long arching notes,
      // the harmony and snare drop out and the bass stretches to two a bar.
      name: 'B',
      lead: cat(
        [77, 0, 0, 0, 81, 0, 0, 0, 84, 0, 0, 0, 81, 0, 77, 0], // F
        [79, 0, 0, 0, 83, 0, 0, 0, 86, 0, 84, 0, 83, 0, 0, 0], // G
        [81, 0, 0, 0, 76, 0, 0, 0, 72, 0, 76, 0, 81, 0, 0, 0], // Am
        [79, 0, 0, 0, 76, 0, 0, 0, 71, 0, 76, 0, 79, 0, 0, 0], // Em
        [77, 0, 0, 0, 72, 0, 0, 0, 77, 0, 81, 0, 84, 0, 0, 0], // F
        [81, 0, 0, 0, 77, 0, 0, 0, 74, 0, 77, 0, 81, 0, 0, 0], // Dm
        [83, 0, 0, 0, 79, 0, 0, 0, 74, 0, 79, 0, 83, 0, 79, 0], // G
        [77, 0, 0, 0, 74, 0, 0, 0, 71, 0, 74, 0, 77, 0, 0, 0] //  G7
      ),
      bass: cat(
        hold(41, 48), // F
        hold(43, 50), // G
        hold(45, 52), // Am
        hold(40, 47), // Em
        hold(41, 48), // F
        hold(38, 45), // Dm
        hold(43, 50), // G
        hold(43, 50) //  G7
      ),
      perc: cat(TICKS, TICKS, TICKS, TICKS, TICKS, TICKS, TICKS, ROLL),
    },
    {
      // C, C, Am, Am, G, G. A breakdown: the lead calls and the second voice
      // answers over silence, then the bass and a snare build re-enter.
      name: 'C',
      lead: cat(
        [84, 0, 79, 0, 84, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // C
        [84, 0, 76, 0, 84, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // C
        [81, 0, 76, 0, 81, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // Am
        [81, 0, 72, 0, 81, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // Am
        [71, 0, 74, 0, 79, 0, 74, 0, 71, 0, 74, 0, 79, 0, 74, 0], // G
        [79, 0, 0, 79, 0, 0, 79, 0, 79, 0, 79, 0, 79, 79, 83, 84] // G, into the polka
      ),
      harmony: cat(
        [0, 0, 0, 0, 0, 0, 0, 0, 76, 0, 72, 0, 76, 0, 0, 0], // C
        [0, 0, 0, 0, 0, 0, 0, 0, 72, 0, 67, 0, 72, 0, 0, 0], // C
        [0, 0, 0, 0, 0, 0, 0, 0, 72, 0, 69, 0, 72, 0, 0, 0], // Am
        [0, 0, 0, 0, 0, 0, 0, 0, 76, 0, 72, 0, 76, 0, 0, 0], // Am
        REST, //                                                G
        REST //                                                 G
      ),
      bass: cat(REST, REST, REST, REST, pump(43, 50), pump(43, 50)),
      perc: cat(NO_PERC, NO_PERC, NO_PERC, NO_PERC, TICKS, ROLL),
    },
    {
      // C-Dm-F | C | F | G | Am | Dm | G | C. The old loop's bar returns, then
      // wider leaps; stabs on every beat, the polka with hats.
      name: 'A2',
      lead: cat(
        [72, 0, 76, 0, 79, 76, 72, 0, 74, 0, 77, 0, 81, 0, 77, 0], // the old loop
        [76, 0, 72, 0, 79, 0, 76, 0, 84, 0, 79, 0, 76, 0, 72, 0], // C
        [81, 0, 77, 81, 84, 0, 81, 77, 72, 0, 77, 0, 81, 0, 0, 0], // F
        [83, 0, 79, 83, 86, 0, 83, 79, 74, 0, 79, 0, 83, 0, 0, 0], // G
        [84, 0, 81, 84, 88, 0, 84, 81, 76, 0, 81, 0, 84, 0, 0, 0], // Am
        [81, 0, 77, 0, 74, 0, 77, 0, 81, 0, 84, 0, 86, 0, 81, 0], // Dm
        [79, 0, 83, 0, 86, 0, 83, 0, 79, 0, 74, 0, 71, 0, 74, 0], // G
        [79, 0, 0, 0, 76, 0, 0, 0, 72, 0, 76, 0, 72, 0, 0, 0] //    C
      ),
      harmony: cat(
        [64, 0, 0, 0, 64, 0, 0, 0, 65, 0, 0, 0, 69, 0, 0, 0], // C, Dm, F
        beats(64), // C
        beats(69), // F
        beats(67), // G
        beats(64), // Am
        beats(65), // Dm
        beats(62), // G
        [64, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] // C
      ),
      bass: cat(
        [36, 0, 43, 0, 36, 0, 43, 0, 38, 0, 45, 0, 41, 0, 48, 0], // the old loop's bass
        pump(36, 43), //                                              C
        pump(41, 48), //                                              F
        pump(43, 50), //                                              G
        pump(45, 52), //                                              Am
        pump(38, 45), //                                              Dm
        [43, 0, 50, 0, 43, 0, 50, 0, 43, 0, 47, 0, 50, 0, 53, 0], //  G7
        hold(36, 43) //                                               C
      ),
      perc: cat(POLKA, POLKA_HATS, POLKA_HATS, POLKA_HATS, POLKA_HATS, POLKA_HATS, POLKA_HATS, ROLL),
    },
    {
      // C, Am, F, G. A half-time pause: high notes hung over rolled triads in
      // eighths, kick only on 1 and 3.
      name: 'Bridge',
      lead: cat(
        [84, 0, 0, 0, 0, 0, 79, 0, 76, 0, 0, 0, 0, 0, 79, 0], // C
        [81, 0, 0, 0, 0, 0, 76, 0, 72, 0, 0, 0, 0, 0, 76, 0], // Am
        [81, 0, 0, 0, 0, 0, 77, 0, 72, 0, 0, 0, 0, 0, 77, 0], // F
        [83, 0, 0, 0, 79, 0, 0, 0, 74, 0, 0, 0, 71, 0, 0, 0] //  G
      ),
      bass: cat(
        roll(36, 40, 43), // C
        roll(45, 48, 52), // Am
        roll(41, 45, 48), // F
        roll(43, 47, 50) //  G
      ),
      perc: cat(KICKS, KICKS, KICKS, ROLL),
    },
  ],
};
