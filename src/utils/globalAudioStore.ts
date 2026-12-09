/**
 * App-wide audio settings: separate Music and Sound-effects channels, each
 * with an on/off switch and a volume. Sits above the per-mode sound/music
 * settings. Module-level singleton + useSyncExternalStore, like the per-mode
 * settings stores, so non-React audio modules can read (and subscribe to) it.
 */
import { useSyncExternalStore } from 'react';
import { loadFromStorage, saveToStorage } from './storage';

export interface AudioSettings {
  musicOn: boolean;
  musicVolume: number;
  sfxOn: boolean;
  sfxVolume: number;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  musicOn: true,
  musicVolume: 1,
  sfxOn: true,
  sfxVolume: 1,
};

const STORAGE_KEY = 'gamified_picker_audio_settings';
const LEGACY_MUTED_KEY = 'gamified_picker_global_muted';

function cleanBool(v: unknown, fallback: boolean): boolean {
  return typeof v === 'boolean' ? v : fallback;
}

function cleanVolume(v: unknown, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.min(1, Math.max(0, v));
}

function sanitize(raw: unknown, base: AudioSettings): AudioSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    musicOn: cleanBool(r.musicOn, base.musicOn),
    musicVolume: cleanVolume(r.musicVolume, base.musicVolume),
    sfxOn: cleanBool(r.sfxOn, base.sfxOn),
    sfxVolume: cleanVolume(r.sfxVolume, base.sfxVolume),
  };
}

function load(): AudioSettings {
  const saved = loadFromStorage<unknown>(STORAGE_KEY, null);
  if (saved !== null) return sanitize(saved, DEFAULT_AUDIO_SETTINGS);
  // Migrate the old single global mute.
  if (loadFromStorage<unknown>(LEGACY_MUTED_KEY, false) === true) {
    return { ...DEFAULT_AUDIO_SETTINGS, musicOn: false, sfxOn: false };
  }
  return { ...DEFAULT_AUDIO_SETTINGS };
}

let current: AudioSettings = load();
const listeners = new Set<() => void>();

export function getAudioSettings(): AudioSettings {
  return current;
}

export function updateAudioSettings(patch: Partial<AudioSettings>): void {
  const next = sanitize({ ...current, ...patch }, current);
  if (
    next.musicOn === current.musicOn &&
    next.musicVolume === current.musicVolume &&
    next.sfxOn === current.sfxOn &&
    next.sfxVolume === current.sfxVolume
  ) {
    return;
  }
  current = next;
  saveToStorage(STORAGE_KEY, current);
  listeners.forEach((l) => l());
}

export function subscribeAudioSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAudioSettings(): AudioSettings {
  return useSyncExternalStore(subscribeAudioSettings, getAudioSettings);
}

/** Final gain for a channel: base level, scaled by volume squared (perceptual taper); 0 when off. */
export function effectiveGain(base: number, on: boolean, volume: number): number {
  if (!on) return 0;
  const v = cleanVolume(volume, 1);
  return base * v * v;
}

/** @deprecated transitional; removed in Task 21. */
export function isGlobalMuted(): boolean {
  return !current.musicOn && !current.sfxOn;
}
