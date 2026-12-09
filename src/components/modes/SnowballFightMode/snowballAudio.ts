/**
 * Winter-park sound for Snowball Fight, generated on the shared synth.
 * The mode's own sound/music toggles are enforced here; the master music and
 * sound-effect buses (utils/synth) follow their own toggles and volumes.
 */
import { createMusicSink, noise, resumeAudio as resumeSharedAudio, SFX_BASE_GAIN, tone } from '../../../utils/synth';
import { createSongPlayer } from '../../../utils/music';
import { SNOWBALL_SONG } from './snowballSong';

let muted = false;
let musicMuted = false;
/** The song plays at SFX_BASE_GAIN, the level the old loop had on the SFX bus. */
const player = createSongPlayer(createMusicSink(SFX_BASE_GAIN));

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

/** The sleigh-bell song (see snowballSong.ts), looping under the fight. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(SNOWBALL_SONG);
}

export function stopTrack(): void {
  player.stop();
}
