import { describe, expect, it } from 'vitest';
import {
  FESTIVE_COLORS, drawBauble, drawLightString, drawSantaHat, drawSnowCap, drawSnowfall,
  festiveColor, snowflakeAt,
} from './festiveDraw';

/** Records every call and assignment; enough of a 2D context for balance checks. */
function fakeCtx() {
  const calls: string[] = [];
  const target: Record<string, unknown> = {};
  const ctx = new Proxy(target, {
    get: (t, prop: string) => {
      if (prop in t) return t[prop];
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
        return () => ({ addColorStop: () => {} });
      }
      return () => { calls.push(prop); };
    },
    set: (t, prop: string, value) => { t[prop] = value; return true; },
  }) as unknown as CanvasRenderingContext2D;
  const count = (name: string) => calls.filter((c) => c === name).length;
  return { ctx, calls, count };
}

describe('festiveColor', () => {
  it('cycles the palette, including for negative indices', () => {
    expect(festiveColor(0)).toBe(FESTIVE_COLORS[0]);
    expect(festiveColor(FESTIVE_COLORS.length)).toBe(FESTIVE_COLORS[0]);
    expect(festiveColor(-1)).toBe(FESTIVE_COLORS[FESTIVE_COLORS.length - 1]);
  });

  it('only holds colours light enough for dark text', () => {
    for (const hex of FESTIVE_COLORS) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      expect(0.2126 * r + 0.7152 * g + 0.0722 * b, hex).toBeGreaterThan(110);
    }
  });
});

describe('canvas helpers', () => {
  const helpers: [string, (ctx: CanvasRenderingContext2D) => void][] = [
    ['drawSantaHat', (ctx) => drawSantaHat(ctx, 50, 50, 12)],
    ['drawSantaHat flipped', (ctx) => drawSantaHat(ctx, 50, 50, 12, true)],
    ['drawBauble', (ctx) => drawBauble(ctx, 10, 10, 5, '#E8505B')],
    ['drawSnowCap', (ctx) => drawSnowCap(ctx, 0, 20, 200)],
    ['drawLightString', (ctx) => drawLightString(ctx, 0, 0, 300, 0, 12, 1234)],
    ['drawSnowfall', (ctx) => drawSnowfall(ctx, 400, 600, 5000)],
  ];

  it.each(helpers)('%s paints something and restores the context', (_name, run) => {
    const { ctx, count } = fakeCtx();
    run(ctx);
    expect(count('fill') + count('stroke') + count('fillRect')).toBeGreaterThan(0);
    expect(count('save')).toBeGreaterThan(0);
    expect(count('restore')).toBe(count('save'));
  });

  it('never uses shadowBlur', () => {
    for (const [, run] of helpers) {
      const { ctx } = fakeCtx();
      run(ctx);
      // The fake's get trap returns a stub for any unset property, so test for
      // an assignment (the set trap stores it on the target) instead.
      expect('shadowBlur' in ctx).toBe(false);
    }
  });

  it('does nothing for a zero-size hat', () => {
    const { ctx, calls } = fakeCtx();
    drawSantaHat(ctx, 0, 0, 0);
    expect(calls).toHaveLength(0);
  });
});

describe('snowflakeAt', () => {
  it('keeps every flake inside the box at any time', () => {
    for (let i = 0; i < 60; i++) {
      for (const now of [0, 1, 999, 60_000, 3_600_000, 86_400_000]) {
        const f = snowflakeAt(i, now, 400, 600);
        expect(f.x).toBeGreaterThanOrEqual(0);
        expect(f.x).toBeLessThan(400);
        expect(f.y).toBeGreaterThanOrEqual(-2 * f.r);
        expect(f.y).toBeLessThanOrEqual(600 + 2 * f.r);
        expect(f.r).toBeGreaterThanOrEqual(1);
        expect(f.r).toBeLessThanOrEqual(2.6);
        expect(f.alpha).toBeGreaterThanOrEqual(0.35);
        expect(f.alpha).toBeLessThanOrEqual(0.85);
      }
    }
  });

  it('is deterministic, spreads the flakes out, and falls', () => {
    expect(snowflakeAt(7, 1234, 400, 600)).toEqual(snowflakeAt(7, 1234, 400, 600));
    const xs = new Set(Array.from({ length: 40 }, (_, i) => Math.round(snowflakeAt(i, 0, 400, 600).x)));
    expect(xs.size).toBeGreaterThan(25);
    const a = snowflakeAt(3, 0, 400, 100_000);
    const b = snowflakeAt(3, 1000, 400, 100_000);
    expect(b.y - a.y).toBeGreaterThanOrEqual(18);
    expect(b.y - a.y).toBeLessThanOrEqual(46);
  });
});
