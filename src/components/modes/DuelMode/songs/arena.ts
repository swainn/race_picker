/**
 * Arena's song: a stomping E minor tournament march at 138 bpm, about 66 s
 * before it repeats. The A section's first bar is the stage's old 16-step
 * loop, note for note (E5 calls over E2 then D2: E . . E G . E . | D . . D E . D .).
 *
 * One step is a 16th (109 ms): 4 steps a beat, 16 a bar, one bar per line
 * below. A square lead plays in D5-C6 (the peak is C6, five semitones above
 * the old top note) over a triangle bass in D2-C3 (the old loop's was D2-G2).
 * Every note is a short blip.
 *
 * Intro 2 bars · A 8 · B 8 · Bridge 4 · C 8 · A² 8
 * = 38 bars = 608 steps × 0.10870 s = 66.1 s.
 */
import type { PercHit, Song } from '../../../../utils/music';

/** One bar of the old arena groove, one chord per half: root pair, gap, root pair (eight steps each). */
function stomp(first: number, second: number): number[] {
  return [first, first, 0, first, first, first, 0, first, second, second, 0, second, second, second, 0, second];
}

/** A syncopated bass bar, one chord per half: root . root root . root . root. */
function sync(first: number, second: number): number[] {
  return [first, 0, first, first, 0, first, 0, first, second, 0, second, second, 0, second, 0, second];
}

/** A bass bar, one chord per half: a root on the beat, then a pair on the next beat's last two steps. */
function lope(first: number, second: number): number[] {
  return [first, 0, 0, 0, 0, 0, first, first, second, 0, 0, 0, 0, 0, second, second];
}

/** A bass bar of four quarter-note roots (two chords of two beats each). */
function quarters(first: number, second: number): number[] {
  return [first, 0, 0, 0, first, 0, 0, 0, second, 0, 0, 0, second, 0, 0, 0];
}

/** Three chord-tone stabs: the and-of-beat-1's second step (2), the middle of beat 3 (10) and step 14. */
function stab(a: number, b: number, c: number): number[] {
  return [0, 0, a, 0, 0, 0, 0, 0, 0, 0, b, 0, 0, 0, c, 0];
}

const NONE: PercHit[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
/** Kick on beats 1 and 3. */
const KICK2: PercHit[] = [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0];
/** The shared hat on every even step. */
const HATS: PercHit[] = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
/** A stomp: kick on 1 and the and-of-2, snare on 2 and 4, hats between. */
const STOMP: PercHit[] = [3, 0, 1, 0, 2, 0, 1, 3, 1, 0, 3, 0, 2, 0, 1, 0];
/** Kick on every beat, hats on the off-beats. */
const FLOOR: PercHit[] = [3, 0, 1, 0, 3, 0, 1, 0, 3, 0, 1, 0, 3, 0, 1, 0];
/** A kick run: beats 1 to 3, then a kick on every step of the last beat. */
const RUN: PercHit[] = [3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 3, 3, 3];
/** Kick and snare hit together on beats 1 and 3 with a roll between. */
const HITS: PercHit[] = [3, 0, 0, 0, 2, 2, 2, 0, 3, 0, 0, 0, 2, 2, 2, 2];

const INTRO_LEAD = [
  76, 0, 0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 0, 0, //  Em  (two lone calls)
  76, 0, 0, 76, 0, 0, 79, 0, 0, 0, 0, 0, 76, 0, 0, 0, // Em  (a call, a rise to G, a return)
];

const A_LEAD = [
  76, 0, 0, 76, 79, 0, 76, 0, 74, 0, 0, 74, 76, 0, 74, 0, //  Em D   (the old loop)
  76, 0, 0, 76, 79, 0, 83, 0, 79, 0, 0, 79, 83, 0, 79, 0, //  Em G
  84, 0, 0, 79, 0, 0, 76, 0, 78, 0, 0, 81, 0, 0, 78, 0, //    C D
  83, 0, 0, 79, 76, 0, 79, 0, 78, 0, 75, 0, 78, 0, 83, 0, //  Em B
  79, 0, 76, 0, 83, 0, 76, 0, 74, 0, 78, 0, 81, 0, 78, 0, //  Em D
  83, 0, 79, 0, 74, 0, 79, 0, 84, 0, 79, 0, 76, 0, 79, 0, //  G C
  81, 0, 0, 81, 76, 0, 81, 0, 83, 0, 0, 78, 0, 0, 75, 0, //  Am B
  76, 0, 79, 0, 83, 0, 0, 79, 76, 0, 0, 0, 0, 0, 0, 0, //    Em
];

const B_LEAD = [
  81, 84, 0, 0, 81, 76, 0, 0, 79, 83, 0, 0, 79, 74, 0, 0, //  Am G   (pairs of blips)
  84, 79, 0, 0, 76, 79, 0, 0, 83, 79, 0, 0, 76, 79, 0, 0, //  C Em
  81, 76, 0, 0, 81, 84, 0, 0, 83, 79, 0, 0, 74, 79, 0, 0, //  Am G
  78, 81, 0, 0, 78, 74, 0, 0, 75, 78, 0, 0, 83, 78, 0, 0, //  D B
  81, 79, 0, 0, 76, 81, 0, 0, 79, 84, 0, 0, 79, 76, 0, 0, //  Am C
  74, 79, 0, 0, 83, 79, 0, 0, 78, 81, 0, 0, 78, 74, 0, 0, //  G D
  76, 81, 0, 0, 84, 81, 0, 0, 83, 78, 0, 0, 75, 78, 0, 0, //  Am B
  76, 79, 0, 0, 83, 84, 0, 0, 83, 79, 0, 0, 76, 0, 0, 0, //  Em
];

const BRIDGE_LEAD = [
  83, 82, 81, 0, 0, 0, 0, 0, 79, 78, 77, 0, 0, 0, 0, 0, //  E   (three-blip slides down, then silence)
  81, 0, 0, 0, 79, 0, 0, 0, 78, 0, 0, 0, 76, 0, 0, 0, //    D   (a slow fall, a blip a beat)
  84, 0, 83, 0, 81, 0, 79, 0, 78, 0, 76, 0, 75, 0, 74, 0, // G B (a scale down, every other step)
  74, 0, 0, 74, 0, 0, 74, 0, 76, 0, 76, 0, 78, 0, 79, 81, // E   (repeated D, then a climb)
];

const C_LEAD = [
  79, 0, 0, 0, 83, 0, 79, 0, 74, 0, 0, 0, 79, 0, 83, 84, //  G D   (a blip a beat, then a run)
  81, 0, 0, 0, 78, 0, 81, 0, 78, 0, 0, 0, 74, 0, 78, 81, //  D
  83, 0, 0, 0, 79, 0, 76, 0, 79, 0, 0, 0, 76, 0, 79, 83, //  Em
  79, 0, 0, 0, 76, 0, 79, 0, 84, 0, 0, 0, 79, 0, 76, 79, //  C
  79, 0, 0, 0, 83, 0, 79, 0, 83, 0, 0, 0, 79, 0, 83, 79, //  G
  78, 0, 0, 0, 81, 0, 78, 0, 74, 0, 0, 0, 78, 0, 81, 0, //  D
  76, 0, 0, 0, 79, 0, 84, 0, 83, 0, 0, 0, 79, 0, 74, 0, //  C G
  83, 0, 0, 0, 78, 0, 75, 0, 78, 0, 0, 0, 75, 0, 0, 0, //  B
];

const A2_LEAD = [
  76, 0, 0, 76, 79, 0, 76, 0, 74, 0, 0, 74, 76, 0, 74, 0, //  Em D   (the old loop again)
  79, 0, 0, 79, 76, 0, 74, 0, 83, 0, 0, 79, 0, 0, 74, 0, //  Em G
  84, 0, 0, 84, 0, 0, 79, 0, 78, 0, 0, 81, 0, 0, 78, 0, //  C D
  76, 0, 0, 79, 0, 76, 0, 0, 78, 0, 75, 0, 78, 0, 83, 0, //  Em B
  83, 0, 79, 0, 76, 0, 0, 0, 81, 0, 78, 0, 74, 0, 0, 0, //  Em D   (falling)
  79, 0, 83, 0, 79, 0, 74, 0, 76, 0, 79, 0, 84, 0, 79, 0, //  G C
  81, 0, 0, 76, 0, 0, 81, 0, 78, 0, 83, 0, 78, 0, 75, 0, //  Am B
  76, 0, 0, 0, 79, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0, //     Em  (comes to rest)
];

export const ARENA_SONG: Song = {
  name: 'Arena march',
  bpm: 138,
  stepsPerBeat: 4,
  voices: {
    lead: { wave: 'square', gain: 0.065, length: 0.9, attack: 0.01 },
    harmony: { wave: 'square', gain: 0.03, length: 0.9, attack: 0.01 },
    bass: { wave: 'triangle', gain: 0.1, length: 1.9, attack: 0.01 },
  },
  percGain: 0.05,
  sections: [
    {
      // Em: two lone calls, then a call and a rise to G; the bass answers
      // with a root blip a bar, then two; a kick on beats 1 and 3.
      name: 'Intro',
      lead: INTRO_LEAD,
      bass: [
        40, 0, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0,
        ...quarters(40, 40),
      ],
      perc: [...NONE, ...KICK2],
    },
    {
      // Em D | Em G | C D | Em B | Em D | G C | Am B | Em. The old loop,
      // then answers on the same stab shape; the old bass groove under every
      // bar, hats on every even step.
      name: 'A',
      lead: A_LEAD,
      bass: [
        ...stomp(40, 38), ...stomp(40, 43),
        ...stomp(36, 38), ...stomp(40, 47),
        ...stomp(40, 38), ...stomp(43, 36),
        ...stomp(45, 47),
        40, 40, 0, 40, 40, 40, 0, 40, 40, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS, ...HATS],
    },
    {
      // Am G | C Em | Am G | D B | Am C | G D | Am B | Em. The lead moves to
      // pairs of blips and higher; three chord stabs a bar, on steps 2, 10 and 14;
      // the bass syncs on the off-beat; a kick-snare stomp underneath.
      name: 'B',
      lead: B_LEAD,
      harmony: [
        ...stab(64, 67, 71),
        ...stab(64, 67, 71),
        ...stab(72, 71, 67),
        ...stab(66, 63, 66),
        ...stab(64, 67, 72),
        ...stab(67, 66, 69),
        ...stab(64, 66, 63),
        ...stab(64, 71, 67),
      ],
      bass: [
        ...sync(45, 43), ...sync(36, 40),
        ...sync(45, 43), ...sync(38, 47),
        ...sync(45, 36), ...sync(43, 38),
        ...sync(45, 47), ...sync(40, 40),
      ],
      perc: [...STOMP, ...STOMP, ...STOMP, ...STOMP, ...STOMP, ...STOMP, ...STOMP, ...STOMP],
    },
    {
      // E | D | G B | E. The hats stop: the lead slides down in three blips,
      // falls a blip a beat, steps down a scale and climbs from repeated Ds;
      // the bass steps down a root a bar; snare rolls, then a run of kicks.
      name: 'Bridge',
      lead: BRIDGE_LEAD,
      bass: [
        40, 0, 40, 0, 40, 0, 40, 0, 40, 0, 40, 0, 40, 0, 40, 0,
        38, 0, 0, 0, 38, 0, 0, 0, 38, 0, 0, 0, 38, 0, 0, 0,
        43, 0, 0, 0, 43, 0, 0, 0, 47, 0, 0, 0, 47, 0, 0, 0,
        40, 0, 40, 0, 40, 0, 40, 0, 47, 0, 0, 0, 47, 0, 0, 0,
      ],
      perc: [...HITS, ...FLOOR, ...HITS, ...RUN],
    },
    {
      // G D | D | Em | C | G | D | C G | B. A new theme in G: a blip a beat
      // with a run into the next bar, the bass a root on the beat and a pair before the next.
      name: 'C',
      lead: C_LEAD,
      bass: [
        ...lope(43, 38), ...lope(38, 38),
        ...lope(40, 40), ...lope(36, 36),
        ...lope(43, 43), ...lope(38, 38),
        ...lope(36, 43), ...lope(47, 47),
      ],
      perc: [...FLOOR, ...FLOOR, ...FLOOR, ...FLOOR, ...FLOOR, ...FLOOR, ...FLOOR, ...FLOOR],
    },
    {
      // Em D | Em G | C D | Em B | Em D | G C | Am B | Em. The old loop,
      // then answers that fall where A rose.
      name: 'A²',
      lead: A2_LEAD,
      bass: [
        ...stomp(40, 38), ...stomp(40, 43),
        ...stomp(36, 38), ...stomp(40, 47),
        ...stomp(40, 38), ...stomp(43, 36),
        ...stomp(45, 47),
        40, 40, 0, 40, 40, 0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 0,
      ],
      perc: [...HATS, ...HATS, ...HATS, ...HATS, ...STOMP, ...STOMP, ...STOMP, ...STOMP],
    },
  ],
};
