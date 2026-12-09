/**
 * Volcano's song: a brooding E Phrygian crawl at 120 bpm, 76 s before it
 * repeats. The A section's first bar is the stage's old 16-step loop, note
 * for note (E4 F4 E4 D4 E4 over a bass sinking E2 E♭2 D2 E♭2, then a rise
 * to G4 and back down).
 *
 * One step is a 16th (125 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in D4-C5 (the peak is C5, five semitones above
 * the old top note) over a sine bass in D2-A2 (the old loop's was D2-E2).
 * Every note is a short blip.
 *
 * Intro 2 bars · A 8 · B 8 · C 6 · Bridge 4 · A² 8 · Outro 2
 * = 38 bars = 608 steps × 0.125 s = 76 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

/** One bar of the old sinking bass: a blip and its echo on each beat, one root per beat. */
function sink(a: number, b: number, c: number, d: number): number[] {
  return [a, 0, 0, a, b, 0, 0, b, c, 0, 0, c, d, 0, 0, d];
}

/** One bar of bass blips, one chord per half: root . . . its third . root . */
function pulse(first: number, firstThird: number, second: number, secondThird: number): number[] {
  return [first, 0, 0, 0, firstThird, 0, first, 0, second, 0, 0, 0, secondThird, 0, second, 0];
}

/** One bar of a rolling bass, one chord per half: root . . root . . . . */
function roll(first: number, second: number): number[] {
  return [first, 0, 0, first, 0, 0, 0, 0, second, 0, 0, second, 0, 0, 0, 0];
}

/** Two low chord-tone pings a bar, on the and-of-2 and the and-of-4. */
function ping(a: number, b: number): number[] {
  return [0, 0, 0, 0, 0, 0, a, 0, 0, 0, 0, 0, 0, 0, b, 0];
}

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** A heartbeat: two kicks, a rest, two kicks. */
const THUD: PercHit[] = [3, 0, 3, 0, 0, 0, 0, 0, 3, 0, 3, 0, 0, 0, 0, 0];
/** The shared hat on every even step. */
const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** Kick on 1 and 3, snare on 2 and a late 4, hats between. */
const PUNCH: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 3, 0, 2, 0, 1, 0];
/** Kick on beats 1 and 3, hats on every other step between. */
const BEAT: PercHit[] = [3, 0, 1, 0, 1, 0, 1, 0, 3, 0, 1, 0, 1, 0, 1, 0];
/** Kicks on 1 and 3, then four hats on the last beat. */
const FILL: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 1, 1, 1, 1];

const INTRO_LEAD = [
  64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, //  E   (two lone calls, a third apart on beats 1 and 4)
  64, 0, 0, 0, 65, 0, 0, 0, 64, 0, 0, 0, 67, 0, 0, 0, // E   (a blip a beat: E F E G)
];

const A_LEAD = [
  64, 0, 65, 64, 0, 62, 64, 0, 64, 0, 65, 67, 65, 64, 62, 0, //  E E♭ D E♭   (the old loop)
  64, 0, 65, 64, 0, 62, 64, 0, 67, 0, 65, 64, 0, 62, 0, 0, //   E E♭ D E♭
  69, 0, 67, 65, 0, 67, 69, 0, 67, 0, 64, 65, 0, 64, 67, 0, //  F F E E
  62, 0, 0, 65, 0, 69, 0, 0, 70, 0, 67, 0, 0, 63, 0, 67, //    D D E♭ E♭
  64, 0, 0, 64, 0, 65, 64, 0, 62, 0, 0, 65, 0, 62, 64, 0, //    E E E♭ D
  67, 0, 71, 0, 0, 67, 0, 0, 72, 0, 0, 69, 0, 65, 0, 0, //    G G F F
  69, 0, 65, 0, 64, 0, 0, 0, 63, 0, 0, 0, 62, 0, 0, 0, //       F E E♭ D
  64, 0, 65, 64, 0, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0, //        E
];

const B_LEAD = [
  67, 0, 64, 67, 0, 0, 71, 0, 67, 0, 64, 71, 0, 0, 67, 0, //  Em   (a pattern of four blips a half bar, higher)
  69, 0, 65, 69, 0, 0, 72, 0, 69, 0, 65, 72, 0, 0, 69, 0, //  F
  71, 0, 67, 71, 0, 0, 67, 0, 69, 0, 65, 69, 0, 0, 65, 0, //  G F
  71, 0, 0, 67, 0, 0, 64, 0, 67, 0, 0, 71, 0, 72, 0, 0, //  Em
  69, 0, 65, 62, 0, 0, 65, 0, 69, 0, 72, 69, 0, 0, 65, 0, //  Dm
  68, 0, 71, 68, 0, 0, 64, 0, 71, 0, 68, 64, 0, 0, 68, 0, //  E
  65, 0, 69, 72, 0, 0, 69, 0, 64, 0, 68, 71, 0, 0, 68, 0, //  F E
  64, 0, 67, 0, 0, 0, 0, 0, 71, 0, 64, 0, 0, 0, 0, 0, //  Em
];

const BRIDGE_LEAD = [
  62, 0, 0, 63, 0, 0, 64, 0, 0, 65, 0, 0, 66, 0, 0, 67, //  E   (a chromatic climb, a blip every third step)
  68, 0, 0, 0, 69, 0, 0, 0, 70, 0, 0, 0, 71, 0, 0, 0, //    E   (the climb goes on, a blip a beat)
  72, 0, 0, 0, 0, 0, 0, 0, 71, 71, 71, 71, 0, 0, 0, 0, //    E♭  (the peak, then four repeated blips)
  64, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, 64, 0, 64, 64, //    E   (back to the tonic)
];

const C_LEAD = [
  69, 0, 0, 72, 0, 0, 69, 0, 67, 0, 64, 0, 69, 0, 0, 0, //  Am G
  71, 0, 0, 67, 0, 62, 0, 0, 67, 0, 71, 0, 0, 0, 67, 0, //  G
  65, 0, 0, 69, 0, 0, 72, 0, 69, 0, 65, 0, 69, 0, 72, 0, //  F
  71, 0, 0, 0, 68, 0, 64, 0, 0, 0, 68, 0, 0, 71, 0, 64, //   E
  69, 0, 72, 0, 69, 0, 65, 0, 65, 0, 69, 0, 72, 0, 69, 0, //  Am F
  64, 0, 0, 68, 71, 0, 0, 0, 68, 0, 0, 64, 0, 0, 0, 0, //   E
];

const OUTRO_LEAD = [
  69, 0, 0, 0, 64, 0, 0, 0, 63, 0, 0, 0, 62, 0, 0, 0, //  F E E♭ D   (a blip a beat, falling)
  64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //     E   (one last call)
];

const A2_LEAD = [
  64, 0, 65, 64, 0, 62, 64, 0, 64, 0, 65, 67, 65, 64, 62, 0, //  E E♭ D E♭   (the old loop again)
  67, 0, 0, 65, 0, 64, 0, 0, 65, 0, 64, 62, 0, 64, 0, 0, //     E E♭ D E♭
  72, 0, 69, 0, 65, 0, 69, 0, 71, 0, 68, 0, 64, 0, 68, 0, //   F F E E
  69, 0, 65, 0, 62, 0, 65, 0, 70, 0, 67, 0, 63, 0, 67, 0, //   D D E♭ E♭
  64, 0, 0, 65, 0, 0, 67, 0, 65, 0, 0, 64, 0, 0, 62, 0, //     E E E♭ D
  67, 0, 71, 0, 67, 0, 62, 0, 65, 0, 69, 0, 65, 0, 62, 0, //   G G F F
  65, 0, 0, 69, 64, 0, 0, 68, 63, 0, 0, 67, 62, 0, 0, 65, //   F E E♭ D
  64, 0, 0, 64, 0, 0, 62, 0, 0, 0, 0, 0, 64, 0, 0, 0, //        E   (a call, a drop and a return)
];

export const VOLCANO_SONG: Song = {
  name: 'Volcano crawl',
  bpm: 120,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.055, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.025, length: 0.9, attack: 0.01 },
    bass: { wave: 'sine', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // E: two lone calls (beats 1 and 4), then a blip a beat; two bass blips, then the
      // old sinking line; a heartbeat of kicks in the second bar.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [40, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...sink(40, 39, 38, 39)],
      perc: [...NONE, ...THUD],
    },
    {
      // E | E | F E | D E♭ | E | G F | F E E♭ D | E. The old loop, then
      // answers on the same shape; the bass sinks a semitone at a time under
      // every bar, hats on every even step.
      name: 'A',
      lead: A_LEAD,
      bass: [
        ...sink(40, 39, 38, 39), ...sink(40, 39, 38, 39),
        ...sink(41, 41, 40, 40), ...sink(38, 38, 39, 39),
        ...sink(40, 40, 38, 38), ...sink(43, 43, 41, 41),
        ...sink(41, 40, 39, 38),
        40, 0, 0, 40, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS],
    },
    {
      // Em | F | G F | Em | Dm | E | F E | Em. The lead moves to a pattern of four
      // blips a half bar and up; low chord pings answer on the and-of-2 and the and-of-4;
      // the bass pulses on a root and its third; a kick-snare-hat groove.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...ping(59, 55), ...ping(60, 57),
        ...ping(62, 60), ...ping(59, 55),
        ...ping(57, 53), ...ping(56, 59),
        ...ping(60, 59), ...ping(59, 59),
      ],
      bass: [
        ...pulse(40, 43, 40, 43), ...pulse(41, 44, 41, 44),
        ...pulse(43, 45, 41, 44), ...pulse(40, 43, 40, 43),
        ...pulse(38, 41, 38, 41), 40, 0, 40, 0, 0, 44, 0, 0, 40, 0, 0, 0, 44, 0, 44, 0,
        ...pulse(41, 44, 40, 44), ...pulse(40, 43, 40, 43),
      ],
      perc: [...PUNCH, ...PUNCH, ...PUNCH, ...PUNCH, ...PUNCH, ...PUNCH, ...PUNCH, ...PUNCH],
    },
    {
      // Am G | G | F | E | Am F | E. A new theme, brighter: a hooked rise and
      // a fall, a bass that rolls on every chord.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...roll(45, 43), ...roll(43, 43),
        ...roll(41, 41), ...roll(40, 40),
        ...roll(45, 41), ...roll(40, 40),
      ],
      perc: [...BEAT, ...BEAT, ...BEAT, ...BEAT, ...BEAT, ...BEAT],
    },
    {
      // E | E | E♭ | E. The hats stop: the lead crawls up a semitone at a time,
      // a blip every third step and then a blip a beat, tops out at C5 and
      // repeats a blip four times; the bass is a root on beats 1 and 3 and
      // kicks beat like a heart, with four hats at the end.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        40, 0, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0,
        40, 0, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0,
        39, 0, 0, 0, 0, 0, 0, 0, 39, 0, 0, 0, 0, 0, 0, 0,
        40, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 40, 0, 0, 0,
      ],
      perc: [...THUD, ...THUD, ...THUD, ...FILL],
    },
    {
      // E | E | F E | D E♭ | E | G F | F E E♭ D | E. The old loop, then
      // answers that fall where A rose; low chord pings return for the last four bars.
      name: 'A²',
      lead: A2_LEAD,
      harmony: [
        ...NONE, ...NONE, ...NONE, ...NONE,
        ...ping(59, 55), ...ping(62, 60), ...ping(60, 59), ...ping(59, 59),
      ],
      bass: [
        ...sink(40, 39, 38, 39), ...sink(40, 39, 38, 39),
        ...sink(41, 41, 40, 40), ...sink(38, 38, 39, 39),
        ...sink(40, 40, 38, 38), ...sink(43, 43, 41, 41),
        ...sink(41, 40, 39, 38),
        40, 0, 0, 40, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...PUNCH, ...PUNCH, ...PUNCH, ...PUNCH],
    },
    {
      // F E E♭ D | E. The old sinking line one last time under a falling blip
      // a beat, then a single call; a heartbeat of kicks in the first bar.
      name: 'Outro',
      lead: OUTRO_LEAD,
      bass: [...sink(41, 40, 39, 38), 40, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      perc: [...THUD, ...NONE],
    },
  ],
};
