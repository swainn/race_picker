/**
 * Waterfall's song: a drumless G major ripple (with an F♮ and a D major chord) at 112 bpm, about 77 s
 * before it repeats. The A section's first bar is the stage's old 16-step
 * loop, note for note (G5 A5 C6 A5 D6 C6 A5 G5 over G2, then E5 G5 A5 G5
 * D5 E5 G5 over F2, with a bass of G2 D3 G2 | F2 C3 F2).
 *
 * One step is a 16th (134 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A triangle lead plays in D5-G6 (the old loop sat in D5-D6) over a
 * sine bass in E2-E3 (the old loop's was F2-D3). There is no percussion at
 * all, as in the old loop. Every note is a short blip.
 *
 * A 8 · B 8 · Bridge 4 · C 8 · A² 6 · Outro 2
 * = 36 bars = 576 steps × 0.13393 s = 77.1 s.
 */
import type { Song } from '../../../../utils/music';

/** Lay `notes` onto the `x` steps of a 16-step bar pattern (a `.` is a rest). */
function fill(pattern: string, notes: number[]): number[] {
  let next = 0;
  const bar = Array.from(pattern, (c) => (c === 'x' ? notes[next++] : 0));
  if (next !== notes.length || bar.length !== 16) throw new Error(`bad bar ${pattern}`);
  return bar;
}

/** One bar of the old bass's shape, one chord per half: root . . high . . root . */
function tre(r1: number, f1: number, r2: number, f2: number): number[] {
  return [r1, 0, 0, f1, 0, 0, r1, 0, r2, 0, 0, f2, 0, 0, r2, 0];
}

/** One chord per half: a root, then a high tone on the half's 6th step. */
function slow(r1: number, f1: number, r2: number, f2: number): number[] {
  return [r1, 0, 0, 0, 0, f1, 0, 0, r2, 0, 0, 0, 0, f2, 0, 0];
}

/** A bar with a root on 0, a high tone on 7 and the root again on 12. */
function lilt(root: number, high: number): number[] {
  return fill('x...x....x.....x', [root, high, root, high]);
}

/** A bar of 3-step pulses: root, high tone, root, high tone, root. */
function three(root: number, high: number): number[] {
  return fill('x..x..x..x..x...', [root, high, root, high, root]);
}

const NONE = Array.from({ length: 16 }, () => 0);

const A_LEAD = [
  79, 81, 84, 81, 86, 84, 81, 79, 76, 79, 81, 79, 74, 76, 79, 0, //              G F    (the old loop)
  88, 84, 81, 84, 88, 84, 81, 76, 86, 83, 79, 83, 86, 83, 79, 0, //              Am G   (ripples that start high)
  84, 81, 77, 81, 84, 81, 77, 0, 88, 84, 79, 84, 88, 84, 79, 0, //               F C
  83, 79, 76, 79, 83, 79, 76, 0, 86, 81, 78, 81, 86, 81, 78, 81, //              Em D
  ...fill('x.x.xx.x.x.x.xx.', [86, 84, 81, 79, 81, 84, 81, 79, 76]), //            G F   (the old loop turned over)
  ...fill('x.x..xx.x.x..xx.', [81, 84, 88, 84, 83, 86, 83, 79]), //                Am G
  ...fill('xx.xxx.xx.xxxx.x', [88, 84, 79, 84, 79, 76, 86, 81, 78, 81, 78, 74]), // C D  (a pair, then runs)
  ...fill('xxxxx...x.......', [79, 84, 86, 84, 81, 79]), //                         G
];

const B_LEAD = [
  ...fill('xx...x...x.x....', [83, 86, 83, 79, 76]), //          Em
  ...fill('xx...x...x.x....', [84, 88, 86, 84, 79]), //          C
  ...fill('xx.x..x.x.xx....', [86, 79, 83, 79, 86, 83, 79]), //      G
  ...fill('x..x..x...x..x..', [86, 81, 78, 81, 86]), //          D
  ...fill('xx.x.xx..x.xx...', [83, 88, 86, 83, 79, 83, 76, 79]), // Em
  ...fill('xx.x.x.xx.x.x...', [88, 84, 79, 84, 88, 91, 88, 84]), // C
  ...fill('xx.x.....x.xx...', [81, 84, 88, 86, 81, 78]), //      Am D
  ...fill('x..x...x..x.x...', [79, 86, 83, 79, 83]), //          G
];

const BRIDGE_LEAD = [
  ...fill('.x...x....x...x.', [88, 84, 81, 76]), //  Am (blips on 1, 5, 10 and 14)
  ...fill('.x...x....x...x.', [89, 84, 81, 77]), //  F
  ...fill('.x...x....x...x.', [88, 84, 79, 76]), //  C
  ...fill('.x...x....x...x.', [81, 86, 81, 78]), //  D
];

const C_LEAD = [
  ...fill('xx.xx.x.xx.xx.x.', [84, 88, 84, 79, 84, 88, 91, 88, 84, 88]), //   C
  ...fill('xx.xx.x.xx.xx.x.', [86, 81, 86, 90, 86, 90, 86, 81, 86, 90]), //   D
  ...fill('xx.xx.x.xx.xx.x.', [83, 88, 83, 79, 83, 88, 91, 88, 83, 88]), //   Em
  ...fill('xx.xx.x.xx.xx.x.', [86, 83, 79, 83, 86, 91, 86, 83, 86, 91]), //   G
  ...fill('xx..x..x.x.x....', [84, 88, 84, 79, 88, 84]), //                   C
  ...fill('x.x.x..x.x..x...', [90, 86, 81, 86, 81, 78]), //                   D
  ...fill('xx..x.....x.x.x.', [91, 86, 83, 79, 83, 86]), //                   G
  ...fill('xx.x.x...x......', [90, 86, 81, 78, 74]), //                       D
];

const A2_LEAD = [
  79, 81, 84, 81, 86, 84, 81, 79, 76, 79, 81, 79, 74, 76, 79, 0, //              G F    (the old loop again)
  ...fill('x.xx.x.xx..xx.x.', [86, 83, 79, 81, 84, 81, 84, 86, 84]), //        G F
  ...fill('xx.x.x.xx.x..x..', [84, 88, 84, 81, 76, 83, 86, 83]), //                 Am G
  ...fill('x..x..x...x.....', [79, 83, 86, 83]), //                                  G
  ...fill('x.x...x..x....x.', [88, 83, 79, 76, 83]), //                          C G
  ...fill('x..x....x.......', [84, 83, 79]), //                                      G
];

export const WATERFALL_SONG: Song = {
  name: 'Waterfall ripple',
  bpm: 112,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'triangle', gain: 0.055, length: 0.9, attack: 0.01 },
    harmony: { wave: 'triangle', gain: 0.025, length: 0.9, attack: 0.01 },
    bass: { wave: 'sine', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  sections: [
    {
      // G(sus) F(add9) | Am G | F C | Em D | G F | Am G | C D | G. The old
      // loop, then ripples of four, then groups of three; the bass is the
      // old root-and-fifth, then a root with a high tone.
      name: 'A',
      lead: A_LEAD,
      bass: [
        43, 0, 0, 50, 0, 0, 43, 0, 41, 0, 0, 48, 0, 0, 41, 0,
        ...tre(45, 52, 43, 50), ...tre(41, 48, 48, 43), ...tre(40, 47, 50, 45),
        ...slow(43, 50, 41, 48), ...slow(45, 52, 43, 50), ...tre(48, 43, 50, 45),
        ...fill('x.....x.x.......', [43, 50, 43]),
      ],
    },
    {
      // Em | C | G | D | Em | C | Am D | G. A tune over the chords, one
      // chord a bar; two or three harmony blips a bar, mostly chord tones below the tune.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...fill('..x........x....', [76, 79]),
        ...fill('..x........x....', [79, 76]),
        ...fill('.x.....x........', [79, 74]),
        ...fill('.x.....x........', [78, 74]),
        ...fill('...x........x...', [76, 79]),
        ...fill('...x........x...', [76, 72]),
        ...fill('.x.....x......x.', [81, 78, 74]),
        ...fill('....x.......x...', [74, 79]),
      ],
      bass: [
        ...lilt(40, 47), ...lilt(48, 43), ...lilt(43, 50), ...lilt(50, 45),
        ...lilt(40, 47), ...lilt(48, 43), ...fill('x..x....x..x...x', [45, 52, 50, 45, 50]), ...lilt(43, 50),
      ],
    },
    {
      // Am | F | C | D. A breakdown: blips on steps 1, 5, 10 and 14, no harmony,
      // and the bass holds back until the third bar.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        ...NONE, ...NONE,
        ...fill('..x....x........', [48, 48]),
        ...fill('x.......x...x.x.', [50, 50, 45, 50]),
      ],
    },
    {
      // C | D | Em | G | C | D | G | D. The rapids: quick runs that reach
      // G6, then a slower tune; the bass pulses every third step.
      name: 'C',
      lead: C_LEAD,
      harmony: [
        ...fill('.xx.....x..x....', [76, 79, 72, 76]),
        ...fill('.xx.....x..x....', [78, 81, 74, 78]),
        ...fill('.xx.....x..x....', [79, 83, 76, 79]),
        ...fill('.xx.....x..x....', [74, 79, 83, 79]),
        ...NONE, ...NONE, ...NONE, ...NONE,
      ],
      bass: [
        ...three(48, 43), ...three(50, 45), ...three(40, 47), ...three(43, 50),
        ...three(48, 43), ...three(50, 45), ...three(43, 50),
        ...fill('x.x...x...x.x...', [50, 50, 45, 50, 50]),
      ],
    },
    {
      // G F | G F | Am G | G | C G | G. The old loop again, then answers
      // that fall where A rose.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        43, 0, 0, 50, 0, 0, 43, 0, 41, 0, 0, 48, 0, 0, 41, 0,
        ...slow(43, 50, 41, 48), ...tre(45, 52, 43, 50),
        ...fill('x.....x...x.....', [43, 50, 43]),
        ...slow(48, 43, 43, 50),
        ...fill('x....x..........', [43, 50]),
      ],
    },
    {
      // G. Four drips and a root, then silence into the A.
      name: 'Outro',
      lead: [
        ...fill('x..x....x.x.....', [86, 83, 79, 74]),
        ...fill('......x.........', [74]),
      ],
      bass: [...fill('x......x........', [43, 50]), ...fill('....x...........', [43])],
    },
  ],
};
