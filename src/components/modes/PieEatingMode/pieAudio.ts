/**
 * Fairground sound for the Pie Eating Contest, generated on the shared synth.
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
import { PIE_SONG } from './pieSong';

let muted = false;
let musicMuted = false;
/** The song plays at SFX_BASE_GAIN, the level the old loop had on the SFX bus. */
const player = createSongPlayer(createMusicSink(SFX_BASE_GAIN));

export function resumePieAudio(): void {
  resumeSharedAudio();
}

export function setPieMuted(m: boolean): void {
  muted = m;
}

export function setPieMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** A countdown pip; the last one ("EAT!") is higher and longer. */
export function playCountBeep(final: boolean): void {
  if (muted) return;
  if (final) tone(988, 0.42, 'square', 0.07, 1000);
  else tone(659, 0.16, 'square', 0.06, 655);
}

/** One mouthful: a short crunch of crust. */
export function playMunch(): void {
  if (muted) return;
  noise(0.06, 0.1, 1800 + Math.random() * 900, 380);
}

/** Feeling sick: a low groan that sags, then a wobble. */
export function playQueasy(): void {
  if (muted) return;
  tone(210, 0.55, 'sawtooth', 0.045, 120);
  setTimeout(() => { if (!muted) tone(150, 0.35, 'triangle', 0.04, 95); }, 380);
}

/** The dinner bell that ends the contest. */
export function playBell(): void {
  if (muted) return;
  tone(1568, 0.9, 'sine', 0.09, 1560);
  tone(2349, 0.6, 'sine', 0.04, 2340);
  setTimeout(() => {
    if (muted) return;
    tone(1568, 1.1, 'sine', 0.09, 1556);
    tone(2349, 0.7, 'sine', 0.04, 2336);
  }, 230);
}

/** The crowd for the clean plate. */
export function playCheer(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || !getAudioSettings().sfxOn) return;
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => {
      if (!muted) tone(f, 0.26, 'square', 0.055, f * 1.01);
    }, i * 95)
  );
}

/** The barn-dance fiddle song (see pieSong.ts), looping under the contest. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(PIE_SONG);
}

export function stopTrack(): void {
  player.stop();
}
