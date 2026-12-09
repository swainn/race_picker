/**
 * Casino's song: a smoky C minor blues-noir piece at 132 bpm, about 65 s
 * before it repeats. The A section's first bar is the stage's old 16-step
 * loop, note for note (C, Bb, Ab, G over the bass C G | Bb F | Ab Eb | G D).
 *
 * One step is a 16th (114 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in G4-C6 (the peak is C6, five semitones above
 * the old top note) over a triangle bass in G2-G3, as the old loop had.
 * Every note is a short blip.
 *
 * Intro 2 bars · A 8 · B 6 · Bridge 4 · C 8 · A² 6 · Coda 2
 * = 36 bars = 576 steps × 0.113636 s = 65.5 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

/** A quarter bar of bass: the root, then the fifth two steps later (the old loop's shape). */
function cb(root: number, fifth: number): number[] {
  return [root, 0, fifth, 0];
}

/** Half a bar of bass: a swung root pair, then the fifth on beat 3. */
function sw(root: number, fifth: number): number[] {
  return [root, 0, 0, root, 0, 0, fifth, 0];
}

/** Half a bar of bass: root and fifth, twice. */
function op(root: number, fifth: number): number[] {
  return [root, 0, fifth, 0, root, 0, fifth, 0];
}

/** A whole bar of bass: a blip on beat 1 and one on beat 3. */
function two(a: number, b: number): number[] {
  return [a, 0, 0, 0, 0, 0, 0, 0, b, 0, 0, 0, 0, 0, 0, 0];
}

/** Chord-tone blips between the lead's notes (steps 3, 7, 11, 15). */
function between(a: number, b: number, c: number, d: number): number[] {
  return [0, 0, 0, a, 0, 0, 0, b, 0, 0, 0, c, 0, 0, 0, d];
}

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const KICK2: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0];
/** The shared hat on every even step. */
const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** Kick on beats 1 and 3, snare on 2 and 4, hats between. */
const GROOVE: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0];
/** Kick, a hat before beat 2, snare, a hat before beat 4. */
const LAZY: PercHit[] = [3, 0, 0, 0, 0, 0, 1, 0, 2, 0, 0, 0, 0, 0, 1, 0];
/** A snare build: a tap a beat, then every other step, then every step. */
const BUILD: PercHit[] = [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 2, 0, 2, 2, 2, 2];

const INTRO_LEAD = [
  72, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //  C   (one lone blip)
  79, 0, 0, 0, 0, 0, 76, 0, 0, 0, 72, 0, 0, 0, 0, 0, // C Bb Ab G (a falling answer)
];

const A_LEAD = [
  72, 0, 75, 76, 79, 0, 76, 72, 70, 0, 73, 74, 77, 0, 74, 70, //  C Bb Ab G   (the old loop)
  79, 0, 76, 75, 77, 0, 74, 73, 75, 0, 72, 75, 74, 0, 71, 74, //  C Bb Ab G
  77, 0, 75, 72, 74, 0, 71, 74, 72, 75, 79, 0, 76, 0, 72, 0, //   Fm G C C
  75, 0, 72, 75, 77, 0, 74, 77, 79, 0, 76, 72, 74, 0, 71, 0, //   Ab Bb C G
  79, 0, 75, 79, 80, 0, 75, 72, 77, 0, 74, 70, 74, 0, 71, 74, //  Eb Ab Bb G
  77, 0, 75, 72, 77, 0, 74, 70, 79, 0, 75, 79, 80, 0, 75, 72, //  Fm Bb Eb Ab
  74, 0, 77, 80, 79, 0, 74, 71, 72, 0, 75, 0, 79, 0, 75, 0, //    Dm G Cm
  80, 0, 75, 72, 74, 0, 71, 74, 72, 0, 0, 0, 0, 0, 0, 0, //       Ab G Cm
];

const B_LEAD = [
  84, 0, 79, 0, 75, 0, 79, 0, 82, 0, 77, 0, 74, 0, 77, 0, //  Cm Bb   (every other step)
  80, 0, 75, 0, 72, 0, 75, 0, 79, 0, 74, 0, 71, 0, 74, 0, //  Ab G
  75, 0, 79, 0, 84, 0, 79, 0, 80, 0, 84, 0, 77, 0, 72, 0, //  Cm Fm
  80, 0, 75, 0, 80, 0, 84, 0, 83, 0, 79, 0, 74, 0, 79, 0, //  Ab G
  79, 0, 82, 0, 84, 0, 82, 0, 82, 0, 79, 0, 77, 0, 74, 0, //  Eb Bb
  80, 0, 77, 0, 72, 0, 77, 0, 79, 0, 83, 0, 79, 0, 0, 0, //   Fm G
];

const BRIDGE_LEAD = [
  72, 0, 0, 0, 0, 0, 75, 0, 76, 0, 0, 0, 0, 0, 79, 0, //  C   (blips on steps 0, 6, 8, 14: a lazy swing)
  70, 0, 0, 0, 73, 0, 0, 0, 0, 0, 74, 0, 0, 0, 77, 0, //  Bb  (the same climb, shifted a beat)
  80, 0, 0, 0, 0, 0, 77, 0, 75, 0, 0, 0, 0, 0, 72, 0, //  Ab  (the swing turned over)
  74, 0, 77, 0, 79, 0, 82, 0, 83, 0, 0, 0, 79, 0, 83, 0, // G
];

const C_LEAD = [
  72, 76, 79, 76, 72, 76, 79, 84, 77, 81, 84, 81, 77, 81, 84, 81, //  C F   (major arpeggios up)
  79, 83, 79, 74, 79, 83, 79, 74, 76, 79, 84, 79, 76, 72, 76, 79, //  G C
  81, 0, 76, 0, 72, 0, 76, 0, 77, 0, 81, 0, 84, 0, 81, 0, //          Am F
  83, 0, 79, 0, 74, 0, 79, 0, 84, 0, 0, 79, 0, 0, 76, 0, //          G C
  76, 81, 84, 81, 76, 81, 84, 81, 77, 81, 84, 81, 72, 77, 81, 77, // Am F
  79, 83, 79, 83, 84, 83, 79, 74, 76, 79, 83, 79, 76, 71, 76, 79, // G Em
  77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 83, 0, 79, 74, 71, 74, //      F G
  84, 0, 79, 0, 76, 0, 72, 0, 79, 0, 0, 0, 72, 0, 0, 0, //          C C
];

const A2_LEAD = [
  72, 0, 75, 76, 79, 0, 76, 72, 70, 0, 73, 74, 77, 0, 74, 70, //  C Bb Ab G   (the old loop again)
  75, 0, 72, 75, 77, 0, 74, 77, 80, 0, 75, 72, 79, 0, 74, 71, //  C Bb Ab G
  77, 0, 80, 77, 74, 0, 79, 74, 72, 75, 79, 75, 72, 0, 0, 0, //   Fm G C C
  75, 79, 75, 0, 80, 75, 72, 0, 77, 74, 70, 0, 74, 0, 71, 74, //  Eb Ab Bb G
  74, 0, 77, 80, 79, 0, 74, 71, 75, 0, 72, 0, 79, 0, 75, 72, //  Dm G Cm Cm
  75, 0, 72, 75, 79, 0, 74, 71, 72, 0, 75, 0, 72, 0, 0, 0, //    Ab G Cm
];

const CODA_LEAD = [
  79, 0, 0, 0, 77, 0, 0, 0, 75, 0, 0, 0, 74, 0, 0, 0, //  C Bb Ab G  (one blip a beat, falling)
  72, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //    C
];

export const CASINO_SONG: Song = {
  name: 'Casino noir',
  bpm: 132,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.055, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.025, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // C, then C Bb Ab G: a lone blip, then a falling answer; bass blips on
      // beats 1 and 3, then a chord a beat, and hats in the second bar.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [...two(48, 55), ...cb(46, 53), ...cb(44, 51), ...cb(43, 50), ...cb(43, 50)],
      perc: [...NONE, ...HATS],
    },
    {
      // C Bb Ab G | C Bb Ab G | Fm G C C | Ab Bb C G | Eb Ab Bb G | Fm Bb Eb Ab
      // | Dm G Cm Cm | Ab G Cm. The old loop, then answers on the same walk
      // down; hats on every even step.
      name: 'A',
      lead: A_LEAD,
      bass: [
        ...cb(48, 55), ...cb(46, 53), ...cb(44, 51), ...cb(43, 50), // the old loop's bass
        ...cb(48, 55), ...cb(46, 53), ...cb(44, 51), ...cb(43, 50),
        ...cb(53, 48), ...cb(43, 50), ...cb(48, 55), ...cb(48, 55),
        ...cb(44, 51), ...cb(46, 53), ...cb(48, 55), ...cb(43, 50),
        ...cb(51, 46), ...cb(44, 51), ...cb(46, 53), ...cb(43, 50),
        ...cb(53, 48), ...cb(46, 53), ...cb(51, 46), ...cb(44, 51),
        ...cb(50, 44), ...cb(43, 50), ...cb(48, 55), ...cb(48, 55),
        ...cb(44, 51), ...cb(43, 50), ...cb(48, 55), ...cb(48, 55),
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS],
    },
    {
      // Cm Bb | Ab G | Cm Fm | Ab G | Eb Bb | Fm G. The lead moves to every
      // other step, up to C6, with chord blips on the odd steps; a swung bass
      // and a kick-snare groove under it.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...between(67, 72, 65, 70), // Cm Bb
        ...between(68, 72, 62, 67), // Ab G
        ...between(67, 72, 68, 72), // Cm Fm
        ...between(68, 75, 62, 71), // Ab G
        ...between(67, 70, 65, 70), // Eb Bb
        ...between(68, 72, 67, 71), // Fm G
      ],
      bass: [
        ...sw(48, 55), ...sw(46, 53),
        ...sw(44, 51), ...sw(43, 50),
        ...sw(48, 55), ...sw(53, 48),
        ...sw(44, 51), ...sw(43, 50),
        ...sw(51, 46), ...sw(46, 53),
        ...sw(53, 48), ...sw(43, 50),
      ],
      perc: [...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE],
    },
    {
      // C | Bb | Ab | G. The hats stop: the lead swings on steps 0, 6, 8 and
      // 14 (a chromatic climb, then turned over), the bass climbs a chord
      // a beat, a lazy kick-snare-hat pattern, and a snare build closes the
      // last bar.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        48, 0, 0, 0, 52, 0, 0, 0, 55, 0, 0, 0, 52, 0, 0, 0,
        46, 0, 0, 0, 50, 0, 0, 0, 53, 0, 0, 0, 50, 0, 0, 0,
        44, 0, 0, 0, 48, 0, 0, 0, 51, 0, 0, 0, 48, 0, 0, 0,
        43, 0, 0, 0, 47, 0, 0, 0, 50, 0, 0, 0, 55, 0, 0, 0,
      ],
      perc: [...LAZY, ...LAZY, ...LAZY, ...BUILD],
    },
    {
      // C F | G C | Am F | G C | Am F | G Em | F G | C. The key turns major
      // for the jackpot: arpeggios up to C6, a lead with a blip every third
      // step, and an oom-pah bass over the groove.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...op(48, 55), ...op(53, 48),
        ...op(55, 50), ...op(48, 55),
        ...op(45, 52), ...op(53, 48),
        ...op(55, 50), ...op(48, 55),
        ...op(45, 52), ...op(53, 48),
        ...op(55, 50), ...op(52, 47),
        ...op(53, 48), ...op(55, 50),
        ...op(48, 55), 48, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE],
    },
    {
      // C Bb Ab G | C Bb Ab G | Fm G C C | Eb Ab Bb G | Dm G Cm Cm | Ab G Cm.
      // The old loop, then answers that leap where A stepped; hats, then
      // the groove for the last two bars.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        ...cb(48, 55), ...cb(46, 53), ...cb(44, 51), ...cb(43, 50), // the old loop's bass
        ...cb(48, 55), ...cb(46, 53), ...cb(44, 51), ...cb(43, 50),
        ...cb(53, 48), ...cb(43, 50), ...cb(48, 55), ...cb(48, 55),
        ...cb(51, 46), ...cb(44, 51), ...cb(46, 53), ...cb(43, 50),
        ...cb(50, 44), ...cb(43, 50), ...cb(48, 55), ...cb(48, 55),
        ...cb(44, 51), ...cb(43, 50), ...cb(48, 55), ...cb(48, 55),
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...GROOVE, ...GROOVE],
    },
    {
      // C Bb Ab G, then C: a falling blip a beat, a last C and a rest.
      name: 'Coda',
      lead: CODA_LEAD,
      bass: [
        48, 0, 0, 0, 46, 0, 0, 0, 44, 0, 0, 0, 43, 0, 0, 0,
        48, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...KICK2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  ],
};
