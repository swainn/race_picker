import { useEffect, useRef } from 'react';
import type { Entry } from '../../../types';
import { generateColor } from '../../../utils/colors';
import { getPreferredEntryImage } from '../../../utils/entryImages';
import { WinnerDialog } from '../../shared/WinnerDialog/WinnerDialog';
import type { WinnerTheme } from '../themes';
import {
  CHIMNEY,
  CHIMNEY_T,
  chimneyTop,
  easeInOut,
  easeInQuad,
  easeOutQuad,
  entryPoint,
  exitPoint,
  hoverPoint,
  layoutHouses,
  pickHouse,
  planFlight,
  type HouseSpot,
  type Pass,
} from './chimneyEngine';
import {
  ROOF_COLORS,
  drawHouse,
  drawNight,
  drawPresent,
  drawSleigh,
  drawSmoke,
  drawSparkles,
  drawTerrace,
} from './chimneySprites';
import { isFestive } from '../../../utils/festiveStore';
import { useChimneyDropSettings, chimneySpeedFactor } from './chimneyDropSettingsStore';
import * as audio from './chimneyAudio';
import './ChimneyDropGame.css';

export interface ChimneyWinnerDisplay {
  name: string;
  imageDataUrl?: string;
  allImages?: string[];
  /** The last house left on the street — picked only because nobody else remains. */
  isLastPlayer?: boolean;
  /** The very first delivery, so first place overall. */
  isChampion?: boolean;
}

interface Props {
  theme: WinnerTheme;
  entries: Entry[];
  allEntries: Entry[];
  onWinner: (chosen: Entry) => void;
  onRaceComplete: () => void;
  onShowFinalStandings?: () => void;
  isRacing: boolean;
  currentWinner: ChimneyWinnerDisplay | null;
}

interface Point { x: number; y: number }

type Phase = 'ready' | 'enter' | 'lower' | 'tease' | 'exit' | 'drop' | 'glow' | 'done';
type TimedPhase = keyof typeof CHIMNEY_T;

interface House {
  entry: Entry;
  color: string;
  roof: string;
  initials: string;
  spot: HouseSpot;
  avatar: HTMLImageElement | null;
  delivered: boolean;
}

/** A frame longer than this (tab was hidden) advances the flight by only this much. */
const MAX_FRAME_MS = 250;
/** How far from its hover point the sleigh starts to light up a house. */
const HOPE_RADIUS = 120;
/** The falling present shrinks to this, times the house scale, to fit the chimney mouth. */
const PRESENT_IN_CHIMNEY = 0.55;

/** Shortest unique-ish initials, same approach as the other modes. */
function computeInitials(entries: Entry[]): string[] {
  const initialsFor = (name: string, extra = 0) => {
    const words = name.split(' ').filter(Boolean);
    const base = words.map((w) => w[0]?.toUpperCase()).join('');
    if (extra <= 0 || words.length === 0) return base;
    return base + words[0].slice(1, 1 + extra).toLowerCase();
  };
  const result = entries.map((e) => initialsFor(e.name));
  for (let pass = 1; pass <= 2; pass++) {
    const buckets = new Map<string, number[]>();
    result.forEach((v, i) => {
      const list = buckets.get(v) ?? [];
      list.push(i);
      buckets.set(v, list);
    });
    let dupes = false;
    buckets.forEach((idx) => {
      if (idx.length > 1) {
        dupes = true;
        idx.forEach((i) => { result[i] = initialsFor(entries[i].name, pass); });
      }
    });
    if (!dupes) break;
  }
  return result;
}

/** Photos are decoded once per data URL and shared across rounds. */
const imageCache = new Map<string, HTMLImageElement>();
function imageFor(url: string | undefined): HTMLImageElement | null {
  if (!url) return null;
  const hit = imageCache.get(url);
  if (hit) return hit;
  const img = new Image();
  img.src = url;
  imageCache.set(url, img);
  return img;
}

const lerp = (a: Point, b: Point, e: number): Point => ({
  x: a.x + (b.x - a.x) * e,
  y: a.y + (b.y - a.y) * e,
});

export function ChimneyDropGame(props: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const settings = useChimneyDropSettings();
  useEffect(() => { audio.setChimneyMuted(!settings.sound); }, [settings.sound]);
  useEffect(() => { audio.setChimneyMusicMuted(!settings.music); }, [settings.music]);
  const speedRef = useRef(settings.speed);
  speedRef.current = settings.speed;
  const avatarsRef = useRef(settings.useAvatars);
  avatarsRef.current = settings.useAvatars;
  useEffect(() => () => { audio.stopTrack(); }, []);

  const phaseRef = useRef<Phase>('ready');
  /**
   * Time into the current phase, in unscaled CHIMNEY_T ms. The clock is scaled
   * rather than the deadline, so a pacing change mid-phase carries on from the
   * same point instead of making the sleigh jump.
   */
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef(0);
  const housesRef = useRef<House[]>([]);
  const rosterSigRef = useRef('');
  const passesRef = useRef<Pass[]>([]);
  const passIdxRef = useRef(0);
  const chosenRef = useRef(-1);
  const declaredRef = useRef(false);

  /** The point the ribbon hangs from, in canvas coordinates. */
  const sleighRef = useRef<Point>({ x: 0, y: 0 });
  const sleighFromRef = useRef<Point>({ x: 0, y: 0 });
  /** How far the present hangs below the sleigh. */
  const dangleRef = useRef(0);
  const swayRef = useRef(0);
  /** The present once it has let go of the ribbon, and where it let go. */
  const fallingRef = useRef<{ x: number; y: number; spin: number; scale: number } | null>(null);
  const fallFromRef = useRef<Point>({ x: 0, y: 0 });
  const deliveredAtRef = useRef(0);

  const enterPhase = (next: Phase) => {
    phaseRef.current = next;
    elapsedRef.current = 0;
    sleighFromRef.current = { ...sleighRef.current };
  };

  /** Line the street with houses (also used between rounds). */
  const seedHouses = (list: Entry[]) => {
    const initials = computeInitials(list);
    const spots = layoutHouses(list.length);
    const all = propsRef.current.allEntries;
    housesRef.current = list.map((entry, i) => {
      const idx = all.findIndex((e) => e.id === entry.id);
      const n = idx < 0 ? i : idx;
      return {
        entry,
        color: generateColor(n),
        // Roof colour is cosmetic variety only — never the pick.
        roof: ROOF_COLORS[n % ROOF_COLORS.length],
        initials: initials[i],
        spot: spots[i],
        avatar: avatarsRef.current ? imageFor(getPreferredEntryImage(entry)) : null,
        delivered: false,
      };
    });
  };

  const startRound = () => {
    const p = propsRef.current;
    // pickHouse([]) has nothing to return; the caller guarantees a roster.
    if (p.entries.length === 0) return;
    audio.resumeChimneyAudio();
    seedHouses(p.entries);
    // Uniform pick first; the whole flight is then scripted around it.
    const chosen = pickHouse(p.entries);
    chosenRef.current = housesRef.current.findIndex((h) => h.entry.id === chosen.id);
    passesRef.current = planFlight(housesRef.current.length, chosenRef.current);
    passIdxRef.current = 0;
    declaredRef.current = false;
    dangleRef.current = 0;
    swayRef.current = 0;
    fallingRef.current = null;

    sleighRef.current = entryPoint(passesRef.current[0].dir);
    // One jingle as the team sets off; each pass after that only whooshes.
    audio.playBells();
    audio.startTrack();
    enterPhase('enter');
    audio.playWhoosh();
  };

  // ---- Start / stop on the racing flag -----------------------------------
  useEffect(() => {
    if (props.isRacing && props.entries.length >= 1) {
      startRound();
    } else if (!props.isRacing && phaseRef.current !== 'ready' && phaseRef.current !== 'done') {
      // The flight was called off without a remount (a group was loaded or the
      // list cleared mid-flight). Drop it here, or it would fly on and declare
      // a winner drawn from a roster that no longer exists.
      declaredRef.current = true;
      phaseRef.current = 'ready';
      rosterSigRef.current = '';
      fallingRef.current = null;
      audio.stopTrack();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the racing flag drives a round
  }, [props.isRacing]);

  // ---- Loop --------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;

    const pass = (): Pass | undefined => passesRef.current[passIdxRef.current];
    const houseOf = (ps: Pass | undefined): House | undefined =>
      ps ? housesRef.current[ps.target] : undefined;
    const chosenHouse = () => housesRef.current[chosenRef.current];

    const advance = (now: number, dt: number) => {
      const phase = phaseRef.current;
      if (phase === 'ready' || phase === 'done') return;
      elapsedRef.current += dt / chimneySpeedFactor(speedRef.current);
      const t = Math.min(1, elapsedRef.current / CHIMNEY_T[phase as TimedPhase]);
      const ps = pass();
      const house = houseOf(ps);
      if (!ps || !house) {
        // Nothing to fly to; stand down rather than declare anyone.
        phaseRef.current = 'ready';
        return;
      }

      switch (phase) {
        case 'enter': {
          sleighRef.current = lerp(sleighFromRef.current, hoverPoint(house.spot), easeOutQuad(t));
          if (t >= 1) enterPhase('lower');
          break;
        }
        case 'lower': {
          dangleRef.current = CHIMNEY.DANGLE * easeInOut(t);
          if (t >= 1) {
            if (ps.drops) {
              // Let go from exactly where the dangling present hangs: the end
              // of the ribbon, so the fall starts without a jump.
              fallFromRef.current = { x: sleighRef.current.x, y: sleighRef.current.y + dangleRef.current };
              fallingRef.current = { ...fallFromRef.current, spin: 0, scale: 1 };
              dangleRef.current = 0;
              enterPhase('drop');
            } else {
              enterPhase('tease');
              audio.playHoHo();
            }
          }
          break;
        }
        case 'tease': {
          dangleRef.current = CHIMNEY.DANGLE * (1 - easeInOut(t));
          swayRef.current = Math.sin(t * Math.PI) * 4;
          if (t >= 1) {
            dangleRef.current = 0;
            swayRef.current = 0;
            enterPhase('exit');
          }
          break;
        }
        case 'exit': {
          sleighRef.current = lerp(sleighFromRef.current, exitPoint(ps.dir), easeInQuad(t));
          if (t >= 1) {
            passIdxRef.current++;
            const next = pass();
            if (next) {
              sleighRef.current = entryPoint(next.dir);
              enterPhase('enter');
              audio.playWhoosh();
            } else {
              // planFlight always ends on a dropping pass; this cannot happen.
              phaseRef.current = 'ready';
            }
          }
          break;
        }
        case 'drop': {
          const top = chimneyTop(house.spot);
          const from = fallFromRef.current;
          const e = easeInQuad(t);
          fallingRef.current = {
            x: from.x + (top.x - from.x) * e,
            y: from.y + (top.y - from.y) * e,
            spin: t * Math.PI * 2,
            scale: 1 + (PRESENT_IN_CHIMNEY * house.spot.scale - 1) * e,
          };
          if (t >= 1) {
            fallingRef.current = null;
            house.delivered = true;
            deliveredAtRef.current = now;
            audio.playThud();
            audio.playChime();
            enterPhase('glow');
          }
          break;
        }
        case 'glow': {
          sleighRef.current = lerp(sleighFromRef.current, exitPoint(ps.dir), easeInQuad(t));
          if (t >= 1) {
            phaseRef.current = 'done';
            elapsedRef.current = 0;
            // Declared at the *end* of the glow, not on the thud: the winner
            // card covers the street, so announcing straight away would hide
            // the house lighting up.
            if (!declaredRef.current) {
              declaredRef.current = true;
              const chosen = chosenHouse();
              if (chosen) propsRef.current.onWinner(chosen.entry);
            }
          }
          break;
        }
      }
    };

    // ---- Drawing ---------------------------------------------------------
    const draw = (now: number) => {
      const phase = phaseRef.current;
      drawNight(ctx, now);

      const houses = housesRef.current;
      const flying = phase !== 'ready' && phase !== 'done';
      const sleigh = sleighRef.current;

      if (houses.length === 0) {
        // Nobody on the street, but the snow is still there.
        drawTerrace(ctx, CHIMNEY.FRONT_Y, 1);
      }

      // Back row first: its terrace, then its houses, then the next row's
      // terrace hides their feet.
      const rows = [...new Set(houses.map((h) => h.spot.row))].sort((a, b) => a - b);
      for (const row of rows) {
        const onRow = houses.filter((h) => h.spot.row === row);
        drawTerrace(ctx, onRow[0].spot.y, onRow[0].spot.scale);
        for (const house of onRow) {
          const hover = hoverPoint(house.spot);
          const dist = Math.hypot(sleigh.x - hover.x, sleigh.y - hover.y);
          drawHouse(ctx, house.spot.x, house.spot.y, house.spot.scale, {
            color: house.color,
            roof: house.roof,
            initials: house.initials,
            avatar: house.avatar,
            name: house.entry.name,
            hopeful: flying && !house.delivered ? Math.max(0, 1 - dist / HOPE_RADIUS) : 0,
            delivered: house.delivered,
            sinceDelivery: house.delivered ? now - deliveredAtRef.current : 0,
            // Read every frame so toggling Christmas mode never restarts the loop.
            roofLights: isFestive() ? now : undefined,
          });
        }
      }

      // Smoke and sparkles over the house that got the present.
      for (const house of houses) {
        if (!house.delivered) continue;
        const top = chimneyTop(house.spot);
        const since = now - deliveredAtRef.current;
        drawSmoke(ctx, top.x, top.y, since / 900);
        drawSparkles(ctx, top.x, top.y, since / (700 * chimneySpeedFactor(speedRef.current)));
      }

      // The sleigh flies in front of every house.
      const ps = passesRef.current[passIdxRef.current];
      if (flying && ps) {
        drawSleigh(ctx, sleigh.x, sleigh.y, {
          dir: ps.dir,
          dangle: dangleRef.current,
          holding: phase !== 'drop' && phase !== 'glow',
          now,
          sway: phase === 'tease' ? swayRef.current : 0,
        });
      }

      const falling = fallingRef.current;
      if (falling) {
        // Clip at the chimney mouth so the present goes in rather than over it.
        const house = houses[chosenRef.current];
        ctx.save();
        if (house) {
          ctx.beginPath();
          ctx.rect(0, 0, CHIMNEY.CANVAS_W, chimneyTop(house.spot).y + 1);
          ctx.clip();
        }
        drawPresent(ctx, falling.x, falling.y, falling.scale, falling.spin);
        ctx.restore();
      }

      // Caption along the bottom edge
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = 'bold 14px system-ui, sans-serif';
      const caption =
        phase === 'ready' ? (houses.length ? 'SEND THE SLEIGH' : 'THE STREET IS EMPTY')
          : phase === 'enter' ? 'HERE COMES SANTA…'
            : phase === 'lower' ? 'THIS HOUSE…?'
              : phase === 'tease' || phase === 'exit' ? 'NOT THIS ONE!'
                : phase === 'drop' ? 'DOWN THE CHIMNEY!'
                  : 'MERRY CHRISTMAS';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(7,13,31,0.85)';
      ctx.lineWidth = 4;
      ctx.strokeText(caption, CHIMNEY.CANVAS_W / 2, CHIMNEY.CANVAS_H - 16);
      ctx.fillStyle = '#FFE9C9';
      ctx.fillText(caption, CHIMNEY.CANVAS_W / 2, CHIMNEY.CANVAS_H - 16);
      ctx.restore();
    };

    const loop = () => {
      const now = performance.now();
      const p = propsRef.current;

      // Keep the backing store at the displayed size in device pixels, and
      // draw everything in CHIMNEY's logical 720x560 coordinates.
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(CHIMNEY.CANVAS_W, Math.round(canvas.clientWidth * dpr));
      const h = Math.round(w * (CHIMNEY.CANVAS_H / CHIMNEY.CANVAS_W));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const scale = canvas.width / CHIMNEY.CANVAS_W;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      // Once a finished round's card has been dismissed the scene is no
      // longer on show, so hand it back to the lobby. Without this a group
      // loaded after a round would leave the old round frozen on screen.
      if (!p.isRacing && !p.currentWinner && phaseRef.current === 'done') {
        phaseRef.current = 'ready';
        rosterSigRef.current = '';
      }
      // Refill the street whenever nothing is in play: before the first
      // round, and again once the session is over.
      const over = p.entries.length === 0 && !!p.currentWinner;
      if (!p.isRacing && (phaseRef.current === 'ready' || phaseRef.current === 'done' || over)) {
        const list = over ? p.allEntries : p.entries;
        const sig = `${over ? 'end' : 'lobby'}:${avatarsRef.current}:${list.map((e) => e.id).join(',')}`;
        if (sig !== rosterSigRef.current && phaseRef.current !== 'done') {
          rosterSigRef.current = sig;
          seedHouses(list);
        }
      }

      const dt = lastFrameRef.current ? Math.min(MAX_FRAME_MS, now - lastFrameRef.current) : 0;
      lastFrameRef.current = now;

      advance(now, dt);
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // Mounted once: the loop reads the latest props and settings through refs.
  }, []);

  const cw = props.currentWinner;

  return (
    <div className="chimney-drop-game">
      <div className="chimney-drop-canvas-host">
        <canvas
          ref={canvasRef}
          width={CHIMNEY.CANVAS_W}
          height={CHIMNEY.CANVAS_H}
          className="game-canvas"
        />
      </div>

      <WinnerDialog
        theme={props.theme}
        show={!!cw && !props.isRacing}
        isFinals={props.entries.length === 0}
        // Explicit, not undefined: WinnerDialog falls back to `isFinals` for
        // gold, which would crown the last house left instead of the first picked.
        goldTreatment={cw?.isChampion ?? false}
        winner={{ name: cw?.name ?? '', imageDataUrl: cw?.imageDataUrl, allImages: cw?.allImages }}
        headline={cw?.isChampion ? '🏆 FIRST DOWN THE CHIMNEY 🏆' : '🎁 SPECIAL DELIVERY'}
        finalsHeadline={cw?.isLastPlayer ? '🎄 LAST HOUSE ON THE STREET' : '🏆 FIRST DOWN THE CHIMNEY 🏆'}
        nextLabel="🛷 Next Delivery"
        autoMinimize={false}
        onNext={props.onRaceComplete}
        onShowFinalStandings={() => props.onShowFinalStandings?.()}
      />
    </div>
  );
}
