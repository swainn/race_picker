import { describe, expect, it } from 'vitest';
import * as themes from './themes';
import { FESTIVE, festiveTheme, type WinnerTheme } from './themes';

const ALL: WinnerTheme[] = Object.entries(themes)
  .filter(([name]) => name.endsWith('Theme') && name !== 'festiveTheme')
  .map(([, value]) => value as WinnerTheme);

describe('festiveTheme', () => {
  it('finds every mode theme', () => {
    expect(ALL.length).toBeGreaterThanOrEqual(20);
  });

  it.each(ALL.map((t, i) => [i, t] as const))('recolours theme %i and keeps its character', (_i, theme) => {
    const frozen = Object.freeze({ ...theme });
    const out = festiveTheme(frozen);
    expect(out).not.toBe(frozen);
    expect(out.accent).toBe(FESTIVE.red);
    expect(out.headlineColor).toBe(FESTIVE.gold);
    expect(out.textColor).toBe(FESTIVE.snow);
    expect(out.fontFamily).toBe(theme.fontFamily);
    expect(out.letterSpacing).toBe(theme.letterSpacing);
    expect(out.buttonStyle).toBe(theme.buttonStyle);
    expect(out.finalsAccent).toBe(theme.finalsAccent);
    expect(out.finalsBgGradient).toBe(theme.finalsBgGradient);
    expect(out.finalsTextColor).toBe(theme.finalsTextColor);
  });
});
