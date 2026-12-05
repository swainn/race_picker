import { useEffect, useRef } from 'react';
import type { Entry } from '../../../types';
import { generateColor } from '../../../utils/colors';
import { getPreferredEntryImage } from '../../../utils/entryImages';
import { isFestive } from '../../../utils/festiveStore';
import { WinnerDialog } from '../../shared/WinnerDialog/WinnerDialog';
import type { WinnerTheme } from '../themes';
import {
  UNWRAP,
  UNWRAP_T,
  layerCount,
  layoutTags,
  pickGift,
  planLayers,
  shedAt,
  type TagSpot,
} from './unwrapEngine';
import {
  PAPERS,
  drawConfetti,
  drawCountdown,
  drawGarland,
  drawPresent,
  drawRoom,
  drawScraps,
  drawTag,
} from './unwrapSprites';
import { usePresentUnwrapSettings, unwrapSpeedFactor } from './presentUnwrapSettingsStore';
import * as audio from './unwrapAudio';
import './PresentUnwrapGame.css';

export interface UnwrapWinnerDisplay {
  name: string;
  imageDataUrl?: string;
  allImages?: string[];
  /** The last tag left on the garland — picked only because nobody else remains. */
  isLastPlayer?: boolean;
  /** The very first present unwrapped, so first place overall. */
  isChampion?: boolean;
}

interface Props {
  theme: WinnerTheme;
  entries: Entry[];
  allEntries: Entry[];
  onWinner: (picked: Entry) => void;
  onRaceComplete: () => void;
  onShowFinalStandings?: () => void;
  isRacing: boolean;
  currentWinner: UnwrapWinnerDisplay | null;
}

type Phase = 'ready' | 'countdown' | 'shake' | 'tear' | 'settle' | 'pop' | 'reveal' | 'done';

interface Tag {
  entry: Entry;
  color: string;
  initials: string;
  spot: TagSpot;
  swing: number; // random phase, cosmetic only
  avatar: HTMLImageElement | null;
  droppedAt: number | null; // performance.now() when it left the garland
  dropDelay: number; // ms stagger inside its batch, cosmetic only
}

const COUNTDOWN_LABELS = ['3', '2', '1', 'UNWRAP!'];
/** How long a shed tag takes to fall off the bottom, before the speed multiplier. */
const FALL_MS = 900;
/** Stagger between the tags shed by one tear. */
const DROP_STAGGER_MS = 40;
/** Where the chosen tag ends up, and how big, once it has flown out of the box. */
const REVEAL_Y = UNWRAP.BOX_T - 70;
const REVEAL_SCALE = 2.2;

function easeInOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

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

export function PresentUnwrapGame(props: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const settings = usePresentUnwrapSettings();
  useEffect(() => { audio.setUnwrapMuted(!settings.sound); }, [settings.sound]);
  useEffect(() => { audio.setUnwrapMusicMuted(!settings.music); }, [settings.music]);
  const speedRef = useRef(settings.speed);
  speedRef.current = settings.speed;
  const avatarsRef = useRef(settings.useAvatars);
  avatarsRef.current = settings.useAvatars;
  useEffect(() => () => {
    audio.stopTrack();
    audio.cancelPendingSounds();
  }, []);

  const phaseRef = useRef<Phase>('ready');
  const phaseStartRef = useRef(0);
  const phaseUntilRef = useRef(0);
  const tagsRef = useRef<Tag[]>([]);
  const rosterSigRef = useRef('');
  /** Candidate tag indices before the first tear and after each one (planLayers). */
  const stagesRef = useRef<number[][]>([]);
  /** The 0-based layer being torn; equals layerCount once the last is off. */
  const tearRef = useRef(0);
  const chosenRef = useRef(-1);
  const declaredRef = useRef(false);
  /** Which countdown label last beeped. */
  const countRef = useRef(0);

  const dur = (ms: number) => ms * unwrapSpeedFactor(speedRef.current);

  const setPhase = (next: Phase, now: number, ms: number) => {
    phaseRef.current = next;
    phaseStartRef.current = now;
    phaseUntilRef.current = now + ms;
  };

  /** Hang everyone on the garland (also used between rounds). */
  const seedTags = (list: Entry[]) => {
    const initials = computeInitials(list);
    const spots = layoutTags(list.length);
    const all = propsRef.current.allEntries;
    tagsRef.current = list.map((entry, i) => {
      const idx = all.findIndex((e) => e.id === entry.id);
      return {
        entry,
        color: generateColor(idx < 0 ? i : idx),
        initials: initials[i],
        spot: spots[i],
        swing: Math.random() * Math.PI * 2,
        avatar: avatarsRef.current ? imageFor(getPreferredEntryImage(entry)) : null,
        droppedAt: null,
        dropDelay: 0,
      };
    });
    tearRef.current = 0;
  };

  const startRound = (now: number) => {
    const p = propsRef.current;
    // pickGift and planLayers have no answer for an empty roster.
    if (p.entries.length === 0) return;
    audio.resumeUnwrapAudio();
    seedTags(p.entries);
    // Uniform pick first; every tear is choreographed around whatever this returned.
    const chosen = pickGift(p.entries);
    const chosenIdx = tagsRef.current.findIndex((t) => t.entry.id === chosen.id);
    if (chosenIdx < 0) return;
    chosenRef.current = chosenIdx;
    stagesRef.current = planLayers(tagsRef.current.length, chosenIdx);
    tearRef.current = 0;
    declaredRef.current = false;
    countRef.current = 0;

    audio.playCountBeep(false);
    audio.startTrack();
    setPhase('countdown', now, dur(UNWRAP_T.countdown));
  };

  // ---- Start / stop on the racing flag -----------------------------------
  useEffect(() => {
    if (props.isRacing && props.entries.length >= 1) startRound(performance.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the racing flag drives a round
  }, [props.isRacing]);

  // ---- Loop --------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;

    const progress = (now: number) => {
      const span = phaseUntilRef.current - phaseStartRef.current;
      return span <= 0 ? 1 : Math.min(1, (now - phaseStartRef.current) / span);
    };

    const advance = (now: number) => {
      const phase = phaseRef.current;
      if (phase === 'ready' || phase === 'done') return;
      const ended = now >= phaseUntilRef.current;
      const layers = layerCount(tagsRef.current.length);

      switch (phase) {
        case 'countdown': {
          const label = Math.min(COUNTDOWN_LABELS.length - 1, Math.floor(progress(now) * COUNTDOWN_LABELS.length));
          if (label !== countRef.current && !ended) {
            countRef.current = label;
            audio.playCountBeep(label === COUNTDOWN_LABELS.length - 1);
          }
          if (ended) {
            audio.playRustle();
            setPhase('shake', now, dur(UNWRAP_T.shake));
          }
          break;
        }
        case 'settle': {
          if (ended) {
            audio.playRustle();
            setPhase('shake', now, dur(UNWRAP_T.shake));
          }
          break;
        }
        case 'shake': {
          if (ended) {
            audio.playRip();
            audio.playChime(tearRef.current);
            shedAt(stagesRef.current, tearRef.current).forEach((idx, k) => {
              const tag = tagsRef.current[idx];
              if (!tag) return;
              tag.droppedAt = now;
              tag.dropDelay = k * DROP_STAGGER_MS;
            });
            setPhase('tear', now, dur(UNWRAP_T.tear));
          }
          break;
        }
        case 'tear': {
          if (ended) {
            tearRef.current++;
            if (tearRef.current < layers) {
              setPhase('settle', now, dur(UNWRAP_T.settle));
            } else {
              audio.playPop();
              setPhase('pop', now, dur(UNWRAP_T.pop));
            }
          }
          break;
        }
        case 'pop': {
          if (ended) {
            audio.playFanfare();
            setPhase('reveal', now, dur(UNWRAP_T.reveal));
          }
          break;
        }
        case 'reveal': {
          if (ended) {
            setPhase('done', now, dur(UNWRAP_T.done));
            // Declared at the *end* of the reveal, not the start of it: the
            // winner card covers the canvas, so announcing on the pop would
            // hide the tag flying out of the box.
            if (!declaredRef.current) {
              declaredRef.current = true;
              const tag = tagsRef.current[chosenRef.current];
              if (tag) propsRef.current.onWinner(tag.entry);
            }
          }
          break;
        }
      }
    };

    // ---- Drawing ---------------------------------------------------------
    const draw = (now: number) => {
      const phase = phaseRef.current;
      const tags = tagsRef.current;
      const chosen = chosenRef.current;
      const layers = layerCount(tags.length);
      const tear = tearRef.current;
      const t = progress(now);
      const revealing = phase === 'reveal' || phase === 'done';

      drawRoom(ctx, now);
      // Read every frame so toggling Christmas mode never restarts the loop.
      drawGarland(ctx, tags.map((tag) => tag.spot), now, isFestive());

      // Hope builds on every tag that survives another layer.
      const glow = phase === 'ready' || layers === 0 ? 0 : Math.min(1, tear / layers);
      const sway = (tag: Tag) => Math.sin(now / 800 + tag.swing) * 0.05;

      for (let i = 0; i < tags.length; i++) {
        const tag = tags[i];
        if (tag.droppedAt !== null) continue;
        if (revealing && i === chosen) continue;
        drawTag(ctx, tag.spot.x, tag.spot.y, tag.spot.scale, {
          color: tag.color,
          initials: tag.initials,
          name: tag.entry.name,
          avatar: tag.avatar,
          swing: sway(tag),
          glow,
          fall: 0,
        });
      }

      // The present. At the rip the torn layer is gone and the next one shows
      // through, while the scraps of the torn one fly off in front.
      const shown = phase === 'tear' ? tear + 1 : tear;
      drawPresent(ctx, {
        paper: shown < layers || layers === 0 ? PAPERS[shown % PAPERS.length] : null,
        shake: phase === 'shake' ? t : 0,
        lidLift: phase === 'pop' ? t : revealing ? 1 : 0,
        glow: phase === 'pop' ? t : revealing ? 1 : 0,
      });
      if (phase === 'tear' && tear < layers) drawScraps(ctx, PAPERS[tear % PAPERS.length], t);

      // Tags shed by a tear, fluttering down in front of everything.
      for (const tag of tags) {
        if (tag.droppedAt === null) continue;
        const fall = Math.max(0, Math.min(1, (now - tag.droppedAt - tag.dropDelay) / dur(FALL_MS)));
        if (fall >= 1) continue;
        drawTag(ctx, tag.spot.x, tag.spot.y, tag.spot.scale, {
          color: tag.color,
          initials: tag.initials,
          name: tag.entry.name,
          avatar: tag.avatar,
          swing: sway(tag),
          glow: glow * (1 - fall),
          fall,
        });
      }

      if (phase === 'reveal') {
        drawConfetti(ctx, UNWRAP.PRESENT_X, UNWRAP.PRESENT_BASE - UNWRAP.PRESENT_H, t);
      }

      // The chosen tag flies out of the box to the middle of the room.
      const winner = tags[chosen];
      if (revealing && winner) {
        const e = phase === 'reveal' ? easeInOut(t) : 1;
        const { x, y, scale } = winner.spot;
        drawTag(ctx, x + (UNWRAP.PRESENT_X - x) * e, y + (REVEAL_Y - y) * e, scale + (REVEAL_SCALE - scale) * e, {
          color: winner.color,
          initials: winner.initials,
          name: winner.entry.name,
          avatar: winner.avatar,
          swing: sway(winner) * (1 - e),
          glow: 1,
          fall: 0,
        });
      }

      if (phase === 'countdown') {
        const n = COUNTDOWN_LABELS.length;
        const k = Math.min(n - 1, Math.floor(t * n));
        drawCountdown(ctx, COUNTDOWN_LABELS[k], t * n - k);
      }

      // Caption along the bottom
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255,236,190,0.92)';
      const lastTwo = (stagesRef.current[tear]?.length ?? 0) === 2;
      const caption =
        phase === 'ready' ? (tags.length ? 'UNWRAP THE PRESENT' : 'NO TAGS ON THE GARLAND')
          : phase === 'countdown' ? 'WHO IS IT FOR…?'
            : phase === 'shake' || phase === 'tear' || phase === 'settle'
              ? (lastTwo ? "IT'S ONE OF THESE TWO…" : 'NOT YOU… NOT YOU…')
              : phase === 'pop' ? "IT'S FOR…"
                : 'MERRY CHRISTMAS!';
      ctx.fillText(caption, UNWRAP.CANVAS_W / 2, UNWRAP.CANVAS_H - 16);
      ctx.restore();
    };

    const loop = () => {
      const now = performance.now();
      const p = propsRef.current;

      // Keep the backing store at the displayed size in device pixels, and
      // draw everything in UNWRAP's logical 720x560 coordinates.
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(UNWRAP.CANVAS_W, Math.round(canvas.clientWidth * dpr));
      const h = Math.round(w * (UNWRAP.CANVAS_H / UNWRAP.CANVAS_W));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const scale = canvas.width / UNWRAP.CANVAS_W;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      // Once a finished round's card has been dismissed the scene is no
      // longer on show, so hand it back to the lobby. Without this a group
      // loaded after a round would leave the old round frozen on screen.
      if (!p.isRacing && !p.currentWinner && phaseRef.current === 'done') {
        phaseRef.current = 'ready';
        rosterSigRef.current = '';
      }
      // Rehang the garland whenever nothing is in play: before the first
      // round, and again once the session is over.
      const over = p.entries.length === 0 && !!p.currentWinner;
      if (!p.isRacing && (phaseRef.current === 'ready' || phaseRef.current === 'done' || over)) {
        const list = over ? p.allEntries : p.entries;
        const sig = `${over ? 'end' : 'lobby'}:${avatarsRef.current}:${list.map((e) => e.id).join(',')}`;
        if (sig !== rosterSigRef.current && phaseRef.current !== 'done') {
          rosterSigRef.current = sig;
          seedTags(list);
        }
      }

      advance(now);
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // Mounted once: the loop reads the latest props and settings through refs.
  }, []);

  const cw = props.currentWinner;

  return (
    <div className="present-unwrap-game">
      <div className="present-unwrap-canvas-host">
        <canvas
          ref={canvasRef}
          width={UNWRAP.CANVAS_W}
          height={UNWRAP.CANVAS_H}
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
        headline={cw?.isChampion ? '🏆 FIRST GIFT OF THE MORNING 🏆' : '🎁 THIS ONE IS FOR YOU'}
        finalsHeadline={cw?.isLastPlayer ? '🎄 LAST TAG ON THE GARLAND' : '🏆 FIRST GIFT OF THE MORNING 🏆'}
        nextLabel="🎁 Next Present"
        autoMinimize={false}
        onNext={props.onRaceComplete}
        onShowFinalStandings={() => props.onShowFinalStandings?.()}
      />
    </div>
  );
}
