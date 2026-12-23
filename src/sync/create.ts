/** Writing playlists to Spotify. Progress is saved after every step, so an interrupted run carries on where it stopped. */
import { AppError } from '@/core/errors';
import type { Page, SpotifyClient } from '@/core/spotify';
import type { Playlist, Track } from '@/types';

export type Created = Record<string, { id: string; added: number }>;

export interface CreateJob {
  playlists: Playlist[];
  tracks: Map<string, Track>;
  public: boolean;
  emoji: boolean;
  description: string;
  /** From an earlier, interrupted run. */
  created: Created;
  onStep: (created: Created, songsDone: number, songsTotal: number, name: string) => void | Promise<void>;
  signal?: AbortSignal;
}

const CHUNK = 100;

export const spotifyName = (p: { name: string; emoji: string }, emoji: boolean) => (emoji && p.emoji ? `${p.emoji} ${p.name}` : p.name).slice(0, 100);

export const urisOf = (ids: string[], tracks: Map<string, Track>) => ids.map((id) => tracks.get(id)?.uri).filter((u): u is string => !!u);

/** The answer never arrived, so nobody knows whether Spotify did it. */
const isLost = (e: unknown) => e instanceof AppError && (e.code === 'OFFLINE' || e.code === 'SPOTIFY_DOWN');

export async function createPlaylists(api: SpotifyClient, job: CreateJob): Promise<Created> {
  const created: Created = structuredClone(job.created);
  const lists = job.playlists.map((p) => ({ p, uris: urisOf(p.songs, job.tracks) })).filter((x) => x.uris.length);
  const total = lists.reduce((n, x) => n + x.uris.length, 0);
  const resuming = Object.keys(job.created).length > 0;
  let before = 0;
  for (const { p, uris } of lists) {
    const name = spotifyName(p, job.emoji);
    let at = created[p.key];
    let from = 0;
    if (at) {
      // Carry on only where Spotify's count agrees with ours. Otherwise this playlist is filled again from the start.
      const there = await playlistTotal(api, at.id, job.signal);
      from = there === at.added ? there : 0;
    } else {
      const id = (resuming ? await findEmpty(api, name, job) : null) ?? (await create(api, name, job));
      at = created[p.key] = { id, added: 0 };
    }
    const mine = at;
    await job.onStep(created, before + from, total, p.name);
    await fill(api, mine.id, uris, from, job.signal, async (added) => {
      mine.added = added;
      await job.onStep(created, before + added, total, p.name);
    });
    before += uris.length;
  }
  await dropEmptyTwins(api, job, created);
  return created;
}

/**
 * Fills a playlist with exactly these songs. A write whose answer gets lost may still have happened, and browsers even
 * send such a write again by themselves, so Spotify's own count has the last word. If it is off, the playlist is filled
 * again from the start: the first write replaces whatever is there, so repeating it does no harm.
 */
async function fill(api: SpotifyClient, id: string, uris: string[], from: number, signal: AbortSignal | undefined, onAdded: (n: number) => Promise<void>): Promise<void> {
  const s = signal ? { signal } : {};
  for (let round = 0; round < 3; round++) {
    let at = round ? 0 : from;
    let retries = 0;
    while (at < uris.length) {
      const chunk = uris.slice(at, at + CHUNK);
      try {
        await api.call(`/playlists/${id}/items`, { method: at ? 'POST' : 'PUT', body: { uris: chunk }, once: at > 0, ...s });
      } catch (e) {
        if (!isLost(e) || retries++ >= 3) throw e;
        const there = await playlistTotal(api, id, signal);
        if (there === at) continue;
        if (there !== at + chunk.length) break;
      }
      at += chunk.length;
      await onAdded(at);
    }
    if (at >= uris.length && (await playlistTotal(api, id, signal)) === uris.length) return;
  }
  throw new AppError('SPOTIFY_DOWN', 'Spotify keeps losing part of what Playlistr sends. Wait a minute, then finish creating.');
}

interface Listed {
  id: string;
  name: string;
  description?: string;
  items?: { total: number };
}

async function create(api: SpotifyClient, name: string, job: CreateJob): Promise<string> {
  const made = await api.call<{ id: string }>('/me/playlists', { method: 'POST', body: { name, public: job.public, description: job.description }, once: true, ...(job.signal ? { signal: job.signal } : {}) });
  return made.id;
}

/** After an interruption only: an empty playlist of this name is the one whose confirmation got lost. */
async function findEmpty(api: SpotifyClient, name: string, job: CreateJob): Promise<string | null> {
  const page = await api.call<Page<Listed>>('/me/playlists', { query: { limit: 20 }, ...(job.signal ? { signal: job.signal } : {}) });
  return page.items.find((x) => x.name === name && x.description === job.description && x.items?.total === 0)?.id ?? null;
}

/** A "create" the browser sent twice leaves an empty copy right next to the real playlist. Take it out again. */
async function dropEmptyTwins(api: SpotifyClient, job: CreateJob, created: Created): Promise<void> {
  const { items } = await api.call<Page<Listed>>('/me/playlists', { query: { limit: 50 }, ...(job.signal ? { signal: job.signal } : {}) });
  const ours = new Set(Object.values(created).map((c) => c.id));
  const twins = items.filter((x, i) => !ours.has(x.id) && x.items?.total === 0 && x.description === job.description && [items[i - 1], items[i + 1]].some((y) => y && ours.has(y.id) && y.name === x.name));
  if (twins.length) await removePlaylists(api, twins.map((x) => x.id));
}

export async function playlistTotal(api: SpotifyClient, id: string, signal?: AbortSignal): Promise<number> {
  return (await api.call<{ total: number }>(`/playlists/${id}/items`, { query: { limit: 1, fields: 'total' }, ...(signal ? { signal } : {}) })).total;
}

/** Puts new songs at the top of a playlist of `had` songs, once each, even when an answer gets lost on the way. */
export async function addOnTop(api: SpotifyClient, id: string, uris: string[], had: number, signal?: AbortSignal): Promise<void> {
  const s = signal ? { signal } : {};
  const path = `/playlists/${id}/items`;
  for (let i = 0; i < uris.length; i += CHUNK) {
    const chunk = uris.slice(i, i + CHUNK);
    for (let attempt = 0; ; attempt++) {
      try {
        await api.call(path, { method: 'POST', body: { uris: chunk, position: i }, once: true, ...s });
      } catch (e) {
        if (!isLost(e)) throw e;
      }
      const there = await playlistTotal(api, id, signal);
      if (there === had + i + chunk.length) break;
      if (attempt >= 2) throw new AppError('SPOTIFY_DOWN', 'Spotify is not answering right now. Try again in a minute.');
      // In there twice: take out these songs, which weren't there before, and add them once more.
      if (there > had + i) await api.call(path, { method: 'DELETE', body: { items: chunk.map((uri) => ({ uri })) }, ...s });
    }
  }
}

/** What a playlist holds, so nothing is added a second time. */
export async function playlistIds(api: SpotifyClient, id: string, signal?: AbortSignal): Promise<{ ids: Set<string>; total: number }> {
  const rows = await api.all<{ item?: { id?: string | null } | null }>(`/playlists/${id}/items`, { limit: 100, query: { fields: 'total,items(item(id))' }, ...(signal ? { signal } : {}) });
  return { ids: new Set(rows.map((r) => r.item?.id).filter((x): x is string => !!x)), total: rows.length };
}

/** Which of these playlists are still in the person's library. Deleting one on Spotify takes it out. */
export async function stillThere(api: SpotifyClient, ids: string[], signal?: AbortSignal): Promise<Set<string>> {
  const out = new Set<string>();
  for (let i = 0; i < ids.length; i += 40) {
    const part = ids.slice(i, i + 40);
    const has = await api.call<boolean[]>('/me/library/contains', { query: { uris: part.map((x) => `spotify:playlist:${x}`).join(',') }, ...(signal ? { signal } : {}) });
    part.forEach((id2, k) => has[k] && out.add(id2));
  }
  return out;
}

export async function removePlaylists(api: SpotifyClient, ids: string[]): Promise<void> {
  for (let i = 0; i < ids.length; i += 40)
    await api.call('/me/library', { method: 'DELETE', query: { uris: ids.slice(i, i + 40).map((x) => `spotify:playlist:${x}`).join(',') } });
}
