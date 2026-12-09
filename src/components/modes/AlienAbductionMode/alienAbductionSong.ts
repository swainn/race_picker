/**
 * Alien Abduction's song: a slow, uneasy A-minor night sky, about 76 s before
 * it repeats. The A section's first bar is the mode's old 16-step loop (an A
 * minor line that leans on the E♭ tritone over a bass walking A E G D).
 *
 * One step is a 16th at 76 bpm (about 197 ms): 4 steps a beat, 16 a bar, one
 * bar per line below. A triangle lead swells in slowly (60 ms attack), a sine
 * bass sits in A1–E2, and a quiet sine harmony joins from A′. No drums.
 *
 * Intro 32 · A 64 · A′ 64 · B 64 · C 64 · A² 64 · Outro 32
 * = 384 steps × 0.1974 s = 75.8 s.
 */
import type { Song } from '../../../utils/music';

export const ALIEN_ABDUCTION_SONG: Song = {
  name: 'Alien Abduction night sky',
  bpm: 76,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'triangle', gain: 0.05, length: 3.2, attack: 0.06 },
    harmony: { wave: 'sine', gain: 0.025, length: 3.2, attack: 0.06 },
    bass: { wave: 'sine', gain: 0.085, length: 5, attack: 0.06 },
  },
  sections: [
    {
      // Am. The sky before anything arrives: two slow high notes, no bass.
      name: 'Intro',
      lead: [
        81, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, //     A5 E5
        75, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0, 0, 69, 0, 0, 0, //    E♭5 D5 A4
      ],
    },
    {
      // Am | Am | F | E. The old loop, then an answer; lead and bass only.
      name: 'A',
      lead: [
        69, 0, 0, 72, 0, 0, 75, 0, 74, 0, 0, 72, 0, 68, 0, 0, //  Am (the old loop)
        72, 0, 0, 76, 0, 0, 79, 0, 77, 0, 0, 76, 0, 72, 0, 0, //  Am (C E G F E C)
        77, 0, 0, 81, 0, 0, 79, 0, 77, 0, 0, 72, 0, 0, 0, 0, //   F
        76, 0, 0, 80, 0, 0, 83, 0, 81, 0, 0, 80, 0, 76, 0, 0, //  E (G♯ in the tune)
      ],
      bass: [
        33, 0, 0, 0, 40, 0, 0, 0, 31, 0, 0, 0, 38, 0, 0, 0, //    A1 E2 G1 D2 (the old bass)
        33, 0, 0, 0, 40, 0, 0, 0, 29, 0, 0, 0, 36, 0, 0, 0, //    A1 E2 F1 C2
        29, 0, 0, 0, 36, 0, 0, 0, 29, 0, 0, 0, 36, 0, 0, 0, //    F1 C2
        28, 0, 0, 0, 35, 0, 0, 0, 28, 0, 0, 0, 32, 0, 0, 0, //    E1 B1 E1 G♯1
      ],
    },
    {
      // Am | Dm | F | E. The hook's first half, then long falling notes;
      // the harmony voice joins on the off-beats.
      name: 'A′',
      lead: [
        69, 0, 0, 72, 0, 0, 75, 0, 0, 0, 0, 0, 81, 0, 0, 0, //    Am
        77, 0, 0, 0, 74, 0, 0, 0, 0, 0, 69, 0, 0, 72, 0, 0, //    Dm
        72, 0, 0, 0, 0, 0, 77, 0, 0, 0, 76, 0, 72, 0, 0, 0, //    F
        71, 0, 0, 0, 76, 0, 0, 0, 80, 0, 0, 0, 76, 0, 0, 0, //    E
      ],
      harmony: [
        0, 0, 0, 0, 60, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, //      C4 E4
        0, 0, 0, 0, 65, 0, 0, 0, 0, 0, 0, 0, 62, 0, 0, 0, //      F4 D4
        0, 0, 0, 0, 60, 0, 0, 0, 0, 0, 0, 0, 65, 0, 0, 0, //      C4 F4
        0, 0, 0, 0, 59, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, //      B3 E4
      ],
      bass: [
        33, 0, 0, 0, 40, 0, 0, 0, 33, 0, 0, 0, 40, 0, 0, 0, //    A1 E2
        38, 0, 0, 0, 33, 0, 0, 0, 38, 0, 0, 0, 41, 0, 0, 0, //    D2 A1 D2 F2
        29, 0, 0, 0, 36, 0, 0, 0, 29, 0, 0, 0, 36, 0, 0, 0, //    F1 C2
        28, 0, 0, 0, 35, 0, 0, 0, 40, 0, 0, 0, 35, 0, 0, 0, //    E1 B1 E2 B1
      ],
    },
    {
      // Dm | B♭ | E | Am. Higher and slower: long notes in the top of the
      // range over a pulse of roots and fifths; the harmony drops out.
      name: 'B',
      lead: [
        74, 0, 0, 0, 0, 0, 77, 0, 0, 0, 81, 0, 0, 0, 0, 0, //     Dm
        82, 0, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 74, 0, 0, 0, //     B♭
        80, 0, 0, 0, 76, 0, 0, 0, 83, 0, 0, 0, 80, 0, 0, 0, //    E
        81, 0, 0, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, 69, 0, //     Am
      ],
      bass: [
        38, 0, 0, 0, 45, 0, 0, 0, 38, 0, 0, 0, 45, 0, 0, 0, //    D2 A2
        34, 0, 0, 0, 41, 0, 0, 0, 34, 0, 0, 0, 41, 0, 0, 0, //    B♭1 F2
        28, 0, 0, 0, 35, 0, 0, 0, 28, 0, 0, 0, 35, 0, 0, 0, //    E1 B1
        33, 0, 0, 0, 40, 0, 0, 0, 33, 0, 0, 0, 40, 0, 0, 0, //    A1 E2
      ],
    },
    {
      // Am | Am | Dm | E. Something stirring: the tune crawls in eighths
      // around the tritone over one bass note a half-bar; a high echo
      // answers once a bar.
      name: 'C',
      lead: [
        69, 0, 70, 0, 69, 0, 68, 0, 69, 0, 72, 0, 75, 0, 74, 0, // Am (A B♭ A A♭ A C E♭ D)
        72, 0, 71, 0, 72, 0, 75, 0, 74, 0, 72, 0, 71, 0, 68, 0, // Am (C B C E♭ D C B A♭)
        74, 0, 77, 0, 76, 0, 74, 0, 72, 0, 74, 0, 69, 0, 0, 0, //  Dm
        71, 0, 74, 0, 76, 0, 80, 0, 83, 0, 80, 0, 76, 0, 0, 0, //  E
      ],
      harmony: [
        0, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, //       E5
        0, 0, 0, 0, 0, 0, 0, 0, 75, 0, 0, 0, 0, 0, 0, 0, //       E♭5
        0, 0, 0, 0, 0, 0, 0, 0, 77, 0, 0, 0, 0, 0, 0, 0, //       F5
        0, 0, 0, 0, 0, 0, 0, 0, 80, 0, 0, 0, 0, 0, 0, 0, //       G♯5
      ],
      bass: [
        33, 0, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0, //      A1 E2
        33, 0, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0, //      A1 E2
        38, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, 0, 0, //      D2 A2
        28, 0, 0, 0, 0, 0, 0, 0, 35, 0, 0, 0, 0, 0, 0, 0, //      E1 B1
      ],
    },
    {
      // Am | F | Dm | E → Am. The hook returns, then climbs higher than
      // before and settles back down on the tonic.
      name: 'A²',
      lead: [
        69, 0, 0, 72, 0, 0, 75, 0, 74, 0, 0, 72, 0, 68, 0, 0, //  Am (the old loop)
        77, 0, 0, 0, 0, 0, 81, 0, 0, 0, 84, 0, 0, 0, 81, 0, //    F
        86, 0, 0, 0, 0, 0, 0, 0, 84, 0, 81, 0, 77, 0, 0, 0, //    Dm
        83, 0, 0, 0, 80, 0, 0, 0, 76, 0, 0, 0, 69, 0, 0, 0, //    E → Am
      ],
      harmony: [
        0, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //       E4
        0, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, //       C5
        0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, //       A4
        0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, //       B4 E4
      ],
      bass: [
        33, 0, 0, 0, 40, 0, 0, 0, 31, 0, 0, 0, 38, 0, 0, 0, //    A1 E2 G1 D2
        29, 0, 0, 0, 36, 0, 0, 0, 41, 0, 0, 0, 36, 0, 0, 0, //    F1 C2 F2 C2
        38, 0, 0, 0, 33, 0, 0, 0, 38, 0, 0, 0, 45, 0, 0, 0, //    D2 A1 D2 A2
        28, 0, 0, 0, 35, 0, 0, 0, 33, 0, 0, 0, 0, 0, 0, 0, //     E1 B1 A1
      ],
    },
    {
      // Am. The beam fades: two slow notes, one bass note, then back to the sky.
      name: 'Outro',
      lead: [
        69, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, //      A4 C5
        75, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, //      E♭5 A4
      ],
      bass: [
        33, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //       A1
        40, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //       E2
      ],
    },
  ],
};
