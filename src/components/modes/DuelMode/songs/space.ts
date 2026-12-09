/**
 * Space Station's song: a cold A minor arpeggio drift at 138 bpm, about
 * 77 s before it repeats. The A section's first bar is the stage's old
 * 16-step loop, note for note (an Am arpeggio, then a G sharp major one).
 *
 * One step is a 16th (109 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A triangle lead plays in G sharp 4 to E6 (the peaks reach A6, five
 * semitones above the old top note) over a sine bass on roots in E2-G2 and
 * A2, as the old loop had. Every note is a short blip. The stage was
 * drumless, so the percussion is a lone kick, and only in B and C.
 *
 * Intro 4 bars · A 8 · B 8 · Bridge 4 · C 8 · A² 8 · Outro 4
 * = 44 bars = 704 steps × 0.1087 s = 76.5 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

function rep<T>(bar: T[], times: number): T[] {
  return Array.from({ length: times }, () => bar).flat();
}

/** A bass blip on beat 1 and 3 only (steps 0 and 8). */
function half(root: number): number[] {
  return [root, 0, 0, 0, 0, 0, 0, 0, root, 0, 0, 0, 0, 0, 0, 0];
}

/** One bass blip a beat: the first chord for two beats, the second for two. */
function two(first: number, second: number): number[] {
  return [first, 0, 0, 0, first, 0, 0, 0, second, 0, 0, 0, second, 0, 0, 0];
}

/** Eighth-note bass pulse on one root. */
function pulse(root: number): number[] {
  return [root, 0, root, 0, root, 0, root, 0, root, 0, root, 0, root, 0, root, 0];
}

/** Driving bass: root, root, fifth-up, root, twice a bar. */
function drive(root: number, fifth: number): number[] {
  return [root, 0, root, 0, fifth, 0, root, 0, root, 0, root, 0, fifth, 0, root, 0];
}

/** Two chord-tone blips off the beat, repeated: steps 2 and 10, then 6 and 14. */
function blips(low: number, high: number): number[] {
  return [0, 0, low, 0, 0, 0, high, 0, 0, 0, low, 0, 0, 0, high, 0];
}

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** One kick at the top of the bar. */
const KICK: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** Kicks on beats 1 and 3. */
const KICKS: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0];

const INTRO_LEAD = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 72, 0, //   Am  (a pickup)
  76, 0, 0, 0, 0, 0, 0, 0, 81, 0, 0, 0, 76, 0, 0, 0, //  Am
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 72, 0, 77, 0, //   F
  81, 0, 0, 0, 0, 0, 0, 0, 80, 0, 0, 0, 76, 0, 0, 0, //  E   (G sharp, into A)
];

const A_LEAD = [
  69, 72, 76, 81, 76, 81, 84, 88, 68, 71, 75, 80, 75, 80, 83, 87, // Am | G#  (the old loop)
  69, 72, 76, 81, 76, 81, 84, 88, 65, 69, 72, 77, 72, 77, 81, 84, // Am | F
  65, 69, 72, 77, 72, 77, 81, 84, 67, 71, 74, 79, 74, 79, 83, 86, // F | G
  69, 72, 76, 81, 84, 81, 76, 72, 68, 71, 76, 80, 76, 71, 68, 0, //  Am | E   (the arpeggio turns down)
  76, 81, 84, 88, 84, 81, 76, 72, 77, 81, 84, 89, 84, 81, 77, 72, // Am | F   (up, then down)
  74, 79, 83, 86, 83, 79, 74, 71, 72, 76, 79, 84, 79, 76, 72, 0, //  G | Am
  69, 72, 76, 81, 76, 81, 84, 88, 77, 81, 84, 89, 84, 81, 77, 0, //  Am | F
  68, 71, 76, 80, 83, 80, 76, 71, 68, 0, 0, 0, 0, 0, 0, 0, //       E   (comes to rest)
];

const B_LEAD = [
  84, 0, 0, 81, 0, 0, 77, 0, 81, 0, 0, 84, 0, 0, 89, 0, //    F   (a slow three-note sway)
  86, 0, 0, 83, 0, 0, 79, 0, 83, 0, 0, 86, 0, 0, 91, 0, //    G
  88, 0, 0, 84, 0, 0, 81, 0, 84, 0, 0, 88, 0, 0, 93, 0, //    Am  (the peak, A6)
  88, 0, 0, 83, 0, 0, 80, 0, 83, 0, 0, 80, 0, 0, 76, 0, //    E
  89, 0, 0, 84, 0, 0, 81, 0, 77, 0, 0, 81, 0, 0, 84, 0, //    F
  91, 0, 0, 86, 0, 0, 83, 0, 79, 0, 0, 83, 0, 0, 86, 0, //    G
  81, 0, 84, 0, 88, 0, 84, 0, 81, 0, 84, 0, 88, 0, 93, 0, //   Am  (even steps)
  92, 0, 88, 0, 83, 0, 80, 0, 76, 0, 0, 0, 0, 0, 0, 0, //     E
];

const BRIDGE_LEAD = [
  81, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, //   Am  (two lone blips)
  77, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, //   F
  79, 0, 0, 0, 83, 0, 0, 0, 86, 0, 0, 0, 83, 0, 0, 0, //  G   (a blip a beat)
  88, 0, 0, 0, 0, 0, 0, 0, 80, 0, 0, 0, 76, 0, 0, 0, //   E
];

const C_LEAD = [
  77, 0, 89, 0, 77, 0, 89, 0, 81, 0, 89, 0, 84, 0, 89, 0, //    F   (an octave bouncing on F6)
  79, 0, 91, 0, 79, 0, 91, 0, 83, 0, 91, 0, 86, 0, 91, 0, //    G
  81, 0, 93, 0, 81, 0, 93, 0, 84, 0, 93, 0, 88, 0, 93, 0, //    Am
  80, 0, 92, 0, 80, 0, 92, 0, 83, 0, 92, 0, 88, 0, 92, 0, //    E
  84, 81, 77, 81, 84, 81, 77, 81, 84, 81, 77, 81, 89, 0, 0, 0, // F   (a quick circling figure)
  86, 83, 79, 83, 86, 83, 79, 83, 86, 83, 79, 83, 91, 0, 0, 0, // G
  88, 84, 81, 84, 88, 84, 81, 84, 88, 84, 81, 84, 93, 0, 0, 0, // Am
  88, 83, 80, 83, 88, 83, 80, 83, 76, 0, 80, 0, 83, 0, 88, 0, //  E
];

const A2_LEAD = [
  69, 72, 76, 81, 76, 81, 84, 88, 68, 71, 75, 80, 75, 80, 83, 87, // Am | G#  (the old loop again)
  88, 84, 81, 76, 81, 76, 72, 69, 89, 84, 81, 77, 81, 77, 72, 69, // Am | F   (the arpeggio falling)
  91, 86, 83, 79, 83, 79, 74, 71, 93, 88, 84, 81, 84, 81, 76, 72, // G | Am
  92, 88, 83, 80, 83, 80, 76, 71, 68, 71, 76, 80, 76, 71, 68, 0, //  E | E
  69, 72, 76, 81, 81, 76, 72, 69, 77, 81, 84, 81, 77, 72, 69, 0, //  Am | F
  79, 83, 86, 83, 79, 74, 71, 67, 69, 72, 76, 0, 81, 0, 0, 0, //     G | Am
  84, 0, 81, 0, 77, 0, 81, 0, 80, 0, 76, 0, 71, 0, 76, 0, //         F | E
  69, 72, 76, 81, 76, 72, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0, //          Am  (settles)
];

const OUTRO_LEAD = [
  88, 0, 0, 0, 81, 0, 0, 0, 76, 0, 0, 0, 72, 0, 0, 0, //  Am  (a slow fall)
  77, 0, 0, 0, 72, 0, 0, 0, 69, 0, 0, 0, 65, 0, 0, 0, //  F
  80, 0, 0, 0, 76, 0, 0, 0, 71, 0, 0, 0, 68, 0, 0, 0, //  E
  69, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //     Am  (one last blip)
];

export const SPACE_SONG: Song = {
  name: 'Space Station drift',
  bpm: 138,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'triangle', gain: 0.055, length: 0.9, attack: 0.01 },
    harmony: { wave: 'triangle', gain: 0.0275, length: 0.9, attack: 0.01 },
    bass: { wave: 'sine', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Am, Am, F, E: a bass blip on beats 1 and 3 and a few lone lead blips.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [...half(45), ...half(45), ...half(41), ...half(40)],
    },
    {
      // Am G# | Am F | F G | Am E | Am F | G Am | Am F | E. The old loop,
      // then arpeggios up and down the same chords; the bass moves with them.
      name: 'A',
      lead: A_LEAD,
      bass: [
        45, 0, 0, 0, 45, 0, 0, 0, 40, 0, 0, 0, 43, 0, 0, 0, // the old loop's bass
        ...two(45, 41),
        ...two(41, 43),
        ...two(45, 40),
        ...two(45, 41),
        ...two(43, 45),
        ...two(45, 41),
        ...two(40, 40),
      ],
    },
    {
      // F G Am E | F G Am E. A new slow three-blip sway that steps up to the
      // A6 peak at the end of the third bar; off-beat chord blips underneath,
      // an eighth-note bass pulse and a kick at the top of every bar.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...blips(69, 72), // F
        ...blips(71, 74), // G
        ...blips(72, 76), // Am
        ...blips(68, 71), // E
        ...blips(69, 72), // F
        ...blips(71, 74), // G
        ...blips(72, 76), // Am
        ...blips(68, 71), // E
      ],
      bass: [
        ...pulse(41), ...pulse(43), ...pulse(45), ...pulse(40),
        ...pulse(41), ...pulse(43), ...pulse(45), ...pulse(40),
      ],
      perc: rep(KICK, 8),
    },
    {
      // Am F G E: two lone lead blips a bar and a bass blip on every other
      // beat, then the line climbs a blip a beat; no harmony, no drums.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [...half(45), ...half(41), ...two(43, 43), ...two(40, 40)],
    },
    {
      // F G Am E | F G Am E. The lead bounces between a low note and an octave
      // up, then circles three notes; a driving bass and a kick on beats 1 and
      // 3; no harmony.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...drive(41, 48), ...drive(43, 50), ...drive(45, 52), ...drive(40, 47),
        ...drive(41, 48), ...drive(43, 50), ...drive(45, 52), ...drive(40, 47),
      ],
      perc: rep(KICKS, 8),
    },
    {
      // Am G# | Am F | G Am | E E | Am F | G Am | F E | Am. The old loop,
      // then the same arpeggios falling instead of rising and new turns;
      // chord blips join for the last four bars.
      name: 'A²',
      lead: A2_LEAD,
      harmony: [
        ...rep(NONE, 4),
        ...blips(64, 69), // Am | F
        ...blips(67, 71), // G | Am
        ...[0, 0, 65, 0, 0, 0, 69, 0, 0, 0, 64, 0, 0, 0, 68, 0], // F | E
        ...blips(64, 69), // Am
      ],
      bass: [
        45, 0, 0, 0, 45, 0, 0, 0, 40, 0, 0, 0, 43, 0, 0, 0, // the old loop's bass
        ...two(45, 41),
        ...two(43, 45),
        ...two(40, 40),
        ...two(45, 41),
        ...two(43, 45),
        ...two(41, 40),
        ...two(45, 45),
      ],
    },
    {
      // Am F E Am: the lead sinks a blip a beat and the bass thins out.
      name: 'Outro',
      lead: OUTRO_LEAD,
      bass: [...half(45), ...half(41), ...half(40), 45, ...rep([0], 15)],
    },
  ],
};
