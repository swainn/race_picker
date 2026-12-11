/**
 * Galaxy Alley's song: an alien cantina in A minor at 158 bpm, about 64 s
 * before it repeats. The A section's first bar is the old galaxy loop, note
 * for note (A, A, C, D, E flat, D, C over a bass on A and E, then E and B,
 * then G and D).
 *
 * One step is a 16th (95 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in A4 to A5 (the peak is five semitones above
 * the old top note) over a triangle bass in E2 to A3. A harmony voice (the
 * same square wave at half the lead's gain) answers in B, the Bridge and
 * twice in A2. Every note is a short blip. Percussion is hats with kicks and
 * snares; the Bridge has off-beat hats and no kick until its last bar.
 *
 * Intro 4 bars · A 8 · Bridge 4 · B 8 · C 6 · A² 8 · Outro 4
 * = 42 bars = 672 steps × 0.09494 s = 63.8 s.
 */
import type { PercHit, Song } from '../../../../../utils/music';

/** Silence. */
const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** Kicks on 0, 12; hats on 6. */
const KICKS: PercHit[] = [3, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 3, 0, 0, 0];
/** Kicks on 0, 8; hats on 4, 12, 14. */
const TICK: PercHit[] = [3, 0, 0, 0, 1, 0, 0, 0, 3, 0, 0, 0, 1, 0, 1, 0];
/** Kicks on 0, 8; snares on 14; hats on 5, 13. */
const INFILL: PercHit[] = [3, 0, 0, 0, 0, 1, 0, 0, 3, 0, 0, 0, 0, 1, 2, 0];
/** Kicks on 0, 7; snares on 8, 9; hats on 2, 4, 6, 10, 12, 13, 14. */
const SWAG: PercHit[] = [3, 0, 1, 0, 1, 0, 1, 3, 2, 2, 1, 0, 1, 1, 1, 0];
/** Kicks on 0, 8; snares on 6, 12, 14, 15; hats on 2, 4, 10. */
const SWAGFILL: PercHit[] = [3, 0, 1, 0, 1, 0, 2, 0, 3, 0, 1, 0, 2, 0, 2, 2];
/** Kicks on 0; snares on 8; hats on 3, 6, 11, 13, 14. */
const HONK: PercHit[] = [3, 0, 0, 1, 0, 0, 1, 0, 2, 0, 0, 1, 0, 1, 1, 0];
/** Kicks on 0; snares on 8; hats on 3, 6, 11, 13, 14, 15. */
const HONKB: PercHit[] = [3, 0, 0, 1, 0, 0, 1, 0, 2, 0, 0, 1, 0, 1, 1, 1];
/** Kicks on 8; snares on 9; hats on 0, 2, 4, 6, 7, 10, 12, 14, 15. */
const SHUFFLE: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 1, 3, 2, 1, 0, 1, 0, 1, 1];
/** Hats on 1, 3, 5, 7, 9, 11, 13, 15. */
const OFFHAT: PercHit[] = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1];
/** Kicks on 12; snares on 14, 15; hats on 1, 3, 5, 7, 9, 11. */
const OFFEND: PercHit[] = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 3, 0, 2, 2];
/** Kicks on 0, 4, 8, 12; snares on 3, 6, 11, 14, 15; hats on 1, 2, 5, 7, 9, 10, 13. */
const FRENZY: PercHit[] = [3, 1, 1, 2, 3, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 2];
/** Kicks on 0, 4, 8; snares on 3, 6, 11, 12, 14, 15; hats on 1, 2, 5, 7, 9, 10, 13. */
const FRENZYB: PercHit[] = [3, 1, 1, 2, 3, 1, 2, 1, 3, 1, 1, 2, 2, 1, 2, 2];
/** Kicks on 0; snares on 14; hats on 2, 8, 12. */
const COOLDOWN: PercHit[] = [3, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 2, 0];
/** Kicks on 0; snares on 14; hats on 7, 10. */
const OUTR1: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 2, 0];
/** Kicks on 8; hats on 2. */
const OUTR2: PercHit[] = [0, 0, 1, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0];
/** Kicks on 0. */
const OUTR3: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

export const GALAXY_ALLEY_SONG: Song = {
  name: 'Galaxy Alley cantina',
  bpm: 158,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.05, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.025, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Am Dm Am E: two honks and a fanfare; the bass sits on A, D and E; kicks and then hats arrive.
      name: 'Intro',
      lead: [
        69, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, //   Am
        0, 0, 0, 0, 74, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, //   Dm
        69, 0, 69, 0, 72, 0, 0, 0, 76, 0, 0, 74, 0, 0, 0, 0, //   Am
        76, 0, 0, 0, 74, 0, 71, 0, 69, 0, 0, 0, 0, 0, 0, 0, //   E
      ],
      bass: [
        45, 0, 0, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, //   Am
        50, 0, 0, 0, 0, 0, 50, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Dm
        45, 0, 0, 45, 0, 0, 0, 0, 45, 0, 0, 0, 52, 0, 0, 0, //   Am
        40, 0, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, 0, 0, 0, //   E
      ],
      perc: [...NONE, ...KICKS, ...TICK, ...INFILL],
    },
    {
      // Am Em G | Am | Dm | E | Am | F E | Dm Am | E: the old loop, then a honking blues riff; a new bass figure every bar.
      name: 'A',
      lead: [
        69, 69, 72, 74, 75, 0, 74, 72, 69, 0, 69, 72, 76, 75, 74, 72, //   Am Em G (the old loop)
        76, 0, 0, 74, 0, 72, 0, 0, 69, 0, 0, 72, 0, 0, 74, 75, //   Am
        74, 0, 0, 77, 0, 0, 76, 0, 74, 0, 0, 0, 69, 0, 0, 0, //   Dm
        76, 0, 71, 0, 0, 80, 0, 76, 0, 0, 74, 0, 71, 0, 0, 0, //   E
        69, 72, 0, 74, 75, 0, 74, 0, 72, 0, 69, 0, 0, 0, 76, 0, //   Am
        77, 0, 0, 76, 0, 72, 0, 0, 69, 0, 0, 77, 0, 0, 76, 0, //   F E
        74, 0, 77, 0, 0, 74, 0, 77, 0, 76, 0, 72, 0, 69, 0, 0, //   Dm Am
        76, 0, 74, 0, 72, 0, 71, 0, 69, 0, 0, 0, 0, 0, 75, 0, //   E
      ],
      bass: [
        45, 0, 52, 0, 45, 0, 52, 0, 40, 0, 47, 0, 43, 0, 50, 0, //   Am Em G (the old loop)
        45, 0, 0, 0, 45, 0, 52, 0, 0, 0, 45, 0, 0, 52, 0, 0, //   Am
        50, 0, 0, 50, 0, 45, 0, 0, 0, 0, 50, 0, 0, 53, 0, 0, //   Dm
        40, 0, 40, 0, 0, 0, 47, 0, 0, 52, 0, 0, 0, 44, 0, 0, //   E
        45, 0, 0, 0, 0, 45, 0, 48, 0, 0, 45, 0, 0, 0, 52, 0, //   Am
        41, 0, 0, 0, 48, 0, 41, 0, 0, 40, 0, 47, 0, 0, 0, 52, //   F E
        50, 0, 0, 50, 0, 45, 0, 0, 50, 0, 0, 53, 0, 0, 45, 0, //   Dm Am
        40, 0, 0, 40, 0, 0, 47, 0, 52, 0, 47, 0, 44, 0, 47, 0, //   E
      ],
      perc: [...SWAG, ...SWAG, ...SWAG, ...SWAG, ...SWAG, ...SWAG, ...SWAG, ...SWAGFILL],
    },
    {
      // Am F E E: a call and its echo; the lead plays three notes (four in the last bar) in the first half of each bar and the harmony voice answers with the same notes in the second; a bass that ticks on the root and its fifth; off-beat hats and no kick until the last bar.
      name: 'Bridge',
      lead: [
        69, 0, 72, 0, 76, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Am
        77, 0, 69, 0, 72, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   F
        80, 0, 71, 0, 76, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   E
        76, 0, 74, 0, 71, 0, 74, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   E
      ],
      harmony: [
        0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 72, 0, 76, 0, 0, 0, //   Am
        0, 0, 0, 0, 0, 0, 0, 0, 77, 0, 69, 0, 72, 0, 0, 0, //   F
        0, 0, 0, 0, 0, 0, 0, 0, 80, 0, 71, 0, 76, 0, 0, 0, //   E
        0, 0, 0, 0, 0, 0, 0, 0, 76, 0, 74, 0, 71, 0, 74, 0, //   E
      ],
      bass: [
        45, 0, 45, 0, 0, 0, 45, 0, 45, 0, 45, 0, 0, 0, 0, 0, //   Am
        41, 0, 0, 0, 41, 0, 41, 0, 48, 0, 0, 48, 0, 0, 0, 0, //   F
        40, 0, 40, 0, 0, 47, 0, 0, 40, 0, 0, 0, 0, 40, 0, 0, //   E
        40, 0, 40, 0, 0, 0, 40, 0, 47, 0, 47, 0, 0, 0, 0, 0, //   E
      ],
      perc: [...OFFHAT, ...OFFHAT, ...OFFHAT, ...OFFEND],
    },
    {
      // Am Am Dm Dm E E F E: the lead answers on the off-beats; the harmony voice shadows every lead note 3 to 5 semitones below (7 below once, in bar 4); the bass plays chord tones in syncopated figures.
      name: 'B',
      lead: [
        0, 0, 72, 0, 0, 72, 0, 76, 0, 0, 79, 0, 76, 0, 72, 0, //   Am
        0, 0, 69, 0, 0, 72, 0, 69, 0, 0, 76, 0, 74, 0, 72, 0, //   Am
        0, 0, 74, 0, 0, 77, 0, 74, 0, 0, 79, 0, 77, 0, 74, 0, //   Dm
        0, 0, 77, 0, 76, 0, 0, 74, 0, 0, 72, 0, 0, 74, 0, 0, //   Dm
        0, 0, 71, 0, 0, 76, 0, 80, 0, 0, 76, 0, 71, 0, 0, 0, //   E
        0, 0, 80, 0, 0, 76, 0, 0, 74, 0, 0, 71, 0, 74, 0, 0, //   E
        0, 0, 69, 0, 0, 72, 0, 77, 0, 0, 76, 0, 72, 0, 69, 0, //   F
        0, 0, 76, 0, 0, 74, 0, 72, 0, 0, 71, 0, 76, 0, 74, 0, //   E
      ],
      harmony: [
        0, 0, 69, 0, 0, 69, 0, 72, 0, 0, 76, 0, 72, 0, 69, 0, //   Am
        0, 0, 64, 0, 0, 69, 0, 64, 0, 0, 72, 0, 69, 0, 69, 0, //   Am
        0, 0, 69, 0, 0, 74, 0, 69, 0, 0, 74, 0, 74, 0, 69, 0, //   Dm
        0, 0, 74, 0, 69, 0, 0, 69, 0, 0, 69, 0, 0, 69, 0, 0, //   Dm
        0, 0, 68, 0, 0, 71, 0, 76, 0, 0, 71, 0, 68, 0, 0, 0, //   E
        0, 0, 76, 0, 0, 71, 0, 0, 71, 0, 0, 68, 0, 71, 0, 0, //   E
        0, 0, 65, 0, 0, 69, 0, 72, 0, 0, 72, 0, 69, 0, 65, 0, //   F
        0, 0, 71, 0, 0, 71, 0, 68, 0, 0, 68, 0, 71, 0, 71, 0, //   E
      ],
      bass: [
        45, 0, 0, 45, 0, 0, 48, 0, 0, 52, 0, 0, 0, 48, 0, 0, //   Am
        45, 0, 0, 0, 0, 52, 0, 0, 55, 0, 0, 52, 0, 0, 0, 45, //   Am
        50, 0, 0, 50, 0, 0, 53, 0, 0, 0, 45, 0, 0, 50, 0, 0, //   Dm
        50, 0, 0, 0, 45, 0, 0, 50, 0, 48, 0, 0, 0, 0, 45, 0, //   Dm
        40, 0, 0, 40, 0, 0, 44, 0, 0, 47, 0, 0, 52, 0, 0, 0, //   E
        40, 0, 0, 0, 0, 47, 0, 0, 52, 0, 0, 50, 0, 0, 47, 0, //   E
        41, 0, 0, 0, 41, 0, 45, 0, 0, 0, 48, 0, 45, 0, 0, 41, //   F
        40, 0, 0, 0, 0, 44, 0, 47, 0, 0, 0, 52, 0, 0, 44, 0, //   E
      ],
      perc: [...HONK, ...HONK, ...HONK, ...HONK, ...HONK, ...HONK, ...HONK, ...HONKB],
    },
    {
      // Am F G E | Dm E | Am: the climax; sixteenth runs and leaps to the high A; the bass arpeggiates the root, third, fifth and octave; a frenzy of drums.
      name: 'C',
      lead: [
        69, 72, 76, 81, 0, 76, 72, 0, 69, 72, 76, 79, 0, 76, 0, 0, //   Am
        77, 0, 81, 0, 77, 72, 0, 0, 77, 69, 72, 77, 0, 72, 69, 0, //   F
        79, 0, 74, 79, 0, 71, 74, 0, 79, 0, 77, 0, 74, 0, 71, 0, //   G
        76, 80, 76, 0, 74, 0, 71, 0, 80, 0, 76, 74, 71, 0, 74, 0, //   E
        74, 77, 81, 0, 77, 74, 0, 0, 76, 80, 0, 76, 0, 74, 71, 0, //   Dm E
        81, 0, 76, 0, 72, 0, 69, 0, 76, 0, 74, 0, 72, 0, 69, 0, //   Am
      ],
      bass: [
        45, 0, 45, 48, 0, 52, 0, 0, 45, 0, 48, 0, 57, 0, 52, 0, //   Am
        41, 0, 41, 0, 45, 0, 0, 48, 0, 0, 53, 0, 48, 0, 45, 0, //   F
        43, 0, 0, 43, 0, 47, 0, 50, 55, 0, 0, 50, 0, 0, 47, 0, //   G
        40, 0, 44, 0, 47, 0, 0, 52, 0, 47, 0, 44, 40, 0, 0, 0, //   E
        50, 0, 53, 0, 45, 0, 50, 0, 40, 0, 0, 44, 47, 0, 52, 0, //   Dm E
        45, 0, 0, 52, 45, 0, 0, 57, 0, 52, 0, 0, 45, 0, 52, 0, //   Am
      ],
      perc: [...FRENZY, ...FRENZY, ...FRENZY, ...FRENZY, ...FRENZY, ...FRENZYB],
    },
    {
      // Am Em G | Am | Dm | E | Am | F E | Dm Am | E: the old loop again, then new lines; the harmony voice drops in twice, as a two-blip echo on steps 4 and 7.
      name: 'A²',
      lead: [
        69, 69, 72, 74, 75, 0, 74, 72, 69, 0, 69, 72, 76, 75, 74, 72, //   Am Em G (the old loop)
        69, 0, 0, 0, 72, 0, 76, 0, 0, 0, 0, 0, 81, 0, 76, 0, //   Am
        0, 74, 0, 0, 0, 77, 0, 0, 0, 74, 0, 0, 72, 0, 69, 0, //   Dm
        76, 0, 0, 0, 0, 0, 71, 0, 80, 0, 0, 76, 0, 0, 74, 0, //   E
        69, 0, 72, 0, 76, 0, 0, 0, 74, 0, 72, 0, 0, 0, 69, 0, //   Am
        77, 0, 69, 0, 72, 0, 77, 0, 0, 0, 76, 0, 71, 0, 76, 0, //   F E
        74, 0, 0, 77, 0, 0, 69, 0, 0, 76, 0, 0, 72, 0, 0, 69, //   Dm Am
        76, 0, 74, 0, 0, 0, 71, 0, 80, 0, 0, 0, 76, 0, 0, 0, //   E
      ],
      harmony: [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Am Em G (the old loop)
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Am
        0, 0, 0, 0, 69, 0, 0, 65, 0, 0, 0, 0, 0, 0, 0, 0, //   Dm
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   E
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Am
        0, 0, 0, 0, 69, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 0, //   F E
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Dm Am
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   E
      ],
      bass: [
        45, 0, 52, 0, 45, 0, 52, 0, 40, 0, 47, 0, 43, 0, 50, 0, //   Am Em G (the old loop)
        45, 0, 0, 45, 0, 0, 0, 52, 0, 0, 0, 45, 0, 52, 0, 0, //   Am
        50, 0, 50, 0, 0, 0, 53, 0, 0, 50, 0, 0, 50, 0, 0, 45, //   Dm
        40, 0, 0, 0, 44, 0, 0, 47, 0, 0, 52, 0, 0, 47, 0, 0, //   E
        45, 0, 0, 45, 0, 52, 0, 0, 0, 0, 52, 0, 45, 0, 0, 0, //   Am
        41, 0, 0, 0, 48, 0, 0, 41, 0, 0, 40, 0, 0, 47, 0, 40, //   F E
        50, 0, 0, 50, 0, 0, 45, 0, 0, 45, 0, 0, 52, 0, 0, 45, //   Dm Am
        40, 0, 0, 0, 40, 0, 0, 0, 47, 0, 0, 0, 44, 0, 0, 0, //   E
      ],
      perc: [...SHUFFLE, ...SHUFFLE, ...SHUFFLE, ...SHUFFLE, ...SHUFFLE, ...SHUFFLE, ...SHUFFLE, ...COOLDOWN],
    },
    {
      // Am Dm E Am: the cantina fades; a few blips, a bass note or two, and one last A.
      name: 'Outro',
      lead: [
        69, 0, 0, 72, 0, 0, 76, 0, 0, 0, 0, 0, 74, 0, 0, 0, //   Am
        74, 0, 0, 0, 0, 0, 77, 0, 0, 0, 0, 0, 69, 0, 0, 0, //   Dm
        0, 0, 76, 0, 0, 0, 0, 0, 0, 0, 80, 0, 0, 0, 0, 0, //   E
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 0, 0, 0, //   Am
      ],
      bass: [
        45, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, 45, 0, 0, 0, //   Am
        50, 0, 0, 0, 0, 0, 0, 0, 0, 0, 45, 0, 0, 0, 0, 0, //   Dm
        40, 0, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0, //   E
        45, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Am
      ],
      perc: [...OUTR1, ...OUTR2, ...NONE, ...OUTR3],
    },
  ],
};
