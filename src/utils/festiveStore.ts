/**
 * Christmas mode switch. Appearance only: no engine, pick function or timing
 * may read it. Module-level singleton + useSyncExternalStore, like
 * globalAudioStore, so canvas loops can call isFestive() inside the frame.
 */
import { useSyncExternalStore } from 'react';
import { loadFromStorage, saveToStorage } from './storage';

export const FESTIVE_STORAGE_KEY = 'gamified_picker_festive';

let festive: boolean = loadFromStorage<boolean>(FESTIVE_STORAGE_KEY, false);
const listeners = new Set<() => void>();

export function isFestive(): boolean {
  return festive;
}

export function setFestive(on: boolean): void {
  if (on === festive) return;
  festive = on;
  saveToStorage(FESTIVE_STORAGE_KEY, on);
  listeners.forEach((l) => l());
}

export function subscribeFestive(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useFestive(): boolean {
  return useSyncExternalStore(subscribeFestive, isFestive);
}
