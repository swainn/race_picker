import type { ChimneySpeed } from './chimneyDropSettingsStore';
import { useChimneyDropSettings, updateChimneyDropSettings } from './chimneyDropSettingsStore';

const SPEEDS: { value: ChimneySpeed; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
];

export function ChimneyDropSettings() {
  const settings = useChimneyDropSettings();
  return (
    <>
      <fieldset>
        <legend>Pacing</legend>
        {SPEEDS.map((s) => (
          <label key={s.value}>
            <input
              type="radio"
              name="chimney-drop-speed"
              checked={settings.speed === s.value}
              onChange={() => updateChimneyDropSettings({ speed: s.value })}
            />
            <span>{s.label}</span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Houses</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.useAvatars}
            onChange={(e) => updateChimneyDropSettings({ useAvatars: e.target.checked })}
          />
          <span>Show participant photos in the windows</span>
        </label>
      </fieldset>
      <fieldset>
        <legend>Sound</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.sound}
            onChange={(e) => updateChimneyDropSettings({ sound: e.target.checked })}
          />
          <span>Sleigh sound effects</span>
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.music}
            onChange={(e) => updateChimneyDropSettings({ music: e.target.checked })}
          />
          <span>Sleigh-bell music</span>
        </label>
      </fieldset>
    </>
  );
}
