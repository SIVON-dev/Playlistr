/** Keeping finished playlists up to date: new songs go where the sort would have put them. */
import type { Atlas } from '@/atlas/atlas';
import type { SpotifyClient } from '@/core/spotify';
import { classify } from '@/engine/classify';
import { placeSong, type Song } from '@/engine/plan';
import { likedSince, playlistSongs } from '@/library/collect';
import type { SavedSetup, Track } from '@/types';
import { addOnTop, playlistIds, stillThere } from './create';

export interface NewSongs {
  setup: SavedSetup;
  /** Songs with a home, by playlist key. */
  placed: { key: string; name: string; emoji: string; songs: Song[]; unsure: string[] }[];
  /** Songs that fit none of the playlists. */
  homeless: Song[];
  /** Playlists that were deleted on Spotify. */
  gone: string[];
  newest: string;
  newestIds: string[];
}

export async function findNew(api: SpotifyClient, atlas: Atlas, setup: SavedSetup, signal?: AbortSignal): Promise<NewSongs> {
  const there = await stillThere(api, setup.playlists.map((p) => p.spotifyId), signal);
  const live = setup.playlists.filter((p) => there.has(p.spotifyId));
  const tracks = await freshTracks(api, setup, signal);
  const newest = tracks.reduce((m, t) => ((t.added ?? '') > m ? t.added! : m), setup.syncedTo);
  const newestIds = tracks.filter((t) => t.added === newest).map((t) => t.id);
  const placed = new Map<string, NewSongs['placed'][number]>();
  const homeless: Song[] = [];
  for (const s of classify(atlas, tracks)) {
    const to = placeSong(s, live, setup.artistRules);
    if (!to) {
      homeless.push(s);
      continue;
    }
    const p = live.find((x) => x.key === to.key)!;
    const row = placed.get(p.key) ?? placed.set(p.key, { key: p.key, name: p.name, emoji: p.emoji, songs: [], unsure: [] }).get(p.key)!;
    row.songs.push(s);
    if (!to.sure) row.unsure.push(s.track.id);
  }
  return {
    setup,
    placed: live.map((p) => placed.get(p.key)).filter((x): x is NewSongs['placed'][number] => !!x),
    homeless,
    gone: setup.playlists.filter((p) => !there.has(p.spotifyId)).map((p) => p.name),
    newest,
    newestIds: newest === setup.syncedTo ? [...new Set([...setup.syncedIds, ...newestIds])] : newestIds,
  };
}

async function freshTracks(api: SpotifyClient, setup: SavedSetup, signal?: AbortSignal): Promise<Track[]> {
  if (setup.source.kind === 'liked') return likedSince(api, setup.syncedTo, setup.syncedIds, signal);
  const known = new Set(setup.syncedIds);
  const { tracks } = await playlistSongs(api, setup.source.id!, undefined, signal);
  return tracks.filter((t) => (t.added ?? '') >= setup.syncedTo && !known.has(t.id));
}

/** Adds the placed songs to Spotify and returns the setup with its new starting point. */
export async function addNew(api: SpotifyClient, found: NewSongs, signal?: AbortSignal): Promise<{ setup: SavedSetup; added: number }> {
  let added = 0;
  const playlists = structuredClone(found.setup.playlists);
  for (const row of found.placed) {
    const target = playlists.find((p) => p.key === row.key)!;
    const have = await playlistIds(api, target.spotifyId, signal);
    const uris = row.songs.filter((s) => s.track.uri && !have.ids.has(s.track.id)).map((s) => s.track.uri!);
    // On top, because the newest likes come first everywhere else too.
    await addOnTop(api, target.spotifyId, uris, have.total, signal);
    added += uris.length;
    target.count = have.total + uris.length;
  }
  return {
    added,
    setup: { ...found.setup, playlists, syncedTo: found.newest, syncedIds: found.newestIds, lastRun: { at: Date.now(), added } },
  };
}
