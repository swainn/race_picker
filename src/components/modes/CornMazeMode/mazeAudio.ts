/**
 * Field sound for Corn Maze, generated on the shared synth.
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
import { MAZE_SONG } from './mazeSong';

let muted = false;
let musicMuted = false;
/** The song plays at SFX_BASE_GAIN, the level the old loop had on the SFX bus. */
const player = createSongPlayer(createMusicSink(SFX_BASE_GAIN));

export function resumeMazeAudio(): void {
  resumeSharedAudio();
}

export function setMazeMuted(m: boolean): void {
  muted = m;
}

export function setMazeMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** A cowbell clank as everyone is sent into the corn. */
export function playStart(): void {
  if (muted) return;
  tone(660, 0.28, 'square', 0.06, 640);
  tone(990, 0.22, 'triangle', 0.05, 960);
  setTimeout(() => { if (!muted) tone(660, 0.4, 'square', 0.055, 630); }, 190);
}

/** Leaves brushing past: a short, bright, quiet burst of noise. */
export function playRustle(): void {
  if (muted) return;
  noise(0.07, 0.06, 6500, 2600);
}

/** A little "hm?" from a runner stuck at a junction. */
export function playPuzzled(): void {
  if (muted) return;
  tone(392, 0.16, 'sine', 0.04, 523);
}

/** The horn that says somebody is out. */
export function playHorn(): void {
  if (muted) return;
  tone(196, 0.75, 'sawtooth', 0.07, 192);
  tone(294, 0.75, 'sawtooth', 0.045, 290);
}

/** A cheer from the pumpkin patch. */
export function playCheer(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || !getAudioSettings().sfxOn) return;
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => {
      if (!muted) tone(f, 0.26, 'square', 0.055, f * 1.01);
    }, 260 + i * 95)
  );
}

/** A slow, wandering plucked song that plays under the maze. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(MAZE_SONG);
}

export function stopTrack(): void {
  player.stop();
}
