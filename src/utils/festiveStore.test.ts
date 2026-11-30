import { beforeEach, describe, expect, it, vi } from 'vitest';

function stubStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  });
  return data;
}

beforeEach(() => { vi.resetModules(); vi.unstubAllGlobals(); });

describe('festiveStore', () => {
  it('is off by default', async () => {
    stubStorage();
    const { isFestive } = await import('./festiveStore');
    expect(isFestive()).toBe(false);
  });

  it('loads a saved value', async () => {
    stubStorage({ gamified_picker_festive: 'true' });
    const { isFestive } = await import('./festiveStore');
    expect(isFestive()).toBe(true);
  });

  it('saves and notifies on change, and only on change', async () => {
    const data = stubStorage();
    const { isFestive, setFestive, subscribeFestive } = await import('./festiveStore');
    const listener = vi.fn();
    const unsubscribe = subscribeFestive(listener);
    setFestive(true);
    setFestive(true);
    expect(isFestive()).toBe(true);
    expect(data.get('gamified_picker_festive')).toBe('true');
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    setFestive(false);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('stays off when storage throws', async () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { isFestive, setFestive } = await import('./festiveStore');
    expect(isFestive()).toBe(false);
    expect(() => setFestive(true)).not.toThrow();
    expect(isFestive()).toBe(true);
  });
});
