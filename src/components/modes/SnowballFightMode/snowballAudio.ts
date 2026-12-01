/**
 * Winter-park sound for Snowball Fight, generated on the shared synth.
 * The mode's own sound/music toggles are enforced here; the app-wide mute
 * lives inside utils/synth.
 */
import { getAudioContext, noise, resumeAudio as resumeSharedAudio, tone } from '../../../utils/synth';
import { isGlobalMuted } from '../../../utils/globalAudioStore';

let muted = false;
let musicMuted = false;
let trackTimer: number | null = null;

export function resumeSnowballAudio(): void {
  resumeSharedAudio();
}

export function setSnowballMuted(m: boolean): void {
  muted = m;
}

export function setSnowballMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** A countdown pip; the last one ("THROW!") is higher and longer. */
export function playCountBeep(final: boolean): void {
  if (muted) return;
  if (final) tone(988, 0.42, 'square', 0.07, 1000);
  else tone(659, 0.16, 'square', 0.06, 655);
}

/** A snowball leaving a mitten. */
export function playWhoosh(): void {
  if (muted) return;
  noise(0.22, 0.14, 600, 3400);
}

/** A snowball bursting on a wall, a bank or the ground. */
export function playSplat(): void {
  if (muted) return;
  noise(0.12, 0.2, 1800, 300);
}

/** The one that lands: a heavy, buried-to-the-hat thump. */
export function playThump(): void {
  if (muted) return;
  noise(0.3, 0.4, 900, 100);
  tone(96, 0.3, 'sine', 0.14, 42);
}

/** A sleigh-bell vamp that loops under the fight. */
export function startTrack(): void {
  if (musicMuted || trackTimer !== null) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Up and down a C major chord, with a jingle on every other step.
  const NOTES = [523, 659, 784, 659, 587, 698, 880, 698];
  let step = 0;
  const beat = () => {
    if (musicMuted || isGlobalMuted()) return;
    const f = NOTES[step % NOTES.length];
    tone(f, 0.12, 'triangle', 0.03, f);
    if (step % 2 === 0) noise(0.04, 0.05, 9000, 6000);
    step++;
  };
  beat();
  trackTimer = window.setInterval(beat, 210);
}

export function stopTrack(): void {
  if (trackTimer !== null) {
    window.clearInterval(trackTimer);
    trackTimer = null;
  }
}
