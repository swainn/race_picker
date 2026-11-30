import type { IcicleSpeed } from './icicleDropSettingsStore';
import { useIcicleDropSettings, updateIcicleDropSettings } from './icicleDropSettingsStore';

const SPEEDS: { value: IcicleSpeed; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
];

export function IcicleDropSettings() {
  const settings = useIcicleDropSettings();
  return (
    <>
      <fieldset>
        <legend>Pacing</legend>
        {SPEEDS.map((s) => (
          <label key={s.value}>
            <input
              type="radio"
              name="icicle-drop-speed"
              checked={settings.speed === s.value}
              onChange={() => updateIcicleDropSettings({ speed: s.value })}
            />
            <span>{s.label}</span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Skiers</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.useAvatars}
            onChange={(e) => updateIcicleDropSettings({ useAvatars: e.target.checked })}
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
            onChange={(e) => updateIcicleDropSettings({ sound: e.target.checked })}
          />
          <span>Ice sound effects</span>
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.music}
            onChange={(e) => updateIcicleDropSettings({ music: e.target.checked })}
          />
          <span>Music-box tune</span>
        </label>
      </fieldset>
    </>
  );
}
