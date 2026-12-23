import { useEffect, useMemo, useState } from 'preact/hooks';
import { nameKey } from '@/atlas/keys';
import { toAppError } from '@/core/errors';
import { FAMILIES } from '@/engine/kin';
import { likedSongs } from '@/library/collect';
import { followedArtists, unfollow, type Followed } from '@/sync/follows';
import { allowCleanUp, api, atlas, canCleanUp, connect, toast } from '../actions';
import { Agreement, count, Modal, useRows } from '../parts/bits';
import { useApp } from '../store';

const ROW = 56;

interface Artist extends Followed {
  liked: number;
  genre: string;
}

export function CleanUp() {
  const user = useApp((s) => s.user);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => void canCleanUp().then(setAllowed), [user]);
  if (!user)
    return (
      <Intro>
        <button type="button" class="btn main" onClick={() => void connect()}>
          Connect Spotify
        </button>
        <Agreement />
      </Intro>
    );
  if (allowed === null) return null;
  if (!allowed)
    return (
      <Intro>
        <p class="lead">Spotify will ask you to let Playlistr see and unfollow the artists you follow. It never follows anyone for you.</p>
        <button type="button" class="btn main" onClick={() => void allowCleanUp().then((ok) => ok && setAllowed(true))}>
          Allow it on Spotify
        </button>
      </Intro>
    );
  return <Artists />;
}

function Intro({ children }: { children: preact.ComponentChildren }) {
  return (
    <div class="narrow">
      <h1>Clean up who you follow</h1>
      <p class="lead">See every artist you follow next to how many of their songs you've liked, and unfollow the ones you've moved on from.</p>
      {children}
    </div>
  );
}

function Artists() {
  const [list, setList] = useState<Artist[] | null>(null);
  const [status, setStatus] = useState('Loading the artists you follow');
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [genre, setGenre] = useState('');
  const [unliked, setUnliked] = useState(false);
  const [picked, setPicked] = useState(new Set<string>());
  const [asking, setAsking] = useState(false);
  const [working, setWorking] = useState(false);

  const read = async (signal: AbortSignal) => {
    setError('');
    setList(null);
    try {
      const artists = await followedArtists(api, (d, t) => setStatus(`Loading the artists you follow: ${d} of ${t}`), signal);
      const { tracks } = await likedSongs(api, (d, t) => setStatus(`Counting your liked songs: ${d.toLocaleString()} of ${t.toLocaleString()}`), signal);
      const likes = new Map<string, number>();
      for (const t of tracks) for (const a of t.artists) likes.set(a.id, (likes.get(a.id) ?? 0) + 1);
      const book = await atlas();
      setList(
        artists
          .map((a) => ({ ...a, liked: likes.get(a.id) ?? 0, genre: FAMILIES[(book.artist(a.id) ?? book.name(nameKey(a.name)))?.fam ?? -1]?.name ?? '' }))
          .sort((a, b) => a.liked - b.liked || a.name.localeCompare(b.name)),
      );
    } catch (e) {
      const err = toAppError(e);
      if (err.code !== 'CANCELLED') setError(err.message);
    }
  };
  useEffect(() => {
    const c = new AbortController();
    void read(c.signal);
    return () => c.abort();
  }, []);

  const genres = useMemo(() => [...new Set((list ?? []).map((a) => a.genre).filter(Boolean))].sort(), [list]);
  const shown = useMemo(() => (list ?? []).filter((a) => (!q || nameKey(a.name).includes(nameKey(q))) && (!genre || a.genre === genre) && (!unliked || a.liked === 0)), [list, q, genre, unliked]);
  const { ref, from, to } = useRows(shown.length, ROW);

  if (error)
    return (
      <div class="narrow">
        <h1>Clean up who you follow</h1>
        <p class="error" role="alert">
          {error}
        </p>
        <button type="button" class="btn" onClick={() => void read(new AbortController().signal)}>
          Try again
        </button>
      </div>
    );
  if (!list)
    return (
      <div class="narrow">
        <h1>Clean up who you follow</h1>
        <p class="lead" role="status">
          {status}
        </p>
      </div>
    );
  if (!list.length)
    return (
      <div class="narrow">
        <h1>You don't follow any artists</h1>
        <p class="lead">There's nothing to clean up.</p>
      </div>
    );

  const none = list.filter((a) => !a.liked).length;
  const toggle = (id: string) => {
    const next = new Set(picked);
    if (!next.delete(id)) next.add(id);
    setPicked(next);
  };
  const allPicked = shown.length > 0 && shown.every((a) => picked.has(a.id));
  const go = async () => {
    setWorking(true);
    const gone = new Set<string>();
    try {
      await unfollow(api, [...picked], (ids) => ids.forEach((id) => gone.add(id)));
      toast(`Unfollowed ${count(gone.size, 'artist')}.`);
    } catch (e) {
      setError(toAppError(e).message);
    }
    setList((l) => (l ?? []).filter((a) => !gone.has(a.id)));
    setPicked(new Set([...picked].filter((id) => !gone.has(id))));
    setWorking(false);
    setAsking(false);
  };

  return (
    <>
      <div class="intro">
        <h1>
          You follow {count(list.length, 'artist')}
          <span class="from">{none ? ` and have no liked songs from ${none.toLocaleString()} of them` : ''}</span>
        </h1>
      </div>
      <div class="filters">
        <label class="search">
          <span class="sr">Find an artist</span>
          <input type="search" placeholder="Find an artist" value={q} onInput={(e) => setQ(e.currentTarget.value)} />
        </label>
        <select class="btn" aria-label="Genre" value={genre} onChange={(e) => setGenre(e.currentTarget.value)}>
          <option value="">All genres</option>
          {genres.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <button type="button" class="btn" aria-pressed={unliked} onClick={() => setUnliked(!unliked)}>
          No liked songs
        </button>
        <button
          type="button"
          class="btn"
          disabled={!shown.length}
          onClick={() => setPicked((p) => (allPicked ? new Set([...p].filter((id) => !shown.some((a) => a.id === id))) : new Set([...p, ...shown.map((a) => a.id)])))}
        >
          {allPicked ? 'Unselect' : 'Select'} {count(shown.length, 'artist')}
        </button>
      </div>
      <section class="list" aria-label="Artists you follow">
        {shown.length ? (
          <div class="rows" ref={ref} style={{ height: `${shown.length * ROW}px` }} role="list">
            {shown.slice(from, to).map((a, i) => (
              <div
                key={a.id}
                class={`row artistrow${picked.has(a.id) ? ' sel' : ''}`}
                role="listitem"
                style={{ transform: `translateY(${(from + i) * ROW}px)` }}
                onClick={(e) => !(e.target as HTMLElement).closest('a,input,label') && toggle(a.id)}
              >
                <label class="pick">
                  <input type="checkbox" checked={picked.has(a.id)} aria-label={`Select ${a.name}`} onChange={() => toggle(a.id)} />
                </label>
                {a.img ? <img class="cover round" src={a.img} alt="" width="40" height="40" loading="lazy" /> : <span class="cover round" />}
                <span class="title">
                  <a href={`https://open.spotify.com/artist/${a.id}`} target="_blank" rel="noreferrer" title="Open in Spotify">
                    {a.name}
                  </a>
                </span>
                <span class="style">{a.genre}</span>
                <span class="album">{a.liked ? count(a.liked, 'liked song') : 'No liked songs'}</span>
              </div>
            ))}
          </div>
        ) : (
          <p class="empty">No artist matches those filters.</p>
        )}
      </section>
      <div class="bar">
        <p class={picked.size ? '' : 'dim'}>{picked.size ? <strong>{count(picked.size, 'artist')} selected</strong> : 'Pick the artists you no longer want to follow.'}</p>
        {picked.size > 0 && (
          <button type="button" class="btn" onClick={() => setPicked(new Set())}>
            Clear
          </button>
        )}
        <button type="button" class="btn main" disabled={!picked.size} onClick={() => setAsking(true)}>
          Unfollow {picked.size ? count(picked.size, 'artist') : ''}
        </button>
      </div>
      {asking && (
        <Modal title={`Unfollow ${count(picked.size, 'artist')}?`} onClose={() => setAsking(false)}>
          <p>They leave your library on Spotify. Your liked songs and playlists stay as they are. To follow someone again, open their page on Spotify.</p>
          <div class="ways">
            <button type="button" class="btn danger" disabled={working} onClick={() => void go()}>
              {working ? 'Unfollowing' : `Unfollow ${count(picked.size, 'artist')}`}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
