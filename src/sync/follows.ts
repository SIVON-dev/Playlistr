/** The artists someone follows, for the clean-up screen. Unfollowing only: Playlistr never follows anyone for you. */
import type { SpotifyClient } from '@/core/spotify';

export interface Followed {
  id: string;
  name: string;
  img?: string;
}

interface CursorPage {
  artists: { items: { id: string; name: string; images?: { url: string; width: number | null }[] }[]; total: number; cursors?: { after?: string | null } | null };
}

export async function followedArtists(api: SpotifyClient, onProgress?: (done: number, total: number) => void, signal?: AbortSignal): Promise<Followed[]> {
  const out: Followed[] = [];
  let after: string | undefined;
  for (;;) {
    const page = await api.call<CursorPage>('/me/following', { query: { type: 'artist', limit: 50, after }, ...(signal ? { signal } : {}) });
    for (const a of page.artists.items) {
      const img = a.images?.length ? [...a.images].sort((x, y) => (x.width ?? 999) - (y.width ?? 999))[0]!.url : undefined;
      out.push({ id: a.id, name: a.name, ...(img ? { img } : {}) });
    }
    onProgress?.(out.length, page.artists.total);
    after = page.artists.cursors?.after ?? undefined;
    if (!after || !page.artists.items.length) return out;
  }
}

export async function unfollow(api: SpotifyClient, ids: string[], onDone: (ids: string[]) => void, signal?: AbortSignal): Promise<void> {
  for (let i = 0; i < ids.length; i += 40) {
    const part = ids.slice(i, i + 40);
    await api.call('/me/library', { method: 'DELETE', query: { uris: part.map((id) => `spotify:artist:${id}`).join(',') }, ...(signal ? { signal } : {}) });
    onDone(part);
  }
}
