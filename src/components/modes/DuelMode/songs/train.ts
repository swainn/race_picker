/**
 * Train's song: a driving D minor chug at 150 bpm, about 70 s before it
 * repeats. The A section's first bar is the stage's old 16-step loop, note
 * for note (D5 D5 F5 D5 G5 D5 F5 D5 | D5 D5 F5 D5 A5 G5 F5 D5 over a bass
 * of D2 D3 alternating, dropping to C2 C3 for the second half's first four
 * steps).
 *
 * One step is a 16th (100 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in D5-D6 (the old loop sat in D5-A5) over a
 * triangle bass in C2-G3 (the old loop's was C2-D3). Hats drive the
 * Intro and A; the Bridge thins to a few blips, then restarts with kicks.
 *
 * Intro 4 bars · A 8 · B 8 · Bridge 4 · C 8 · Interlude 4 · A² 8
 * = 44 bars = 704 steps × 0.1 s = 70.4 s.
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

/** One bar of two alternating tones, each half a chord. */
function pair(a1: number, b1: number, a2: number, b2: number): number[] {
  return [a1, b1, a1, b1, a1, b1, a1, b1, a2, b2, a2, b2, a2, b2, a2, b2];
}

/** A galloping bar, one chord per half: root . root . high . root root. */
function gallop(r1: number, o1: number, r2: number, o2: number): number[] {
  return [r1, 0, r1, 0, o1, 0, r1, r1, r2, 0, r2, 0, o2, 0, r2, r2];
}

/** A bar jumping between a root and a high tone (an octave up, or a fifth down), one chord a half. */
function jump(r1: number, o1: number, r2: number, o2: number): number[] {
  return [r1, 0, o1, 0, 0, r1, o1, 0, r2, 0, o2, 0, 0, r2, o2, 0];
}

/** A bar of two halves, one chord each: root, then a high tone and the root again at its end. */
function pump(r1: number, h1: number, r2: number, h2: number): number[] {
  return [r1, 0, 0, 0, 0, h1, r1, 0, r2, 0, 0, 0, 0, h2, r2, 0];
}

const NONE = Array.from({ length: 16 }, () => 0);
const NO_PERC: PercHit[] = NONE.map(() => 0);
const rep = <T,>(bar: T[], n: number): T[] => Array.from({ length: n }, () => bar).flat();

const A_LEAD = [
  74, 74, 77, 74, 79, 74, 77, 74, 74, 74, 77, 74, 81, 79, 77, 74, //  Dm C Dm (the old loop)
  74, 74, 77, 74, 81, 74, 77, 74, 82, 82, 77, 82, 86, 82, 77, 82, //  Dm B♭
  79, 82, 79, 86, 79, 82, 86, 79, 85, 81, 85, 81, 76, 81, 85, 81, //  Gm A
  74, 77, 81, 77, 86, 81, 77, 74, 81, 0, 85, 0, 81, 0, 0, 0, //       Dm A
  77, 81, 77, 84, 77, 81, 84, 77, 79, 84, 79, 86, 79, 84, 86, 79, //  F C
  82, 82, 86, 82, 77, 82, 86, 82, 81, 85, 81, 76, 81, 85, 81, 76, //  B♭ A
  79, 82, 86, 82, 79, 82, 86, 82, 81, 85, 81, 85, 76, 81, 85, 81, //  Gm A
  86, 81, 77, 74, 77, 81, 86, 0, 74, 0, 74, 0, 0, 0, 74, 0, //        Dm
];

const B_LEAD = [
  ...fill('xx.x...x.x.x....', [86, 82, 86, 77, 82, 86]), //  B♭
  ...fill('xx.x..x.x..xx...', [84, 81, 77, 81, 84, 81, 77]), //  F
  ...fill('xx...x..x.x.....', [84, 79, 76, 79, 84]), //      C
  ...fill('xx.xx.x.x.......', [81, 86, 81, 77, 74, 77]), //  Dm
  ...fill('xx..x.x..x.x....', [77, 82, 86, 82, 77, 86]), // B♭
  ...fill('x.x..x.x..x.x...', [84, 81, 77, 81, 84, 81]), //  F
  ...fill('xxxx....xxxx....', [76, 81, 85, 81, 76, 81, 85, 81]), // A
  ...fill('x..x..x..x......', [86, 81, 77, 74]), //          Dm
];

const BRIDGE_LEAD = [
  ...fill('x.......x.x.....', [86, 82, 79]), //          Gm
  ...fill('x...x.......x.x.', [81, 77, 74, 77]), //      Dm
  ...fill('x.....x.........', [82, 79]), //              Gm
  ...fill('xx..xx..xxx.x...', [81, 85, 81, 85, 76, 81, 85, 81]), // A  (a stuttering restart)
];

const C_LEAD = [
  77, 81, 84, 77, 81, 84, 81, 84, 86, 77, 81, 84, 86, 84, 81, 0, //   F   (a run of 16ths)
  ...fill('xxx.xxx.xxx.xxx.', [79, 84, 79, 76, 79, 84, 84, 79, 76, 79, 84, 79]), // C
  ...fill('xxx.xxx.xxx.xxx.', [81, 86, 81, 77, 81, 86, 74, 77, 81, 86, 81, 77]), // Dm
  ...fill('xxx.xxx.xxx.xxx.', [82, 86, 82, 77, 82, 86, 82, 77, 74, 77, 82, 86]), // B♭
  ...fill('x.x.xxx.x.x.xxx.', [84, 81, 77, 84, 81, 77, 81, 84, 81, 77]), //             F
  ...fill('x.x.xxx.x.x.xxx.', [79, 84, 79, 76, 79, 84, 79, 76, 79, 86]), //             C
  ...fill('xxxxxxxx........', [82, 86, 82, 77, 74, 77, 82, 86]), //             B♭
  ...fill('x.x.x.x.xxxx....', [81, 85, 81, 76, 81, 85, 85, 81]), //          A
];

const INTERLUDE_LEAD = [
  ...fill('x...x..x........', [86, 81, 86]), //          Dm
  ...fill('x.x.....x.x.....', [82, 86, 82, 86]), //      Gm
  ...fill('..x...x...x...x.', [81, 85, 76, 81]), //      A
  ...fill('xx.x..xx.x......', [85, 81, 76, 85, 81, 76]), // A
];

const A2_LEAD = [
  74, 74, 77, 74, 79, 74, 77, 74, 74, 74, 77, 74, 81, 79, 77, 74, //     Dm C Dm (the old loop again)
  ...fill('x.xx.xx.x.xx.xx.', [74, 77, 74, 81, 77, 84, 79, 76, 79, 84]), // Dm C
  ...fill('x.x.x.x.xxxx....', [82, 86, 82, 77, 77, 81, 84, 81]), //         B♭ F
  ...fill('x.x...x.x...x.x.', [86, 82, 79, 85, 81, 76]), //                  Gm A
  ...fill('x.x.x.xx.x.x....', [74, 77, 81, 86, 81, 84, 79]), //              Dm C
  ...fill('x..x..x.x.x.....', [82, 86, 82, 81, 85]), //                       B♭ A
  ...fill('x..x.x.x..x...x.', [86, 82, 79, 82, 85, 81]), //                   Gm A
  ...fill('x.xx.x.x........', [86, 81, 77, 74, 74]), //                       Dm
];

export const TRAIN_SONG: Song = {
  name: 'Train chug',
  bpm: 150,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.055, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.0275, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Dm. The engine pulling out: a lone whistle over a few root blips, then
      // the octave chug and a lead of quarter-note blips.
      name: 'Intro',
      lead: [
        ...fill('............x...', [86]),
        ...fill('....x.....x...x.', [81, 86, 81]),
        ...fill('x...x...x...x...', [74, 74, 77, 74]),
        ...fill('x...x...x...x...', [74, 77, 81, 85]),
      ],
      bass: [
        ...fill('x.....x...x.....', [38, 38, 38]),
        ...fill('x..x..x...x.x...', [38, 38, 38, 38, 38]),
        ...pair(38, 50, 38, 50), ...pair(38, 50, 45, 52),
      ],
      perc: [
        ...hits('....x.......x...', 1), ...hits('..x...x...x...x.', 1),
        ...hits('x.x.x.x.x.x.x.x.', 1), ...hits('x.x.x.x.x.x.x.x.', 1),
      ],
    },
    {
      // Dm C Dm | Dm B♭ | Gm A | Dm A | F C | B♭ A | Gm A | Dm. The old
      // loop, then answers of the same chug on other chords; the bass is
      // the old octave alternation.
      name: 'A',
      lead: A_LEAD,
      bass: [
        38, 50, 38, 50, 38, 50, 38, 50, 36, 48, 36, 48, 38, 50, 38, 50,
        ...pair(38, 50, 46, 41), ...pair(43, 55, 45, 52), ...pair(38, 50, 45, 52),
        ...gallop(41, 53, 36, 48), ...pair(46, 41, 45, 52), ...pair(43, 55, 45, 52),
        38, 50, 38, 50, 38, 50, 38, 50, 38, 0, 0, 38, 0, 0, 38, 0,
      ],
      perc: rep([3, 0, 1, 0, 1, 0, 3, 0, 3, 0, 1, 0, 1, 0, 1, 3] as PercHit[], 8),
    },
    {
      // B♭ | F | C | Dm | B♭ | F | A | Dm. The tune: a few blips a bar over
      // the chords, three or four harmony blips a bar on uneven steps, the bass galloping.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...fill('.x...x....x....x', [74, 77, 70, 74]),
        ...fill('.x...x....x....x', [72, 77, 69, 72]),
        ...fill('..x....x..x.....', [72, 76, 79]),
        ...fill('...x...x....x...', [74, 77, 69]),
        ...fill('.x...x....x....x', [74, 77, 70, 77]),
        ...fill('..x....x..x.....', [72, 69, 77]),
        ...fill('...x...x....x...', [73, 76, 69]),
        ...fill('.x......x.......', [74, 69]),
      ],
      bass: [
        ...gallop(46, 53, 46, 53), ...gallop(41, 53, 41, 53), ...gallop(36, 48, 36, 48),
        ...gallop(38, 50, 38, 50), ...gallop(46, 53, 46, 53), ...gallop(41, 53, 41, 53),
        ...gallop(45, 52, 45, 52), ...gallop(38, 50, 38, 50),
      ],
      perc: rep([3, 0, 0, 1, 0, 0, 2, 0, 3, 1, 0, 0, 2, 0, 1, 0] as PercHit[], 8),
    },
    {
      // Gm | Dm | Gm | A. The station: the chug thins out, then picks up
      // again; the Bridge's last bar is a kick-only stutter. The bass is a few root and fifth blips a bar.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        ...fill('xx......x...x...', [43, 43, 38, 43]),
        ...fill('x.x....x........', [38, 45, 38]),
        ...fill('x.x....xx.......', [43, 50, 43, 43]),
        ...fill('x.x...x.x.x.....', [45, 45, 45, 45, 45]),
      ],
      perc: [
        ...NO_PERC, ...NO_PERC,
        ...hits('....x.......x...', 1),
        ...hits('x.......x.x..x.x', 3),
      ],
    },
    {
      // F | C | Dm | B♭ | F | C | B♭ | A. Major turn: runs of three blips
      // and a rest, then pairs; the bass jumps between a root and a high tone, with 16th hats.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...jump(41, 53, 41, 53), ...jump(48, 43, 48, 43), ...jump(38, 50, 38, 50),
        ...jump(46, 41, 46, 41), ...jump(41, 53, 41, 53), ...jump(48, 43, 48, 43),
        ...jump(46, 41, 46, 41), ...jump(45, 52, 45, 52),
      ],
      perc: rep([3, 1, 1, 1, 1, 1, 2, 1, 3, 1, 3, 1, 1, 1, 2, 1] as PercHit[], 8),
    },
    {
      // Dm | Gm | A | A. A whistle: a few high blips over sparse root and fifth blips;
      // a kick-and-hat groove off the beat.
      name: 'Interlude',
      lead: INTERLUDE_LEAD,
      bass: [
        ...fill('x..x..x.x.......', [38, 38, 50, 38]),
        ...fill('x.x.....x.......', [43, 43, 50]),
        ...fill('x....x...x.x....', [45, 52, 45, 52]),
        ...fill('x.x.x...x.x.x...', [45, 52, 45, 52, 45, 52]),
      ],
      perc: [
        ...rep([3, 0, 0, 1, 0, 0, 1, 0, 3, 0, 0, 0, 1, 0, 3, 0] as PercHit[], 2),
        ...([3, 0, 0, 1, 0, 0, 1, 0, 3, 0, 0, 0, 2, 0, 3, 0] as PercHit[]),
        ...([1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 3] as PercHit[]),
      ],
    },
    {
      // Dm C Dm | Dm C | B♭ F | Gm A | Dm C | B♭ A | Gm A | Dm. The old
      // loop again, then answers in 8ths and short runs; the bass pumps.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        38, 50, 38, 50, 38, 50, 38, 50, 36, 48, 36, 48, 38, 50, 38, 50,
        ...pump(38, 50, 36, 48), ...pump(46, 53, 41, 48), ...pump(43, 50, 45, 52),
        ...pump(38, 50, 36, 48), ...pump(46, 53, 45, 52), ...pump(43, 50, 45, 52),
        ...fill('x...x...x.......', [38, 50, 38]),
      ],
      perc: [
        ...rep(hits('x.x.x.x.x.x.x.x.', 1), 8),
      ],
    },
  ],
};
