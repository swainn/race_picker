import { useSyncExternalStore } from 'react';

/** Persisted settings for the Icicle Drop — module singleton + useSyncExternalStore. */
const STORAGE_KEY = 'gamified_picker_icicle_drop_settings';

export type IcicleSpeed = 'slow' | 'normal' | 'fast';

export interface IcicleDropSettings {
  speed: IcicleSpeed;
  /** Use participant photos as the skiers' faces. */
  useAvatars: boolean;
  sound: boolean;
  music: boolean;
}

const DEFAULT_SETTINGS: IcicleDropSettings = {
  speed: 'normal',
  useAvatars: true,
  sound: true,
  music: true,
};

function loadSettings(): IcicleDropSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<IcicleDropSettings>;
    const speed: IcicleSpeed =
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

function saveSettings(s: IcicleDropSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore quota/serialization errors */
  }
}

let current: IcicleDropSettings = loadSettings();
const listeners = new Set<() => void>();

function getSnapshot(): IcicleDropSettings {
  return current;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateIcicleDropSettings(next: Partial<IcicleDropSettings>): void {
  current = { ...current, ...next };
  saveSettings(current);
  listeners.forEach((l) => l());
}

export function useIcicleDropSettings(): IcicleDropSettings {
  return useSyncExternalStore(subscribe, getSnapshot);
}

/** Multiplier on every ICE_T duration: slow 1.4, normal 1, fast 0.62. */
export function icicleSpeedFactor(speed: IcicleSpeed): number {
  return speed === 'slow' ? 1.4 : speed === 'fast' ? 0.62 : 1;
}
