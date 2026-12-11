/**
 * Graveyard's song: a hollow D minor crawl at 90 bpm, 80 s before it
 * repeats. The A section's first bar is the stage's old 16-step loop, note
 * for note (D5 F5 D5 C#5 on the Dm half, D5 B♭4 A4 on the Gm half, over a
 * bass of D2 A2 D2 | G2 C#2).
 *
 * One step is a 16th (167 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A triangle lead plays in F#4-A5 (the old loop sat in A4-F5) over a
 * sine bass in C2-D3 (the old loop's was C#2-A2). This stage was drumless,
 * so percussion is absent except a faint heartbeat kick in B, a few hats in
 * the Bridge and a kick and snare once a bar in C. Every note is a short blip.
 *
 * Intro 4 bars · A 8 · B 6 · Bridge 4 · C 4 · A² 4
 * = 30 bars = 480 steps × 0.16667 s = 80.0 s.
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

const NO_PERC: PercHit[] = Array.from({ length: 16 }, () => 0);

const INTRO_LEAD = [
  ...fill('........x.......', [69]), //          Dm  (one lone blip)
  ...fill('x.....x.........', [74, 73]), //        Dm
  ...fill('x.....x...x.....', [74, 70, 67]), //    Gm
  ...fill('x...x.....x.....', [73, 76, 69]), //    A
];

const A_LEAD = [
  74, 0, 77, 0, 74, 0, 73, 0, 74, 0, 70, 0, 69, 0, 0, 0, //     Dm Gm A  (the old loop)
  ...fill('x.x...x.x.....x.', [77, 74, 69, 72, 77]), //          Dm F
  ...fill('x...x.x...x...x.', [70, 74, 77, 74, 70]), //          B♭ Gm
  ...fill('x...x.....x.x...', [73, 76, 74, 69]), //              A Dm
  ...fill('x.x.x.....x.x.x.', [74, 77, 74, 72, 76, 72]), //      Dm C
  ...fill('xx.....xx...x...', [70, 74, 77, 72, 69]), //          B♭ F
  ...fill('x.x...x...x.x.x.', [70, 74, 70, 73, 76, 73]), //      Gm A
  ...fill('x...x...x.......', [74, 72, 69]), //                  Dm
];

const B_LEAD = [
  ...fill('x.x.....x.x.....', [74, 70, 74, 67]), //            Gm
  ...fill('x.x.....x.x.....', [72, 69, 72, 77]), //            F
  ...fill('x.x...x.x.x.....', [74, 70, 74, 77, 74]), //        B♭
  ...fill('x.x...x.x.x.....', [76, 73, 69, 73, 76]), //        A
  ...fill('x.x.x...x.x...x.', [70, 74, 77, 74, 70, 67]), //    Gm
  ...fill('x.x.x...x.x...x.', [73, 76, 81, 76, 73, 69]), //    A
];

const BRIDGE_LEAD = [
  ...fill('xxxx......xxxx..', [74, 72, 74, 72, 70, 69, 70, 69]), //  Dm  (a trembling pair: D-C, then B♭-A)
  ...fill('xx..xxxx........', [70, 69, 67, 66, 67, 66]), //            B♭ then G, leaning down to F♯
  ...fill('xxxxxxxx........', [73, 74, 73, 74, 73, 72, 73, 72]), //  A  (C♯-D, then C♯-C♮)
  ...fill('....x...........', [73]), //                              A  (one blip, then silence)
];

const C_LEAD = [
  ...fill('x.x.xxx.x.x.xx..', [77, 74, 77, 81, 79, 77, 74, 77, 74]), //  Dm
  ...fill('x.xxx.x.x.xx.x..', [79, 77, 74, 70, 74, 77, 79, 77, 74]), //  B♭
  ...fill('xx.x.xx.x.x.x.x.', [74, 77, 79, 77, 74, 70, 74, 70, 67]), //  Gm
  ...fill('x.x.x.xxx.x.x...', [76, 73, 69, 73, 76, 81, 76, 73]), //      A
];

const A2_LEAD = [
  74, 0, 77, 0, 74, 0, 73, 0, 74, 0, 70, 0, 69, 0, 0, 0, //     Dm Gm A  (the old loop again)
  ...fill('x...x...x..x..x.', [74, 77, 72, 69, 72]), //          Dm F
  ...fill('x.x...x...x.x...', [77, 74, 70, 76, 73]), //          B♭ A
  ...fill('x.....x.........', [77, 74]), //                      Dm  (comes to rest)
];

export const GRAVEYARD_SONG: Song = {
  name: 'Graveyard crawl',
  bpm: 90,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'triangle', gain: 0.055, length: 0.9, attack: 0.01 },
    harmony: { wave: 'triangle', gain: 0.0275, length: 0.9, attack: 0.01 },
    bass: { wave: 'sine', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Dm | Dm | Gm | A. One lone blip, then pairs, over a bass that
      // sounds once or twice a bar. No percussion.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        ...fill('x...............', [38]),
        ...fill('x.......x.......', [38, 38]),
        ...fill('x.......x.......', [43, 50]),
        ...fill('x.....x.........', [45, 45]),
      ],
    },
    {
      // Dm Gm A | Dm F | B♭ Gm | A Dm | Dm C | B♭ F | Gm A | Dm. The old
      // loop, then sighing answers; the bass sounds a few times a bar. No percussion.
      name: 'A',
      lead: A_LEAD,
      bass: [
        38, 0, 0, 45, 0, 0, 38, 0, 0, 43, 0, 0, 37, 0, 0, 0,
        ...fill('x..x..x.x.....x.', [38, 45, 38, 41, 36]),
        ...fill('x.....x.x...x...', [46, 46, 43, 50]),
        ...fill('x..x.....x..x...', [45, 40, 38, 45]),
        ...fill('x..x..x..x.....x', [38, 45, 38, 36, 43]),
        ...fill('x.x.....x..x..x.', [46, 41, 41, 45, 41]),
        ...fill('x...x...x..x..x.', [43, 50, 45, 40, 45]),
        ...fill('x.....x.x.......', [38, 45, 38]),
      ],
    },
    {
      // Gm | F | B♭ | A | Gm | A. Paired blips in a falling line, a harmony
      // blip on the beat's off side, a faint heartbeat kick twice a bar.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...fill('.....x...x......', [62, 58]),
        ...fill('.....x...x......', [60, 57]),
        ...fill('.....x...x......', [65, 62]),
        ...fill('.....x...x......', [64, 61]),
        ...fill('.....x...x......', [62, 58]),
        ...fill('.....x...x......', [64, 61]),
      ],
      bass: [
        ...fill('x..x..x.....x...', [43, 50, 43, 50]),
        ...fill('x.....x..x......', [41, 48, 41]),
        ...fill('x...x...x.x.....', [46, 41, 46, 41]),
        ...fill('x.....x.x.......', [45, 40, 45]),
        ...fill('x.x...x...x.....', [43, 43, 50, 43]),
        ...fill('x..x....x...x...', [45, 45, 40, 45]),
      ],
      perc: Array.from({ length: 6 }, () => hits('x..x............', 3)).flat(),
    },
    {
      // Dm | B♭ Gm | A | A. A breakdown: the lead trembles between two notes
      // a step apart, the bass sounds once a bar, and a few hats gather
      // in the last two bars.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        ...fill('x.....x.........', [38, 38]),
        ...fill('..x.......x.....', [46, 46]),
        ...fill('x......x........', [45, 45]),
        ...fill('x...........x..x', [45, 45, 45]),
      ],
      perc: [
        ...NO_PERC, ...NO_PERC,
        ...hits('........x.......', 1),
        ...hits('..x..x...x..x...', 1),
      ],
    },
    {
      // Dm | B♭ | Gm | A. The climax: quick runs up to A5 over a bass that
      // moves eight times a bar, a kick and a snare once a bar.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...fill('x..xx.x.x..xx.x.', [38, 45, 50, 45, 38, 45, 38, 45]),
        ...fill('x..xx.x.x..xx.x.', [46, 41, 50, 41, 46, 41, 46, 41]),
        ...fill('x..xx.x.x..xx.x.', [43, 50, 43, 46, 43, 50, 43, 46]),
        ...fill('x..xx.x.x..xx.x.', [45, 40, 45, 49, 45, 40, 45, 40]),
      ],
      perc: Array.from({ length: 4 }, () => [
        3, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0,
      ] as PercHit[]).flat(),
    },
    {
      // Dm Gm A | Dm F | B♭ A | Dm. The old loop again, then answers that
      // settle on D; the bass thins out. No percussion.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        38, 0, 0, 45, 0, 0, 38, 0, 0, 43, 0, 0, 37, 0, 0, 0,
        ...fill('x..x....x..x....', [38, 45, 41, 48]),
        ...fill('x.....x.x...x...', [46, 41, 45, 40]),
        ...fill('x.......x.......', [38, 45]),
      ],
    },
  ],
};
