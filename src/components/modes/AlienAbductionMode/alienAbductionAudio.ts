/**
 * Synth SFX and an eerie loop for Alien Abduction — generated, no assets.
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
import { ALIEN_ABDUCTION_SONG } from './alienAbductionSong';

let muted = false;
let musicMuted = false;

export function resumeAbductionAudio(): void {
  resumeSharedAudio();
}

export function setAbductionMuted(m: boolean): void {
  muted = m;
  if (m) stopBeamHum();
}

export function setAbductionMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

// ---- One-shot effects ---------------------------------------------------

/** The saucer sliding in, beam still dark. */
export function playArrive(): void {
  if (muted) return;
  tone(180, 0.9, 'sine', 0.07, 320);
  tone(181.5, 0.9, 'sine', 0.05, 322); // slight detune = a wobbling hull
}

/** The tractor beam snapping on. */
export function playBeamOn(): void {
  if (muted) return;
  tone(240, 0.5, 'sawtooth', 0.1, 1500);
  noise(0.3, 0.2, 900, 4200);
}

/** Somebody just got caught in the beam. */
export function playCapture(): void {
  if (muted) return;
  tone(300, 0.5, 'triangle', 0.09, 1250);
  noise(0.18, 0.12, 1800, 5200);
}

/** A gust shoves someone clear. */
export function playEscape(): void {
  if (muted) return;
  noise(0.34, 0.22, 4200, 700);
  tone(520, 0.24, 'triangle', 0.06, 190);
}

/** Swallowed by the ship. */
export function playAbducted(): void {
  if (muted) return;
  tone(900, 0.28, 'square', 0.09, 2400);
  setTimeout(() => { if (!muted) noise(0.34, 0.26, 3600, 400); }, 90);
}

/** Wind picking up across the field. */
export function playGust(): void {
  if (muted) return;
  noise(0.85, 0.11, 620, 240);
}

/** The disguise drops — the survivor was one of them all along. */
export function playMorph(): void {
  if (muted) return;
  noise(0.4, 0.3, 6200, 500);
  [660, 880, 1180].forEach((f, i) =>
    setTimeout(() => { if (!muted) tone(f, 0.3, 'triangle', 0.08, f * 1.5); }, i * 80)
  );
}

/** The saucer climbing away at the end. */
export function playDepart(): void {
  if (muted) return;
  tone(420, 1.3, 'sine', 0.08, 90);
  noise(0.9, 0.12, 2600, 300);
}

/** Something going badly wrong aboard: an alarm rising in pitch. */
export function playAlarm(): void {
  if (muted) return;
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      if (!muted) tone(520 + i * 70, 0.16, 'square', 0.055, 2000);
    }, i * 230);
  }
}

/** The saucer coming apart. */
export function playExplosion(): void {
  if (muted) return;
  noise(0.75, 0.32, 1800, 90);
  tone(140, 0.7, 'sawtooth', 0.13, 40);
  setTimeout(() => { if (!muted) noise(1.3, 0.2, 900, 60); }, 110);
}

/** Canopies snapping open overhead. */
export function playChutes(): void {
  if (muted) return;
  for (let i = 0; i < 4; i++) {
    setTimeout(() => { if (!muted) noise(0.22, 0.12, 2800, 700); }, i * 170);
  }
}

export function playFanfare(): void {
  if (muted) return;
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => { if (!muted) tone(f, 0.22, 'triangle', 0.1, f * 1.01); }, i * 130)
  );
}

// ---- Sustained beam hum -------------------------------------------------

let humOsc: OscillatorNode | null = null;
let humLfo: OscillatorNode | null = null;
let humGain: GainNode | null = null;

/** A wavering theremin-ish drone that runs for as long as the beam is lit. */
export function startBeamHum(): void {
  if (muted || !getAudioSettings().sfxOn || humOsc) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const bus = beamBus();
  if (!bus) return;

  const now = ctx.currentTime;
  humGain = ctx.createGain();
  humGain.gain.setValueAtTime(0.0001, now);
  humGain.gain.exponentialRampToValueAtTime(0.05, now + 0.5);

  humOsc = ctx.createOscillator();
  humOsc.type = 'sine';
  humOsc.frequency.setValueAtTime(196, now);

  // Slow vibrato on the pitch is what makes it read as a flying saucer.
  humLfo = ctx.createOscillator();
  humLfo.type = 'sine';
  humLfo.frequency.setValueAtTime(5.5, now);
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.setValueAtTime(7, now);
  humLfo.connect(lfoDepth);
  lfoDepth.connect(humOsc.frequency);

  humOsc.connect(humGain);
  humGain.connect(bus);
  humOsc.start(now);
  humLfo.start(now);
}

export function stopBeamHum(): void {
  const ctx = getAudioContext();
  if (!ctx || !humOsc || !humGain) return;
  const now = ctx.currentTime;
  humGain.gain.cancelScheduledValues(now);
  humGain.gain.setValueAtTime(Math.max(0.0001, humGain.gain.value), now);
  humGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
  humOsc.stop(now + 0.4);
  humLfo?.stop(now + 0.4);
  humOsc = null;
  humLfo = null;
  humGain = null;
}

let beamMaster: GainNode | null = null;
function beamBus(): GainNode | null {
  if (!beamMaster) beamMaster = createSfxBus(0.5);
  return beamMaster;
}

// ---- Music: a slow, uneasy night-sky song -------------------------------

const player = createSongPlayer(createMusicSink(0.34));

/**
 * Start the song (see alienAbductionSong.ts). It deliberately plays on across
 * rounds — it is a soundtrack for the session, not a per-round cue — and stops
 * at the finale, on mute, or when the mode unmounts.
 */
export function startTrack(): void {
  if (musicMuted || player.isPlaying()) return;
  player.start(ALIEN_ABDUCTION_SONG);
}

export function stopTrack(): void {
  player.stop();
}
