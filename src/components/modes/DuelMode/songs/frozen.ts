/**
 * Frozen's song: a glittering A minor arpeggio piece at 130 bpm, about 70 s
 * before it repeats. Like the old loop it has no drums. The A section's
 * first bar is the stage's old 16-step loop, note for note (A5 C6 E6 A6 E6
 * C6 A5 C6, then the same shape on G over a bass of A2 E3 | G2 D3).
 *
 * One step is a 16th (115 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A triangle lead plays in G5-D7 (the peak is D7, five semitones
 * above the old top note) over a sine bass in E2-A3 (the old loop's was
 * G2-E3). Every note is a short blip.
 *
 * Intro 2 bars · A 8 · B 8 · C 8 · Bridge 4 · A² 8
 * = 38 bars = 608 steps × 0.11538 s = 70.2 s.
 */
import type { Song } from '../../../../utils/music';

/** One bar of the old bass, one chord per half: a root blip, then a fifth on the next beat. */
function beats(a: number, b: number, c: number, d: number): number[] {
  return [a, 0, 0, 0, b, 0, 0, 0, c, 0, 0, 0, d, 0, 0, 0];
}

/** One bar of a wide bass, one chord per half: a root, then a high chord tone on step 5. */
function wide(root1: number, high1: number, root2: number, high2: number): number[] {
  return [root1, 0, 0, 0, 0, high1, 0, 0, root2, 0, 0, 0, 0, high2, 0, 0];
}

/** One bar of a swaying bass, one chord per half: root . . root . . . root. */
function sway(first: number, second: number): number[] {
  return [first, 0, 0, first, 0, 0, 0, first, second, 0, 0, second, 0, 0, 0, second];
}

/** Two chord-tone drips a bar, on steps 5 and 12. */
function drip(a: number, b: number): number[] {
  return [0, 0, 0, 0, 0, a, 0, 0, 0, 0, 0, 0, b, 0, 0, 0];
}

const NONE = Array.from({ length: 16 }, () => 0);

const INTRO_LEAD = [
  81, 0, 0, 0, 0, 0, 0, 0, 88, 0, 0, 0, 0, 0, 0, 0, //  Am  (two lone chimes, a fifth apart)
  93, 0, 0, 0, 88, 0, 0, 0, 84, 0, 0, 0, 81, 0, 0, 0, // Am  (a falling arpeggio, a blip a beat)
];

const A_LEAD = [
  81, 84, 88, 93, 88, 84, 81, 84, 79, 83, 86, 91, 86, 83, 79, 83, //  Am G   (the old loop)
  84, 89, 84, 81, 84, 89, 93, 89, 91, 86, 83, 79, 83, 86, 91, 86, // F G
  81, 0, 88, 0, 84, 0, 93, 0, 83, 0, 88, 0, 91, 0, 88, 0, //         Am Em
  89, 0, 84, 0, 89, 0, 93, 0, 86, 0, 81, 0, 86, 0, 89, 0, //         F Dm
  93, 88, 84, 88, 93, 0, 88, 0, 91, 86, 83, 86, 91, 0, 86, 0, //     Am G
  89, 84, 81, 84, 89, 0, 84, 0, 88, 83, 80, 83, 88, 0, 83, 0, //     F E
  86, 0, 89, 0, 93, 0, 89, 0, 88, 0, 83, 0, 80, 0, 83, 88, //        Dm E
  81, 0, 84, 0, 88, 0, 93, 0, 88, 0, 0, 0, 81, 0, 0, 0, //           Am
];

const B_LEAD = [
  88, 0, 0, 0, 93, 0, 88, 0, 89, 0, 0, 0, 93, 0, 89, 0, //  Am F   (a blip a beat, a rising tail)
  91, 0, 0, 0, 88, 0, 84, 0, 86, 0, 0, 0, 91, 0, 83, 0, //  C G
  96, 0, 0, 0, 93, 0, 88, 0, 93, 0, 0, 0, 89, 0, 84, 0, //  Am F
  86, 0, 0, 0, 89, 0, 93, 0, 92, 0, 0, 0, 88, 0, 83, 0, //  Dm E
  88, 0, 93, 0, 96, 0, 93, 0, 89, 0, 93, 0, 96, 0, 93, 0, //  Am F
  96, 0, 91, 0, 88, 0, 84, 0, 91, 0, 86, 0, 83, 0, 86, 0, //  C G
  93, 0, 89, 0, 86, 0, 89, 0, 93, 0, 88, 0, 84, 0, 88, 0, //  Dm Am
  92, 0, 88, 0, 83, 0, 88, 0, 92, 0, 88, 0, 0, 0, 0, 0, //    E
];

const BRIDGE_LEAD = [
  96, 0, 0, 0, 0, 0, 0, 0, 89, 0, 0, 0, 0, 0, 84, 0, //  F   (two high chimes and a low echo)
  81, 84, 88, 0, 84, 88, 93, 0, 88, 93, 96, 0, 93, 96, 98, 0, // Dm  (rising three-note flurries, one a beat)
  96, 93, 88, 0, 93, 88, 84, 0, 88, 84, 81, 0, 84, 81, 79, 0, // E   (the same flurries falling)
  88, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 93, 0, 96, 0, //          Am  (one chime, then a rise)
];

const C_LEAD = [
  93, 89, 86, 0, 89, 0, 0, 0, 89, 86, 82, 0, 86, 0, 0, 0, //  Dm B♭
  89, 93, 96, 0, 93, 0, 0, 0, 91, 88, 84, 0, 88, 0, 0, 0, //  F C
  86, 93, 89, 0, 93, 0, 0, 0, 82, 89, 86, 0, 89, 0, 0, 0, //  Dm B♭
  91, 86, 82, 0, 86, 0, 0, 0, 85, 88, 93, 0, 88, 0, 0, 0, //  Gm A
  98, 93, 89, 0, 93, 0, 0, 0, 94, 89, 86, 0, 89, 0, 0, 0, //  Dm B♭
  96, 93, 89, 0, 93, 0, 0, 0, 96, 91, 88, 0, 91, 0, 0, 0, //  F C
  94, 91, 86, 0, 91, 0, 0, 0, 93, 88, 85, 0, 88, 0, 0, 0, //  Gm A
  86, 0, 89, 0, 93, 0, 89, 0, 88, 0, 0, 83, 0, 0, 80, 0, //  Dm E
];

const A2_LEAD = [
  81, 84, 88, 93, 88, 84, 81, 84, 79, 83, 86, 91, 86, 83, 79, 83, //  Am G   (the old loop again)
  88, 84, 81, 84, 88, 93, 88, 84, 83, 88, 91, 88, 83, 79, 83, 88, // Am Em
  93, 0, 89, 84, 0, 81, 0, 0, 91, 0, 86, 83, 0, 79, 0, 0, //         F G   (falling)
  89, 0, 93, 86, 0, 89, 0, 0, 88, 0, 92, 88, 0, 83, 0, 0, //         Dm E
  96, 0, 93, 88, 0, 84, 0, 0, 93, 0, 89, 84, 0, 89, 0, 0, //         Am F
  91, 0, 95, 91, 0, 86, 0, 0, 88, 0, 91, 95, 0, 91, 0, 0, //         G Em
  89, 0, 93, 89, 0, 84, 0, 0, 92, 0, 88, 83, 0, 80, 0, 0, //         F E
  81, 0, 0, 88, 0, 0, 0, 0, 0, 0, 81, 0, 0, 0, 0, 0, //              Am  (a chime, its fifth and a last chime)
];

export const FROZEN_SONG: Song = {
  name: 'Frozen chimes',
  bpm: 130,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'triangle', gain: 0.055, length: 0.9, attack: 0.01 },
    harmony: { wave: 'triangle', gain: 0.025, length: 0.9, attack: 0.01 },
    bass: { wave: 'sine', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Am: two lone chimes, then a falling arpeggio; the bass answers with
      // a root and its fifth in the first bar, then a root, a fifth and a root again.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [45, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 45, 0, 0, 0],
    },
    {
      // Am G | F G | Am Em | F Dm | Am G | F E | Dm E | Am. The old loop,
      // then answers: the same arpeggio shape turned over, then every other
      // step, then shapes that start on the high note; the old bass of a root
      // and a fifth, a blip each beat.
      name: 'A',
      lead: A_LEAD,
      bass: [
        ...beats(45, 52, 43, 50), ...beats(41, 48, 43, 50),
        ...wide(45, 52, 40, 47), ...beats(41, 48, 50, 45),
        ...beats(45, 52, 43, 50), ...beats(41, 48, 40, 47),
        ...beats(50, 45, 40, 47),
        45, 0, 0, 0, 52, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
    {
      // Am F | C G | Am F | Dm E | Am F | C G | Dm Am | E. A tune over the
      // chords: a blip a beat, a high chord tone on each repeat; a drip
      // answers on steps 5 and 12; the bass is a root with a high chord tone.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...drip(76, 81), ...drip(76, 79),
        ...drip(72, 77), ...drip(74, 76),
        ...drip(76, 77), ...drip(72, 74),
        ...drip(77, 76), ...drip(76, 76),
      ],
      bass: [
        ...wide(45, 52, 41, 48), ...wide(48, 55, 43, 50),
        ...wide(45, 52, 41, 48), ...wide(50, 57, 40, 47),
        ...wide(45, 52, 41, 48), ...wide(48, 55, 43, 50),
        ...wide(50, 57, 45, 52), 40, 0, 0, 0, 0, 47, 0, 0, 40, 0, 0, 0, 0, 47, 0, 0,
      ],
    },
    {
      // Dm B♭ | F C | Dm B♭ | Gm A | Dm B♭ | F C | Gm A | Dm E. Turned
      // toward D minor: a bright tune of three quick blips and one more, the bass swaying
      // on each chord.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...sway(50, 46), ...sway(41, 48),
        ...sway(50, 46), ...sway(43, 45),
        ...sway(50, 46), ...sway(41, 48),
        ...sway(43, 45), ...sway(50, 52),
      ],
    },
    {
      // F | Dm | E | Am. The tune gives way to flurries: two high
      // chimes with a low echo, a rising three-note flurry each beat, the
      // same flurries falling, then a single chime and a rise. The bass is
      // a root, then a fifth.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        41, 0, 0, 0, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0,
        50, 0, 0, 0, 0, 0, 0, 0, 0, 0, 57, 0, 0, 0, 0, 0,
        40, 0, 0, 0, 0, 0, 0, 0, 0, 0, 47, 0, 0, 0, 0, 0,
        45, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, 57, 0, 0, 0,
      ],
    },
    {
      // Am G | Am Em | F G | Dm E | Am F | G Em | F E | Am. The old loop,
      // then answers that fall where A rose; drips return for the last four bars.
      name: 'A²',
      lead: A2_LEAD,
      harmony: [
        ...NONE, ...NONE, ...NONE, ...NONE,
        ...drip(76, 81), ...drip(79, 76), ...drip(77, 76), ...drip(76, 0),
      ],
      bass: [
        ...beats(45, 52, 43, 50), ...wide(45, 52, 40, 47),
        ...beats(41, 48, 43, 50), ...beats(50, 45, 40, 47),
        ...beats(45, 52, 41, 48), ...beats(43, 50, 40, 47),
        ...beats(41, 48, 40, 47),
        45, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
