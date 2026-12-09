/**
 * Fairground sound for Whac-a-Mole, generated on the shared synth.
 * The mode's own sound/music settings are enforced here; the master music and
 * sound-effect buses (utils/synth) follow their own toggles and volumes.
 */
import {
  createMusicSink,
  createSfxBus,
  getAudioContext,
  noise,
  resumeAudio as resumeSharedAudio,
  tone,
} from '../../../utils/synth';
import { createSongPlayer } from '../../../utils/music';
import { WHAC_A_MOLE_SONG } from './whacAMoleSong';
import { getAudioSettings } from '../../../utils/globalAudioStore';

let muted = false;
let musicMuted = false;

export function resumeWhacAudio(): void {
  resumeSharedAudio();
}

export function setWhacMuted(m: boolean): void {
  muted = m;
}

export function setWhacMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

let sfxMaster: GainNode | null = null;
function sfxBus(): GainNode | null {
  if (!sfxMaster) sfxMaster = createSfxBus(0.5);
  return sfxMaster;
}

/** Round start — the barker's whistle. */
export function playWhistle(): void {
  if (muted) return;
  tone(1480, 0.16, 'sine', 0.07, 2100);
  setTimeout(() => { if (!muted) tone(1980, 0.12, 'sine', 0.06, 1500); }, 130);
}

/** A mole bobbing up out of its hole. Short, so a busy board does not mush. */
export function playPop(): void {
  if (muted) return;
  tone(420, 0.07, 'sine', 0.05, 880);
}

/** The mallet cutting through the air on a swing — fake or real. */
export function playWhoosh(): void {
  if (muted) return;
  noise(0.16, 0.14, 1800, 260);
}

/** The hit. A wooden thud with a cartoon boing riding on top. */
export function playBonk(): void {
  if (muted) return;
  noise(0.12, 0.4, 2600, 220);
  tone(150, 0.2, 'square', 0.1, 60);
  setTimeout(() => { if (!muted) tone(660, 0.22, 'triangle', 0.07, 180); }, 60);
}

/** The knocked-out mole's little descending "ohhh". */
export function playKnockout(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || !getAudioSettings().sfxOn) return;
  const bus = sfxBus();
  if (!bus) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, t0);
  osc.frequency.exponentialRampToValueAtTime(140, t0 + 0.75);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.8);
  osc.connect(g);
  g.connect(bus);
  osc.start(t0);
  osc.stop(t0 + 0.85);
}

// ---- Carnival song -------------------------------------------------------

/** The song plays at the level the old loop had on its private music bus. */
const player = createSongPlayer(createMusicSink(0.28));

/** The carnival tune (see whacAMoleSong.ts), playing across the session like a booth left switched on. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(WHAC_A_MOLE_SONG);
}

export function stopTrack(): void {
  player.stop();
}
