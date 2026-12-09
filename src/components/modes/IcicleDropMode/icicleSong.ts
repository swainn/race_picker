/**
 * Icicle Drop's song: a C major music-box lullaby, about 67 s before it
 * repeats. The A section's opening is the mode's old 16-step loop.
 *
 * One step is 280 ms (the old loop's beat): 2 steps a beat, 8 steps a bar,
 * one bar per line below. A high sine picks the tune out in C6–C7, a quiet
 * triangle doubles it an octave up, a triangle bass plays C3/G2-style roots
 * and fifths, and sleigh-bell hats tick on the off-beats.
 *
 * Intro 16 · A 32 · A′ 32 · B 32 · C 32 · A² 32 · Bridge 32 · Outro 32
 * = 240 steps × 0.28 s = 67.2 s.
 */
import type { Song } from '../../../utils/music';

/** The music box's octave shimmer: the same line an octave up. */
function octaveUp(line: number[]): number[] {
  return line.map((m) => (m === 0 ? 0 : m + 12));
}

const LEAD_A = [
  84, 88, 91, 88, 86, 89, 93, 89, // C | Dm   (the old loop, bar 1)
  84, 88, 91, 96, 93, 91, 88, 86, // C | Am   (the old loop, bar 2)
  89, 93, 96, 93, 91, 95, 91, 86, // F | G
  88, 91, 86, 0, 84, 0, 0, 0, //     C
];

const LEAD_A1 = [
  84, 88, 91, 88, 86, 89, 93, 89, // C | Dm   (the hook again)
  95, 0, 0, 91, 0, 0, 88, 0, //      Em       (long notes falling)
  89, 0, 0, 93, 0, 0, 96, 0, //      F        (long notes rising)
  95, 93, 91, 89, 88, 86, 83, 0, //  G        (a run down to B, half cadence)
];

const LEAD_A2 = [
  84, 88, 91, 96, 86, 89, 93, 89, // C | Dm   (the hook, leaping to the top)
  88, 91, 95, 91, 93, 88, 84, 88, // Em | Am
  89, 0, 93, 0, 91, 0, 95, 0, //     F | G    (slower)
  96, 0, 91, 0, 88, 0, 84, 0, //     C        (down the chord to rest)
];

const LEAD_OUTRO = [
  88, 0, 84, 0, 91, 0, 0, 0, //      C
  93, 0, 88, 0, 84, 0, 0, 0, //      Am
  89, 0, 86, 0, 93, 0, 0, 0, //      Dm
  91, 0, 0, 0, 89, 0, 86, 0, //      G7       (turns back to the intro)
];

export const ICICLE_SONG: Song = {
  name: 'Icicle Drop music box',
  bpm: 60 / (0.28 * 2), // ≈ 107.14: 280 ms a step, 2 steps a beat
  stepsPerBeat: 2,
  voices: {
    lead: { wave: 'sine', gain: 0.035, length: 1.8, attack: 0.008 },
    harmony: { wave: 'triangle', gain: 0.008, length: 0.7, attack: 0.008 },
    bass: { wave: 'triangle', gain: 0.04, length: 1.8, attack: 0.008 },
  },
  percGain: 0.03,
  sections: [
    {
      // C → G7, the music box winding up: lead alone, no bells or bass.
      name: 'Intro',
      lead: [
        96, 0, 0, 0, 91, 0, 88, 0, //   C
        89, 0, 86, 0, 83, 0, 0, 0, //   G7
      ],
    },
    {
      // C | Dm, C | Am, F | G, C. The old loop, then an answer; full texture.
      name: 'A',
      lead: LEAD_A,
      harmony: octaveUp(LEAD_A),
      bass: [
        48, 0, 0, 0, 43, 0, 0, 0, //    C3 G2   (the old loop's bass)
        48, 0, 0, 0, 43, 0, 0, 0, //    C3 G2
        41, 0, 0, 0, 43, 0, 0, 0, //    F2 G2
        48, 0, 0, 0, 43, 0, 0, 0, //    C3 G2
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
      ],
    },
    {
      // C | Dm, Em, F, G. The hook, then long notes and a half cadence;
      // the bass picks up to every beat in the last bar.
      name: 'A′',
      lead: LEAD_A1,
      harmony: octaveUp(LEAD_A1),
      bass: [
        48, 0, 0, 0, 43, 0, 0, 0, //    C3 G2
        40, 0, 0, 0, 47, 0, 0, 0, //    E2 B2
        41, 0, 0, 0, 48, 0, 0, 0, //    F2 C3
        43, 0, 47, 0, 50, 0, 47, 0, //  G2 B2 D3 B2
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
      ],
    },
    {
      // Am, Dm, E, Am. The relative minor, lower and slower, with a G♯;
      // the bells and the octave shimmer drop out.
      name: 'B',
      lead: [
        81, 0, 0, 0, 84, 0, 88, 0, //   Am
        89, 0, 0, 88, 86, 0, 0, 0, //   Dm
        88, 0, 0, 86, 83, 0, 80, 0, //  E
        83, 0, 0, 0, 81, 0, 0, 0, //    Am
      ],
      bass: [
        45, 0, 0, 0, 52, 0, 0, 0, //    A2 E3
        50, 0, 0, 0, 45, 0, 0, 0, //    D3 A2
        40, 0, 0, 0, 47, 0, 0, 0, //    E2 B2
        45, 0, 0, 0, 40, 0, 0, 0, //    A2 E2
      ],
    },
    {
      // F, C, Dm, G. A high call in a falling sequence, the triangle
      // echoing each note a step late; the bass walks every beat.
      name: 'C',
      lead: [
        93, 0, 96, 0, 93, 89, 0, 0, //  F
        91, 0, 96, 0, 91, 88, 0, 0, //  C
        89, 0, 93, 0, 89, 86, 0, 89, // Dm
        95, 0, 93, 91, 0, 0, 86, 0, //  G
      ],
      harmony: [
        0, 93, 0, 96, 0, 0, 89, 0,
        0, 91, 0, 96, 0, 0, 88, 0,
        0, 89, 0, 93, 0, 0, 86, 0,
        0, 95, 0, 0, 91, 0, 0, 86,
      ],
      bass: [
        41, 0, 48, 0, 45, 0, 48, 0, //  F2 C3 A2 C3
        48, 0, 43, 0, 40, 0, 43, 0, //  C3 G2 E2 G2
        50, 0, 45, 0, 41, 0, 45, 0, //  D3 A2 F2 A2
        43, 0, 47, 0, 50, 0, 47, 0, //  G2 B2 D3 B2
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
      ],
    },
    {
      // C | Dm, Em | Am, F | G, C. The hook comes home with wider leaps,
      // then slows to a full close.
      name: 'A²',
      lead: LEAD_A2,
      harmony: octaveUp(LEAD_A2),
      bass: [
        48, 0, 0, 0, 50, 0, 0, 0, //    C3 D3
        40, 0, 0, 0, 45, 0, 0, 0, //    E2 A2
        41, 0, 0, 0, 43, 0, 0, 0, //    F2 G2
        48, 0, 43, 0, 48, 0, 0, 0, //   C3 G2 C3
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
      ],
    },
    {
      // F, F, G, G. Long high notes over a stepwise walking bass; the
      // shimmer drops out and the bells thin to beats 2 and 4.
      name: 'Bridge',
      lead: [
        96, 0, 0, 0, 93, 0, 0, 0, //    F
        89, 0, 91, 93, 91, 0, 0, 0, //  F
        95, 0, 0, 0, 91, 0, 0, 0, //    G
        86, 0, 89, 0, 93, 0, 95, 0, //  G7 (climbing)
      ],
      bass: [
        41, 0, 43, 0, 45, 0, 46, 0, //  F2 G2 A2 B♭2
        48, 0, 46, 0, 45, 0, 43, 0, //  C3 B♭2 A2 G2
        43, 0, 45, 0, 47, 0, 48, 0, //  G2 A2 B2 C3
        50, 0, 47, 0, 45, 0, 43, 0, //  D3 B2 A2 G2
      ],
      perc: [
        0, 0, 0, 1, 0, 0, 0, 1,
        0, 0, 0, 1, 0, 0, 0, 1,
        0, 0, 0, 1, 0, 0, 0, 1,
        0, 0, 0, 1, 0, 0, 0, 1,
      ],
    },
    {
      // C, Am, Dm, G7. The music box running down: one bass note a bar,
      // the bells thinning out, turning back to the intro.
      name: 'Outro',
      lead: LEAD_OUTRO,
      harmony: octaveUp(LEAD_OUTRO),
      bass: [
        48, 0, 0, 0, 0, 0, 0, 0, //     C3
        45, 0, 0, 0, 0, 0, 0, 0, //     A2
        50, 0, 0, 0, 0, 0, 0, 0, //     D3
        43, 0, 0, 0, 0, 0, 0, 0, //     G2
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 0, 0, 1, 0, 0, 0, 1,
        0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
