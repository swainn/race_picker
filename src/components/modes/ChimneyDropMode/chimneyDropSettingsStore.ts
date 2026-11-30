import { useSyncExternalStore } from 'react';

/** Persisted settings for Santa's Chimney Drop — module singleton + useSyncExternalStore. */
const STORAGE_KEY = 'gamified_picker_chimney_drop_settings';

export type ChimneySpeed = 'slow' | 'normal' | 'fast';

export interface ChimneyDropSettings {
  speed: ChimneySpeed;
  /** Show participant photos in the house windows. */
  useAvatars: boolean;
  sound: boolean;
  music: boolean;
}

const DEFAULT_SETTINGS: ChimneyDropSettings = {
  speed: 'normal',
  useAvatars: true,
  sound: true,
  music: true,
};

function loadSettings(): ChimneyDropSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ChimneyDropSettings>;
    const speed: ChimneySpeed =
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

function saveSettings(s: ChimneyDropSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore quota/serialization errors */
  }
}

let current: ChimneyDropSettings = loadSettings();
const listeners = new Set<() => void>();

function getSnapshot(): ChimneyDropSettings {
  return current;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateChimneyDropSettings(next: Partial<ChimneyDropSettings>): void {
  current = { ...current, ...next };
  saveSettings(current);
  listeners.forEach((l) => l());
}

export function useChimneyDropSettings(): ChimneyDropSettings {
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** Multiplier on every CHIMNEY_T duration. */
export function chimneySpeedFactor(speed: ChimneySpeed): number {
  return speed === 'slow' ? 1.4 : speed === 'fast' ? 0.62 : 1;
}
