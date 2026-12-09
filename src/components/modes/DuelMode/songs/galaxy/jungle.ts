/**
 * Galaxy Forest Moon's song: a light, bouncy C major pentatonic romp at 132
 * bpm, about 73 s before it repeats. The A section's first bar is the old
 * galaxy loop, note for note (a C, D, E skip up to G and back down through E
 * and D, then A and C D C, over a bass that moves C, G, F, G in pairs).
 *
 * One step is a 16th (114 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in G4 to C6 (the peak is five semitones above
 * the old top note) over a triangle bass in E2-D3. A harmony voice (the same
 * square wave at half the lead's gain) joins in C and A². Every note is a
 * short blip. Percussion is hats on the even steps with kicks and snares added.
 *
 * Intro 2 bars · A 8 · B 8 · C 8 · Bridge 4 · A² 8 · Outro 2
 * = 40 bars = 640 steps × 0.1136 s = 72.7 s.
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
  79, 0, 74, 0, 71, 0, 74, 0, 79, 0, 0, 0, 0, 0, 71, 74, //   G
  72, 0, 0, 76, 0, 79, 0, 0, 76, 0, 72, 0, 0, 0, 0, 0, //   C
];

const C_LEAD = [
  81, 0, 84, 0, 81, 0, 77, 0, 81, 0, 0, 84, 0, 0, 81, 0, //   F  (the climax: leaps to the high C)
  83, 0, 79, 0, 74, 0, 79, 0, 83, 0, 0, 79, 0, 0, 74, 0, //   G
  81, 0, 0, 79, 76, 0, 0, 72, 69, 0, 72, 0, 76, 0, 79, 0, //   Am
  83, 0, 79, 0, 76, 0, 0, 79, 83, 0, 0, 0, 79, 76, 0, 0, //   Em
  84, 0, 81, 0, 0, 77, 0, 0, 81, 0, 0, 0, 84, 0, 81, 0, //   F
  79, 79, 0, 83, 0, 79, 0, 74, 0, 0, 79, 0, 83, 0, 0, 0, //   G
  84, 0, 0, 79, 0, 0, 76, 0, 0, 79, 0, 0, 84, 0, 0, 0, //   C
  79, 0, 76, 0, 72, 0, 0, 76, 74, 0, 71, 0, 67, 0, 0, 0, //   C G
];

const BRIDGE_LEAD = [
  79, 0, 0, 0, 0, 76, 0, 0, 0, 0, 74, 0, 0, 0, 0, 72, //   Am  (raindrops five steps apart, falling)
  0, 0, 69, 0, 0, 0, 0, 72, 0, 0, 0, 0, 74, 0, 0, 0, //   F   (three drops climbing)
  76, 0, 0, 74, 0, 0, 72, 0, 0, 69, 0, 0, 67, 0, 0, 0, //   G   (drops three steps apart, falling)
  72, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 0, //   C   (a low C, a high G)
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
  72, 0, 0, 0, 0, 76, 0, 0, 0, 0, 79, 0, 0, 0, 0, 0, //   C  (C, E, G)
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
      // Am F C G | Am F G C: a skipping fall and a climb, no harmony; the bass
      // hops from the root up to the fifth.
      name: 'B',
      lead: B_LEAD,
      bass: [
        45, 0, 0, 0, 45, 0, 0, 52, 0, 0, 45, 0, 0, 0, 52, 0, // Am
        41, 0, 0, 0, 41, 0, 0, 48, 0, 0, 41, 0, 0, 0, 48, 0, // F
        48, 0, 0, 0, 48, 0, 0, 43, 0, 0, 48, 0, 0, 0, 43, 0, // C
        43, 0, 0, 0, 43, 0, 0, 50, 0, 0, 43, 0, 0, 0, 50, 0, // G
        45, 0, 45, 0, 0, 0, 52, 0, 45, 0, 0, 45, 0, 0, 52, 0, // Am
        41, 0, 41, 0, 0, 0, 48, 0, 41, 0, 0, 41, 0, 0, 36, 0, // F
        43, 0, 43, 0, 0, 0, 50, 0, 43, 0, 0, 43, 0, 0, 38, 0, // G
        48, 0, 48, 0, 0, 0, 43, 0, 48, 0, 0, 0, 0, 0, 0, 0, // C
      ],
      perc: [...CANOPY, ...CANOPY, ...CANOPY, ...CANOPY, ...CANOPY, ...CANOPY, ...CANOPY, ...FILL],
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
      // Am F G C: no harmony, one or two bass blips a bar and almost no drums;
      // the lead drips in single notes, five, then three, steps apart.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        45, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0,
        0, 0, 0, 0, 41, 0, 0, 0, 0, 0, 0, 0, 41, 0, 0, 0,
        43, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        48, 0, 0, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 0,
      ],
      perc: [
        ...NONE,
        3, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0,
        3, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0,
        3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 2, 3,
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
      // C, C: C, E, G; then one last C.
      name: 'Outro',
      lead: OUTRO_LEAD,
      bass: [
        48, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 0, 0, 0,
        48, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
