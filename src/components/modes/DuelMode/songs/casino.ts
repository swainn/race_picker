/**
 * Casino's song: a smoky C minor blues-noir piece at 132 bpm, about 65 s
 * before it repeats. The A section's first bar is the stage's old 16-step
 * loop, note for note (C, Bb, Ab, G over the bass C G | Bb F | Ab Eb | G D).
 *
 * One step is a 16th (114 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in Bb4-C6 (the peak is C6, five semitones above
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

/** Half a bar of bass: root on steps 0 and 2, fifth on step 6. */
function ct(root: number, fifth: number): number[] {
  return [root, 0, root, 0, 0, 0, fifth, 0];
}

/** Chord-tone pairs on steps 2-3 and 10-11 (a counter-line under the lead). */
function pr(a: number, b: number, c: number, d: number): number[] {
  return [0, 0, a, b, 0, 0, 0, 0, 0, 0, c, d, 0, 0, 0, 0];
}

/** Half a bar of bass: root on beat 1, fifth on beat 2 and a fifth again on step 7. */
function op(root: number, fifth: number): number[] {
  return [root, 0, 0, 0, fifth, 0, 0, fifth];
}

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const KICK2: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0];
/** The shared hat on every even step. */
const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** Kick on beats 1 and 3, snare on 2 and 4, hats between. */
const GROOVE: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0];
/** Kick, a hat before beat 2, snare, a hat before beat 4. */
const LAZY: PercHit[] = [3, 0, 0, 0, 0, 0, 1, 0, 2, 0, 0, 0, 0, 0, 1, 0];
/** A shuffle: kick, a hat, snare, a hat, in a pattern of 3 steps and 1. */
const SHUF: PercHit[] = [3, 0, 0, 1, 2, 0, 0, 1, 3, 0, 0, 1, 2, 0, 0, 1];
/** Two kicks and a snare roll to close a bar. */
const CLOSE: PercHit[] = [3, 0, 3, 0, 0, 0, 0, 0, 3, 0, 3, 0, 2, 2, 2, 2];

const INTRO_LEAD = [
  72, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //  C   (one lone blip)
  79, 0, 0, 0, 76, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, // C Bb Ab G (a falling answer)
];

const A_LEAD = [
  72, 0, 75, 76, 79, 0, 76, 72, 70, 0, 73, 74, 77, 0, 74, 70, //  C Bb Ab G   (the old loop)
  79, 0, 76, 75, 77, 0, 74, 73, 75, 0, 72, 75, 74, 0, 71, 74, //  C Bb Ab G
  77, 0, 75, 72, 74, 0, 71, 74, 72, 75, 79, 0, 76, 0, 72, 0, //   Fm G Cm C
  75, 0, 72, 75, 77, 0, 74, 77, 79, 0, 76, 72, 74, 0, 71, 0, //   Ab Bb C G
  79, 0, 75, 79, 80, 0, 75, 72, 77, 0, 74, 70, 74, 0, 71, 74, //  Eb Ab Bb G
  77, 0, 75, 72, 77, 0, 74, 70, 79, 0, 75, 79, 80, 0, 75, 72, //  Fm Bb Eb Ab
  74, 0, 77, 80, 79, 0, 74, 71, 72, 0, 75, 0, 79, 0, 75, 0, //    Dø G Cm
  80, 0, 75, 72, 74, 0, 71, 74, 72, 0, 0, 0, 0, 0, 0, 0, //       Ab G Cm
];

const B_LEAD = [
  84, 0, 0, 0, 0, 0, 79, 75, 82, 0, 0, 0, 0, 0, 77, 74, //  Cm Bb   (a long-short drop: steps 0, 6, 7)
  80, 0, 0, 0, 0, 0, 75, 72, 79, 0, 0, 0, 0, 0, 74, 71, //  Ab G
  75, 0, 0, 0, 0, 0, 79, 84, 80, 0, 0, 0, 0, 0, 77, 72, //  Cm Fm
  75, 0, 0, 0, 0, 0, 80, 84, 83, 0, 0, 0, 0, 0, 79, 74, //  Ab G
  82, 0, 0, 0, 0, 0, 79, 75, 77, 0, 0, 0, 0, 0, 74, 70, //  Eb Bb
  77, 0, 0, 0, 0, 0, 80, 84, 79, 0, 0, 0, 0, 0, 83, 79, //  Fm G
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
  77, 0, 80, 77, 74, 0, 79, 74, 72, 75, 79, 75, 72, 0, 0, 0, //   Fm G Cm Cm
  75, 79, 75, 0, 80, 75, 72, 0, 77, 74, 70, 0, 74, 0, 71, 74, //  Eb Ab Bb G
  74, 0, 77, 80, 79, 0, 74, 71, 75, 0, 72, 0, 79, 0, 75, 72, //  Dø G Cm Cm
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
      // steps 0 and 12, then a chord a beat, and hats in the second bar.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [48, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 55, 0, 0, 0, ...cb(46, 53), ...cb(44, 51), ...cb(43, 50), ...cb(43, 50)],
      perc: [...NONE, ...HATS],
    },
    {
      // C Bb Ab G | C Bb Ab G | Fm G Cm C | Ab Bb C G | Eb Ab Bb G | Fm Bb Eb Ab
      // | Dø G Cm Cm | Ab G Cm. The old loop, then answers on the same walk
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
      // Cm Bb | Ab G | Cm Fm | Ab G | Eb Bb | Fm G. A long-short drop in the
      // lead (blips on steps 0, 6 and 7 of each half bar, up to C6) with a
      // two-note counter-line under it on steps 2-3 and 10-11; the bass blips
      // on steps 0, 2 and 6; a shuffle of kick, snare and hats.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...pr(67, 72, 65, 70), // Cm Bb
        ...pr(68, 72, 62, 67), // Ab G
        ...pr(67, 72, 68, 72), // Cm Fm
        ...pr(68, 75, 62, 71), // Ab G
        ...pr(67, 70, 65, 70), // Eb Bb
        ...pr(68, 72, 67, 71), // Fm G
      ],
      bass: [
        ...ct(48, 55), ...ct(46, 53),
        ...ct(44, 51), ...ct(43, 50),
        ...ct(48, 55), ...ct(53, 48),
        ...ct(44, 51), ...ct(43, 50),
        ...ct(51, 46), ...ct(46, 53),
        ...ct(53, 48), ...ct(43, 50),
      ],
      perc: [...SHUF, ...SHUF, ...SHUF, ...SHUF, ...SHUF, ...SHUF],
    },
    {
      // C | Bb | Ab | G. The hats stop: the lead swings on steps 0, 6, 8 and
      // 14 (a chromatic climb, then turned over), the bass blips on steps
      // 0, 4, 8 and 11, a lazy kick-snare-hat pattern, and two kicks and a snare roll
      // close the last bar.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        48, 0, 0, 0, 52, 0, 0, 0, 55, 0, 0, 52, 0, 0, 0, 0,
        46, 0, 0, 0, 53, 0, 0, 0, 46, 0, 0, 53, 0, 0, 0, 0,
        44, 0, 0, 0, 48, 0, 0, 0, 51, 0, 0, 48, 0, 0, 0, 0,
        43, 0, 0, 0, 47, 0, 0, 0, 50, 0, 0, 55, 0, 0, 0, 0,
      ],
      perc: [...LAZY, ...LAZY, ...LAZY, ...CLOSE],
    },
    {
      // C F | G C | Am F | G C | Am F | G Em | F G | C. The key turns major
      // for the jackpot: arpeggios up to C6, a lead with a blip every third
      // step, and a bass on steps 0, 4 and 7 over the groove.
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
      // C Bb Ab G | C Bb Ab G | Fm G Cm Cm | Eb Ab Bb G | Dø G Cm Cm | Ab G Cm.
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
