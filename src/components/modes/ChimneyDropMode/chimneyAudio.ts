/**
 * Rooftop sound for Santa's Chimney Drop, generated on the shared synth.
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
import { CHIMNEY_SONG } from './chimneySong';

let muted = false;
let musicMuted = false;
/** The song plays at SFX_BASE_GAIN, the level the old loop had on the SFX bus. */
const player = createSongPlayer(createMusicSink(SFX_BASE_GAIN));

export function resumeChimneyAudio(): void {
  resumeSharedAudio();
}

export function setChimneyMuted(m: boolean): void {
  muted = m;
}

export function setChimneyMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** Sleigh bells as the team sets off: four high strikes, each with a jingle. */
export function playBells(): void {
  if (muted) return;
  [2093, 2637, 2093, 2637].forEach((f, i) =>
    setTimeout(() => {
      if (muted) return;
      tone(f, 0.12, 'sine', 0.05, f);
      noise(0.05, 0.05, 9000, 6000);
    }, i * 70)
  );
}

/** The sleigh rushing past overhead. */
export function playWhoosh(): void {
  if (muted) return;
  noise(0.4, 0.16, 600, 3200);
}

/** "Ho ho ho!" — three falling syllables when a present is pulled back up. */
export function playHoHo(): void {
  if (muted) return;
  [196, 165, 131].forEach((f, i) =>
    setTimeout(() => {
      // Each syllable slides down a whole tone.
      if (!muted) tone(f, 0.16, 'sawtooth', 0.045, f * (8 / 9));
    }, i * 170)
  );
}

/** The present landing at the bottom of the chimney. */
export function playThud(): void {
  if (muted) return;
  noise(0.16, 0.3, 900, 120);
  tone(110, 0.2, 'sine', 0.09, 60);
}

/** A rising chime as the house lights up. */
export function playChime(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || !getAudioSettings().sfxOn) return;
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => {
      if (!muted) tone(f, 0.3, 'triangle', 0.06, f * 1.01);
    }, i * 95)
  );
}

/** A 60–90 s G major sleigh-bell carol that plays under the flight. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(CHIMNEY_SONG);
}

export function stopTrack(): void {
  player.stop();
}
