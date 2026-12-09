/**
 * Snowball Fight's song: a brisk C major sleigh-bell romp, about 64 s before
 * it repeats. The A section's first bar is the mode's old 8-note loop.
 *
 * One step is 210 ms (the old loop's beat): 2 steps a beat, 8 steps a bar,
 * one bar per line below. A triangle plays the tune in A4–G6 (the old loop's
 * C5–A5 arpeggio), a quieter triangle adds offbeat stabs or arpeggios, a
 * triangle bass plays roots and fifths in E2–D4, and sleigh-bell hats tick.
 *
 * Intro 16 · A 32 · A′ 32 · B 32 · C 32 · Jingle 32 · Breakdown 32 · A² 32
 * · Bridge 32 · Outro 32 = 304 steps × 0.21 s = 63.84 s.
 */
import type { Song } from '../../../utils/music';

/** The tune doubled an octave below, a soft shadow. */
function octaveDown(line: number[]): number[] {
  return line.map((m) => (m === 0 ? 0 : m - 12));
}

const LEAD_A = [
  72, 76, 79, 76, 74, 77, 81, 77, // C | Dm  (the old loop)
  72, 76, 79, 76, 69, 72, 76, 72, // C | Am
  77, 81, 84, 81, 79, 83, 86, 83, // F | G
  76, 79, 84, 79, 76, 72, 0, 0, //   C
];

const LEAD_A2 = [
  72, 76, 79, 76, 74, 77, 81, 77, // C | Dm  (the hook, as at the start)
  76, 79, 83, 88, 86, 83, 79, 76, // Em      (up and over)
  89, 84, 81, 77, 91, 86, 83, 79, // F | G   (falling runs)
  84, 0, 79, 0, 76, 0, 72, 0, //     C       (down the chord to rest)
];

export const SNOWBALL_SONG: Song = {
  name: 'Snowball Fight sleigh bells',
  bpm: 60 / (0.21 * 2), // ≈ 142.86: 210 ms a step, 2 steps a beat
  stepsPerBeat: 2,
  voices: {
    lead: { wave: 'triangle', gain: 0.03, length: 0.571, attack: 0.005 },
    harmony: { wave: 'triangle', gain: 0.012, length: 0.9, attack: 0.005 },
    bass: { wave: 'triangle', gain: 0.03, length: 1.8, attack: 0.008 },
  },
  percGain: 0.05,
  sections: [
    {
      // C → G7: a few bells, lead alone.
      name: 'Intro',
      lead: [
        84, 0, 0, 0, 79, 0, 76, 0, //  C
        77, 0, 74, 0, 71, 0, 0, 0, //  G7
      ],
    },
    {
      // C | Dm, C | Am, F | G, C. The old loop, then an answer; hats on every other step.
      name: 'A',
      lead: LEAD_A,
      bass: [
        48, 0, 0, 0, 50, 0, 0, 0, //  C3 D3
        48, 0, 0, 0, 45, 0, 0, 0, //  C3 A2
        53, 0, 0, 0, 55, 0, 0, 0, //  F3 G3
        48, 0, 0, 0, 55, 0, 0, 0, //  C3 G3
      ],
      perc: [
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
      ],
    },
    {
      // C | Dm, Em, F, G. The hook, then a skipping answer; walking bass and
      // offbeat stabs join.
      name: 'A′',
      lead: [
        72, 76, 79, 76, 74, 77, 81, 77, // C | Dm  (the hook again)
        83, 0, 79, 0, 76, 0, 79, 83, //    Em
        84, 0, 0, 81, 0, 0, 77, 81, //     F
        79, 0, 83, 0, 86, 0, 83, 79, //    G
      ],
      harmony: [
        0, 64, 0, 67, 0, 65, 0, 69, //  C | Dm
        0, 67, 0, 71, 0, 67, 0, 71, //  Em
        0, 69, 0, 72, 0, 69, 0, 72, //  F
        0, 71, 0, 74, 0, 71, 0, 74, //  G
      ],
      bass: [
        48, 0, 52, 0, 50, 0, 53, 0, // C3 E3 | D3 F3
        52, 0, 55, 0, 59, 0, 55, 0, // E3 G3 B3 G3
        53, 0, 57, 0, 60, 0, 57, 0, // F3 A3 C4 A3
        55, 0, 59, 0, 62, 0, 59, 0, // G3 B3 D4 B3
      ],
      perc: [
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
      ],
    },
    {
      // Am, Dm, E, Am. The relative minor: sparser, lower, with a G♯; the bass
      // holds its notes and the bells thin to beats 2 and 4.
      name: 'B',
      lead: [
        69, 0, 0, 72, 0, 0, 76, 0, //  Am
        74, 0, 0, 77, 0, 0, 81, 0, //  Dm
        76, 0, 0, 80, 0, 0, 83, 0, //  E
        81, 0, 0, 76, 0, 0, 72, 0, //  Am
      ],
      bass: [
        45, 0, 0, 0, 52, 0, 0, 0, //  A2 E3
        50, 0, 0, 0, 45, 0, 0, 0, //  D3 A2
        40, 0, 0, 0, 47, 0, 0, 0, //  E2 B2
        45, 0, 0, 0, 40, 0, 0, 0, //  A2 E2
      ],
      perc: [
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
      ],
    },
    {
      // F, C, Dm, G. Fast rising arpeggios up to the top, an offbeat stab
      // under each, a bell on three steps in four.
      name: 'C',
      lead: [
        77, 81, 84, 89, 84, 81, 77, 0, // F
        76, 79, 84, 88, 84, 79, 76, 0, // C
        74, 77, 81, 86, 81, 77, 74, 0, // Dm
        79, 83, 86, 91, 86, 83, 79, 0, // G
      ],
      harmony: [
        0, 72, 0, 72, 0, 72, 0, 72, //  F
        0, 67, 0, 67, 0, 67, 0, 67, //  C
        0, 69, 0, 69, 0, 69, 0, 69, //  Dm
        0, 71, 0, 71, 0, 71, 0, 71, //  G
      ],
      bass: [
        53, 0, 0, 0, 60, 0, 0, 0, //  F3 C4
        48, 0, 0, 0, 55, 0, 0, 0, //  C3 G3
        50, 0, 0, 0, 57, 0, 0, 0, //  D3 A3
        55, 0, 0, 0, 62, 0, 0, 0, //  G3 D4
      ],
      perc: [
        1, 0, 1, 1, 1, 0, 1, 1,
        1, 0, 1, 1, 1, 0, 1, 1,
        1, 0, 1, 1, 1, 0, 1, 1,
        1, 0, 1, 1, 1, 0, 1, 1,
      ],
    },
    {
      // C, Dm, F, G. Repeated-note bells ringing out over an oom-pah bass.
      name: 'Jingle',
      lead: [
        79, 79, 0, 84, 0, 79, 79, 0, //  C
        81, 81, 0, 86, 0, 81, 81, 0, //  Dm
        77, 77, 0, 81, 0, 84, 0, 81, //  F
        83, 0, 79, 0, 74, 0, 79, 0, //   G
      ],
      bass: [
        48, 0, 55, 0, 48, 0, 55, 0, //  C3 G3
        50, 0, 57, 0, 50, 0, 57, 0, //  D3 A3
        53, 0, 60, 0, 53, 0, 60, 0, //  F3 C4
        55, 0, 62, 0, 55, 0, 62, 0, //  G3 D4
      ],
      perc: [
        1, 0, 1, 0, 1, 0, 1, 1,
        1, 0, 1, 0, 1, 0, 1, 1,
        1, 0, 1, 0, 1, 0, 1, 1,
        1, 0, 1, 0, 1, 0, 1, 1,
      ],
    },
    {
      // Am, F, C, G. Snow settling: a few high bells over a sparse, quiet
      // arpeggio; no bass, no hats.
      name: 'Breakdown',
      lead: [
        88, 0, 0, 0, 84, 0, 0, 0, //  Am
        89, 0, 0, 0, 86, 0, 0, 0, //  F
        84, 0, 0, 0, 79, 0, 0, 0, //  C
        83, 0, 0, 0, 86, 0, 0, 0, //  G
      ],
      harmony: [
        57, 60, 64, 60, 57, 60, 64, 60, //  Am
        53, 57, 60, 57, 53, 57, 60, 57, //  F
        60, 64, 67, 64, 60, 64, 67, 64, //  C
        55, 59, 62, 59, 55, 59, 62, 59, //  G
      ],
    },
    {
      // C | Dm, Em, F | G, C. The hook comes home, then new runs; a soft
      // octave-down shadow under the tune.
      name: 'A²',
      lead: LEAD_A2,
      harmony: octaveDown(LEAD_A2),
      bass: [
        48, 0, 0, 0, 50, 0, 0, 0, //  C3 D3
        52, 0, 0, 0, 55, 0, 0, 0, //  E3 G3
        53, 0, 0, 0, 55, 0, 0, 0, //  F3 G3
        48, 0, 55, 0, 48, 0, 0, 0, //  C3 G3 C3
      ],
      perc: [
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
      ],
    },
    {
      // Dm, G, Em, Am. A falling line in long-short pairs over a walking bass, hats on
      // the offbeats only.
      name: 'Bridge',
      lead: [
        86, 84, 0, 81, 79, 0, 77, 0, //  Dm (falling pairs)
        79, 0, 83, 81, 0, 79, 0, 74, //  G
        88, 0, 0, 86, 84, 83, 0, 0, //  Em
        81, 83, 84, 0, 83, 0, 81, 0, //  Am (turning back up)
      ],
      bass: [
        50, 53, 57, 53, 50, 53, 57, 53, //  Dm
        55, 59, 62, 59, 55, 59, 62, 59, //  G
        52, 55, 59, 55, 52, 55, 59, 55, //  Em
        45, 48, 52, 48, 45, 48, 52, 55, //  Am
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
      ],
    },
    {
      // C, Am, F, G7. The bells thin out: sparser notes, one bass note a bar,
      // the hats thinning to nothing, turning back to the intro.
      name: 'Outro',
      lead: [
        84, 0, 0, 0, 79, 0, 0, 0, //  C
        81, 0, 0, 0, 76, 0, 0, 0, //  Am
        77, 0, 0, 0, 84, 0, 0, 0, //  F
        83, 0, 79, 0, 77, 0, 74, 0, //  G7
      ],
      bass: [
        48, 0, 0, 0, 0, 0, 0, 0, //  C3
        45, 0, 0, 0, 0, 0, 0, 0, //  A2
        53, 0, 0, 0, 0, 0, 0, 0, //  F3
        55, 0, 0, 0, 0, 0, 0, 0, //  G3
      ],
      perc: [
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 0, 0, 1, 0, 0, 0,
        1, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
