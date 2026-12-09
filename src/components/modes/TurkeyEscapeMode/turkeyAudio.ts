/**
 * Farmyard sound for Turkey Escape, generated on the shared synth.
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
import { TURKEY_SONG } from './turkeySong';

let muted = false;
let musicMuted = false;
/** The song plays at SFX_BASE_GAIN, the level the old loop had on the SFX bus. */
const player = createSongPlayer(createMusicSink(SFX_BASE_GAIN));

export function resumeTurkeyAudio(): void {
  resumeSharedAudio();
}

export function setTurkeyMuted(m: boolean): void {
  muted = m;
}

export function setTurkeyMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** The gate swinging open: a creak, then the latch. */
export function playGate(): void {
  if (muted) return;
  tone(180, 0.45, 'sawtooth', 0.04, 320);
  setTimeout(() => { if (!muted) noise(0.08, 0.25, 2600, 600); }, 420);
}

/** The gate swinging shut behind the farmer: a short creak, then the latch. */
export function playGateShut(): void {
  if (muted) return;
  tone(300, 0.25, 'sawtooth', 0.04, 190);
  setTimeout(() => { if (!muted) noise(0.08, 0.25, 2600, 600); }, 240);
}

/** A gobble — three fast descending notes. */
export function playGobble(): void {
  if (muted) return;
  [620, 520, 430].forEach((f, i) =>
    setTimeout(() => {
      if (!muted) tone(f, 0.07, 'sawtooth', 0.04, f * 0.8);
    }, i * 60)
  );
}

/** The farmer launching himself at a turkey. */
export function playWhoosh(): void {
  if (muted) return;
  noise(0.3, 0.2, 500, 3200);
}

/** The farmer meeting the ground instead. */
export function playThud(): void {
  if (muted) return;
  noise(0.2, 0.35, 900, 120);
  tone(110, 0.22, 'sine', 0.12, 48);
}

/** The net coming down on the right turkey at last. */
export function playCatch(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || !getAudioSettings().sfxOn) return;
  noise(0.12, 0.25, 3000, 700);
  [392, 494, 587, 784].forEach((f, i) =>
    setTimeout(() => {
      if (!muted) tone(f, 0.24, 'square', 0.05, f * 1.01);
    }, 80 + i * 90)
  );
}

/** The banjo hoedown (see turkeySong.ts), looping under the chase. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(TURKEY_SONG);
}

export function stopTrack(): void {
  player.stop();
}
