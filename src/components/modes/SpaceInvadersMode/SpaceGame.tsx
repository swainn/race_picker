import { useEffect, useRef, useState } from 'react';
import { useFestive } from '../../../utils/festiveStore';
import type { Entry } from '../../../types';
import { useReplayRecorder } from '../../../hooks/useReplayRecorder';
import { getPreferredEntryImage } from '../../../utils/entryImages';
import { WinnerDialog } from '../../shared/WinnerDialog/WinnerDialog';
import type { WinnerTheme } from '../themes';
import {
  SI,
  speedFactor,
  marchTempo,
  layoutCombatants,
  layoutHorde,
  baseExtent,
  pickVictim,
  assignPowers,
  type Variant,
  type Combatant,
  type Shot,
  type Fx,
  type HordeCell,
  type SpaceFrame,
} from './invadersEngine';
import { paintWorld } from './invadersDraw';
import { useSpaceSettings } from './spaceSettingsStore';
import * as audio from './spaceAudio';
import './SpaceGame.css';

interface WinnerDisplay {
  name: string;
  imageDataUrl?: string;
  allImages?: string[];
  isLastPlayer?: boolean;
}

interface Props {
  variant: Variant;
  theme: WinnerTheme;
  headline: string;
  finalsHeadline: string;
  nextLabel: string;
  entries: Entry[];
  allEntries: Entry[];
  /** How many have been eliminated this session (0 = a fresh session). */
  eliminatedCount: number;
  winOrder: Map<number, number>;
  onWinner: (winner: Entry) => void;
  onRaceComplete: () => void;
  onShowFinalStandings?: () => void;
  isRacing: boolean;
  currentWinner: WinnerDisplay | null;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => t * t * (3 - 2 * t);
const cloakAlpha = () => 0.4 + 0.35 * (0.5 + 0.5 * Math.sin(Date.now() / 140));

type RaceState = 'ready' | 'reveal' | 'fighting' | 'finished';
type Phase = 'lock' | 'fire';

export function SpaceGame({
  variant,
  theme,
  headline,
  finalsHeadline,
  nextLabel,
  entries,
  allEntries,
  eliminatedCount,
  winOrder,
  onWinner,
  onRaceComplete,
  onShowFinalStandings,
  isRacing,
  currentWinner,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [raceState, setRaceState] = useState<RaceState>('ready');
  const [replayActive, setReplayActive] = useState(false);

  const combatantsRef = useRef<Combatant[]>([]);
  const shotsRef = useRef<Shot[]>([]);
  const fxRef = useRef<Fx[]>([]);
  const hordeRef = useRef<HordeCell[]>([]);
  const marchExtentRef = useRef<{ min: number; max: number }>({ min: 0, max: 0 });

  const cannonXRef = useRef(SI.CANVAS_W / 2);
  const marchDXRef = useRef(0);
  const marchDYRef = useRef(0);
  const marchDirRef = useRef<1 | -1>(1);
  const marchStepRef = useRef(0);
  const lastMarchTickRef = useRef(0);
  const starScrollRef = useRef(0);
  const maxMarchDYRef = useRef(9999);

  const victimIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef(0);
  const roundStartRef = useRef(0);
  const revealStartRef = useRef(0);
  const lastFireRef = useRef(0);
  const lastBackfireRef = useRef(0);
  const pendingKillRef = useRef<Combatant | null>(null);
  const deathUntilRef = useRef(0);
  const replayVictimRef = useRef<{ id: number } | null>(null);
  const imgCacheRef = useRef<Map<number, HTMLImageElement>>(new Map());

  // Target-lock drumroll state.
  const phaseRef = useRef<Phase>('lock');
  const reticleRef = useRef<{ x: number; y: number; locked: boolean } | null>(null);
  const reticleTargetRef = useRef<number | null>(null);
  const nextHopRef = useRef(0);
  const lockStartRef = useRef(0);
  const lockEndRef = useRef(0);
  const fireStartRef = useRef(0);

  // UFO — a cosmetic flyby for Invaders; the immune fatal-shot dropper for Defenders.
  const ufoRef = useRef<{ x: number; dir: 1 | -1; active: boolean }>({ x: 0, dir: 1, active: false });
  const nextUfoCheckRef = useRef(0);

  // Defenders: horde combat state.
  const lastDefenderFireRef = useRef(0);
  const contactYRef = useRef(9999);
  const hordeResetNextRef = useRef(false);

  const { record, clear, start, stop, getCurrentFrame } = useReplayRecorder<SpaceFrame>({
    maxFrames: 360,
    msPerFrame: 16,
    playbackSpeed: 0.45,
  });

  // Keep the latest settings readable inside the imperative game loop.
  const settings = useSpaceSettings();
  const speedRef = useRef(settings.speed);
  const suddenRef = useRef(settings.suddenDeath);
  const backfireRef = useRef(settings.invadersShootBack);
  const shieldsRef = useRef(settings.defenderShields);
  const powerUpsRef = useRef(settings.powerUps);
  useEffect(() => {
    speedRef.current = settings.speed;
    suddenRef.current = settings.suddenDeath;
    backfireRef.current = settings.invadersShootBack;
    shieldsRef.current = settings.defenderShields;
    powerUpsRef.current = settings.powerUps;
    audio.setMuted(!settings.sound);
  }, [settings]);

  const hasImage = (id: number) => imgCacheRef.current.has(id);

  const ensureImages = () => {
    for (const entry of entries) {
      const url = getPreferredEntryImage(entry);
      if (url && !imgCacheRef.current.has(entry.id)) {
        const im = new Image();
        im.src = url;
        imgCacheRef.current.set(entry.id, im);
      }
    }
  };

  // ---- Build a paint/record snapshot from live refs ---------------------
  const snapshot = (): SpaceFrame => ({
    combatants: combatantsRef.current.map((c) => ({
      id: c.id,
      name: c.entry.name,
      x: c.x,
      y: c.y,
      color: c.color,
      alive: c.alive,
      hasImage: hasImage(c.id),
      power: c.power,
      shielded: c.shieldUp,
      alpha: c.power === 'cloak' ? cloakAlpha() : 1,
    })),
    shots: shotsRef.current.map((s) => ({ x: s.x, y: s.y, color: s.color, kind: s.kind })),
    fx: fxRef.current.map((f) => ({ ...f })),
    cannonX: cannonXRef.current,
    horde: hordeRef.current
      .filter((h) => h.alive)
      .map((h) => ({
        x: h.baseX + marchDXRef.current,
        y: h.baseY + marchDYRef.current,
      })),
    starScroll: starScrollRef.current,
    animFrame: marchStepRef.current % 2,
    ufo: ufoRef.current.active ? { x: ufoRef.current.x, y: SI.UFO_Y } : null,
    reticle: reticleRef.current,
  });

  const aliveCombatants = () => combatantsRef.current.filter((c) => c.alive);
  const victimNow = () =>
    combatantsRef.current.find((c) => c.id === victimIdRef.current && c.alive);

  // ---- Round initialization ---------------------------------------------
  const initRound = () => {
    ensureImages();
    const activeIds = new Set(entries.map((e) => e.id));
    // A session that already has eliminations continues the same formation and
    // its accumulated march offset; only the very first round builds fresh.
    const continuing = eliminatedCount > 0 && combatantsRef.current.length > 0;

    if (continuing) {
      combatantsRef.current = combatantsRef.current.filter((c) => activeIds.has(c.id));
    } else {
      combatantsRef.current = layoutCombatants(variant, entries, allEntries);
      marchStepRef.current = 0;
      if (variant === 'invaders') {
        marchDXRef.current = 0;
        marchDYRef.current = 0;
        marchDirRef.current = 1;
        hordeRef.current = [];
      }
    }

    // Powers are an Invaders-variant flourish (mobile aliens); Defenders stay classic.
    assignPowers(combatantsRef.current, variant === 'invaders' && powerUpsRef.current);

    if (variant === 'invaders') {
      marchExtentRef.current = baseExtent(combatantsRef.current.map((c) => c.baseX));
      // Descent floor so the continuous march never overruns the cannon.
      const lowestBaseY = Math.max(...combatantsRef.current.map((c) => c.baseY));
      maxMarchDYRef.current = Math.max(0, SI.CANNON_Y - 96 - lowestBaseY);
      // Resume at the persisted offset so a continuing round picks up in place.
      for (const c of combatantsRef.current) {
        c.x = c.baseX + marchDXRef.current;
        c.y = c.baseY + marchDYRef.current;
      }
    } else {
      // Defenders: the horde continues its descent across rounds. Reset to full
      // ranks at the top only on a fresh session or the round after a breakthrough.
      if (!continuing || hordeResetNextRef.current) {
        hordeRef.current = layoutHorde();
        marchDXRef.current = 0;
        marchDYRef.current = 0;
        marchDirRef.current = 1;
        hordeResetNextRef.current = false;
      }
      marchExtentRef.current = baseExtent(hordeRef.current.map((h) => h.baseX));
      maxMarchDYRef.current = Number.POSITIVE_INFINITY; // contact (not a floor) ends the descent
      // The frontline: the top-most defender row the horde must reach to break through.
      contactYRef.current = Math.min(...combatantsRef.current.map((c) => c.baseY)) - SI.CELL_H * 0.35;
    }

    shotsRef.current = [];
    fxRef.current = [];
    cannonXRef.current = SI.CANVAS_W / 2;
    lastFireRef.current = 0;
    lastBackfireRef.current = 0;
    lastDefenderFireRef.current = 0;
    pendingKillRef.current = null;
    // Defenders: an immune killer UFO patrols the top all round; Invaders: idle
    // until a random cosmetic flyby.
    ufoRef.current = { x: SI.CANVAS_W / 2, dir: 1, active: variant === 'defenders' };
    reticleRef.current = null;
    reticleTargetRef.current = null;

    const victim = pickVictim(entries);
    victimIdRef.current = victim.id;
  };

  // ---- Start a round when the parent requests racing --------------------
  useEffect(() => {
    if (!isRacing) return;
    if (raceState === 'reveal' || raceState === 'fighting') return;
    if (entries.length < 2) return; // App auto-declares a lone survivor
    audio.resumeAudio(); // the Start click is our autoplay-policy gesture
    initRound();
    clear();
    revealStartRef.current = Date.now();
    setReplayActive(false);
    setRaceState('reveal');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on the isRacing/raceState transition only
  }, [isRacing, raceState]);

  // The idle scene is painted once, so it re-runs when Christmas mode flips;
  // the animated loops pick the switch up as they paint each frame.
  const festive = useFestive();

  // ---- Static idle render -----------------------------------------------
  useEffect(() => {
    if (raceState !== 'ready') return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    if (entries.length >= 1) {
      ensureImages();
      combatantsRef.current = layoutCombatants(variant, entries, allEntries);
      marchDXRef.current = 0;
      marchDYRef.current = 0;
      if (variant === 'defenders') hordeRef.current = layoutHorde();
      else hordeRef.current = [];
    } else {
      combatantsRef.current = [];
      hordeRef.current = [];
    }
    cannonXRef.current = SI.CANVAS_W / 2;
    shotsRef.current = [];
    fxRef.current = [];
    reticleRef.current = null;
    ufoRef.current = { x: 0, dir: 1, active: false };
    const paintIdle = () =>
      paintWorld(ctx, snapshot(), variant, imgCacheRef.current, shieldsRef.current);
    paintIdle();
    for (const [, im] of imgCacheRef.current) {
      if (!im.complete) im.addEventListener('load', paintIdle, { once: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- redraw idle scene whenever roster/state changes
  }, [raceState, entries, variant, festive]);

  // ---- Reveal countdown -------------------------------------------------
  useEffect(() => {
    if (raceState !== 'reveal') return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const loop = () => {
      const now = Date.now();
      const elapsed = now - revealStartRef.current;
      paintWorld(ctx, snapshot(), variant, imgCacheRef.current, shieldsRef.current);

      const remaining = SI.REVEAL_MS - elapsed;
      const count = Math.ceil(remaining / 700);
      const label = count <= 0 ? 'GO!' : count >= 3 ? 'READY' : String(count);
      ctx.save();
      ctx.font = `bold ${label === 'GO!' ? 52 : 60}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = theme.accent;
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.lineWidth = 4;
      ctx.strokeText(label, SI.CANVAS_W / 2, SI.CANVAS_H / 2);
      ctx.fillText(label, SI.CANVAS_W / 2, SI.CANVAS_H / 2);
      ctx.restore();

      if (elapsed >= SI.REVEAL_MS) {
        const t = Date.now();
        roundStartRef.current = t;
        lastFrameTimeRef.current = t;
        lastFireRef.current = t;
        lastMarchTickRef.current = t;
        nextUfoCheckRef.current = t + 1500;
        // Enter the target-lock drumroll.
        phaseRef.current = 'lock';
        lockStartRef.current = t;
        const sf = speedFactor(speedRef.current);
        const lockDur = (SI.LOCK_MS / sf) / (suddenRef.current ? 1.7 : 1);
        lockEndRef.current = t + lockDur;
        nextHopRef.current = t;
        const alive = aliveCombatants();
        reticleTargetRef.current = alive.length ? alive[0].id : victimIdRef.current;
        setRaceState('fighting');
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- countdown loop keyed on raceState
  }, [raceState]);

  // ---- Main firing loop -------------------------------------------------
  useEffect(() => {
    if (raceState !== 'fighting') return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    let raf = 0;

    const spawnExplosion = (x: number, y: number, color: string) => {
      fxRef.current.push({ x, y, life: 0.6, maxLife: 0.6, radius: 6, growth: 70, color });
      fxRef.current.push({ x, y, life: 0.45, maxLife: 0.45, radius: 2, growth: 130, color: '#ffd23a' });
    };

    // Defenders: refill the alien line at the top with full ranks.
    const respawnHorde = () => {
      hordeRef.current = layoutHorde();
      marchDXRef.current = 0;
      marchDYRef.current = 0;
      marchDirRef.current = 1;
      marchExtentRef.current = baseExtent(hordeRef.current.map((h) => h.baseX));
    };

    const victimHit = (shot: Shot, victim: Combatant): boolean =>
      Math.abs(shot.x - victim.x) < SI.HIT_TOL_X &&
      Math.abs(shot.y - victim.y) < SI.SPRITE * 0.5 + 6;

    const fireFatalShot = (victim: Combatant, sf: number) => {
      if (variant === 'invaders') {
        shotsRef.current.push({
          x: cannonXRef.current, y: SI.CANNON_Y - 20,
          vx: 0, vy: -SI.SHOT_SPEED * sf, color: '#8dffb0', kind: 'laser', live: true,
        });
      } else {
        // The fatal shot drops from the immune UFO onto the victim.
        const ux = ufoRef.current.x;
        shotsRef.current.push({
          x: ux, y: SI.UFO_Y + 10,
          vx: clamp((victim.x - ux) * 0.8, -70, 70), vy: SI.BOMB_SPEED * sf,
          color: '#ff5a6a', kind: 'bomb', live: true,
        });
      }
      audio.playLaser();
    };

    const drawStandingsStrip = (c2d: CanvasRenderingContext2D) => {
      const out = allEntries
        .filter((e) => winOrder.has(e.id))
        .sort((a, b) => (winOrder.get(a.id) ?? 0) - (winOrder.get(b.id) ?? 0));
      if (out.length === 0) return;
      const y = 14;
      let x = 14;
      c2d.save();
      c2d.font = 'bold 10px system-ui, sans-serif';
      c2d.textAlign = 'left';
      c2d.textBaseline = 'middle';
      for (const e of out) {
        c2d.fillStyle = 'rgba(255,255,255,0.8)';
        const label = e.name.length > 8 ? e.name.slice(0, 7) + '…' : e.name;
        c2d.fillText(`💥 ${label}`, x, y);
        x += c2d.measureText(`💥 ${label}`).width + 14;
        if (x > SI.CANVAS_W - 40) break;
      }
      c2d.restore();
    };

    const loop = () => {
      const now = Date.now();
      const dt = Math.min((now - lastFrameTimeRef.current) / 1000, 0.05);
      lastFrameTimeRef.current = now;
      const sf = speedFactor(speedRef.current);
      const sudden = suddenRef.current;
      const elapsed = now - roundStartRef.current;
      const tempo = marchTempo(entries.length, elapsed, sudden);

      // Parallax star drift.
      starScrollRef.current += SI.STAR_SCROLL_SPEED * dt * (1 + tempo * 0.2);

      // March the moving group (invaders: participants; defenders: horde).
      const ext = marchExtentRef.current;
      marchDXRef.current += marchDirRef.current * SI.MARCH_VX * sf * tempo * dt;
      if (sudden) marchDYRef.current += SI.DESCENT_VY * sf * dt * 6;
      if (ext.max + marchDXRef.current > SI.CANVAS_W - SI.MARGIN) {
        marchDirRef.current = -1;
        marchDYRef.current += SI.MARCH_STEP;
      } else if (ext.min + marchDXRef.current < SI.MARGIN) {
        marchDirRef.current = 1;
        marchDYRef.current += SI.MARCH_STEP;
      }
      // Cap the accumulated descent so it never overruns the cannon / bases.
      marchDYRef.current = Math.min(marchDYRef.current, maxMarchDYRef.current);

      // March heartbeat tick (accelerates with tempo) — also drives leg animation.
      const tickInterval = 560 / (sf * tempo);
      if (now - lastMarchTickRef.current > tickInterval) {
        lastMarchTickRef.current = now;
        marchStepRef.current += 1;
        audio.playMarchTick(marchStepRef.current);
      }

      if (variant === 'invaders') {
        for (const c of combatantsRef.current) {
          c.x = c.baseX + marchDXRef.current;
          c.y = c.baseY + marchDYRef.current;
        }
      }

      const victim = victimNow();

      // UFO. Defenders: the immune killer patrols the top and eases over the
      // victim once locked. Invaders: an occasional cosmetic flyby.
      const ufo = ufoRef.current;
      if (variant === 'defenders') {
        if (phaseRef.current === 'fire' && victim) {
          const step = SI.UFO_SPEED * dt;
          ufo.x += clamp(victim.x - ufo.x, -step, step);
        } else {
          ufo.x += ufo.dir * SI.UFO_SPEED * 0.7 * dt;
          if (ufo.x < 30) ufo.dir = 1;
          else if (ufo.x > SI.CANVAS_W - 30) ufo.dir = -1;
        }
      } else if (ufo.active) {
        ufo.x += ufo.dir * SI.UFO_SPEED * dt;
        if (ufo.x < -40 || ufo.x > SI.CANVAS_W + 40) ufo.active = false;
      } else if (now > nextUfoCheckRef.current) {
        nextUfoCheckRef.current = now + 4000;
        if (Math.random() < 0.5) {
          ufo.dir = Math.random() < 0.5 ? 1 : -1;
          ufo.x = ufo.dir === 1 ? -30 : SI.CANVAS_W + 30;
          ufo.active = true;
          audio.playUfo();
        }
      }

      // ===== LOCK PHASE: targeting drumroll ==============================
      if (phaseRef.current === 'lock' && victim) {
        const lockTotal = lockEndRef.current - lockStartRef.current;
        const remaining = lockEndRef.current - now;
        const progress = clamp(1 - remaining / lockTotal, 0, 1);

        if (now >= nextHopRef.current) {
          const alive = aliveCombatants();
          // Near the end, settle on the victim; otherwise hop around.
          let target: Combatant | undefined;
          if (remaining < 420) {
            target = victim;
          } else {
            target = alive[Math.floor(Math.random() * alive.length)];
            // Blink dodge: if the reticle finds the shielded/blink victim early,
            // it teleports away once — extending the suspense.
            if (target && target.id === victim.id && victim.power === 'blink' && !victim.blinked) {
              victim.blinked = true;
              victim.baseX = clamp(
                victim.baseX + (Math.random() < 0.5 ? -1 : 1) * SI.CELL_W,
                SI.MARGIN, SI.CANVAS_W - SI.MARGIN
              );
              if (variant === 'invaders') {
                victim.x = victim.baseX + marchDXRef.current;
                victim.y = victim.baseY + marchDYRef.current;
              }
              fxRef.current.push({ x: victim.x, y: victim.y, life: 0.4, maxLife: 0.4, radius: 4, growth: 90, color: '#ffe66d' });
              audio.playPower();
              const others = alive.filter((c) => c.id !== victim.id);
              target = others.length ? others[Math.floor(Math.random() * others.length)] : victim;
            }
          }
          reticleTargetRef.current = target?.id ?? victim.id;
          // Accelerating hops (drumroll): interval shrinks toward the lock.
          const hop = (SI.RETICLE_HOP_MS * (0.35 + (remaining / lockTotal) * 0.65)) / sf;
          nextHopRef.current = now + hop;
          audio.playLockTick(progress);
        }

        const rt = combatantsRef.current.find((c) => c.id === reticleTargetRef.current && c.alive) ?? victim;
        reticleRef.current = { x: rt.x, y: rt.y, locked: false };

        if (now >= lockEndRef.current) {
          reticleRef.current = { x: victim.x, y: victim.y, locked: true };
          audio.playLocked();
          phaseRef.current = 'fire';
          fireStartRef.current = now;
          lastFireRef.current = now - 9999; // fire promptly
        }
      }

      // ===== FIRE PHASE: land the (possibly shielded) fatal blow ==========
      if (phaseRef.current === 'fire' && victim && !pendingKillRef.current) {
        reticleRef.current = { x: victim.x, y: victim.y, locked: true };
        const interval = (SI.FIRE_INTERVAL_MS / sf) * (sudden ? 0.5 : 1);

        if (variant === 'invaders') {
          const dx = victim.x - cannonXRef.current;
          const step = SI.CANNON_SPEED * sf * dt;
          cannonXRef.current += clamp(dx, -step, step);
        }
        if (now - lastFireRef.current > interval) {
          lastFireRef.current = now;
          fireFatalShot(victim, sf);
        }
      }

      // ---- Cosmetic return fire / rapid-fire power (invaders) ------------
      if (variant === 'invaders' && (backfireRef.current || aliveCombatants().some((c) => c.power === 'rapid'))) {
        const backInterval = (sudden ? 320 : 520) / (sf * tempo);
        if (now - lastBackfireRef.current > backInterval) {
          lastBackfireRef.current = now;
          const shooters = aliveCombatants().filter((c) => backfireRef.current || c.power === 'rapid');
          if (shooters.length) {
            const s = shooters[Math.floor(Math.random() * shooters.length)];
            const rounds = s.power === 'rapid' ? 2 : 1;
            for (let k = 0; k < rounds; k++) {
              shotsRef.current.push({
                x: s.x + (k - 0.5) * 6, y: s.y + 18,
                vx: 0, vy: SI.BOMB_SPEED * 0.8 * sf, color: s.color, kind: 'bomb', live: false,
              });
            }
            audio.playBomb();
          }
        }
      }

      // ---- Defenders shoot up at the horde (fun, cosmetic to the pick) ----
      if (variant === 'defenders') {
        const dInterval = 380 / sf;
        if (now - lastDefenderFireRef.current > dInterval) {
          lastDefenderFireRef.current = now;
          const defs = aliveCombatants();
          if (defs.length) {
            const d = defs[Math.floor(Math.random() * defs.length)];
            shotsRef.current.push({
              x: d.x, y: d.y - 18,
              vx: 0, vy: -SI.SHOT_SPEED * sf, color: '#8dffb0', kind: 'laser',
              live: false, hitsHorde: true,
            });
            audio.playLaser();
          }
        }
      }

      // ---- Advance shots + resolve hits ----------------------------------
      const liveShots: Shot[] = [];
      for (const s of shotsRef.current) {
        if (s.live && victim) s.vx = clamp((victim.x - s.x) * 4, -150, 150);
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        let consumed = false;
        if (s.hitsHorde) {
          // Defender laser vs horde alien (the UFO is immune — not tested here).
          for (const h of hordeRef.current) {
            if (!h.alive) continue;
            const hx = h.baseX + marchDXRef.current;
            const hy = h.baseY + marchDYRef.current;
            if (Math.abs(s.x - hx) < SI.HIT_TOL_X && Math.abs(s.y - hy) < SI.SPRITE * 0.5 + 6) {
              h.alive = false;
              spawnExplosion(hx, hy, '#b06bff');
              audio.playHordeHit();
              consumed = true;
              break;
            }
          }
        } else if (s.live && victim && victimHit(s, victim)) {
          if (victim.shieldUp) {
            // Protection absorbs this shot — dramatic near-miss, then break.
            victim.shieldUp = false;
            fxRef.current.push({ x: victim.x, y: victim.y, life: 0.4, maxLife: 0.4, radius: SI.SPRITE * 0.6, growth: 40, color: '#7fe3ff' });
            audio.playShieldBreak();
            consumed = true;
          } else {
            victim.alive = false;
            spawnExplosion(victim.x, victim.y, victim.color);
            audio.playExplosion();
            replayVictimRef.current = { id: victim.id };
            reticleRef.current = null;
            pendingKillRef.current = victim;
            deathUntilRef.current = now + SI.DEATH_MS;
            consumed = true;
          }
        }
        if (s.y < -20 || s.y > SI.CANVAS_H + 20) consumed = true;
        if (!consumed) liveShots.push(s);
      }
      shotsRef.current = liveShots;

      // ---- Defenders: manage the alien line ------------------------------
      if (variant === 'defenders') {
        const aliveH = hordeRef.current.filter((h) => h.alive);
        if (aliveH.length === 0) {
          respawnHorde(); // fully cleared by the defenders → start over at the top
        } else if (victim && !pendingKillRef.current) {
          const lowestY = Math.max(...aliveH.map((h) => h.baseY + marchDYRef.current));
          if (lowestY >= contactYRef.current) {
            // The line reached the front row → breakthrough eliminates the victim,
            // and the alien line resets to full ranks next round.
            victim.alive = false;
            spawnExplosion(victim.x, victim.y, victim.color);
            audio.playExplosion();
            replayVictimRef.current = { id: victim.id };
            reticleRef.current = null;
            pendingKillRef.current = victim;
            deathUntilRef.current = now + SI.DEATH_MS;
            hordeResetNextRef.current = true;
          }
        }
      }

      // Hard backstop: force the kill if the fire phase drags on.
      if (
        victim && !pendingKillRef.current && phaseRef.current === 'fire' &&
        now - fireStartRef.current > SI.FORCED_END_MS
      ) {
        victim.shieldUp = false;
        victim.alive = false;
        spawnExplosion(victim.x, victim.y, victim.color);
        audio.playExplosion();
        replayVictimRef.current = { id: victim.id };
        reticleRef.current = null;
        pendingKillRef.current = victim;
        deathUntilRef.current = now + SI.DEATH_MS;
      }

      // FX decay.
      const liveFx: Fx[] = [];
      for (const fx of fxRef.current) {
        fx.life -= dt;
        fx.radius += fx.growth * dt;
        if (fx.life > 0) liveFx.push(fx);
      }
      fxRef.current = liveFx;

      const frame = snapshot();
      paintWorld(ctx, frame, variant, imgCacheRef.current, shieldsRef.current);
      drawStandingsStrip(ctx);
      record(frame);

      if (pendingKillRef.current && now >= deathUntilRef.current) {
        const dead = pendingKillRef.current;
        pendingKillRef.current = null;
        setRaceState('finished');
        onWinner(dead.entry);
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- canvas game loop: keyed on raceState; reads live refs/props by closure
  }, [raceState]);

  // ---- Slow-mo replay ---------------------------------------------------
  useEffect(() => {
    if (!replayActive) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    start(0.55);
    let raf = 0;
    const begin = performance.now();
    const loop = () => {
      const frame = getCurrentFrame(performance.now());
      if (frame) {
        const zoom = lerp(1, 2.1, easeInOut(clamp((performance.now() - begin) / 1100, 0, 1)));
        const victim = replayVictimRef.current
          ? frame.combatants.find((c) => c.id === replayVictimRef.current?.id)
          : undefined;
        const fx = victim?.x ?? SI.CANVAS_W / 2;
        const fy = victim?.y ?? SI.CANVAS_H / 2;
        ctx.save();
        ctx.translate(SI.CANVAS_W / 2, SI.CANVAS_H / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-fx, -fy);
        paintWorld(ctx, frame, variant, imgCacheRef.current, shieldsRef.current);
        ctx.restore();
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(0, 18, SI.CANVAS_W, 30);
        ctx.font = 'bold 18px system-ui, sans-serif';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('◀◀ INSTANT REPLAY', SI.CANVAS_W / 2, 33);
        ctx.restore();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- replay loop keyed on replayActive
  }, [replayActive]);

  // Champion fanfare when the finals dialog appears.
  const fanfaredRef = useRef(false);
  useEffect(() => {
    const isFinals = currentWinner?.isLastPlayer ?? false;
    if (isFinals && !isRacing && !fanfaredRef.current) {
      fanfaredRef.current = true;
      audio.playFanfare();
    }
    if (!currentWinner) fanfaredRef.current = false;
  }, [currentWinner, isRacing]);

  // Elimination flavor only — the last survivor wasn't blasted, so no detail.
  const details =
    currentWinner && !currentWinner.isLastPlayer
      ? variant === 'invaders'
        ? <>Blasted out of the sky!</>
        : <>Base overrun by the invaders!</>
      : undefined;

  return (
    <div className="space-game">
      <div className="space-canvas-host">
        <canvas ref={canvasRef} width={SI.CANVAS_W} height={SI.CANVAS_H} className="game-canvas" />
      </div>

      <WinnerDialog
        theme={theme}
        show={!!currentWinner && !isRacing}
        isFinals={currentWinner?.isLastPlayer ?? entries.length === 0}
        winner={{
          name: currentWinner?.name ?? '',
          imageDataUrl: currentWinner?.imageDataUrl,
          allImages: currentWinner?.allImages,
        }}
        headline={headline}
        finalsHeadline={finalsHeadline}
        nextLabel={nextLabel}
        detailsNode={details}
        onNext={onRaceComplete}
        onShowFinalStandings={() => onShowFinalStandings?.()}
        onReplayStart={() => setReplayActive(true)}
      />
    </div>
  );
}
