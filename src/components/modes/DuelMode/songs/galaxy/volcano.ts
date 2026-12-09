/**
 * Galaxy Volcano's song: a slow, menacing G minor dirge at 104 bpm, about 78 s
 * before it repeats. The A section's first bar is the old galaxy loop, note
 * for note (G, B flat, G, then a semitone sink to F sharp, G sharp, F sharp,
 * over a bass that throbs on G and sinks to F sharp).
 *
 * One step is a 16th (144 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in D4 to E flat 5 (the peak is five semitones
 * above the old top note) over a triangle bass in C2-C3 (36-48; the home sections stay at E flat 2 or above). A harmony
 * voice (the same square wave at half the lead's gain) joins in B and A². Every
 * note is a short blip. Percussion is sparse hats with kicks and snares.
 *
 * Intro 2 bars · A 8 · B 8 · Bridge 4 · C 6 · A² 4 · Outro 2
 * = 34 bars = 544 steps × 0.1442 s = 78.5 s.
 */
import type { PercHit, Song } from '../../../../../utils/music';

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** Two kicks: on the downbeat and on step 13. */
const THUD: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0];
/** Kick on 0, hats on 2 and 6, snare on 8, hats on 10, 13 and 15. */
const DRIP: PercHit[] = [3, 0, 1, 0, 0, 0, 1, 0, 2, 0, 1, 0, 0, 1, 0, 1];
/** Kick on 0 and 14, snare on 8, hats on 4, 6 and 12. */
const SLAG: PercHit[] = [3, 0, 0, 0, 1, 0, 1, 0, 2, 0, 0, 0, 1, 0, 3, 0];
/** B's beat: kicks on 0, 7 and 11, hats on 3 and 13, snares on 6 and 14. */
const MAGMA: PercHit[] = [3, 0, 0, 1, 0, 0, 2, 3, 0, 0, 0, 3, 0, 1, 2, 0];
/** The climax: kicks on 0, 4 and 10, snares on 6 and 12, hats between. */
const ERUPT: PercHit[] = [3, 1, 1, 1, 3, 0, 2, 1, 1, 0, 3, 1, 2, 1, 1, 2];

const INTRO_LEAD = [
  67, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, //   Gm  (two lone G's)
  66, 0, 0, 0, 0, 0, 0, 0, 66, 0, 0, 0, 63, 0, 0, 0, //   F sharp  (two F sharps, then E flat)
];

const A_LEAD = [
  67, 0, 70, 0, 67, 0, 0, 0, 66, 0, 68, 0, 66, 0, 0, 0, //   Gm F#  (the old loop)
  67, 0, 0, 70, 0, 67, 0, 0, 74, 0, 70, 0, 0, 72, 0, 67, //   Gm
  70, 0, 0, 75, 0, 70, 0, 0, 69, 0, 0, 74, 0, 69, 0, 0, //   Eb D
  72, 0, 0, 67, 0, 0, 63, 0, 66, 0, 0, 68, 70, 0, 0, 66, //   Cm F#
  74, 0, 72, 70, 0, 67, 0, 0, 70, 0, 72, 0, 74, 0, 0, 0, //   Gm
  67, 67, 0, 0, 70, 0, 0, 0, 65, 0, 69, 0, 72, 0, 65, 0, //   Gm F
  64, 0, 67, 0, 0, 71, 0, 0, 63, 0, 0, 67, 0, 70, 0, 0, //    Em Eb  (a rising arpeggio in each half)
  74, 0, 0, 0, 69, 0, 0, 74, 66, 0, 0, 0, 69, 0, 74, 0, //   D
];

const B_LEAD = [
  74, 0, 0, 72, 0, 0, 70, 0, 67, 0, 0, 70, 0, 0, 72, 0, //   Gm  (three steps apart: a falling then a rising run)
  75, 0, 0, 70, 0, 0, 67, 0, 63, 0, 0, 0, 70, 0, 0, 67, //   Eb
  72, 0, 72, 0, 0, 67, 0, 0, 63, 0, 0, 0, 67, 0, 70, 0, //   Cm
  69, 0, 0, 0, 74, 0, 0, 69, 66, 0, 0, 0, 0, 0, 0, 0, //   D
  67, 0, 70, 0, 74, 0, 0, 72, 0, 0, 70, 0, 0, 67, 0, 0, //   Gm
  63, 0, 67, 0, 70, 0, 75, 0, 0, 0, 74, 0, 70, 0, 0, 0, //   Eb
  72, 0, 0, 69, 0, 0, 65, 0, 0, 0, 69, 0, 72, 0, 0, 0, //   F
  74, 0, 0, 0, 0, 69, 0, 0, 66, 0, 0, 68, 0, 0, 66, 0, //   D F#
];

const BRIDGE_LEAD = [
  0, 75, 0, 0, 0, 0, 74, 0, 0, 0, 0, 73, 0, 0, 0, 0, //   Gm  (ash falling: three notes sinking by semitones)
  0, 0, 72, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 70, 0, 0, //   F#  (the same sink, on other steps)
  69, 0, 0, 0, 0, 0, 0, 68, 67, 0, 0, 0, 0, 0, 0, 66, //   F   (a note at each end of the bar's halves)
  67, 0, 0, 0, 0, 0, 0, 0, 0, 0, 66, 0, 0, 0, 0, 0, //     Gm  (G, then a last F sharp)
];

const C_LEAD = [
  70, 0, 74, 0, 75, 74, 0, 70, 0, 0, 67, 0, 70, 0, 74, 0, //   Gm  (the climax: leaps to the high E flat)
  75, 0, 0, 70, 0, 75, 0, 70, 0, 0, 70, 67, 0, 63, 0, 70, //   Eb
  72, 0, 0, 0, 75, 72, 0, 0, 67, 0, 72, 0, 75, 0, 72, 67, //   Cm
  74, 0, 69, 69, 0, 74, 0, 66, 69, 0, 74, 0, 0, 66, 69, 0, //   D  (D, A and F sharp, with a repeated A)
  67, 70, 74, 70, 67, 70, 74, 75, 74, 70, 67, 0, 0, 0, 0, 0, //   Gm  (sixteenths up, then a rest)
  66, 0, 0, 68, 0, 0, 70, 0, 66, 0, 0, 0, 68, 0, 66, 0, //   F#
];

const A2_LEAD = [
  67, 0, 70, 0, 67, 0, 0, 0, 66, 0, 68, 0, 66, 0, 0, 0, //   Gm F#  (the old loop again)
  70, 0, 67, 0, 0, 0, 74, 0, 70, 0, 72, 0, 0, 0, 67, 0, //   Gm
  75, 0, 0, 70, 0, 67, 0, 0, 74, 0, 0, 69, 0, 66, 62, 0, //   Eb D  (falling arpeggios, three steps apart)
  67, 0, 0, 0, 70, 0, 0, 0, 66, 0, 0, 0, 68, 0, 0, 0, //   Gm F#
];

const OUTRO_LEAD = [
  70, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 66, 0, 0, 0, //   Gm  (B flat, G, F sharp: a slow sink)
  0, 0, 0, 0, 0, 66, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //     F#  (one last F sharp)
];

export const GALAXY_VOLCANO_SONG: Song = {
  name: 'Galaxy Volcano dirge',
  bpm: 104,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.058, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.029, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Gm, F#: two bass blips a bar; kicks in the second bar.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        43, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0,
        42, 0, 0, 0, 0, 42, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...NONE, ...THUD],
    },
    {
      // Gm F# | Gm | Eb D | Cm F# | Gm | Gm F | Em Eb | D. The old loop, then
      // the dirge sinks through E flat, D and E; a different bass figure in
      // every bar or two.
      name: 'A',
      lead: A_LEAD,
      bass: [
        43, 0, 43, 43, 0, 43, 0, 0, 42, 0, 42, 42, 0, 42, 0, 0, // the old loop's bass
        43, 0, 43, 43, 0, 43, 0, 0, 43, 0, 43, 0, 46, 0, 43, 0,
        39, 0, 0, 39, 0, 39, 0, 0, 45, 0, 0, 45, 0, 45, 0, 0,
        48, 0, 48, 48, 0, 48, 0, 0, 42, 0, 42, 42, 0, 42, 0, 0,
        43, 0, 0, 43, 0, 0, 43, 0, 43, 0, 43, 0, 0, 0, 0, 0,
        43, 43, 0, 0, 43, 0, 0, 0, 41, 0, 0, 0, 41, 0, 41, 0,
        40, 0, 0, 40, 0, 0, 40, 0, 39, 0, 0, 39, 0, 0, 39, 0,
        45, 0, 45, 45, 0, 45, 0, 0, 45, 0, 0, 0, 45, 0, 0, 0,
      ],
      perc: [...DRIP, ...DRIP, ...DRIP, ...DRIP, ...DRIP, ...DRIP, ...DRIP, ...SLAG],
    },
    {
      // Gm Eb Cm D | Gm Eb F D: a run of steps three apart, a few chord blips
      // from the harmony voice, a bass that heaves on the root and drops to
      // the fifth below.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        0, 0, 0, 0, 0, 62, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, // Gm
        0, 0, 0, 0, 0, 63, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, // Eb
        0, 0, 0, 0, 0, 60, 0, 0, 0, 0, 0, 0, 63, 0, 0, 0, // Cm
        0, 0, 0, 0, 0, 66, 0, 0, 0, 0, 0, 0, 62, 0, 0, 0, // D
        0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 62, 0, 0, // Gm
        0, 0, 0, 67, 0, 0, 0, 0, 0, 63, 0, 0, 0, 0, 0, 0, // Eb
        0, 0, 0, 0, 0, 60, 0, 0, 0, 0, 0, 0, 65, 0, 0, 0, // F
        0, 0, 0, 0, 0, 62, 0, 0, 0, 0, 0, 0, 61, 0, 0, 0, // D F#
      ],
      bass: [
        43, 0, 0, 0, 0, 43, 0, 0, 0, 0, 43, 0, 0, 0, 38, 0, // Gm
        39, 0, 0, 0, 0, 39, 0, 0, 0, 0, 39, 0, 0, 0, 46, 0, // Eb
        36, 0, 0, 0, 0, 36, 0, 0, 0, 0, 36, 0, 0, 0, 43, 0, // Cm
        38, 0, 0, 0, 0, 38, 0, 0, 0, 0, 38, 0, 0, 0, 45, 0, // D
        43, 0, 0, 0, 0, 43, 0, 0, 0, 0, 43, 0, 0, 0, 38, 0, // Gm
        39, 0, 0, 0, 0, 39, 0, 0, 0, 0, 39, 0, 0, 0, 46, 0, // Eb
        41, 0, 0, 0, 0, 41, 0, 0, 0, 0, 41, 0, 0, 0, 48, 0, // F
        38, 0, 0, 0, 0, 38, 0, 0, 42, 0, 0, 0, 0, 42, 0, 0, // D F#
      ],
      perc: [...MAGMA, ...MAGMA, ...MAGMA, ...MAGMA, ...MAGMA, ...MAGMA, ...MAGMA, ...DRIP],
    },
    {
      // Gm F# F Gm: no harmony, sparse bass blips and almost no drums; the lead
      // sinks by semitones, three notes a bar and then two.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        43, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 43, 0, 0,
        0, 0, 0, 0, 42, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        41, 0, 0, 0, 0, 0, 0, 0, 0, 41, 0, 0, 0, 0, 0, 0,
        43, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [
        ...NONE,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0,
        0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 2, 0, 0, 3,
      ],
    },
    {
      // Gm Eb Cm D | Gm F#. The climax: high leaps and sixteenths, a bass
      // that stomps in a new figure every bar, a storm of drums.
      name: 'C',
      lead: C_LEAD,
      bass: [
        43, 0, 43, 43, 0, 43, 43, 0, 38, 0, 38, 38, 0, 38, 38, 0, // Gm
        39, 0, 0, 39, 0, 0, 39, 0, 46, 0, 0, 46, 0, 0, 39, 0, //     Eb
        36, 0, 36, 0, 36, 0, 43, 0, 36, 0, 36, 0, 43, 0, 36, 0, //   Cm
        38, 0, 0, 38, 38, 0, 0, 38, 45, 0, 0, 45, 45, 0, 0, 45, //   D
        43, 43, 43, 43, 0, 0, 0, 0, 43, 43, 43, 43, 0, 0, 0, 0, //   Gm
        42, 0, 42, 42, 0, 42, 0, 0, 42, 0, 42, 0, 42, 42, 0, 0, //   F#
      ],
      perc: [...ERUPT, ...ERUPT, ...ERUPT, ...ERUPT, ...ERUPT, ...SLAG],
    },
    {
      // Gm F# | Gm | Eb D | Gm F#. The old loop, then new lines; the harmony
      // voice returns for two bars (two blips each).
      name: 'A²',
      lead: A2_LEAD,
      harmony: [
        ...NONE,
        0, 0, 0, 0, 0, 0, 0, 62, 0, 0, 0, 0, 0, 70, 0, 0, // Gm
        0, 0, 0, 0, 0, 70, 0, 0, 0, 0, 0, 0, 0, 62, 0, 0, // Eb D
        ...NONE,
      ],
      bass: [
        43, 0, 43, 43, 0, 43, 0, 0, 42, 0, 42, 42, 0, 42, 0, 0, // the old loop's bass
        43, 0, 0, 43, 0, 0, 43, 0, 43, 0, 43, 0, 0, 0, 38, 0,
        39, 0, 39, 0, 0, 0, 39, 0, 45, 0, 45, 0, 0, 0, 45, 0,
        43, 0, 0, 0, 0, 0, 43, 0, 42, 0, 0, 0, 0, 0, 42, 0,
      ],
      perc: [...DRIP, ...DRIP, ...DRIP, ...THUD],
    },
    {
      // Gm F#: B flat, G, F sharp, a slow sink; then one last F sharp.
      name: 'Outro',
      lead: OUTRO_LEAD,
      bass: [
        43, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 42, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
