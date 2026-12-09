/**
 * Christmas-morning sound for Present Unwrap, generated on the shared synth.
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
import { UNWRAP_SONG } from './unwrapSong';

let muted = false;
let musicMuted = false;
const player = createSongPlayer(createMusicSink(SFX_BASE_GAIN));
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
  if (!ctx || !getAudioSettings().sfxOn) return;
  const e = epoch;
  [523, 659, 784, 1047, 1319].forEach((f, i) =>
    setTimeout(() => {
      if (!muted && e === epoch) tone(f, 0.26, 'square', 0.055);
    }, i * 110)
  );
}

/** The music-box song (see unwrapSong.ts), looping under the scene. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(UNWRAP_SONG);
}

export function stopTrack(): void {
  player.stop();
}
