/**
 * Penguin Curling's song: a C major music-box waltz, 67.2 s before it
 * repeats. The A section opens with the mode's old 24-step loop.
 *
 * One step is 280 ms (the old loop's beat): one note a beat, 3 beats a bar,
 * one bar per line below. A triangle plays the tune in C5–C6 (a few notes
 * higher in C and the Outro), a quiet sine doubles it an octave up, a sine
 * bass plays beat 1 of each bar in A2–G3 (the old loop's C3/F3/G3
 * register), and a hat ticks on beats 2 and 3.
 *
 * Intro 12 · A 36 · A′ 36 · B 36 · C 36 · A² 36 · Bridge 36 · Outro 12
 * = 240 steps × 0.28 s = 67.2 s (80 bars).
 */
import type { PercHit, Song } from '../../../utils/music';

/** The doubled line: the same notes an octave up. */
function octaveUp(line: number[]): number[] {
  return line.map((m) => (m === 0 ? 0 : m + 12));
}

/** One bass note on beat 1 of each bar, rests on beats 2 and 3. */
function onBeatOne(roots: number[]): number[] {
  return roots.flatMap((r) => [r, 0, 0]);
}

/** A hat on beats 2 and 3 of every bar. */
function hats(bars: number): PercHit[] {
  return Array.from({ length: bars }, () => [0, 1, 1] as PercHit[]).flat();
}

const LEAD_A = [
  72, 76, 79, // C        (the old loop, bar 1)
  84, 79, 76, // C
  77, 81, 84, // F
  81, 77, 81, // F
  79, 83, 86, // G
  83, 79, 77, // G
  76, 79, 84, // C
  84, 0, 0, //   C
  74, 77, 81, // Dm       (the answer)
  79, 83, 86, // G
  84, 79, 76, // C
  72, 0, 0, //   C
];

const LEAD_A1 = [
  72, 76, 79, // C        (the hook once more)
  81, 0, 76, //  Am       (a long note, then a drop)
  77, 81, 84, // F
  83, 79, 74, // G        (falling)
  76, 79, 84, // C
  83, 0, 79, //  Em
  81, 84, 88, // Am       (climbing)
  86, 83, 79, // G
  77, 0, 81, //  F
  79, 0, 83, //  G
  84, 0, 0, //   C
  79, 76, 72, // C        (down the chord)
];

const LEAD_A2 = [
  72, 79, 84, // C        (the hook, in leaps)
  76, 79, 76, // C
  77, 84, 89, // F
  81, 77, 81, // F
  79, 86, 91, // G
  83, 79, 83, // G
  84, 79, 76, // C        (home)
  79, 76, 72, // Em
  81, 0, 84, //  Am
  89, 0, 84, //  F
  83, 86, 79, // G
  84, 0, 0, //   C
];

const LEAD_BRIDGE = [
  84, 0, 0, //   F
  81, 0, 77, //  F
  79, 0, 0, //   C
  76, 0, 72, //  C
  77, 0, 0, //   Dm
  81, 0, 86, //  Dm
  83, 0, 0, //   G
  79, 0, 74, //  G
  76, 0, 79, //  Em
  81, 0, 84, //  Am
  83, 0, 79, //  G
  77, 0, 74, //  G7       (turns back to the Outro)
];

const LEAD_OUTRO = [
  84, 0, 79, //  C
  81, 0, 76, //  Am
  77, 0, 74, //  Dm
  79, 0, 0, //   G        (turns back to the intro)
];

export const CURLING_SONG: Song = {
  name: 'Penguin Curling waltz',
  bpm: 60 / 0.28, // ≈ 214.29: 280 ms a step, one step a beat
  stepsPerBeat: 1,
  voices: {
    lead: { wave: 'triangle', gain: 0.028, length: 1.79, attack: 0.008 },
    harmony: { wave: 'sine', gain: 0.009, length: 0.79, attack: 0.008 },
    bass: { wave: 'sine', gain: 0.05, length: 2.5, attack: 0.008 },
  },
  percGain: 0.03,
  sections: [
    {
      // C, Am, F, G. The rink at rest: the lead alone, no bass or hats.
      name: 'Intro',
      lead: [
        79, 0, 0, //  C
        76, 0, 72, // Am
        77, 0, 81, // F
        83, 0, 79, // G
      ],
    },
    {
      // C C F F G G C C, then Dm G C C. The old loop, then an answer; full texture.
      name: 'A',
      lead: LEAD_A,
      harmony: octaveUp(LEAD_A),
      bass: onBeatOne([48, 48, 53, 53, 55, 55, 48, 48, 50, 55, 48, 48]),
      perc: hats(12),
    },
    {
      // C Am F G, C Em Am G, F G C C. The hook, then long notes and a climb.
      name: 'A′',
      lead: LEAD_A1,
      harmony: octaveUp(LEAD_A1),
      bass: onBeatOne([48, 45, 53, 55, 48, 52, 45, 55, 53, 55, 48, 48]),
      perc: hats(12),
    },
    {
      // Am Dm E Am, F C Dm E, Am Dm E Am. The relative minor, lower and
      // slower, with a G♯; the octave doubling and the hats drop out.
      name: 'B',
      lead: [
        69, 72, 76, // Am
        74, 77, 81, // Dm
        76, 80, 83, // E
        81, 0, 76, //  Am
        77, 81, 77, // F
        76, 79, 72, // C
        74, 77, 74, // Dm
        76, 80, 76, // E
        72, 76, 81, // Am
        77, 74, 0, //  Dm
        80, 83, 76, // E
        69, 0, 0, //   Am
      ],
      bass: onBeatOne([45, 50, 52, 45, 53, 48, 50, 52, 45, 50, 52, 45]),
    },
    {
      // F C Dm G, F C Am G, F G C C. A bright high call, the doubling
      // trailing a beat behind; a kick lands on every beat 1.
      name: 'C',
      lead: [
        89, 0, 93, //  F
        91, 0, 96, //  C
        93, 89, 86, // Dm
        91, 0, 0, //   G
        96, 93, 89, // F
        88, 91, 96, // C
        93, 88, 84, // Am
        86, 91, 95, // G
        93, 89, 93, // F
        95, 91, 86, // G
        88, 0, 91, //  C
        96, 0, 0, //   C
      ],
      harmony: [
        0, 93, 0, //   a beat behind the lead
        0, 91, 0,
        0, 93, 89,
        0, 91, 0,
        0, 93, 0,
        0, 91, 0,
        0, 93, 0,
        0, 91, 0,
        0, 89, 0,
        0, 91, 0,
        0, 88, 0,
        0, 96, 0,
      ],
      bass: onBeatOne([53, 48, 50, 55, 53, 48, 45, 55, 53, 55, 48, 48]),
      perc: Array.from({ length: 12 }, () => [3, 1, 1] as PercHit[]).flat(),
    },
    {
      // C C F F G G C Em, Am F G C. The hook comes home in wider leaps.
      name: 'A²',
      lead: LEAD_A2,
      harmony: octaveUp(LEAD_A2),
      bass: onBeatOne([48, 48, 53, 53, 55, 55, 48, 52, 45, 53, 55, 48]),
      perc: hats(12),
    },
    {
      // F F C C, Dm Dm G G, Em Am G G. Slow, long notes over the bass;
      // the doubling stays but the hats go, so it floats.
      name: 'Bridge',
      lead: LEAD_BRIDGE,
      harmony: octaveUp(LEAD_BRIDGE),
      bass: onBeatOne([53, 53, 48, 48, 50, 50, 55, 55, 52, 45, 55, 55]),
    },
    {
      // C Am Dm G. The music box running down, hats thinning out.
      name: 'Outro',
      lead: LEAD_OUTRO,
      harmony: octaveUp(LEAD_OUTRO),
      bass: onBeatOne([48, 45, 50, 55]),
      perc: [0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0],
    },
  ],
};
