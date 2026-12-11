/**
 * Jungle Temple's song: an A minor pentatonic stomp at 126 bpm, about 80 s
 * before it repeats. The A section's first bar is the stage's old 16-step
 * loop, note for note.
 *
 * One step is a 16th (119 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in F4–A5 (the climaxes reach A5, five semitones
 * above the old top note), and a triangle bass pumps roots in
 * E2–D3 on a syncopated stomp, as the old loop did. Every note is a short
 * blip. Hats tick on the even steps.
 *
 * Intro 4 bars · A 8 · B 8 · Bridge 4 · C 8 · A² 8 · Outro 2
 * = 42 bars = 672 steps × 0.119 s = 80.0 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

function rep<T>(bar: T[], times: number): T[] {
  return Array.from({ length: times }, () => bar).flat();
}

/** The stomp: a root hit three times, a gap, twice more, a gap (8 steps). */
function stomp(root: number): number[] {
  return [root, root, 0, root, root, 0, root, 0];
}

/** Two half-bar stomps make a bar. */
function bar(first: number, second: number): number[] {
  return [...stomp(first), ...stomp(second)];
}

const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** Kick on beats 1 and 3 (and a ghost on the "and" of 2), snare on 2 and 4, hats between. */
const GROOVE: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 3, 3, 0, 1, 0, 2, 0, 1, 0];
const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const KICKS: PercHit[] = [3, 0, 0, 0, 0, 0, 3, 0, 3, 0, 0, 0, 0, 0, 3, 0];

const INTRO_LEAD = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 72, 0, //   Am   (a pickup)
  76, 0, 0, 0, 74, 0, 72, 0, 69, 0, 0, 0, 0, 0, 0, 0, // Am
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 67, 0, 69, 0, //   F G  (the next pickup)
  72, 0, 0, 0, 74, 0, 72, 0, 69, 0, 0, 0, 0, 0, 0, 0, // Am
];

const OUTRO_LEAD = [
  0, 0, 76, 0, 0, 72, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, //   Am F G (three blips falling)
  0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 0, //   Am   (the last blips)
];

const A_LEAD = [
  69, 0, 72, 0, 76, 74, 72, 0, 69, 0, 67, 69, 72, 0, 69, 0, // Am | F G  (the old loop)
  72, 0, 76, 0, 79, 76, 74, 0, 72, 0, 69, 72, 74, 0, 72, 0, // Am | Am
  74, 0, 72, 0, 69, 72, 74, 0, 76, 0, 74, 72, 67, 0, 69, 0, // F | G
  76, 0, 79, 0, 76, 74, 72, 0, 69, 0, 72, 0, 69, 0, 0, 0, //   Am
  72, 0, 76, 0, 79, 76, 72, 0, 74, 0, 79, 0, 74, 0, 71, 0, //   C | G
  69, 0, 72, 0, 76, 74, 72, 0, 74, 0, 72, 0, 69, 0, 67, 0, //   Am | G
  72, 0, 74, 76, 79, 0, 76, 74, 72, 0, 74, 0, 76, 0, 79, 0, // Am | C
  77, 0, 74, 72, 69, 0, 72, 69, 67, 0, 69, 0, 0, 0, 0, 0, //   F | Am (comes to rest)
];

const B_LEAD = [
  76, 76, 0, 79, 0, 76, 0, 74, 72, 0, 74, 0, 72, 0, 0, 0, //    Am   (a repeated call)
  77, 77, 0, 79, 0, 77, 0, 74, 72, 0, 74, 0, 77, 0, 0, 0, //    Dm
  79, 79, 0, 81, 0, 79, 0, 76, 74, 0, 76, 0, 79, 0, 0, 0, //    Em
  72, 0, 76, 0, 79, 0, 81, 0, 79, 0, 76, 0, 72, 0, 0, 0, //     Am
  81, 0, 0, 79, 0, 76, 0, 0, 77, 0, 0, 76, 0, 72, 0, 0, //      F
  79, 0, 0, 76, 0, 72, 0, 0, 74, 0, 0, 72, 0, 67, 0, 0, //      G
  76, 0, 79, 81, 0, 79, 76, 0, 74, 0, 76, 79, 0, 76, 74, 0, //  Am
  72, 0, 74, 0, 76, 0, 79, 0, 81, 0, 79, 0, 76, 0, 0, 0, //     Am | E
];

/** Off-beat chord blips (fifth and octave of the root) under the B lead. */
const B_HARMONY = [
  0, 0, 64, 0, 0, 0, 69, 0, 0, 0, 64, 0, 0, 0, 69, 0, //   Am: E4 A4
  0, 0, 62, 0, 0, 0, 65, 0, 0, 0, 62, 0, 0, 0, 65, 0, //   Dm: D4 F4
  0, 0, 64, 0, 0, 0, 67, 0, 0, 0, 64, 0, 0, 0, 67, 0, //   Em: E4 G4
  0, 0, 64, 0, 0, 0, 69, 0, 0, 0, 64, 0, 0, 0, 69, 0, //   Am
  0, 0, 65, 0, 0, 0, 69, 0, 0, 0, 65, 0, 0, 0, 69, 0, //   F: F4 A4
  0, 0, 62, 0, 0, 0, 67, 0, 0, 0, 62, 0, 0, 0, 67, 0, //   G: D4 G4
  0, 0, 64, 0, 0, 0, 69, 0, 0, 0, 64, 0, 0, 0, 69, 0, //   Am
  0, 0, 64, 0, 0, 0, 69, 0, 0, 0, 64, 0, 0, 0, 68, 0, //   Am | E (G sharp)
];

const BRIDGE_LEAD = [
  76, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0, //     Am   (two lone notes)
  72, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, //     Am
  67, 0, 0, 0, 69, 0, 0, 0, 72, 0, 0, 0, 74, 0, 0, 0, //    G    (climbing)
  76, 0, 0, 0, 79, 0, 0, 0, 81, 0, 0, 0, 79, 0, 76, 74, //  Am   (into C)
];

const C_LEAD = [
  72, 0, 0, 72, 0, 76, 0, 79, 0, 0, 79, 0, 76, 0, 72, 0, //   C    (syncopated, bouncing)
  74, 0, 0, 74, 0, 79, 0, 74, 0, 0, 71, 0, 74, 0, 79, 0, //   G
  69, 0, 0, 69, 0, 72, 0, 76, 0, 0, 76, 0, 72, 0, 69, 0, //   Am
  65, 0, 0, 65, 0, 69, 0, 72, 0, 0, 74, 0, 72, 0, 69, 0, //   F
  72, 0, 76, 0, 79, 0, 81, 0, 0, 0, 79, 0, 76, 0, 72, 0, //   C    (a high peak)
  74, 0, 79, 0, 81, 0, 79, 0, 0, 0, 76, 0, 74, 0, 71, 0, //   G
  76, 0, 0, 79, 0, 81, 0, 0, 76, 0, 0, 74, 0, 72, 0, 0, //    Am
  74, 0, 72, 0, 71, 0, 69, 0, 67, 0, 69, 0, 71, 0, 74, 0, //  F G  (turning back to A)
];

const A2_LEAD = [
  69, 0, 72, 0, 76, 74, 72, 0, 69, 0, 67, 69, 72, 0, 69, 0, // Am | F G  (the old loop again)
  76, 0, 79, 0, 81, 79, 76, 0, 74, 0, 72, 74, 76, 0, 72, 0, // Am | Am   (the hook, higher)
  77, 0, 74, 0, 72, 74, 77, 0, 79, 0, 76, 74, 72, 0, 74, 0, // F | G
  72, 0, 76, 0, 79, 0, 76, 0, 72, 0, 69, 0, 72, 0, 76, 0, //  Am | Am
  74, 0, 77, 0, 81, 0, 77, 0, 74, 0, 72, 0, 69, 0, 67, 0, //  Dm | G
  72, 76, 79, 0, 76, 72, 0, 0, 74, 77, 81, 0, 77, 74, 0, 0, // C | Dm   (quick triplet-like turns)
  76, 0, 74, 0, 72, 0, 74, 0, 76, 0, 79, 0, 76, 0, 72, 0, //  Am | Am
  69, 0, 72, 0, 76, 0, 72, 0, 69, 0, 0, 0, 0, 0, 0, 0, //     Am   (settles)
];

export const JUNGLE_SONG: Song = {
  name: 'Jungle Temple stomp',
  bpm: 126,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.06, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.03, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Am, Am, F-G, Am: bass stomp and kick drums alone with two pickups
      // of lead each time the bar starts over.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        ...bar(45, 45),
        ...bar(45, 45),
        ...bar(41, 43),
        ...bar(45, 45),
      ],
      perc: [...rep(KICKS, 2), ...rep(HATS, 2)],
    },
    {
      // Am | F G, Am | Am, F | G, Am, C | G, Am | G, Am | C, F | Am.
      // The old loop, then an answer built on the same pentatonic notes.
      name: 'A',
      lead: A_LEAD,
      bass: [
        ...stomp(45), 41, 41, 0, 41, 43, 0, 43, 0, // the old loop's bass
        ...bar(45, 45),
        ...bar(41, 43),
        ...bar(45, 45),
        ...bar(48, 43),
        ...bar(45, 43),
        ...bar(45, 48),
        ...bar(41, 45),
      ],
      perc: rep(HATS, 8),
    },
    {
      // Am Dm Em Am | F G Am Am-E. A repeated-note call, then long-spaced
      // answers; chord blips on the off-beats; kick and snare join the hats.
      name: 'B',
      lead: B_LEAD,
      harmony: B_HARMONY,
      bass: [
        ...bar(45, 45),
        ...bar(50, 50),
        ...bar(40, 40),
        ...bar(45, 45),
        ...bar(41, 41),
        ...bar(43, 43),
        ...bar(45, 45),
        ...bar(45, 40),
      ],
      perc: rep(GROOVE, 8),
    },
    {
      // Am Am G Am. Quarter-note bass and two lone lead notes a bar while
      // the kick holds; the line then climbs the scale and the hats return.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        45, 0, 0, 0, 45, 0, 0, 0, 45, 0, 0, 0, 45, 0, 0, 0,
        45, 0, 0, 0, 45, 0, 0, 0, 45, 0, 0, 0, 45, 0, 0, 0,
        43, 0, 0, 0, 43, 0, 0, 0, 43, 0, 0, 0, 43, 0, 0, 0,
        45, 0, 45, 0, 45, 0, 45, 0, 45, 45, 0, 45, 45, 0, 45, 0,
      ],
      perc: [...rep(KICKS, 3), ...rep(HATS, 1)],
    },
    {
      // C G Am F | C G Am F-G. Bouncing syncopated phrases with a high peak
      // on A5, a root stomp on each chord; no harmony; full drums.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...bar(48, 48),
        ...bar(43, 43),
        ...bar(45, 45),
        ...bar(41, 41),
        ...bar(48, 48),
        ...bar(43, 43),
        ...bar(45, 45),
        ...bar(41, 43),
      ],
      perc: rep(GROOVE, 8),
    },
    {
      // Am | F G, Am | Am, F | G, Am | Am, Dm | G, C | Dm, Am | Am, Am. The
      // old loop, then the hook higher and new answers; the chord blips
      // return for the last four bars.
      name: 'A²',
      lead: A2_LEAD,
      harmony: [
        ...rep([0], 16 * 4),
        0, 0, 65, 0, 0, 0, 69, 0, 0, 0, 62, 0, 0, 0, 67, 0, //   Dm: F4 A4 | G: D4 G4
        0, 0, 64, 0, 0, 0, 67, 0, 0, 0, 65, 0, 0, 0, 69, 0, //   C: E4 G4 | Dm: F4 A4
        0, 0, 64, 0, 0, 0, 69, 0, 0, 0, 64, 0, 0, 0, 69, 0, //   Am
        ...rep([0], 16),
      ],
      bass: [
        ...stomp(45), 41, 41, 0, 41, 43, 0, 43, 0, // the old loop's bass
        ...bar(45, 45),
        ...bar(41, 43),
        ...bar(45, 45),
        ...bar(50, 43),
        ...bar(48, 50),
        ...bar(45, 45),
        ...stomp(45), 0, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...rep(HATS, 7), ...rep(NONE, 1)],
    },
    {
      // Am F G | Am. Three falling blips, then two more; a few stomp roots
      // thin out under them, with a kick, a hat and a closing snare.
      name: 'Outro',
      lead: OUTRO_LEAD,
      bass: [
        45, 0, 0, 45, 0, 0, 0, 0, 41, 0, 0, 43, 0, 0, 0, 0,
        0, 0, 45, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [
        3, 0, 1, 0, 0, 0, 1, 0, 3, 0, 1, 0, 0, 0, 0, 2,
        0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
