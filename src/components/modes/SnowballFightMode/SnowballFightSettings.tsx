import type { SnowballSpeed } from './snowballFightSettingsStore';
import { useSnowballFightSettings, updateSnowballFightSettings } from './snowballFightSettingsStore';

const SPEEDS: { value: SnowballSpeed; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
];

export function SnowballFightSettings() {
  const settings = useSnowballFightSettings();
  return (
    <>
      <fieldset>
        <legend>Pacing</legend>
        {SPEEDS.map((s) => (
          <label key={s.value}>
            <input
              type="radio"
              name="snowball-fight-speed"
              checked={settings.speed === s.value}
              onChange={() => updateSnowballFightSettings({ speed: s.value })}
            />
            <span>{s.label}</span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Kids</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.useAvatars}
            onChange={(e) => updateSnowballFightSettings({ useAvatars: e.target.checked })}
          />
          <span>Use participant photos as faces</span>
        </label>
      </fieldset>
      <fieldset>
        <legend>Sound</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.sound}
            onChange={(e) => updateSnowballFightSettings({ sound: e.target.checked })}
          />
          <span>Snowball sound effects</span>
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.music}
            onChange={(e) => updateSnowballFightSettings({ music: e.target.checked })}
          />
          <span>Sleigh-bell music</span>
        </label>
      </fieldset>
    </>
  );
}
