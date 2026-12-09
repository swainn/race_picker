/**
 * Dojo's song: a calm D major pentatonic piece at 96 bpm, about 80 s before
 * it repeats. The A section's first bar is the stage's old 16-step loop,
 * note for note (D, A, G, A in the bass).
 *
 * One step is a 16th (156 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A triangle lead plays in G4-D6 (the peaks reach D6, five semitones
 * above the old top note) over a sine bass on roots and fifths in G2-D3, as
 * the old loop had. Every note is a short blip. The stage was drumless, so
 * the only percussion is a few taiko kicks, and only in the Bridge and C.
 *
 * Intro 2 bars · A 8 · B 6 · Bridge 4 · C 6 · A² 6
 * = 32 bars = 512 steps × 0.15625 s = 80.0 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

/** One bass blip a beat, each beat on its own note (0 is a rest). */
function four(a: number, b: number, c: number, d: number): number[] {
  return [a, 0, 0, 0, b, 0, 0, 0, c, 0, 0, 0, d, 0, 0, 0];
}

/** A bass blip on beat 1 and 3 only. */
function half(root: number): number[] {
  return four(root, 0, root, 0);
}

/** Bass blips on every other step, the first half of the bar on one root and the second on another. */
function halves(a: number, b: number): number[] {
  return [a, 0, a, 0, a, 0, a, 0, b, 0, b, 0, b, 0, b, 0];
}

/** Root blips with the fifth on beat 3: steps 0 and 3, then 8 and 11. */
function pulse(root: number, fifth: number): number[] {
  return [root, 0, 0, root, 0, 0, 0, 0, fifth, 0, 0, fifth, 0, 0, 0, 0];
}

/** Chord-tone blips between the lead's notes (odd steps 3, 7, 11, 15). */
function between(a: number, b: number, c: number, d: number): number[] {
  return [0, 0, 0, a, 0, 0, 0, b, 0, 0, 0, c, 0, 0, 0, d];
}

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const KICK: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** A taiko kick on beats 1 and 3 with a snare tap before the last beat. */
const TAIKO: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 2, 0];
const ROLL: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 3, 0, 3, 0];

const INTRO_LEAD = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, //  D   (one lone blip)
  71, 0, 0, 0, 69, 0, 0, 0, 71, 0, 74, 0, 0, 0, 0, 0, // G A
];

const A_LEAD = [
  74, 0, 76, 0, 81, 0, 79, 76, 74, 0, 71, 0, 69, 0, 71, 0, // D A | G A  (the old loop)
  74, 0, 76, 0, 81, 0, 79, 76, 81, 0, 79, 0, 76, 0, 74, 0, // D | A
  71, 0, 74, 0, 78, 0, 76, 74, 71, 0, 69, 0, 67, 0, 69, 0, // Bm | G
  69, 0, 73, 0, 76, 0, 74, 73, 69, 0, 0, 0, 74, 0, 0, 0, //   A | D
  74, 0, 81, 0, 79, 76, 74, 0, 76, 0, 73, 0, 69, 0, 0, 0, //  D | A
  79, 0, 76, 0, 71, 0, 74, 0, 81, 0, 0, 76, 0, 73, 0, 0, //   G | A
  74, 0, 71, 0, 74, 0, 78, 0, 79, 0, 76, 0, 74, 0, 71, 0, //  Bm | G
  73, 0, 76, 0, 81, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0, //      A | D  (comes to rest)
];

const B_LEAD = [
  81, 0, 79, 0, 76, 0, 79, 0, 81, 0, 83, 0, 81, 0, 79, 0, //  D   (even steps, higher)
  81, 0, 85, 0, 81, 0, 76, 0, 73, 0, 76, 0, 81, 0, 0, 0, //   A
  83, 0, 81, 0, 78, 0, 81, 0, 83, 0, 86, 0, 83, 0, 81, 0, //  Bm
  79, 0, 83, 0, 86, 0, 83, 0, 79, 0, 76, 0, 79, 0, 83, 0, //  G
  86, 0, 83, 0, 81, 0, 79, 0, 81, 0, 79, 0, 76, 0, 74, 0, //  D
  76, 0, 79, 0, 81, 0, 85, 0, 81, 0, 0, 0, 0, 0, 0, 0, //     A
];

const BRIDGE_LEAD = [
  78, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, 74, 0, 0, 0, //  Bm  (a blip every two beats)
  71, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, //   G
  69, 0, 0, 0, 73, 0, 0, 0, 76, 0, 0, 0, 81, 0, 0, 0, //  A   (a blip a beat, climbing)
  85, 0, 0, 0, 81, 0, 0, 0, 76, 0, 0, 0, 73, 0, 69, 0, // A
];

const C_LEAD = [
  74, 74, 0, 0, 81, 0, 0, 0, 79, 79, 0, 0, 76, 0, 0, 0, //  D   (repeated calls, then a drop)
  79, 79, 0, 0, 86, 0, 0, 0, 83, 83, 0, 0, 79, 0, 0, 0, //  G
  81, 81, 0, 0, 85, 0, 0, 0, 81, 81, 0, 0, 76, 0, 73, 0, // A
  74, 0, 76, 0, 78, 0, 79, 0, 81, 0, 83, 0, 86, 0, 0, 0, //  D   (a scale up to D6)
  83, 0, 81, 0, 78, 0, 76, 0, 81, 0, 79, 0, 76, 0, 73, 0, //  Bm | A
  74, 0, 0, 0, 81, 0, 0, 0, 74, 0, 76, 0, 74, 0, 0, 0, //     D
];

const A2_LEAD = [
  74, 0, 76, 0, 81, 0, 79, 76, 74, 0, 71, 0, 69, 0, 71, 0, // D A | G A  (the old loop again)
  81, 0, 79, 0, 76, 0, 74, 0, 73, 0, 76, 0, 81, 0, 0, 0, //   D | A    (falling, then a turn)
  78, 0, 76, 0, 74, 0, 71, 0, 67, 0, 71, 0, 74, 0, 0, 0, //   Bm | G
  73, 0, 76, 0, 81, 0, 85, 0, 81, 0, 0, 0, 74, 0, 0, 0, //    A | D
  79, 0, 83, 0, 79, 0, 76, 0, 81, 0, 76, 0, 73, 0, 69, 0, //  G | A
  74, 0, 71, 0, 69, 0, 71, 0, 74, 0, 0, 0, 0, 0, 0, 0, //     D   (settles)
];

export const DOJO_SONG: Song = {
  name: 'Dojo calm',
  bpm: 96,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'triangle', gain: 0.06, length: 0.9, attack: 0.01 },
    harmony: { wave: 'triangle', gain: 0.03, length: 0.9, attack: 0.01 },
    bass: { wave: 'sine', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // D, G A: a bass blip on beats 1 and 3 and a few lone lead blips.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [...four(50, 0, 45, 0), ...four(43, 0, 45, 0)],
    },
    {
      // D A G A | D A | Bm G | A D | D A | G A | Bm G | A D. The old loop,
      // then answers in the same pentatonic notes.
      name: 'A',
      lead: A_LEAD,
      bass: [
        ...four(50, 45, 43, 45), // the old loop's bass
        ...four(50, 50, 45, 45),
        ...four(47, 47, 43, 43),
        ...four(45, 45, 50, 50),
        ...four(50, 50, 45, 45),
        ...four(43, 43, 45, 45),
        ...four(47, 47, 43, 43),
        ...four(45, 45, 50, 0),
      ],
    },
    {
      // D A Bm G D A. The lead moves to every other step, higher, with wide
      // leaps; chord blips sit between its notes and the bass pulses on its
      // root (and on beat 3 the fifth, for D and G).
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...between(66, 69, 66, 69), // D
        ...between(64, 69, 64, 69), // A
        ...between(66, 71, 66, 71), // Bm
        ...between(67, 71, 67, 71), // G
        ...between(66, 69, 66, 69), // D
        ...between(64, 69, 64, 69), // A
      ],
      bass: [
        ...pulse(50, 45), ...pulse(45, 45), ...pulse(47, 47),
        ...pulse(43, 50), ...pulse(50, 45), ...pulse(45, 45),
      ],
    },
    {
      // Bm G A A: a lead blip every other beat, then every beat as it
      // climbs; the bass blips on beats 1 and 3, then every beat; the
      // taiko enters with a single kick and ends on a short roll.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [...half(47), ...half(43), ...four(45, 45, 45, 45), ...four(45, 45, 45, 45)],
      perc: [...NONE, ...NONE, ...KICK, ...ROLL],
    },
    {
      // D G A D | Bm A | D. Repeated-note calls that leap up, a scale up to
      // D6 and an answer; the bass pumps on every other step; the taiko plays
      // beats 1 and 3 with a snare tap.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...halves(50, 50), ...halves(43, 43), ...halves(45, 45),
        ...halves(50, 50), ...halves(47, 45), ...halves(50, 50),
      ],
      perc: [TAIKO, TAIKO, TAIKO, TAIKO, TAIKO, TAIKO].flat(),
    },
    {
      // D A G A | D A | Bm G | A D | G A | D. The old loop, then the answers
      // falling instead of rising; chord blips return for bars 4-6.
      name: 'A²',
      lead: A2_LEAD,
      harmony: [
        ...NONE, ...NONE, ...NONE,
        ...between(64, 69, 66, 69), // A | D
        ...between(67, 71, 64, 69), // G | A
        ...between(66, 69, 66, 0), //  D
      ],
      bass: [
        ...four(50, 45, 43, 45), // the old loop's bass
        ...four(50, 50, 45, 45),
        ...four(47, 47, 43, 43),
        ...four(45, 45, 50, 50),
        ...four(43, 43, 45, 45),
        ...four(50, 50, 50, 0),
      ],
    },
  ],
};
