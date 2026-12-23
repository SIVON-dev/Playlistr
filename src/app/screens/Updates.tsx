import { useState } from 'preact/hooks';
import type { Song } from '@/engine/plan';
import type { NewSongs } from '@/sync/update';
import type { SavedSetup } from '@/types';
import { addFound, connect, deleteSetup, go, lookForNew, setAuto } from '../actions';
import { count, Explicit, Modal, SongLink, Switch } from '../parts/bits';
import { useApp } from '../store';

const when = (t: number) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
const ago = (t: number) => {
  const min = Math.round((Date.now() - t) / 60_000);
  if (min < 2) return 'just now';
  if (min < 60) return `${min} minutes ago`;
  if (min < 48 * 60) return `${count(Math.round(min / 60), 'hour')} ago`;
  return `${Math.round(min / 1440)} days ago`;
};

export function Updates() {
  const setups = useApp((s) => s.setups).filter((s) => s.source.kind !== 'file');
  const user = useApp((s) => s.user);
  if (!setups.length)
    return (
      <div class="narrow">
        <h1>Keep playlists up to date</h1>
        <p class="lead">Once you've created playlists, Playlistr can file the songs you like next into the same ones. You haven't created any yet.</p>
        <button type="button" class="btn main" onClick={() => go('sort')}>
          Sort some songs first
        </button>
      </div>
    );
  return (
    <div class="narrow">
      <h1>Keep playlists up to date</h1>
      {!user && (
        <div class="draft">
          <p>Playlistr isn't connected to Spotify, so nothing is being updated.</p>
          <button type="button" class="btn strong" onClick={() => void connect()}>
            Connect Spotify
          </button>
        </div>
      )}
      {setups.map((s) => (
        <Setup key={s.id} setup={s} />
      ))}
    </div>
  );
}

function Setup({ setup }: { setup: SavedSetup }) {
  const found = useApp((s) => s.found[setup.id]);
  const user = useApp((s) => s.user);
  const [removing, setRemoving] = useState(false);
  const from = setup.source.kind === 'liked' ? 'Liked Songs' : setup.source.name;
  const looking = found === 'looking';
  return (
    <section class="panel setup">
      <h2>{from}</h2>
      <p class="dim">
        {count(setup.playlists.length, 'playlist')}, created {when(setup.createdAt)}.
        {setup.lastRun ? (setup.lastRun.error ? ` The last update failed ${ago(setup.lastRun.at)}: ${setup.lastRun.error}` : ` Last updated ${ago(setup.lastRun.at)}, ${count(setup.lastRun.added, 'song')} added.`) : ''}
      </p>
      <ul class="names">
        {setup.playlists.map((p) => (
          <li key={p.key}>
            <a href={`https://open.spotify.com/playlist/${p.spotifyId}`} target="_blank" rel="noreferrer">
              {p.name}
            </a>
          </li>
        ))}
      </ul>
      <Switch label="Update by itself" hint="A few times a day while your browser is open." on={setup.auto} onChange={(on) => void setAuto(setup.id, on)} />
      {found && !looking && 'code' in found && (
        <p class="error" role="alert">
          {found.message}
        </p>
      )}
      {found && !looking && !('code' in found) && <Found found={found} />}
      <div class="ways">
        {(!found || looking || 'code' in found) && (
          <button type="button" class="btn strong" disabled={looking || !user} onClick={() => void lookForNew(setup.id)}>
            {looking ? 'Looking for new songs' : 'Look for new songs'}
          </button>
        )}
        <button type="button" class="btn quiet" onClick={() => setRemoving(true)}>
          Remove
        </button>
      </div>
      {removing && (
        <Modal title={`Remove the playlists from ${from}?`} onClose={() => setRemoving(false)}>
          <p>You can take these {count(setup.playlists.length, 'playlist')} out of your Spotify library, or keep them there and only stop updating them. Your songs and Liked Songs stay as they are either way.</p>
          <div class="ways">
            <button type="button" class="btn danger" disabled={!user} onClick={() => void deleteSetup(setup.id, true).then(() => setRemoving(false))}>
              Remove from Spotify
            </button>
            <button type="button" class="btn" onClick={() => void deleteSetup(setup.id, false).then(() => setRemoving(false))}>
              Keep them, stop updating
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

const SongNames = ({ songs }: { songs: Song[] }) => (
  <>
    {songs.map((s, i) => (
      <span key={s.track.id}>
        {i ? ', ' : ''}
        <SongLink track={s.track} /> <Explicit track={s.track} /> ({s.track.artists[0]!.name})
      </span>
    ))}
  </>
);

function Found({ found }: { found: NewSongs }) {
  const total = found.placed.reduce((n, p) => n + p.songs.length, 0);
  return (
    <div class="found">
      <p>
        <strong>{total ? `${count(total, 'new song')}, ready to file` : 'Nothing new to file'}</strong>
      </p>
      {found.placed.map((p) => (
        <div key={p.key} class="foundrow">
          <span class="foundname">{p.name}</span>
          <span class="dim">
            <SongNames songs={p.songs} />
          </span>
        </div>
      ))}
      {found.homeless.length > 0 && (
        <p class="dim">
          {count(found.homeless.length, 'song')} {found.homeless.length === 1 ? "doesn't" : "don't"} fit any of these playlists and will be skipped: <SongNames songs={found.homeless} />
        </p>
      )}
      {found.gone.length > 0 && <p class="dim">You deleted {found.gone.join(', ')} on Spotify, so {found.gone.length === 1 ? 'it is' : 'they are'} left alone.</p>}
      {total > 0 && (
        <button type="button" class="btn main" onClick={() => void addFound(found.setup.id)}>
          Add {count(total, 'song')}
        </button>
      )}
    </div>
  );
}
