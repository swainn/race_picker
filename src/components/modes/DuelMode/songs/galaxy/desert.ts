/**
 * Galaxy Desert's song: a wistful A minor drift at 84 bpm, about 80 s before
 * it repeats. The A section's first bar is the old galaxy loop, note for note
 * (a lonely leap from E up to A and C, sighing back down to G, over bass
 * roots E, A, C, G).
 *
 * One step is a 16th (179 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A triangle lead plays in E4 to F5 over a sine bass in C2-B2, as the
 * old loop had. A harmony voice (the same triangle at half the lead's gain)
 * joins in B and C. Every note is a short blip. The stage was drumless, so
 * the percussion is a few kicks and a rim tap, and only in C.
 *
 * Intro 2 bars · A 6 · B 6 · C 6 · Bridge 4 · A² 4
 * = 28 bars = 448 steps × 0.1786 s = 80 s.
 */
import type { PercHit, Song } from '../../../../../utils/music';

/** A bass bar with a root on step 0 and a second note on step 11. */
function sigh(root: number, other: number): number[] {
  return [root, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, other, 0, 0, 0, 0];
}

/** An ebb: a root on step 0 and 7, then a second note on step 10. */
function ebb(first: number, second: number): number[] {
  return [first, 0, 0, 0, 0, 0, 0, first, 0, 0, second, 0, 0, 0, 0, 0];
}

/** Two bass blips, one on beat 1 and one on beat 3. */
function pair(first: number, second: number): number[] {
  return [first, 0, 0, 0, 0, 0, 0, 0, second, 0, 0, 0, 0, 0, 0, 0];
}

/** Two bass blips, on steps 5 and 13. */
function late(first: number, second: number): number[] {
  return [0, 0, 0, 0, 0, first, 0, 0, 0, 0, 0, 0, 0, second, 0, 0];
}

/** Two harmony blips a bar, on steps 3 and 9. */
function duo(first: number, second: number): number[] {
  return [0, 0, 0, first, 0, 0, 0, 0, 0, second, 0, 0, 0, 0, 0, 0];
}

function rep<T>(bar: T[], times: number): T[] {
  return Array.from({ length: times }, () => bar).flat();
}

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** Kicks on steps 0 and 11, rim taps (the snare) on 6 and 10. */
const TAP: PercHit[] = [3, 0, 0, 0, 0, 0, 2, 0, 0, 0, 2, 3, 0, 0, 0, 0];
/** Kicks on steps 3 and 12 and a rim tap on 15. */
const THUD: PercHit[] = [0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 2];

const INTRO_LEAD = [
  0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, //  Am  (one lone A)
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, //  Am  (and again, a little late)
];

const A_LEAD = [
  64, 0, 0, 69, 0, 0, 72, 0, 71, 0, 69, 0, 67, 0, 0, 0, //  Am C G  (the old loop)
  64, 0, 0, 0, 0, 0, 69, 0, 0, 0, 72, 0, 0, 0, 76, 0, //    Am  (a slow climb, one note every third step or so)
  77, 0, 0, 0, 74, 0, 0, 0, 72, 0, 0, 0, 69, 0, 0, 0, //    F  (a note a beat, falling)
  74, 0, 0, 72, 0, 0, 69, 0, 0, 0, 0, 0, 64, 0, 0, 0, //    Dm E
  67, 0, 69, 0, 72, 0, 0, 0, 71, 0, 0, 69, 0, 0, 67, 0, //   G  (a small swell and back)
  68, 0, 0, 0, 71, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, //     E  (G sharp, B, E)
];

const B_LEAD = [
  72, 0, 0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 72, 0, 0, 0, //  Am  (three notes, every sixth step)
  77, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 69, 0, 0, 0, //  F
  72, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 67, //  C
  74, 0, 0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 67, 0, 0, 0, //  G
  69, 0, 0, 72, 0, 0, 76, 0, 0, 0, 0, 0, 72, 0, 0, 76, // Am
  76, 0, 0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 68, 0, 0, 0, //  E
];

const C_LEAD = [
  69, 72, 76, 72, 0, 0, 0, 0, 69, 72, 76, 77, 0, 0, 0, 0, //  Am  (quick runs, then silence)
  0, 0, 74, 71, 67, 0, 0, 0, 0, 0, 67, 71, 74, 0, 0, 0, //     G
  72, 0, 77, 0, 74, 0, 72, 0, 69, 0, 72, 0, 77, 0, 0, 0, //    F
  71, 68, 71, 76, 0, 0, 71, 0, 68, 0, 71, 0, 76, 0, 0, 0, //   E
  76, 0, 0, 72, 76, 0, 0, 77, 76, 0, 72, 0, 69, 0, 0, 0, //    Am
  72, 0, 0, 0, 69, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0, //        Am  (the run dies away)
];

const BRIDGE_LEAD = [
  0, 0, 0, 0, 69, 70, 0, 0, 0, 0, 0, 0, 69, 70, 0, 0, //  Am  (a flutter: a note and the one above it)
  0, 0, 72, 71, 0, 0, 0, 0, 72, 71, 0, 0, 0, 0, 0, 0, //  F   (a note and the one below)
  0, 0, 0, 0, 0, 0, 76, 77, 0, 0, 0, 0, 0, 0, 76, 0, //   E   (flutter again, higher)
  0, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, 69, 0, 0, 72, //   Am  (three notes climbing back to the theme)
];

const A2_LEAD = [
  64, 0, 0, 69, 0, 0, 72, 0, 71, 0, 69, 0, 67, 0, 0, 0, //  Am C G  (the old loop again)
  76, 0, 0, 72, 0, 0, 69, 0, 0, 0, 64, 0, 0, 0, 0, 0, //    Am  (the climb, falling)
  77, 0, 0, 0, 0, 76, 0, 0, 72, 0, 0, 0, 0, 71, 0, 68, //   F E
  64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, //       Am  (E, then A to land on)
];

export const GALAXY_DESERT_SONG: Song = {
  name: 'Galaxy Desert twin suns',
  bpm: 84,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'triangle', gain: 0.058, length: 0.9, attack: 0.01 },
    harmony: { wave: 'triangle', gain: 0.029, length: 0.9, attack: 0.01 },
    bass: { wave: 'sine', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Am, Am: one lone lead blip a bar and two scattered bass blips (steps 6 and 14, then 0 and 9).
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0, 0, 40, 0,
        40, 0, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0,
      ],
    },
    {
      // Am C G | Am | F | Dm E | G | E. The old loop, then a slow climb,
      // a fall and a small swell; a sparse bass, no harmony, no drums.
      name: 'A',
      lead: A_LEAD,
      bass: [
        40, 0, 0, 0, 45, 0, 0, 0, 36, 0, 0, 0, 43, 0, 0, 0, // the old loop's bass
        ...pair(45, 40),
        ...pair(41, 36),
        ...pair(38, 40),
        ...pair(43, 38),
        ...pair(40, 47),
      ],
    },
    {
      // Am F C G | Am E. The lead steps higher, three notes every sixth step
      // or so; two chord blips a bar underneath and a bass blip on steps 0 and 11.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...duo(64, 69), // Am
        ...duo(65, 69), // F
        ...duo(64, 67), // C
        ...duo(62, 67), // G
        ...duo(64, 69), // Am
        ...duo(64, 68), // E
      ],
      bass: [
        ...sigh(45, 40), ...sigh(41, 36), ...sigh(36, 43),
        ...sigh(43, 38), ...sigh(45, 40), ...sigh(40, 47),
      ],
    },
    {
      // Am G F E | Am Am. A sandstorm: quick runs of three or four notes
      // with silence between them, an ebbing bass and a kick and rim tap.
      name: 'C',
      lead: C_LEAD,
      harmony: [
        ...rep(NONE, 4),
        ...duo(60, 64), // Am
        ...rep(NONE, 1),
      ],
      bass: [
        ...ebb(45, 40), ...ebb(43, 38), ...ebb(41, 36), ...ebb(40, 47),
        ...ebb(45, 40), ...pair(45, 40),
      ],
      perc: [...rep(TAP, 4), ...rep(THUD, 2)],
    },
    {
      // Am F E Am: a flutter of a note and its neighbour, then three
      // notes climbing; a bass blip on steps 5 and 13; no drums.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [...late(45, 40), ...late(41, 36), ...late(40, 47), ...pair(40, 40)],
    },
    {
      // Am C G | Am | F E | Am. The old loop, then the climb falling.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        40, 0, 0, 0, 45, 0, 0, 0, 36, 0, 0, 0, 43, 0, 0, 0, // the old loop's bass
        ...sigh(45, 40),
        ...pair(41, 40),
        45, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0,
      ],
    },
  ],
};
