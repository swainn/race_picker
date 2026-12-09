/** Synth SFX + an 8-bit chiptune soundtrack for Street Duel — no asset files,
 *  built on the shared synth foundation (`utils/synth`). The mode's own
 *  sound/music settings are enforced here; the app-wide mute is enforced
 *  inside the synth (and checked directly for the music scheduler). */
import type { StageId } from './duelEngine';
import type { SuperKind, WeaponKind } from './duelCharacters';
import type { DuelThemeId } from './duelThemes';
import { isGlobalMuted } from '../../../utils/globalAudioStore';
import {
  createMusicBus,
  getAudioContext,
  getNoiseBuffer,
  resumeAudio,
  tone as synthTone,
  noise as synthNoise,
} from '../../../utils/synth';

let muted = false;

export function resumeDuelAudio(): void {
  resumeAudio();
}

export function setDuelMuted(m: boolean): void {
  muted = m;
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, slideTo?: number): void {
  if (muted) return;
  synthTone(freq, dur, type, gain, slideTo);
}

function noise(dur: number, gain: number, lowFrom: number, lowTo: number): void {
  if (muted) return;
  synthNoise(dur, gain, lowFrom, lowTo);
}

export function playHit(): void {
  noise(0.12, 0.35, 2600, 500);
  tone(160, 0.12, 'square', 0.09, 90);
}
export function playPunch(): void {
  tone(320, 0.07, 'triangle', 0.06, 160);
}
export function playBlock(): void {
  tone(500, 0.1, 'square', 0.07, 900);
  noise(0.08, 0.15, 3000, 800);
}
export function playFireball(): void {
  tone(760, 0.22, 'sawtooth', 0.07, 300);
}
export function playKo(): void {
  noise(0.5, 0.5, 1600, 100);
  tone(120, 0.45, 'sawtooth', 0.13, 40);
}
export function playBell(): void {
  tone(880, 0.4, 'sine', 0.12);
  tone(1320, 0.4, 'sine', 0.08);
}
// ---- Themed weapon SFX (galaxy roster) ----------------------------------

/** Blaster bolt: the classic fast descending zap. */
export function playBlaster(): void {
  tone(1650, 0.11, 'square', 0.1, 260);
  noise(0.06, 0.1, 4000, 900);
}

/** Bowcaster: heavier, lower blaster thump. */
export function playBowcaster(): void {
  tone(900, 0.16, 'sawtooth', 0.1, 150);
  noise(0.1, 0.16, 2200, 500);
}

/** Energy blade swing/clash: airy sweep over a low detuned hum. */
export function playSaberClash(): void {
  noise(0.14, 0.2, 5200, 700);
  tone(150, 0.16, 'sawtooth', 0.06, 110);
  tone(157, 0.16, 'sawtooth', 0.05, 104); // slight detune = the hum beat
}

/** Telekinetic shove — a filtered whoosh with no tonal center. */
export function playForceWhoosh(): void {
  noise(0.36, 0.26, 900, 180);
  tone(90, 0.3, 'sine', 0.05, 40);
}

/** Crackling energy discharge. */
export function playLightning(): void {
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      noise(0.06, 0.22, 6000 - i * 500, 1200);
      tone(1800 + Math.random() * 900, 0.05, 'square', 0.05, 600);
    }, i * 55);
  }
}

/** Melee swing, themed by what the fighter is holding. */
export function playSwing(weapon?: WeaponKind): void {
  if (weapon === 'saber' || weapon === 'saberDouble') playSaberClash();
  else if (weapon === 'prod') playLightning();
  else playPunch();
}

/** Ranged normal attack (hadoken slot), themed by weapon. */
export function playRangedShot(weapon?: WeaponKind): void {
  if (weapon === 'blaster') playBlaster();
  else if (weapon === 'bowcaster') playBowcaster();
  else if (weapon === 'saber' || weapon === 'saberDouble') playForceWhoosh();
  else playFireball();
}

/** Super activation cue, chosen by the super's mechanic and weapon. */
export function playSuperCue(kind: SuperKind, weapon?: WeaponKind): void {
  if (kind === 'electric') playLightning();
  else if (kind === 'grab' && !weapon) playForceWhoosh();
  else if (kind === 'volley' || kind === 'projectile') playRangedShot(weapon);
  else if (weapon === 'saber' || weapon === 'saberDouble') playSaberClash();
  else playFireball();
}

export function playFanfare(): void {
  if (muted) return;
  const notes = [523, 659, 784, 1047];
  notes.forEach((fq, i) => setTimeout(() => tone(fq, 0.22, 'square', 0.12), i * 130));
}

// ---- 8-bit chiptune soundtrack (a track per stage, per roster theme) ----
export interface Track {
  bpm: number;
  lead: number[]; // MIDI notes, 0 = rest
  bass: number[];
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  hats: boolean;
  leadGain: number;
}

const TRACKS: Record<StageId, Track> = {
  city: {
    bpm: 140, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.06,
    lead: [72, 0, 76, 79, 84, 0, 79, 76, 74, 0, 77, 81, 79, 76, 72, 0],
    bass: [48, 0, 55, 0, 48, 0, 55, 0, 41, 0, 48, 0, 43, 0, 50, 0],
  },
  jungle: {
    bpm: 126, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.06,
    lead: [69, 0, 72, 0, 76, 74, 72, 0, 69, 0, 67, 69, 72, 0, 69, 0],
    bass: [45, 45, 0, 45, 45, 0, 45, 0, 41, 41, 0, 41, 43, 0, 43, 0],
  },
  space: {
    bpm: 138, leadWave: 'triangle', bassWave: 'sine', hats: false, leadGain: 0.055,
    lead: [69, 72, 76, 81, 76, 81, 84, 88, 68, 71, 75, 80, 75, 80, 83, 87],
    bass: [45, 0, 0, 0, 45, 0, 0, 0, 40, 0, 0, 0, 43, 0, 0, 0],
  },
  desert: {
    bpm: 116, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.06,
    lead: [69, 0, 70, 73, 74, 0, 73, 70, 69, 0, 77, 76, 74, 73, 70, 69],
    bass: [45, 0, 45, 0, 41, 0, 41, 0, 40, 0, 40, 0, 41, 0, 41, 0],
  },
  dojo: {
    bpm: 96, leadWave: 'triangle', bassWave: 'sine', hats: false, leadGain: 0.06,
    lead: [74, 0, 76, 0, 81, 0, 79, 76, 74, 0, 71, 0, 69, 0, 71, 0],
    bass: [50, 0, 0, 0, 45, 0, 0, 0, 43, 0, 0, 0, 45, 0, 0, 0],
  },
  harbor: {
    bpm: 128, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.055,
    lead: [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 77, 81, 0, 77, 74, 0],
    bass: [48, 0, 52, 0, 55, 0, 52, 0, 50, 0, 53, 0, 55, 0, 53, 0],
  },
  market: {
    bpm: 148, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.06,
    lead: [81, 79, 81, 84, 81, 79, 76, 79, 81, 79, 81, 84, 86, 84, 81, 79],
    bass: [45, 45, 0, 45, 0, 45, 45, 0, 41, 41, 0, 41, 43, 43, 0, 43],
  },
  casino: {
    bpm: 132, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.055,
    lead: [72, 0, 75, 76, 79, 0, 76, 72, 70, 0, 73, 74, 77, 0, 74, 70],
    bass: [48, 0, 55, 0, 46, 0, 53, 0, 44, 0, 51, 0, 43, 0, 50, 0],
  },
  arena: {
    bpm: 138, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.065,
    lead: [76, 0, 0, 76, 79, 0, 76, 0, 74, 0, 0, 74, 76, 0, 74, 0],
    bass: [40, 40, 0, 40, 40, 40, 0, 40, 38, 38, 0, 38, 43, 43, 0, 43],
  },
  volcano: {
    bpm: 120, leadWave: 'square', bassWave: 'sine', hats: true, leadGain: 0.055,
    lead: [64, 0, 65, 64, 0, 62, 64, 0, 64, 0, 65, 67, 65, 64, 62, 0],
    bass: [40, 0, 0, 40, 39, 0, 0, 39, 38, 0, 0, 38, 39, 0, 0, 39],
  },
  frozen: {
    bpm: 130, leadWave: 'triangle', bassWave: 'sine', hats: false, leadGain: 0.055,
    lead: [81, 84, 88, 93, 88, 84, 81, 84, 79, 83, 86, 91, 86, 83, 79, 83],
    bass: [45, 0, 0, 0, 52, 0, 0, 0, 43, 0, 0, 0, 50, 0, 0, 0],
  },
  beach: {
    bpm: 104, leadWave: 'triangle', bassWave: 'triangle', hats: true, leadGain: 0.06,
    lead: [77, 0, 81, 0, 84, 81, 0, 77, 0, 79, 0, 82, 0, 79, 77, 0],
    bass: [41, 0, 48, 0, 46, 0, 48, 0, 39, 0, 46, 0, 41, 0, 48, 0],
  },
  waterfall: {
    bpm: 112, leadWave: 'triangle', bassWave: 'sine', hats: false, leadGain: 0.055,
    lead: [79, 81, 84, 81, 86, 84, 81, 79, 76, 79, 81, 79, 74, 76, 79, 0],
    bass: [43, 0, 0, 50, 0, 0, 43, 0, 41, 0, 0, 48, 0, 0, 41, 0],
  },
  train: {
    bpm: 150, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.055,
    lead: [74, 74, 77, 74, 79, 74, 77, 74, 74, 74, 77, 74, 81, 79, 77, 74],
    bass: [38, 50, 38, 50, 38, 50, 38, 50, 36, 48, 36, 48, 38, 50, 38, 50],
  },
  alley: {
    bpm: 110, leadWave: 'sawtooth', bassWave: 'triangle', hats: true, leadGain: 0.045,
    lead: [69, 0, 0, 72, 0, 71, 0, 69, 0, 0, 67, 0, 69, 0, 71, 72],
    bass: [33, 0, 45, 0, 33, 0, 45, 0, 31, 0, 43, 0, 32, 0, 44, 0],
  },
  graveyard: {
    bpm: 90, leadWave: 'triangle', bassWave: 'sine', hats: false, leadGain: 0.055,
    lead: [74, 0, 77, 0, 74, 0, 73, 0, 74, 0, 70, 0, 69, 0, 0, 0],
    bass: [38, 0, 0, 45, 0, 0, 38, 0, 0, 43, 0, 0, 37, 0, 0, 0],
  },
};

/**
 * Space-opera cues for the galaxy roster — one per stage in that theme's
 * rotation. These are original loops written with the genre's stock devices
 * (brass-style fanfares on rising fourths, chromatically sinking villain
 * marches, bluesy alien-bar swing), not transcriptions of any film score.
 * Stages without an entry fall back to their default track.
 */
const GALAXY_TRACKS: Partial<Record<StageId, Track>> = {
  // Heroic fanfare: the rising-fourth brass leap that says "adventure".
  space: {
    bpm: 152, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.062,
    lead: [79, 0, 84, 0, 83, 81, 79, 0, 76, 0, 79, 0, 81, 79, 76, 0],
    bass: [48, 55, 48, 55, 41, 48, 41, 48, 43, 50, 43, 50, 48, 55, 48, 55],
  },
  // Twin suns: sparse, wistful, a lonely upward leap that sighs back down.
  desert: {
    bpm: 84, leadWave: 'triangle', bassWave: 'sine', hats: false, leadGain: 0.058,
    lead: [64, 0, 0, 69, 0, 0, 72, 0, 71, 0, 69, 0, 67, 0, 0, 0],
    bass: [40, 0, 0, 0, 45, 0, 0, 0, 36, 0, 0, 0, 43, 0, 0, 0],
  },
  // Ice assault: tense, clipped, driving minor.
  frozen: {
    bpm: 138, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.055,
    lead: [74, 0, 74, 77, 0, 74, 0, 72, 74, 0, 77, 0, 79, 77, 74, 0],
    bass: [38, 38, 0, 38, 45, 0, 38, 0, 36, 36, 0, 36, 43, 0, 36, 0],
  },
  // Dark lord: a pedal tone sinking chromatically — pure menace.
  volcano: {
    bpm: 104, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.058,
    lead: [67, 0, 70, 0, 67, 0, 0, 0, 66, 0, 68, 0, 66, 0, 0, 0],
    bass: [43, 0, 43, 43, 0, 43, 0, 0, 42, 0, 42, 42, 0, 42, 0, 0],
  },
  // Forest moon: light, bouncy, pentatonic and percussive.
  jungle: {
    bpm: 132, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.058,
    lead: [72, 74, 76, 0, 79, 0, 76, 74, 72, 0, 69, 0, 72, 74, 72, 0],
    bass: [48, 0, 48, 0, 43, 0, 43, 0, 41, 0, 41, 0, 43, 0, 43, 0],
  },
  // Capital world: broad, stately, noble.
  city: {
    bpm: 96, leadWave: 'triangle', bassWave: 'sine', hats: false, leadGain: 0.06,
    lead: [72, 0, 0, 76, 0, 0, 79, 0, 81, 0, 79, 0, 76, 0, 72, 0],
    bass: [48, 0, 0, 0, 53, 0, 0, 0, 55, 0, 0, 0, 48, 0, 0, 0],
  },
  // Alien cantina: honking blues-scale swing.
  alley: {
    bpm: 158, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.05,
    lead: [69, 69, 72, 74, 75, 0, 74, 72, 69, 0, 69, 72, 76, 75, 74, 72],
    bass: [45, 0, 52, 0, 45, 0, 52, 0, 40, 0, 47, 0, 43, 0, 50, 0],
  },
  // Imperial parade: stern minor march, i–VI–V in the bass.
  arena: {
    bpm: 112, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.062,
    lead: [72, 0, 72, 0, 75, 0, 74, 0, 72, 0, 68, 0, 67, 0, 0, 0],
    bass: [36, 36, 0, 36, 36, 36, 0, 36, 32, 32, 0, 32, 31, 31, 0, 31],
  },
  // Chase: relentless octave-pumping ostinato.
  train: {
    bpm: 158, leadWave: 'square', bassWave: 'triangle', hats: true, leadGain: 0.055,
    lead: [76, 0, 76, 79, 76, 0, 81, 79, 76, 0, 76, 79, 83, 81, 79, 76],
    bass: [40, 52, 40, 52, 40, 52, 40, 52, 38, 50, 38, 50, 43, 55, 43, 55],
  },
};

/** The track a stage plays under a given roster theme. */
export function trackFor(stage: StageId, theme: DuelThemeId): Track {
  return (theme === 'galaxy' ? GALAXY_TRACKS[stage] : undefined) ?? TRACKS[stage];
}

let musicMaster: GainNode | null = null;
let musicMuted = false;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let musicStep = 0;
let nextNoteTime = 0;
let currentTrack: Track | null = null;

function mtof(m: number): number {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function musicBus(): GainNode | null {
  if (!musicMaster) musicMaster = createMusicBus(0.42);
  return musicMaster;
}

function playNoteAt(midi: number, wave: OscillatorType, time: number, dur: number, gain: number): void {
  if (isGlobalMuted()) return; // scheduler keeps running; music resumes on unmute
  const c = getAudioContext();
  const bus = musicBus();
  if (!c || !bus) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(mtof(midi), time);
  g.gain.setValueAtTime(0.0001, time);
  g.gain.exponentialRampToValueAtTime(gain, time + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  osc.connect(g);
  g.connect(bus);
  osc.start(time);
  osc.stop(time + dur + 0.02);
}

function playHatAt(time: number): void {
  if (isGlobalMuted()) return;
  const c = getAudioContext();
  const bus = musicBus();
  const buf = getNoiseBuffer();
  if (!c || !bus || !buf) return;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filt = c.createBiquadFilter();
  filt.type = 'highpass';
  filt.frequency.value = 6500;
  const g = c.createGain();
  g.gain.setValueAtTime(0.05, time);
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
  src.connect(filt);
  filt.connect(g);
  g.connect(bus);
  src.start(time);
  src.stop(time + 0.06);
}

function scheduler(): void {
  const c = getAudioContext();
  const t = currentTrack;
  if (!c || !t) return;
  const stepDur = 60 / t.bpm / 4; // sixteenth note
  while (nextNoteTime < c.currentTime + 0.12) {
    const lead = t.lead[musicStep % t.lead.length];
    if (lead) playNoteAt(lead, t.leadWave, nextNoteTime, stepDur * 0.9, t.leadGain);
    const bass = t.bass[musicStep % t.bass.length];
    if (bass) playNoteAt(bass, t.bassWave, nextNoteTime, stepDur * 1.9, 0.1);
    if (t.hats && musicStep % 2 === 0) playHatAt(nextNoteTime);
    nextNoteTime += stepDur;
    musicStep++;
  }
}

export function startTrack(stage: StageId, theme: DuelThemeId = 'street'): void {
  if (musicMuted) return;
  const c = getAudioContext();
  if (!c) return;
  stopTrack();
  currentTrack = trackFor(stage, theme);
  musicStep = 0;
  nextNoteTime = c.currentTime + 0.06;
  musicTimer = setInterval(scheduler, 25);
}

export function stopTrack(): void {
  if (musicTimer !== null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  currentTrack = null;
}

export function setMusicMuted(m: boolean): void {
  musicMuted = m;
  if (m) stopTrack();
}
