/**
 * Trick-or-Treat's song: a G minor doorstep creep, about 79 s before it
 * repeats. The A section opens with the mode's old 8-step ostinato, with its
 * C♯ tritone against the G.
 *
 * One step is 330 ms (the old loop's beat): 2 steps a beat, 8 steps a bar,
 * one bar per line below. A triangle lead plays in G3–C♯4 (the old loop's
 * register, and up an octave in places), a quiet triangle harmony shadows it,
 * and a sine bass sits on G2 (the old loop's bass). Percussion is sparse:
 * a heartbeat kick, a few ticking hats.
 *
 * Intro 16 · A 32 · A′ 32 · B 32 · C 32 · A² 32 · Bridge 32 · Outro 32
 * = 240 steps × 0.33 s = 79.2 s.
 */
import type { PercHit, Song } from '../../../utils/music';

/** Every note moved by `semitones` (a parallel line). */
function shift(line: number[], semitones: number): number[] {
  return line.map((m) => (m === 0 ? 0 : m + semitones));
}

/** The line again, `delay` steps late and `semitones` higher: a ghostly echo. */
function echo(line: number[], delay: number, semitones: number): number[] {
  return line.map((_, i) => {
    const m = i >= delay ? line[i - delay] : 0;
    return m === 0 ? 0 : m + semitones;
  });
}

/** `line` with the given steps replaced (0 silences a step). */
function patch(line: number[], changes: Record<number, number>): number[] {
  return line.map((m, i) => (i in changes ? changes[i] : m));
}

const LEAD_A = [
  55, 58, 55, 61, 55, 58, 54, 58, // Gm        (the old loop)
  55, 58, 55, 61, 62, 61, 58, 55, // Gm        (the tritone, then up to D and back)
  51, 55, 58, 55, 50, 54, 57, 54, // E♭ | D    (the shape slides down a step)
  55, 58, 61, 58, 54, 57, 62, 0, //  Gm | D    (open on the dominant)
];

const LEAD_A1 = [
  67, 0, 0, 70, 0, 0, 67, 0, //      Gm   (an octave up, long notes)
  66, 0, 63, 0, 60, 0, 63, 66, //    C°   (F♯ E♭ C E♭ F♯)
  70, 69, 67, 0, 62, 0, 67, 0, //    Gm
  69, 66, 62, 0, 66, 0, 69, 0, //    D
];

const LEAD_B = [
  63, 0, 0, 0, 67, 0, 70, 0, //      E♭   (rising arpeggio, lots of air)
  69, 0, 0, 66, 0, 0, 62, 0, //      D    (falling)
  60, 0, 63, 0, 67, 0, 0, 72, //     Cm   (up to the high C)
  66, 0, 0, 61, 0, 0, 62, 0, //      D    (the C♯ leans into D)
];

const LEAD_C = [
  55, 55, 0, 58, 58, 0, 61, 62, //   Gm   (a creeping chromatic stalk)
  62, 61, 58, 0, 55, 0, 54, 0, //    Gm
  60, 0, 60, 63, 0, 63, 66, 67, //   Cm   (climbing to F♯, G)
  69, 0, 66, 0, 62, 0, 61, 0, //     D    (and sinking back)
];

const LEAD_A2 = [
  55, 58, 55, 61, 55, 58, 54, 58, // Gm   (the old loop again)
  62, 0, 58, 0, 55, 0, 61, 0, //     Gm   (long notes, the C♯ late)
  63, 0, 67, 66, 63, 0, 58, 0, //    E♭
  62, 0, 61, 0, 58, 0, 55, 0, //     D → Gm (stepping home)
];

const LEAD_BRIDGE = [
  73, 0, 0, 0, 76, 0, 0, 0, //       C♯°7 (high, glassy)
  79, 0, 0, 0, 76, 0, 73, 0, //      C♯°7
  70, 0, 0, 0, 67, 0, 0, 0, //       Gm
  66, 0, 0, 0, 69, 0, 0, 0, //       D
];

const LEAD_OUTRO = [
  70, 0, 0, 67, 0, 0, 63, 0, //      Gm   (falling away)
  62, 0, 0, 0, 58, 0, 0, 0, //       D
  61, 0, 0, 58, 0, 0, 55, 0, //       Gm   (the tritone, slowly)
  54, 0, 0, 0, 55, 0, 0, 0, //       D → Gm
];

const HEARTBEAT: PercHit[] = [3, 0, 0, 0, 0, 0, 1, 0];
const TICK: PercHit[] = [0, 0, 1, 0, 0, 0, 1, 0];

function bars(...bar: PercHit[][]): PercHit[] {
  return bar.flat();
}

export const TREAT_SONG: Song = {
  name: 'Trick-or-Treat doorstep creep',
  bpm: 60 / (0.33 * 2), // ≈ 90.9: 330 ms a step, 2 steps a beat
  stepsPerBeat: 2,
  voices: {
    lead: { wave: 'triangle', gain: 0.05, length: 0.9, attack: 0.008 },
    harmony: { wave: 'triangle', gain: 0.022, length: 0.9, attack: 0.008 },
    bass: { wave: 'sine', gain: 0.05, length: 1.5, attack: 0.008 },
  },
  percGain: 0.03,
  sections: [
    {
      // Gm → D, a lone lead tiptoeing up the path: no bass, no drums.
      name: 'Intro',
      lead: [
        67, 0, 0, 0, 66, 0, 0, 0, //   Gm
        63, 0, 0, 61, 0, 0, 62, 0, //  D
      ],
    },
    {
      // Gm, Gm, E♭ | D, Gm | D. The old ostinato, then answers; bass and a heartbeat.
      name: 'A',
      lead: LEAD_A,
      bass: [
        43, 0, 0, 0, 43, 0, 0, 0,   // G2 G2   (the old loop's bass)
        43, 0, 0, 0, 43, 0, 0, 0,   // G2 G2
        39, 0, 0, 0, 38, 0, 0, 0,   // E♭2 D2
        43, 0, 0, 0, 38, 0, 0, 0,   // G2 D2
      ],
      perc: bars(HEARTBEAT, HEARTBEAT, HEARTBEAT, HEARTBEAT),
    },
    {
      // Gm, C°, Gm, D. An octave up in long notes with a harmony a third
      // below; the bass walks G2 to D3, C3 to F♯3.
      name: 'A′',
      lead: LEAD_A1,
      harmony: [
        62, 0, 0, 67, 0, 0, 62, 0, //   Gm: D4 G4 D4 (chord tones under the lead)
        63, 0, 60, 0, 57, 0, 60, 63, // C°: E♭4 C4 A3 C4 E♭4
        62, 0, 58, 0, 58, 0, 62, 0, //  Gm: D4 B♭3 B♭3 D4
        66, 62, 57, 0, 62, 0, 66, 0, // D:  F♯4 D4 A3 D4 F♯4
      ],
      bass: [
        43, 0, 0, 0, 50, 0, 0, 0,   // G2 D3
        48, 0, 0, 0, 54, 0, 0, 0,   // C3 F♯3 (the tritone in the bass)
        43, 0, 0, 0, 46, 0, 0, 0,   // G2 B♭2
        38, 0, 45, 0, 38, 0, 0, 0,  // D2 A2 D2
      ],
      perc: bars(HEARTBEAT, TICK, HEARTBEAT, TICK),
    },
    {
      // E♭, D, Cm, D. Slow and airy: the bass thins to one note a bar, the
      // drums drop out, and a ghost of the lead echoes an octave up.
      name: 'B',
      lead: LEAD_B,
      // The echo is silent at steps 26 and 30's raw notes (C6, C♯5 against the
      // lead's C♯4 and its D4 resolution); step 30 is retuned to D5.
      harmony: patch(echo(LEAD_B, 3, 12), { 26: 0, 30: 74 }),
      bass: [
        39, 0, 0, 0, 0, 0, 0, 0,    // E♭2
        38, 0, 0, 0, 0, 0, 0, 0,    // D2
        36, 0, 0, 0, 0, 0, 0, 0,    // C2
        38, 0, 0, 0, 0, 0, 0, 0,    // D2
      ],
    },
    {
      // Gm, Gm, Cm, D. A chromatic stalk in quick notes; the bass runs, a
      // snare joins the heartbeat, and high stabs come in for the last two bars.
      name: 'C',
      lead: LEAD_C,
      harmony: [
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
        75, 0, 0, 0, 0, 0, 74, 0,
        78, 0, 0, 0, 72, 0, 0, 0,
      ],
      bass: [
        43, 0, 43, 43, 0, 43, 0, 43, // G2 pulse
        43, 0, 43, 43, 0, 43, 0, 43,
        36, 0, 36, 36, 0, 36, 0, 36, // C2 pulse
        38, 0, 38, 38, 0, 38, 0, 38, // D2 pulse
      ],
      perc: bars(
        [3, 0, 1, 0, 2, 0, 1, 1],
        [3, 0, 1, 0, 2, 0, 1, 1],
        [3, 0, 1, 0, 2, 0, 1, 1],
        [3, 0, 1, 1, 2, 0, 2, 2]
      ),
    },
    {
      // Gm, Gm, E♭, D → Gm. The ostinato comes home, then new long notes; the
      // harmony an octave above, the bass back to G2.
      name: 'A²',
      lead: LEAD_A2,
      harmony: shift(LEAD_A2, 12),
      bass: [
        43, 0, 0, 0, 43, 0, 0, 0,   // G2 G2
        46, 0, 0, 0, 43, 0, 0, 0,   // B♭2 G2
        39, 0, 0, 0, 51, 0, 0, 0,   // E♭2 E♭3
        38, 0, 0, 0, 43, 0, 43, 0,  // D2 G2 G2
      ],
      perc: bars(HEARTBEAT, HEARTBEAT, TICK, HEARTBEAT),
    },
    {
      // C♯°7, C♯°7, Gm, D. A breakdown: glassy high notes over a heartbeat;
      // the harmony drops out and the bass is just a pulse.
      name: 'Bridge',
      lead: LEAD_BRIDGE,
      bass: [
        43, 0, 43, 0, 0, 0, 0, 0,   // G2 G2
        43, 0, 43, 0, 0, 0, 0, 0,   // G2 G2
        43, 0, 43, 0, 0, 0, 0, 0,   // G2 G2
        38, 0, 38, 0, 0, 0, 0, 0,   // D2 D2
      ],
      perc: bars(
        [3, 0, 0, 3, 0, 0, 0, 0],
        [3, 0, 0, 3, 0, 0, 0, 0],
        [3, 0, 0, 3, 0, 0, 0, 0],
        [3, 0, 0, 3, 0, 0, 1, 0]
      ),
    },
    {
      // Gm, D, Gm, D → Gm. The lead falls away with an echo a half-bar late;
      // one bass note a bar, the ticks thinning out, turning back to the intro.
      name: 'Outro',
      lead: LEAD_OUTRO,
      // Silent at step 28, where the echo's F♯3 would sit a semitone under the lead's G3.
      harmony: patch(echo(LEAD_OUTRO, 4, 0), { 28: 0 }),
      bass: [
        43, 0, 0, 0, 0, 0, 0, 0,    // G2
        38, 0, 0, 0, 0, 0, 0, 0,    // D2
        43, 0, 0, 0, 0, 0, 0, 0,    // G2
        38, 0, 0, 0, 43, 0, 0, 0,   // D2 G2 (the final arrival)
      ],
      perc: bars(TICK, TICK, [0, 0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0]),
    },
  ],
};
