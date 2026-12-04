/**
 * Winter-lodge sound for Icicle Drop, generated on the shared synth.
 * The mode's own sound/music toggles are enforced here; the app-wide mute
 * lives inside utils/synth.
 */
import { createBus, getAudioContext, noise, resumeAudio as resumeSharedAudio, tone } from '../../../utils/synth';
import { isGlobalMuted } from '../../../utils/globalAudioStore';

let muted = false;
let musicMuted = false;
let trackTimer: number | null = null;
/** Sounds scheduled for later; cancelled together when the mode unmounts. */
const pending = new Set<number>();

function later(fn: () => void, ms: number): void {
  const id = window.setTimeout(() => {
    pending.delete(id);
    fn();
  }, ms);
  pending.add(id);
}

/** Drop every sound still waiting to play. The mode calls this on unmount, with stopTrack. */
export function cancelPendingSounds(): void {
  pending.forEach((id) => window.clearTimeout(id));
  pending.clear();
}

export function resumeIcicleAudio(): void {
  resumeSharedAudio();
}

export function setIcicleMuted(m: boolean): void {
  muted = m;
}

export function setIcicleMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}

/** A countdown pip; the last one ("SUN'S OUT!") is a brighter, longer chime. */
export function playCountBeep(final: boolean): void {
  if (muted) return;
  if (final) {
    tone(1319, 0.5, 'sine', 0.09, 1320);
    tone(1976, 0.4, 'triangle', 0.04, 1978);
  } else {
    tone(880, 0.16, 'sine', 0.08, 878);
  }
}

/** One drop of meltwater: a short plink sliding up, its start pitch varied each time. */
export function playDrip(): void {
  if (muted) return;
  const start = 1400 * (1 + (Math.random() * 2 - 1) * 0.15);
  tone(start, 0.05, 'sine', 0.05, 2200);
}

/** The ice giving way: a bright snap of noise with a hard click in it. */
export function playCrack(): void {
  if (muted) return;
  noise(0.06, 0.18, 9000, 3000);
  tone(2600, 0.03, 'square', 0.05, 1400);
}

/** The groan of a cracked icicle settling; the mode plays it 120 ms after a crack. */
export function playCreak(): void {
  if (muted) return;
  tone(180, 0.35, 'sawtooth', 0.04, 120);
}

/** An icicle breaking up: three staggered high chimes over a bright burst. */
export function playShatter(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx || isGlobalMuted()) return;
  noise(0.22, 0.16, 10000, 2500);
  [2637, 3136, 3520].forEach((f, i) =>
    later(() => {
      if (!muted) tone(f, 0.18, 'triangle', 0.045, f * 0.97);
    }, i * 45)
  );
}

/** A load of snow landing: a dull low-passed whump with a falling sine under it. */
export function playThump(): void {
  if (muted) return;
  noise(0.25, 0.22, 900, 120);
  tone(90, 0.25, 'sine', 0.12, 50);
}

/** A soft music-box vamp with a sleigh-bell tick that loops under the melt. */
export function startTrack(): void {
  if (musicMuted || trackTimer !== null) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const bus = createBus(0.05);
  if (!bus) return;

  // C major, a lullaby arpeggio picked out high like a music box.
  const NOTES = [1047, 1319, 1568, 1319, 1175, 1397, 1760, 1397, 1047, 1319, 1568, 2093, 1760, 1568, 1319, 1175];
  let step = 0;
  const beat = () => {
    if (musicMuted || isGlobalMuted()) return;
    const f = NOTES[step % NOTES.length];
    tone(f, 0.5, 'sine', 0.035, f);
    tone(f * 2, 0.2, 'triangle', 0.008, f * 2);
    // Sleigh bells on the off-beats
    if (step % 2 === 1) noise(0.04, 0.03, 12000, 7000);
    if (step % 4 === 0) tone(step % 8 === 0 ? 262 : 196, 0.5, 'triangle', 0.04, step % 8 === 0 ? 262 : 196);
    step++;
  };
  beat();
  trackTimer = window.setInterval(beat, 280);
}

export function stopTrack(): void {
  if (trackTimer !== null) {
    window.clearInterval(trackTimer);
    trackTimer = null;
  }
}
