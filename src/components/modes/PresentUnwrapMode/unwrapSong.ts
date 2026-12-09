/**
 * Present Unwrap's song: a G major music-box tune for opening presents, about
 * 67 s before it repeats. The A section's first bar is the mode's old 8-step
 * vamp (G B D B A C E C, played as triangle notes with a sine bass every four
 * steps).
 *
 * One step is 300 ms (the old loop's beat): 2 steps a beat, 8 steps a bar,
 * one bar per line below. A triangle plays the tune in G4-G6 (the old
 * loop's G4-E5 register to start), a quiet sine holds chord tones underneath
 * where there is one, a sine bass sits in G2-E4, and soft hats tick where noted.
 * The song moves through Em and D major rather than staying home, and has
 * a stripped-bare breakdown before the tune returns.
 *
 * Intro 16 · A 32 · B 32 · A' 32 · C 32 · Breakdown 16 · A2 32 · Outro 32
 * = 224 steps x 0.3 s = 67.2 s.
 */
import type { Song } from '../../../utils/music';

export const UNWRAP_SONG: Song = {
  name: 'Present Unwrap music box',
  bpm: 60 / (0.3 * 2), // 100: 300 ms a step, 2 steps a beat
  stepsPerBeat: 2,
  voices: {
    lead: { wave: 'triangle', gain: 0.05, length: 1, attack: 0.01 },
    harmony: { wave: 'sine', gain: 0.03, length: 2.5, attack: 0.02 },
    bass: { wave: 'sine', gain: 0.05, length: 1.67, attack: 0.01 },
  },
  percGain: 0.025,
  sections: [
    {
      // G, D. The box winding up: a few notes over a slow bass.
      name: 'Intro',
      lead: [
        0, 0, 0, 74, 0, 0, 71, 0, //   G   (a late D, then B)
        69, 0, 0, 0, 67, 0, 0, 0, //   D   (down to G)
      ],
      bass: [
        55, 0, 0, 0, 55, 0, 0, 0, //    G3
        62, 0, 0, 0, 57, 0, 0, 0, //    D4 A3
      ],
    },
    {
      // G | Am, Em | C, Am | D, G. The old vamp, then an answer that
      // climbs to a high F# before settling. Lead and bass only.
      name: 'A',
      lead: [
        67, 71, 74, 71, 69, 72, 76, 72, // G | Am   (the old loop)
        71, 74, 76, 74, 72, 76, 79, 76, // Em | C
        69, 72, 76, 81, 78, 74, 72, 69, // Am | D   (up to the top, then down)
        71, 74, 71, 67, 67, 0, 0, 0, //    G
      ],
      bass: [
        55, 0, 0, 0, 57, 0, 0, 0, //   G3 A3   (the old loop's bass)
        52, 0, 0, 0, 60, 0, 0, 0, //   E3 C4
        57, 0, 0, 0, 62, 0, 0, 0, //   A3 D4
        55, 0, 0, 0, 55, 0, 0, 0, //   G3 G3
      ],
    },
    {
      // Em, C, D, B7. A 3+3+2 lilt in thirds, the bass moving every two
      // steps and a hat on each lilt.
      name: 'B',
      lead: [
        79, 0, 0, 76, 0, 0, 71, 0, //   Em
        79, 0, 0, 76, 0, 0, 72, 0, //   C
        78, 0, 0, 74, 0, 0, 69, 0, //   D
        71, 0, 0, 75, 0, 0, 78, 0, //   B7
      ],
      harmony: [
        76, 0, 0, 71, 0, 0, 67, 0,
        72, 0, 0, 67, 0, 0, 64, 0,
        74, 0, 0, 69, 0, 0, 66, 0,
        66, 0, 0, 71, 0, 0, 69, 0,
      ],
      bass: [
        52, 0, 59, 0, 55, 0, 59, 0, //  E3 B3 G3 B3
        48, 0, 55, 0, 52, 0, 55, 0, //  C3 G3 E3 G3
        50, 0, 57, 0, 54, 0, 57, 0, //  D3 A3 F#3 A3
        47, 0, 54, 0, 59, 0, 54, 0, //  B2 F#3 B3 F#3
      ],
      perc: [
        1, 0, 0, 1, 0, 0, 1, 0,
        1, 0, 0, 1, 0, 0, 1, 0,
        1, 0, 0, 1, 0, 0, 1, 0,
        1, 0, 0, 1, 0, 0, 1, 0,
      ],
    },
    {
      // G | Am, Em, C, D. The hook again, then a sway between the chord
      // tones and a rising close; hats on beats 2 and 4.
      name: "A'",
      lead: [
        67, 71, 74, 71, 69, 72, 76, 72, // G | Am   (the old loop again)
        76, 79, 76, 71, 74, 71, 67, 71, // Em       (swaying)
        72, 76, 79, 76, 74, 72, 71, 0, //  C
        74, 0, 78, 0, 81, 0, 78, 0, //     D        (open for the next part)
      ],
      bass: [
        55, 0, 0, 0, 57, 0, 0, 0, //   G3 A3
        52, 0, 0, 0, 59, 0, 0, 0, //   E3 B3
        60, 0, 0, 0, 64, 0, 0, 0, //   C4 E4
        62, 0, 0, 0, 57, 0, 0, 0, //   D4 A3
      ],
      perc: [
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
      ],
    },
    {
      // D, A, Bm, G | A. A bright run in D major over a walking bass, with
      // slow held chord tones underneath.
      name: 'C',
      lead: [
        74, 78, 81, 78, 74, 78, 81, 86, // D
        85, 0, 81, 0, 76, 0, 81, 0, //     A
        83, 78, 74, 78, 74, 78, 83, 0, //  Bm
        79, 0, 83, 0, 81, 0, 85, 0, //     G | A
      ],
      harmony: [
        66, 0, 0, 0, 69, 0, 0, 0,
        64, 0, 0, 0, 61, 0, 0, 0,
        66, 0, 0, 0, 62, 0, 0, 0,
        62, 0, 0, 0, 64, 0, 0, 0,
      ],
      bass: [
        62, 0, 57, 0, 54, 0, 57, 0, //  D4 A3 F#3 A3
        57, 0, 52, 0, 57, 0, 61, 0, //  A3 E3 A3 C#4
        59, 0, 54, 0, 50, 0, 54, 0, //  B3 F#3 D3 F#3
        55, 0, 59, 0, 57, 0, 61, 0, //  G3 B3 A3 C#4
      ],
      perc: [
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
        1, 0, 1, 0, 1, 0, 1, 0,
      ],
    },
    {
      // G, D. The box almost stopped: a few high notes, no bass, no hats.
      name: 'Breakdown',
      lead: [
        91, 0, 0, 0, 86, 0, 0, 0, //    G
        83, 0, 79, 0, 74, 0, 0, 0, //    D
      ],
    },
    {
      // G | Am, then three new bars. The hook returns with a pedal of
      // chord tones under it and the bass jumping an octave to close.
      name: 'A2',
      lead: [
        67, 71, 74, 71, 69, 72, 76, 72, // G | Am   (the old loop)
        79, 76, 74, 71, 76, 74, 71, 67, // Em       (falling)
        72, 76, 79, 84, 81, 76, 72, 69, // C | Am   (leaping to the top)
        71, 0, 74, 0, 79, 0, 0, 0, //     G        (a full close)
      ],
      harmony: [
        59, 0, 0, 0, 60, 0, 0, 0,
        59, 0, 0, 0, 55, 0, 0, 0,
        64, 0, 0, 0, 64, 0, 0, 0,
        62, 0, 0, 0, 59, 0, 0, 0,
      ],
      bass: [
        55, 0, 0, 0, 57, 0, 0, 0,   // G3 A3
        52, 0, 0, 0, 59, 0, 0, 0,   // E3 B3
        60, 0, 0, 0, 57, 0, 0, 0,   // C4 A3
        55, 0, 62, 0, 55, 0, 0, 0,  // G3 D4 G3
      ],
      perc: [
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 1, 0, 0, 0, 0, 0,
      ],
    },
    {
      // G, C, Am | D, G. A winding-down box: repeated notes spreading out,
      // the bass dropping to a low G first, then going quiet.
      name: 'Outro',
      lead: [
        79, 79, 0, 79, 0, 0, 74, 0, //   G   (repeated notes)
        76, 0, 76, 0, 0, 72, 0, 0, //     C
        72, 0, 0, 69, 0, 0, 0, 66, //     Am | D
        67, 0, 0, 0, 0, 0, 0, 0, //       G   (a last note)
      ],
      bass: [
        43, 0, 0, 0, 55, 0, 0, 0,   // G2 G3
        48, 0, 0, 0, 55, 0, 0, 0,   // C3 G3
        57, 0, 0, 0, 0, 0, 50, 0,   // A3 D3
        55, 0, 0, 0, 0, 0, 0, 0,    // G3
      ],
      perc: [
        0, 0, 1, 0, 0, 0, 1, 0,
        0, 0, 0, 0, 1, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
      ],
    },
  ],
};
