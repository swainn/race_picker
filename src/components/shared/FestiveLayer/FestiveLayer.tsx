import { useMemo, type CSSProperties } from 'react';
import './FestiveLayer.css';

interface Flake {
  left: number; // %
  delay: number; // s (negative)
  dur: number; // s
  size: number; // px
  opacity: number;
  drift: number; // px
  glyph: string;
}

const FLAKE_COUNT = 36;
const BULB_COUNT = 28;

function makeFlakes(count: number): Flake[] {
  return Array.from({ length: count }, () => ({
    left: Math.random() * 100,
    delay: -Math.random() * 10,
    dur: 7 + Math.random() * 7,
    size: 8 + Math.random() * 10,
    opacity: 0.35 + Math.random() * 0.45,
    drift: (Math.random() - 0.5) * 80,
    glyph: Math.random() < 0.25 ? '❄' : '•',
  }));
}

export function FestiveLayer() {
  const flakes = useMemo(() => makeFlakes(FLAKE_COUNT), []);

  return (
    <div className="festive-layer" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="festive-layer__flake"
          style={
            {
              left: `${f.left}%`,
              animationDelay: `${f.delay}s`,
              animationDuration: `${f.dur}s`,
              fontSize: `${f.size}px`,
              opacity: f.opacity,
              '--flake-drift': `${f.drift}px`,
            } as CSSProperties
          }
        >
          {f.glyph}
        </span>
      ))}
    </div>
  );
}

export function FestiveLights() {
  return (
    <div className="festive-lights" aria-hidden="true">
      {Array.from({ length: BULB_COUNT }, (_, i) => (
        <span key={i} className="festive-lights__bulb" />
      ))}
    </div>
  );
}
