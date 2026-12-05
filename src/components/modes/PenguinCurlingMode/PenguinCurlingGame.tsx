import { useEffect, useRef } from 'react';
import type { Entry } from '../../../types';
import { generateColor } from '../../../utils/colors';
import { getPreferredEntryImage } from '../../../utils/entryImages';
import { WinnerDialog } from '../../shared/WinnerDialog/WinnerDialog';
import type { WinnerTheme } from '../themes';
import {
  CURL_T,
  RINK,
  distanceToButton,
  isMoving,
  layoutQueue,
  pickClosest,
  planEnd,
  positionAt,
  type EndPlan,
  type PenguinPlan,
  type Vec,
} from './curlingEngine';
import { isFestive } from '../../../utils/festiveStore';
import { drawBonk, drawMeasure, drawNameLabel, drawPenguin, drawRink } from './curlingSprites';
import { usePenguinCurlingSettings, curlingSpeedFactor } from './penguinCurlingSettingsStore';
import * as audio from './curlingAudio';
import './PenguinCurlingGame.css';

export interface CurlingWinnerDisplay {
  name: string;
  imageDataUrl?: string;
  allImages?: string[];
  /** The last penguin left on the ice — picked only because nobody else remains. */
  isLastPlayer?: boolean;
  /** The very first penguin on the button, so first place overall. */
  isChampion?: boolean;
}

interface Props {
  theme: WinnerTheme;
  entries: Entry[];
  allEntries: Entry[];
  onWinner: (closest: Entry) => void;
  onRaceComplete: () => void;
  onShowFinalStandings?: () => void;
  isRacing: boolean;
  currentWinner: CurlingWinnerDisplay | null;
}

type Phase = 'ready' | 'end' | 'measure' | 'cheer' | 'done';

interface Penguin {
  entry: Entry;
  color: string;
  initials: string;
  /** Queue spot, where the penguin waits before its throw. */
  start: Vec;
  avatar: HTMLImageElement | null;
}

interface Bonk { x: number; y: number; at: number }

const TAU = Math.PI * 2;
/** Minimum gap between brush strokes while anything slides. */
const SWEEP_EVERY_MS = 160;
/** Life of one bonk burst. */
const BONK_MS = 300;
/** Share of the measure beat the ring spends growing; it locks for the rest. */
const MEASURE_GROW = 0.7;
/** The ring is cut away this far around the pick, so it never crosses their face. */
const MEASURE_CLEAR = RINK.PENGUIN_R + 2;
/** The gold ring that circles the pick once the measure lands: outside the face, inside any neighbour's centre. */
const PICK_RING_R = RINK.PENGUIN_R + 5;
/** A frame longer than this (tab was hidden) advances the end by only this much. */
const MAX_FRAME_MS = 250;
/** Widest a queued name may run when the queue has more than one column. */
const QUEUE_LABEL_W = RINK.QUEUE_COL_GAP - 4;
/** `planEnd` places spots by sampling; a fresh draw of its randomness usually succeeds. */
const PLAN_ATTEMPTS = 6;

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
 * Script the end for a pick that is already made. Returns null instead of
 * throwing, so a placement failure can never take the canvas loop down.
 */
function safePlanEnd(count: number, chosenIdx: number): EndPlan | null {
  if (count <= 0 || chosenIdx < 0 || chosenIdx >= count) return null;
  for (let attempt = 0; attempt < PLAN_ATTEMPTS; attempt++) {
    try {
      return planEnd(count, chosenIdx);
    } catch (err) {
      if (attempt === PLAN_ATTEMPTS - 1) console.error('Penguin Curling: could not script the end', err);
    }
  }
  return null;
}

const angle = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const BUTTON: Vec = { x: RINK.BUTTON_X, y: RINK.BUTTON_Y };

/** Which way a penguin faces at `t`: the house while queued, then along its slide, then along its knock. */
function headingAt(plan: PenguinPlan, t: number): number {
  if (plan.bump && t > plan.bump.at) return angle(plan.rest, plan.final);
  if (t > plan.launchAt) return angle(plan.start, plan.rest);
  return angle(plan.start, BUTTON);
}

/** Two full turns that unwind over the knock, so a bumped penguin spins out and settles. */
function spinAt(plan: PenguinPlan, t: number): number {
  const b = plan.bump;
  if (!b || t <= b.at || t >= b.until) return 0;
  const u = (t - b.at) / (b.until - b.at);
  return (1 - u) * 2 * TAU;
}

export function PenguinCurlingGame(props: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const settings = usePenguinCurlingSettings();
  useEffect(() => { audio.setCurlingMuted(!settings.sound); }, [settings.sound]);
  useEffect(() => { audio.setCurlingMusicMuted(!settings.music); }, [settings.music]);
  const speedRef = useRef(settings.speed);
  speedRef.current = settings.speed;
  const avatarsRef = useRef(settings.useAvatars);
  avatarsRef.current = settings.useAvatars;
  useEffect(() => () => {
    // The whole mode remounts on every reset: nothing may sound afterwards.
    audio.stopTrack();
    audio.cancelPendingSounds();
  }, []);

  const phaseRef = useRef<Phase>('ready');
  const phaseStartRef = useRef(0);
  const phaseUntilRef = useRef(0);
  const penguinsRef = useRef<Penguin[]>([]);
  const planRef = useRef<EndPlan | null>(null);
  const rosterSigRef = useRef('');
  const chosenRef = useRef(-1);
  const declaredRef = useRef(false);

  /**
   * Normalized time through the end, 0..1. Stored rather than derived from the
   * clock so a pacing change mid-end carries on from the same point on every slide.
   */
  const endTRef = useRef(0);
  const lastFrameRef = useRef(0);
  const lastSweepRef = useRef(0);
  const bonksRef = useRef<Bonk[]>([]);

  const dur = (ms: number) => ms * curlingSpeedFactor(speedRef.current);

  const setPhase = (next: Phase, now: number, ms: number) => {
    phaseRef.current = next;
    phaseStartRef.current = now;
    phaseUntilRef.current = now + ms;
  };

  /** Line everyone up in the queue (also used between rounds). */
  const seedPenguins = (list: Entry[]) => {
    const initials = computeInitials(list);
    const spots = layoutQueue(list.length);
    const all = propsRef.current.allEntries;
    penguinsRef.current = list.map((entry, i) => {
      const idx = all.findIndex((e) => e.id === entry.id);
      return {
        entry,
        color: generateColor(idx < 0 ? i : idx),
        initials: initials[i],
        start: spots[i],
        avatar: avatarsRef.current ? imageFor(getPreferredEntryImage(entry)) : null,
      };
    });
  };

  const startRound = (now: number) => {
    const p = propsRef.current;
    if (p.entries.length === 0) return;
    audio.resumeCurlingAudio();
    seedPenguins(p.entries);
    // Uniform pick first; every slide is then written to produce it.
    const chosen = pickClosest(p.entries);
    chosenRef.current = penguinsRef.current.findIndex((g) => g.entry.id === chosen.id);
    planRef.current = safePlanEnd(penguinsRef.current.length, chosenRef.current);
    declaredRef.current = false;
    endTRef.current = 0;
    lastSweepRef.current = 0;
    bonksRef.current = [];

    if (planRef.current) {
      audio.startTrack();
      setPhase('end', now, 0);
    } else {
      // No script could be written. The pick still stands: skip straight to it
      // from the queue rather than leave the round hanging.
      audio.playCheer();
      setPhase('cheer', now, dur(CURL_T.cheer));
    }
  };

  // ---- Start / stop on the racing flag -----------------------------------
  useEffect(() => {
    if (props.isRacing && props.entries.length >= 1) {
      startRound(performance.now());
    } else if (!props.isRacing && (phaseRef.current === 'end' || phaseRef.current === 'measure' || phaseRef.current === 'cheer')) {
      // The round was called off without a remount (a group was loaded or the
      // list cleared mid-end). Drop it here, or it would run on and declare
      // a winner drawn from a roster that no longer exists.
      declaredRef.current = true;
      phaseRef.current = 'ready';
      planRef.current = null;
      rosterSigRef.current = '';
      bonksRef.current = [];
      audio.stopTrack();
      audio.cancelPendingSounds();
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

    const declare = () => {
      if (declaredRef.current) return;
      declaredRef.current = true;
      const chosen = penguinsRef.current[chosenRef.current];
      if (chosen) propsRef.current.onWinner(chosen.entry);
    };

    const advance = (now: number, dt: number) => {
      switch (phaseRef.current) {
        case 'ready':
        case 'done':
          break;
        case 'end': {
          const plan = planRef.current;
          if (!plan) break;
          // The speed is read fresh every frame, and only ever scales the step.
          const prev = endTRef.current;
          const t = Math.min(1, prev + dt / dur(CURL_T.end));
          endTRef.current = t;
          const crossed = (at: number) => prev < at && at <= t;

          let thrown = false;
          let bonked = false;
          let moving = false;
          plan.penguins.forEach((pp) => {
            if (crossed(pp.launchAt)) thrown = true;
            if (pp.bump && crossed(pp.bump.at)) {
              bonked = true;
              // The bumper is exactly CONTACT short of the victim at `at`:
              // the burst goes on the point where they touch.
              const by = positionAt(plan.penguins[pp.bump.by], pp.bump.at);
              bonksRef.current.push({ x: (by.x + pp.rest.x) / 2, y: (by.y + pp.rest.y) / 2, at: now });
            }
            if (isMoving(pp, t)) moving = true;
          });
          if (thrown) audio.playSlide();
          if (bonked) audio.playBonk();
          if (moving && now - lastSweepRef.current >= SWEEP_EVERY_MS) {
            lastSweepRef.current = now;
            audio.playSweep();
          }

          if (t >= 1) {
            audio.playMeasure();
            setPhase('measure', now, dur(CURL_T.measure));
          }
          break;
        }
        case 'measure': {
          if (now >= phaseUntilRef.current) {
            audio.playCheer();
            setPhase('cheer', now, dur(CURL_T.cheer));
          }
          break;
        }
        case 'cheer': {
          if (now >= phaseUntilRef.current) {
            setPhase('done', now, dur(CURL_T.done));
            // Declared at the *end* of the cheer, not at the measure: the
            // winner card covers the canvas, so announcing straight away would
            // hide the ring landing and the celebration it causes.
            declare();
          }
          break;
        }
      }
    };

    // ---- Drawing ---------------------------------------------------------
    const draw = (now: number) => {
      const phase = phaseRef.current;
      // Read every frame so toggling Christmas mode never restarts the loop.
      const festive = isFestive();
      drawRink(ctx, now, festive);

      const penguins = penguinsRef.current;
      const plan = phase === 'ready' ? null : planRef.current;
      const t = endTRef.current;
      const chosen = chosenRef.current;

      const placed = penguins.map((g, i) => {
        const pp = plan?.penguins[i];
        if (!pp) {
          return { g, i, pos: g.start, heading: angle(g.start, BUTTON), spin: 0, moving: false, queued: true };
        }
        return {
          g,
          i,
          queued: t <= pp.launchAt,
          pos: positionAt(pp, t),
          heading: headingAt(pp, t),
          spin: spinAt(pp, t),
          moving: phase === 'end' && isMoving(pp, t),
        };
      });

      // Resting penguins first, so a slider passes over them.
      for (const pass of [false, true]) {
        for (const p of placed) {
          if (p.moving !== pass) continue;
          drawPenguin(ctx, p.pos.x, p.pos.y, {
            color: p.g.color,
            initials: p.g.initials,
            avatar: p.g.avatar,
            heading: p.heading,
            sliding: p.moving,
            spin: p.spin,
            cheering: (phase === 'cheer' || phase === 'done') && p.i === chosen,
            now,
            hat: festive,
          });
        }
      }

      bonksRef.current = bonksRef.current.filter((b) => now - b.at < BONK_MS);
      for (const b of bonksRef.current) drawBonk(ctx, b.x, b.y, (now - b.at) / BONK_MS);

      // The measure: out from the button to the pick, cut away around the pick
      // so the ring meets their edge on both sides and never crosses their face.
      let locked = false;
      const target = plan && plan.penguins[chosen] ? plan.penguins[chosen].final : null;
      if (target && (phase === 'measure' || phase === 'cheer' || phase === 'done')) {
        const full = distanceToButton(target);
        let radius = full;
        locked = true;
        if (phase === 'measure') {
          const k = Math.min(1, phaseT(now) / MEASURE_GROW);
          radius = full * (1 - (1 - k) * (1 - k));
          locked = k >= 1;
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, RINK.CANVAS_W, RINK.CANVAS_H);
        ctx.arc(target.x, target.y, MEASURE_CLEAR, 0, TAU);
        ctx.clip('evenodd');
        drawMeasure(ctx, radius, locked);
        ctx.restore();
        if (locked) {
          // Once it lands, ring the pick itself too. A pick sitting on the
          // button hides the whole measure under its body, so without this
          // two of the three stories would show no ring at all.
          ctx.save();
          ctx.translate(target.x - RINK.BUTTON_X, target.y - RINK.BUTTON_Y);
          drawMeasure(ctx, PICK_RING_R, true);
          ctx.restore();
        }
      }
      if (!plan && (phase === 'cheer' || phase === 'done')) locked = true;

      // Every name in a second pass, so no body covers a name. Side by side
      // in the queue, each name keeps to its own column.
      const columns = penguins.length > RINK.QUEUE_ROWS;
      for (const p of placed) {
        const maxWidth = columns && p.queued ? QUEUE_LABEL_W : Infinity;
        drawNameLabel(ctx, p.pos.x, p.pos.y, p.g.entry.name, locked && p.i === chosen, maxWidth);
      }

      // Caption along the bottom edge
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.letterSpacing = '1px';
      // With everyone ranked there is nobody left to throw.
      const sessionOver = propsRef.current.entries.length === 0 && !!propsRef.current.currentWinner;
      const caption =
        phase === 'ready' ? (sessionOver ? 'EVERYONE HAS HAD A SLIDE!' : penguins.length ? 'SEND THEM SLIDING' : 'THE ICE IS EMPTY')
          : phase === 'end' ? 'WHO ENDS UP ON THE BUTTON…?'
            : phase === 'measure' ? 'MEASURING…'
              : 'CLOSEST TO THE BUTTON!';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0f2d55';
      ctx.lineWidth = 3.5;
      ctx.strokeText(caption, RINK.CANVAS_W / 2, RINK.CANVAS_H - 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(caption, RINK.CANVAS_W / 2, RINK.CANVAS_H - 8);
      ctx.restore();
    };

    const loop = () => {
      // Queue the next frame first, so one bad frame can never stop the loop.
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const p = propsRef.current;

      // Keep the backing store at the displayed size in device pixels, and
      // draw everything in RINK's logical 720x560 coordinates.
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(RINK.CANVAS_W, Math.round(canvas.clientWidth * dpr));
      const h = Math.round(w * (RINK.CANVAS_H / RINK.CANVAS_W));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const scale = canvas.width / RINK.CANVAS_W;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      // Once a finished round's card has been dismissed the scene is no
      // longer on show, so hand it back to the lobby. Without this a group
      // loaded after a round would leave the old round frozen on screen.
      if (!p.isRacing && !p.currentWinner && phaseRef.current === 'done') {
        phaseRef.current = 'ready';
        rosterSigRef.current = '';
      }
      // Requeue whenever nothing is in play: before the first round, and
      // again once the session is over.
      const over = p.entries.length === 0 && !!p.currentWinner;
      if (!p.isRacing && (phaseRef.current === 'ready' || phaseRef.current === 'done' || over)) {
        const list = over ? p.allEntries : p.entries;
        const sig = `${over ? 'end' : 'lobby'}:${avatarsRef.current}:${list.map((e) => e.id).join(',')}`;
        if (sig !== rosterSigRef.current && phaseRef.current !== 'done') {
          rosterSigRef.current = sig;
          planRef.current = null;
          seedPenguins(list);
        }
      }

      const dt = lastFrameRef.current ? Math.min(MAX_FRAME_MS, now - lastFrameRef.current) : 0;
      lastFrameRef.current = now;

      advance(now, dt);
      draw(now);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // Mounted once: the loop reads the latest props and settings through refs.
  }, []);

  const cw = props.currentWinner;

  return (
    <div className="penguin-curling-game">
      <div className="penguin-curling-canvas-host">
        <canvas
          ref={canvasRef}
          width={RINK.CANVAS_W}
          height={RINK.CANVAS_H}
          className="game-canvas"
        />
      </div>

      <WinnerDialog
        theme={props.theme}
        show={!!cw && !props.isRacing}
        isFinals={props.entries.length === 0}
        // Explicit, not undefined: WinnerDialog falls back to `isFinals` for
        // gold, which would crown the last one left instead of the first picked.
        goldTreatment={cw?.isChampion ?? false}
        winner={{ name: cw?.name ?? '', imageDataUrl: cw?.imageDataUrl, allImages: cw?.allImages }}
        headline={cw?.isChampion ? '🏆 ON THE BUTTON 🏆' : '🥌 CLOSEST TO THE BUTTON!'}
        finalsHeadline={cw?.isLastPlayer ? '🐧 LAST PENGUIN ON THE ICE' : '🏆 ON THE BUTTON 🏆'}
        nextLabel="🥌 Next End"
        autoMinimize={false}
        onNext={props.onRaceComplete}
        onShowFinalStandings={() => props.onShowFinalStandings?.()}
      />
    </div>
  );
}
