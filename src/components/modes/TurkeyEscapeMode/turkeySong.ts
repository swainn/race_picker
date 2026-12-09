/**
 * Turkey Escape's song: a G major banjo hoedown, about 70 s before it
 * repeats. The A section's opening two bars are the mode's old 16-note roll.
 *
 * One step is 190 ms (the old loop's beat): 2 steps a beat, 8 steps a bar,
 * one bar per line below. The lead is a short sawtooth pluck, the harmony a
 * quick triangle an octave above it, and the bass a triangle thumb in
 * G2–A3 (the old loop's low note an octave under the roll). The old roll was
 * thumb-then-two-plucks over G, C and D; the sections keep that feel (the
 * forward roll, a reverse roll, a drone-string pattern) but each carries its
 * own tune.
 *
 * Intro 16 · A 32 · A′ 32 · B 48 · Break 32 · C 48 · Bridge 48 · A² 32
 * · D 48 · Outro 32 = 368 steps × 0.19 s = 69.9 s.
 */
import type { Song } from '../../../utils/music';

/** The quick triangle that rings an octave over the pluck. */
function octaveUp(line: number[]): number[] {
  return line.map((m) => (m === 0 ? 0 : m + 12));
}

/** One bar of bass: a note on beats 1 and 3 (0 leaves a beat empty). */
function pulse(a: number, b: number): number[] {
  return [a, 0, 0, 0, b, 0, 0, 0];
}

/** One bar of walking bass: a note every beat (two steps). */
function walk(a: number, b: number, c: number, d: number): number[] {
  return [a, 0, b, 0, c, 0, d, 0];
}

const LEAD_A = [
  55, 62, 67, 59, 62, 67, 55, 64, //  G           (the old roll, bar 1)
  67, 60, 64, 67, 57, 62, 66, 62, //  C | D       (the old roll, bar 2)
  59, 64, 71, 67, 64, 71, 67, 64, //  Em          (answer, plucks climbing)
  62, 66, 69, 66, 62, 0, 67, 0, //    D | G       (down the D chord to G)
];

const LEAD_A1 = [
  55, 67, 71, 55, 67, 74, 71, 67, //  G           (thumb, then a tune on top)
  52, 64, 71, 52, 64, 76, 74, 71, //  Em
  48, 67, 72, 48, 67, 76, 72, 67, //  C
  50, 66, 69, 50, 66, 74, 69, 66, //  D
];

const LEAD_B = [
  76, 0, 72, 76, 79, 0, 76, 72, //    C           (a fiddle tune, eighths and rests)
  74, 0, 71, 74, 79, 0, 74, 71, //    G
  69, 72, 76, 0, 72, 69, 64, 0, //    Am
  74, 0, 69, 0, 66, 69, 74, 0, //     D
  72, 76, 79, 76, 72, 0, 67, 0, //    C
  71, 0, 74, 0, 78, 0, 79, 0, //      G | D       (climbing to the high G)
];

const LEAD_D = [
  67, 74, 67, 71, 67, 69, 67, 71, //  G           (the high G drone, tune between)
  67, 74, 67, 76, 67, 74, 67, 71, //  G
  67, 72, 67, 76, 67, 72, 67, 69, //  C
  67, 79, 67, 74, 67, 71, 67, 62, //  G
  67, 74, 67, 69, 67, 66, 67, 69, //  D
  67, 69, 67, 66, 67, 62, 0, 55, //   D | G       (down to the low G)
];

const LEAD_A2 = [
  55, 62, 67, 59, 62, 67, 55, 66, //  G           (the roll again, a new last note)
  67, 64, 60, 64, 67, 72, 67, 64, //  C           (new)
  62, 66, 69, 74, 69, 66, 62, 66, //  D           (new)
  55, 59, 62, 67, 71, 67, 62, 59, //  G           (an arpeggio up and down)
];

export const TURKEY_SONG: Song = {
  name: 'Turkey Escape banjo hoedown',
  bpm: 60 / (0.19 * 2), // ≈ 157.9: 190 ms a step, 2 steps a beat
  stepsPerBeat: 2,
  voices: {
    lead: { wave: 'sawtooth', gain: 0.035, length: 0.84, attack: 0.005 },
    harmony: { wave: 'triangle', gain: 0.025, length: 0.47, attack: 0.005 },
    bass: { wave: 'triangle', gain: 0.05, length: 1.16, attack: 0.005 },
  },
  percGain: 0.02,
  sections: [
    {
      // G, D. The banjo picked up slowly and tried out: lead alone.
      name: 'Intro',
      lead: [
        67, 0, 0, 0, 62, 0, 59, 0, //   G
        62, 0, 66, 0, 69, 0, 0, 0, //   D
      ],
    },
    {
      // G | C D, Em, D | G. The old roll, then an answer; full texture.
      name: 'A',
      lead: LEAD_A,
      harmony: octaveUp(LEAD_A),
      bass: [
        ...pulse(43, 50), //   G2 D3   (the old loop's low notes)
        ...pulse(55, 45), //   G3 A2
        ...pulse(40, 47), //   E2 B2
        ...pulse(50, 43), //   D3 G2
      ],
    },
    {
      // G, Em, C, D. The thumb stays low while the plucks carry a tune;
      // the octave harmony drops out and the bass moves to the thumb's beats.
      name: 'A′',
      lead: LEAD_A1,
      bass: [
        55, 0, 0, 55, 0, 0, 0, 0, //    G3 (thumb, off the beat)
        52, 0, 0, 52, 0, 0, 0, 0, //    E3
        48, 0, 0, 48, 0, 0, 0, 0, //    C3
        50, 0, 0, 50, 0, 0, 0, 0, //    D3
      ],
    },
    {
      // C, G, Am, D, C, G | D. A fiddle tune high over a walking bass, the
      // octave harmony back in.
      name: 'B',
      lead: LEAD_B,
      harmony: octaveUp(LEAD_B),
      bass: [
        ...walk(48, 52, 55, 52), //  C3 E3 G3 E3
        ...walk(43, 47, 50, 47), //  G2 B2 D3 B2
        ...walk(45, 48, 52, 48), //  A2 C3 E3 C3
        ...walk(50, 54, 57, 54), //  D3 F♯3 A3 F♯3
        ...walk(48, 52, 55, 52), //  C3 E3 G3 E3
        ...walk(43, 47, 50, 54), //  G2 B2 D3 F♯3
      ],
    },
    {
      // Em, Am, Em, D. A breakdown: slow, sparse notes, one bass note a bar.
      name: 'Break',
      lead: [
        71, 0, 0, 0, 67, 0, 64, 0, //   Em
        69, 0, 0, 0, 72, 0, 76, 0, //   Am
        71, 0, 0, 67, 0, 64, 0, 59, //  Em
        66, 0, 69, 0, 74, 0, 0, 0, //   D
      ],
      bass: [
        ...pulse(40, 0), //  E2
        ...pulse(45, 0), //  A2
        ...pulse(40, 0), //  E2
        ...pulse(50, 0), //  D3
      ],
    },
    {
      // G, G, C, Em, D, D | G. A reverse roll, the top note climbing bar by
      // bar; the harmony shadows it and the bass pulses on the beat.
      name: 'C',
      lead: [
        67, 62, 55, 67, 62, 55, 67, 62, //  G
        71, 62, 55, 71, 62, 55, 69, 67, //  G
        72, 64, 48, 72, 64, 48, 67, 64, //  C
        71, 64, 52, 71, 64, 52, 67, 64, //  Em
        74, 66, 50, 74, 66, 50, 69, 66, //  D
        74, 69, 62, 66, 69, 67, 0, 55, //   D | G
      ],
      harmony: [
        0, 0, 0, 79, 0, 0, 79, 0, //   G
        0, 0, 0, 83, 0, 0, 81, 79, //  G
        0, 0, 0, 84, 0, 0, 79, 76, //  C
        0, 0, 0, 83, 0, 0, 79, 76, //  Em
        0, 0, 0, 86, 0, 0, 81, 78, //  D
        0, 0, 0, 78, 0, 79, 0, 0, //   D | G
      ],
      bass: [
        ...pulse(43, 50), //  G2 D3
        ...pulse(43, 47), //  G2 B2
        ...pulse(48, 43), //  C3 G2
        ...pulse(40, 47), //  E2 B2
        ...pulse(50, 45), //  D3 A2
        ...pulse(50, 43), //  D3 G2
      ],
    },
    {
      // C, G, Am, D, C, D. Single-string runs and scale lines in place of
      // the roll; no harmony, a root a bar and off-beat hats.
      name: 'Bridge',
      lead: [
        60, 62, 64, 65, 67, 69, 71, 72, //  C       (up the scale)
        74, 72, 71, 69, 67, 69, 71, 67, //  G
        69, 0, 72, 0, 76, 0, 72, 69, //     Am
        66, 69, 74, 69, 66, 62, 0, 0, //    D
        76, 0, 72, 0, 67, 0, 64, 0, //      C       (a call down the chord)
        74, 0, 72, 0, 69, 0, 66, 0, //      D
      ],
      bass: [
        ...pulse(48, 55), //  C3 G3
        ...pulse(43, 50), //  G2 D3
        ...pulse(45, 52), //  A2 E3
        ...pulse(50, 57), //  D3 A3
        ...pulse(48, 55), //  C3 G3
        ...pulse(50, 57), //  D3 A3
      ],
      perc: [
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
      ],
    },
    {
      // G | C D, then new bars. The old roll comes back, only its first bar
      // nearly intact; a walking line and an arpeggio close it.
      name: 'A²',
      lead: LEAD_A2,
      harmony: octaveUp(LEAD_A2),
      bass: [
        ...pulse(43, 50), //  G2 D3
        ...pulse(48, 55), //  C3 G3
        ...pulse(50, 45), //  D3 A2
        ...pulse(43, 50), //  G2 D3
      ],
    },
    {
      // G, G, C, G, D, D | G. The high G drone with a tune between, over a
      // walking bass and hats: the hoedown at full speed.
      name: 'D',
      lead: LEAD_D,
      harmony: octaveUp(LEAD_D),
      bass: [
        ...walk(43, 47, 50, 47), //  G2 B2 D3 B2
        ...walk(43, 47, 50, 47), //  G2 B2 D3 B2
        ...walk(48, 52, 55, 52), //  C3 E3 G3 E3
        ...walk(43, 47, 50, 47), //  G2 B2 D3 B2
        ...walk(50, 54, 57, 54), //  D3 F♯3 A3 F♯3
        ...walk(50, 54, 57, 43), //  D3 F♯3 A3 G2
      ],
      perc: [
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
        0, 1, 0, 1, 0, 1, 0, 1,
      ],
    },
    {
      // G, C, D, G. The banjo slowing to a stop, turning back to the intro.
      name: 'Outro',
      lead: [
        71, 0, 67, 0, 62, 0, 59, 0, //  G
        64, 0, 67, 0, 72, 0, 0, 0, //   C
        69, 0, 66, 0, 62, 0, 66, 0, //  D
        67, 0, 62, 0, 55, 0, 0, 0, //   G
      ],
      bass: [
        ...pulse(43, 0), //  G2
        ...pulse(48, 0), //  C3
        ...pulse(50, 0), //  D3
        ...pulse(43, 0), //  G2
      ],
    },
  ],
};
