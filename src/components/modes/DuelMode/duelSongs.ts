/**
 * Kung Fu's music: one 60–90 s song per stage, and one per stage of the
 * galaxy roster. Stages that have no full song yet play their old one-bar
 * loop through `legacyLoopSong`; PENDING_SONGS lists those so the validity
 * test can skip them. Each batch of songs shrinks the set; the last deletes
 * it and the legacy helper.
 */
import type { Song } from '../../../utils/music';
import type { StageId } from './duelEngine';
import type { DuelThemeId } from './duelThemes';
import { ALLEY_SONG } from './songs/alley';
import { ARENA_SONG } from './songs/arena';
import { BEACH_SONG } from './songs/beach';
import { CASINO_SONG } from './songs/casino';
import { CITY_SONG } from './songs/city';
import { DESERT_SONG } from './songs/desert';
import { DOJO_SONG } from './songs/dojo';
import { FROZEN_SONG } from './songs/frozen';
import { GALAXY_CITY_SONG } from './songs/galaxy/city';
import { GALAXY_DESERT_SONG } from './songs/galaxy/desert';
import { GALAXY_FROZEN_SONG } from './songs/galaxy/frozen';
import { GALAXY_JUNGLE_SONG } from './songs/galaxy/jungle';
import { GALAXY_SPACE_SONG } from './songs/galaxy/space';
import { GALAXY_VOLCANO_SONG } from './songs/galaxy/volcano';
import { GRAVEYARD_SONG } from './songs/graveyard';
import { HARBOR_SONG } from './songs/harbor';
import { JUNGLE_SONG } from './songs/jungle';
import { GALAXY_TRACKS, LEGACY_SONGS, legacyLoopSong } from './songs/legacyTracks';
import { MARKET_SONG } from './songs/market';
import { SPACE_SONG } from './songs/space';
import { TRAIN_SONG } from './songs/train';
import { VOLCANO_SONG } from './songs/volcano';
import { WATERFALL_SONG } from './songs/waterfall';

export const STAGE_SONGS: Record<StageId, Song> = {
  city: CITY_SONG,
  jungle: JUNGLE_SONG,
  space: SPACE_SONG,
  desert: DESERT_SONG,
  dojo: DOJO_SONG,
  harbor: HARBOR_SONG,
  market: MARKET_SONG,
  casino: CASINO_SONG,
  arena: ARENA_SONG,
  volcano: VOLCANO_SONG,
  frozen: FROZEN_SONG,
  beach: BEACH_SONG,
  waterfall: WATERFALL_SONG,
  train: TRAIN_SONG,
  alley: ALLEY_SONG,
  graveyard: GRAVEYARD_SONG,
};

export const GALAXY_SONGS: Partial<Record<StageId, Song>> = {
  ...Object.fromEntries(
    Object.entries(GALAXY_TRACKS).map(([stage, track]) => [stage, legacyLoopSong(track)])
  ),
  space: GALAXY_SPACE_SONG,
  desert: GALAXY_DESERT_SONG,
  frozen: GALAXY_FROZEN_SONG,
  volcano: GALAXY_VOLCANO_SONG,
  jungle: GALAXY_JUNGLE_SONG,
  city: GALAXY_CITY_SONG,
};

/** Songs still on the old one-bar loop (identity, whichever map holds them); the validity test skips them. */
export const PENDING_SONGS: ReadonlySet<Song> = LEGACY_SONGS;

/** The song a stage plays under a given roster theme: the galaxy one if it has one. */
export function songFor(stage: StageId, theme: DuelThemeId): Song {
  return (theme === 'galaxy' ? GALAXY_SONGS[stage] : undefined) ?? STAGE_SONGS[stage];
}
