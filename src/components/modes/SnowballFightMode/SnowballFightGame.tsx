import { useEffect, useRef } from 'react';
import type { Entry } from '../../../types';
import { MAX_PARTICIPANTS } from '../../../constants';
import { generateColor } from '../../../utils/colors';
import { getPreferredEntryImage } from '../../../utils/entryImages';
import { isFestive } from '../../../utils/festiveStore';
import { WinnerDialog } from '../../shared/WinnerDialog/WinnerDialog';
import type { WinnerTheme } from '../themes';
import {
  DUCK_FROM,
  PARK,
  SNOW_T,
  WINDUP_T,
  assignSides,
  ballAt,
  landingPoint,
  layoutKids,
  pickHit,
  planVolley,
  poseAt,
  type KidSpot,
  type VolleyPlan,
  type VolleyPose,
} from './snowballEngine';
import {
  drawBurial,
  drawCountdown,
  drawFort,
  drawFortLights,
  drawKid,
  drawKidLabel,
  drawPark,
  drawSnowball,
  drawSplat,
} from './snowballSprites';
import { useSnowballFightSettings, snowballSpeedFactor } from './snowballFightSettingsStore';
import * as audio from './snowballAudio';
import './SnowballFightGame.css';

export interface SnowballWinnerDisplay {
  name: string;
  imageDataUrl?: string;
  allImages?: string[];
  /** The last kid standing — declared only because nobody else remains. */
  isLastPlayer?: boolean;
  /** The survivor, so first place overall. Set on a hit only when that kid was the last one in the park. */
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
  currentWinner: SnowballWinnerDisplay | null;
}

type Phase = 'lobby' | 'countdown' | 'volley' | 'buried' | 'cheer' | 'done';

/** What a kid looks like — parallel to the round's spots, never part of the script. */
interface Cosmetic {
  entry: Entry;
  color: string;
  initials: string;
  avatar: HTMLImageElement | null;
}

interface Splat { x: number; y: number; at: number }

const COUNT_LABELS = ['3', '2', '1', 'THROW!'] as const;
/** A frame longer than this (tab was hidden) advances the volley by only this much. */
const MAX_FRAME_MS = 100;
const SPLAT_MS = 600;
/** Least time between two throw sounds, or two splat sounds, inside one salvo. */
const SALVO_SOUND_GAP_MS = 45;
/** How fast a ball in flight turns, in radians per unit of normalized volley time. */
const BALL_SPIN = 60;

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

/**
 * The kids who take the field, in roster order. The forts hold MAX_PARTICIPANTS,
 * which the entry list never exceeds; should it ever, the chosen kid is kept
 * and the rest of the field is filled from the top of the list. The pick has
 * already been made over the whole list, so this changes only who is drawn.
 */
function fieldFor(entries: Entry[], chosen?: Entry): Entry[] {
  if (entries.length <= MAX_PARTICIPANTS) return entries;
  if (!chosen) return entries.slice(0, MAX_PARTICIPANTS);
  let others = MAX_PARTICIPANTS - 1;
  return entries.filter((e) => e.id === chosen.id || (others-- > 0));
}

export function SnowballFightGame(props: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const settings = useSnowballFightSettings();
  useEffect(() => { audio.setSnowballMuted(!settings.sound); }, [settings.sound]);
  useEffect(() => { audio.setSnowballMusicMuted(!settings.music); }, [settings.music]);
  const speedRef = useRef(settings.speed);
  speedRef.current = settings.speed;
  const avatarsRef = useRef(settings.useAvatars);
  avatarsRef.current = settings.useAvatars;
  // The track's interval is the only timer the audio module keeps; the whole
  // mode remounts on every reset, so it must not outlive this component.
  useEffect(() => () => { audio.stopTrack(); }, []);

  const phaseRef = useRef<Phase>('lobby');
  const phaseStartRef = useRef(0);
  const phaseUntilRef = useRef(0);
  /** The round's script; null while the park is only a lobby. */
  const planRef = useRef<VolleyPlan | null>(null);
  const spotsRef = useRef<KidSpot[]>([]);
  const kidsRef = useRef<Cosmetic[]>([]);
  const rosterSigRef = useRef<string | null>(null);
  const chosenRef = useRef(-1);
  /**
   * Normalized volley time, 0..1. Stored rather than derived from the clock so
   * a pacing change mid-volley carries on from the same point in every arc.
   */
  const tRef = useRef(0);
  const lastWhooshRef = useRef(0);
  const lastSplatRef = useRef(0);
  const lastFrameRef = useRef(0);
  const splatsRef = useRef<Splat[]>([]);
  /** Which countdown label is showing, so each change beeps once. */
  const countRef = useRef(0);
  const declaredRef = useRef(false);

  const dur = (ms: number) => ms * snowballSpeedFactor(speedRef.current);

  const setPhase = (next: Phase, now: number, ms: number) => {
    phaseRef.current = next;
    phaseStartRef.current = now;
    phaseUntilRef.current = now + ms;
  };

  /** Stand `list` in the forts, at the spots `sides` gives them. */
  const seedKids = (list: Entry[], spots: KidSpot[]) => {
    const initials = computeInitials(list);
    const all = propsRef.current.allEntries;
    kidsRef.current = list.map((entry, i) => {
      const idx = all.findIndex((e) => e.id === entry.id);
      return {
        entry,
        color: generateColor(idx < 0 ? i : idx),
        initials: initials[i],
        avatar: imageFor(getPreferredEntryImage(entry)),
      };
    });
    spotsRef.current = spots;
  };

  const startRound = (now: number) => {
    const p = propsRef.current;
    audio.resumeSnowballAudio();
    // Uniform pick first; the volley is then written around it and can only
    // ever end on this kid.
    const chosen = pickHit(p.entries);
    const field = fieldFor(p.entries, chosen);
    const chosenIdx = field.findIndex((e) => e.id === chosen.id);
    const plan = planVolley(field.length, chosenIdx);
    planRef.current = plan;
    seedKids(field, layoutKids(plan.sides));
    chosenRef.current = chosenIdx;
    rosterSigRef.current = null;
    declaredRef.current = false;
    countRef.current = 0;
    tRef.current = 0;
    splatsRef.current = [];

    audio.startTrack();
    if (field.length >= 2) {
      audio.playCountBeep(false);
      setPhase('countdown', now, dur(SNOW_T.countdown));
    } else {
      setPhase('cheer', now, dur(SNOW_T.cheer));
    }
  };

  // ---- Start / stop on the racing flag -----------------------------------
  useEffect(() => {
    const phase = phaseRef.current;
    if (props.isRacing && props.entries.length >= 1) {
      startRound(performance.now());
    } else if (!props.isRacing && (phase === 'countdown' || phase === 'volley' || phase === 'buried' || phase === 'cheer')) {
      // The round was called off without a remount (a group was loaded or the
      // list cleared mid-volley). Drop it here, or it would run on and declare
      // a kid drawn from a roster that no longer exists.
      declaredRef.current = true;
      phaseRef.current = 'lobby';
      rosterSigRef.current = null;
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

    /** 0..1 through the current timed phase. */
    const phaseT = (now: number) => {
      const span = phaseUntilRef.current - phaseStartRef.current;
      return span <= 0 ? 1 : Math.max(0, Math.min(1, (now - phaseStartRef.current) / span));
    };

    /** Everyone is ranked and the last kid's gold card has been dealt. */
    const sessionOver = () => {
      const p = propsRef.current;
      return p.entries.length === 0 && !!p.currentWinner?.isLastPlayer;
    };

    /** Keep the lobby in step with the roster whenever nothing is in play. */
    const tendLobby = () => {
      const p = propsRef.current;
      if (p.isRacing) return;
      const phase = phaseRef.current;

      // The race was called off under a running round: back to the lobby.
      if ((phase === 'countdown' || phase === 'volley' || phase === 'buried' || phase === 'cheer') && !declaredRef.current) {
        phaseRef.current = 'lobby';
        rosterSigRef.current = null;
        audio.stopTrack();
      }

      const over = sessionOver();
      // After a hit the buried kid stays on show until its card is dismissed.
      const holding = phaseRef.current === 'done' && !!p.currentWinner && !over;
      if (holding) return;

      // Everyone is ranked but no card is up (it is on its way, or has been
      // dismissed): leave whoever is in the park where they are.
      if (!over && p.entries.length === 0 && p.allEntries.length > 0 && kidsRef.current.length > 0) {
        phaseRef.current = 'lobby';
        return;
      }

      const champion = over ? p.allEntries.find((e) => e.name === p.currentWinner?.name) : undefined;
      const list = over ? (champion ? [champion] : []) : fieldFor(p.entries);
      const sig = `${over ? 'end' : 'lobby'}:${list.map((e) => e.id).join(',')}`;
      if (sig !== rosterSigRef.current || phaseRef.current === 'done') {
        rosterSigRef.current = sig;
        phaseRef.current = 'lobby';
        planRef.current = null;
        chosenRef.current = -1;
        tRef.current = 0;
        splatsRef.current = [];
        seedKids(list, layoutKids(assignSides(list.length)));
      }
    };

    const declare = (now: number) => {
      setPhase('done', now, 0);
      // Declared at the *end* of the beat, not the start of it: the winner
      // card covers the canvas, so announcing on impact would hide the burial.
      if (declaredRef.current) return;
      declaredRef.current = true;
      const kid = kidsRef.current[chosenRef.current];
      if (kid) propsRef.current.onWinner(kid.entry);
    };

    const advance = (now: number, dt: number) => {
      switch (phaseRef.current) {
        case 'lobby':
        case 'done':
          break;
        case 'countdown': {
          const label = Math.min(COUNT_LABELS.length - 1, Math.floor(phaseT(now) * COUNT_LABELS.length));
          if (label !== countRef.current) {
            countRef.current = label;
            audio.playCountBeep(label === COUNT_LABELS.length - 1);
          }
          if (now >= phaseUntilRef.current) {
            tRef.current = 0;
            setPhase('volley', now, 0);
          }
          break;
        }
        case 'volley': {
          const plan = planRef.current;
          const spots = spotsRef.current;
          if (!plan) break;
          const prev = tRef.current;
          // The speed is read fresh every frame, and only ever scales the step.
          const t = Math.min(1, prev + dt / dur(SNOW_T.volley));
          tRef.current = t;
          const crossed = (at: number) => (prev < at && at <= t) || (at === 0 && prev === 0 && t > 0);

          // A salvo launches several balls within a few frames: every ball is
          // drawn, but the sounds are thinned so a salvo is a flurry, not a wall.
          let whooshed = false;
          let splatted = false;
          for (const th of plan.throws) {
            if (crossed(th.launchT) && !whooshed && now - lastWhooshRef.current >= SALVO_SOUND_GAP_MS) {
              audio.playWhoosh();
              whooshed = true;
              lastWhooshRef.current = now;
            }
            if (!crossed(th.landT)) continue;
            if (th.outcome === 'hit') {
              audio.playThump();
              setPhase('buried', now, dur(SNOW_T.buried));
            } else {
              if (!splatted && now - lastSplatRef.current >= SALVO_SOUND_GAP_MS) {
                audio.playSplat();
                splatted = true;
                lastSplatRef.current = now;
              }
              const at = landingPoint(th, spots);
              splatsRef.current.push({ x: at.x, y: at.y, at: now });
            }
          }
          break;
        }
        case 'buried':
        case 'cheer':
          if (now >= phaseUntilRef.current) declare(now);
          break;
      }
    };

    /** What kid i is doing now, and how far through it. */
    const poseOf = (i: number): { pose: VolleyPose | 'cheer'; poseT: number } => {
      const phase = phaseRef.current;
      const plan = planRef.current;
      if (phase === 'cheer') return { pose: 'cheer', poseT: 0 };
      if (phase === 'lobby') return { pose: sessionOver() ? 'cheer' : 'idle', poseT: 0 };
      if (!plan || (phase !== 'volley' && phase !== 'buried' && phase !== 'done')) return { pose: 'idle', poseT: 0 };

      const t = tRef.current;
      const pose = poseAt(plan, i, t);
      let poseT = 0;
      if (pose === 'windup') {
        const th = plan.throws.find((h) => h.thrower === i && h.launchT - WINDUP_T <= t && t < h.launchT);
        if (th) poseT = (t - (th.launchT - WINDUP_T)) / WINDUP_T;
      } else if (pose === 'duck') {
        for (const th of plan.throws) {
          if (th.outcome !== 'duck' || th.target !== i) continue;
          const u = (t - th.launchT) / (th.landT - th.launchT);
          if (u >= DUCK_FROM && u < 1) { poseT = (u - DUCK_FROM) / (1 - DUCK_FROM); break; }
        }
      } else if (pose === 'buried') {
        poseT = 1;
      }
      return { pose, poseT };
    };

    // ---- Drawing ---------------------------------------------------------
    const draw = (now: number) => {
      const phase = phaseRef.current;
      // Read every frame so toggling Christmas mode never restarts the loop.
      const festive = isFestive();
      drawPark(ctx, now, festive);
      drawFort(ctx, 0);
      drawFort(ctx, 1);
      if (festive) drawFortLights(ctx, now);

      const kids = kidsRef.current;
      const spots = spotsRef.current;
      const plan = planRef.current;
      const t = tRef.current;

      // Back rank first, so each rank stands in front of the one behind it.
      const order = kids.map((_, i) => i).filter((i) => spots[i]);
      order.sort((a, b) => spots[a].y - spots[b].y);
      const poses = kids.map((_, i) => poseOf(i));

      for (const i of order) {
        const k = kids[i];
        const s = spots[i];
        drawKid(ctx, s.x, s.y, {
          color: k.color,
          initials: k.initials,
          avatar: avatarsRef.current ? k.avatar : null,
          side: s.side,
          scale: s.scale,
          pose: poses[i].pose,
          poseT: poses[i].poseT,
          now,
          santaHat: festive,
        });
      }
      // Names in a second pass, after every kid, so no rank covers another's.
      for (const i of order) {
        const s = spots[i];
        drawKidLabel(ctx, s.x, s.y, {
          name: kids[i].entry.name,
          scale: s.scale,
          pose: poses[i].pose,
          poseT: poses[i].poseT,
          side: s.side,
          now,
        });
      }

      // Balls in flight
      if (plan && phase === 'volley') {
        for (const th of plan.throws) {
          if (!(th.launchT <= t && t < th.landT)) continue;
          const from = spots[th.thrower];
          if (!from || !spots[th.target]) continue;
          const at = ballAt(th, t, from, landingPoint(th, spots));
          drawSnowball(ctx, at.x, at.y, (t - th.launchT) * BALL_SPIN * (from.side === 0 ? 1 : -1));
        }
      }

      // Misses bursting on walls and banks
      splatsRef.current = splatsRef.current.filter((sp) => now - sp.at < SPLAT_MS);
      for (const sp of splatsRef.current) drawSplat(ctx, sp.x, sp.y, (now - sp.at) / SPLAT_MS);

      // The hit
      const hitSpot = spots[chosenRef.current];
      if (phase === 'buried' && hitSpot) {
        drawBurial(ctx, hitSpot.x, hitSpot.y, hitSpot.scale, phaseT(now));
      }

      if (phase === 'countdown') {
        const through = phaseT(now) * COUNT_LABELS.length;
        const label = Math.min(COUNT_LABELS.length - 1, Math.floor(through));
        drawCountdown(ctx, COUNT_LABELS[label], through - label);
      }

      // Caption along the bottom edge
      const p = propsRef.current;
      const ranked = p.entries.length === 0 && p.allEntries.length > 0;
      const caption =
        phase === 'lobby'
          ? (ranked ? 'LAST ONE STANDING!' : kids.length === 0 ? 'THE PARK IS EMPTY' : 'PACK YOUR SNOWBALLS')
          : phase === 'countdown' ? 'READY…'
            : phase === 'volley' ? 'INCOMING!'
              : phase === 'cheer' ? 'NOBODY LEFT TO THROW AT'
                : 'DIRECT HIT!';
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(18,58,92,0.85)';
      ctx.strokeText(caption, PARK.CANVAS_W / 2, PARK.CANVAS_H - 12);
      ctx.fillStyle = '#F2FAFF';
      ctx.fillText(caption, PARK.CANVAS_W / 2, PARK.CANVAS_H - 12);
      ctx.restore();
    };

    const loop = () => {
      const now = performance.now();

      // Keep the backing store at the displayed size in device pixels, and
      // draw everything in PARK's logical 720x560 coordinates.
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(PARK.CANVAS_W, Math.round(canvas.clientWidth * dpr));
      const h = Math.round(w * (PARK.CANVAS_H / PARK.CANVAS_W));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const scale = canvas.width / PARK.CANVAS_W;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      tendLobby();
      const dt = lastFrameRef.current ? Math.min(MAX_FRAME_MS, Math.max(0, now - lastFrameRef.current)) : 0;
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
    <div className="snowball-fight-game">
      <div className="snowball-fight-canvas-host">
        <canvas
          ref={canvasRef}
          width={PARK.CANVAS_W}
          height={PARK.CANVAS_H}
          className="game-canvas"
        />
      </div>

      <WinnerDialog
        theme={props.theme}
        show={!!cw && !props.isRacing}
        isFinals={props.entries.length === 0}
        // Explicitly false, not undefined: WinnerDialog falls back to
        // `isFinals` for gold, and being buried is the opposite of a win here.
        // Only the last kid standing earns the champion treatment.
        goldTreatment={cw?.isChampion ?? false}
        winner={{ name: cw?.name ?? '', imageDataUrl: cw?.imageDataUrl, allImages: cw?.allImages }}
        headline={cw?.isChampion ? '🏆 LAST ONE STANDING 🏆' : '❄️ BURIED!'}
        finalsHeadline={cw?.isLastPlayer ? '🏆 SNOWBALL CHAMPION — LAST ONE STANDING 🏆' : '❄️ BURIED!'}
        nextLabel="☃️ Next Volley"
        autoMinimize={false}
        onNext={props.onRaceComplete}
        onShowFinalStandings={() => props.onShowFinalStandings?.()}
      />
    </div>
  );
}
