import { describe, expect, it } from 'vitest';
import { AppError } from '@/core/errors';
import type { Call, SpotifyClient } from '@/core/spotify';
import { parsePlaylistLink, toTrack } from '@/library/collect';
import { addOnTop, createPlaylists, type Created } from '@/sync/create';
import type { Playlist, Track } from '@/types';
import { track } from './helpers';

type Fault = 'lost' | 'lost but done' | 'done twice';

/** A tiny Spotify that can lose answers the way a bad connection does. */
class Fake {
  lists: { id: string; name: string; description: string; items: string[] }[] = [];
  faults: (Fault | null)[] = [];
  writes = 0;

  private write(what: () => void): void {
    this.writes++;
    const f = this.faults.shift();
    if (f === 'lost') throw new AppError('OFFLINE', 'lost');
    what();
    if (f === 'done twice') what();
    if (f === 'lost but done') throw new AppError('OFFLINE', 'lost');
  }

  async call(path: string, o: Call = {}): Promise<unknown> {
    const body = o.body as { uris?: string[]; name?: string; description?: string; position?: number; items?: { uri: string }[] };
    const m = o.method ?? 'GET';
    if (path === '/me/playlists' && m === 'POST') {
      this.write(() => this.lists.unshift({ id: `L${this.lists.length + 1}`, name: body.name!, description: body.description!, items: [] }));
      return { id: this.lists[0]!.id };
    }
    if (path === '/me/playlists') return { items: this.lists.map((l) => ({ ...l, items: { total: l.items.length } })) };
    if (path === '/me/library') {
      const gone = String(o.query!['uris']).split(',').map((u) => u.split(':')[2]);
      this.lists = this.lists.filter((l) => !gone.includes(l.id));
      return undefined;
    }
    const list = this.lists.find((l) => l.id === path.split('/')[2])!;
    if (m === 'GET') return { total: list.items.length };
    this.write(() => {
      if (m === 'DELETE') list.items = list.items.filter((u) => !body.items!.some((x) => x.uri === u));
      else if (m === 'PUT') list.items = [...body.uris!];
      else list.items.splice(body.position ?? list.items.length, 0, ...body.uris!);
    });
    return undefined;
  }
}

const tracks = new Map<string, Track>(Array.from({ length: 450 }, (_, i) => [`s${i}`, track({ id: `s${i}` })]));
const ids = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => `s${from + i}`);
const lists: Playlist[] = [
  { key: 'p1', name: 'Rock', emoji: '🎸', rules: [], songs: ids(0, 330) },
  { key: 'p2', name: 'Pop', emoji: '✨', rules: [], songs: ids(330, 450) },
];
const run = (fake: Fake, created: Created = {}, onStep: (c: Created) => void = () => {}) =>
  createPlaylists(fake as unknown as SpotifyClient, { playlists: lists, tracks, public: false, emoji: true, description: 'Sorted', created, onStep });
const uris = (a: string[]) => a.map((x) => `spotify:track:${x}`);
const exact = (fake: Fake) => {
  expect(fake.lists.map((l) => l.name)).toEqual(['✨ Pop', '🎸 Rock']);
  expect(fake.lists[1]!.items).toEqual(uris(lists[0]!.songs));
  expect(fake.lists[0]!.items).toEqual(uris(lists[1]!.songs));
};

describe('creating playlists', () => {
  it('writes every song once, in order', async () => {
    const fake = new Fake();
    await run(fake);
    exact(fake);
    expect(fake.writes).toBe(8);
  });

  const kinds: Fault[] = ['lost', 'lost but done', 'done twice'];
  for (const kind of kinds)
    for (let at = 0; at < 8; at++) {
      if (at === 0 || at === 5) continue; // creating the playlist itself, below
      it(`survives write ${at + 1} being ${kind}`, async () => {
        const fake = new Fake();
        fake.faults = [...Array<null>(at).fill(null), kind];
        // The first write of a playlist replaces its contents, and the client repeats those by itself.
        const call = fake.call.bind(fake);
        fake.call = async (path, o) => {
          try {
            return await call(path, o);
          } catch (e) {
            if (o?.method === 'PUT') return call(path, o);
            throw e;
          }
        };
        await run(fake);
        exact(fake);
      });
    }

  it('takes out the empty copy when a playlist was created twice', async () => {
    const fake = new Fake();
    fake.faults = ['done twice'];
    await run(fake);
    exact(fake);
  });

  it('carries on after an interruption without repeating anything', async () => {
    const fake = new Fake();
    let saved: Created = {};
    let steps = 0;
    await expect(
      run(fake, {}, (c) => {
        saved = structuredClone(c);
        if (++steps === 3) throw new AppError('CANCELLED', 'Stopped.');
      }),
    ).rejects.toThrow('Stopped.');
    expect(fake.lists[0]!.items).toHaveLength(200);
    await run(fake, saved);
    exact(fake);
  });

  it('starts a playlist over when its count and ours disagree', async () => {
    const fake = new Fake();
    fake.lists = [{ id: 'L1', name: '🎸 Rock', description: 'Sorted', items: uris([...ids(0, 100), ...ids(0, 100)]) }];
    await run(fake, { p1: { id: 'L1', added: 100 } });
    exact(fake);
  });
});

describe('adding new songs on top', () => {
  it.each([[null], ['lost'], ['lost but done'], ['done twice']] as (Fault | null)[][])('once each when a write is %s', async (fault) => {
    const fake = new Fake();
    fake.lists = [{ id: 'L1', name: 'x', description: '', items: ['old'] }];
    fake.faults = [fault!];
    await addOnTop(fake as unknown as SpotifyClient, 'L1', uris(['n1', 'n2']), 1);
    expect(fake.lists[0]!.items).toEqual([...uris(['n1', 'n2']), 'old']);
  });
});

describe('reading what Spotify sends', () => {
  const t = { type: 'track', id: 'x', uri: 'spotify:track:x', name: 'Song', duration_ms: 1, artists: [{ id: 'a', name: 'A' }, { id: null, name: '' }], album: { id: 'b', name: 'B', release_date: '1999-04', images: [{ url: 'big', width: 640 }, { url: 'small', width: 64 }] } };

  it('keeps songs and skips podcasts, local files and gaps', () => {
    expect(toTrack({ added_at: '2026-01-01T00:00:00Z', item: t })).toMatchObject({ id: 'x', artists: [{ id: 'a', name: 'A' }], album: { year: 1999, img: 'small' }, added: '2026-01-01T00:00:00Z' });
    expect(toTrack({ track: t })?.id).toBe('x');
    for (const bad of [{ item: null }, { item: { ...t, type: 'episode' } }, { item: { ...t, is_local: true } }, { item: { ...t, id: null } }]) expect(toTrack(bad)).toBeNull();
  });

  it('understands every way to point at a playlist', () => {
    const id = '37i9dQZF1DXcBWIGoYBM5M';
    for (const s of [`https://open.spotify.com/playlist/${id}?si=1`, `https://open.spotify.com/intl-de/playlist/${id}`, `spotify:playlist:${id}`, id, `  ${id} `]) expect(parsePlaylistLink(s)).toBe(id);
    for (const s of ['hello', 'https://open.spotify.com/album/37i9dQZF1DXcBWIGoYBM5M', '']) expect(parsePlaylistLink(s)).toBeNull();
  });
});

describe('toTrack', () => {
  const item = { id: 'a', uri: 'spotify:track:a', name: 'One', duration_ms: 1, artists: [{ id: 'x', name: 'X' }], album: { id: 'b', name: 'B', release_date: '1988-09-07' } };

  it("keeps Spotify's explicit mark, and only then", () => {
    expect(toTrack({ item: { ...item, explicit: true } })?.explicit).toBe(true);
    expect(toTrack({ item: { ...item, explicit: false } })).not.toHaveProperty('explicit');
  });

  it('skips what is not a song on Spotify', () => {
    expect(toTrack({ item: null })).toBeNull();
    expect(toTrack({ item: { ...item, type: 'episode' } })).toBeNull();
    expect(toTrack({ item: { ...item, is_local: true } })).toBeNull();
  });
});
