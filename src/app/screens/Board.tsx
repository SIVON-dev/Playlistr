import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { bestSplits, splitOptions } from '@/engine/split';
import { nameKey } from '@/atlas/keys';
import type { Playlist } from '@/types';
import { create, looksRight, merge, move, newPlaylist, redo, removePlaylist, rename, resort, splitOff, startOver, undo } from '../actions';
import { count, Modal, SpotifyCredit } from '../parts/bits';
import { Shelf } from '../parts/Shelf';
import { dropOn, MoveTo, SongList } from '../parts/SongList';
import { set, useApp } from '../store';

export function Board() {
  const plan = useApp((s) => s.plan)!;
  const songs = useApp((s) => s.songs);
  const source = useApp((s) => s.source)!;
  const open = useApp((s) => s.open);
  const query = useApp((s) => s.query);
  const canUndo = useApp((s) => s.past.length > 0);
  const canRedo = useApp((s) => s.future.length > 0);
  const unsure = useMemo(() => new Set(plan.unsure), [plan.unsure]);
  const current = plan.playlists.find((p) => p.key === open);
  const leftOut = open === 'left-out' && plan.leftOut.length > 0;

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).matches?.('input:not([type=checkbox]),textarea');
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (e.key === 'Escape' && !document.querySelector('dialog[open]')) set({ selected: new Set(), ...(typing ? { query: '' } : {}) });
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);

  const found = useMemo(() => {
    const q = nameKey(query);
    if (!q) return null;
    const home = new Map<string, Playlist>();
    for (const p of plan.playlists) for (const id of p.songs) home.set(id, p);
    const ids = [...songs.values()].filter((s) => home.has(s.track.id) && (nameKey(s.track.name).includes(q) || s.track.artists.some((a) => nameKey(a.name).includes(q)))).map((s) => s.track.id);
    return { ids, home };
  }, [query, plan, songs]);

  return (
    <>
      <div class="intro">
        <h1>
          {count(songs.size - plan.leftOut.length, 'song')} in {count(plan.playlists.length, 'playlist')}
          <span class="from"> from {source.name}</span>
        </h1>
        <Stepper n={plan.playlists.length} />
        <div class="pair">
          <button type="button" class="btn" disabled={!canUndo} onClick={undo}>
            Undo
          </button>
          <button type="button" class="btn" disabled={!canRedo} onClick={redo}>
            Redo
          </button>
        </div>
        <button type="button" class="btn" onClick={() => set({ dialog: 'options' })}>
          Options
        </button>
      </div>

      <div class="stick">
        <Shelf playlists={plan.playlists} unsure={unsure} open={query ? '' : open} onOpen={(key) => set({ open: key, selected: new Set(), query: '' })} onDrop={dropOn} />
      </div>

      <Guesses n={plan.unsure.length} leftOut={plan.leftOut.length} open={open} />

      <section class="list" aria-label="Songs">
        {found ? (
          <>
            <div class="listhead">
              <h2>{count(found.ids.length, 'match', 'matches')}</h2>
              <Credit />
              <Search />
            </div>
            {found.ids.length ? <SongList ids={found.ids} playlists={plan.playlists} unsure={unsure} homeOf={found.home} /> : <p class="empty">No song or artist here is called “{query}”.</p>}
          </>
        ) : leftOut ? (
          <>
            <div class="listhead">
              <h2>Left out</h2>
              <span class="dim">{count(plan.leftOut.length, 'song')} that won't go in any playlist</span>
              <Credit />
              <Search />
            </div>
            <SongList ids={plan.leftOut} playlists={plan.playlists} unsure={unsure} leftOut />
          </>
        ) : current ? (
          <OnePlaylist key={current.key} playlist={current} all={plan.playlists} unsure={unsure} />
        ) : (
          <p class="empty">
            There are no playlists left.{' '}
            <button type="button" class="link" onClick={undo}>
              Undo the last change
            </button>
          </p>
        )}
      </section>
      <BottomBar />
    </>
  );
}

function Stepper({ n }: { n: number }) {
  const chosen = useApp((s) => s.count);
  return (
    <div class="stepper" role="group" aria-label="Number of playlists">
      <button type="button" aria-label="Fewer playlists" disabled={n <= 1} onClick={() => resort({ count: n - 1 })}>
        −
      </button>
      <span>{count(n, 'playlist')}</span>
      <button type="button" aria-label="More playlists" disabled={n >= 40} onClick={() => resort({ count: n + 1 })}>
        +
      </button>
      {chosen !== null && (
        <button type="button" class="auto" onClick={() => resort({ count: null })}>
          Automatic
        </button>
      )}
    </div>
  );
}

function Guesses({ n, leftOut, open }: { n: number; leftOut: number; open: string }) {
  return (
    <div class="guesses">
      {n > 0 ? (
        <>
          <p>
            <strong>{n === 1 ? '1 song sticks out.' : `${n.toLocaleString()} songs stick out.`}</strong> Playlistr guessed where {n === 1 ? 'it goes' : 'these go'}.
          </p>
          <button type="button" class="btn strong" onClick={() => set({ stage: 'check', selected: new Set() })}>
            Check {n === 1 ? 'it' : 'them'}
          </button>
        </>
      ) : (
        <p class="dim">Nothing sticks out: every song is where it belongs, or where you put it.</p>
      )}
      {leftOut > 0 && (
        <button type="button" class="btn right" aria-pressed={open === 'left-out'} onClick={() => set({ open: 'left-out', query: '', selected: new Set() })}>
          Left out: {leftOut}
        </button>
      )}
    </div>
  );
}

/** Credits Spotify right above the songs. Songs from a file didn't come from there. */
function Credit() {
  const fromSpotify = useApp((s) => s.source?.kind !== 'file');
  return fromSpotify ? <SpotifyCredit text="Songs from Spotify" /> : null;
}

function Search() {
  const query = useApp((s) => s.query);
  return (
    <label class="search">
      <span class="sr">Find a song or artist</span>
      <input type="search" placeholder="Find a song or artist" value={query} onInput={(e) => set({ query: e.currentTarget.value, selected: new Set() })} />
    </label>
  );
}

function OnePlaylist({ playlist: p, all, unsure }: { playlist: Playlist; all: Playlist[]; unsure: Set<string> }) {
  const songs = useApp((s) => s.songs);
  const credit = useApp((s) => s.source?.kind !== 'file');
  const [more, setMore] = useState(false);
  const list = useMemo(() => p.songs.map((id) => songs.get(id)!), [p.songs, songs]);
  const groups = useMemo(() => splitOptions(list, p), [list, p.name, p.rules]);
  const best = bestSplits(groups);
  const total = groups.reduce((n, g) => n + g.options.length, 0);
  // Guesses first: they are what someone opens a playlist to look for.
  const ids = useMemo(() => [...p.songs.filter((id) => unsure.has(id)), ...p.songs.filter((id) => !unsure.has(id))], [p.songs, unsure]);
  return (
    <>
      <div class="listhead">
        <Name playlist={p} />
        <span class="dim">{count(p.songs.length, 'song')}</span>
        {all.length > 1 && (
          <select
            class="btn small"
            aria-label={`Merge ${p.name} into another playlist`}
            value=""
            onChange={(e) => {
              const into = e.currentTarget.value;
              e.currentTarget.value = '';
              if (into) merge(p.key, into);
            }}
          >
            <option value="">Merge into</option>
            {all.filter((x) => x.key !== p.key).map((x) => (
              <option key={x.key} value={x.key}>
                {x.name}
              </option>
            ))}
          </select>
        )}
        <button type="button" class="btn small" onClick={() => removePlaylist(p.key)}>
          Remove
        </button>
        <Search />
      </div>
      {(best.length > 0 || credit) && (
        <div class="splits">
          {best.length > 0 && <span class="dim">Split off</span>}
          {best.map((o) => (
            <button type="button" class="chip" key={o.label} onClick={() => splitOff(o)}>
              {o.label} <span class="n">{o.ids.length}</span>
            </button>
          ))}
          {total > best.length && (
            <button type="button" class="chip quiet" onClick={() => setMore(true)}>
              {total - best.length} more
            </button>
          )}
          <Credit />
        </div>
      )}
      {ids.length ? <SongList ids={ids} playlists={all} unsure={unsure} /> : <p class="empty">Drag songs onto this playlist's tab, or use Move to on any song.</p>}
      {more && (
        <Modal title={`Split ${p.name}`} onClose={() => setMore(false)}>
          {groups.map((g) => (
            <div key={g.kind} class="splitgroup">
              <h3>{{ style: 'By sub-genre', language: 'By language', decade: 'By decade' }[g.kind]}</h3>
              <div class="splits">
                {g.options.map((o) => (
                  <button
                    type="button"
                    class="chip"
                    key={o.label}
                    onClick={() => {
                      setMore(false);
                      splitOff(o);
                    }}
                  >
                    {o.label} <span class="n">{o.ids.length}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </Modal>
      )}
    </>
  );
}

/** The playlist's name, typed over in place. */
function Name({ playlist: p }: { playlist: Playlist }) {
  const ref = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(p.name);
  useEffect(() => setText(p.name), [p.name]);
  useEffect(() => {
    if (p.name.startsWith('New playlist') && !p.named) ref.current?.select();
  }, []);
  const done = () => (text.trim() ? rename(p.key, text) : setText(p.name));
  return (
    <h2 class="name">
      <input
        ref={ref}
        aria-label="Playlist name"
        value={text}
        maxLength={100}
        size={Math.max(4, Math.min(34, text.length + 1))}
        onInput={(e) => setText(e.currentTarget.value)}
        onBlur={() => text !== p.name && done()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') {
            setText(p.name);
            requestAnimationFrame(() => ref.current?.blur());
          }
        }}
      />
    </h2>
  );
}

function BottomBar() {
  const plan = useApp((s) => s.plan)!;
  const selected = useApp((s) => s.selected);
  const user = useApp((s) => s.user);
  const source = useApp((s) => s.source)!;
  const partly = useApp((s) => !!s.created && Object.keys(s.created).length > 0);
  const songs = useApp((s) => s.songs);
  const n = plan.playlists.filter((p) => p.songs.length).length;
  const linked = useMemo(() => [...songs.values()].some((s) => s.track.uri), [songs]);
  if (selected.size) {
    const ids = [...selected];
    return (
      <div class="bar" role="region" aria-label="Selected songs">
        <p>
          <strong>{count(ids.length, 'song')} selected</strong>
        </p>
        <button type="button" class="btn" onClick={() => looksRight(ids)}>
          Fine where {ids.length === 1 ? 'it is' : 'they are'}
        </button>
        <button type="button" class="btn" onClick={() => newPlaylist(ids)}>
          New playlist
        </button>
        <MoveTo label="Move the selected songs" playlists={plan.playlists} onMove={(key) => move(ids, key)} />
        <button type="button" class="btn" onClick={() => set({ selected: new Set() })}>
          Clear
        </button>
      </div>
    );
  }
  const offline = source.kind === 'file' && !user;
  return (
    <div class="bar">
      <p class="dim">{partly ? 'Some of these playlists are already on Spotify. Creating carries on where it stopped.' : 'Nothing has been added to Spotify yet.'}</p>
      <button type="button" class="btn" onClick={startOver}>
        Start over
      </button>
      {(offline || !linked) && (
        <button type="button" class="btn main" disabled={!n} onClick={() => set({ stage: 'done' })}>
          Get {count(n, 'playlist')}
        </button>
      )}
      {!offline && linked && (
        <button type="button" class="btn main" disabled={!n} onClick={() => void create()}>
          {partly ? 'Finish creating' : `Create ${count(n, 'playlist')}`}
        </button>
      )}
    </div>
  );
}
