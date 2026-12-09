/**
 * Pie Eating's song: a G major barn-dance fiddle, about 72 s before it
 * repeats. The A section's opening is the mode's old 16-step loop.
 *
 * One step is 300 ms (the old loop's beat): 2 steps a beat, 8 steps a bar,
 * one bar per line below. A sawtooth fiddle (sliding a touch sharp across
 * each note, as before) plays the tune in G4–B5, a quieter second fiddle
 * sometimes plays a third below it, a triangle bass plays G2 and D3 as the
 * old loop did, and a light oom-pah (kick on the beat, snare on the
 * off-beat) comes in with the dance.
 *
 * Intro 16 · A 32 · A′ 32 · B 32 · C 32 · A² 32 · Bridge 32 · Outro 32
 * = 240 steps × 0.3 s = 72 s.
 */
import type { Song } from '../../../utils/music';

/** G major's pitch classes, for the diatonic third below. */
const G_MAJOR = [0, 2, 4, 6, 7, 9, 11];

/** The same line a diatonic third lower (two scale steps down in G major). */
function thirdBelow(line: number[]): number[] {
  return line.map((m) => {
    if (m === 0) return 0;
    let down = 0;
    let n = m;
    while (down < 2) {
      n -= 1;
      if (G_MAJOR.includes(((n % 12) + 12) % 12)) down += 1;
    }
    return n;
  });
}

/** Oom-pah: kick on beats 1 and 3, snare on beats 2 and 4. */
const OOM_PAH_BAR = [3, 0, 2, 0, 3, 0, 2, 0] as const;

const LEAD_A = [
  67, 71, 74, 71, 69, 74, 76, 74, //  G | D      (the old loop, bar 1)
  67, 71, 74, 79, 76, 74, 71, 69, //  G | Em     (the old loop, bar 2)
  72, 76, 79, 76, 74, 78, 81, 78, //  C | D
  79, 74, 71, 74, 67, 0, 0, 0, //     G          (down the chord to rest)
];

const LEAD_A1 = [
  67, 71, 74, 71, 69, 74, 76, 74, //  G | D      (the hook again)
  76, 0, 0, 79, 0, 0, 83, 0, //       Em         (long notes climbing)
  84, 0, 0, 79, 0, 0, 76, 0, //       C          (a high call, then down)
  81, 79, 76, 74, 73, 74, 78, 74, //  Am | D     (a run down, half cadence)
];

const LEAD_A2 = [
  67, 71, 74, 79, 69, 74, 76, 74, //  G | D      (the hook, leaping to the top)
  71, 74, 79, 83, 79, 76, 74, 71, //  G | Em     (a wide arpeggio and back)
  72, 0, 76, 0, 78, 0, 81, 0, //      C | D      (slower, climbing)
  79, 0, 74, 0, 67, 0, 0, 0, //       G          (settling to a full close)
];

const LEAD_OUTRO = [
  71, 0, 74, 0, 79, 0, 0, 0, //       G
  76, 0, 71, 0, 67, 0, 0, 0, //       Em
  72, 0, 76, 0, 79, 0, 0, 0, //       C
  78, 0, 74, 0, 69, 0, 71, 0, //      D7         (turns back to the intro)
];

const LEAD_C = [
  74, 0, 79, 79, 0, 83, 79, 0, //     G          (syncopated, off the beat)
  84, 0, 79, 79, 0, 76, 72, 0, //     C
  81, 0, 81, 78, 0, 74, 78, 0, //     Am | D
  78, 0, 74, 0, 71, 0, 67, 67, //     D | G
];

export const PIE_SONG: Song = {
  name: 'Pie Eating barn dance',
  bpm: 60 / (0.3 * 2), // 100: 300 ms a step, 2 steps a beat
  stepsPerBeat: 2,
  voices: {
    lead: { wave: 'sawtooth', gain: 0.03, length: 0.8, attack: 0.01, slide: 1.01 },
    harmony: { wave: 'sawtooth', gain: 0.012, length: 0.8, attack: 0.01, slide: 1.01 },
    bass: { wave: 'triangle', gain: 0.06, length: 1.33, attack: 0.01 },
  },
  percGain: 0.03,
  sections: [
    {
      // G → D7, the fiddler tuning up: lead alone, no bass or drums.
      name: 'Intro',
      lead: [
        67, 0, 71, 0, 74, 0, 71, 0, //  G
        69, 0, 74, 0, 78, 0, 0, 0, //    D7
      ],
    },
    {
      // G | D, G | Em, C | D, G. The old loop, then an answer; full texture.
      name: 'A',
      lead: LEAD_A,
      harmony: thirdBelow(LEAD_A),
      bass: [
        43, 0, 0, 0, 50, 0, 0, 0, //  G2 D3   (the old loop's bass)
        43, 0, 0, 0, 50, 0, 0, 0, //  G2 D3
        48, 0, 0, 0, 50, 0, 0, 0, //  C3 D3
        43, 0, 0, 0, 43, 0, 0, 0, //  G2 G2
      ],
      perc: [
        ...OOM_PAH_BAR, ...OOM_PAH_BAR, ...OOM_PAH_BAR, ...OOM_PAH_BAR,
      ],
    },
    {
      // G | D, Em, C, Am | D. The hook, then long notes and a half cadence;
      // the bass picks up to every beat in the last bar.
      name: 'A′',
      lead: LEAD_A1,
      harmony: thirdBelow(LEAD_A1),
      bass: [
        43, 0, 0, 0, 50, 0, 0, 0, //  G2 D3
        40, 0, 0, 0, 47, 0, 0, 0, //  E2 B2
        48, 0, 0, 0, 55, 0, 0, 0, //  C3 G3
        45, 0, 45, 0, 50, 0, 50, 0, // A2 A2 D3 D3
      ],
      perc: [
        ...OOM_PAH_BAR, ...OOM_PAH_BAR, ...OOM_PAH_BAR, ...OOM_PAH_BAR,
      ],
    },
    {
      // Em, Bm, C, D. The relative minor, lower and slower: the second
      // fiddle and the drums drop out, the bass thins to one note a bar.
      name: 'B',
      lead: [
        76, 0, 0, 0, 71, 0, 74, 76, //  Em
        74, 0, 0, 0, 71, 0, 66, 0, //    Bm
        72, 0, 76, 0, 79, 0, 76, 72, //  C
        74, 0, 78, 0, 81, 0, 78, 74, //  D
      ],
      bass: [
        40, 0, 0, 0, 0, 0, 0, 0, //  E2
        47, 0, 0, 0, 0, 0, 0, 0, //  B2
        48, 0, 0, 0, 0, 0, 0, 0, //  C3
        50, 0, 0, 0, 0, 0, 0, 0, //  D3
      ],
    },
    {
      // G, C, Am | D, D | G. A high syncopated reel, the second fiddle
      // echoing a step late wherever the lead leaves a gap; the bass walks
      // every beat.
      name: 'C',
      lead: LEAD_C,
      harmony: [
        0, 74, 0, 0, 79, 0, 0, 79, //  G
        0, 84, 0, 0, 79, 0, 0, 76, //  C
        0, 81, 0, 0, 78, 0, 0, 74, //  Am | D
        0, 78, 0, 74, 0, 71, 0, 0, //  D | G
      ],
      bass: [
        43, 0, 47, 0, 50, 0, 47, 0, //  G2 B2 D3 B2
        48, 0, 52, 0, 55, 0, 52, 0, //  C3 E3 G3 E3
        45, 0, 48, 0, 50, 0, 54, 0, //  A2 C3 D3 F♯3
        50, 0, 54, 0, 43, 0, 47, 0, //  D3 F♯3 G2 B2
      ],
      perc: [
        ...OOM_PAH_BAR, ...OOM_PAH_BAR, ...OOM_PAH_BAR, ...OOM_PAH_BAR,
      ],
    },
    {
      // G | D, G | Em, C | D, G. The hook comes home with wider leaps,
      // then slows to a full close.
      name: 'A²',
      lead: LEAD_A2,
      harmony: thirdBelow(LEAD_A2),
      bass: [
        43, 0, 0, 0, 50, 0, 0, 0, //  G2 D3
        43, 0, 0, 0, 40, 0, 0, 0, //  G2 E2
        48, 0, 0, 0, 50, 0, 0, 0, //  C3 D3
        43, 0, 50, 0, 43, 0, 0, 0, // G2 D3 G2
      ],
      perc: [
        ...OOM_PAH_BAR, ...OOM_PAH_BAR, ...OOM_PAH_BAR, ...OOM_PAH_BAR,
      ],
    },
    {
      // G, G, D, D. Long high fiddle notes over a pedal bass; the drums
      // thin to a single kick on each bar's first beat.
      name: 'Bridge',
      lead: [
        83, 0, 0, 0, 81, 0, 79, 0, //  G
        79, 0, 0, 0, 76, 0, 74, 0, //  G
        78, 0, 0, 0, 81, 0, 78, 0, //  D
        74, 0, 76, 0, 78, 0, 81, 0, //  D7  (climbing)
      ],
      bass: [
        43, 0, 43, 0, 50, 0, 43, 0, //  G2 G2 D3 G2
        43, 0, 43, 0, 50, 0, 43, 0, //  G2 G2 D3 G2
        50, 0, 50, 0, 45, 0, 50, 0, //  D3 D3 A2 D3
        50, 0, 50, 0, 45, 0, 50, 0, //  D3 D3 A2 D3
      ],
      perc: [
        3, 0, 0, 0, 0, 0, 0, 0,
        3, 0, 0, 0, 0, 0, 0, 0,
        3, 0, 0, 0, 0, 0, 0, 0,
        3, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
    {
      // G, Em, C, D7. The fiddle slowing at the end of the night: one bass
      // note a bar, the drums thinning out, turning back to the intro.
      name: 'Outro',
      lead: LEAD_OUTRO,
      harmony: thirdBelow(LEAD_OUTRO),
      bass: [
        43, 0, 0, 0, 0, 0, 0, 0, //  G2
        40, 0, 0, 0, 0, 0, 0, 0, //  E2
        48, 0, 0, 0, 0, 0, 0, 0, //  C3
        50, 0, 0, 0, 0, 0, 0, 0, //  D3
      ],
      perc: [
        ...OOM_PAH_BAR,
        ...OOM_PAH_BAR,
        3, 0, 0, 0, 2, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
