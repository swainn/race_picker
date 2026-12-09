/**
 * The old 16-step Kung Fu loops, kept until every stage has a full song.
 * `legacyLoopSong` wraps one as a one-section Song that sounds as it did
 * (it is not a valid 60 s song, which is why duelSongs.ts lists every song
 * that still uses it in PENDING_SONGS). Batch 20c deletes this file.
 */
import type { PercHit, Song } from '../../../../utils/music';
import type { StageId } from '../duelEngine';

export interface Track {
  bpm: number;
  lead: number[]; // MIDI notes, 0 = rest
  bass: number[];
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  hats: boolean;
  leadGain: number;
}

export const TRACKS: Record<StageId, Track> = {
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
export const GALAXY_TRACKS: Partial<Record<StageId, Track>> = {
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

/** Every song `legacyLoopSong` has made; duelSongs.ts's PENDING_SONGS. */
export const LEGACY_SONGS = new Set<Song>();

/** One old 16-step track as a one-section song, sounding as the old scheduler did. */
export function legacyLoopSong(track: Track): Song {
  const perc: PercHit[] = track.lead.map((_, i) => (track.hats && i % 2 === 0 ? 1 : 0));
  const song: Song = {
    name: 'legacy loop',
    bpm: track.bpm,
    stepsPerBeat: 4,
    voices: {
      lead: { wave: track.leadWave, gain: track.leadGain, length: 0.9, attack: 0.01 },
      bass: { wave: track.bassWave, gain: 0.1, length: 1.9, attack: 0.01 },
    },
    percGain: 0.05,
    sections: [{ name: 'Loop', lead: track.lead, bass: track.bass, perc }],
  };
  LEGACY_SONGS.add(song);
  return song;
}
