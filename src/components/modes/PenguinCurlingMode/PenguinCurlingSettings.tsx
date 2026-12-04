import type { CurlingSpeed } from './penguinCurlingSettingsStore';
import { usePenguinCurlingSettings, updatePenguinCurlingSettings } from './penguinCurlingSettingsStore';

const SPEEDS: { value: CurlingSpeed; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
];

export function PenguinCurlingSettings() {
  const settings = usePenguinCurlingSettings();
  return (
    <>
      <fieldset>
        <legend>Pacing</legend>
        {SPEEDS.map((s) => (
          <label key={s.value}>
            <input
              type="radio"
              name="penguin-curling-speed"
              checked={settings.speed === s.value}
              onChange={() => updatePenguinCurlingSettings({ speed: s.value })}
            />
            <span>{s.label}</span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Penguins</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.useAvatars}
            onChange={(e) => updatePenguinCurlingSettings({ useAvatars: e.target.checked })}
          />
          <span>Use participant photos on the penguins</span>
        </label>
      </fieldset>
      <fieldset>
        <legend>Sound</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.sound}
            onChange={(e) => updatePenguinCurlingSettings({ sound: e.target.checked })}
          />
          <span>Rink sound effects</span>
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.music}
            onChange={(e) => updatePenguinCurlingSettings({ music: e.target.checked })}
          />
          <span>Rink music</span>
        </label>
      </fieldset>
    </>
  );
}
