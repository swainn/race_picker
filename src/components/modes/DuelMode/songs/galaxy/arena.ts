/**
 * Galaxy Arena's song: a stern imperial parade in C minor at 112 bpm, about
 * 73 s before it repeats. The A section's first bar is the old galaxy loop,
 * note for note (C, C, E flat, D, C, A flat, G over a bass that stamps on C,
 * A flat and G).
 *
 * One step is a 16th (134 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in G4 to A flat 5 (the peak is five semitones
 * above the old top note) over a triangle bass in G1 to F2. A harmony voice
 * (the same square wave at half the lead's gain) joins in B and twice in A2.
 * Every note is a short blip. Percussion is hats with kicks and snares; the
 * Bridge is a snare line with no bass for its first two bars.
 *
 * A 8 · B 8 · C 6 · Bridge 4 · A² 6 · Outro 2
 * = 34 bars = 544 steps × 0.13393 s = 72.9 s.
 */
import type { PercHit, Song } from '../../../../../utils/music';

/** Kicks on 0, 8; snares on 4, 12; hats on 3, 6, 11, 14. */
const PARADE: PercHit[] = [3, 0, 0, 1, 2, 0, 1, 0, 3, 0, 0, 1, 2, 0, 1, 0];
/** Kicks on 0, 8; snares on 4, 12; hats on 1, 6, 7, 11, 14, 15. */
const PARADEB: PercHit[] = [3, 1, 0, 0, 2, 0, 1, 1, 3, 0, 0, 1, 2, 0, 1, 1];
/** Kicks on 0, 8; snares on 4, 12, 13, 15; hats on 3, 6, 11, 14. */
const PARADEC: PercHit[] = [3, 0, 0, 1, 2, 0, 1, 0, 3, 0, 0, 1, 2, 2, 1, 2];
/** Kicks on 0, 8; snares on 7, 13, 15; hats on 3, 6, 11, 14. */
const PUMP: PercHit[] = [3, 0, 0, 1, 0, 0, 1, 2, 3, 0, 0, 1, 0, 2, 1, 2];
/** Kicks on 0, 8; snares on 7, 13, 14, 15; hats on 3, 6, 11. */
const PUMPB: PercHit[] = [3, 0, 0, 1, 0, 0, 1, 2, 3, 0, 0, 1, 0, 2, 2, 2];
/** Kicks on 0, 8; snares on 6, 12, 15; hats on 2, 3, 7, 10, 11, 14. */
const STORM: PercHit[] = [3, 0, 1, 1, 0, 0, 2, 1, 3, 0, 1, 1, 2, 0, 1, 2];
/** Kicks on 0, 8; snares on 6, 12, 15; hats on 2, 3, 7, 10, 11, 13, 14. */
const STORMB: PercHit[] = [3, 0, 1, 1, 0, 0, 2, 1, 3, 0, 1, 1, 2, 1, 1, 2];
/** Kicks on 0; snares on 9; hats on 13. */
const TOLL: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0];
/** Snares on 0, 1, 4, 5, 8, 9, 12, 13; hats on 3, 7, 11, 15. */
const DRUM1: PercHit[] = [2, 2, 0, 1, 2, 2, 0, 1, 2, 2, 0, 1, 2, 2, 0, 1];
/** Snares on 0, 1, 4, 5, 8, 9, 12, 13, 15; hats on 3, 7, 11. */
const DRUM2: PercHit[] = [2, 2, 0, 1, 2, 2, 0, 1, 2, 2, 0, 1, 2, 2, 0, 2];
/** Snares on 0, 1, 4, 5, 8, 9, 12, 13, 15; hats on 2, 6, 10, 14. */
const DRUM3: PercHit[] = [2, 2, 1, 0, 2, 2, 1, 0, 2, 2, 1, 0, 2, 2, 1, 2];
/** Kicks on 0, 8; snares on 7, 12, 13, 14, 15; hats on 2, 6, 11. */
const ROLL: PercHit[] = [3, 0, 1, 0, 0, 0, 1, 2, 3, 0, 0, 1, 2, 2, 2, 2];
/** Kicks on 0; snares on 5, 10; hats on 14. */
const CLOSE1: PercHit[] = [3, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0];

export const GALAXY_ARENA_SONG: Song = {
  name: 'Galaxy Arena parade',
  bpm: 112,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.062, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.031, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Cm Ab G | Cm | Fm | G | Cm | Ab Bb | Fm G | Cm: the old march, then a stern minor tune answered by a stomping bass; a new bass figure every bar.
      name: 'A',
      lead: [
        72, 0, 72, 0, 75, 0, 74, 0, 72, 0, 68, 0, 67, 0, 0, 0, //   Cm Ab G (the old loop)
        67, 0, 72, 0, 0, 0, 75, 0, 0, 72, 0, 0, 0, 74, 0, 0, //   Cm
        77, 0, 0, 0, 75, 0, 74, 0, 72, 0, 0, 70, 0, 0, 68, 0, //   Fm
        74, 0, 74, 0, 71, 0, 0, 67, 0, 0, 71, 0, 74, 0, 0, 0, //   G
        72, 0, 0, 75, 0, 0, 79, 0, 75, 0, 0, 0, 72, 0, 67, 0, //   Cm
        68, 0, 0, 72, 0, 75, 0, 0, 70, 0, 0, 74, 0, 0, 77, 0, //   Ab Bb
        77, 0, 0, 75, 0, 74, 0, 0, 74, 0, 71, 0, 0, 67, 0, 0, //   Fm G
        72, 0, 0, 0, 75, 0, 0, 0, 74, 0, 0, 0, 71, 0, 0, 0, //   Cm
      ],
      bass: [
        36, 36, 0, 36, 36, 36, 0, 36, 32, 32, 0, 32, 31, 31, 0, 31, //   Cm Ab G (the old loop)
        36, 0, 0, 36, 0, 0, 39, 0, 0, 0, 36, 0, 0, 31, 0, 0, //   Cm
        41, 0, 0, 41, 0, 0, 0, 36, 0, 0, 32, 0, 0, 41, 0, 0, //   Fm
        31, 0, 31, 0, 0, 0, 38, 0, 0, 31, 0, 0, 35, 0, 0, 0, //   G
        36, 0, 0, 0, 36, 0, 0, 31, 0, 0, 36, 36, 0, 0, 39, 0, //   Cm
        32, 0, 0, 32, 0, 0, 39, 0, 34, 0, 0, 0, 34, 0, 41, 0, //   Ab Bb
        41, 0, 0, 0, 41, 0, 36, 0, 31, 0, 0, 0, 31, 0, 38, 0, //   Fm G
        36, 0, 0, 0, 0, 0, 36, 0, 31, 0, 0, 0, 31, 0, 0, 31, //   Cm
      ],
      perc: [...PARADE, ...PARADE, ...PARADE, ...PARADE, ...PARADE, ...PARADE, ...PARADE, ...PARADEC],
    },
    {
      // Cm Eb Fm G | Cm Ab Bb G: the tune climbs in leaps and falls back; a three-note figure from the harmony voice late in each bar (rising, falling or turning); a syncopated bass on the root, fifth and third of each chord.
      name: 'B',
      lead: [
        67, 0, 72, 0, 0, 0, 67, 0, 72, 0, 75, 0, 0, 0, 79, 0, //   Cm
        75, 0, 0, 0, 79, 0, 70, 0, 0, 0, 75, 0, 74, 0, 72, 0, //   Eb
        77, 0, 0, 68, 0, 0, 72, 0, 77, 0, 0, 0, 75, 0, 74, 0, //   Fm
        74, 0, 0, 0, 67, 0, 71, 0, 74, 0, 0, 0, 77, 0, 0, 0, //   G
        79, 0, 0, 75, 0, 72, 0, 67, 0, 0, 72, 0, 75, 0, 74, 0, //   Cm
        68, 0, 0, 72, 0, 0, 75, 0, 0, 0, 68, 0, 72, 0, 0, 0, //   Ab
        70, 0, 74, 0, 0, 77, 0, 70, 0, 0, 0, 74, 0, 0, 77, 0, //   Bb
        67, 0, 71, 0, 74, 0, 0, 79, 0, 0, 77, 0, 74, 0, 71, 0, //   G
      ],
      harmony: [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 67, 72, 75, 0, 0, 0, //   Cm
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 70, 75, 67, 0, //   Eb
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 72, 68, 80, 0, 0, //   Fm
        0, 0, 0, 0, 0, 0, 0, 0, 0, 79, 71, 74, 0, 0, 0, 0, //   G
        0, 0, 0, 0, 0, 0, 0, 0, 0, 67, 75, 72, 0, 0, 0, 0, //   Cm
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 75, 80, 72, 0, 0, 0, //   Ab
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 77, 70, 74, 0, //   Bb
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 74, 71, 79, 0, 0, //   G
      ],
      bass: [
        36, 0, 0, 31, 0, 0, 36, 0, 0, 39, 0, 0, 31, 0, 36, 0, //   Cm
        39, 0, 0, 34, 0, 0, 0, 39, 0, 34, 0, 0, 0, 39, 0, 0, //   Eb
        41, 0, 0, 36, 0, 0, 41, 0, 32, 0, 0, 36, 0, 0, 0, 41, //   Fm
        31, 0, 38, 0, 0, 0, 31, 0, 0, 0, 35, 0, 0, 31, 0, 38, //   G
        36, 0, 0, 0, 31, 0, 36, 0, 0, 0, 39, 0, 0, 36, 0, 0, //   Cm
        32, 0, 39, 0, 0, 32, 0, 0, 32, 0, 0, 36, 0, 0, 32, 0, //   Ab
        34, 0, 0, 0, 41, 0, 0, 34, 0, 38, 0, 0, 0, 41, 0, 34, //   Bb
        31, 0, 0, 0, 38, 0, 0, 31, 0, 35, 0, 0, 31, 0, 38, 0, //   G
      ],
      perc: [...PUMP, ...PUMP, ...PUMP, ...PUMP, ...PUMP, ...PUMP, ...PUMP, ...PUMPB],
    },
    {
      // Fm Bb Eb Ab | G | Cm: the climax; the tune leaps in arpeggios to the high A flat as the chords fall by fifths; a stomping bass in a new shape every bar; a storm of drums.
      name: 'C',
      lead: [
        72, 77, 80, 0, 77, 72, 0, 0, 68, 72, 77, 0, 80, 0, 0, 0, //   Fm
        77, 0, 74, 70, 0, 77, 0, 0, 74, 0, 70, 0, 77, 0, 74, 0, //   Bb
        75, 79, 70, 0, 79, 75, 0, 0, 70, 75, 0, 79, 0, 0, 75, 0, //   Eb
        68, 0, 75, 80, 0, 72, 0, 75, 68, 0, 0, 72, 0, 80, 0, 0, //   Ab
        74, 79, 71, 0, 74, 0, 79, 0, 0, 71, 74, 0, 79, 0, 0, 74, //   G
        79, 0, 0, 75, 0, 72, 0, 0, 67, 0, 0, 0, 72, 0, 0, 0, //   Cm
      ],
      bass: [
        41, 0, 41, 0, 36, 0, 0, 41, 0, 0, 32, 0, 36, 0, 41, 0, //   Fm
        34, 34, 0, 0, 41, 0, 34, 0, 0, 38, 0, 0, 41, 0, 34, 0, //   Bb
        39, 0, 0, 39, 0, 34, 0, 39, 0, 31, 0, 0, 34, 0, 39, 0, //   Eb
        32, 0, 32, 0, 0, 39, 0, 0, 32, 0, 36, 0, 0, 39, 0, 32, //   Ab
        31, 0, 0, 31, 38, 0, 0, 31, 0, 35, 0, 0, 38, 31, 0, 0, //   G
        36, 0, 0, 0, 36, 0, 0, 31, 0, 0, 36, 0, 0, 0, 31, 0, //   Cm
      ],
      perc: [...STORM, ...STORMB, ...STORM, ...STORMB, ...STORM, ...ROLL],
    },
    {
      // Cm Ab Bb G: the drum line takes over; a snare rudiment under a bugle call on one repeated note a bar (G, C, D, D) that rises over the first three bars; no bass until the third bar; the last bar adds the high G.
      name: 'Bridge',
      lead: [
        67, 0, 0, 67, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Cm
        72, 0, 0, 72, 0, 0, 72, 0, 0, 72, 0, 0, 0, 0, 0, 0, //   Ab
        74, 0, 74, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Bb
        74, 0, 0, 74, 0, 0, 74, 0, 79, 0, 0, 0, 0, 0, 0, 0, //   G
      ],
      bass: [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Cm
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Ab
        34, 0, 0, 0, 0, 0, 0, 0, 41, 0, 0, 0, 0, 0, 0, 0, //   Bb
        31, 0, 0, 0, 31, 0, 0, 0, 38, 0, 0, 0, 0, 0, 0, 0, //   G
      ],
      perc: [...DRUM1, ...DRUM2, ...DRUM1, ...DRUM3],
    },
    {
      // Cm Ab G | Cm | Fm Ab | G | Cm Ab | Fm G: the old march once more, then new lines over new bass figures; the harmony voice drops in twice, as pairs of neighbouring blips.
      name: 'A²',
      lead: [
        72, 0, 72, 0, 75, 0, 74, 0, 72, 0, 68, 0, 67, 0, 0, 0, //   Cm Ab G (the old loop)
        72, 0, 0, 0, 67, 0, 75, 0, 0, 0, 72, 0, 0, 67, 0, 0, //   Cm
        77, 0, 72, 0, 68, 0, 0, 77, 0, 0, 75, 0, 0, 72, 0, 0, //   Fm Ab
        74, 0, 71, 0, 67, 0, 0, 0, 74, 0, 0, 79, 0, 0, 74, 0, //   G
        79, 0, 0, 75, 0, 0, 72, 0, 68, 0, 72, 0, 75, 0, 0, 0, //   Cm Ab
        77, 0, 75, 0, 74, 0, 0, 0, 71, 0, 0, 0, 67, 0, 0, 0, //   Fm G
      ],
      harmony: [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Cm Ab G (the old loop)
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Cm
        0, 0, 0, 0, 0, 72, 75, 0, 0, 0, 0, 0, 0, 68, 72, 0, //   Fm Ab
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   G
        0, 0, 0, 0, 0, 67, 72, 0, 0, 0, 0, 0, 0, 75, 72, 0, //   Cm Ab
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Fm G
      ],
      bass: [
        36, 36, 0, 36, 36, 36, 0, 36, 32, 32, 0, 32, 31, 31, 0, 31, //   Cm Ab G (the old loop)
        36, 0, 0, 0, 36, 0, 0, 36, 0, 31, 0, 0, 0, 39, 0, 0, //   Cm
        41, 0, 0, 41, 0, 0, 32, 0, 0, 0, 32, 0, 0, 36, 0, 0, //   Fm Ab
        31, 0, 0, 38, 0, 0, 31, 0, 0, 0, 31, 0, 38, 0, 0, 0, //   G
        36, 0, 0, 36, 0, 0, 31, 0, 32, 0, 0, 39, 0, 0, 32, 0, //   Cm Ab
        41, 0, 0, 0, 36, 0, 0, 0, 31, 0, 0, 31, 0, 38, 0, 0, //   Fm G
      ],
      perc: [...PARADEB, ...PARADEB, ...PARADEB, ...PARADEB, ...PARADEB, ...CLOSE1],
    },
    {
      // Cm: the march marches off; a few blips, one bass note, then three closing blips.
      name: 'Outro',
      lead: [
        72, 0, 0, 0, 0, 0, 75, 0, 0, 0, 74, 0, 0, 0, 0, 0, //   Cm
        72, 0, 0, 67, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, //   Cm
      ],
      bass: [
        36, 0, 0, 0, 0, 0, 0, 0, 31, 0, 0, 0, 0, 0, 0, 0, //   Cm
        36, 0, 0, 31, 0, 0, 0, 0, 36, 0, 0, 0, 0, 0, 0, 0, //   Cm
      ],
      perc: [...TOLL, ...CLOSE1],
    },
  ],
};
