/**
 * Winter-lodge sound for Icicle Drop, generated on the shared synth.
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
import { ICICLE_SONG } from './icicleSong';

let muted = false;
let musicMuted = false;
/** The song plays at SFX_BASE_GAIN, the level the old loop had on the SFX bus. */
const player = createSongPlayer(createMusicSink(SFX_BASE_GAIN));
/** Sounds scheduled for later; cancelled together when the mode unmounts. */
const pending = new Set<number>();

function later(fn: () => void, ms: number): void {
  const id = window.setTimeout(() => {
    pending.delete(id);
    fn();
  }, ms);
  pending.add(id);
}

/** Drop every sound still waiting to play. The mode calls this on unmount, with stopTrack. */
export function cancelPendingSounds(): void {
  pending.forEach((id) => window.clearTimeout(id));
  pending.clear();
}

export function resumeIcicleAudio(): void {
  resumeSharedAudio();
}

export function setIcicleMuted(m: boolean): void {
  muted = m;
}

export function setIcicleMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** A countdown pip; the last one ("SUN'S OUT!") is a brighter, longer chime. */
export function playCountBeep(final: boolean): void {
  if (muted) return;
  if (final) {
    tone(1319, 0.5, 'sine', 0.09, 1320);
    tone(1976, 0.4, 'triangle', 0.04, 1978);
  } else {
    tone(880, 0.16, 'sine', 0.08, 878);
  }
}

/** One drop of meltwater: a short plink sliding up, its start pitch varied each time. */
export function playDrip(): void {
  if (muted) return;
  const start = 1400 * (1 + (Math.random() * 2 - 1) * 0.15);
  tone(start, 0.05, 'sine', 0.05, 2200);
}

/** The ice giving way: a bright snap of noise with a hard click in it. */
export function playCrack(): void {
  if (muted) return;
  noise(0.06, 0.18, 9000, 3000);
  tone(2600, 0.03, 'square', 0.05, 1400);
}

/** The groan of a cracked icicle settling; the mode plays it 120 ms after a crack. */
export function playCreak(): void {
  if (muted) return;
  tone(180, 0.35, 'sawtooth', 0.04, 120);
}

/** An icicle breaking up: three staggered high chimes over a bright burst. */
export function playShatter(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || !getAudioSettings().sfxOn) return;
  noise(0.22, 0.16, 10000, 2500);
  [2637, 3136, 3520].forEach((f, i) =>
    later(() => {
      if (!muted) tone(f, 0.18, 'triangle', 0.045, f * 0.97);
    }, i * 45)
  );
}

/** A load of snow landing: a dull low-passed whump with a falling sine under it. */
export function playThump(): void {
  if (muted) return;
  noise(0.25, 0.22, 900, 120);
  tone(90, 0.25, 'sine', 0.12, 50);
}

/** The music-box song (see icicleSong.ts), looping under the melt. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(ICICLE_SONG);
}

export function stopTrack(): void {
  player.stop();
}
