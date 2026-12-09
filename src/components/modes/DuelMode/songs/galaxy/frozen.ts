/**
 * Galaxy Ice's song: a tense, clipped D minor assault at 138 bpm, about 73 s
 * before it repeats. The A section's first bar is the old galaxy loop, note
 * for note (a D, D, F stutter that climbs to G and drops back, over a bass
 * that gallops on D for two beats and on C for two).
 *
 * One step is a 16th (109 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in A4 to C6 (the peaks stop at C6, five
 * semitones above the old top note) over a triangle bass in C2-B2 roots and
 * fifths. A harmony voice (the same square wave at half the lead's gain)
 * joins in B. Every note is a short blip. Percussion is hats on the even
 * steps with kicks and snares added.
 *
 * Intro 4 bars · A 8 · Breakdown 4 · B 8 · C 8 · A² 8 · Outro 2
 * = 42 bars = 672 steps × 0.1087 s = 73.0 s.
 */
import type { PercHit, Song } from '../../../../../utils/music';

type Chord = [number, number];

const DM: Chord = [38, 45];
const CC: Chord = [36, 43];
const BB: Chord = [46, 41];
const AA: Chord = [45, 40];
const GM: Chord = [43, 38];

function rep<T>(bar: T[], times: number): T[] {
  return Array.from({ length: times }, () => bar).flat();
}

/** The old gallop for one half bar: root, root, rest, root, fifth, rest, root, rest. */
function gallop([root, fifth]: Chord): number[] {
  return [root, root, 0, root, fifth, 0, root, 0];
}

/** One bar of stabs on a chord: root pairs on 0-1 and 8-9, fifth on 12, root on 14. */
function stab([root, fifth]: Chord): number[] {
  return [root, root, 0, 0, root, 0, 0, 0, root, root, 0, 0, fifth, 0, root, 0];
}

/** One bar of chatter: roots on 0, 2, 3, 8, 10 and 11, the fifth on 5, 6, 13 and 15. */
function chatter([root, fifth]: Chord): number[] {
  return [root, 0, root, root, 0, fifth, fifth, 0, root, 0, root, root, 0, fifth, 0, fifth];
}

/** Two bass blips: one on beat 1 and the fifth on beat 3. */
function pair([root, fifth]: Chord): number[] {
  return [root, 0, 0, 0, 0, 0, 0, 0, fifth, 0, 0, 0, 0, 0, 0, 0];
}

/** Two harmony blips a bar, on steps 1 and 10. */
function back(first: number, second: number): number[] {
  return [0, first, 0, 0, 0, 0, 0, 0, 0, 0, second, 0, 0, 0, 0, 0];
}

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** Hats with a snare on beats 2 and 4 and hats on steps 3 and 11, no kick. */
const CRACK: PercHit[] = [1, 0, 1, 1, 2, 0, 1, 0, 1, 0, 1, 1, 2, 0, 1, 0];
/** The recap's groove: hats with snares on steps 2 and 10, and a hat pair on 12-13. */
const RECAP: PercHit[] = [1, 0, 2, 0, 1, 0, 1, 0, 1, 0, 2, 0, 1, 1, 1, 0];
/** The assault beat: kicks on 0, 3, 8, 12 and 15, snares on 5 and 14, hats on 2, 6 and 10. */
const ASSAULT: PercHit[] = [3, 0, 1, 3, 0, 2, 1, 0, 3, 0, 1, 0, 3, 0, 2, 3];
/** The climax beat: kicks on every beat's first sixteenth, snares and hats between. */
const STORM: PercHit[] = [3, 1, 2, 1, 3, 1, 2, 1, 3, 1, 2, 3, 3, 1, 2, 1];
/** The Breakdown: kicks on steps 2 and 6, a snare on 14. */
const FROST: PercHit[] = [0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 2, 0];
/** The Outro's last bar: a kick on step 4, a snare on 10 and a hat on 15. */
const TAIL: PercHit[] = [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1];
/** The Breakdown's last bar: a kick on beat 3, a snare on 13 and a kick on the last step. */
const SNAP: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 2, 0, 3];

const INTRO_LEAD = [
  74, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0, //   Dm  (two lone D's)
  74, 0, 74, 0, 0, 0, 0, 0, 77, 0, 0, 0, 0, 0, 0, 0, //   Dm  (a stutter, then F)
  74, 0, 74, 0, 74, 0, 0, 0, 70, 0, 0, 0, 0, 0, 0, 0, //   Bb  (three D's and a B flat)
  73, 0, 0, 0, 76, 0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 0, //    A  (C sharp, E, G: it points at D)
];

const A_LEAD = [
  74, 0, 74, 77, 0, 74, 0, 72, 74, 0, 77, 0, 79, 77, 74, 0, //   Dm C  (the old loop)
  77, 0, 77, 81, 0, 77, 0, 72, 73, 0, 76, 0, 81, 76, 73, 0, //   F A
  79, 0, 0, 82, 0, 79, 0, 74, 77, 0, 74, 0, 69, 74, 77, 0, //    Gm Dm
  82, 0, 77, 0, 74, 0, 0, 77, 73, 0, 76, 0, 81, 0, 0, 0, //      Bb A
  74, 0, 77, 0, 81, 0, 79, 0, 72, 0, 76, 0, 79, 0, 76, 0, //     Dm C  (a rising run in eighths)
  82, 0, 0, 79, 77, 0, 74, 0, 77, 0, 0, 81, 0, 77, 72, 0, //      Bb F
  79, 0, 82, 0, 0, 79, 0, 74, 81, 0, 0, 76, 0, 73, 76, 0, //     Gm A
  74, 77, 81, 77, 74, 0, 0, 0, 69, 0, 0, 0, 74, 0, 0, 0, //       Dm  (a turn, then it settles)
];

const BREAKDOWN_LEAD = [
  81, 79, 77, 74, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //    Dm  (a four-note fall on beat 1)
  0, 0, 0, 0, 0, 0, 0, 0, 79, 77, 76, 72, 0, 0, 0, 0, //    C   (the fall again, on beat 3)
  0, 0, 0, 0, 82, 81, 79, 77, 0, 0, 0, 0, 0, 0, 0, 0, //    Bb  (this time on beat 2)
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 73, 76, 81, 76, //    A   (a rise on the last beat)
];

const B_LEAD = [
  81, 0, 81, 0, 0, 81, 0, 0, 79, 0, 0, 77, 0, 0, 74, 0, //   Dm  (repeated A, then a fall)
  77, 0, 74, 0, 81, 0, 0, 84, 0, 0, 77, 0, 74, 0, 0, 0, //   Dm
  82, 82, 0, 0, 0, 81, 0, 0, 79, 0, 0, 0, 77, 0, 74, 0, //   Bb
  79, 0, 0, 0, 76, 0, 79, 0, 84, 0, 0, 79, 0, 76, 0, 0, //   C
  74, 0, 77, 0, 81, 0, 0, 77, 74, 0, 0, 81, 0, 84, 0, 81, //  Dm
  79, 0, 82, 0, 0, 0, 79, 74, 0, 0, 70, 0, 74, 0, 79, 82, //  Gm
  73, 0, 76, 0, 81, 0, 76, 0, 73, 0, 76, 0, 81, 0, 0, 76, //  A
  81, 0, 0, 0, 0, 76, 0, 0, 73, 0, 0, 0, 0, 0, 69, 0, //      A   (four notes, falling)
];

const C_LEAD = [
  82, 0, 77, 82, 0, 77, 82, 0, 82, 0, 84, 0, 77, 0, 0, 0, //  Bb  (the climax: a bouncing figure, with a high C)
  84, 0, 79, 84, 0, 79, 84, 0, 0, 0, 0, 0, 76, 79, 84, 0, //  C
  81, 0, 0, 81, 77, 0, 0, 74, 81, 0, 0, 81, 77, 0, 74, 0, //  Dm
  81, 76, 73, 76, 81, 76, 73, 76, 81, 0, 0, 0, 0, 0, 0, 0, // A  (sixteenths, then a rest)
  77, 0, 82, 0, 0, 77, 82, 0, 77, 0, 0, 84, 82, 0, 77, 0, //  Bb
  79, 0, 84, 0, 0, 79, 0, 76, 72, 0, 76, 0, 79, 0, 0, 84, //  C
  81, 0, 0, 76, 73, 0, 0, 76, 81, 0, 81, 0, 0, 76, 0, 73, //  A
  74, 0, 0, 77, 0, 81, 0, 0, 81, 0, 84, 0, 0, 77, 74, 0, //   Dm
];

const A2_LEAD = [
  74, 0, 74, 77, 0, 74, 0, 72, 74, 0, 77, 0, 79, 77, 74, 0, //   Dm C  (the old loop again)
  77, 0, 0, 82, 0, 0, 81, 0, 76, 0, 0, 73, 0, 0, 76, 0, //      Bb A  (the climb falling instead)
  79, 0, 0, 74, 79, 0, 0, 82, 81, 0, 77, 0, 74, 0, 69, 0, //    Gm F
  81, 0, 0, 0, 77, 0, 0, 74, 73, 0, 76, 0, 81, 0, 0, 0, //      Dm A
  82, 0, 0, 77, 0, 0, 82, 0, 84, 0, 79, 0, 76, 0, 0, 0, //      Bb C
  77, 0, 81, 0, 74, 0, 77, 0, 79, 0, 82, 0, 79, 0, 74, 0, //     Dm Gm
  73, 0, 0, 81, 0, 76, 0, 0, 73, 0, 0, 0, 69, 0, 73, 0, //       A
  74, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 74, 0, 0, 0, //          Dm  (settles)
];

const OUTRO_LEAD = [
  74, 0, 0, 0, 0, 77, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0, //  Dm  (three notes, falling)
  0, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0, 0, 0, //    Dm  (one last D, a little late)
];

export const GALAXY_FROZEN_SONG: Song = {
  name: 'Galaxy Ice assault',
  bpm: 138,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.055, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.0275, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Dm, Dm, Bb, A: a bass blip on beat 1 and 3; hats for the last two bars.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [...pair(DM), ...pair(DM), ...pair(BB), ...pair(AA)],
      perc: [...NONE, ...NONE, ...HATS, ...HATS],
    },
    {
      // Dm C | F A | Gm Dm | Bb A | Dm C | Bb F | Gm A | Dm. The old loop,
      // then new clipped lines on the same stutter; the bass changes
      // its figure every bar (the gallop only in the old bar and the last
      // bar's first half), hats with snares on beats 2 and 4.
      name: 'A',
      lead: A_LEAD,
      bass: [
        38, 38, 0, 38, 45, 0, 38, 0, 36, 36, 0, 36, 43, 0, 36, 0, // the old loop's bass
        41, 0, 0, 41, 0, 0, 0, 0, 45, 0, 0, 45, 0, 0, 0, 40,
        43, 0, 0, 0, 43, 0, 38, 0, 0, 0, 38, 0, 0, 45, 0, 0,
        46, 0, 0, 46, 0, 0, 41, 0, 45, 0, 0, 45, 0, 0, 40, 0,
        38, 0, 0, 0, 0, 45, 0, 0, 36, 0, 0, 36, 0, 0, 0, 43,
        46, 0, 0, 0, 0, 0, 46, 0, 41, 0, 0, 0, 0, 0, 36, 0,
        43, 0, 43, 0, 0, 0, 0, 38, 45, 0, 0, 0, 40, 0, 45, 0,
        ...gallop(DM), 38, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...rep(CRACK, 7), ...HATS],
    },
    {
      // Dm C Bb A: the bass drops to one blip a bar; a four-note fall on beat 1,
      // 3, 2, then a rise on the last beat; almost no drums.
      name: 'Breakdown',
      lead: BREAKDOWN_LEAD,
      bass: [
        38, ...rep([0], 15),
        36, ...rep([0], 15),
        46, ...rep([0], 15),
        45, ...rep([0], 15),
      ],
      perc: [...FROST, ...NONE, ...FROST, ...SNAP],
    },
    {
      // Dm Dm Bb C | Dm Gm A A. Repeated notes and falls, then an even run of
      // eighths; two chord blips a bar (steps 1 and 10) and a stabbing bass.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...back(65, 69), // Dm
        ...back(65, 69), // Dm
        ...back(62, 65), // Bb
        ...back(64, 67), // C
        ...back(69, 65), // Dm
        ...back(67, 70), // Gm
        ...back(64, 69), // A
        ...back(64, 69), // A
      ],
      bass: [
        ...stab(DM), ...stab(DM), ...stab(BB), ...stab(CC),
        ...stab(DM), ...stab(GM), ...stab(AA), ...stab(AA),
      ],
      perc: rep(ASSAULT, 8),
    },
    {
      // Bb C Dm A | Bb C A Dm. The climax: a bouncing high figure, chattering
      // bass, a storm of drums.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...chatter(BB), ...chatter(CC), ...chatter(DM), ...chatter(AA),
        ...chatter(BB), ...chatter(CC), ...chatter(AA), ...chatter(DM),
      ],
      perc: rep(STORM, 8),
    },
    {
      // Dm C | Bb A | Gm F | Dm A | Bb C | Dm Gm | A | Dm. The old loop,
      // then the climb falling; the bass changes its figure every bar or two.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        38, 38, 0, 38, 45, 0, 38, 0, 36, 36, 0, 36, 43, 0, 36, 0, // the old loop's bass
        46, 0, 46, 0, 0, 41, 0, 0, 45, 0, 45, 0, 0, 40, 0, 0,
        43, 0, 0, 43, 0, 0, 38, 0, 41, 0, 0, 41, 0, 0, 36, 0,
        38, 0, 0, 0, 45, 0, 38, 0, 45, 0, 0, 0, 40, 0, 45, 0,
        46, 0, 46, 0, 0, 41, 0, 0, 36, 0, 36, 0, 0, 43, 0, 0,
        38, 0, 38, 0, 0, 0, 45, 38, 43, 0, 0, 43, 0, 38, 0, 0,
        45, 0, 0, 0, 0, 40, 0, 0, 45, 0, 0, 0, 0, 40, 0, 45,
        ...pair(DM),
      ],
      perc: [...rep(RECAP, 7), ...NONE],
    },
    {
      // Dm Dm: three notes falling, then one last D.
      name: 'Outro',
      lead: OUTRO_LEAD,
      bass: [...pair(DM), 38, ...rep([0], 15)],
      perc: [...HATS, ...TAIL],
    },
  ],
};
