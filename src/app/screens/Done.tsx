import { useState } from 'preact/hooks';
import { deleteSetup, go, setAuto, startOver, stop, toast } from '../actions';
import { count, Switch } from '../parts/bits';
import { LooseShelf } from '../parts/Shelf';
import { get, set, useApp } from '../store';

export function Creating() {
  const p = useApp((s) => s.progress);
  return (
    <div class="reading">
      <h1>Creating your playlists</h1>
      <p class="lead" role="status">
        {p ? `${p.label}: ${p.done.toLocaleString()} of ${count(p.total, 'song')} added` : 'Starting'}
      </p>
      <LooseShelf filled={p?.total ? p.done / p.total : 0} />
      <button type="button" class="btn" onClick={stop}>
        Stop
      </button>
    </div>
  );
}

export function Done() {
  const created = useApp((s) => s.created);
  return created && Object.keys(created).length ? <OnSpotify /> : <TakeAway />;
}

function OnSpotify() {
  const setup = useApp((s) => s.setups[0]);
  const [sure, setSure] = useState(false);
  if (!setup) return null;
  const songs = setup.playlists.reduce((n, p) => n + p.count, 0);
  return (
    <div class="narrow">
      <h1>{count(setup.playlists.length, 'new playlist')} on Spotify</h1>
      <p class="lead">{count(songs, 'song')} filed. They're in Your Library now.</p>
      <ul class="made">
        {setup.playlists.map((p) => (
          <li key={p.key}>
            <a href={`https://open.spotify.com/playlist/${p.spotifyId}`} target="_blank" rel="noreferrer">
              {p.name}
            </a>
            <span class="dim">{count(p.count, 'song')}</span>
          </li>
        ))}
      </ul>
      {setup.source.kind !== 'file' && (
        <div class="panel">
          <Switch
            label="Keep these up to date"
            hint={`When you add songs to ${setup.source.kind === 'liked' ? 'your Liked Songs' : setup.source.name}, Playlistr files them into these playlists a few times a day while your browser is open.`}
            on={setup.auto}
            onChange={(on) => void setAuto(setup.id, on)}
          />
        </div>
      )}
      <div class="ways">
        <button type="button" class="btn main" onClick={startOver}>
          Sort something else
        </button>
        {setup.source.kind !== 'file' && (
          <button type="button" class="btn" onClick={() => go('updates')}>
            See all my sorts
          </button>
        )}
        {sure ? (
          <button type="button" class="btn danger" onClick={() => void deleteSetup(setup.id, true)}>
            Yes, remove {count(setup.playlists.length, 'playlist')} from Spotify
          </button>
        ) : (
          <button type="button" class="btn quiet" onClick={() => setSure(true)}>
            Undo: remove them from Spotify
          </button>
        )}
      </div>
    </div>
  );
}

const csvCell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

export function download(name: string, text: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

/** The whole plan as one CSV in the layout playlist-transfer apps read. */
export function planCsv(): string {
  const { plan, songs } = get();
  const rows = [['Track name', 'Artist name', 'Album', 'Playlist name', 'Type', 'ISRC', 'Spotify - id']];
  for (const p of plan!.playlists)
    for (const id of p.songs) {
      const t = songs.get(id)!.track;
      rows.push([t.name, t.artists.map((a) => a.name).join(', '), t.album.name, p.name, 'Playlist', '', t.uri ? t.id : '']);
    }
  return rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}

/** For songs from a file: no connection needed, the person carries the playlists over by copy and paste. */
function TakeAway() {
  const plan = useApp((s) => s.plan)!;
  const songs = useApp((s) => s.songs);
  const [copied, setCopied] = useState<string[]>([]);
  const lists = plan.playlists.filter((p) => p.songs.length);
  const linked = lists.some((p) => p.songs.some((id) => songs.get(id)!.track.uri));
  const copy = async (key: string) => {
    const p = lists.find((x) => x.key === key)!;
    const links = p.songs.map((id) => songs.get(id)!.track).filter((t) => t.uri).map((t) => `https://open.spotify.com/track/${t.id}`);
    await navigator.clipboard.writeText(links.join('\n'));
    setCopied((c) => [...c, key]);
    toast(`Copied ${count(links.length, 'song')} from ${p.name}.`);
  };
  return (
    <div class="narrow">
      <h1>Take {count(lists.length, 'playlist')} with you</h1>
      {linked ? (
        <>
          <p class="lead">
            In the Spotify desktop app, make an empty playlist and click inside it. Copy a list here, then press Ctrl+V there (Cmd+V on a Mac). All its songs go in at once.
          </p>
          <ul class="made">
            {lists.map((p) => (
              <li key={p.key}>
                <span>{p.name}</span>
                <span class="dim">{count(p.songs.length, 'song')}</span>
                <button type="button" class="btn small" onClick={() => void copy(p.key)}>
                  {copied.includes(p.key) ? 'Copy again' : 'Copy songs'}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p class="lead">Your file had no Spotify links, so these playlists travel as a CSV. TuneMyMusic and Soundiiz can turn it into playlists on Spotify, Apple Music, YouTube Music and others.</p>
      )}
      <div class="ways">
        <button type="button" class={linked ? 'btn' : 'btn main'} onClick={() => download('Playlistr playlists.csv', planCsv())}>
          Download all as CSV
        </button>
        <button type="button" class="btn" onClick={() => set({ stage: 'board' })}>
          Back to the playlists
        </button>
        <button type="button" class="btn quiet" onClick={startOver}>
          Sort something else
        </button>
      </div>
    </div>
  );
}
