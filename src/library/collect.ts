/** Reading songs from Spotify. */
import { AppError } from '@/core/errors';
import type { Page, SpotifyClient } from '@/core/spotify';
import type { Track } from '@/types';

interface ApiImage {
  url: string;
  width: number | null;
}
interface ApiTrack {
  type?: string;
  id: string | null;
  uri: string;
  name: string;
  duration_ms: number;
  is_local?: boolean;
  explicit?: boolean;
  artists: { id: string | null; name: string }[];
  album?: { id: string | null; name: string; release_date?: string; images?: ApiImage[] };
}
interface ApiItem {
  added_at?: string | null;
  is_local?: boolean;
  item?: ApiTrack | null;
  track?: ApiTrack | null;
}
interface ApiPlaylist {
  id: string;
  name: string;
  owner?: { id: string; display_name?: string | null };
  images?: ApiImage[] | null;
  items?: { total: number };
  tracks?: { total: number };
}

export interface PlaylistInfo {
  id: string;
  name: string;
  owner: string;
  mine: boolean;
  total: number;
  img?: string;
}

export interface Collected {
  tracks: Track[];
  /** Podcasts, local files and songs Spotify no longer has. */
  skipped: number;
}

export type Progress = (done: number, total: number) => void;

const smallImage = (images: ApiImage[] | null | undefined) =>
  images?.length ? [...images].sort((a, b) => (a.width ?? 999) - (b.width ?? 999))[0]!.url : undefined;

export function toTrack(row: ApiItem): Track | null {
  const t = row.item ?? row.track;
  if (!t?.id || t.is_local || row.is_local || (t.type && t.type !== 'track')) return null;
  const year = Number(t.album?.release_date?.slice(0, 4));
  const img = smallImage(t.album?.images);
  return {
    id: t.id,
    uri: t.uri,
    name: t.name,
    artists: t.artists.filter((a) => a.name).map((a) => ({ id: a.id ?? '', name: a.name })),
    album: { id: t.album?.id ?? '', name: t.album?.name ?? '', ...(year > 1000 ? { year } : {}), ...(img ? { img } : {}) },
    ms: t.duration_ms,
    ...(row.added_at ? { added: row.added_at } : {}),
    ...(t.explicit ? { explicit: true as const } : {}),
  };
}

function gather(rows: ApiItem[]): Collected {
  const seen = new Set<string>();
  const tracks: Track[] = [];
  let skipped = 0;
  for (const row of rows) {
    const t = toTrack(row);
    if (!t) skipped++;
    else if (!seen.has(t.id)) {
      seen.add(t.id);
      tracks.push(t);
    }
  }
  return { tracks, skipped };
}

export async function likedSongs(api: SpotifyClient, onProgress?: Progress, signal?: AbortSignal): Promise<Collected> {
  return gather(await api.all<ApiItem>('/me/tracks', { limit: 50, ...(onProgress ? { onProgress } : {}), ...(signal ? { signal } : {}) }));
}

/** Songs liked after `since`, newest first, reading only as many pages as needed. */
export async function likedSince(api: SpotifyClient, since: string, known: string[], signal?: AbortSignal): Promise<Track[]> {
  const out: Track[] = [];
  const skip = new Set(known);
  for (let offset = 0; ; offset += 50) {
    const page = await api.call<Page<ApiItem>>('/me/tracks', { query: { limit: 50, offset }, ...(signal ? { signal } : {}) });
    for (const row of page.items) {
      if ((row.added_at ?? '') < since) return out;
      const t = toTrack(row);
      if (t && !skip.has(t.id)) out.push(t);
    }
    if (!page.next || !page.items.length) return out;
  }
}

const ITEM_FIELDS =
  'total,next,items(added_at,is_local,item(type,id,uri,name,duration_ms,is_local,artists(id,name),album(id,name,release_date,images(url,width))))';

export async function playlistSongs(api: SpotifyClient, id: string, onProgress?: Progress, signal?: AbortSignal): Promise<Collected> {
  return gather(
    await api.all<ApiItem>(`/playlists/${encodeURIComponent(id)}/items`, {
      limit: 100,
      query: { fields: ITEM_FIELDS },
      ...(onProgress ? { onProgress } : {}),
      ...(signal ? { signal } : {}),
    }),
  );
}

export async function myPlaylists(api: SpotifyClient, me: string): Promise<PlaylistInfo[]> {
  const rows = await api.all<ApiPlaylist | null>('/me/playlists', { limit: 50 });
  return rows.filter((p): p is ApiPlaylist => !!p).map((p) => toInfo(p, me));
}

export async function playlistInfo(api: SpotifyClient, id: string, me: string): Promise<PlaylistInfo> {
  try {
    return toInfo(await api.call<ApiPlaylist>(`/playlists/${encodeURIComponent(id)}`, { query: { fields: 'id,name,owner(id,display_name),images(url,width),items(total)' } }), me);
  } catch (e) {
    if (e instanceof AppError && e.code === 'NOT_FOUND')
      throw new AppError('NOT_FOUND', "Playlistr can't open that playlist. It may be private, or one Spotify made itself, which apps aren't allowed to read. Add its songs to a playlist of your own and sort that.");
    throw e;
  }
}

function toInfo(p: ApiPlaylist, me: string): PlaylistInfo {
  const img = smallImage(p.images);
  return {
    id: p.id,
    name: p.name || 'Untitled playlist',
    owner: p.owner?.display_name || p.owner?.id || '',
    mine: p.owner?.id === me,
    total: p.items?.total ?? p.tracks?.total ?? 0,
    ...(img ? { img } : {}),
  };
}

/** Accepts a share link, a spotify: address or a bare ID. */
export function parsePlaylistLink(text: string): string | null {
  const m = /(?:playlist[/:])([0-9A-Za-z]{22})/.exec(text.trim()) ?? /^([0-9A-Za-z]{22})$/.exec(text.trim());
  return m?.[1] ?? null;
}
