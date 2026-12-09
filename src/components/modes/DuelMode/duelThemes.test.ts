import { describe, expect, it } from 'vitest';
import { STAGE_IDS, type StageId } from './duelEngine';
import { validateSong } from '../../../utils/music';
import { GALAXY_SONGS, PENDING_SONGS, STAGE_SONGS, songFor } from './duelSongs';
import { DUEL_THEMES, DUEL_THEME_IDS } from './duelThemes';

describe('DUEL_THEMES registry', () => {
  it('covers every theme id with a matching entry', () => {
    expect(Object.keys(DUEL_THEMES).sort()).toEqual([...DUEL_THEME_IDS].sort());
    for (const id of DUEL_THEME_IDS) {
      expect(DUEL_THEMES[id].id).toBe(id);
      expect(DUEL_THEMES[id].label.length).toBeGreaterThan(0);
    }
  });

  it('every theme draws its stages from the real stage list', () => {
    const known = new Set<StageId>(STAGE_IDS);
    for (const id of DUEL_THEME_IDS) {
      const { stages } = DUEL_THEMES[id];
      expect(stages.length).toBeGreaterThan(0);
      for (const s of stages) expect(known.has(s), `${id}: unknown stage ${s}`).toBe(true);
      expect(new Set(stages).size, `${id}: duplicate stages`).toBe(stages.length);
    }
  });

  it('every theme supplies announcer, hit-word and dialog text', () => {
    for (const id of DUEL_THEME_IDS) {
      const t = DUEL_THEMES[id];
      for (const s of [t.announce.round, t.announce.fight, t.announce.ko]) {
        expect(s.length).toBeGreaterThan(0);
      }
      expect(t.hitWords.length).toBeGreaterThan(0);
      for (const s of [t.dialog.headline, t.dialog.finalsHeadline, t.dialog.nextLabel, t.dialog.byIcon]) {
        expect(s.length).toBeGreaterThan(0);
      }
    }
  });

  it('names a callout for both callout-carrying moves, for every character', () => {
    for (const id of DUEL_THEME_IDS) {
      const t = DUEL_THEMES[id];
      for (const c of t.roster) {
        for (const m of ['hadoken', 'shoryuken'] as const) {
          expect(t.moveCallout(m, c), `${id}/${c.id}/${m}`).toBeTruthy();
        }
      }
      // Basic attacks stay silent in every theme.
      expect(t.moveCallout('punch', t.roster[0])).toBeUndefined();
    }
  });

  it('cycles each stage bag through its own list without repeats', () => {
    for (const id of DUEL_THEME_IDS) {
      const t = DUEL_THEMES[id];
      const drawn = t.stages.map(() => t.drawStage());
      expect(new Set(drawn).size, `${id}: stage bag skipped stages`).toBe(t.stages.length);
    }
  });

  it('plays a valid 60–90 s song for every stage in every theme', () => {
    for (const id of DUEL_THEME_IDS) {
      for (const stage of DUEL_THEMES[id].stages) {
        const song = songFor(stage, id);
        if (PENDING_SONGS.has(song)) {
          // Only a one-bar legacy loop may be skipped; a full song never.
          expect(song.sections, `${id}/${stage}: a full song is marked pending`).toHaveLength(1);
          continue;
        }
        expect(validateSong(song), `${id}/${stage}`).toEqual([]);
      }
    }
  });

  it('gives the galaxy roster its own music on every one of its stages', () => {
    for (const stage of DUEL_THEMES.galaxy.stages) {
      const galaxy = GALAXY_SONGS[stage];
      expect(galaxy, `${stage}: no galaxy song`).toBeDefined();
      expect(galaxy, `${stage}: galaxy falls back to the street song`).not.toBe(STAGE_SONGS[stage]);
      expect(
        JSON.stringify(galaxy?.sections[0].lead),
        `${stage}: galaxy opens with the street lead`
      ).not.toBe(JSON.stringify(STAGE_SONGS[stage].sections[0].lead));
    }
  });

  it('keeps theme bags independent of each other', () => {
    // Drawing heavily from one theme must not disturb another's cycle.
    const galaxy = DUEL_THEMES.galaxy;
    for (let i = 0; i < 37; i++) DUEL_THEMES.street.drawCharacter();
    const seen = new Set(galaxy.roster.map(() => galaxy.drawCharacter().id));
    expect(seen.size).toBe(galaxy.roster.length);
  });
});
