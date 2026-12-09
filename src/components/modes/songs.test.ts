/**
 * Every mode's song, checked against the music rules. Picks up any `Song`
 * exported from a `<Mode>/<mode>Song.ts` file, so a new song is covered as
 * soon as its file exists.
 */
import { expect, it } from 'vitest';
import { validateSong, type Song } from '../../utils/music';

function isSong(v: unknown): v is Song {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as Partial<Song>;
  return Array.isArray(s.sections) && typeof s.voices === 'object' && s.voices !== null && 'lead' in s.voices;
}

const modules = import.meta.glob('./*/*Song.ts', { eager: true }) as Record<string, Record<string, unknown>>;
const songs = Object.entries(modules).flatMap(([file, m]) =>
  Object.entries(m)
    .filter(([, v]) => isSong(v))
    .map(([name, s]) => [`${file}:${name}`, s as Song] as const)
);

it('finds at least one song', () => expect(songs.length).toBeGreaterThan(0));

it.each(songs)('%s is a valid 60–90 s song', (_, s) => expect(validateSong(s)).toEqual([]));
