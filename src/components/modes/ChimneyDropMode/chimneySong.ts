/**
 * Santa's Chimney Drop's song: a G major sleigh-bell carol, about 66 s before
 * it repeats. The A section's first bar is the mode's old 8-step bell loop
 * (G B D B A C E C), and the sine bass keeps the old loop's habit of one note
 * every four steps (G3, then A3).
 *
 * One step is 260 ms (the old loop's beat): 2 steps a beat, 8 steps a bar,
 * one bar per line below. A triangle bell plays the tune in F#4–C6, a quiet
 * triangle shimmer doubles or echoes it, a sine bass sits in C3–F#4, and
 * sleigh-bell hats tick on the off-beats where there are any.
 *
 * Intro 16 · A 32 · A′ 32 · B 32 · C 32 · A² 32 · Bridge 32 · Outro 48
 * = 256 steps × 0.26 s = 66.56 s.
 */
import type { Song } from '../../../utils/music';

/** The shimmer: the same line an octave up. */
function octaveUp(line: number[]): number[] {
  return line.map((m) => (m === 0 ? 0 : m + 12));
}

/** The echo: the same line one step late, so it fills the gaps. */
function echo(line: number[]): number[] {
  return [0, ...line.slice(0, -1)];
}

const LEAD_A = [
  67, 71, 74, 71, 69, 72, 76, 72, // G | Am   (the old loop)
  67, 71, 74, 79, 76, 74, 71, 69, // G | Am   (the answer leaps to the top)
  72, 0, 76, 0, 79, 76, 74, 78, //   C | D
  79, 0, 74, 0, 71, 0, 67, 0, //     G        (down the chord to rest)
];

const LEAD_A1 = [
  67, 71, 74, 71, 69, 72, 76, 72, // G | Am   (the old loop again)
  76, 0, 0, 74, 0, 0, 71, 0, //      Em       (long notes falling)
  72, 0, 76, 0, 79, 0, 84, 0, //     C        (long notes rising)
  81, 79, 78, 76, 74, 72, 69, 0, //  D        (a run down to A, half cadence)
];

const LEAD_A2 = [
  67, 71, 74, 71, 69, 72, 76, 79, // G | Am   (the old loop, reaching up)
  79, 76, 74, 71, 74, 76, 79, 0, //  G        (an arch)
  84, 0, 79, 0, 78, 0, 74, 0, //     C | D    (a high fall)
  71, 74, 79, 0, 76, 0, 71, 67, //   G        (a climb, then home)
];

const LEAD_OUTRO = [
  79, 0, 74, 0, 71, 0, 67, 0, //      G
  76, 0, 71, 0, 67, 0, 0, 0, //       Em
  72, 0, 76, 0, 79, 0, 0, 0, //       C
  81, 0, 76, 0, 72, 0, 0, 0, //       Am
  78, 0, 74, 0, 69, 0, 74, 0, //      D
  71, 0, 74, 0, 67, 0, 0, 0, //       G   (turns back to the intro)
];

const LEAD_C = [
  67, 0, 71, 74, 0, 79, 0, 0, //      G        (a call, rising in sequence)
  69, 0, 74, 78, 0, 81, 0, 0, //      D
  71, 0, 76, 79, 0, 83, 0, 0, //      Em
  84, 0, 79, 0, 76, 0, 72, 0, //      C        (then down the chord)
];

export const CHIMNEY_SONG: Song = {
  name: 'Chimney Drop sleigh-bell carol',
  bpm: 60 / (0.26 * 2), // ≈ 115.38: 260 ms a step, 2 steps a beat
  stepsPerBeat: 2,
  // Note lengths are in steps (the player multiplies by 0.26 s): 0.92 ≈ 240 ms, 1.73 ≈ 450 ms.
  voices: {
    lead: { wave: 'triangle', gain: 0.045, length: 0.92, attack: 0.008 },
    harmony: { wave: 'triangle', gain: 0.012, length: 0.92, attack: 0.008 },
    bass: { wave: 'sine', gain: 0.05, length: 1.73, attack: 0.008 },
  },
  percGain: 0.025,
  sections: [
    {
      // G, then D: the bells alone, no bass or hats, as the sleigh sets off.
      name: 'Intro',
      lead: [
        67, 0, 71, 0, 74, 0, 71, 0, // G
        66, 0, 69, 0, 74, 0, 0, 0, //  D
      ],
    },
    {
      // G | Am, G | Am, C | D, G. The old loop, then an answer; bells and
      // sine bass, no hats yet.
      name: 'A',
      lead: LEAD_A,
      harmony: octaveUp(LEAD_A),
      bass: [
        55, 0, 0, 0, 57, 0, 0, 0, // G3 A3   (the old loop's bass)
        55, 0, 0, 0, 57, 0, 0, 0, // G3 A3
        60, 0, 0, 0, 62, 0, 0, 0, // C4 D4
        55, 0, 0, 0, 50, 0, 0, 0, // G3 D3
      ],
    },
    {
      // G | Am, Em, C, D. The loop, then long notes and a half cadence; the
      // sleigh-bell hats come in and the bass walks in the last bar.
      name: 'A′',
      lead: LEAD_A1,
      harmony: octaveUp(LEAD_A1),
      bass: [
        55, 0, 0, 0, 57, 0, 0, 0, //   G3 A3
        52, 0, 0, 0, 59, 0, 0, 0, //   E3 B3
        60, 0, 0, 0, 55, 0, 0, 0, //   C4 G3
        62, 0, 57, 0, 62, 0, 66, 0, // D4 A3 D4 F#4
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
      ],
    },
    {
      // Em, C, Am, D. A quieter minor-side verse, high and slow; the
      // shimmer drops out and the hats thin to steps 3 and 7 of each bar.
      name: 'B',
      lead: [
        76, 0, 0, 74, 71, 0, 0, 0, //  Em
        72, 0, 0, 76, 79, 0, 76, 0, // C
        81, 0, 0, 79, 76, 0, 0, 0, //  Am
        78, 0, 0, 76, 74, 0, 0, 0, //  D
      ],
      bass: [
        52, 0, 0, 0, 59, 0, 0, 0, // E3 B3
        60, 0, 0, 0, 55, 0, 0, 0, // C4 G3
        57, 0, 0, 0, 64, 0, 0, 0, // A3 E4
        62, 0, 0, 0, 57, 0, 0, 0, // D4 A3
      ],
      perc: [
        0, 0, 0, 1, 0, 0, 0, 1,
        0, 0, 0, 1, 0, 0, 0, 1,
        0, 0, 0, 1, 0, 0, 0, 1,
        0, 0, 0, 1, 0, 0, 0, 1,
      ],
    },
    {
      // G, D, Em, C. The sleigh at speed: a rising call, the shimmer echoing
      // a step late, a bass walking every beat, hats on every off-beat.
      name: 'C',
      lead: LEAD_C,
      harmony: echo(LEAD_C),
      bass: [
        55, 0, 59, 0, 62, 0, 59, 0, // G3 B3 D4 B3
        50, 0, 54, 0, 57, 0, 54, 0, // D3 F#3 A3 F#3
        52, 0, 55, 0, 59, 0, 55, 0, // E3 G3 B3 G3
        48, 0, 52, 0, 55, 0, 52, 0, // C3 E3 G3 E3
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
      ],
    },
    {
      // G | Am, G, C | D, G. The loop comes home reaching higher, then an
      // arch, then slows to a full close.
      name: 'A²',
      lead: LEAD_A2,
      harmony: octaveUp(LEAD_A2),
      bass: [
        55, 0, 0, 0, 57, 0, 0, 0, // G3 A3
        55, 0, 0, 0, 59, 0, 0, 0, // G3 B3
        60, 0, 55, 0, 62, 0, 57, 0, // C4 G3 D4 A3
        62, 0, 59, 0, 55, 0, 0, 0, // D4 B3 G3
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
      ],
    },
    {
      // C, G, Am, D. A hush: long high bells over one sine note a bar; no
      // shimmer, no hats.
      name: 'Bridge',
      lead: [
        84, 0, 0, 0, 79, 0, 76, 0, // C
        71, 0, 74, 0, 79, 0, 0, 0, // G
        81, 0, 0, 0, 76, 0, 72, 0, // Am
        78, 0, 0, 0, 74, 0, 69, 0, // D
      ],
      bass: [
        60, 0, 0, 0, 0, 0, 0, 0, // C4
        55, 0, 0, 0, 0, 0, 0, 0, // G3
        57, 0, 0, 0, 0, 0, 0, 0, // A3
        62, 0, 0, 0, 0, 0, 0, 0, // D4
      ],
    },
    {
      // G, Em, C, Am, D, G. The sleigh fading away: falling bells with the
      // shimmer back, one bass note a bar, the hats thinning to nothing.
      name: 'Outro',
      lead: LEAD_OUTRO,
      harmony: octaveUp(LEAD_OUTRO),
      bass: [
        55, 0, 0, 0, 0, 0, 0, 0, // G3
        52, 0, 0, 0, 0, 0, 0, 0, // E3
        60, 0, 0, 0, 0, 0, 0, 0, // C4
        57, 0, 0, 0, 0, 0, 0, 0, // A3
        62, 0, 0, 0, 0, 0, 0, 0, // D4
        55, 0, 0, 0, 0, 0, 0, 0, // G3
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 0, 0, 1, 0, 0, 0, 1,
        0, 0, 0, 1, 0, 0, 0, 1,
        0, 0, 0, 0, 0, 0, 0, 1,
        0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
