/**
 * Ice-rink sound for Penguin Curling, generated on the shared synth.
 * The mode's own sound/music toggles are enforced here; the master music and
 * sound-effect buses (utils/synth) follow their own toggles and volumes.
 */
import {
  createMusicSink,
  getAudioContext,
  noise,
  resumeAudio as resumeSharedAudio,
  SFX_BASE_GAIN,
  tone,
} from '../../../utils/synth';
import { getAudioSettings } from '../../../utils/globalAudioStore';
import { createSongPlayer } from '../../../utils/music';
import { CURLING_SONG } from './curlingSong';

let muted = false;
let musicMuted = false;
/** The song plays at SFX_BASE_GAIN, the level the old loop had on the SFX bus. */
const player = createSongPlayer(createMusicSink(SFX_BASE_GAIN));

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
  if (!ctx || !getAudioSettings().sfxOn) return;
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

/** The waltz (see curlingSong.ts), looping under the end. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(CURLING_SONG);
}

export function stopTrack(): void {
  player.stop();
}
