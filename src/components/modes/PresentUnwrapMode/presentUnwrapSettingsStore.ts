import { useSyncExternalStore } from 'react';

/** Persisted settings for Present Unwrap — module singleton + useSyncExternalStore. */
const STORAGE_KEY = 'gamified_picker_present_unwrap_settings';

export type UnwrapSpeed = 'slow' | 'normal' | 'fast';

export interface PresentUnwrapSettings {
  speed: UnwrapSpeed;
  /** Use participant photos on the gift tags. */
  useAvatars: boolean;
  sound: boolean;
  music: boolean;
}

const DEFAULT_SETTINGS: PresentUnwrapSettings = {
  speed: 'normal',
  useAvatars: true,
  sound: true,
  music: true,
};

function loadSettings(): PresentUnwrapSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PresentUnwrapSettings>;
    const speed: UnwrapSpeed =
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

function saveSettings(s: PresentUnwrapSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore quota/serialization errors */
  }
}

let current: PresentUnwrapSettings = loadSettings();
const listeners = new Set<() => void>();

function getSnapshot(): PresentUnwrapSettings {
  return current;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updatePresentUnwrapSettings(next: Partial<PresentUnwrapSettings>): void {
  current = { ...current, ...next };
  saveSettings(current);
  listeners.forEach((l) => l());
}

export function usePresentUnwrapSettings(): PresentUnwrapSettings {
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** Multiplier on every UNWRAP_T duration. */
export function unwrapSpeedFactor(speed: UnwrapSpeed): number {
  return speed === 'slow' ? 1.4 : speed === 'fast' ? 0.62 : 1;
}
