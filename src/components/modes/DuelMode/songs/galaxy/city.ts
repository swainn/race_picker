/**
 * Galaxy Capital's song: a broad, stately C major processional at 96 bpm,
 * about 80 s before it repeats. The A section's first bar is the old galaxy
 * loop, note for note (C, E, G, A and back down, one note every three steps,
 * over a bass that steps C, F, G, C a beat at a time). There are no drums.
 *
 * One step is a 16th (156 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A triangle lead plays in C4 to F6 (the peak is five semitones above
 * the old top note) over a sine bass in E2-G3 roots. A harmony voice (the
 * same triangle wave at half the lead's gain) joins in B, C and A². Every
 * note is a short blip.
 *
 * Intro 2 bars · A 8 · Bridge 4 · B 8 · C 6 · A² 4
 * = 32 bars = 512 steps × 0.15625 s = 80 s.
 */
import type { Song } from '../../../../../utils/music';

const NONE_BAR = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

const INTRO_LEAD = [
  72, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, //   C  (a low C, a high G)
  0, 0, 0, 0, 81, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, //   F C  (A, then C)
];

const A_LEAD = [
  72, 0, 0, 76, 0, 0, 79, 0, 81, 0, 79, 0, 76, 0, 72, 0, //   C F G C  (the old loop)
  81, 0, 0, 0, 76, 0, 0, 0, 77, 0, 0, 0, 81, 0, 79, 0, //   Am F
  79, 0, 0, 76, 0, 0, 74, 0, 72, 0, 0, 0, 0, 0, 0, 0, //   G C
  77, 0, 0, 74, 0, 0, 69, 0, 71, 0, 0, 74, 0, 0, 79, 0, //   Dm G
  76, 0, 0, 79, 0, 0, 81, 0, 0, 0, 76, 0, 0, 0, 72, 0, //   C Am
  77, 0, 0, 0, 81, 0, 0, 77, 79, 0, 0, 74, 0, 0, 71, 0, //   F G
  76, 0, 79, 0, 71, 0, 0, 0, 72, 0, 76, 0, 81, 0, 0, 0, //   Em Am
  77, 0, 0, 0, 81, 0, 0, 0, 79, 0, 0, 0, 72, 0, 0, 0, //   F G C
];

const BRIDGE_LEAD = [
  0, 0, 0, 0, 84, 83, 81, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Am  (a three-note staircase down, high up)
  0, 0, 0, 0, 0, 0, 0, 79, 77, 76, 0, 0, 0, 0, 0, 0, //   F   (the next three, lower)
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 74, 72, 71, 0, 0, 0, //   G   (the next three, lower still)
  67, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, //   C   (G, then a last C)
];

const B_LEAD = [
  81, 0, 0, 0, 77, 0, 0, 0, 72, 0, 77, 0, 0, 0, 81, 0, //   F  (broad leaps over the chord)
  79, 0, 74, 0, 0, 0, 79, 0, 71, 0, 0, 74, 0, 0, 79, 0, //   G
  76, 0, 0, 79, 0, 0, 76, 0, 71, 0, 0, 0, 76, 0, 0, 0, //   Em
  81, 0, 0, 0, 0, 76, 0, 0, 72, 0, 0, 76, 0, 0, 81, 0, //   Am
  77, 0, 0, 74, 0, 0, 77, 0, 69, 0, 0, 0, 74, 0, 77, 0, //   Dm
  74, 0, 79, 0, 0, 0, 74, 0, 71, 0, 0, 0, 67, 0, 0, 0, //   G
  72, 0, 76, 0, 79, 0, 0, 0, 76, 0, 0, 72, 0, 0, 67, 0, //   C
  72, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, //   C  (two notes, a pause before the climax)
];

const C_LEAD = [
  77, 0, 81, 0, 84, 0, 0, 81, 77, 0, 0, 81, 84, 0, 86, 0, //   F  (the climax: eighths up to the high D)
  83, 0, 0, 0, 79, 0, 74, 0, 0, 0, 79, 0, 83, 0, 0, 86, //   G
  84, 0, 0, 81, 76, 0, 0, 81, 84, 0, 81, 0, 76, 0, 72, 0, //   Am
  83, 0, 0, 79, 76, 0, 0, 79, 83, 0, 0, 0, 79, 0, 76, 0, //   Em
  77, 81, 84, 81, 77, 0, 72, 0, 79, 83, 86, 83, 79, 0, 74, 0, //   F G  (sixteenths in groups of four)
  84, 0, 0, 0, 79, 0, 0, 0, 76, 0, 0, 0, 72, 0, 0, 0, //   C
];

const A2_LEAD = [
  72, 0, 0, 76, 0, 0, 79, 0, 81, 0, 79, 0, 76, 0, 72, 0, //   C F G C  (the old loop again)
  81, 0, 0, 79, 0, 0, 76, 0, 77, 0, 0, 0, 0, 0, 74, 0, //   Am Dm
  79, 0, 0, 0, 83, 0, 0, 79, 76, 0, 0, 0, 72, 0, 0, 0, //   G C
  77, 0, 0, 0, 81, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, //   F C  (settling)
];

export const GALAXY_CITY_SONG: Song = {
  name: 'Galaxy Capital processional',
  bpm: 96,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'triangle', gain: 0.06, length: 0.9, attack: 0.01 },
    harmony: { wave: 'triangle', gain: 0.03, length: 0.9, attack: 0.01 },
    bass: { wave: 'sine', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  sections: [
    {
      // C, F C: one bass blip a bar, then two.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        48, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        53, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0,
      ],
    },
    {
      // C F G C | Am F | G C | Dm G | C Am | F G | Em Am | F G C. The old
      // loop, then a processional of wide steps; a bass blip or two per beat.
      name: 'A',
      lead: A_LEAD,
      bass: [
        48, 0, 0, 0, 53, 0, 0, 0, 55, 0, 0, 0, 48, 0, 0, 0, // the old loop's bass
        45, 0, 0, 0, 0, 0, 0, 0, 41, 0, 0, 0, 0, 0, 0, 0,
        43, 0, 0, 0, 0, 0, 43, 0, 48, 0, 0, 0, 0, 0, 0, 0,
        50, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 0, 43, 0,
        48, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0, 0,
        41, 0, 0, 0, 0, 0, 41, 0, 43, 0, 0, 0, 0, 0, 43, 0,
        40, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0, 45,
        41, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 48, 0, 0, 0,
      ],
    },
    {
      // Am F G C: a staircase of three notes a bar, going down from the high
      // A; just a bass blip or two.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        45, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 41, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        48, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
    {
      // F G Em Am | Dm G C C: broad leaps, the harmony voice answering on
      // two chord blips a bar, a bass that rests on the root.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, // F
        0, 0, 0, 71, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, // G
        0, 0, 0, 0, 0, 71, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, // Em
        0, 0, 72, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, // Am
        0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 65, 0, 0, 0, // Dm
        0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, // G
        0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, // C
        0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, // C
      ],
      bass: [
        53, 0, 0, 0, 0, 0, 0, 0, 0, 0, 53, 0, 0, 0, 0, 0, // F
        55, 0, 0, 0, 0, 0, 0, 0, 0, 0, 55, 0, 0, 0, 0, 0, // G
        52, 0, 0, 0, 0, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, // Em
        45, 0, 0, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, // Am
        50, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50, 0, 0, 0, 0, 0, // Dm
        43, 0, 0, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 0, // G
        48, 0, 0, 0, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, // C
        48, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, // C
      ],
    },
    {
      // F G Am Em | F G | C. The climax: eighths up to the high D, sixteenths
      // in groups of four; the harmony voice doubles a third below on the
      // strong beats and the bass moves twice a bar.
      name: 'C',
      lead: C_LEAD,
      harmony: [
        0, 0, 0, 0, 77, 0, 0, 0, 0, 0, 0, 0, 81, 0, 0, 0, // F
        0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, // G
        0, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, // Am
        0, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, // Em
        0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, // F G
        0, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, // C
      ],
      bass: [
        53, 0, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0, // F
        55, 0, 0, 0, 0, 0, 0, 0, 50, 0, 0, 0, 0, 0, 0, 0, // G
        45, 0, 0, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, 0, 0, // Am
        40, 0, 0, 0, 0, 0, 0, 0, 47, 0, 0, 0, 0, 0, 0, 0, // Em
        53, 0, 0, 0, 0, 0, 0, 0, 55, 0, 0, 0, 0, 0, 0, 0, // F G
        48, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 0, 48, 0, 0, 0, // C
      ],
    },
    {
      // C F G C | Am Dm | G C | F C. The old loop, then a calm close; the
      // harmony voice trails the lead.
      name: 'A²',
      lead: A2_LEAD,
      harmony: [
        ...NONE_BAR,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, // Am Dm
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, // G C
        ...NONE_BAR,
      ],
      bass: [
        48, 0, 0, 0, 53, 0, 0, 0, 55, 0, 0, 0, 48, 0, 0, 0, // the old loop's bass
        45, 0, 0, 0, 0, 0, 0, 0, 50, 0, 0, 0, 0, 0, 0, 0,
        43, 0, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0,
        41, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
