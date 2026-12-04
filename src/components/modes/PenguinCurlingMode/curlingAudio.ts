/**
 * Ice-rink sound for Penguin Curling, generated on the shared synth.
 * The mode's own sound/music toggles are enforced here; the app-wide mute
 * lives inside utils/synth.
 */
import { createBus, getAudioContext, noise, resumeAudio as resumeSharedAudio, tone } from '../../../utils/synth';
import { isGlobalMuted } from '../../../utils/globalAudioStore';

let muted = false;
let musicMuted = false;
let trackTimer: number | null = null;

export function resumeCurlingAudio(): void {
  resumeSharedAudio();
}

export function setCurlingMuted(m: boolean): void {
  muted = m;
}

export function setCurlingMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** Ice hiss as a penguin is thrown. */
export function playSlide(): void {
  if (muted) return;
  noise(0.5, 0.06, 5200, 900);
}

/** One stroke of the brushes. */
export function playSweep(): void {
  if (muted) return;
  noise(0.09, 0.05, 3000 + Math.random() * 1200, 1400);
}

/** One penguin bonking another: a soft thud with a scuff of ice on top. */
export function playBonk(): void {
  if (muted) return;
  tone(170, 0.16, 'sine', 0.12, 70);
  noise(0.05, 0.08, 900, 200);
}

/** A rising ping as the measuring ring goes out. */
export function playMeasure(): void {
  if (muted) return;
  tone(660, 0.9, 'sine', 0.05, 1320);
}

/** Bells for the penguin closest to the button. */
export function playCheer(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || isGlobalMuted()) return;
  [784, 988, 1175, 1568].forEach((f, i) =>
    later(() => {
      if (!muted) tone(f, 0.45, 'triangle', 0.06, f * 1.005);
    }, i * 90)
  );
  later(() => {
    if (!muted) tone(2093, 0.8, 'sine', 0.035, 2090);
  }, 4 * 90);
}

/** Notes scheduled for later, so an unmount can call them off. */
const pending = new Set<number>();

function later(fn: () => void, ms: number): void {
  const id = window.setTimeout(() => {
    pending.delete(id);
    fn();
  }, ms);
  pending.add(id);
}

/** Drop every note still waiting to play (the mode remounts on every reset). */
export function cancelPendingSounds(): void {
  pending.forEach((id) => window.clearTimeout(id));
  pending.clear();
}

/** A light music-box waltz in C major that loops under the end. */
export function startTrack(): void {
  if (musicMuted || trackTimer !== null) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const bus = createBus(0.05);
  if (!bus) return;

  // One note per beat, three beats to the bar; 0 is a rest.
  // C | C | F | F | G | G | C | C
  const MELODY = [
    523, 659, 784, 1047, 784, 659,
    698, 880, 1047, 880, 698, 880,
    784, 988, 1175, 988, 784, 698,
    659, 784, 1047, 1047, 0, 0,
  ];
  const BASS = [131, 131, 175, 175, 196, 196, 131, 131];
  let step = 0;
  const beat = () => {
    if (musicMuted || isGlobalMuted()) return;
    const f = MELODY[step % MELODY.length];
    if (f > 0) {
      tone(f, 0.5, 'triangle', 0.028, f * 1.002);
      tone(f * 2, 0.22, 'sine', 0.009, f * 2);
    }
    if (step % 3 === 0) {
      const b = BASS[Math.floor(step / 3) % BASS.length];
      tone(b, 0.7, 'sine', 0.05, b);
    }
    step++;
  };
  beat();
  trackTimer = window.setInterval(beat, 280);
}

export function stopTrack(): void {
  if (trackTimer !== null) {
    window.clearInterval(trackTimer);
    trackTimer = null;
  }
}
