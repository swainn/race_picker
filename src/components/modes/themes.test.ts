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
    // Outline buttons print their label in the accent colour on the card, so
    // those themes take gold; solid buttons sit on a red fill.
    expect(out.accent).toBe(theme.buttonStyle === 'outline' ? FESTIVE.gold : FESTIVE.red);
    expect(out.accentSoft).toMatch(/^rgba\(/);
    expect(out.bgGradient).toContain(FESTIVE.pine);
    expect(out.headlineColor).toBe(FESTIVE.gold);
    expect(out.textColor).toBe(FESTIVE.snow);
    expect(out.fontFamily).toBe(theme.fontFamily);
    expect(out.letterSpacing).toBe(theme.letterSpacing);
    expect(out.buttonStyle).toBe(theme.buttonStyle);
    expect(out.finalsAccent).toBe(theme.finalsAccent);
    expect(out.finalsBgGradient).toBe(theme.finalsBgGradient);
    expect(out.finalsTextColor).toBe(theme.finalsTextColor);
  });

  // WinnerDialog.css: an outline button's label is var(--wd-accent) on the
  // card's gradient; a solid button's label is #fff on var(--wd-accent).
  it.each(ALL.map((t, i) => [i, t.buttonStyle ?? 'solid', t] as const))(
    'theme %i (%s button) has a readable primary button label',
    (_i, _style, theme) => {
      const out = festiveTheme(theme);
      const pairs: [string, string][] =
        out.buttonStyle === 'outline'
          ? gradientStops(out.bgGradient).map((stop) => [out.accent, stop])
          : [['#ffffff', out.accent]];
      expect(pairs.length).toBeGreaterThan(0);
      for (const [fg, bg] of pairs) {
        expect(contrastRatio(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
});

function gradientStops(gradient: string): string[] {
  return gradient.match(/#[0-9a-f]{6}\b/gi) ?? [];
}

/** WCAG 2 contrast ratio of two #rrggbb colours. */
function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
