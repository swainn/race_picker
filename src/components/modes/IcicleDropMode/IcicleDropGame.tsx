import { useEffect, useRef } from 'react';
import type { Entry } from '../../../types';
import { generateColor } from '../../../utils/colors';
import { getPreferredEntryImage } from '../../../utils/entryImages';
import { WinnerDialog } from '../../shared/WinnerDialog/WinnerDialog';
import type { WinnerTheme } from '../themes';
import {
  CRACK_SPAN,
  DRIP,
  ICE,
  ICE_T,
  RUN,
  RUN_END,
  crackPulseAt,
  dripRateAt,
  fallTipY,
  icicleXs,
  layoutSpots,
  pickDropped,
  planMelt,
  planRuns,
  runnerDir,
  runnerDistance,
  runnerX,
  wobbleAt,
  type DropSpot,
  type MeltEvent,
  type RunPlan,
} from './icicleEngine';
import {
  drawBuried,
  drawCountdown,
  drawDrop,
  drawFigure,
  drawIcicle,
  drawLodge,
  drawSnowPuff,
} from './icicleSprites';
import { isFestive } from '../../../utils/festiveStore';
import { useIcicleDropSettings, icicleSpeedFactor } from './icicleDropSettingsStore';
import * as audio from './icicleAudio';
import './IcicleDropGame.css';

export interface IcicleWinnerDisplay {
  name: string;
  imageDataUrl?: string;
  allImages?: string[];
  /** The last one left under the eaves — ranked only because nobody else remains. */
  isLastPlayer?: boolean;
  /** The one no icicle ever fell on, so first place overall. */
  isChampion?: boolean;
}

interface Props {
  theme: WinnerTheme;
  entries: Entry[];
  allEntries: Entry[];
  onWinner: (buried: Entry) => void;
  onRaceComplete: () => void;
  onShowFinalStandings?: () => void;
  isRacing: boolean;
  currentWinner: IcicleWinnerDisplay | null;
}

type Phase = 'ready' | 'countdown' | 'melt' | 'fall' | 'puff' | 'done';

interface Figure {
  entry: Entry;
  color: string;
  initials: string;
  avatar: HTMLImageElement | null;
  /** Tier and starting place; `spot.x` is where they stand until the sun is out. */
  spot: DropSpot;
  /** Their beat for the round. Null in the lobby, where everyone stands. */
  run: RunPlan | null;
  /** An icicle has landed on it. */
  buried: boolean;
}

/** One icicle of the fringe along a tier's eave. */
interface Icicle {
  /** The tier's lines with this icicle's own x. */
  spot: DropSpot;
  row: number;
  /** Index into icicleXs(). */
  k: number;
  /** Melt time at which it last cracked, or -1. */
  crackedAt: number;
  /** It has come down. */
  fallen: boolean;
  /** Drips accumulated toward the next release; each whole number crossed lets one go. */
  dripPhase: number;
}

/** A drop of meltwater falling from a tip to the hat line, then fading. */
interface Drop {
  x: number;
  fromY: number;
  toY: number;
  scale: number;
  row: number;
  /** ms since release, advanced by the frame step so a hidden tab freezes it. */
  age: number;
}

const COUNT_LABELS = ['3', '2', '1', "SUN'S OUT!"] as const;
/** A frame longer than this (tab was hidden) advances the round by only this much. */
const MAX_FRAME_MS = 250;
/** The creak follows its crack by this much. */
const CREAK_DELAY_MS = 120;
/** Fall acceleration of a drip, logical px per ms², at scale 1. */
const DROP_G = 0.0009;
/** How long a drip lingers on the hat line after it lands. */
const DROP_FADE_MS = 180;
/** Icicle rock in radians at full wobble; matches drawIcicle so drips leave the tip. */
const WOBBLE_RAD = 0.22;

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

/** The icicle's rock angle, as drawIcicle computes it. */
const rockAngle = (now: number, wobble: number) => Math.sin(now / 60) * wobble * WOBBLE_RAD;

export function IcicleDropGame(props: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const settings = useIcicleDropSettings();
  useEffect(() => { audio.setIcicleMuted(!settings.sound); }, [settings.sound]);
  useEffect(() => { audio.setIcicleMusicMuted(!settings.music); }, [settings.music]);
  const speedRef = useRef(settings.speed);
  speedRef.current = settings.speed;
  const avatarsRef = useRef(settings.useAvatars);
  avatarsRef.current = settings.useAvatars;

  /** Creaks waiting to follow their crack; cleared if the round goes away first. */
  const creaksRef = useRef(new Set<number>());
  const cancelCreaks = () => {
    creaksRef.current.forEach((id) => window.clearTimeout(id));
    creaksRef.current.clear();
  };

  // The whole mode remounts on every reset: nothing may sound after that.
  useEffect(() => () => {
    audio.stopTrack();
    audio.cancelPendingSounds();
    cancelCreaks();
  }, []);

  const phaseRef = useRef<Phase>('ready');
  /**
   * 0..1 through the current timed beat (countdown, fall, puff). Advanced by
   * the frame step at the current pacing, so a pacing change carries on from
   * the same point and a hidden tab resumes where it left off.
   */
  const phaseURef = useRef(0);
  const figuresRef = useRef<Figure[]>([]);
  const iciclesRef = useRef<Icicle[]>([]);
  /** The icicle that falls this round, as an index into iciclesRef. */
  const fallingRef = useRef(-1);
  const dropsRef = useRef<Drop[]>([]);
  const rosterSigRef = useRef('');
  /** The scene on show is the session-over one: the champion alone. */
  const overRef = useRef(false);
  const chosenRef = useRef(-1);
  const declaredRef = useRef(false);

  const eventsRef = useRef<MeltEvent[]>([]);
  const cursorRef = useRef(0);
  /** Normalized melt time, 0..1. Stored, not derived from the clock, for the same reason as phaseURef. */
  const meltTRef = useRef(0);
  /** Which countdown label is showing, so each change beeps once. */
  const countRef = useRef(0);
  const lastFrameRef = useRef(0);
  const lastDripSoundRef = useRef(0);

  const dur = (ms: number) => ms * icicleSpeedFactor(speedRef.current);

  const setPhase = (next: Phase) => {
    phaseRef.current = next;
    phaseURef.current = 0;
  };

  /** Stand everyone under the eaves' fringe of icicles (also used between rounds). */
  const seedFigures = (list: Entry[]) => {
    const initials = computeInitials(list);
    const spots = layoutSpots(list.length);
    const all = propsRef.current.allEntries;
    figuresRef.current = list.map((entry, i) => {
      const idx = all.findIndex((e) => e.id === entry.id);
      return {
        entry,
        color: generateColor(idx < 0 ? i : idx),
        initials: initials[i],
        avatar: avatarsRef.current ? imageFor(getPreferredEntryImage(entry)) : null,
        spot: spots[i],
        run: null,
        buried: false,
      };
    });
    // A full fringe along every tier's eave, whoever is underneath.
    const tiers = new Map<number, DropSpot>();
    for (const s of spots) if (!tiers.has(s.row)) tiers.set(s.row, s);
    iciclesRef.current = [...tiers.values()].flatMap((tier) =>
      icicleXs().map((x, k) => ({
        spot: { ...tier, x },
        row: tier.row,
        k,
        crackedAt: -1,
        fallen: false,
        // Staggered, so the first drips don't all let go together.
        dripPhase: Math.random(),
      })),
    );
    fallingRef.current = -1;
    dropsRef.current = [];
    overRef.current = false;
  };

  const startRound = () => {
    const p = propsRef.current;
    audio.resumeIcicleAudio();
    seedFigures(p.entries);
    // Uniform pick first; the melt script is then written to produce it.
    const chosen = pickDropped(p.entries);
    chosenRef.current = figuresRef.current.findIndex((f) => f.entry.id === chosen.id);
    eventsRef.current = planMelt(figuresRef.current.length, chosenRef.current);
    // The runs are then laid out to put the chosen one under an icicle as it lands.
    const script = planRuns(figuresRef.current.map((f) => f.spot), chosenRef.current);
    figuresRef.current.forEach((f, i) => { f.run = script.runs[i] ?? null; });
    const chosenRow = figuresRef.current[chosenRef.current]?.spot.row;
    fallingRef.current = iciclesRef.current.findIndex((c) => c.row === chosenRow && c.k === script.icicle);
    cursorRef.current = 0;
    meltTRef.current = 0;
    declaredRef.current = false;
    countRef.current = 0;
    rosterSigRef.current = '';

    audio.playCountBeep(false);
    audio.startTrack();
    setPhase('countdown');
  };

  // ---- Start / stop on the racing flag -----------------------------------
  useEffect(() => {
    const p = props;
    if (p.isRacing && p.entries.length >= 2) {
      startRound();
    } else if (p.isRacing && p.entries.length === 1) {
      // The roster was edited down to one mid-session. Nothing falls on a lone
      // survivor: declare them straight away, with no countdown.
      seedFigures(p.entries);
      rosterSigRef.current = '';
      declaredRef.current = true;
      setPhase('done');
      p.onWinner(p.entries[0]);
    } else if (!p.isRacing && phaseRef.current !== 'ready' && phaseRef.current !== 'done') {
      // The round was called off without a remount (a group was loaded or the
      // list cleared mid-round). Drop it here, or it would run on and declare
      // a winner drawn from a roster that no longer exists.
      declaredRef.current = true;
      phaseRef.current = 'ready';
      rosterSigRef.current = '';
      audio.stopTrack();
      cancelCreaks();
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

    const chosenFigure = (): Figure | undefined => figuresRef.current[chosenRef.current];

    /** Run-clock time: 0 until the sun is out, RUN_END from the moment the icicle lands. */
    const runClock = (): number => {
      switch (phaseRef.current) {
        case 'melt': return meltTRef.current * ICE_T.melt;
        case 'fall': return ICE_T.melt + phaseURef.current * ICE_T.fall;
        case 'puff':
        case 'done': return RUN_END;
        default: return 0;
      }
    };
    /** Where a figure is right now: on its beat during a round, at its spot otherwise. */
    const figureX = (fig: Figure): number => (fig.run ? runnerX(fig.run, runClock()) : fig.spot.x);

    const crackPulse = (c: Icicle, t: number): number =>
      c.crackedAt >= 0 && t < c.crackedAt + CRACK_SPAN ? 1 - (t - c.crackedAt) / CRACK_SPAN : 0;
    /** Wobble of one icicle of the fringe: the shared swell, or its own crack. */
    const icicleWobble = (c: Icicle, t: number): number => Math.max(wobbleAt([], 0, t), crackPulse(c, t));

    /** Let a drip go from an icicle's tip as it rocks right now; it falls to the snow. */
    const releaseDrop = (c: Icicle, wobble: number, now: number) => {
      const s = c.spot.scale;
      const a = rockAngle(now, wobble);
      const len = ICE.ICICLE_LEN * s;
      const fromY = c.spot.eaveY + Math.cos(a) * len;
      dropsRef.current.push({
        x: c.spot.x - Math.sin(a) * len,
        fromY,
        toY: Math.max(fromY, c.spot.footY - 2 * s),
        scale: s,
        row: c.row,
        age: 0,
      });
    };

    const dropY = (d: Drop) => Math.min(d.toY, d.fromY + 0.5 * DROP_G * d.scale * d.age * d.age);
    const dropLandMs = (d: Drop) => Math.sqrt((2 * (d.toY - d.fromY)) / (DROP_G * d.scale));

    const advance = (now: number, dt: number) => {
      // Drips already in the air keep falling whatever the phase.
      if (dropsRef.current.length > 0) {
        for (const d of dropsRef.current) d.age += dt;
        dropsRef.current = dropsRef.current.filter((d) => d.age < dropLandMs(d) + DROP_FADE_MS);
      }

      switch (phaseRef.current) {
        case 'ready':
        case 'done':
          break;
        case 'countdown': {
          phaseURef.current = Math.min(1, phaseURef.current + dt / dur(ICE_T.countdown));
          const label = Math.min(COUNT_LABELS.length - 1, Math.floor(phaseURef.current * COUNT_LABELS.length));
          if (label !== countRef.current) {
            countRef.current = label;
            audio.playCountBeep(label === COUNT_LABELS.length - 1);
          }
          if (phaseURef.current >= 1) {
            meltTRef.current = 0;
            lastDripSoundRef.current = 0;
            setPhase('melt');
          }
          break;
        }
        case 'melt': {
          // The pacing is read fresh every frame, and only ever scales the step.
          const prev = meltTRef.current;
          const t = Math.min(1, prev + dt / dur(ICE_T.melt));
          meltTRef.current = t;
          const dT = t - prev;
          const events = eventsRef.current;

          let released = false;
          for (const c of iciclesRef.current) {
            c.dripPhase += dripRateAt([], 0, t) * (c.crackedAt >= 0 ? DRIP.CRACK_BOOST : 1) * dT;
            while (c.dripPhase >= 1) {
              c.dripPhase -= 1;
              releaseDrop(c, icicleWobble(c, t), now);
              released = true;
            }
          }
          if (released && now - lastDripSoundRef.current >= 420 - 330 * t) {
            lastDripSoundRef.current = now;
            audio.playDrip();
          }

          while (cursorRef.current < events.length && events[cursorRef.current].at <= t) {
            const e = events[cursorRef.current];
            cursorRef.current++;
            if (e.kind === 'crack') {
              // The icicle over the targeted runner right now is the one that cracks.
              const fig = figuresRef.current[e.idx];
              if (fig) {
                const x = figureX(fig);
                let near: Icicle | undefined;
                for (const c of iciclesRef.current) {
                  if (c.row !== fig.spot.row) continue;
                  if (!near || Math.abs(c.spot.x - x) < Math.abs(near.spot.x - x)) near = c;
                }
                if (near) near.crackedAt = e.at;
              }
              audio.playCrack();
              const id = window.setTimeout(() => {
                creaksRef.current.delete(id);
                audio.playCreak();
              }, CREAK_DELAY_MS);
              creaksRef.current.add(id);
            } else {
              setPhase('fall');
              break;
            }
          }
          break;
        }
        case 'fall': {
          phaseURef.current = Math.min(1, phaseURef.current + dt / dur(ICE_T.fall));
          if (phaseURef.current >= 1) {
            audio.playShatter();
            audio.playThump();
            const fig = chosenFigure();
            if (fig) fig.buried = true;
            const fell = iciclesRef.current[fallingRef.current];
            if (fell) fell.fallen = true;
            setPhase('puff');
          }
          break;
        }
        case 'puff': {
          phaseURef.current = Math.min(1, phaseURef.current + dt / dur(ICE_T.puff));
          if (phaseURef.current >= 1) {
            setPhase('done');
            // Declared at the *end* of the puff, not at impact: the winner card
            // covers the canvas, so announcing straight away would hide the
            // burial it is announcing.
            if (!declaredRef.current) {
              declaredRef.current = true;
              const fig = chosenFigure();
              if (fig) propsRef.current.onWinner(fig.entry);
            }
          }
          break;
        }
      }
    };

    // ---- Drawing ---------------------------------------------------------
    const draw = (now: number) => {
      const phase = phaseRef.current;
      const figures = figuresRef.current;
      const events = eventsRef.current;
      const over = overRef.current;

      const sun = over ? 1 : phase === 'ready' ? 0 : phase === 'countdown' ? phaseURef.current : 1;
      const eaveYs = [...new Set(figures.map((f) => f.spot.eaveY))];
      // Read every frame so toggling Christmas mode never restarts the loop.
      const festive = isFestive();
      drawLodge(ctx, now, eaveYs, sun, festive);

      // How far through the melt each curve should read.
      const meltT = phase === 'melt' ? meltTRef.current
        : phase === 'fall' || phase === 'puff' || phase === 'done' ? 1 : 0;
      const live = phase === 'melt' || phase === 'fall' || phase === 'puff' || phase === 'done';
      const rows = [...new Set(figures.map((f) => f.spot.row))].sort((a, b) => a - b);
      const clock = runClock();
      const running = phase === 'melt' || phase === 'fall';

      // Back tier first. Within a tier: the fringe, drips, then the runners under it.
      for (const row of rows) {
        iciclesRef.current.forEach((c, k) => {
          if (c.row !== row || c.fallen) return;
          const falling = phase === 'fall' && k === fallingRef.current;
          drawIcicle(
            ctx,
            c.spot,
            {
              wobble: over || falling ? 0 : icicleWobble(c, live ? meltT : 0),
              cracked: c.crackedAt >= 0,
              melted: over,
              now,
            },
            falling ? fallTipY(c.spot, phaseURef.current) : undefined,
          );
        });

        for (const d of dropsRef.current) {
          if (d.row !== row) continue;
          const landMs = dropLandMs(d);
          const fade = d.age <= landMs ? 1 : Math.max(0, 1 - (d.age - landMs) / DROP_FADE_MS);
          ctx.globalAlpha = fade;
          drawDrop(ctx, d.x, dropY(d), d.scale);
        }
        ctx.globalAlpha = 1;

        figures.forEach((fig, i) => {
          if (fig.spot.row !== row) return;
          const at = { ...fig.spot, x: figureX(fig) };
          if (fig.buried) {
            drawBuried(ctx, at, fig.color, festive);
            return;
          }
          drawFigure(ctx, at, {
            color: fig.color,
            initials: fig.initials,
            name: fig.entry.name,
            avatar: fig.avatar,
            flinch: phase === 'melt' ? crackPulseAt(events, i, meltT) : 0,
            cheer: over,
            now,
            santaHat: festive,
            ...(running && fig.run
              ? {
                stride: (runnerDistance(fig.run, clock) / (RUN.STRIDE * fig.spot.scale)) * Math.PI * 2,
                facing: runnerDir(fig.run, clock),
              }
              : {}),
          });
        });
      }

      if (phase === 'puff') {
        const fig = chosenFigure();
        // drawSnowPuff runs on the unscaled beat; feed it the same fraction of
        // that beat as we are through the paced one, so it fades out on time.
        if (fig) drawSnowPuff(ctx, { ...fig.spot, x: figureX(fig) }, phaseURef.current * ICE_T.puff);
      }

      if (phase === 'countdown') {
        const through = phaseURef.current * COUNT_LABELS.length;
        const label = Math.min(COUNT_LABELS.length - 1, Math.floor(through));
        drawCountdown(ctx, COUNT_LABELS[label], through - label);
      }

      // Caption along the bottom edge
      const anyCracked = iciclesRef.current.some((c) => c.crackedAt >= 0);
      const caption =
        phase === 'ready' ? (over ? 'HIGH AND DRY!' : figures.length ? 'BRING OUT THE SUN' : 'NOBODY UNDER THE EAVES')
          : phase === 'countdown' ? 'HERE COMES THE SUN…'
            : phase === 'melt' ? (anyCracked ? "IT'S GOING TO GO…" : 'RUN FOR IT!')
              : phase === 'fall' ? 'LOOK OUT!'
                : 'ICED!';
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(8,26,51,0.9)';
      ctx.lineWidth = 4;
      ctx.strokeText(caption, ICE.CANVAS_W / 2, ICE.CANVAS_H - 8);
      ctx.fillStyle = '#D6F6FF';
      ctx.fillText(caption, ICE.CANVAS_W / 2, ICE.CANVAS_H - 8);
      ctx.restore();
    };

    /** Keep the scene in step with the roster whenever nothing is in play. */
    const tendLobby = () => {
      const p = propsRef.current;
      if (p.isRacing) return;

      // Once a finished round's card has been dismissed the scene is no
      // longer on show, so hand it back to the lobby. Without this a group
      // loaded after a round would leave the old round frozen on screen.
      if (!p.currentWinner && phaseRef.current === 'done') {
        phaseRef.current = 'ready';
        rosterSigRef.current = '';
      }

      // Once everyone has been ranked, the champion has the eaves to themself.
      const over = p.entries.length === 0 && !!p.currentWinner?.isLastPlayer;
      if (!over && phaseRef.current !== 'ready') return;

      // Everyone is ranked but no card is up (it is on its way, or has been
      // dismissed): leave whoever is on show where they are.
      if (!over && p.entries.length === 0 && p.allEntries.length > 0 && figuresRef.current.length > 0) return;

      const list = over ? p.allEntries.filter((e) => e.name === p.currentWinner?.name) : p.entries;
      const sig = `${over ? 'end' : 'lobby'}:${avatarsRef.current}:${list.map((e) => e.id).join(',')}`;
      if (sig !== rosterSigRef.current) {
        rosterSigRef.current = sig;
        seedFigures(list);
        overRef.current = over;
        phaseRef.current = 'ready';
      }
    };

    const loop = () => {
      const now = performance.now();

      // Keep the backing store at the displayed size in device pixels, and
      // draw everything in ICE's logical 720x560 coordinates.
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(ICE.CANVAS_W, Math.round(canvas.clientWidth * dpr));
      const h = Math.round(w * (ICE.CANVAS_H / ICE.CANVAS_W));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const scale = canvas.width / ICE.CANVAS_W;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      tendLobby();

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
    <div className="icicle-drop-game">
      <div className="icicle-drop-canvas-host">
        <canvas
          ref={canvasRef}
          width={ICE.CANVAS_W}
          height={ICE.CANVAS_H}
          className="game-canvas"
        />
      </div>

      <WinnerDialog
        theme={props.theme}
        show={!!cw && !props.isRacing}
        isFinals={props.entries.length === 0}
        // Explicit, not undefined: WinnerDialog falls back to `isFinals` for
        // gold, which would gild the last one buried in a two-way round.
        goldTreatment={cw?.isChampion ?? false}
        winner={{ name: cw?.name ?? '', imageDataUrl: cw?.imageDataUrl, allImages: cw?.allImages }}
        headline={cw?.isChampion ? '🏆 HIGH AND DRY 🏆' : '🧊 ICED!'}
        finalsHeadline={cw?.isLastPlayer ? '🏆 HIGH AND DRY — LAST ONE STANDING 🏆' : '🧊 ICED!'}
        nextLabel="🧊 Next Drop"
        autoMinimize={false}
        onNext={props.onRaceComplete}
        onShowFinalStandings={() => props.onShowFinalStandings?.()}
      />
    </div>
  );
}
