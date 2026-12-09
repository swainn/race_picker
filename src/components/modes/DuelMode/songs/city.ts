/**
 * City Street's song: a bright C major arcade tune at 140 bpm, about 75 s
 * before it repeats. The A section's first bar is the stage's old 16-step
 * loop, note for note.
 *
 * One step is a 16th (107 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in C5–C6 (the climaxes reach F6, five semitones
 * above the old top note)
 * and a triangle bass plays roots and fifths in F2–G3, as the old loop did.
 * Every note is a short blip. Hats tick on the even steps.
 *
 * Intro 4 bars · A 8 · B 8 · C 8 · Breakdown 4 · A² 8 · Outro 4
 * = 44 bars = 704 steps × 0.1071 s = 75.4 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

/** Eight bass notes, one per two steps. */
function eighths(...notes: number[]): number[] {
  return notes.flatMap((n) => [n, 0]);
}

function rep<T>(bar: T[], times: number): T[] {
  return Array.from({ length: times }, () => bar).flat();
}

/** Hats on the even steps. */
const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** Kick on 1 and 3, snare on 2 and 4, hats on the off-beats. */
const GROOVE: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0];
/** Kick, snare and hat with a snare fill at the bar's end. */
const FILL: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 2, 2, 2];

const INTRO_LEAD = [
  72, 0, 0, 0, 76, 0, 0, 0, 79, 0, 0, 0, 84, 0, 0, 0, //     C    (arpeggio up)
  77, 0, 0, 0, 81, 0, 0, 0, 84, 0, 0, 0, 81, 0, 0, 0, //     F
  79, 0, 0, 0, 83, 0, 0, 0, 86, 0, 0, 0, 83, 0, 0, 0, //     G
  79, 0, 0, 83, 0, 0, 86, 0, 83, 0, 79, 0, 74, 0, 0, 0, //    G    (turns into A)
];

const A_LEAD = [
  72, 0, 76, 79, 84, 0, 79, 76, 74, 0, 77, 81, 79, 76, 72, 0, // C | F G    (the old loop)
  69, 0, 72, 76, 81, 0, 76, 72, 71, 0, 74, 79, 77, 74, 71, 0, // Am | G
  77, 0, 81, 84, 81, 0, 77, 81, 79, 0, 76, 79, 84, 79, 76, 0, // F | C
  74, 0, 77, 81, 77, 0, 74, 77, 79, 0, 77, 74, 71, 0, 74, 0, //  Dm | G    (half cadence)
  72, 0, 76, 79, 84, 0, 79, 76, 77, 0, 81, 84, 81, 0, 77, 0, //  C | F
  76, 0, 79, 83, 88, 0, 83, 79, 81, 0, 84, 81, 76, 0, 72, 0, //  Em | Am
  77, 0, 81, 84, 89, 0, 84, 81, 79, 0, 83, 86, 83, 79, 74, 0, // F | G
  84, 0, 79, 76, 72, 0, 76, 79, 84, 0, 0, 0, 72, 0, 0, 0, //     C         (full close)
];

const B_LEAD = [
  81, 0, 0, 81, 79, 0, 76, 0, 72, 0, 76, 79, 81, 0, 0, 0, //     Am
  77, 0, 0, 77, 76, 0, 72, 0, 69, 0, 72, 76, 77, 0, 0, 0, //     F
  79, 0, 0, 79, 77, 0, 74, 0, 71, 0, 74, 77, 79, 0, 0, 0, //     G
  83, 0, 80, 0, 76, 0, 80, 0, 83, 0, 88, 0, 83, 0, 80, 0, //     E    (the G sharp)
  81, 84, 81, 0, 79, 0, 76, 0, 81, 0, 84, 0, 88, 0, 84, 0, //    Am
  74, 0, 77, 81, 84, 0, 81, 77, 74, 0, 77, 0, 81, 0, 77, 0, //   Dm
  79, 0, 83, 86, 83, 0, 79, 83, 86, 0, 83, 0, 79, 0, 74, 0, //   G
  80, 83, 86, 0, 83, 80, 76, 0, 80, 0, 83, 0, 76, 0, 0, 0, //    E7   (leans back to C)
];

/** Chord tones on the off-beats (E/G over C, and so on), under the B lead. */
const B_HARMONY = [
  0, 0, 72, 0, 0, 0, 76, 0, 0, 0, 72, 0, 0, 0, 76, 0, //   Am: C5 E5
  0, 0, 69, 0, 0, 0, 72, 0, 0, 0, 69, 0, 0, 0, 72, 0, //   F:  A4 C5
  0, 0, 71, 0, 0, 0, 74, 0, 0, 0, 71, 0, 0, 0, 74, 0, //   G:  B4 D5
  0, 0, 68, 0, 0, 0, 71, 0, 0, 0, 68, 0, 0, 0, 71, 0, //   E:  G#4 B4
  0, 0, 72, 0, 0, 0, 76, 0, 0, 0, 72, 0, 0, 0, 76, 0, //   Am
  0, 0, 65, 0, 0, 0, 69, 0, 0, 0, 65, 0, 0, 0, 69, 0, //   Dm: F4 A4
  0, 0, 71, 0, 0, 0, 74, 0, 0, 0, 71, 0, 0, 0, 74, 0, //   G
  0, 0, 68, 0, 0, 0, 71, 0, 0, 0, 68, 0, 0, 0, 71, 0, //   E
];

const C_LEAD = [
  84, 0, 0, 84, 0, 81, 0, 0, 84, 0, 0, 84, 0, 88, 0, 0, //    F    (a call, then a leap)
  83, 0, 0, 83, 0, 79, 0, 0, 83, 0, 0, 83, 0, 86, 0, 0, //    G
  79, 0, 0, 79, 0, 76, 0, 0, 79, 0, 0, 79, 0, 83, 0, 0, //    Em
  81, 0, 76, 0, 72, 0, 76, 0, 81, 0, 0, 0, 84, 0, 0, 0, //    Am
  77, 0, 0, 77, 0, 74, 0, 0, 81, 0, 0, 81, 0, 77, 0, 0, //    Dm
  79, 0, 83, 0, 86, 0, 83, 0, 79, 0, 74, 0, 71, 0, 0, 0, //   G
  84, 0, 79, 0, 76, 0, 79, 0, 84, 0, 88, 0, 84, 0, 79, 0, //   C
  77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 83, 0, 86, 0, 83, 0, //   F | G (climbing back)
];

const BREAK_LEAD = [
  76, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, //     C    (two lone notes)
  77, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0, //     F
  79, 0, 0, 0, 83, 0, 0, 0, 79, 0, 0, 0, 74, 0, 0, 0, //    G
  79, 0, 0, 0, 83, 0, 79, 0, 74, 0, 77, 0, 79, 0, 83, 0, // G    (building to A²)
];

const A2_LEAD = [
  72, 0, 76, 79, 84, 0, 79, 76, 74, 0, 77, 81, 79, 76, 72, 0, // C | F G    (the old loop again)
  76, 0, 79, 84, 88, 0, 84, 79, 77, 0, 81, 84, 81, 79, 77, 0, // C | F      (the hook a third higher)
  76, 0, 72, 76, 79, 0, 76, 72, 74, 0, 77, 79, 83, 0, 79, 77, // C | G
  84, 0, 83, 0, 81, 0, 79, 0, 77, 0, 76, 0, 74, 0, 72, 0, //    F | C      (a run down the scale)
  81, 0, 77, 81, 84, 0, 81, 77, 79, 0, 76, 79, 84, 0, 79, 0, // F | C
  74, 0, 77, 0, 81, 0, 77, 0, 71, 0, 74, 0, 79, 0, 74, 0, //    Dm | G
  72, 0, 76, 79, 84, 0, 88, 84, 86, 0, 83, 79, 83, 0, 79, 0, // C | G
  84, 0, 79, 76, 72, 0, 76, 79, 84, 0, 0, 0, 79, 0, 72, 0, //   C          (full close)
];

/** Silent for the first four bars; chord tones on the off-beats join for the last four. */
const A2_HARMONY = [
  ...rep([0], 16 * 4),
  0, 0, 69, 0, 0, 0, 72, 0, 0, 0, 64, 0, 0, 0, 67, 0, //   F: A4 C5 | C: E4 G4
  0, 0, 65, 0, 0, 0, 69, 0, 0, 0, 71, 0, 0, 0, 74, 0, //   Dm: F4 A4 | G: B4 D5
  0, 0, 64, 0, 0, 0, 67, 0, 0, 0, 71, 0, 0, 0, 74, 0, //   C: E4 G4 | G: B4 D5
  ...rep([0], 16),
];

const OUTRO_LEAD = [
  76, 0, 72, 0, 79, 0, 0, 0, 77, 0, 74, 0, 81, 0, 0, 0, //     C | Dm
  79, 0, 76, 0, 84, 0, 0, 0, 83, 0, 79, 0, 74, 0, 0, 0, //     C | G
  81, 0, 77, 0, 84, 0, 0, 0, 79, 0, 76, 0, 72, 0, 0, 0, //     F | C
  79, 0, 0, 0, 77, 0, 0, 0, 76, 0, 0, 0, 72, 0, 0, 0, //       C    (down to the tonic)
];

export const CITY_SONG: Song = {
  name: 'City Street arcade tune',
  bpm: 140,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.06, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.03, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // C, F, G, G: a slow arpeggio climbing each chord; bass on the beats,
      // a kick on beats 1 and 3 in the last two bars.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        ...eighths(48, 0, 48, 0, 48, 0, 48, 0),
        ...eighths(41, 0, 41, 0, 41, 0, 41, 0),
        ...eighths(43, 0, 43, 0, 43, 0, 43, 0),
        ...eighths(43, 0, 50, 0, 43, 0, 50, 0),
      ],
      perc: [...rep<PercHit>([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 2), ...rep(HATS, 2)],
    },
    {
      // C F G | Am G | F C | Dm G | C F | Em Am | F G | C. The old loop, an
      // answer, a half cadence, the tune again, a climb, and a close. Full
      // texture with hats on the even steps.
      name: 'A',
      lead: A_LEAD,
      bass: [
        ...eighths(48, 55, 48, 55, 41, 48, 43, 50), // the old loop's bass
        ...eighths(45, 52, 45, 52, 43, 50, 43, 50),
        ...eighths(41, 48, 41, 48, 48, 55, 48, 55),
        ...eighths(50, 45, 50, 45, 43, 50, 43, 50),
        ...eighths(48, 55, 48, 55, 41, 48, 41, 48),
        ...eighths(52, 47, 52, 47, 45, 52, 45, 52),
        ...eighths(41, 48, 41, 48, 43, 50, 43, 50),
        ...eighths(48, 55, 48, 55, 48, 55, 48, 0),
      ],
      perc: rep(HATS, 8),
    },
    {
      // Am F G E | Am Dm G E7. The minor side: a syncopated lead that stops
      // and starts, a G sharp in the E bars, chord-tone blips on the
      // off-beats and a pumping bass; kick and snare join the hats.
      name: 'B',
      lead: B_LEAD,
      harmony: B_HARMONY,
      bass: [
        ...eighths(45, 0, 45, 52, 45, 0, 45, 52),
        ...eighths(41, 0, 41, 48, 41, 0, 41, 48),
        ...eighths(43, 0, 43, 50, 43, 0, 43, 50),
        ...eighths(52, 0, 52, 47, 52, 0, 52, 47),
        ...eighths(45, 0, 45, 52, 45, 0, 45, 52),
        ...eighths(50, 0, 50, 45, 50, 0, 50, 45),
        ...eighths(43, 0, 43, 50, 43, 0, 43, 50),
        ...eighths(52, 0, 52, 47, 52, 0, 52, 47),
      ],
      perc: [...rep(GROOVE, 7), ...FILL],
    },
    {
      // F G Em Am | Dm G C F-G. Repeated call notes that leap, then answer
      // with a falling line; the bass walks every beat; the harmony drops out.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...eighths(41, 48, 45, 48, 41, 48, 45, 48),
        ...eighths(43, 50, 47, 50, 43, 50, 47, 50),
        ...eighths(52, 47, 43, 47, 52, 47, 43, 47),
        ...eighths(45, 52, 48, 52, 45, 52, 48, 52),
        ...eighths(50, 45, 41, 45, 50, 45, 41, 45),
        ...eighths(43, 50, 47, 50, 43, 50, 47, 50),
        ...eighths(48, 55, 52, 55, 48, 55, 52, 55),
        ...eighths(41, 48, 45, 48, 43, 50, 47, 50),
      ],
      perc: [...rep(GROOVE, 7), ...FILL],
    },
    {
      // C F G G. Everything thins to a few lone lead notes over quarter-note
      // bass and a kick on beat 1 of each bar, then the hats return.
      name: 'Breakdown',
      lead: BREAK_LEAD,
      bass: [
        ...eighths(48, 0, 0, 0, 48, 0, 0, 0),
        ...eighths(41, 0, 0, 0, 41, 0, 0, 0),
        ...eighths(43, 0, 0, 0, 43, 0, 0, 0),
        ...eighths(43, 0, 43, 0, 50, 0, 50, 0),
      ],
      perc: [
        ...rep<PercHit>([3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3),
        ...HATS,
      ],
    },
    {
      // C F G | C F | C G | F C | F C | Dm G | C G | C. The old loop, then
      // new bars: the hook a third higher, a rest-and-leap, a scale run down,
      // and a high close. Full texture again.
      name: 'A²',
      lead: A2_LEAD,
      harmony: A2_HARMONY,
      bass: [
        ...eighths(48, 55, 48, 55, 41, 48, 43, 50),
        ...eighths(48, 55, 48, 55, 41, 48, 41, 48),
        ...eighths(48, 55, 48, 55, 43, 50, 43, 50),
        ...eighths(41, 48, 41, 48, 48, 55, 48, 55),
        ...eighths(41, 48, 41, 48, 48, 55, 48, 55),
        ...eighths(50, 45, 50, 45, 43, 50, 43, 50),
        ...eighths(48, 55, 48, 55, 43, 50, 43, 50),
        ...eighths(48, 55, 48, 55, 48, 55, 48, 0),
      ],
      perc: [...rep(HATS, 7), ...FILL],
    },
    {
      // C Dm | C G | F C | C. The lead pecks out the chord tones with a rest
      // between, over a bass that slows to a bar-long pattern, hats fading
      // out in the last bar.
      name: 'Outro',
      lead: OUTRO_LEAD,
      bass: [
        ...eighths(48, 0, 55, 0, 50, 0, 45, 0),
        ...eighths(48, 0, 55, 0, 43, 0, 50, 0),
        ...eighths(41, 0, 48, 0, 48, 0, 55, 0),
        ...eighths(48, 0, 0, 0, 0, 0, 0, 0),
      ],
      perc: [
        ...rep(HATS, 2),
        ...rep<PercHit>([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 1),
        ...rep<PercHit>([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 1),
      ],
    },
  ],
};
