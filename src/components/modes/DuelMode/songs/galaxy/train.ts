/**
 * Galaxy Train's song: a relentless chase in E minor at 158 bpm, about 64 s
 * before it repeats. The A section's first bar is the old galaxy loop, note
 * for note (E, E, G, E, A, G over an octave-pumping bass on E, then D, then
 * G).
 *
 * One step is a 16th (95 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in E5 to E6 (the peak is five semitones above
 * the old top note) over a triangle bass in C2 to B3. A harmony voice (the
 * same square wave at half the lead's gain) joins in B and twice in A2.
 * Every note is a short blip. Percussion is hats with kicks and snares; the
 * Tunnel drops the hats and rumbles in sixteenths on the bass.
 *
 * Intro 2 bars · A 8 · Tunnel 4 · B 8 · C 8 · A² 6 · Coda 6
 * = 42 bars = 672 steps × 0.09494 s = 63.8 s.
 */
import type { PercHit, Song } from '../../../../../utils/music';

/** Silence. */
const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** Hats on 2, 3, 6, 7, 10, 11, 14, 15. */
const CH1: PercHit[] = [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1];
/** Kicks on 0; hats on 2, 4, 7, 8, 10, 12, 14, 15. */
const CH2: PercHit[] = [3, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1];
/** Kicks on 0, 8; snares on 6, 14; hats on 1, 3, 5, 9, 11, 13. */
const DRIVE: PercHit[] = [3, 1, 0, 1, 0, 1, 2, 0, 3, 1, 0, 1, 0, 1, 2, 0];
/** Kicks on 0, 8; snares on 6, 14, 15; hats on 1, 3, 5, 9, 11, 13. */
const DRIVEB: PercHit[] = [3, 1, 0, 1, 0, 1, 2, 0, 3, 1, 0, 1, 0, 1, 2, 2];
/** Kicks on 0, 8; snares on 13, 15; hats on 1, 3, 6, 7, 9, 11, 14. */
const SIDE: PercHit[] = [3, 1, 0, 1, 0, 0, 1, 1, 3, 1, 0, 1, 0, 2, 1, 2];
/** Kicks on 0, 8; snares on 13; hats on 2, 3, 4, 7, 10, 11, 12, 14, 15. */
const FULL: PercHit[] = [3, 0, 1, 1, 1, 0, 0, 1, 3, 0, 1, 1, 1, 2, 1, 1];
/** Kicks on 0, 8; snares on 4, 12; hats on 1, 2, 5, 7, 9, 10, 13, 15. */
const FULLB: PercHit[] = [3, 1, 1, 0, 2, 1, 0, 1, 3, 1, 1, 0, 2, 1, 0, 1];
/** Kicks on 8; hats on 0, 1, 3, 5, 6, 9, 11, 13, 14. */
const REP: PercHit[] = [1, 1, 0, 1, 0, 1, 1, 0, 3, 1, 0, 1, 0, 1, 1, 0];
/** Kicks on 0, 14; snares on 7. */
const TUN2: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 3, 0];
/** Kicks on 0, 12; hats on 7. */
const TUN3: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 3, 0, 0, 0];
/** Kicks on 0; snares on 13. */
const TUN4: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0];
/** Kicks on 0; snares on 15; hats on 4, 13. */
const FADE: PercHit[] = [3, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 2];
/** Kicks on 0; snares on 2. */
const STOP: PercHit[] = [3, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

export const GALAXY_TRAIN_SONG: Song = {
  name: 'Galaxy Train chase',
  bpm: 158,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.055, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.0275, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Em: the engine turns over; a bass that chugs on E from the first bar under pairs of hats, a kick in the second bar; two lead blips and then four announce the chase.
      name: 'Intro',
      lead: [
        0, 0, 0, 0, 0, 0, 76, 76, 0, 0, 0, 0, 0, 0, 0, 0, //   Em
        76, 0, 76, 79, 0, 0, 0, 0, 83, 0, 0, 0, 0, 0, 0, 0, //   Em
      ],
      bass: [
        40, 40, 0, 40, 0, 40, 40, 0, 40, 0, 40, 40, 0, 40, 0, 0, //   Em
        40, 52, 0, 40, 52, 0, 40, 52, 0, 40, 40, 0, 52, 52, 0, 0, //   Em
      ],
      perc: [...CH1, ...CH2],
    },
    {
      // Em D G | Em | C | D | Em | C D | Am | B: the old chase, then eighth-note and dotted ostinatos in the high register over an octave-pumping bass; every bass bar a new gallop.
      name: 'A',
      lead: [
        76, 0, 76, 79, 76, 0, 81, 79, 76, 0, 76, 79, 83, 81, 79, 76, //   Em D G (the old loop)
        76, 79, 0, 0, 83, 0, 79, 0, 76, 0, 0, 79, 0, 76, 0, 0, //   Em
        79, 0, 76, 79, 0, 84, 0, 79, 76, 0, 0, 79, 0, 0, 76, 0, //   C
        81, 0, 0, 86, 0, 78, 0, 0, 81, 0, 86, 0, 0, 0, 78, 0, //   D
        76, 0, 0, 83, 0, 0, 79, 0, 0, 76, 0, 83, 0, 0, 79, 0, //   Em
        84, 0, 79, 0, 76, 0, 0, 0, 86, 0, 81, 0, 78, 0, 0, 0, //   C D
        81, 0, 76, 0, 84, 0, 0, 81, 0, 76, 0, 0, 81, 0, 84, 0, //   Am
        83, 0, 78, 0, 81, 0, 87, 0, 83, 0, 78, 0, 0, 0, 0, 0, //   B
      ],
      bass: [
        40, 52, 40, 52, 40, 52, 40, 52, 38, 50, 38, 50, 43, 55, 43, 55, //   Em D G (the old loop)
        40, 0, 52, 40, 0, 52, 0, 40, 40, 0, 52, 0, 40, 0, 52, 0, //   Em
        36, 0, 0, 48, 0, 36, 48, 0, 0, 36, 0, 0, 48, 36, 0, 48, //   C
        38, 0, 50, 0, 0, 38, 50, 0, 0, 38, 0, 50, 38, 0, 0, 50, //   D
        40, 40, 0, 52, 0, 0, 40, 0, 52, 0, 40, 40, 0, 52, 0, 0, //   Em
        36, 0, 0, 48, 0, 0, 36, 0, 38, 0, 0, 50, 0, 0, 38, 0, //   C D
        45, 0, 57, 0, 45, 0, 0, 57, 0, 45, 0, 57, 0, 0, 45, 0, //   Am
        47, 0, 0, 59, 47, 0, 0, 59, 0, 54, 0, 0, 47, 0, 0, 0, //   B
      ],
      perc: [...DRIVE, ...DRIVE, ...DRIVE, ...DRIVE, ...DRIVE, ...DRIVE, ...DRIVE, ...DRIVEB],
    },
    {
      // Em D Em Em: the train dives into a tunnel; the bass rumbles in near-unbroken sixteenths on one note a bar (gaps in bars 2 and 3, a stop in bar 4) while the lead holds its breath and speaks only at the end of each bar; almost no hats (one, in bar 3), a few kicks and a stray snare; the last bar climbs a run of sixteenths.
      name: 'Tunnel',
      lead: [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 76, //   Em
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 79, //   D
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 83, 83, //   Em
        76, 79, 83, 88, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Em
      ],
      bass: [
        40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, //   Em
        38, 38, 38, 38, 38, 38, 38, 38, 38, 38, 38, 38, 0, 0, 0, 0, //   D
        40, 40, 0, 40, 40, 0, 40, 40, 0, 40, 40, 0, 40, 40, 40, 40, //   Em
        47, 47, 47, 47, 47, 47, 47, 47, 0, 0, 0, 0, 0, 0, 0, 0, //   Em
      ],
      perc: [...NONE, ...TUN2, ...TUN3, ...TUN4],
    },
    {
      // Em G D Am | Em C B Em: the lead calls from the top of its range with gaps between; the harmony voice pulses two chord tones in turn every three steps; the bass pumps in a new shape every bar.
      name: 'B',
      lead: [
        83, 0, 88, 0, 0, 0, 83, 0, 0, 79, 0, 0, 0, 76, 0, 0, //   Em
        86, 0, 79, 0, 0, 0, 83, 0, 0, 86, 0, 0, 0, 83, 0, 0, //   G
        81, 0, 86, 0, 0, 78, 0, 0, 81, 0, 0, 86, 0, 0, 78, 0, //   D
        84, 0, 0, 0, 88, 0, 84, 0, 0, 0, 81, 0, 0, 0, 76, 0, //   Am
        88, 0, 83, 0, 79, 0, 0, 0, 83, 0, 88, 0, 79, 0, 0, 0, //   Em
        79, 0, 0, 84, 0, 0, 88, 0, 79, 0, 0, 0, 76, 0, 0, 84, //   C
        78, 0, 0, 83, 0, 87, 0, 0, 83, 0, 0, 0, 78, 0, 0, 0, //   B
        83, 0, 79, 0, 76, 0, 0, 0, 88, 0, 0, 0, 0, 0, 0, 0, //   Em
      ],
      harmony: [
        79, 0, 0, 83, 0, 0, 86, 0, 0, 79, 0, 0, 83, 0, 0, 86, //   Em
        83, 0, 0, 86, 0, 0, 83, 0, 0, 86, 0, 0, 83, 0, 0, 86, //   G
        78, 0, 0, 81, 0, 0, 78, 0, 0, 81, 0, 0, 78, 0, 0, 81, //   D
        76, 0, 0, 84, 0, 0, 76, 0, 0, 84, 0, 0, 76, 0, 0, 84, //   Am
        79, 0, 0, 76, 0, 0, 79, 0, 0, 76, 0, 0, 79, 0, 0, 76, //   Em
        76, 0, 0, 79, 0, 0, 76, 0, 0, 79, 0, 0, 76, 0, 0, 79, //   C
        75, 0, 0, 78, 0, 0, 75, 0, 0, 78, 0, 0, 75, 0, 0, 78, //   B
        83, 0, 0, 79, 0, 0, 83, 0, 0, 79, 0, 0, 83, 0, 0, 79, //   Em
      ],
      bass: [
        40, 0, 0, 40, 0, 0, 52, 0, 0, 0, 40, 0, 0, 52, 0, 40, //   Em
        43, 0, 0, 0, 43, 0, 0, 55, 0, 0, 0, 50, 0, 43, 0, 0, //   G
        38, 0, 50, 0, 0, 38, 0, 0, 50, 0, 0, 0, 38, 0, 50, 0, //   D
        45, 0, 0, 0, 57, 0, 0, 45, 0, 0, 45, 0, 0, 57, 0, 0, //   Am
        40, 0, 52, 0, 40, 0, 0, 0, 52, 0, 0, 40, 0, 0, 52, 0, //   Em
        36, 0, 0, 48, 0, 0, 36, 0, 0, 43, 0, 0, 48, 0, 0, 0, //   C
        47, 0, 0, 47, 0, 54, 0, 0, 47, 0, 0, 54, 0, 47, 0, 0, //   B
        40, 0, 0, 0, 52, 0, 0, 0, 40, 0, 52, 0, 40, 0, 0, 0, //   Em
      ],
      perc: [...SIDE, ...SIDE, ...SIDE, ...SIDE, ...SIDE, ...SIDE, ...SIDE, ...SIDE],
    },
    {
      // Em C D Em | Am G B Em: the climax; sixteenth arpeggios up to the high E, a gallop in the bass that changes shape every bar, a full kit.
      name: 'C',
      lead: [
        76, 79, 83, 88, 83, 79, 76, 0, 0, 76, 79, 83, 88, 0, 0, 0, //   Em
        84, 88, 0, 79, 84, 0, 76, 79, 0, 84, 88, 0, 79, 0, 0, 0, //   C
        86, 0, 81, 86, 78, 0, 81, 0, 86, 0, 0, 78, 81, 86, 0, 0, //   D
        83, 0, 79, 83, 88, 0, 83, 79, 0, 76, 79, 0, 83, 0, 88, 0, //   Em
        81, 84, 88, 0, 84, 81, 0, 0, 88, 0, 84, 81, 0, 0, 76, 0, //   Am
        79, 83, 86, 0, 83, 79, 0, 86, 79, 0, 83, 86, 0, 0, 79, 0, //   G
        83, 0, 87, 0, 78, 0, 83, 87, 0, 0, 78, 0, 83, 0, 0, 0, //   B
        88, 0, 83, 0, 79, 76, 0, 0, 88, 83, 79, 76, 0, 0, 76, 0, //   Em
      ],
      bass: [
        40, 40, 0, 52, 40, 0, 0, 47, 0, 52, 40, 0, 40, 0, 52, 0, //   Em
        36, 0, 36, 48, 0, 36, 0, 0, 43, 48, 0, 36, 0, 0, 36, 48, //   C
        38, 38, 0, 0, 50, 38, 45, 0, 50, 0, 0, 38, 38, 0, 0, 50, //   D
        40, 0, 0, 40, 52, 0, 47, 40, 0, 0, 52, 40, 0, 40, 52, 0, //   Em
        45, 0, 45, 0, 57, 45, 0, 0, 52, 0, 57, 45, 0, 45, 0, 57, //   Am
        43, 43, 55, 0, 0, 43, 50, 0, 55, 43, 0, 0, 43, 55, 0, 0, //   G
        47, 0, 0, 47, 0, 59, 47, 0, 54, 0, 59, 0, 47, 47, 0, 59, //   B
        40, 40, 0, 0, 52, 0, 0, 40, 47, 52, 0, 0, 40, 0, 40, 52, //   Em
      ],
      perc: [...FULL, ...FULLB, ...FULL, ...FULLB, ...FULL, ...FULLB, ...FULL, ...FULLB],
    },
    {
      // Em D G | Em | C | D | Em | B: the old chase once more, then new lines; the harmony voice drops in twice, as a rising three-note pickup into the next bar.
      name: 'A²',
      lead: [
        76, 0, 76, 79, 76, 0, 81, 79, 76, 0, 76, 79, 83, 81, 79, 76, //   Em D G (the old loop)
        83, 0, 0, 79, 0, 0, 76, 0, 83, 0, 79, 0, 0, 0, 76, 0, //   Em
        88, 0, 84, 0, 79, 0, 0, 76, 0, 0, 79, 0, 84, 0, 0, 0, //   C
        78, 0, 81, 0, 86, 0, 0, 81, 0, 78, 0, 0, 81, 0, 86, 0, //   D
        79, 0, 83, 0, 88, 0, 83, 0, 79, 0, 0, 76, 0, 0, 0, 0, //   Em
        87, 0, 83, 0, 78, 0, 0, 0, 87, 0, 0, 0, 83, 0, 0, 0, //   B
      ],
      harmony: [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Em D G (the old loop)
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Em
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 76, 79, 84, //   C
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   D
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 76, 79, 83, //   Em
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   B
      ],
      bass: [
        40, 52, 40, 52, 40, 52, 40, 52, 38, 50, 38, 50, 43, 55, 43, 55, //   Em D G (the old loop)
        40, 0, 0, 52, 0, 40, 0, 0, 0, 52, 0, 40, 0, 0, 0, 52, //   Em
        36, 0, 0, 0, 48, 0, 36, 0, 0, 0, 0, 48, 0, 36, 0, 0, //   C
        38, 0, 50, 0, 0, 0, 38, 0, 50, 0, 0, 38, 0, 0, 50, 0, //   D
        40, 0, 0, 40, 0, 52, 0, 0, 0, 40, 0, 52, 0, 0, 40, 0, //   Em
        47, 0, 0, 0, 59, 0, 0, 47, 0, 0, 0, 54, 0, 0, 47, 0, //   B
      ],
      perc: [...REP, ...REP, ...REP, ...REP, ...REP, ...FULLB],
    },
    {
      // Em D Em D Em Em: the train pulls away; sparse blips, a bass that slows, a fading hat and a kick, and a final stop.
      name: 'Coda',
      lead: [
        76, 0, 0, 79, 0, 0, 83, 0, 0, 0, 0, 0, 79, 0, 0, 0, //   Em
        81, 0, 0, 0, 0, 0, 78, 0, 0, 0, 0, 0, 86, 0, 0, 0, //   D
        0, 83, 0, 0, 0, 0, 0, 79, 0, 0, 0, 0, 0, 76, 0, 0, //   Em
        0, 0, 0, 0, 81, 0, 0, 0, 0, 0, 78, 0, 0, 0, 0, 0, //   D
        0, 0, 79, 0, 0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, //   Em
        83, 0, 76, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Em
      ],
      bass: [
        40, 52, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0, //   Em
        38, 0, 0, 0, 0, 0, 0, 0, 0, 50, 0, 0, 0, 0, 0, 0, //   D
        40, 0, 0, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, 0, 0, //   Em
        38, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50, 0, 0, 0, //   D
        40, 0, 0, 0, 0, 0, 0, 0, 0, 0, 52, 0, 0, 0, 0, 0, //   Em
        40, 52, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, //   Em
      ],
      perc: [...FADE, ...FADE, ...FADE, ...NONE, ...NONE, ...STOP],
    },
  ],
};
