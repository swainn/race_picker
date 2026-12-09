/**
 * Beach's song: a sunny F major shuffle at 104 bpm, about 83 s before it
 * repeats. The A section's first bar is the stage's old 16-step loop, note
 * for note (F5 A5 C6 A5 C6 A5 F5 on the F half, G5 Bb5 G5 F5 on the E♭
 * half, over a bass of F2 C3 B♭2 C3 | E♭2 B♭2 F2 C3).
 *
 * One step is a 16th (144 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A triangle lead plays in D5-F6 (the old loop sat in F5-C6) over a
 * triangle bass in E♭2-F3 (the old loop's was E♭2-C3). Hats keep an even
 * 8th pulse underneath; the Bridge strips them out. Every note is a short
 * blip.
 *
 * Intro 2 bars · A 8 · B 8 · Bridge 4 · C 8 · A² 6
 * = 36 bars = 576 steps × 0.14423 s = 83.1 s.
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

/** Add two percussion lines: `over` wins where it is not a rest. */
function mix(base: PercHit[], over: PercHit[]): PercHit[] {
  return base.map((b, i) => (over[i] ? over[i] : b));
}

const NONE = Array.from({ length: 16 }, () => 0);
const NO_PERC: PercHit[] = NONE.map(() => 0);
const HATS = hits('x.x.x.x.x.x.x.x.', 1);

/** A bar with a root on steps 0 and 1, a high tone on 6, a root on 8 and a high tone on 12. */
function bounce(root: number, high: number): number[] {
  return fill('xx....x.x...x...', [root, root, high, root, high]);
}

/** A swaying bar: root on 0 and 3, the high tone on 5, the same again from 8. */
function pump(root: number, high: number): number[] {
  return fill('x..x.x..x..x.x..', [root, root, high, root, root, high]);
}

/** A bar of two halves, one chord each: a root twice, then a high tone on the half's 7th step. */
function hop(r1: number, h1: number, r2: number, h2: number): number[] {
  return [r1, r1, 0, 0, 0, 0, h1, 0, r2, r2, 0, 0, 0, 0, h2, 0];
}

const INTRO_LEAD = [
  ...fill('x.........x.....', [84, 81]), //                  F    (two lone blips)
  ...fill('x.....x.....x...', [82, 79, 77]), //              E♭ C (a falling line to the F)
];

const A_LEAD = [
  77, 0, 81, 0, 84, 81, 0, 77, 0, 79, 0, 82, 0, 79, 77, 0, //                  F E♭   (the old loop)
  ...fill('xx.x....x.xx....', [77, 74, 81, 82, 77, 86]), //                      Dm B♭  (a pair, then a skip)
  ...fill('x.x.x...x.xx.x..', [84, 81, 77, 79, 84, 79, 76]), //                  F C
  ...fill('x..x.x..x.x.x.x.', [82, 86, 82, 84, 79, 76, 79]), //                  B♭ C
  ...fill('xx.x.x.xx.x.x.x.', [84, 86, 84, 81, 84, 82, 79, 82, 87]), //         F E♭
  ...fill('x..xx...x.x..x..', [86, 81, 74, 82, 77, 74]), //                      Dm B♭
  ...fill('x.xx....xx.x..x.', [79, 82, 86, 84, 88, 84, 79]), //                  Gm C
  ...fill('x.x...x.xx......', [84, 81, 79, 81, 77]), //                          F
];

const B_LEAD = [
  ...fill('x...x.xx..x.....', [84, 81, 84, 86, 84]), //          F
  ...fill('x...x.xx..x.x...', [86, 82, 86, 89, 86, 82]), //      B♭
  ...fill('x...x.xx..x.....', [86, 82, 79, 82, 86]), //          Gm
  ...fill('x...xx..x...x.x.', [88, 84, 79, 76, 79, 84]), //      C
  ...fill('xx.x..x...xx.x..', [81, 84, 89, 84, 81, 77, 81]), //  F
  ...fill('x.x...x.x.x.....', [81, 86, 81, 77, 74]), //          Dm
  ...fill('xx.x..x.x...x.x.', [82, 86, 82, 77, 82, 86, 82]), //  B♭
  ...fill('x...x...xx.x....', [84, 88, 84, 79, 76]), //          C
];

const BRIDGE_LEAD = [
  ...fill('x.x..x..x.x..x..', [74, 77, 81, 86, 81, 77]), //  Dm (a blip every other step, then a gap)
  ...fill('x.x..x..x.x..x..', [74, 79, 82, 86, 82, 79]), //  Gm
  ...fill('x.x..x..x.x..x..', [77, 82, 86, 89, 86, 82]), //  B♭
  ...fill('x.x..x..x.x..x..', [79, 84, 88, 84, 79, 76]), //  C
];

const C_LEAD = [
  ...fill('x..x..x.....x...', [86, 82, 77, 82]), //          B♭
  ...fill('x....x..x..x....', [84, 81, 84, 89]), //          F
  ...fill('x..x..x.x.......', [86, 82, 79, 74]), //          Gm
  ...fill('x...xx...x..x...', [87, 82, 79, 82, 79]), //      E♭
  ...fill('xx..x..x..x.....', [86, 89, 86, 82, 77]), //      B♭
  ...fill('x.x.x..x....x...', [89, 84, 81, 84, 81]), //      F
  ...fill('x...x.x.x.x...x.', [87, 82, 79, 87, 82, 79]), //  E♭
  ...fill('x.x.xx..x.......', [88, 84, 79, 76, 79]), //      C
];

const A2_LEAD = [
  77, 0, 81, 0, 84, 81, 0, 77, 0, 79, 0, 82, 0, 79, 77, 0, //                  F E♭   (the old loop again)
  ...fill('xx..x...x..xx...', [84, 81, 77, 82, 79, 82]), //                      F E♭
  ...fill('xx..x.x.x..x..x.', [81, 86, 81, 77, 84, 79, 76]), //                  Dm C
  ...fill('x.x...x...x.x...', [86, 82, 77, 82, 79]), //                          B♭ Gm
  ...fill('x.x.x.x.x.x.x.x.', [88, 84, 79, 84, 76, 79, 84, 88]), //             C
  ...fill('x...x...x.......', [84, 81, 77]), //                                  F    (comes to rest)
];

export const BEACH_SONG: Song = {
  name: 'Beach shuffle',
  bpm: 104,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'triangle', gain: 0.06, length: 0.9, attack: 0.01 },
    harmony: { wave: 'triangle', gain: 0.03, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // F | E♭ C. Two lone blips, then a falling line; the bass is a root and
      // a fifth a bar. Hats join for the second bar only.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        ...fill('x......x..x.....', [41, 48, 41]),
        ...fill('x...x.......x...', [39, 46, 48]),
      ],
      perc: [...NO_PERC, ...hits('........x.x.x.x.', 1)],
    },
    {
      // F E♭ | Dm B♭ | F C | B♭ C | F E♭ | Dm B♭ | Gm C | F. The old loop,
      // then answers: dotted climbs, a dipping pair, quicker runs; the bass
      // is the old walk of eight 8ths, then roots with a fifth.
      name: 'A',
      lead: A_LEAD,
      bass: [
        41, 0, 48, 0, 46, 0, 48, 0, 39, 0, 46, 0, 41, 0, 48, 0,
        ...pump(50, 45), ...fill('x.xx....x.xx....', [41, 45, 48, 48, 52, 43]),
        ...fill('x...x.x.x...x.x.', [46, 53, 46, 48, 52, 48]),
        ...fill('x..x..x.x...x...', [41, 41, 48, 39, 46]),
        ...fill('x.x...x.x.....x.', [50, 45, 46, 41, 46]),
        ...fill('x..x..x.x..x..x.', [43, 50, 43, 48, 52, 48]),
        ...fill('x....x..x.......', [41, 48, 41]),
      ],
      perc: [
        ...Array.from({ length: 7 }, () => HATS).flat(),
        ...mix(mix(HATS, hits('x...............', 3)), hits('............x...', 2)),
      ],
    },
    {
      // F | B♭ | Gm | C | F | Dm | B♭ | C. A tune over the chords, one chord a
      // bar; three harmony blips a bar land on uneven steps (4, 9 and 14, or 1,
      // 6/7 and 9/11), with a kick and snare groove under the hats.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...fill('....x....x....x.', [72, 77, 72]),
        ...fill('.x.....x.x......', [74, 77, 70]),
        ...fill('....x....x....x.', [74, 70, 74]),
        ...fill('.x.....x.x......', [76, 79, 72]),
        ...fill('....x....x....x.', [72, 69, 77]),
        ...fill('.x.....x.x......', [74, 69, 77]),
        ...fill('....x....x....x.', [74, 70, 77]),
        ...fill('.x.....x.x......', [76, 72, 67]),
      ],
      bass: [
        ...bounce(41, 48), ...bounce(46, 53), ...bounce(43, 50), ...bounce(48, 43),
        ...bounce(41, 48), ...bounce(50, 45), ...bounce(46, 53), ...bounce(48, 43),
      ],
      perc: Array.from({ length: 8 }, () => [
        3, 0, 1, 0, 2, 0, 1, 0, 1, 0, 3, 0, 2, 0, 1, 1,
      ] as PercHit[]).flat(),
    },
    {
      // Dm | Gm | B♭ | C. A breakdown: no hats, no harmony. The lead is a
      // pair of blips then a skip, rising on each chord; the bass only
      // blips twice a bar until the third bar. Kicks scatter through the last bar.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        ...fill('x.....x.........', [50, 50]),
        ...fill('x..x............', [43, 43]),
        ...fill('x...x.....x.....', [46, 53, 46]),
        ...fill('x..x...x..x.x...', [48, 52, 48, 43, 48]),
      ],
      perc: [
        ...NO_PERC, ...NO_PERC, ...NO_PERC,
        ...hits('x.....x..x....xx', 3),
      ],
    },
    {
      // B♭ | F | Gm | E♭ | B♭ | F | E♭ | C. The sunset turn: the home key
      // slips to B♭ and E♭; a slow, sparse tune over a swaying bass, hats
      // on the off 16ths with a kick and snare.
      name: 'C',
      lead: C_LEAD,
      harmony: [
        ...fill('x....x...x......', [74, 77, 70]),
        ...fill('x....x...x......', [72, 77, 69]),
        ...fill('x....x...x......', [74, 70, 79]),
        ...fill('x....x...x......', [75, 70, 79]),
        ...fill('x....x...x......', [77, 74, 70]),
        ...fill('x....x...x......', [69, 72, 77]),
        ...fill('x....x...x......', [79, 75, 70]),
        ...fill('x....x...x......', [72, 76, 79]),
      ],
      bass: [
        ...pump(46, 53), ...pump(41, 48), ...pump(43, 50), ...pump(39, 46),
        ...pump(46, 53), ...pump(41, 48), ...pump(39, 46), ...pump(48, 43),
      ],
      perc: Array.from({ length: 8 }, () => [
        3, 1, 0, 1, 2, 1, 0, 1, 3, 1, 0, 1, 2, 1, 0, 1,
      ] as PercHit[]).flat(),
    },
    {
      // F E♭ | F E♭ | Dm C | B♭ Gm | C | F. The old loop again, then
      // answers that fall where A climbed; the hats keep the even 8th
      // pulse, and the bass hops.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        41, 0, 48, 0, 46, 0, 48, 0, 39, 0, 46, 0, 41, 0, 48, 0,
        ...hop(41, 48, 39, 46), ...hop(50, 45, 48, 43), ...hop(46, 41, 43, 50),
        ...hop(48, 43, 48, 52),
        ...fill('x..x....x.......', [41, 48, 41]),
      ],
      perc: [
        ...Array.from({ length: 5 }, () => HATS).flat(),
        ...hits('x...x...x.......', 1),
      ],
    },
  ],
};
