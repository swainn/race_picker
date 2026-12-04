import type { UnwrapSpeed } from './presentUnwrapSettingsStore';
import { usePresentUnwrapSettings, updatePresentUnwrapSettings } from './presentUnwrapSettingsStore';

const SPEEDS: { value: UnwrapSpeed; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
];

export function PresentUnwrapSettings() {
  const settings = usePresentUnwrapSettings();
  return (
    <>
      <fieldset>
        <legend>Pacing</legend>
        {SPEEDS.map((s) => (
          <label key={s.value}>
            <input
              type="radio"
              name="present-unwrap-speed"
              checked={settings.speed === s.value}
              onChange={() => updatePresentUnwrapSettings({ speed: s.value })}
            />
            <span>{s.label}</span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Gift tags</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.useAvatars}
            onChange={(e) => updatePresentUnwrapSettings({ useAvatars: e.target.checked })}
          />
          <span>Use participant photos on the tags</span>
        </label>
      </fieldset>
      <fieldset>
        <legend>Sound</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.sound}
            onChange={(e) => updatePresentUnwrapSettings({ sound: e.target.checked })}
          />
          <span>Unwrapping sound effects</span>
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.music}
            onChange={(e) => updatePresentUnwrapSettings({ music: e.target.checked })}
          />
          <span>Music box</span>
        </label>
      </fieldset>
    </>
  );
}
