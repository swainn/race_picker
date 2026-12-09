/**
 * Corn Maze's song: a D dorian wander through the corn, about 81 s before it
 * repeats. It never lands on a firm D: sections end on A, E or a hanging
 * note, so the maze keeps going. The A section's first bar is the mode's old
 * 8-note pluck loop (D4 A4 F4 C5 G4 A4 E4 B4).
 *
 * One step is 360 ms (the old loop's beat): 2 steps a beat, 8 steps a bar,
 * one bar per line below. A triangle pluck going slightly flat plays the
 * tune in D4–F5, a quieter triangle adds harmony or echoes in some sections,
 * and a sine bass lands on D2 and G2 (the old loop's low notes) in 0.6 s
 * notes. No percussion, as before.
 *
 * Intro 16 · A 32 · A′ 32 · B 32 · C 32 · Bridge 32 · A² 32 · Outro 16
 * = 224 steps × 0.36 s = 80.64 s.
 */
import type { Song } from '../../../utils/music';

/** The same line an octave up, for the pluck's shimmer. */
function octaveUp(line: number[]): number[] {
  return line.map((m) => (m === 0 ? 0 : m + 12));
}

const LEAD_A2 = [
  62, 69, 65, 72, 67, 69, 64, 71, //  Dm | G    (the old loop)
  74, 71, 69, 71, 67, 64, 65, 67, //  Dm | Em   (up to D5, then down)
  69, 72, 76, 72, 69, 67, 65, 67, //  F  | Am   (reaching E5)
  69, 0, 67, 0, 64, 0, 0, 0, //       G  | Em   (falling, left on E)
];

export const MAZE_SONG: Song = {
  name: 'Corn Maze wandering pluck',
  bpm: 60 / (0.36 * 2), // ≈ 83.33: 360 ms a step, 2 steps a beat
  stepsPerBeat: 2,
  voices: {
    lead: { wave: 'triangle', gain: 0.045, length: 0.89, attack: 0.01, slide: 0.99 },
    harmony: { wave: 'triangle', gain: 0.02, length: 0.89, attack: 0.01, slide: 0.99 },
    bass: { wave: 'sine', gain: 0.05, length: 1.7, attack: 0.01 },
  },
  sections: [
    {
      // Dm, G: the pluck alone at the edge of the field, no bass.
      name: 'Intro',
      lead: [
        62, 0, 0, 0, 69, 0, 0, 0, //   Dm
        65, 0, 67, 0, 64, 0, 0, 0, //   G
      ],
    },
    {
      // Dm | G, Dm | Em, F | C, G | Am. The old loop, then three wandering
      // answers; the bass lands on D2 and G2 as it used to.
      name: 'A',
      lead: [
        62, 69, 65, 72, 67, 69, 64, 71, // Dm | G    (the old loop)
        64, 71, 67, 74, 69, 71, 67, 72, // Em        (the same shape a step up)
        65, 72, 69, 77, 72, 69, 67, 69, // F | C     (leaping to F5)
        67, 0, 64, 0, 69, 0, 0, 0, //      G | Am    (left hanging on A)
      ],
      bass: [
        38, 0, 0, 0, 43, 0, 0, 0,   // D2 G2   (the old loop's bass)
        38, 0, 0, 0, 43, 0, 0, 0,   // D2 G2
        41, 0, 0, 0, 48, 0, 0, 0,   // F2 C3
        43, 0, 0, 0, 45, 0, 0, 0,   // G2 A2
      ],
    },
    {
      // Dm | G, Am | Em, F | C, G | Em. The hook, then long notes drifting
      // up and falling back; the bass walks in the last bar.
      name: 'A′',
      lead: [
        62, 69, 65, 72, 67, 69, 64, 71, // Dm | G    (the hook again)
        69, 0, 0, 72, 0, 0, 71, 0, //      Am        (long notes rising)
        67, 0, 0, 71, 0, 0, 74, 0, //      G         (and again, higher)
        72, 71, 69, 67, 65, 0, 64, 0, //   C | Em    (a run down, left on E)
      ],
      harmony: octaveUp([
        62, 69, 65, 72, 67, 69, 64, 71,
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
      ]),
      bass: [
        38, 0, 0, 0, 43, 0, 0, 0,   // D2 G2
        45, 0, 0, 0, 40, 0, 0, 0,   // A2 E2
        41, 0, 0, 0, 48, 0, 0, 0,   // F2 C3
        43, 0, 45, 0, 47, 0, 43, 0, // G2 A2 B2 G2
      ],
    },
    {
      // Am, C, G, Am. Higher and slower, the pluck alone with no bass:
      // the corn closes in.
      name: 'B',
      lead: [
        69, 0, 72, 0, 76, 0, 74, 0, //   Am
        72, 0, 0, 71, 0, 69, 0, 0, //    C
        67, 0, 71, 0, 74, 0, 72, 0, //   G
        71, 0, 0, 0, 69, 0, 0, 0, //     Am (hanging)
      ],
    },
    {
      // Dm, G, F, C: quicker running lines, an echo voice a step behind,
      // and a bass that walks every beat. The maze gets busy.
      name: 'C',
      lead: [
        74, 72, 74, 77, 76, 74, 72, 69, // Dm
        71, 72, 74, 72, 71, 69, 67, 69, // G
        65, 67, 69, 72, 71, 69, 67, 64, // F
        62, 64, 65, 67, 69, 0, 71, 0, //   C | Em (left up on B)
      ],
      harmony: [
        65, 0, 69, 0, 72, 0, 67, 0,
        67, 0, 69, 0, 67, 0, 64, 0,
        62, 0, 64, 0, 67, 0, 64, 0,
        59, 0, 62, 0, 64, 0, 67, 0,
      ],
      bass: [
        38, 0, 41, 0, 45, 0, 41, 0, // D2 F2 A2 F2
        43, 0, 47, 0, 43, 0, 40, 0, // G2 B2 G2 E2
        41, 0, 45, 0, 48, 0, 45, 0, // F2 A2 C3 A2
        38, 0, 43, 0, 45, 0, 47, 0, // D2 G2 A2 B2
      ],
    },
    {
      // Dm, C, F, G. A lost, slow passage low in the register; one bass
      // note a bar and a few high pings far off.
      name: 'Bridge',
      lead: [
        64, 0, 0, 0, 62, 0, 0, 0, //     Dm
        60, 0, 0, 0, 62, 0, 64, 0, //    C
        65, 0, 0, 67, 0, 0, 64, 0, //    F | Em
        62, 0, 0, 0, 69, 0, 0, 0, //     G
      ],
      harmony: [
        0, 0, 0, 0, 0, 0, 76, 0,
        0, 0, 74, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 72, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 69, 0,
      ],
      bass: [
        38, 0, 0, 0, 0, 0, 0, 0,    // D2
        36, 0, 0, 0, 0, 0, 0, 0,    // C2
        41, 0, 0, 0, 0, 0, 0, 0,    // F2
        43, 0, 0, 0, 0, 0, 0, 0,    // G2
      ],
    },
    {
      // Dm | G, Dm | Em, F | Am, G | Em. The hook is back, then new turns
      // with the pluck shimmering an octave above, ending on E again.
      name: 'A²',
      lead: LEAD_A2,
      harmony: octaveUp(LEAD_A2),
      bass: [
        38, 0, 0, 0, 43, 0, 0, 0,   // D2 G2
        38, 0, 0, 0, 45, 0, 0, 0,   // D2 A2
        41, 0, 0, 0, 48, 0, 0, 0,   // F2 C3
        43, 0, 0, 0, 40, 0, 0, 0,   // G2 E2
      ],
    },
    {
      // Dm, G: the pluck winding down toward the intro, bass one note a bar.
      name: 'Outro',
      lead: [
        69, 0, 67, 0, 65, 0, 64, 0, //   Dm
        62, 0, 64, 0, 69, 0, 0, 0, //    G
      ],
      bass: [
        38, 0, 0, 0, 0, 0, 0, 0,    // D2
        43, 0, 0, 0, 0, 0, 0, 0,    // G2
      ],
    },
  ],
};
