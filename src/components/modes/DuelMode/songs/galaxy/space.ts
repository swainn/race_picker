/**
 * Galaxy Space's song: a heroic C major fanfare at 152 bpm, about 66 s before
 * it repeats. The A section's first bar is the old galaxy loop, note for note
 * (the rising G to C leap, then C F G C in the bass, a root and a fifth
 * on every sixteenth).
 *
 * One step is a 16th (99 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in C5 to F6 (the peaks stay within five
 * semitones of the old top note) over a triangle bass on roots and fifths
 * in F2-C4 (the old loop's range, F2 to G3, with an octave pump in C that
 * reaches C4). A harmony voice (the same square wave at half the lead's
 * gain) joins in B only. Every note is a short blip. Percussion is hats on
 * the even steps, with kicks and snares added.
 *
 * Intro 2 bars · A 8 · B 8 · C 8 · Bridge 4 · A² 8 · Coda 4
 * = 42 bars = 672 steps × 0.0987 s = 66.3 s.
 */
import type { PercHit, Song } from '../../../../../utils/music';

function rep<T>(bar: T[], times: number): T[] {
  return Array.from({ length: times }, () => bar).flat();
}

/** A bass bar that lilts: a root on steps 0, 5, 12 and 15, the fifth on 8. */
function lilt(root: number, fifth: number): number[] {
  return [root, 0, 0, 0, 0, root, 0, 0, fifth, 0, 0, 0, root, 0, 0, root];
}

/** A hop: root pairs on steps 0-1 and 4-5, then 8-9 and 12-13 with the fifth ending each pair. */
function hop(root: number, fifth: number): number[] {
  return [root, root, 0, 0, root, fifth, 0, 0, root, root, 0, 0, root, fifth, 0, 0];
}

/** An octave pump on steps 0, 1, 3 and 4, 5, 7 (root, octave, root), twice a bar. */
function pump(root: number, up: number): number[] {
  return [root, up, 0, root, 0, 0, 0, 0, root, up, 0, root, 0, 0, 0, 0];
}

/** Two bass blips: one on beat 1 and the fifth on beat 3. */
function pair(root: number, fifth: number): number[] {
  return [root, 0, 0, 0, 0, 0, 0, 0, fifth, 0, 0, 0, 0, 0, 0, 0];
}

/** Three harmony blips a bar, on steps 2, 7 and 12. */
function tri(a: number, b: number, c: number): number[] {
  return [0, 0, a, 0, 0, 0, 0, b, 0, 0, 0, 0, c, 0, 0, 0];
}

const C_: [number, number] = [48, 55];
const F_: [number, number] = [41, 48];
const G_: [number, number] = [43, 50];
const AM: [number, number] = [45, 52];

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** Hats on the even steps with kicks on steps 0, 7 and 14. */
const MARCH: PercHit[] = [3, 0, 1, 0, 1, 0, 1, 3, 1, 0, 1, 0, 1, 0, 3, 0];
/** The recap's march: kicks on steps 0, 6 and 14, a snare on 10. */
const RECAP: PercHit[] = [3, 0, 1, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 1, 3, 0];
/** B's beat: kicks on 0, 9 and 15, snares on 4 and 12, hats on 2, 3, 6, 10 and 14. */
const BEAT: PercHit[] = [3, 0, 1, 1, 2, 0, 1, 0, 0, 3, 1, 0, 2, 0, 1, 3];
/** Battle beat: kicks on 0, 2, 7, 9 and 13, snares on 4, 11 and 15. */
const BATTLE: PercHit[] = [3, 0, 3, 0, 2, 0, 1, 3, 0, 3, 1, 2, 0, 3, 0, 2];
/** The Bridge's roll bars: a hat on every beat's last step, a kick on beat 1. */
const ROLL: PercHit[] = [3, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1];
/** The Bridge's last bar: silence, then kicks on steps 12, 14 and 15. */
/** Hats on steps 0, 3, 4, 6, 8, 12 and 14. */
const BEATS: PercHit[] = [1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0];
/** The Intro's second bar: snare taps on steps 6, 12 and 14. */
const TAPS: PercHit[] = [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 2, 0, 2, 0];
const LEAP: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 3, 3];

const INTRO_LEAD = [
  79, 0, 0, 84, 0, 0, 88, 0, 0, 0, 0, 0, 0, 0, 0, 0, //     C    (G, C, E: the rising fourth, then up to E)
  0, 0, 0, 0, 89, 0, 0, 0, 86, 0, 0, 83, 0, 0, 79, 0, //     F G  (F, D, B, then G to land on)
];

const A_LEAD = [
  79, 0, 84, 0, 83, 81, 79, 0, 76, 0, 79, 0, 81, 79, 76, 0, //    C F G C  (the old loop)
  76, 0, 79, 0, 84, 0, 0, 79, 81, 0, 84, 0, 88, 0, 84, 81, //     C C Am Am
  77, 0, 0, 81, 0, 84, 0, 81, 0, 0, 79, 0, 83, 0, 86, 0, //       F F G G
  84, 0, 79, 0, 81, 0, 76, 0, 77, 0, 81, 0, 83, 0, 86, 0, //      C Am Dm G
  79, 0, 84, 0, 86, 84, 83, 0, 79, 0, 84, 0, 83, 81, 79, 0, //    C F G C  (the old shape, taken higher)
  88, 0, 0, 84, 0, 0, 81, 0, 79, 0, 83, 0, 86, 0, 83, 0, //       Am F G G
  84, 0, 81, 0, 77, 0, 81, 0, 86, 0, 83, 0, 79, 83, 86, 0, //     F F G G
  83, 0, 86, 0, 84, 0, 0, 0, 79, 0, 0, 0, 76, 0, 0, 0, //         G C C C  (comes to rest)
];

const B_LEAD = [
  88, 0, 0, 0, 84, 0, 0, 81, 0, 0, 84, 0, 0, 0, 81, 0, //   Am  (a call from the top, answered lower)
  77, 0, 81, 0, 0, 84, 0, 0, 89, 0, 0, 0, 84, 0, 81, 0, //   F
  79, 0, 0, 84, 0, 0, 88, 0, 0, 0, 84, 0, 79, 0, 0, 0, //   C
  83, 0, 86, 0, 0, 0, 83, 0, 79, 0, 0, 83, 0, 86, 0, 88, // G
  81, 81, 0, 84, 84, 0, 88, 88, 0, 84, 84, 0, 81, 0, 0, 0, // Am  (every note struck twice)
  77, 77, 0, 81, 81, 0, 84, 84, 0, 89, 0, 0, 84, 0, 81, 0, // F
  79, 0, 0, 83, 86, 0, 83, 0, 0, 88, 0, 86, 0, 83, 0, 0, // G
  84, 0, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 76, 0, 0, 0, //      C
];

const C_LEAD = [
  79, 0, 79, 84, 0, 79, 0, 0, 87, 0, 84, 0, 79, 0, 75, 0, //  Cm  (the fanfare turns minor)
  87, 0, 84, 0, 80, 0, 0, 84, 0, 0, 87, 0, 84, 0, 80, 0, //  Ab
  82, 0, 86, 0, 0, 82, 86, 0, 82, 0, 0, 0, 77, 0, 82, 0, //  Bb
  83, 0, 0, 83, 86, 0, 83, 0, 79, 0, 0, 0, 83, 86, 88, 0, //  G
  84, 84, 0, 84, 79, 0, 75, 0, 79, 0, 84, 0, 87, 0, 84, 0, // Cm
  80, 0, 84, 0, 87, 0, 0, 0, 84, 87, 84, 0, 80, 0, 0, 0, //  Ab
  86, 0, 0, 86, 0, 82, 0, 82, 77, 0, 82, 0, 86, 0, 82, 0, //  Bb
  83, 0, 86, 0, 88, 0, 86, 83, 86, 0, 0, 0, 83, 0, 0, 0, //  G
];

const BRIDGE_LEAD = [
  76, 81, 84, 0, 0, 0, 0, 0, 81, 84, 88, 0, 0, 0, 0, 0, //   Am  (two quick three-note rolls, each starting higher)
  77, 81, 84, 0, 0, 0, 89, 84, 81, 0, 0, 0, 0, 0, 0, 0, //   F   (a roll up, one down)
  79, 0, 0, 0, 83, 86, 0, 0, 0, 0, 88, 86, 83, 0, 0, 0, //   G   (a note, then pairs, then a fall)
  86, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 88, 86, 83, //     G   (one note, a gap, then three to land on)
];

const A2_LEAD = [
  79, 0, 84, 0, 83, 81, 79, 0, 76, 0, 79, 0, 81, 79, 76, 0, //    C F G C  (the old loop again)
  88, 0, 0, 84, 0, 79, 0, 0, 76, 0, 81, 0, 0, 76, 72, 0, //        C Am  (the climb, falling)
  77, 0, 81, 0, 86, 0, 81, 77, 79, 0, 83, 0, 86, 0, 0, 83, //     Dm G
  84, 79, 76, 79, 84, 0, 81, 0, 77, 81, 84, 81, 77, 0, 0, 0, //   C F
  88, 0, 0, 81, 0, 88, 0, 0, 86, 0, 0, 79, 0, 86, 0, 0, //        Am G
  84, 0, 81, 84, 0, 0, 77, 0, 81, 0, 77, 74, 0, 77, 0, 0, //      F Dm
  83, 0, 86, 0, 88, 0, 86, 0, 83, 79, 83, 0, 86, 0, 83, 0, //     G G
  84, 0, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 72, 0, 0, 0, //            C  (settles)
];

const OUTRO_LEAD = [
  84, 0, 0, 79, 0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, //   C  (three calls, falling)
  0, 0, 81, 0, 0, 77, 0, 0, 0, 0, 0, 0, 81, 0, 0, 0, //   F
  83, 0, 0, 0, 0, 86, 0, 0, 83, 0, 0, 0, 0, 0, 79, 0, //   G
  79, 0, 0, 0, 0, 0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 0, //     C  (the rising fourth once more, G up to C)
];

export const GALAXY_SPACE_SONG: Song = {
  name: 'Galaxy Space fanfare',
  bpm: 152,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.062, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.031, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // C | F G: three rising blips, then four falling to land on G. A bass
      // blip on steps 0, 6 and 12, then on 0, 4, 10, 14 and 15; the second
      // bar has a snare tap or two.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        48, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, 55, 0, 0, 0,
        41, 0, 0, 0, 41, 0, 0, 0, 0, 0, 43, 0, 0, 0, 43, 43,
      ],
      perc: [...NONE, ...TAPS],
    },
    {
      // C F G C | C Am | F G | C Am Dm G | C F G C | Am F G G | F G | G C.
      // The old loop, then fanfare arpeggios; after the old bass bar the bass
      // is sparse, a few blips a bar, and the kicks fall on steps 0, 7 and 14.
      name: 'A',
      lead: A_LEAD,
      bass: [
        48, 55, 48, 55, 41, 48, 41, 48, 43, 50, 43, 50, 48, 55, 48, 55, // the old loop's bass
        48, 0, 0, 0, 55, 0, 0, 48, 0, 0, 0, 0, 45, 0, 0, 52,
        41, 0, 48, 0, 0, 0, 41, 0, 43, 0, 50, 0, 0, 0, 43, 0,
        48, 0, 0, 0, 45, 0, 0, 0, 50, 0, 0, 0, 43, 0, 0, 0,
        48, 0, 0, 0, 41, 0, 0, 0, 43, 0, 0, 0, 43, 0, 43, 0,
        45, 0, 45, 0, 41, 0, 0, 0, 43, 0, 43, 0, 43, 0, 0, 0,
        41, 0, 0, 48, 0, 0, 0, 41, 43, 0, 0, 0, 50, 0, 0, 43,
        43, 0, 0, 0, 48, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...rep(MARCH, 7), ...HATS],
    },
    {
      // Am F C G | Am F G C. A dotted three-step lilt, then it quickens;
      // three chord blips a bar, a lilting bass, a hopping bass from bar 5.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...tri(64, 69, 72), // Am
        ...tri(65, 69, 72), // F
        ...tri(64, 67, 72), // C
        ...tri(62, 67, 71), // G
        ...tri(72, 69, 64), // Am
        ...tri(72, 69, 65), // F
        ...tri(71, 67, 62), // G
        ...tri(67, 64, 72), // C
      ],
      bass: [
        ...lilt(...AM), ...lilt(...F_), ...lilt(...C_), ...lilt(...G_),
        ...hop(...AM), ...hop(...F_), ...hop(...G_), ...hop(...C_),
      ],
      perc: [...rep(BEAT, 7), ...HATS],
    },
    {
      // Cm Ab Bb G | Cm Ab Bb G. The fanfare turns minor; an octave pump in
      // the bass and a battle beat.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...pump(48, 60), ...pump(44, 56), ...pump(46, 58), ...pump(43, 55),
        ...pump(48, 60), ...pump(44, 56), ...pump(46, 58), ...pump(43, 55),
      ],
      perc: rep(BATTLE, 8),
    },
    {
      // Am F G G: no harmony; quick three-note rolls with a bass blip on
      // step 0 and one on step 9, then one note, a gap and a three-note landing.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        45, 0, 0, 0, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, 0,
        41, 0, 0, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0,
        43, 0, 0, 0, 0, 0, 0, 0, 0, 50, 0, 0, 0, 0, 0, 0,
        43, 0, 0, 0, 0, 0, 50, 0, 0, 0, 0, 43, 0, 0, 0, 50,
      ],
      perc: [...ROLL, ...ROLL, ...ROLL, ...LEAP],
    },
    {
      // C F G C | C Am | Dm G | C F | Am G | F Dm | G | C. The old loop,
      // then the climb falling instead; a sparser bass.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        48, 55, 48, 55, 41, 48, 41, 48, 43, 50, 43, 50, 48, 55, 48, 55, // the old loop's bass
        48, 0, 0, 0, 55, 0, 0, 0, 45, 0, 0, 52, 0, 0, 0, 45,
        50, 0, 0, 0, 45, 0, 0, 50, 0, 0, 0, 43, 0, 0, 50, 0,
        48, 0, 55, 0, 0, 48, 0, 0, 41, 0, 48, 0, 0, 41, 0, 0,
        45, 0, 0, 52, 0, 45, 0, 0, 43, 0, 0, 50, 0, 43, 0, 0,
        41, 0, 0, 0, 48, 0, 0, 41, 50, 0, 0, 0, 45, 0, 0, 50,
        43, 0, 50, 0, 43, 0, 0, 0, 43, 0, 50, 0, 43, 0, 50, 0,
        ...pair(...C_),
      ],
      perc: [...rep(RECAP, 7), ...NONE],
    },
    {
      // C F G C: calls falling, then the opening fourth once more (G, then C).
      // Bass blips scattered (steps 0 and 10; 0 and 6; 0 and 7 with 12), hats
      // on steps 0, 3, 4, 6, 8, 12 and 14, and the last bar's kicks on 0, 3 and 12 with a snare on 8.
      name: 'Coda',
      lead: OUTRO_LEAD,
      bass: [
        48, 0, 0, 0, 0, 0, 0, 0, 0, 0, 55, 0, 0, 0, 0, 0,
        41, 0, 0, 0, 0, 0, 41, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        43, 0, 0, 0, 0, 0, 0, 50, 0, 0, 0, 0, 43, 0, 0, 0,
        48, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0, 0, 55, 0, 0, 0,
      ],
      perc: [
        ...rep(BEATS, 3),
        3, 0, 0, 3, 0, 0, 0, 0, 2, 0, 0, 0, 3, 0, 0, 1,
      ],
    },
  ],
};
