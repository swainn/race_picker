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

beforeEach(() => { vi.restoreAllMocks(); vi.resetModules(); vi.unstubAllGlobals(); });

describe('globalAudioStore', () => {
  it('defaults to everything on at full volume', async () => {
    stubStorage();
    const { getAudioSettings, DEFAULT_AUDIO_SETTINGS } = await import('./globalAudioStore');
    expect(getAudioSettings()).toEqual(DEFAULT_AUDIO_SETTINGS);
    expect(DEFAULT_AUDIO_SETTINGS).toEqual({ musicOn: true, musicVolume: 1, sfxOn: true, sfxVolume: 1 });
  });

  it('migrates the old global mute to both channels off', async () => {
    stubStorage({ gamified_picker_global_muted: 'true' });
    const { getAudioSettings } = await import('./globalAudioStore');
    expect(getAudioSettings()).toEqual({ musicOn: false, musicVolume: 1, sfxOn: false, sfxVolume: 1 });
  });

  it.each(['false', 'garbage'])('ignores a legacy mute value of %s', async (legacy) => {
    stubStorage({ gamified_picker_global_muted: legacy });
    const { getAudioSettings, DEFAULT_AUDIO_SETTINGS } = await import('./globalAudioStore');
    expect(getAudioSettings()).toEqual(DEFAULT_AUDIO_SETTINGS);
  });

  it('prefers the new key over the legacy one', async () => {
    stubStorage({
      gamified_picker_global_muted: 'true',
      gamified_picker_audio_settings: JSON.stringify({ musicOn: true, sfxOn: false }),
    });
    const { getAudioSettings } = await import('./globalAudioStore');
    expect(getAudioSettings().musicOn).toBe(true);
    expect(getAudioSettings().sfxOn).toBe(false);
    expect(getAudioSettings().musicVolume).toBe(1);
    expect(getAudioSettings().sfxVolume).toBe(1);
  });

  it('repairs corrupt saved values', async () => {
    stubStorage({ gamified_picker_audio_settings: '{"musicVolume":5,"sfxVolume":"abc","musicOn":"yes"}' });
    let store = await import('./globalAudioStore');
    expect(store.getAudioSettings()).toMatchObject({ musicVolume: 1, sfxVolume: 1, musicOn: true });

    vi.resetModules();
    stubStorage({ gamified_picker_audio_settings: '{"musicVolume":-2}' });
    store = await import('./globalAudioStore');
    expect(store.getAudioSettings().musicVolume).toBe(0);

    vi.resetModules();
    stubStorage({ gamified_picker_audio_settings: 'not json' });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    store = await import('./globalAudioStore');
    expect(store.getAudioSettings()).toEqual(store.DEFAULT_AUDIO_SETTINGS);
  });

  it('saves, notifies once per real change, and clamps', async () => {
    const data = stubStorage();
    const { getAudioSettings, updateAudioSettings, subscribeAudioSettings } = await import('./globalAudioStore');
    const listener = vi.fn();
    subscribeAudioSettings(listener);
    updateAudioSettings({ musicVolume: 0.4 });
    updateAudioSettings({ musicVolume: 0.4 });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(JSON.parse(data.get('gamified_picker_audio_settings')!).musicVolume).toBe(0.4);
    updateAudioSettings({ sfxVolume: 7 });
    expect(getAudioSettings().sfxVolume).toBe(1);
  });

  it('stops notifying after unsubscribe', async () => {
    stubStorage();
    const { updateAudioSettings, subscribeAudioSettings } = await import('./globalAudioStore');
    const listener = vi.fn();
    const unsubscribe = subscribeAudioSettings(listener);
    updateAudioSettings({ musicVolume: 0.3 });
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    updateAudioSettings({ musicVolume: 0.6 });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('returns a new object on change and the same object otherwise', async () => {
    stubStorage();
    const { getAudioSettings, updateAudioSettings } = await import('./globalAudioStore');
    const a = getAudioSettings();
    updateAudioSettings({ musicOn: true });
    expect(getAudioSettings()).toBe(a);
    updateAudioSettings({ musicOn: false });
    const b = getAudioSettings();
    expect(b).not.toBe(a);
    expect(a.musicOn).toBe(true);
  });

  describe('effectiveGain', () => {
    it('scales by volume squared and respects on/off', async () => {
      stubStorage();
      const { effectiveGain } = await import('./globalAudioStore');
      expect(effectiveGain(0.35, true, 1)).toBe(0.35);
      expect(effectiveGain(0.35, true, 0.5)).toBeCloseTo(0.0875);
      expect(effectiveGain(0.35, true, 0)).toBe(0);
      expect(effectiveGain(0.35, false, 1)).toBe(0);
      expect(effectiveGain(0.35, true, NaN)).toBe(0.35);
    });
  });
});
