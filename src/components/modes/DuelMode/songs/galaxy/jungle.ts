/**
 * Galaxy Forest Moon's song: a light, bouncy C major pentatonic romp at 132
 * bpm, about 73 s before it repeats. The A section's first bar is the old
 * galaxy loop, note for note (a C, D, E skip up to G and back down through E
 * and D, then A and C D C, over a bass that moves C, G, F, G in pairs).
 *
 * One step is a 16th (114 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in G4 to C6 (the peak is five semitones above
 * the old top note) over a triangle bass in E2-E3 (B bass pickups and Em notes included). A harmony voice (the same
 * square wave at half the lead's gain) joins in C, the Bridge and A². Every note is a
 * short blip. Percussion is hats on the even steps with kicks and snares added.
 *
 * Intro 2 bars · A 8 · B 6 · C 8 · Bridge 4 · A² 8 · Outro 2
 * = 38 bars = 608 steps × 0.1136 s = 69.1 s.
 */
import type { PercHit, Song } from '../../../../../utils/music';

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** A kick on 0 and 10, a snare on 14, hats on 2, 3, 6, 8 and 13. */
const BOUNCE: PercHit[] = [3, 0, 1, 1, 0, 0, 1, 0, 1, 0, 3, 0, 0, 1, 2, 0];
/** A bar's turn: kicks on 0 and 8, hats on 4 and 6, snares on 11 and 14. */
const FILL: PercHit[] = [3, 0, 0, 0, 1, 0, 1, 0, 3, 0, 0, 2, 0, 0, 2, 0];
/** B's beat: kick on 0 and 5, snare on 4 and 12, hats on 2, 8, 10 and 14. */
const CANOPY: PercHit[] = [3, 0, 1, 0, 2, 3, 0, 0, 1, 0, 1, 0, 2, 0, 1, 0];
/** The climax: a kick on each beat, hats on the off-sixteenths, snares on 6 and 14. */
const TROUPE: PercHit[] = [3, 0, 1, 1, 3, 0, 2, 1, 3, 1, 1, 0, 3, 0, 2, 1];

const INTRO_LEAD = [
  0, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 74, 0, 0, 0, 0, //   C  (a C and a D at the half bar)
  76, 0, 0, 0, 0, 0, 79, 0, 0, 0, 0, 0, 76, 74, 72, 0, //   C G  (E, G, then a skip down)
];

const A_LEAD = [
  72, 74, 76, 0, 79, 0, 76, 74, 72, 0, 69, 0, 72, 74, 72, 0, //   C G F G  (the old loop)
  76, 0, 74, 72, 0, 0, 79, 0, 69, 0, 72, 69, 0, 0, 67, 0, //   C Am
  69, 0, 72, 0, 77, 0, 0, 72, 74, 0, 0, 79, 0, 74, 0, 0, //   F G
  72, 74, 76, 0, 79, 0, 0, 0, 74, 0, 71, 0, 67, 0, 0, 0, //   C G
  79, 0, 0, 76, 0, 0, 72, 0, 76, 0, 79, 0, 0, 81, 0, 0, //   C
  76, 0, 0, 79, 0, 76, 0, 0, 71, 0, 0, 0, 76, 0, 71, 0, //   Em
  77, 0, 0, 74, 0, 72, 0, 0, 74, 0, 71, 0, 0, 67, 0, 0, //   F G
  72, 0, 0, 0, 76, 0, 0, 0, 79, 0, 76, 0, 72, 0, 0, 0, //   C
];

const B_LEAD = [
  81, 0, 0, 76, 0, 0, 72, 0, 0, 69, 0, 0, 72, 0, 76, 0, //   Am  (a skipping fall, then a climb)
  77, 0, 0, 0, 81, 0, 0, 77, 0, 0, 72, 0, 0, 69, 0, 0, //   F
  79, 0, 76, 0, 0, 76, 79, 0, 81, 0, 0, 0, 79, 0, 0, 76, //   C
  74, 74, 0, 0, 79, 0, 0, 74, 71, 0, 0, 0, 67, 0, 0, 71, //   G
  69, 0, 72, 0, 76, 0, 81, 0, 0, 0, 76, 0, 0, 72, 0, 0, //   Am
  77, 0, 0, 81, 0, 0, 77, 0, 0, 72, 0, 0, 77, 0, 0, 0, //   F
];

const C_LEAD = [
  81, 0, 84, 0, 81, 0, 77, 0, 81, 0, 0, 84, 0, 0, 81, 0, //   F  (the climax: leaps to the high C)
  83, 0, 79, 0, 0, 74, 0, 79, 83, 0, 0, 0, 79, 0, 74, 0, //   G
  81, 0, 79, 0, 0, 76, 0, 72, 0, 0, 69, 0, 72, 76, 0, 0, //   Am
  83, 0, 0, 0, 79, 0, 76, 0, 0, 79, 0, 83, 0, 0, 76, 0, //   Em
  84, 0, 81, 0, 0, 77, 0, 0, 81, 0, 0, 0, 84, 0, 81, 0, //   F
  79, 79, 0, 83, 0, 79, 0, 74, 0, 0, 79, 0, 83, 0, 0, 0, //   G
  84, 0, 0, 79, 0, 0, 76, 0, 0, 79, 0, 0, 84, 0, 0, 0, //   C
  79, 0, 76, 0, 72, 0, 0, 76, 74, 0, 71, 0, 67, 0, 0, 0, //   C G
];

const BRIDGE_LEAD = [
  0, 0, 0, 0, 0, 0, 69, 72, 74, 76, 0, 0, 0, 0, 0, 0, //   Am  (a four-note run up the scale, mid bar)
  0, 72, 77, 0, 0, 0, 0, 0, 0, 77, 81, 0, 0, 0, 0, 0, //   F   (two pairs of notes, a fourth or third apart)
  0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0, //   G   (a G and a D)
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 67, 69, 71, //   C   (a rise that leads back to the old loop's C)
];

const A2_LEAD = [
  72, 74, 76, 0, 79, 0, 76, 74, 72, 0, 69, 0, 72, 74, 72, 0, //   C G F G  (the old loop again)
  76, 0, 0, 72, 0, 69, 0, 0, 0, 74, 0, 71, 0, 0, 67, 0, //   Am G
  77, 0, 72, 0, 69, 0, 0, 0, 76, 0, 0, 72, 0, 79, 0, 0, //   F C
  79, 0, 0, 76, 0, 71, 0, 0, 77, 0, 0, 0, 81, 0, 77, 0, //   Em F
  74, 0, 79, 0, 0, 74, 0, 0, 81, 0, 0, 0, 76, 0, 72, 69, //   G Am
  72, 0, 77, 0, 0, 72, 0, 0, 71, 0, 74, 0, 0, 79, 0, 0, //   F G
  79, 0, 0, 76, 0, 0, 72, 0, 69, 0, 0, 72, 0, 76, 0, 0, //   C Am
  72, 0, 0, 0, 76, 0, 0, 0, 79, 0, 0, 0, 76, 0, 72, 0, //   C
];

const OUTRO_LEAD = [
  72, 74, 76, 0, 0, 0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 0, //   C  (the old loop's first three notes, then G)
  72, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, //     C  (a last C, then a G below)
];

export const GALAXY_JUNGLE_SONG: Song = {
  name: 'Galaxy Forest Moon romp',
  bpm: 132,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.058, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.029, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // C, C G: two bass blips in the first bar, a hat pulse from the second.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        48, 0, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0,
        48, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...NONE, ...HATS],
    },
    {
      // C G F G | C Am | F G | C G | C | Em | F G | C. The old loop, then a
      // second pass that skips round the pentatonic scale; a new bass figure
      // most bars.
      name: 'A',
      lead: A_LEAD,
      bass: [
        48, 0, 48, 0, 43, 0, 43, 0, 41, 0, 41, 0, 43, 0, 43, 0, // the old loop's bass
        48, 0, 48, 0, 0, 48, 0, 0, 45, 0, 45, 0, 0, 45, 0, 0,
        41, 0, 0, 41, 0, 0, 41, 0, 43, 0, 0, 43, 0, 0, 43, 0,
        48, 0, 48, 0, 48, 0, 0, 0, 43, 0, 43, 0, 43, 0, 0, 0,
        48, 0, 0, 0, 48, 0, 48, 0, 0, 0, 48, 0, 43, 0, 0, 0,
        40, 0, 40, 0, 0, 0, 40, 0, 47, 0, 0, 0, 40, 0, 0, 0,
        41, 0, 41, 0, 0, 0, 41, 0, 43, 0, 43, 0, 0, 0, 43, 0,
        48, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 48, 0, 0, 0,
      ],
      perc: [...BOUNCE, ...BOUNCE, ...BOUNCE, ...BOUNCE, ...BOUNCE, ...BOUNCE, ...BOUNCE, ...FILL],
    },
    {
      // Am F C G | Am F: a skipping fall and a climb, no harmony; the bass
      // hops from the root up to the fifth.
      name: 'B',
      lead: B_LEAD,
      bass: [
        45, 0, 0, 0, 45, 0, 0, 52, 0, 0, 45, 0, 0, 0, 52, 0, // Am
        41, 0, 0, 0, 41, 0, 0, 48, 0, 0, 41, 0, 0, 0, 48, 0, // F
        48, 0, 0, 0, 48, 0, 0, 43, 0, 0, 48, 0, 0, 0, 43, 0, // C
        43, 0, 0, 0, 43, 0, 0, 50, 0, 0, 43, 0, 0, 0, 50, 0, // G
        45, 0, 45, 0, 0, 0, 52, 0, 45, 0, 0, 45, 0, 0, 52, 0, // Am
        41, 0, 41, 0, 0, 0, 48, 0, 41, 0, 0, 41, 0, 0, 48, 0, // F
      ],
      perc: [...CANOPY, ...CANOPY, ...CANOPY, ...CANOPY, ...CANOPY, ...FILL],
    },
    {
      // F G Am Em | F G C | C G. The climax: the lead leaps to the high C, the
      // harmony voice adds two chord blips a bar, a stomping bass.
      name: 'C',
      lead: C_LEAD,
      harmony: [
        0, 0, 72, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, // F
        0, 74, 0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 0, 0, // G
        0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, // Am
        0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, // Em
        0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, // F
        0, 0, 71, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0, // G
        0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, // C
        0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, 71, 0, 0, 0, // C G
      ],
      bass: [
        41, 0, 0, 41, 0, 48, 0, 0, 41, 0, 0, 41, 0, 0, 48, 0, // F
        43, 0, 43, 0, 0, 50, 0, 43, 0, 0, 43, 0, 0, 50, 0, 0, // G
        45, 0, 0, 0, 45, 0, 45, 0, 52, 0, 0, 0, 52, 0, 52, 0, // Am
        40, 40, 0, 0, 47, 0, 40, 0, 0, 0, 40, 47, 0, 0, 40, 0, // Em
        41, 0, 41, 41, 0, 0, 48, 0, 41, 0, 0, 0, 48, 0, 41, 41, // F
        43, 0, 0, 0, 50, 50, 0, 0, 43, 0, 43, 0, 0, 0, 50, 0, // G
        48, 0, 0, 48, 0, 0, 43, 0, 48, 48, 0, 0, 43, 0, 0, 43, // C
        48, 0, 0, 48, 0, 0, 0, 0, 43, 0, 0, 43, 0, 0, 43, 0, // C G
      ],
      perc: [...TROUPE, ...TROUPE, ...TROUPE, ...TROUPE, ...TROUPE, ...TROUPE, ...TROUPE, ...FILL],
    },
    {
      // Am F G C: the lead makes short moves (a run, two pairs, two single
      // notes and a three-note rise at the end); the harmony voice pulses on
      // the beats, the bass blips on the off-beats, hats every three steps from
      // the second step, and the drums stop half way through the last bar.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      harmony: [
        64, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, // Am
        69, 0, 0, 0, 65, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, // F
        67, 0, 0, 0, 71, 0, 0, 0, 67, 0, 0, 0, 71, 0, 0, 0, // G
        64, 0, 0, 0, 67, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0, // C
      ],
      bass: [
        0, 0, 45, 0, 0, 0, 45, 0, 0, 0, 45, 0, 0, 0, 45, 0,
        0, 0, 41, 0, 0, 0, 41, 0, 0, 0, 41, 0, 0, 0, 41, 0,
        0, 0, 43, 0, 0, 0, 43, 0, 0, 0, 43, 0, 0, 0, 43, 0,
        0, 0, 48, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [
        0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
        3, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
        3, 0, 1, 0, 0, 1, 0, 0, 3, 0, 1, 0, 0, 1, 0, 0,
        3, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
    {
      // C G F G | Am G | F C | Em F | G Am | F G | C Am | C. The old loop,
      // then new lines with the harmony voice on a few chord blips a bar.
      name: 'A²',
      lead: A2_LEAD,
      harmony: [
        ...NONE,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, // Am G
        0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 0, 0, 67, 0, // F C
        0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, // Em F
        0, 0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, // G Am
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
      bass: [
        48, 0, 48, 0, 43, 0, 43, 0, 41, 0, 41, 0, 43, 0, 43, 0, // the old loop's bass
        45, 0, 0, 0, 45, 0, 0, 0, 43, 0, 0, 0, 0, 43, 0, 0,
        41, 0, 41, 0, 0, 0, 41, 0, 48, 0, 0, 0, 48, 0, 48, 0,
        40, 0, 0, 0, 40, 0, 0, 0, 41, 0, 0, 41, 0, 0, 41, 0,
        43, 0, 43, 43, 0, 0, 0, 0, 45, 0, 0, 0, 45, 0, 45, 0,
        41, 0, 0, 0, 0, 41, 0, 0, 43, 0, 0, 0, 0, 43, 0, 0,
        48, 0, 48, 0, 0, 0, 48, 0, 45, 0, 0, 45, 0, 0, 45, 0,
        48, 0, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...BOUNCE, ...BOUNCE, ...BOUNCE, ...BOUNCE, ...BOUNCE, ...BOUNCE, ...BOUNCE, ...HATS],
    },
    {
      // C, C: the old loop's first three notes and a G; then one last C and G.
      name: 'Outro',
      lead: OUTRO_LEAD,
      bass: [
        48, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 0, 0, 0,
        48, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
