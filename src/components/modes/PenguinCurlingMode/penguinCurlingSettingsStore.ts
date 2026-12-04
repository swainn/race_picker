import { useSyncExternalStore } from 'react';

/** Persisted settings for Penguin Curling — module singleton + useSyncExternalStore. */
const STORAGE_KEY = 'gamified_picker_penguin_curling_settings';

export type CurlingSpeed = 'slow' | 'normal' | 'fast';

export interface PenguinCurlingSettings {
  speed: CurlingSpeed;
  /** Use participant photos as the penguins. */
  useAvatars: boolean;
  sound: boolean;
  music: boolean;
}

const DEFAULT_SETTINGS: PenguinCurlingSettings = {
  speed: 'normal',
  useAvatars: true,
  sound: true,
  music: true,
};

function loadSettings(): PenguinCurlingSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PenguinCurlingSettings>;
    const speed: CurlingSpeed =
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

function saveSettings(s: PenguinCurlingSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore quota/serialization errors */
  }
}

let current: PenguinCurlingSettings = loadSettings();
const listeners = new Set<() => void>();

function getSnapshot(): PenguinCurlingSettings {
  return current;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updatePenguinCurlingSettings(next: Partial<PenguinCurlingSettings>): void {
  current = { ...current, ...next };
  saveSettings(current);
  listeners.forEach((l) => l());
}

export function usePenguinCurlingSettings(): PenguinCurlingSettings {
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** Multiplier on every CURL_T duration: slow 1.4, normal 1, fast 0.62. */
export function curlingSpeedFactor(speed: CurlingSpeed): number {
  return speed === 'slow' ? 1.4 : speed === 'fast' ? 0.62 : 1;
}
