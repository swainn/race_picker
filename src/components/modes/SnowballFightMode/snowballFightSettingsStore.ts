import { useSyncExternalStore } from 'react';

/** Persisted settings for Snowball Fight — module singleton + useSyncExternalStore. */
const STORAGE_KEY = 'gamified_picker_snowball_fight_settings';

export type SnowballSpeed = 'slow' | 'normal' | 'fast';

export interface SnowballFightSettings {
  speed: SnowballSpeed;
  /** Use participant photos as the kids' faces. */
  useAvatars: boolean;
  sound: boolean;
  music: boolean;
}

const DEFAULT_SETTINGS: SnowballFightSettings = {
  speed: 'normal',
  useAvatars: true,
  sound: true,
  music: true,
};

function loadSettings(): SnowballFightSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SnowballFightSettings>;
    const speed: SnowballSpeed =
      parsed.speed === 'slow' || parsed.speed === 'fast' ? parsed.speed : 'normal';
    return {
      speed,
      useAvatars: parsed.useAvatars ?? true,
      sound: parsed.sound ?? true,
      music: parsed.music ?? true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(s: SnowballFightSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore quota/serialization errors */
  }
}

let current: SnowballFightSettings = loadSettings();
const listeners = new Set<() => void>();

function getSnapshot(): SnowballFightSettings {
  return current;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateSnowballFightSettings(next: Partial<SnowballFightSettings>): void {
  current = { ...current, ...next };
  saveSettings(current);
  listeners.forEach((l) => l());
}

export function useSnowballFightSettings(): SnowballFightSettings {
  return useSyncExternalStore(subscribe, getSnapshot);
}

/**
 * Multiplier on every SNOW_T duration: slow 1.4, normal 1, fast 0.62.
 * Bigger is slower — the inverse of Turkey Escape's time scale.
 */
export function snowballSpeedFactor(speed: SnowballSpeed): number {
  return speed === 'slow' ? 1.4 : speed === 'fast' ? 0.62 : 1;
}
