import { FAM } from '@/engine/kin';
import type { Song } from '@/engine/plan';
import type { Genre, Track } from '@/types';

let n = 0;
export function track(over: Partial<Track> = {}): Track {
  const id = over.id ?? `t${++n}`;
  return { id, uri: `spotify:track:${id}`, name: `Song ${id}`, artists: [{ id: `a${id}`, name: `Artist ${id}` }], album: { id: `al${id}`, name: `Album ${id}` }, ms: 200_000, ...over };
}

export function song(fam: string | null, over: Partial<Genre> = {}, t: Partial<Track> = {}): Song {
  return {
    track: track(t),
    genre: { fam: fam ? FAM[fam]! : -1, fam2: -1, share: 1, style: -1, lang: 'en', sure: 3, why: 'artist', ...over },
  };
}

export const songs = (count: number, fam: string | null, over: Partial<Genre> = {}, t: Partial<Track> = {}) =>
  Array.from({ length: count }, () => song(fam, over, t));
