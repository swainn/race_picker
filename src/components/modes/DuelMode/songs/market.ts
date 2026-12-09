/**
 * Market's song: a quick, haggling A minor bazaar tune at 148 bpm, about 65 s
 * before it repeats. The A section's first bar is the stage's old 16-step
 * loop, note for note (A minor, then F and G; the bass pumps A, then F, G).
 *
 * One step is a 16th (101 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in C5-G6 (mostly E5-G6; the peak reaches G6,
 * five semitones above the old top note) over a triangle bass in E2-C3, as the old loop had
 * (E major and C reach a few semitones beyond it). Every note is a short blip.
 *
 * Intro 2 bars · A 8 · B 8 · Bridge 4 · C 8 · A² 8 · Coda 2
 * = 40 bars = 640 steps × 0.10135 s = 64.9 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

/** Half a bar of bass in the old loop's rhythm: root, root, rest, root, rest, root, root, rest. */
function m(root: number): number[] {
  return [root, root, 0, root, 0, root, root, 0];
}

/** A quarter bar of the same rhythm. */
function q(root: number): number[] {
  return [root, root, 0, root];
}

/** Half a bar of bass: the root on every other step. */
function pm(root: number): number[] {
  return [root, 0, root, 0, root, 0, root, 0];
}

/** Half a bar of bass: the root on steps 0, 4 and 6. */
function po(root: number): number[] {
  return [root, 0, 0, 0, root, 0, root, 0];
}

/** Half a bar of chord blips on steps 1 and 4, between the lead's notes. */
function pair(a: number, b: number): number[] {
  return [0, a, 0, 0, b, 0, 0, 0];
}

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** The shared hat on every even step. */
const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** Kick on beats 1 and 3, snare on 2 and 4, hats between. */
const GROOVE: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0];
/** Half-time: kick on beat 1, snare on beat 3, hats between. */
const HALF: PercHit[] = [3, 0, 1, 0, 1, 0, 1, 0, 2, 0, 1, 0, 1, 0, 2, 1];
/** A driving bar: kick and snare with a hat pair before each. */
const DRIVE: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 1, 3, 0, 1, 0, 2, 0, 1, 1];
/** Kick, snare and a roll that fills the bar. */
const CLOSE: PercHit[] = [3, 0, 0, 0, 2, 0, 2, 0, 3, 0, 2, 2, 2, 2, 2, 2];
/** A hat on each beat. */
const BEATS: PercHit[] = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
/** A kick, a snare tap and a short roll. */
const FILL: PercHit[] = [3, 0, 0, 0, 2, 0, 0, 0, 3, 0, 0, 0, 2, 0, 2, 2];

const INTRO_LEAD = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 79, 0, 0, //  Am  (a two-note call at the end of the bar)
  81, 0, 0, 0, 76, 0, 0, 0, 81, 0, 79, 0, 76, 0, 0, 0, // Am (the call, answered)
];

const A_LEAD = [
  81, 79, 81, 84, 81, 79, 76, 79, 81, 79, 81, 84, 86, 84, 81, 79, //  Am F G   (the old loop)
  76, 79, 81, 79, 76, 79, 81, 84, 84, 81, 77, 81, 83, 79, 74, 79, // Am F G
  81, 84, 81, 79, 76, 79, 81, 79, 83, 80, 76, 80, 83, 86, 83, 80, // Am E
  84, 79, 76, 79, 84, 86, 84, 79, 83, 79, 74, 79, 83, 86, 83, 79, // C G
  84, 81, 76, 81, 84, 86, 84, 81, 81, 79, 76, 79, 81, 84, 81, 79, // Am Am
  77, 81, 84, 81, 77, 81, 84, 86, 79, 83, 86, 83, 79, 83, 86, 83, // F G
  86, 84, 81, 84, 86, 84, 81, 76, 83, 80, 76, 80, 83, 80, 76, 0, //  Am E
  77, 81, 84, 81, 79, 83, 86, 83, 81, 0, 0, 81, 0, 0, 0, 0, //       F G Am
];

const B_LEAD = [
  84, 0, 81, 84, 0, 89, 84, 0, 83, 0, 79, 83, 0, 86, 83, 0, //  F G   (a charleston rhythm: steps 0, 2, 3, 5, 6)
  81, 0, 76, 81, 0, 84, 88, 0, 88, 0, 84, 88, 0, 81, 76, 0, //  Am Am
  77, 0, 81, 84, 0, 81, 77, 0, 86, 0, 83, 79, 0, 83, 86, 0, //  F G
  84, 0, 81, 76, 0, 81, 84, 0, 83, 0, 80, 76, 0, 80, 83, 0, //  Am E
  88, 0, 84, 79, 0, 84, 88, 0, 79, 0, 83, 86, 0, 91, 86, 0, //  C G
  89, 0, 84, 81, 0, 77, 81, 0, 76, 0, 80, 83, 0, 88, 83, 0, //  F E
  81, 0, 84, 88, 0, 84, 81, 0, 83, 0, 86, 83, 0, 79, 83, 0, //  Am G
  77, 0, 81, 84, 0, 81, 84, 0, 86, 0, 83, 0, 79, 0, 0, 0, //   F G
];

const BRIDGE_LEAD = [
  81, 81, 0, 0, 81, 81, 0, 0, 79, 79, 0, 0, 76, 76, 0, 0, //  Am  (stuttered pairs, then a drop)
  77, 77, 0, 0, 81, 81, 0, 0, 84, 84, 0, 0, 81, 81, 0, 0, //  F
  79, 79, 79, 0, 83, 83, 83, 0, 86, 86, 0, 0, 83, 0, 79, 0, // G
  83, 0, 80, 0, 0, 83, 0, 0, 80, 0, 83, 0, 0, 88, 0, 88, //  E
];

const C_LEAD = [
  84, 0, 79, 0, 76, 0, 79, 84, 86, 0, 83, 0, 79, 0, 83, 86, //  C G   (blips on steps 0, 2, 4, 6, 7)
  88, 0, 84, 0, 81, 0, 84, 88, 84, 0, 81, 0, 77, 0, 81, 84, //  Am F
  79, 79, 79, 0, 84, 84, 84, 0, 83, 83, 83, 0, 86, 86, 86, 0, // C G (repeated notes in threes)
  89, 0, 0, 0, 84, 0, 0, 0, 88, 0, 0, 0, 83, 0, 80, 0, //        F E
  72, 74, 76, 77, 79, 81, 83, 84, 79, 81, 83, 84, 86, 88, 89, 91, // Am G (a run up in 16ths)
  89, 89, 0, 86, 86, 0, 84, 84, 86, 86, 0, 83, 83, 0, 79, 79, //  F G
  84, 88, 91, 88, 84, 0, 0, 0, 81, 0, 84, 0, 88, 0, 84, 81, //    C Am
  84, 0, 81, 0, 77, 0, 0, 0, 83, 0, 0, 0, 79, 0, 0, 0, //          F G
];

const A2_LEAD = [
  81, 79, 81, 84, 81, 79, 76, 79, 81, 79, 81, 84, 86, 84, 81, 79, //  Am F G   (the old loop again)
  76, 81, 84, 81, 76, 81, 84, 88, 84, 81, 77, 81, 83, 79, 74, 79, // Am F G
  88, 0, 84, 0, 81, 0, 76, 0, 81, 0, 76, 0, 72, 0, 76, 0, //          Am Am  (falling)
  77, 81, 84, 81, 77, 81, 84, 89, 86, 83, 79, 83, 86, 83, 79, 74, // F G
  81, 79, 76, 79, 81, 84, 81, 79, 83, 80, 76, 80, 83, 80, 76, 0, //  Am E
  84, 0, 81, 0, 77, 0, 81, 0, 79, 0, 83, 0, 86, 0, 83, 0, //          F G
  84, 79, 76, 79, 86, 83, 79, 83, 81, 84, 88, 84, 81, 79, 76, 79, // C G Am
  84, 81, 77, 81, 86, 83, 79, 83, 81, 0, 0, 0, 76, 0, 0, 0, //       F G Am
];

const CODA_LEAD = [
  76, 0, 81, 0, 84, 0, 88, 0, 81, 0, 84, 0, 86, 0, 88, 0, //  Am  (a last climb)
  81, 0, 0, 81, 0, 81, 0, 0, 81, 0, 0, 0, 0, 0, 0, 0, //     Am  (three taps and a stop)
];

export const MARKET_SONG: Song = {
  name: 'Market haggle',
  bpm: 148,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.06, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.03, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Am: a two-note call, then the call answered; a bass blip a beat, and
      // a kick, snare taps and a short roll in the second bar.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        45, 0, 0, 0, 45, 0, 0, 0, 45, 0, 0, 0, 45, 0, 0, 0,
        45, 0, 0, 0, 45, 0, 0, 0, 45, 0, 0, 0, 45, 0, 0, 0,
      ],
      perc: [...NONE, ...FILL],
    },
    {
      // Am F G | Am F G | Am E | C G | Am | F G | Am E | F G Am. The old
      // loop, then answers around the same chords; hats on every even step.
      name: 'A',
      lead: A_LEAD,
      bass: [
        ...m(45), ...q(41), ...q(43), // the old loop's bass
        ...m(45), ...q(41), ...q(43),
        ...m(45), ...m(40),
        ...m(48), ...m(43),
        ...m(45), ...m(45),
        ...m(41), ...m(43),
        ...m(45), ...m(40),
        ...q(41), ...q(43), ...m(45),
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS],
    },
    {
      // F G | Am | F G | Am E | C G | F E | Am G | F G. The lead plays a
      // charleston rhythm (steps 0, 2, 3, 5, 6 of each half bar) and leaps up
      // to G6; two chord blips a half bar answer it on steps 1 and 4; the
      // bass blips on steps 0, 4 and 6; a half-time kick and snare.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...pair(69, 72), ...pair(67, 71), // F G
        ...pair(64, 69), ...pair(64, 72), // Am
        ...pair(72, 69), ...pair(71, 67), // F G
        ...pair(69, 64), ...pair(68, 71), // Am E
        ...pair(67, 72), ...pair(71, 67), // C G
        ...pair(69, 72), ...pair(71, 68), // F E
        ...pair(64, 72), ...pair(67, 71), // Am G
        ...pair(69, 72), ...pair(71, 67), // F G
      ],
      bass: [
        ...po(41), ...po(43),
        ...po(45), ...po(45),
        ...po(41), ...po(43),
        ...po(45), ...po(40),
        ...po(48), ...po(43),
        ...po(41), ...po(40),
        ...po(45), ...po(43),
        ...po(41), ...po(43),
      ],
      perc: [...HALF, ...HALF, ...HALF, ...HALF, ...HALF, ...HALF, ...HALF, ...HALF],
    },
    {
      // Am | F | G | E. The hats stop: the lead stutters in pairs, the bass
      // blips on beat 1 only, a hat on each beat, and a kick, snare and roll
      // close the last bar.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        45, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        41, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        43, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        40, 0, 0, 0, 40, 0, 0, 0, 40, 0, 40, 0, 40, 0, 40, 40,
      ],
      perc: [...BEATS, ...BEATS, ...BEATS, ...CLOSE],
    },
    {
      // C G | Am F | C G | F E | Am G | F G | C Am | F G. Blips on steps 0,
      // 2, 4, 6 and 7 up to G6, repeated notes in threes, wide leaps with a
      // gap, a run up in 16ths, paired calls; a pumping bass and a driving
      // kick-snare pattern.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...pm(48), ...pm(43),
        ...pm(45), ...pm(41),
        ...pm(48), ...pm(43),
        ...pm(41), ...pm(40),
        ...pm(45), ...pm(43),
        ...pm(41), ...pm(43),
        ...pm(48), ...pm(45),
        ...pm(41), ...pm(43),
      ],
      perc: [...DRIVE, ...DRIVE, ...DRIVE, ...DRIVE, ...DRIVE, ...DRIVE, ...DRIVE, ...DRIVE],
    },
    {
      // Am F G | Am F G | Am | F G | Am E | F G | C G Am | F G Am. The old
      // loop, then answers that fall where A rose; hats, then the groove.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        ...m(45), ...q(41), ...q(43), // the old loop's bass
        ...m(45), ...q(41), ...q(43),
        ...m(45), ...m(45),
        ...m(41), ...m(43),
        ...m(45), ...m(40),
        ...m(41), ...m(43),
        ...q(48), ...q(43), ...m(45),
        ...q(41), ...q(43), ...m(45),
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE],
    },
    {
      // Am: a last climb and three taps, then a stop.
      name: 'Coda',
      lead: CODA_LEAD,
      bass: [...pm(45), ...pm(45), 45, 0, 0, 45, 0, 45, 0, 0, 45, 0, 0, 0, 0, 0, 0, 0],
      perc: [...HATS, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  ],
};
