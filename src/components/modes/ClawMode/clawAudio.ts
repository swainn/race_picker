/**
 * Arcade-cabinet sound for The Claw, generated on the shared synth.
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
import { getAudioSettings } from '../../../utils/globalAudioStore';
import { createSongPlayer } from '../../../utils/music';
import { CLAW_SONG } from './clawSong';

let muted = false;
let musicMuted = false;
/** The song plays at 0.3, the gain the old loop's private music bus had. */
const player = createSongPlayer(createMusicSink(0.3));

export function resumeClawAudio(): void {
  resumeSharedAudio();
}

export function setClawMuted(m: boolean): void {
  muted = m;
  if (m) stopMotor();
}

export function setClawMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** Coin drop / round start. */
export function playCoin(): void {
  if (muted) return;
  tone(1180, 0.08, 'square', 0.08, 1600);
  setTimeout(() => { if (!muted) tone(1560, 0.13, 'square', 0.08, 1900); }, 70);
}

/** The prongs clamping shut. */
export function playClamp(): void {
  if (muted) return;
  noise(0.09, 0.3, 4200, 900);
  tone(220, 0.12, 'square', 0.08, 120);
}

/** Prongs springing open to release. */
export function playRelease(): void {
  if (muted) return;
  noise(0.07, 0.22, 3200, 1400);
  tone(420, 0.1, 'square', 0.06, 700);
}

/** A toy tumbling down the prize chute. */
export function playChute(): void {
  if (muted) return;
  [0, 90, 170].forEach((d, i) =>
    setTimeout(() => {
      if (!muted) {
        noise(0.12, 0.26 - i * 0.05, 2400 - i * 600, 400);
        tone(180 - i * 30, 0.13, 'triangle', 0.07, 90);
      }
    }, d)
  );
}

/** The reverent "oooooh" as the claw descends — detuned voices swelling. */
export function playAwe(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || !getAudioSettings().sfxOn) return;
  const bus = sfxBus();
  if (!bus) return;
  const t0 = ctx.currentTime;
  // A vowel-ish stack: root, fifth, octave, slightly detuned so it wavers.
  [196, 294, 392].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f * (1 + (i - 1) * 0.004), t0);
    osc.frequency.linearRampToValueAtTime(f * 1.06, t0 + 1.5);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.045, t0 + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.7);
    osc.connect(g);
    g.connect(bus);
    osc.start(t0);
    osc.stop(t0 + 1.75);
  });
}

export function playFanfare(): void {
  if (muted) return;
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => { if (!muted) tone(f, 0.22, 'square', 0.1); }, i * 130)
  );
}

let sfxMaster: GainNode | null = null;
function sfxBus(): GainNode | null {
  if (!sfxMaster) sfxMaster = createSfxBus(0.5);
  return sfxMaster;
}

// ---- Gantry motor: runs only while the claw is moving -------------------

let motorOsc: OscillatorNode | null = null;
let motorGain: GainNode | null = null;

export function startMotor(): void {
  if (muted || !getAudioSettings().sfxOn || motorOsc) return;
  const ctx = getAudioContext();
  const bus = sfxBus();
  if (!ctx || !bus) return;
  const t0 = ctx.currentTime;
  motorGain = ctx.createGain();
  motorGain.gain.setValueAtTime(0.0001, t0);
  motorGain.gain.exponentialRampToValueAtTime(0.035, t0 + 0.12);
  motorOsc = ctx.createOscillator();
  motorOsc.type = 'sawtooth';
  motorOsc.frequency.setValueAtTime(78, t0);
  motorOsc.connect(motorGain);
  motorGain.connect(bus);
  motorOsc.start(t0);
}

export function stopMotor(): void {
  const ctx = getAudioContext();
  if (!ctx || !motorOsc || !motorGain) return;
  const t0 = ctx.currentTime;
  motorGain.gain.cancelScheduledValues(t0);
  motorGain.gain.setValueAtTime(Math.max(0.0001, motorGain.gain.value), t0);
  motorGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
  motorOsc.stop(t0 + 0.18);
  motorOsc = null;
  motorGain = null;
}

// ---- Attract-mode arcade song -------------------------------------------

/** The song (see clawSong.ts), left running across the session like a cabinet left switched on. */
export function startTrack(): void {
  if (musicMuted) return;
  player.start(CLAW_SONG);
}

export function stopTrack(): void {
  player.stop();
}
