import { useMemo, useRef } from 'preact/hooks';
import { STYLES } from '@/engine/kin';
import { languageName } from '@/engine/language';
import type { Song } from '@/engine/plan';
import type { Playlist } from '@/types';
import { move } from '../actions';
import { get, set, useApp } from '../store';
import { useRows } from './bits';

const ROW = 56;

export function MoveTo({ label, playlists, current, onMove, leaveOut = true }: { label: string; playlists: Playlist[]; current?: string; onMove: (key: string) => void; leaveOut?: boolean }) {
  return (
    <select
      class="btn small move"
      aria-label={label}
      value=""
      onChange={(e) => {
        const key = e.currentTarget.value;
        e.currentTarget.value = '';
        if (key) onMove(key);
      }}
    >
      <option value="">Move to</option>
      {playlists.filter((p) => p.key !== current).map((p) => (
        <option key={p.key} value={p.key}>
          {p.name}
        </option>
      ))}
      <option value="new">New playlist</option>
      {leaveOut && <option value="left-out">Leave out</option>}
    </select>
  );
}

interface Props {
  ids: string[];
  playlists: Playlist[];
  unsure: Set<string>;
  /** Shown instead of the album when songs from several playlists are listed together. */
  homeOf?: Map<string, Playlist>;
  leftOut?: boolean;
}

export function SongList({ ids, playlists, unsure, homeOf, leftOut }: Props) {
  const songs = useApp((s) => s.songs);
  const selected = useApp((s) => s.selected);
  const open = useApp((s) => s.open);
  const { ref, from, to } = useRows(ids.length, ROW);
  const last = useRef<number | null>(null);
  const shown = useMemo(() => ids.slice(from, to), [ids, from, to]);

  const toggle = (index: number, range: boolean) => {
    const next = new Set(get().selected);
    const id = ids[index]!;
    if (range && last.current !== null) {
      const [a, b] = [Math.min(last.current, index), Math.max(last.current, index)];
      for (const x of ids.slice(a, b + 1)) next.add(x);
    } else if (next.has(id)) next.delete(id);
    else next.add(id);
    last.current = index;
    set({ selected: next });
  };

  return (
    <div class="rows" ref={ref} style={{ height: `${ids.length * ROW}px` }} role="list">
      {shown.map((id, i) => (
        <Row
          key={id}
          song={songs.get(id)!}
          index={from + i}
          selected={selected.has(id)}
          unsure={unsure.has(id)}
          home={homeOf?.get(id)}
          playlists={playlists}
          current={homeOf ? homeOf.get(id)?.key : open}
          leftOut={leftOut}
          onToggle={toggle}
        />
      ))}
    </div>
  );
}

interface RowProps {
  song: Song;
  index: number;
  selected: boolean;
  unsure: boolean;
  home?: Playlist | undefined;
  playlists: Playlist[];
  current?: string | undefined;
  leftOut?: boolean | undefined;
  onToggle: (index: number, range: boolean) => void;
}

function Row({ song, index, selected, unsure, home, playlists, current, leftOut, onToggle }: RowProps) {
  const t = song.track;
  const artists = t.artists.map((a) => a.name).join(', ');
  const style = song.genre.style >= 0 ? STYLES[song.genre.style]! : '';
  const lang = song.genre.lang && song.genre.lang !== 'en' ? languageName(song.genre.lang) : '';
  return (
    <div
      class={`row${selected ? ' sel' : ''}`}
      role="listitem"
      style={{ transform: `translateY(${index * ROW}px)` }}
      draggable
      onDragStart={(e) => {
        const ids = get().selected.has(t.id) ? [...get().selected] : [t.id];
        e.dataTransfer!.setData('text/playlistr', ids.join(','));
        e.dataTransfer!.effectAllowed = 'move';
        const ghost = document.getElementById('ghost')!;
        ghost.textContent = ids.length === 1 ? t.name : `${ids.length} songs`;
        e.dataTransfer!.setDragImage(ghost, 14, 14);
        dragged = ids;
      }}
      onClick={(e) => {
        // Anywhere on the row that isn't a control picks the song.
        if (!(e.target as HTMLElement).closest('a,select,input,label')) onToggle(index, e.shiftKey);
      }}
    >
      <label class="pick">
        <input type="checkbox" checked={selected} aria-label={`Select ${t.name} by ${artists}`} onClick={(e) => { e.preventDefault(); onToggle(index, e.shiftKey); }} />
      </label>
      {t.album.img ? <img class="cover" src={t.album.img} alt="" width="40" height="40" loading="lazy" draggable={false} /> : <span class="cover" />}
      <div class="who">
        <span class="titleline">
          <span class="title">
            {t.uri ? (
              <a href={`https://open.spotify.com/track/${t.id}`} target="_blank" rel="noreferrer" title="Open in Spotify" draggable={false}>
                {t.name}
              </a>
            ) : (
              t.name
            )}
          </span>
          {unsure && <span class="guess">guess</span>}
        </span>
        <span class="artist">{artists}</span>
      </div>
      <span class="album">{home ? home.name : t.album.name}</span>
      <span class="style">{[lang, style].filter(Boolean).join(' ')}</span>
      <MoveTo label={`Move ${t.name}`} playlists={playlists} current={leftOut ? undefined : current} leaveOut={!leftOut} onMove={(key) => move([t.id], key)} />
    </div>
  );
}

/** Song ids being dragged. The drop event can't read custom data in every browser, so it's kept here too. */
export let dragged: string[] = [];
export const dropOn = (key: string) => {
  if (dragged.length) move(dragged, key);
  dragged = [];
};
