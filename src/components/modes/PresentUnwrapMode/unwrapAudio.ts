/**
 * Christmas-morning sound for Present Unwrap, generated on the shared synth.
 * The mode's own sound/music toggles are enforced here; the app-wide mute
 * lives inside utils/synth.
 */
import { createBus, getAudioContext, noise, resumeAudio as resumeSharedAudio, tone } from '../../../utils/synth';
import { isGlobalMuted } from '../../../utils/globalAudioStore';

let muted = false;
let musicMuted = false;
let trackTimer: number | null = null;
/** Bumped by cancelPendingSounds; a delayed note from an older epoch stays silent. */
let epoch = 0;

/**
 * Silence notes already scheduled on a timer (the rip's tail, the rest of a
 * fanfare). Called when the mode unmounts, so a reset or a mode switch
 * mid-round leaves nothing sounding afterward.
 */
export function cancelPendingSounds(): void {
  epoch++;
}

export function resumeUnwrapAudio(): void {
  resumeSharedAudio();
}

export function setUnwrapMuted(m: boolean): void {
  muted = m;
}

export function setUnwrapMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** One tick of the 3-2-1 countdown; the last one is longer and higher. */
export function playCountBeep(final: boolean): void {
  if (muted) return;
  tone(final ? 880 : 587, final ? 0.3 : 0.14, 'square', 0.05);
}

/** Paper rustling as the present starts to shake. */
export function playRustle(): void {
  if (muted) return;
  noise(0.12, 0.1, 3200, 1200);
}

/** A layer of wrapping paper tearing off: a long rip and a short tail. */
export function playRip(): void {
  if (muted) return;
  noise(0.3, 0.32, 6500, 700);
  const e = epoch;
  setTimeout(() => {
    if (!muted && e === epoch) noise(0.16, 0.2, 2400, 500);
  }, 90);
}

/** `layer` is 0-based; each layer's chime is a step higher than the last. */
export function playChime(layer: number): void {
  if (muted) return;
  const f = [523, 659, 784, 1047][Math.min(Math.max(0, layer), 3)];
  tone(f, 0.5, 'sine', 0.07);
  tone(f * 2, 0.35, 'sine', 0.03);
}

/** The lid popping off the last box. */
export function playPop(): void {
  if (muted) return;
  tone(220, 0.18, 'triangle', 0.09, 660);
  noise(0.1, 0.25, 4000, 800);
}

/** A rising fanfare as the tag flies out of the box. */
export function playFanfare(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || isGlobalMuted()) return;
  const e = epoch;
  [523, 659, 784, 1047, 1319].forEach((f, i) =>
    setTimeout(() => {
      if (!muted && e === epoch) tone(f, 0.26, 'square', 0.055);
    }, i * 110)
  );
}

/** A music-box vamp in G major that loops under the scene. */
export function startTrack(): void {
  if (musicMuted || trackTimer !== null) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const bus = createBus(0.05);
  if (!bus) return;

  const NOTES = [392, 494, 587, 494, 440, 523, 659, 523];
  let step = 0;
  const beat = () => {
    if (musicMuted || isGlobalMuted()) return;
    const f = NOTES[step % NOTES.length];
    tone(f, 0.3, 'triangle', 0.05, f);
    if (step % 4 === 0) tone(f / 2, 0.5, 'sine', 0.05, f / 2);
    step++;
  };
  beat();
  trackTimer = window.setInterval(beat, 300);
}

export function stopTrack(): void {
  if (trackTimer !== null) {
    window.clearInterval(trackTimer);
    trackTimer = null;
  }
}
