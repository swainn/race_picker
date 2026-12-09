/**
 * Shared Web Audio synth foundation for all game-mode sound. One lazily
 * created AudioContext (resumed on the first user gesture to satisfy autoplay
 * policy), one master SFX bus, and a pre-baked white-noise buffer, plus the
 * two envelope primitives (`tone`, `noise`) every mode's SFX are built from.
 *
 * Two master buses (SFX and music) follow the app-wide settings (globalAudioStore); the primitives are also gated by its sfxOn flag; per-mode
 * sound settings are enforced by each mode's own audio module on top.
 */
import { effectiveGain, getAudioSettings, subscribeAudioSettings } from './globalAudioStore';

/** Level of the `tone` / `noise` primitives, relative to the SFX master. */
export const SFX_BASE_GAIN = 0.35;
/** Base level of the music master (before the user's music volume). */
export const MUSIC_BASE_GAIN = 1;

let ctx: AudioContext | null = null;
let sfxMaster: GainNode | null = null;
let musicMaster: GainNode | null = null;
let primitiveBus: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext };

/** Lazily create (and return) the shared AudioContext, or null if unsupported. */
export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    const settings = getAudioSettings();
    sfxMaster = ctx.createGain();
    sfxMaster.gain.value = effectiveGain(1, settings.sfxOn, settings.sfxVolume);
    sfxMaster.connect(ctx.destination);
    musicMaster = ctx.createGain();
    musicMaster.gain.value = effectiveGain(MUSIC_BASE_GAIN, settings.musicOn, settings.musicVolume);
    musicMaster.connect(ctx.destination);
    primitiveBus = ctx.createGain();
    primitiveBus.gain.value = SFX_BASE_GAIN;
    primitiveBus.connect(sfxMaster);
    // Follow the settings store; a short time constant avoids clicks.
    const c = ctx;
    subscribeAudioSettings(() => {
      const s = getAudioSettings();
      sfxMaster?.gain.setTargetAtTime(effectiveGain(1, s.sfxOn, s.sfxVolume), c.currentTime, 0.015);
      musicMaster?.gain.setTargetAtTime(
        effectiveGain(MUSIC_BASE_GAIN, s.musicOn, s.musicVolume),
        c.currentTime,
        0.015
      );
    });
    // Pre-bake a short white-noise buffer for percussive sounds.
    const len = Math.floor(ctx.sampleRate * 0.5);
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  return ctx;
}

/** Resume a suspended context — call from a user gesture (e.g. Start click). */
export function resumeAudio(): void {
  const c = getAudioContext();
  if (c && c.state === 'suspended') void c.resume();
}

export function getNoiseBuffer(): AudioBuffer | null {
  getAudioContext();
  return noiseBuffer;
}

/** A sound-effect sub-bus at `gain`, feeding the SFX master. */
export function createSfxBus(gain: number): GainNode | null {
  const c = getAudioContext();
  if (!c || !sfxMaster) return null;
  const bus = c.createGain();
  bus.gain.value = gain;
  bus.connect(sfxMaster);
  return bus;
}

/** A music sub-bus at `gain`, feeding the music master. */
export function createMusicBus(gain: number): GainNode | null {
  const c = getAudioContext();
  if (!c || !musicMaster) return null;
  const bus = c.createGain();
  bus.gain.value = gain;
  bus.connect(musicMaster);
  return bus;
}

/** A single enveloped oscillator note on the SFX bus, with optional pitch slide. */
export function tone(
  freq: number,
  dur: number,
  type: OscillatorType,
  gain: number,
  slideTo?: number
): void {
  if (!getAudioSettings().sfxOn) return;
  const c = getAudioContext();
  if (!c || !primitiveBus) return;
  const t0 = c.currentTime;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(primitiveBus);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** A filtered white-noise burst on the SFX bus (explosions, impacts, hats). */
export function noise(dur: number, gain: number, lowpassFrom: number, lowpassTo: number): void {
  if (!getAudioSettings().sfxOn) return;
  const c = getAudioContext();
  if (!c || !primitiveBus || !noiseBuffer) return;
  const t0 = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const filt = c.createBiquadFilter();
  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(lowpassFrom, t0);
  filt.frequency.exponentialRampToValueAtTime(Math.max(60, lowpassTo), t0 + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filt);
  filt.connect(g);
  g.connect(primitiveBus);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}
