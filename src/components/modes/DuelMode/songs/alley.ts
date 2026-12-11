/**
 * Alley's song: a swaggering A minor street groove at 110 bpm, about 83 s
 * before it repeats. The A section's first bar is the stage's old 16-step
 * loop, note for note (A4 . . C5 . B4 . A4 on the Am half, then G4 A4 B4 C5
 * on the G half, over a bass of A1 A2 A1 A2 | G1 G2 G#1 G#2).
 *
 * One step is a 16th (136 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A sawtooth lead plays in D4-F5 (the old loop sat in G4-C5) over a
 * triangle bass in E1-D3 (the old loop's was G1-A2). Hats keep an even 8th
 * pulse except in the Bridge, which opens out; the B and C sections add a
 * kick and snare. Every note is a short blip.
 *
 * Intro 2 · A 8 · B 8 · Bridge 4 · C 8 · A² 6 · Outro 2
 * = 38 bars = 608 steps × 0.13636 s = 82.9 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

/** Lay `notes` onto the `x` steps of a 16-step bar pattern (a `.` is a rest). */
function fill(pattern: string, notes: number[]): number[] {
  let next = 0;
  const bar = Array.from(pattern, (c) => (c === 'x' ? notes[next++] : 0));
  if (next !== notes.length || bar.length !== 16) throw new Error(`bad bar ${pattern}`);
  return bar;
}

/** Hit `kind` on the `x` steps of a 16-step pattern. */
function hits(pattern: string, kind: PercHit): PercHit[] {
  return Array.from(pattern, (c) => (c === 'x' ? kind : 0));
}

const HATS = hits('x.x.x.x.x.x.x.x.', 1);

const INTRO_LEAD = [
  ...fill('..x...x...x.....', [64, 69, 72]), //                                 Am  (three blips, leaving room)
  ...fill('.x..x...x.x...x.', [71, 68, 64, 71, 68]), //                         E   (leaning into the old loop's A)
];

const A_LEAD = [
  69, 0, 0, 72, 0, 71, 0, 69, 0, 0, 67, 0, 69, 0, 71, 72, //                  Am G E  (the old loop)
  ...fill('x..xx.x.x..x.x..', [72, 74, 72, 69, 65, 69, 68]), //                 Am F E
  ...fill('x.x.x...x..x..x.', [74, 77, 74, 72, 69, 64]), //                     Dm Am
  ...fill('xx.x....x.x.x..x', [77, 74, 72, 74, 71, 67, 71]), //                 F G
  ...fill('..x.x.x...x.x.x.', [69, 72, 76, 72, 67, 71]), //                    Am C G
  ...fill('x...x.xx..x.x...', [74, 69, 65, 69, 68, 71]), //                    Dm E
  ...fill('x.xx..x.x.x...xx', [72, 77, 72, 69, 74, 71, 67, 71]), //            F G
  ...fill('x..x..x.x...x...', [69, 72, 76, 68, 71]), //                        Am E
];

const B_LEAD = [
  ...fill('x..xx.x.x.x..x.x', [76, 72, 76, 74, 72, 67, 72, 74]), //            C
  ...fill('x..x.x.xx..x....', [74, 71, 67, 71, 74, 71]), //                    G
  ...fill('xx.x....x.x.xx..', [76, 72, 69, 72, 76, 72, 69]), //                Am
  ...fill('x.x.x.xx........', [77, 72, 69, 72, 77]), //                        F
  ...fill('x...xx.xx.x..x..', [72, 76, 74, 72, 67, 72, 76]), //                C
  ...fill('xx..x..xx...x.x.', [71, 74, 71, 67, 74, 71, 67]), //                G
  ...fill('x.x..x.x.x.x....', [77, 72, 77, 76, 72, 69]), //                    F
  ...fill('x.x.x.x.x.x.....', [76, 71, 68, 71, 76, 71]), //                    E
];

const BRIDGE_LEAD = [
  ...fill('.x..x..x.x......', [62, 65, 69, 65]), //                 Dm  (blips off the beat)
  ...fill('.x..x..x.x.x....', [62, 65, 69, 72, 69]), //             Dm
  ...fill('.x..x..x.x......', [65, 69, 72, 69]), //                 F
  ...fill('.x..x..x.x.x.x.x', [64, 68, 71, 68, 64, 68, 71]), //     E   (a climb into the C section)
];

const C_LEAD = [
  ...fill('xxx.xxx.xxx.x.x.', [69, 72, 76, 74, 72, 69, 72, 69, 67, 64, 67]), //     Am  (quick runs)
  ...fill('xxx.xxx.x.xx.x..', [69, 72, 76, 77, 76, 72, 69, 72, 69, 72]), //     Am
  ...fill('xxx.x.xxx.xxx...', [67, 71, 74, 76, 74, 71, 67, 71, 74, 71]), //     G
  ...fill('x.xxx.xxx...x.xx', [74, 71, 67, 71, 74, 71, 67, 62, 67, 71]), //     G
  ...fill('xx.xxx..x.x.xx..', [65, 69, 72, 77, 76, 72, 69, 72, 77]), //         F
  ...fill('x.xx.xxx.x..xxx.', [65, 69, 72, 69, 72, 77, 72, 69, 72, 69]), //     F
  ...fill('xxx.x.x.xx.xx.x.', [64, 68, 71, 76, 71, 68, 71, 76, 71, 68]), //     E
  ...fill('x.x.x.x.xxx.xx..', [64, 68, 71, 76, 74, 72, 76, 69, 72]), //         E Am
];

const A2_LEAD = [
  69, 0, 0, 72, 0, 71, 0, 69, 0, 0, 67, 0, 69, 0, 71, 72, //                  Am G E  (the old loop again)
  ...fill('x.x..x..x.x.x...', [76, 72, 69, 72, 69, 72]), //                    Am F
  ...fill('x..x.x.x..x.xx..', [74, 77, 74, 72, 69, 65, 69]), //                Dm, then F A C over the bass's C
  ...fill('x.xx..x...x.x.x.', [71, 74, 76, 74, 67, 71, 74]), //                G (the bass drops to E)
  ...fill('x...x.x.x.x...x.', [72, 69, 72, 76, 72, 64]), //                    Am G
  ...fill('x.x...x.x.......', [64, 68, 71, 69]), //                            E Am (comes to rest)
];

const OUTRO_LEAD = [
  ...fill('x.....x.....x...', [72, 69, 67]), //   F  G (a falling line)
  ...fill('...x.....x......', [68, 69]), //       E  A
];


/** A bar of the C section's chase bass: a low root pushed twice, then an octave leap, then back down. */
function chase(lo: number, hi: number): number[] {
  return fill('xx.x..x.xx.x..x.', [lo, lo, hi, lo, hi, lo, hi, lo]);
}

export const ALLEY_SONG: Song = {
  name: 'Alley swagger',
  bpm: 110,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'sawtooth', gain: 0.045, length: 0.9, attack: 0.01 },
    harmony: { wave: 'sawtooth', gain: 0.02, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Am | E. Three lead blips, then a short falling answer; the bass
      // pushes a root and a fifth; two hats sound in the first bar and a kick
      // and snare arrive in the second.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        ...fill('x.....x...x...x.', [33, 33, 40, 45]),
        ...fill('x...x.....x..x..', [32, 40, 44, 40]),
      ],
      perc: [
        ...hits('..x.......x.....', 1),
        ...([3, 0, 0, 1, 0, 0, 0, 1, 0, 0, 3, 0, 0, 1, 0, 2] as PercHit[]),
      ],
    },
    {
      // Am G E | Am F E | Dm Am | F G | Am C G | Dm E | F G | Am E. The old
      // loop, then answers; the bass lays roots and octaves on 8ths with
      // changing gaps, and the hats keep the even 8th pulse.
      name: 'A',
      lead: A_LEAD,
      bass: [
        33, 0, 45, 0, 33, 0, 45, 0, 31, 0, 43, 0, 32, 0, 44, 0,
        ...fill('x.x.x.x.x.x.x.x.', [33, 45, 33, 45, 29, 41, 28, 40]),
        ...fill('x..xx..xx..xx..x', [38, 50, 38, 50, 33, 45, 33, 45]),
        ...fill('x.x.x...x.x.x.x.', [29, 41, 29, 31, 43, 31, 43]),
        ...fill('x..xx.x.x.x.x...', [33, 45, 33, 45, 36, 48, 31]),
        ...fill('x.x.x.x.x.x...x.', [38, 50, 38, 45, 40, 28, 40]),
        ...fill('x.x..x.xx.x...x.', [29, 41, 29, 41, 31, 43, 31]),
        ...fill('x...x.x.x...x...', [33, 45, 33, 40, 32]),
      ],
      perc: [
        ...Array.from({ length: 7 }, () => HATS).flat(),
        ...([1, 0, 1, 1, 1, 0, 1, 0, 2, 0, 1, 0, 3, 0, 3, 0] as PercHit[]),
      ],
    },
    {
      // C G Am F C G F E: a tune over chords, one a bar, a bass that steps a
      // beat at a time and then pushes, harmony blips between the beats, kick and snare.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...fill('x.....x....x....', [64, 67, 64]),
        ...fill('.x...x.........x', [62, 59, 62]),
        ...fill('x.....x....x....', [64, 60, 64]),
        ...fill('.x...x.........x', [60, 65, 57]),
        ...fill('x.....x....x....', [67, 64, 67]),
        ...fill('.x...x.........x', [59, 62, 59]),
        ...fill('x.....x....x....', [65, 69, 65]),
        ...fill('.x...x.........x', [68, 64, 59]),
      ],
      bass: [
        ...fill('x...x...x..x.x..', [36, 40, 43, 45, 43]),
        ...fill('x...x...x..x.x..', [43, 47, 50, 47, 45]),
        ...fill('x...x...x..x.x..', [45, 40, 36, 40, 41]),
        ...fill('x...x...x..x.x..', [41, 45, 48, 45, 43]),
        ...fill('x...x...x..x.x..', [36, 43, 40, 43, 38]),
        ...fill('x...x...x..x.x..', [43, 47, 50, 47, 41]),
        ...fill('x...x...x..x.x..', [41, 45, 48, 45, 44]),
        ...fill('x...x...x..x.x..', [40, 44, 47, 44, 45]),
      ],
      perc: Array.from({ length: 8 }, () => [
        3, 1, 0, 0, 2, 0, 1, 3, 0, 1, 0, 3, 2, 0, 1, 0,
      ] as PercHit[]).flat(),
    },
    {
      // Dm | Dm | F | E. A breakdown: no harmony, and hats only in the last bar. The lead is
      // a few blips off the beat; the bass only sounds a few times a bar, then
      // pushes into the last bar; a kick thumps, and the last bar scatters a kick, snare and hats.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        ...fill('.x.......x......', [38, 38]),
        ...fill('x..x............', [38, 45]),
        ...fill('x...x.....x.....', [41, 41, 45]),
        ...fill('.x..x..x..x..x.x', [40, 40, 40, 40, 40, 44]),
      ],
      perc: [
        ...hits('x.........x.....', 3),
        ...hits('x.....x.x.......', 3),
        ...hits('x.......x.x.....', 3),
        ...([3, 0, 0, 1, 0, 0, 1, 0, 0, 2, 0, 0, 1, 0, 1, 1] as PercHit[]),
      ],
    },
    {
      // Am Am G G F F E E Am: the chase. Quick runs of 16ths and 8ths, a
      // bass that pushes a root twice and leaps an octave, busy hats with a kick and snare.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...chase(33, 45), ...chase(33, 45), ...chase(31, 43), ...chase(31, 43),
        ...chase(29, 41), ...chase(29, 41), ...chase(28, 40),
        ...fill('x.xx.x..x.x.x.x.', [28, 40, 40, 28, 33, 45, 33, 45]),
      ],
      perc: Array.from({ length: 8 }, () => [
        3, 1, 0, 1, 1, 3, 2, 1, 0, 1, 3, 1, 1, 2, 1, 3,
      ] as PercHit[]).flat(),
    },
    {
      // Am G E | Am F | Dm C | G E | Am G | E Am. The old loop again, then
      // answers that settle where A climbed; the bass thins to a few blips a bar.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        33, 0, 45, 0, 33, 0, 45, 0, 31, 0, 43, 0, 32, 0, 44, 0,
        ...fill('x.x..x..x.x.x...', [33, 45, 33, 29, 41, 29]),
        ...fill('x..x..x.x.x...x.', [38, 38, 50, 36, 48, 36]),
        ...fill('x.x.x.x.x..x..x.', [43, 31, 43, 31, 40, 40, 28]),
        ...fill('x...x...x.x.x...', [33, 33, 45, 43, 31]),
        ...fill('x.....x.x.......', [40, 40, 33]),
      ],
      perc: [
        ...Array.from({ length: 5 }, () => HATS).flat(),
        ...hits('x...x...x.......', 1),
      ],
    },
    {
      // F G | E Am. A falling line, one bass blip a half-bar, hats only in the first bar.
      name: 'Outro',
      lead: OUTRO_LEAD,
      bass: [
        ...fill('x...x.......x...', [41, 41, 43]),
        ...fill('x....x......x...', [32, 33, 33]),
      ],
      perc: [...hits('x.x.....x.x.....', 1), ...hits('....x.......x...', 3)],
    },
  ],
};
