/**
 * Doorstep sound for Trick-or-Treat, generated on the shared synth.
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
import { TREAT_SONG } from './treatSong';

let muted = false;
let musicMuted = false;
/** The song plays at SFX_BASE_GAIN, the level the old loop had on the SFX bus. */
const player = createSongPlayer(createMusicSink(SFX_BASE_GAIN));

export function resumeTreatAudio(): void {
  resumeSharedAudio();
}

export function setTreatMuted(m: boolean): void {
  muted = m;
}

export function setTreatMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** The doorbell that opens a round. */
export function playDoorbell(): void {
  if (muted) return;
  tone(784, 0.5, 'sine', 0.09, 780);
  setTimeout(() => { if (!muted) tone(587, 0.7, 'sine', 0.09, 584); }, 240);
}

/** Children chorusing "trick or treat!" — three rising syllables. */
export function playChant(): void {
  if (muted) return;
  [330, 392, 494].forEach((f, i) =>
    setTimeout(() => {
      if (!muted) tone(f, 0.22, 'triangle', 0.06, f * 1.02);
    }, i * 150)
  );
}

/** A footstep / shuffle as the line gathers. */
export function playShuffle(): void {
  if (muted) return;
  noise(0.09, 0.14, 2200, 500);
}

/** The hand hovering, deciding. */
export function playHover(): void {
  if (muted) return;
  tone(520, 0.1, 'sine', 0.035, 600);
}

/** Candy landing in a paper bag. */
export function playPlop(): void {
  if (muted) return;
  noise(0.14, 0.3, 3000, 420);
  tone(170, 0.16, 'triangle', 0.07, 95);
}

/** A delighted cheer from the treated child. */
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

/** The doorstep creep (see treatSong.ts), looping under the scene. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(TREAT_SONG);
}

export function stopTrack(): void {
  player.stop();
}
