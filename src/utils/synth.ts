/**
 * Shared Web Audio synth foundation for all game-mode sound. One lazily
 * created AudioContext (resumed on the first user gesture to satisfy autoplay
 * policy) and a pre-baked white-noise buffer, plus:
 *
 * - Two master buses, SFX and music, whose gains follow the app-wide
 *   on/off + volume settings in `globalAudioStore`. Modes hang their own
 *   sub-buses off them with `createSfxBus` / `createMusicBus`.
 * - An internal primitive bus (at `SFX_BASE_GAIN`, feeding the SFX master)
 *   for the two envelope primitives (`tone`, `noise`) every mode's SFX are
 *   built from; the primitives also return early when `sfxOn` is false.
 * - `createMusicSink`, the Web Audio `NoteSink` the shared song player
 *   (`music.ts`) plays songs through, on its own music sub-bus.
 *
 * Per-mode sound/music settings are enforced by each mode's own audio module
 * on top of all this.
 */
import { effectiveGain, getAudioSettings, subscribeAudioSettings } from './globalAudioStore';
import { midiToHz, type NoteSink } from './music';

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

/** Fade time when `silence()` cuts a music bus, short enough to stop a tail, long enough not to click. */
const SILENCE_RAMP_SEC = 0.015;

/**
 * Relative level of each percussion hit, times the song's `percGain`
 * (a hat at `percGain` matches Duel's hat).
 */
const PERC_WEIGHT = { 1: 1, 2: 1.6, 3: 3 } as const;

/**
 * A Web Audio `NoteSink` for the song player, on a music sub-bus at `level`.
 * The bus is created on the first note or hit, never at import time. Notes
 * and hits are dropped while music is off (the player keeps time regardless).
 * `silence()` fades the bus out and drops it; the next note builds a fresh one.
 */
export function createMusicSink(level: number): NoteSink {
  let bus: GainNode | null = null;

  function ready(): { c: AudioContext; out: GainNode } | null {
    if (!getAudioSettings().musicOn) return null;
    const c = getAudioContext();
    if (!c) return null;
    bus ??= createMusicBus(level);
    return bus ? { c, out: bus } : null;
  }

  /** A noise burst through a filter, decaying from `peak` over `dur`. */
  function noiseHit(
    c: AudioContext,
    out: GainNode,
    time: number,
    filterType: BiquadFilterType,
    freq: number,
    peak: number,
    dur: number
  ): void {
    const buf = getNoiseBuffer();
    if (!buf) return;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filt = c.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.value = freq;
    const g = c.createGain();
    g.gain.setValueAtTime(peak, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(out);
    src.start(time);
    src.stop(time + dur + 0.01);
  }

  return {
    now(): number | null {
      return getAudioContext()?.currentTime ?? null;
    },

    silence(): void {
      const old = bus;
      if (!old) return;
      // The next note makes a fresh bus at the normal level.
      bus = null;
      const c = getAudioContext();
      if (!c) {
        old.disconnect();
        return;
      }
      const t = c.currentTime;
      old.gain.cancelScheduledValues(t);
      old.gain.setValueAtTime(old.gain.value, t);
      old.gain.linearRampToValueAtTime(0, t + SILENCE_RAMP_SEC);
      setTimeout(() => old.disconnect(), SILENCE_RAMP_SEC * 1000 + 20);
    },

    note(midi, voice, time, durSec): void {
      const r = ready();
      if (!r) return;
      const { c, out } = r;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = voice.wave;
      const hz = midiToHz(midi);
      osc.frequency.setValueAtTime(hz, time);
      const slide = voice.slide ?? 1;
      if (slide !== 1) osc.frequency.exponentialRampToValueAtTime(Math.max(1, hz * slide), time + durSec);
      const peak = Math.max(0.0001, voice.gain);
      const attack = Math.min(voice.attack ?? 0.01, durSec * 0.5);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(peak, time + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, time + durSec);
      osc.connect(g);
      g.connect(out);
      osc.start(time);
      osc.stop(time + durSec + 0.02);
    },

    perc(hit, time, gain): void {
      const r = ready();
      if (!r) return;
      const { c, out } = r;
      const peak = Math.max(0.0001, gain * PERC_WEIGHT[hit]);
      if (hit === 1) {
        noiseHit(c, out, time, 'highpass', 6500, peak, 0.05); // hat
      } else if (hit === 2) {
        noiseHit(c, out, time, 'bandpass', 1800, peak, 0.12); // snare
      } else {
        // kick: a sine dropping 120 → 45 Hz
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120, time);
        osc.frequency.exponentialRampToValueAtTime(45, time + 0.15);
        g.gain.setValueAtTime(peak, time);
        g.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);
        osc.connect(g);
        g.connect(out);
        osc.start(time);
        osc.stop(time + 0.17);
      }
    },
  };
}
