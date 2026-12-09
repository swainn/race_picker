/**
 * Desert Ruins' song: a dusty A phrygian-dominant swagger at 116 bpm, about
 * 83 s before it repeats. The A section's first bar is the stage's old
 * 16-step loop, note for note.
 *
 * One step is a 16th (129 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in A4-A5 (the peaks reach A#5, five semitones
 * above the old top note) and a triangle bass walks A, F and E in E2-A2 as
 * the old loop did (one Bb2 in C). Every note is a short blip. Hats tick on
 * the even steps.
 *
 * Intro 4 bars · A 8 · B 8 · Bridge 4 · C 8 · A² 8
 * = 40 bars = 640 steps × 0.1293 s = 82.8 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

function rep<T>(bar: T[], times: number): T[] {
  return Array.from({ length: times }, () => bar).flat();
}

/** One bass blip every other step: the four roots get four steps each. */
function walk(a: number, b: number, c: number, d: number): number[] {
  return [a, 0, a, 0, b, 0, b, 0, c, 0, c, 0, d, 0, d, 0];
}

/** Bass blips in 3 + 3 + 3 + 3 + 2 + 2 steps, matching the B lead's sway. */
function sway(root: number): number[] {
  return [root, 0, 0, root, 0, 0, root, 0, 0, root, 0, 0, root, 0, root, 0];
}

/** Bass blips on beats 1-4 of the bar. */
function quarters(root: number): number[] {
  return [root, 0, 0, 0, root, 0, 0, 0, root, 0, 0, 0, root, 0, 0, 0];
}

/** Bass blips on every other step, the first half of the bar on one root and the second on another. */
function halves(a: number, b: number): number[] {
  return [a, 0, a, 0, a, 0, a, 0, b, 0, b, 0, b, 0, b, 0];
}

/** Bass blips on every other step. */
function eighths(root: number): number[] {
  return [root, 0, root, 0, root, 0, root, 0, root, 0, root, 0, root, 0, root, 0];
}

/** Two chord-tone blips off the beat, repeated: steps 2 and 10, then 6 and 14. */
function blips(low: number, high: number): number[] {
  return [0, 0, low, 0, 0, 0, high, 0, 0, 0, low, 0, 0, 0, high, 0];
}

const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** Kick on 1 and 3, snare on 2 and 4, hats between. */
const GROOVE: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0];
/** The same with an extra kick before beat 4. */
const GROOVE2: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 3, 2, 0, 1, 0];
const KICKS: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0];
const QUARTER_KICKS: PercHit[] = [3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0];
const SNARE_ROLL: PercHit[] = [3, 0, 0, 0, 2, 0, 0, 0, 2, 0, 2, 0, 2, 2, 2, 2];
/** Hats with a snare fill on the last beat. */
const FILL: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 2, 2, 2];

const INTRO_LEAD = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 70, //   Am  (a pickup)
  73, 0, 74, 0, 73, 70, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0, // Am
  0, 0, 0, 0, 0, 0, 0, 0, 76, 0, 77, 0, 76, 0, 74, 0, //  Am
  73, 0, 70, 0, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Am
];

const A_LEAD = [
  69, 0, 70, 73, 74, 0, 73, 70, 69, 0, 77, 76, 74, 73, 70, 69, // (the old loop)
  74, 0, 73, 70, 69, 0, 70, 73, 74, 0, 76, 77, 76, 0, 74, 0, //  answer, climbing to F
  77, 0, 76, 74, 73, 0, 74, 76, 77, 0, 79, 81, 79, 77, 76, 74, // up to A5
  73, 0, 74, 0, 73, 70, 69, 0, 70, 0, 73, 0, 69, 0, 0, 0, //     down to the root
  81, 0, 79, 77, 76, 0, 77, 79, 81, 0, 82, 81, 79, 77, 76, 74, // the peak, A#5
  77, 0, 76, 74, 73, 0, 74, 76, 77, 0, 76, 74, 73, 70, 69, 0, //  falling back
  69, 0, 70, 73, 74, 0, 76, 77, 79, 0, 77, 76, 74, 73, 70, 69, // a rising scale
  74, 0, 73, 0, 70, 0, 69, 0, 0, 0, 0, 0, 69, 0, 0, 0, //        settles
];

const B_LEAD = [
  69, 0, 0, 70, 0, 0, 73, 0, 0, 74, 0, 0, 73, 0, 70, 0, //   Am  (a swaying 3 + 3 + 3 + 3 + 2 + 2)
  76, 0, 0, 77, 0, 0, 76, 0, 0, 74, 0, 0, 73, 0, 70, 0, //   Am
  74, 0, 0, 77, 0, 0, 81, 0, 0, 77, 0, 0, 74, 0, 77, 0, //   Dm
  76, 0, 0, 80, 0, 0, 76, 0, 0, 80, 0, 0, 76, 0, 74, 0, //   E
  81, 0, 0, 79, 0, 0, 77, 0, 0, 76, 0, 0, 74, 0, 73, 0, //   Am
  77, 0, 0, 76, 0, 0, 74, 0, 0, 73, 0, 0, 70, 0, 69, 0, //   F
  76, 0, 0, 80, 0, 0, 76, 0, 0, 74, 0, 0, 71, 0, 0, 0, //    E
  69, 0, 0, 73, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0, //      Am
];

const BRIDGE_LEAD = [
  69, 0, 0, 0, 0, 0, 0, 0, 70, 0, 0, 0, 0, 0, 0, 0, //     Am  (two lone blips)
  73, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0, //     F
  76, 0, 0, 0, 77, 0, 0, 0, 79, 0, 0, 0, 81, 0, 0, 0, //    E   (a blip a beat, climbing)
  82, 0, 0, 0, 81, 0, 0, 0, 77, 0, 0, 0, 76, 0, 74, 73, //  E   (into C)
];

const C_LEAD = [
  74, 77, 81, 77, 74, 77, 81, 77, 82, 81, 77, 74, 77, 74, 70, 74, // Dm  (16ths, circling D F A)
  73, 76, 81, 76, 73, 76, 81, 76, 82, 81, 76, 73, 76, 73, 69, 73, // Am  (the same on C# E A)
  70, 74, 77, 74, 70, 74, 77, 74, 79, 77, 74, 70, 74, 70, 69, 70, // Bb
  71, 76, 80, 76, 71, 76, 80, 76, 81, 80, 76, 71, 76, 74, 73, 71, // E
  77, 0, 81, 0, 82, 0, 81, 0, 77, 0, 74, 0, 77, 0, 74, 0, //         Dm  (every other step)
  76, 0, 81, 0, 82, 0, 81, 0, 76, 0, 73, 0, 76, 0, 73, 0, //         Am
  77, 0, 74, 0, 70, 0, 74, 0, 76, 0, 80, 0, 76, 0, 71, 0, //         Bb | E
  69, 0, 73, 76, 81, 0, 76, 73, 69, 0, 0, 0, 0, 0, 0, 0, //          Am  (back to the root)
];

const A2_LEAD = [
  69, 0, 70, 73, 74, 0, 73, 70, 69, 0, 77, 76, 74, 73, 70, 69, // (the old loop again)
  69, 0, 70, 73, 74, 0, 73, 70, 69, 0, 70, 0, 69, 0, 0, 0, //     the loop's first half, then a rest
  76, 0, 77, 76, 74, 0, 73, 70, 69, 0, 70, 73, 74, 76, 77, 79, // down, then up
  81, 0, 79, 77, 76, 0, 74, 73, 70, 0, 73, 0, 69, 0, 0, 0, //     down to the root
  74, 0, 77, 0, 81, 0, 77, 0, 82, 0, 81, 77, 74, 0, 0, 0, //      Dm arpeggio
  73, 0, 76, 0, 81, 0, 76, 0, 82, 81, 76, 73, 69, 0, 0, 0, //     Am arpeggio
  77, 76, 74, 73, 70, 69, 70, 73, 74, 76, 77, 79, 77, 76, 74, 73, // a quick scale down and up
  74, 0, 73, 0, 70, 0, 69, 0, 0, 0, 0, 0, 69, 0, 0, 0, //          settles
];

export const DESERT_SONG: Song = {
  name: 'Desert Ruins swagger',
  bpm: 116,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.06, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.03, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Am F E F, four times: the old bass walk under a few lone lead blips;
      // two bars of kick, then hats.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: rep(walk(45, 41, 40, 41), 4),
      perc: [...rep(KICKS, 2), ...rep(HATS, 2)],
    },
    {
      // Am F E F | Am F E F | F E | Am | Am F E F | F E | Am | Am E Am.
      // The old loop, then answers in the same scale, up to an A#5 peak.
      name: 'A',
      lead: A_LEAD,
      bass: [
        ...walk(45, 41, 40, 41), // the old loop's bass
        ...walk(45, 41, 40, 41),
        ...walk(41, 41, 40, 40),
        ...walk(45, 45, 45, 45),
        ...walk(45, 41, 40, 41),
        ...walk(41, 41, 40, 40),
        ...walk(45, 45, 41, 40),
        ...walk(45, 40, 45, 45),
      ],
      perc: rep(HATS, 8),
    },
    {
      // Am Am Dm E | Am F E Am. A low swaying line (3 + 3 + 3 + 3 + 2 + 2
      // steps), a bass blip on each of its notes, chord blips off the beat,
      // and kick, snare and hats.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...blips(64, 69), // Am
        ...blips(64, 69), // Am
        ...blips(65, 69), // Dm
        ...blips(64, 68), // E
        ...blips(64, 69), // Am
        ...blips(65, 69), // F
        ...blips(64, 68), // E
        ...blips(64, 69), // Am
      ],
      bass: [
        ...sway(45), ...sway(45), ...sway(41), ...sway(40),
        ...sway(45), ...sway(41), ...sway(40), ...sway(45),
      ],
      perc: rep(GROOVE, 8),
    },
    {
      // Am F E E: two lone lead blips a bar and a bass blip a beat; the line
      // then climbs a blip a beat and the drums come in as a snare roll.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [...quarters(45), ...quarters(41), ...quarters(40), ...eighths(40)],
      perc: [...rep(QUARTER_KICKS, 3), ...SNARE_ROLL],
    },
    {
      // Dm Am Bb E | Dm Am Bb-E Am. The lead runs in 16ths, circling three
      // chord tones, then in 8ths; the bass drives on every other step; no
      // harmony; the groove has an extra kick.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...eighths(41), ...eighths(45), ...eighths(46), ...eighths(40),
        ...eighths(41), ...eighths(45),
        ...halves(46, 40),
        ...eighths(45),
      ],
      perc: [...rep([...GROOVE, ...GROOVE2], 3), ...GROOVE, ...FILL],
    },
    {
      // Am F E F | Am F E F | Am E | E Am | Dm | Am | F E | Am. The old
      // loop, then new answers; the last bars are a rising and falling scale.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        ...walk(45, 41, 40, 41), // the old loop's bass
        ...walk(45, 41, 40, 41),
        ...walk(45, 45, 41, 41),
        ...walk(40, 40, 45, 45),
        ...walk(41, 41, 41, 41),
        ...walk(45, 45, 45, 45),
        ...walk(41, 41, 40, 40),
        ...walk(45, 40, 45, 45),
      ],
      perc: [...rep(HATS, 7), ...FILL],
    },
  ],
};
