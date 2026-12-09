/**
 * The Claw's song: a bright arcade-cabinet tune in C major, 80 s before it
 * repeats. The A section's first bar is the mode's old 16-step jingle.
 *
 * One step is a 16th note at 132 BPM (≈ 113.6 ms): 4 steps a beat, 16 a bar,
 * one bar per line below. A square lead carries the tune in G4–A6, mostly
 * C5–G6 (the old loop sat at D5–C6), a quieter square plays chord stabs and doublings, a
 * triangle bass plays roots and fifths in C2–G3 (the old loop's E2–D3), and
 * a light kick/snare/hat pattern joins in the middle.
 *
 * Intro 4 · A 8 · B 8 · A′ 8 · C 8 · Bridge 4 · Outro 4 bars
 * = 704 steps × 0.1136 s = 80.0 s.
 */
import type { PercHit, Song } from '../../../utils/music';

const REST_BAR: number[] = new Array(16).fill(0);

/** A line an octave lower (the harmony doubling the lead). */
function octaveDown(line: number[]): number[] {
  return line.map((m) => (m === 0 ? 0 : m - 12));
}

const HATS: PercHit[] = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0];
const BEAT: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 0];
const KICK: PercHit[] = [3, 0, 1, 0, 0, 0, 1, 0, 3, 0, 1, 0, 0, 0, 1, 0];
const ROLL: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 0, 2, 0, 2, 0, 2, 2, 2, 2];
const NONE: PercHit[] = new Array(16).fill(0);

const LEAD_A = [
  76, 0, 79, 0, 84, 0, 79, 76, 74, 0, 77, 0, 81, 0, 77, 0, //  C | Dm   (the old jingle)
  76, 0, 79, 0, 84, 0, 79, 76, 77, 0, 81, 0, 84, 0, 81, 77, // C | F
  81, 0, 84, 0, 88, 0, 84, 81, 79, 0, 83, 0, 86, 0, 83, 79, // Am | G
  84, 0, 0, 79, 0, 76, 0, 0, 79, 0, 0, 83, 0, 0, 86, 0, //     C | G
  88, 0, 84, 0, 79, 0, 84, 0, 83, 0, 79, 0, 76, 0, 79, 0, //   C | Em
  89, 0, 84, 0, 81, 0, 84, 0, 86, 0, 81, 0, 77, 0, 81, 0, //   F | Dm
  83, 0, 86, 0, 91, 0, 86, 83, 89, 0, 86, 0, 83, 0, 79, 0, //  G | G7
  84, 0, 0, 0, 79, 0, 76, 0, 72, 0, 0, 0, 0, 0, 0, 0, //       C
];

const LEAD_B = [
  81, 0, 0, 84, 0, 0, 88, 0, 84, 0, 0, 81, 0, 0, 76, 0, //   Am
  89, 0, 0, 84, 0, 0, 81, 0, 84, 0, 0, 81, 0, 0, 77, 0, //   F
  84, 0, 0, 88, 0, 0, 91, 0, 88, 0, 0, 84, 0, 0, 79, 0, //   C
  83, 0, 0, 86, 0, 0, 91, 0, 86, 0, 0, 83, 0, 0, 79, 0, //   G
  81, 0, 0, 88, 0, 0, 84, 0, 81, 0, 0, 76, 0, 0, 81, 0, //   Am
  77, 0, 0, 81, 0, 0, 84, 0, 89, 0, 0, 84, 0, 0, 81, 0, //   F
  86, 0, 0, 89, 0, 0, 93, 0, 89, 0, 0, 86, 0, 0, 81, 0, //   Dm
  83, 0, 0, 86, 0, 0, 89, 0, 86, 0, 0, 83, 0, 0, 79, 0, //   G7
];

const LEAD_A1 = [
  76, 0, 79, 0, 84, 0, 79, 76, 74, 0, 77, 0, 81, 0, 83, 0, //  C | Dm→G (the old jingle, a new tail)
  84, 0, 86, 0, 88, 0, 86, 84, 83, 0, 79, 0, 83, 0, 79, 76, // C | Em
  81, 0, 84, 0, 88, 0, 93, 0, 89, 0, 84, 0, 81, 0, 77, 0, //   Am | F
  83, 0, 86, 0, 91, 0, 0, 0, 91, 0, 89, 0, 86, 0, 83, 0, //    G | G7  (half cadence)
  79, 0, 0, 0, 84, 0, 0, 0, 88, 0, 0, 0, 91, 0, 0, 0, //       C       (long notes rising)
  81, 0, 0, 0, 86, 0, 0, 0, 89, 0, 0, 0, 86, 0, 0, 0, //       Dm
  89, 0, 84, 0, 81, 0, 84, 0, 91, 0, 86, 0, 83, 0, 86, 0, //   F | G
  88, 0, 84, 0, 79, 0, 76, 0, 72, 0, 0, 0, 0, 0, 0, 0, //      C       (down to rest)
];

const LEAD_C = [
  74, 77, 81, 77, 74, 77, 81, 77, 86, 81, 77, 81, 86, 0, 0, 0, //  Dm
  79, 83, 86, 0, 91, 0, 86, 0, 91, 0, 86, 0, 83, 0, 79, 0, //      G
  76, 79, 84, 79, 76, 79, 84, 88, 91, 88, 84, 79, 76, 0, 0, 0, //  C
  81, 84, 88, 84, 81, 84, 88, 84, 93, 0, 88, 0, 84, 0, 81, 0, //   Am
  77, 81, 86, 81, 77, 81, 86, 89, 93, 89, 86, 81, 77, 0, 0, 0, //  Dm
  83, 86, 91, 86, 83, 86, 91, 86, 91, 0, 86, 0, 83, 0, 86, 0, //   G
  88, 0, 83, 0, 79, 0, 76, 0, 83, 0, 79, 0, 76, 0, 71, 0, //       Em
  79, 0, 79, 0, 83, 0, 83, 0, 83, 83, 86, 86, 89, 89, 91, 91, //   G7 (climbing)
];

const LEAD_BRIDGE = [
  84, 0, 79, 0, 76, 0, 72, 0, 76, 0, 79, 0, 84, 0, 88, 0, //   C
  81, 0, 77, 0, 72, 0, 77, 0, 81, 0, 84, 0, 81, 0, 77, 72, //  F
  83, 0, 79, 0, 74, 0, 79, 0, 83, 0, 86, 0, 83, 0, 79, 74, //  G
  86, 0, 83, 0, 79, 0, 77, 0, 74, 0, 71, 0, 67, 0, 0, 0, //    G7
];

const LEAD_OUTRO = [
  88, 0, 0, 0, 84, 0, 0, 0, 79, 0, 0, 0, 84, 0, 0, 0, //        C
  81, 0, 0, 0, 84, 0, 0, 0, 88, 0, 0, 0, 84, 0, 81, 0, //        Am
  89, 0, 0, 0, 84, 0, 0, 0, 81, 0, 0, 0, 77, 0, 0, 0, //         F
  79, 0, 83, 0, 86, 0, 89, 0, 86, 0, 83, 0, 79, 0, 0, 0, //      G7 (turns back to the intro)
];

export const CLAW_SONG: Song = {
  name: 'Claw arcade jingle',
  bpm: 132,
  stepsPerBeat: 4,
  voices: {
    // Gains, lengths (in steps) and the 0.01 s attack are the old loop's.
    lead: { wave: 'square', gain: 0.045, length: 0.85, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.02, length: 0.85, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.075, length: 1.8, attack: 0.01 },
  },
  percGain: 0.025,
  sections: [
    {
      // C, F, G, G7: a coin dropping in. Lead alone for two bars, then the bass.
      name: 'Intro',
      lead: [
        84, 0, 0, 0, 79, 0, 0, 0, 76, 0, 0, 0, 79, 0, 0, 0, //     C
        81, 0, 0, 0, 77, 0, 0, 0, 72, 0, 0, 0, 77, 0, 0, 0, //     F
        79, 0, 83, 0, 86, 0, 83, 0, 79, 0, 83, 0, 86, 0, 0, 0, //  G
        91, 0, 86, 0, 83, 0, 79, 0, 74, 0, 0, 0, 0, 0, 0, 0, //    G7
      ],
      bass: [
        ...REST_BAR,
        ...REST_BAR,
        43, 0, 0, 0, 50, 0, 0, 0, 43, 0, 0, 0, 50, 0, 0, 0, //     G2 D3
        43, 0, 0, 0, 47, 0, 0, 0, 50, 0, 0, 0, 53, 0, 0, 0, //     G2 B2 D3 F3
      ],
    },
    {
      // C | Dm, C | F, Am | G, C | G, C | Em, F | Dm, G | G7, C.
      // The old jingle, then an answer; lead, bass and hats.
      name: 'A',
      lead: LEAD_A,
      bass: [
        40, 0, 47, 0, 40, 0, 47, 0, 38, 0, 45, 0, 43, 0, 50, 0, //   E2 B2 | D2 A2 G2 D3 (the old bass)
        40, 0, 47, 0, 40, 0, 47, 0, 41, 0, 48, 0, 41, 0, 48, 0, //   E2 B2 | F2 C3
        45, 0, 52, 0, 45, 0, 52, 0, 43, 0, 50, 0, 43, 0, 50, 0, //   A2 E3 | G2 D3
        48, 0, 0, 0, 40, 0, 0, 0, 43, 0, 0, 0, 50, 0, 0, 0, //       C3 E2 | G2 D3
        36, 0, 43, 0, 36, 0, 43, 0, 40, 0, 47, 0, 40, 0, 47, 0, //   C2 G2 | E2 B2
        41, 0, 48, 0, 41, 0, 48, 0, 38, 0, 45, 0, 38, 0, 45, 0, //   F2 C3 | D2 A2
        43, 0, 50, 0, 43, 0, 50, 0, 43, 0, 47, 0, 50, 0, 53, 0, //   G2 D3 | G2 B2 D3 F3
        48, 0, 0, 0, 40, 0, 0, 0, 36, 0, 0, 0, 0, 0, 0, 0, //        C3 E2 C2
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...BEAT, ...BEAT, ...BEAT, ...BEAT],
    },
    {
      // Am, F, C, G, Am, F, Dm, G7. Off-beat syncopation (3+3+2), chord
      // stabs on the 2 and 4, a pumping octave bass and the full beat.
      name: 'B',
      lead: LEAD_B,
      harmony: [
        0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, //   Am: C5 A4
        0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, //   F:  C5 A4
        0, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, //   C:  G4 C5
        0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, //   G:  B4 G4
        0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, //   Am
        0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, //   F
        0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, //   Dm: A4 D5
        0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 65, 0, 0, 0, //   G7: B4 F4
      ],
      bass: [
        45, 0, 45, 0, 57, 0, 45, 0, 45, 0, 45, 0, 57, 0, 45, 0, //  A2 / A3
        41, 0, 41, 0, 53, 0, 41, 0, 41, 0, 41, 0, 53, 0, 41, 0, //  F2 / F3
        36, 0, 36, 0, 48, 0, 36, 0, 36, 0, 36, 0, 48, 0, 36, 0, //  C2 / C3
        43, 0, 43, 0, 55, 0, 43, 0, 43, 0, 43, 0, 55, 0, 43, 0, //  G2 / G3
        45, 0, 45, 0, 57, 0, 45, 0, 45, 0, 45, 0, 57, 0, 45, 0, //  A2 / A3
        41, 0, 41, 0, 53, 0, 41, 0, 41, 0, 41, 0, 53, 0, 41, 0, //  F2 / F3
        38, 0, 38, 0, 50, 0, 38, 0, 38, 0, 38, 0, 50, 0, 38, 0, //  D2 / D3
        43, 0, 43, 0, 55, 0, 43, 0, 43, 0, 43, 0, 55, 0, 43, 0, //  G2 / G3
      ],
      perc: [...BEAT, ...BEAT, ...BEAT, ...BEAT, ...BEAT, ...BEAT, ...BEAT, ...ROLL],
    },
    {
      // C | Dm, C | Em, Am | F, G | G7, C, Dm, F | G, C. The jingle returns
      // with a new tail, then answers in long rising notes; the harmony
      // joins an octave below for the last four bars.
      name: "A′",
      lead: LEAD_A1,
      harmony: [
        ...REST_BAR,
        ...REST_BAR,
        ...REST_BAR,
        ...REST_BAR,
        ...octaveDown(LEAD_A1.slice(64)),
      ],
      bass: [
        40, 0, 47, 0, 40, 0, 47, 0, 38, 0, 45, 0, 43, 0, 50, 0, //   E2 B2 | D2 A2 G2 D3
        48, 0, 43, 0, 48, 0, 43, 0, 40, 0, 47, 0, 40, 0, 47, 0, //   C3 G2 | E2 B2
        45, 0, 52, 0, 45, 0, 52, 0, 41, 0, 48, 0, 41, 0, 48, 0, //   A2 E3 | F2 C3
        43, 0, 50, 0, 43, 0, 50, 0, 43, 0, 0, 0, 50, 0, 0, 0, //     G2 D3 | G2 D3
        48, 0, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0, //         C3 . E2
        38, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0, 0, //         D2 . A2
        41, 0, 48, 0, 41, 0, 48, 0, 43, 0, 50, 0, 43, 0, 50, 0, //   F2 C3 | G2 D3
        48, 0, 0, 0, 40, 0, 0, 0, 36, 0, 0, 0, 0, 0, 0, 0, //        C3 E2 C2
      ],
      perc: [...BEAT, ...BEAT, ...BEAT, ...BEAT, ...BEAT, ...BEAT, ...BEAT, ...BEAT],
    },
    {
      // Dm, G, C, Am, Dm, G, Em, G7. A breakdown: sixteenth-note arpeggios
      // over chord tones, no bass or drums for four bars; then the bass and
      // kick return and the last bar climbs on a snare roll.
      name: 'C',
      lead: LEAD_C,
      harmony: [
        62, 0, 0, 0, 69, 0, 0, 0, 65, 0, 0, 0, 69, 0, 0, 0, //   Dm
        67, 0, 0, 0, 74, 0, 0, 0, 71, 0, 0, 0, 74, 0, 0, 0, //   G
        64, 0, 0, 0, 67, 0, 0, 0, 72, 0, 0, 0, 67, 0, 0, 0, //   C
        69, 0, 0, 0, 72, 0, 0, 0, 64, 0, 0, 0, 72, 0, 0, 0, //   Am
        65, 0, 0, 0, 69, 0, 0, 0, 62, 0, 0, 0, 69, 0, 0, 0, //   Dm
        67, 0, 0, 0, 71, 0, 0, 0, 74, 0, 0, 0, 71, 0, 0, 0, //   G
        64, 0, 0, 0, 67, 0, 0, 0, 71, 0, 0, 0, 67, 0, 0, 0, //   Em
        67, 0, 0, 0, 65, 0, 0, 0, 71, 0, 0, 0, 65, 0, 0, 0, //   G7
      ],
      bass: [
        ...REST_BAR,
        ...REST_BAR,
        ...REST_BAR,
        ...REST_BAR,
        38, 0, 0, 0, 38, 0, 0, 0, 38, 0, 0, 0, 38, 0, 0, 0, //   D2 on the beat
        43, 0, 0, 0, 43, 0, 0, 0, 43, 0, 0, 0, 43, 0, 0, 0, //   G2
        40, 0, 0, 0, 40, 0, 0, 0, 40, 0, 0, 0, 40, 0, 0, 0, //   E2
        43, 0, 43, 0, 43, 0, 43, 0, 43, 0, 43, 0, 43, 0, 43, 0, // G2 on every eighth
      ],
      perc: [...NONE, ...NONE, ...NONE, ...NONE, ...KICK, ...KICK, ...KICK, ...ROLL],
    },
    {
      // C, F, G, G7. The finale: the lead falling through the jingle's own
      // octave, the harmony doubling it an octave below, an eighth-note
      // bass and the full beat. Opens on C so the breakdown's G7 resolves.
      name: 'Bridge',
      lead: LEAD_BRIDGE,
      harmony: octaveDown(LEAD_BRIDGE),
      bass: [
        36, 0, 36, 0, 43, 0, 43, 0, 36, 0, 36, 0, 43, 0, 43, 0, //   C2 G2
        41, 0, 41, 0, 48, 0, 48, 0, 41, 0, 41, 0, 48, 0, 48, 0, //   F2 C3
        43, 0, 43, 0, 50, 0, 50, 0, 43, 0, 43, 0, 50, 0, 50, 0, //   G2 D3
        43, 0, 43, 0, 50, 0, 53, 0, 43, 0, 43, 0, 50, 0, 47, 0, //   G2 D3 F3 | G2 D3 B2
      ],
      perc: [...BEAT, ...BEAT, ...BEAT, ...ROLL],
    },
    {
      // C, Am, F, G7. The cabinet winding down: long notes, a bass note
      // every two beats, the hats falling away; turns back to the intro.
      name: 'Outro',
      lead: LEAD_OUTRO,
      bass: [
        48, 0, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0, //          C3 E2
        45, 0, 0, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, 0, 0, //          A2 E3
        41, 0, 0, 0, 0, 0, 0, 0, 48, 0, 0, 0, 0, 0, 0, 0, //          F2 C3
        43, 0, 0, 0, 47, 0, 0, 0, 50, 0, 0, 0, 53, 0, 0, 0, //        G2 B2 D3 F3
      ],
      perc: [...HATS, ...HATS, ...NONE, ...NONE],
    },
  ],
};
