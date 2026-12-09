/**
 * Harbor's song: a bright C major sea shanty at 128 bpm, about 67 s before it
 * repeats. The A section's first bar is the stage's old 16-step loop, note
 * for note (C then Dm; the bass walks C E G E | D F G F).
 *
 * One step is a 16th (117 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in G4-D6 (mostly C5-D6; the peak reaches D6,
 * five semitones above the old top note) over a triangle bass in B2-A3 (the
 * old loop's bass was C3-G3; Am, Em and the cadence go a little outside it).
 * Every note is a short blip.
 *
 * Intro 2 bars · A 8 · B 8 · Bridge 4 · C 6 · A² 8
 * = 36 bars = 576 steps × 0.1171875 s = 67.5 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

/** Bass blips on every other step: root, third, fifth, third (eight steps, half a bar). */
function bh(a: number, b: number, c: number): number[] {
  return [a, 0, b, 0, c, 0, b, 0];
}

/** Half a bar of bass: root on beat 1 and its echo, then the fifth on beat 3. */
function rf(root: number, fifth: number): number[] {
  return [root, 0, 0, root, 0, 0, fifth, 0];
}

/** Half a bar of bass: the root on every other step. */
function pm(root: number): number[] {
  return [root, 0, root, 0, root, 0, root, 0];
}

/** A whole bar of bass: a root blip on beat 1 and a fifth on beat 3. */
function two(root: number, fifth: number): number[] {
  return [root, 0, 0, 0, 0, 0, 0, 0, fifth, 0, 0, 0, 0, 0, 0, 0];
}

/** Chord-tone blips on the offbeat 16ths between the lead's notes (steps 1, 5, 9, 13). */
function offbeat(a: number, b: number, c: number, d: number): number[] {
  return [0, a, 0, 0, 0, b, 0, 0, 0, c, 0, 0, 0, d, 0, 0];
}

/** Chord blips on beats 1 and 3 of a bar (steps 0 and 8). */
function stab(a: number, b: number): number[] {
  return [a, 0, 0, 0, 0, 0, 0, 0, b, 0, 0, 0, 0, 0, 0, 0];
}

/** Half a bar of bass: a root blip on beat 1 and a fifth two steps after beat 2 (steps 0 and 6). */
function sp(root: number, fifth: number): number[] {
  return [root, 0, 0, 0, 0, 0, fifth, 0];
}

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** Snare taps on beats 2 and 4. */
const BACK: PercHit[] = [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0];
/** The same with a kick on beat 1. */
const BACKK: PercHit[] = [3, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0];
const KICK2: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0];
/** The shared hat on every even step. */
const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** A kick on every beat, hats on the offbeats. */
const FOUR: PercHit[] = [3, 0, 1, 0, 3, 0, 1, 0, 3, 0, 1, 0, 3, 0, 1, 0];
/** Kick on beats 1 and 3, snare on 2 and 4, hats between. */
const GROOVE: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0];
/** A snare build: a tap a beat, then every other step, then every step. */
const BUILD: PercHit[] = [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 2, 0, 2, 2, 2, 2];

const INTRO_LEAD = [
  72, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 0, 0, //  C   (two lone horn calls)
  72, 0, 0, 0, 76, 0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 0, // C   (a rising arpeggio, one blip a beat)
];

const A_LEAD = [
  72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 77, 81, 0, 77, 74, 0, //  C Dm   (the old loop)
  76, 0, 79, 84, 0, 79, 76, 0, 74, 0, 79, 83, 0, 79, 74, 0, //  C G
  77, 0, 81, 84, 0, 81, 77, 0, 76, 0, 79, 72, 0, 76, 79, 0, //  F C
  74, 0, 77, 81, 0, 77, 74, 0, 71, 0, 74, 79, 0, 74, 71, 0, //  Dm G
  81, 0, 76, 72, 0, 76, 81, 0, 79, 0, 76, 71, 0, 76, 79, 0, //  Am Em
  77, 0, 81, 77, 0, 74, 77, 0, 79, 0, 83, 79, 0, 74, 79, 0, //  F G
  84, 0, 79, 76, 0, 79, 84, 0, 81, 0, 76, 72, 0, 76, 81, 0, //  C Am
  74, 0, 77, 81, 0, 77, 74, 0, 79, 0, 0, 77, 0, 74, 0, 72, //  Dm G, home to C
];

const B_LEAD = [
  84, 0, 0, 79, 76, 0, 0, 0, 81, 0, 0, 84, 81, 0, 0, 0, //  C Am   (a dotted jig rhythm: steps 0, 3, 4)
  84, 0, 0, 81, 77, 0, 0, 0, 86, 0, 0, 83, 79, 0, 0, 0, //  F G
  76, 0, 0, 79, 84, 0, 0, 0, 84, 0, 0, 81, 76, 0, 0, 0, //  C Am
  77, 0, 0, 81, 84, 0, 0, 0, 83, 0, 0, 86, 83, 0, 0, 0, //  F G
  81, 0, 0, 77, 74, 0, 0, 0, 79, 0, 0, 83, 86, 0, 0, 0, //  Dm G
  84, 0, 0, 86, 84, 0, 0, 0, 81, 0, 0, 79, 76, 0, 0, 0, //  C Am
  81, 0, 0, 84, 86, 0, 0, 0, 83, 0, 0, 79, 74, 0, 0, 0, //  F G
  76, 0, 0, 79, 84, 0, 0, 0, 79, 0, 0, 76, 72, 0, 0, 0, //  C C
];

const BRIDGE_LEAD = [
  81, 0, 0, 81, 0, 0, 76, 0, 72, 0, 0, 76, 0, 0, 81, 0, //  Am  (blips on steps 0, 3, 6, 8, 11, 14)
  84, 0, 0, 84, 0, 0, 81, 0, 77, 0, 0, 81, 0, 0, 84, 0, //  F
  81, 0, 0, 81, 0, 0, 77, 0, 74, 0, 0, 77, 0, 0, 81, 0, //  Dm
  83, 0, 0, 83, 0, 0, 79, 0, 79, 0, 79, 0, 83, 0, 86, 0, // G
];

const C_LEAD = [
  81, 81, 0, 76, 0, 81, 0, 0, 79, 79, 0, 74, 0, 79, 0, 0, //  Am G   (repeated calls, then a drop)
  77, 77, 0, 81, 0, 77, 0, 0, 76, 76, 0, 80, 0, 83, 0, 0, //  F E
  84, 84, 0, 81, 0, 76, 0, 81, 83, 83, 0, 79, 0, 74, 0, 79, // Am G
  86, 0, 84, 0, 81, 0, 77, 0, 79, 0, 83, 0, 86, 0, 0, 0, //   F G
  81, 0, 77, 0, 74, 0, 77, 0, 79, 0, 74, 0, 71, 0, 74, 0, //  Dm G
  72, 0, 76, 0, 79, 0, 84, 0, 79, 0, 76, 0, 72, 0, 0, 0, //   C
];

const A2_LEAD = [
  72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 77, 81, 0, 77, 74, 0, //  C Dm   (the old loop again)
  81, 0, 77, 72, 0, 77, 81, 0, 83, 0, 79, 74, 0, 79, 83, 0, //  F G
  84, 0, 81, 0, 79, 0, 76, 0, 81, 0, 79, 0, 76, 0, 72, 0, //   C Am   (falling)
  74, 0, 77, 0, 81, 0, 77, 0, 79, 0, 83, 0, 79, 0, 74, 0, //   Dm G
  79, 0, 76, 72, 0, 76, 79, 0, 77, 0, 81, 84, 0, 81, 77, 0, // C F
  81, 0, 84, 81, 0, 76, 72, 0, 76, 0, 79, 83, 0, 79, 76, 0, // Am Em
  77, 0, 74, 77, 0, 81, 84, 0, 83, 0, 79, 74, 0, 71, 0, 0, //  F G
  72, 0, 76, 0, 79, 0, 76, 0, 72, 0, 0, 0, 0, 0, 0, 0, //      C   (comes to rest)
];

export const HARBOR_SONG: Song = {
  name: 'Harbor shanty',
  bpm: 128,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.055, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.025, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // C: two lone calls, then a rising arpeggio; two bass blips in the
      // first bar and root blips in the second, with a kick on beats 1 and 3
      // in the second bar.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [...two(48, 55), ...rf(48, 55), ...rf(52, 55)],
      perc: [...NONE, ...KICK2],
    },
    {
      // C Dm | C G | F C | Dm G | Am Em | F G | C Am | Dm G C. The old loop,
      // then answers on the same arpeggio shape; hats on every even step.
      name: 'A',
      lead: A_LEAD,
      bass: [
        ...bh(48, 52, 55), ...bh(50, 53, 55), // the old loop's bass
        ...bh(48, 52, 55), ...bh(55, 50, 47),
        ...bh(53, 48, 53), ...bh(48, 52, 55),
        ...bh(50, 53, 50), ...bh(55, 50, 47),
        ...bh(57, 52, 57), ...bh(52, 47, 52),
        ...bh(53, 48, 53), ...bh(55, 50, 55),
        ...bh(48, 52, 55), ...bh(57, 52, 57),
        ...bh(50, 53, 50), 55, 0, 50, 0, 0, 0, 0, 48,
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS],
    },
    {
      // C Am | F G | C Am | F G | Dm G | C Am | F G | C. The lead plays a
      // dotted jig rhythm (blips on steps 0, 3 and 4 of each half bar),
      // higher; a chord blip on beats 1 and 3, a root and fifth in the bass
      // (steps 0 and 6), and a kick on every beat with offbeat hats.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...stab(64, 69), // C Am
        ...stab(65, 67), // F G
        ...stab(64, 69), // C Am
        ...stab(65, 67), // F G
        ...stab(62, 67), // Dm G
        ...stab(64, 69), // C Am
        ...stab(65, 67), // F G
        ...stab(64, 64), // C
      ],
      bass: [
        ...sp(48, 55), ...sp(57, 52),
        ...sp(53, 48), ...sp(55, 50),
        ...sp(48, 55), ...sp(57, 52),
        ...sp(53, 48), ...sp(55, 50),
        ...sp(50, 57), ...sp(55, 50),
        ...sp(48, 55), ...sp(57, 52),
        ...sp(53, 48), ...sp(55, 50),
        ...sp(48, 55), ...sp(48, 55),
      ],
      perc: [...FOUR, ...FOUR, ...FOUR, ...FOUR, ...FOUR, ...FOUR, ...FOUR, ...FOUR],
    },
    {
      // Am | F | Dm | G. The hats stop: the lead plays an off-beat 3-3-2
      // rhythm, the bass walks a blip a beat, the snare taps beats 2 and 4
      // (and the kick joins in bar 3), and a snare build closes the last bar.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        57, 0, 0, 0, 55, 0, 0, 0, 52, 0, 0, 0, 55, 0, 0, 0,
        53, 0, 0, 0, 52, 0, 0, 0, 50, 0, 0, 0, 52, 0, 0, 0,
        50, 0, 0, 0, 52, 0, 0, 0, 53, 0, 0, 0, 52, 0, 0, 0,
        55, 0, 0, 0, 47, 0, 0, 0, 55, 0, 0, 0, 47, 0, 0, 0,
      ],
      perc: [...BACK, ...BACK, ...BACKK, ...BUILD],
    },
    {
      // Am G | F E | Am G | F G | Dm G | C. Repeated calls that drop, a scale
      // up to D6 and a walk down; the bass pumps on every other step.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...pm(57), ...pm(55),
        ...pm(53), ...pm(52),
        ...pm(57), ...pm(55),
        ...pm(53), ...pm(55),
        ...pm(50), ...pm(55),
        ...pm(48), 48, 0, 48, 0, 0, 0, 0, 0,
      ],
      perc: [...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE],
    },
    {
      // C Dm | F G | C Am | Dm G | C F | Am Em | F G | C. The old loop, then
      // answers that fall where A rose; chord blips return for the last four bars.
      name: 'A²',
      lead: A2_LEAD,
      harmony: [
        ...NONE, ...NONE, ...NONE, ...NONE,
        ...offbeat(64, 67, 65, 69), // C F
        ...offbeat(64, 69, 67, 71), // Am Em
        ...offbeat(65, 69, 62, 67), // F G
        ...offbeat(64, 67, 0, 0), //   C
      ],
      bass: [
        ...bh(48, 52, 55), ...bh(50, 53, 55), // the old loop's bass
        ...bh(53, 48, 53), ...bh(55, 50, 55),
        ...bh(48, 52, 55), ...bh(57, 52, 57),
        ...bh(50, 53, 50), ...bh(55, 50, 47),
        ...bh(48, 52, 55), ...bh(53, 48, 53),
        ...bh(57, 52, 57), ...bh(52, 47, 52),
        ...bh(53, 48, 53), ...bh(55, 50, 55),
        ...bh(48, 52, 55), 48, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...GROOVE, ...GROOVE, ...GROOVE, ...GROOVE],
    },
  ],
};
