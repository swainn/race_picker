/**
 * Sound for Angry Birds, generated on the shared synth. The mode's own
 * sound/music settings are enforced here; the master music and sound-effect
 * buses (utils/synth) follow their own toggles and volumes.
 */
import { createMusicSink, noise, resumeAudio as resumeSharedAudio, tone } from '../../../utils/synth';
import { createSongPlayer } from '../../../utils/music';
import { ANGRY_BIRDS_SONG } from './angryBirdsSong';

let muted = false;
let musicMuted = false;

export function resumeAngryBirdsAudio(): void {
  resumeSharedAudio();
}

export function setAngryBirdsMuted(m: boolean): void {
  muted = m;
}

export function setAngryBirdsMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** Elastic stretching as the pouch is drawn back. */
export function playStretch(): void {
  if (muted) return;
  tone(160, 0.34, 'triangle', 0.05, 320);
}

/** The pouch letting go. */
export function playLaunch(): void {
  if (muted) return;
  tone(520, 0.14, 'square', 0.09, 170);
  noise(0.1, 0.22, 3600, 800);
}

/** Wood taking a hit. */
export function playThud(strength = 1): void {
  if (muted) return;
  const g = Math.max(0.03, Math.min(0.14, 0.05 * strength));
  noise(0.14, g, 1800, 260);
  tone(120, 0.16, 'triangle', g, 70);
}

/** Planks tumbling — a short clatter. */
export function playCollapse(): void {
  if (muted) return;
  [0, 70, 150, 230].forEach((d, i) =>
    setTimeout(() => {
      if (!muted) noise(0.1, 0.15 - i * 0.025, 2200 - i * 400, 300);
    }, d)
  );
}

/** A pig going up in a puff. */
export function playPop(): void {
  if (muted) return;
  tone(880, 0.09, 'square', 0.09, 2100);
  noise(0.12, 0.2, 5200, 900);
  setTimeout(() => { if (!muted) tone(1320, 0.1, 'square', 0.06, 420); }, 60);
}

/** The pigs' snigger, for a shot that left them standing. */
export function playSnort(): void {
  if (muted) return;
  [0, 110, 220].forEach((d) =>
    setTimeout(() => { if (!muted) tone(190, 0.1, 'sawtooth', 0.05, 140); }, d)
  );
}

export function playFanfare(): void {
  if (muted) return;
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => { if (!muted) tone(f, 0.22, 'square', 0.1); }, i * 130)
  );
}

// ---- Marching theme ------------------------------------------------------

/** The song plays at the level the old loop had on its private music bus. */
const player = createSongPlayer(createMusicSink(0.28));

/** The march (see angryBirdsSong.ts), looping under play. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(ANGRY_BIRDS_SONG);
}

export function stopTrack(): void {
  player.stop();
}

/** A block giving way. Glass tinkles, wood cracks, stone thuds and crumbles. */
export function playBreak(material: 'wood' | 'stone' | 'ice'): void {
  if (muted) return;
  if (material === 'ice') {
    noise(0.16, 0.2, 7000, 2600);
    [1800, 2400, 3100].forEach((f, i) =>
      setTimeout(() => { if (!muted) tone(f, 0.09, 'triangle', 0.045, f * 1.3); }, i * 45)
    );
  } else if (material === 'wood') {
    noise(0.2, 0.26, 2600, 500);
    tone(260, 0.16, 'square', 0.05, 120);
  } else {
    noise(0.3, 0.3, 1200, 180);
    tone(110, 0.28, 'sawtooth', 0.07, 50);
  }
}
