import { useMemo, useRef, useState } from 'preact/hooks';
import { nameKey } from '@/atlas/keys';
import { ACCESS, LINKS } from '@/config';
import { connect, openFiles, openSample, openText, resumeDraft, sortLiked, sortLink, sortList, sortPlaylist, startOver, stop } from '../actions';
import { Agreement, count, Modal } from '../parts/bits';
import { LooseShelf } from '../parts/Shelf';
import { set, useApp } from '../store';

export function Start() {
  const user = useApp((s) => s.user);
  const draft = useApp((s) => s.draft);
  const imported = useApp((s) => s.imported);
  const [file, setFile] = useState(false);
  const drop = (e: DragEvent) => {
    const files = [...(e.dataTransfer?.files ?? [])];
    if (!files.length) return;
    e.preventDefault();
    void openFiles(files);
  };
  return (
    <div class="start" onDragOver={(e) => e.dataTransfer?.types.includes('Files') && e.preventDefault()} onDrop={drop}>
      {draft && (
        <div class="draft">
          <p>
            <strong>You have an unfinished sort.</strong> {count(draft.tracks.length, 'song')} from {draft.source.name}, in {count(draft.plan.playlists.length, 'playlist')}.
          </p>
          <button type="button" class="btn strong" onClick={() => void resumeDraft()}>
            Carry on
          </button>
          <button type="button" class="btn" onClick={startOver}>
            Discard it
          </button>
        </div>
      )}
      {user ? <Choose onFile={() => setFile(true)} /> : <Welcome onFile={() => setFile(true)} />}
      {file && !imported && <FromFile onClose={() => setFile(false)} />}
      {imported && (
        <Modal title="Which list should Playlistr sort?" onClose={() => set({ imported: null })}>
          <ul class="picklist">
            {[...imported].sort((a, b) => b.tracks.length - a.tracks.length).map((l, i) => (
              <li key={i}>
                <button type="button" class="btn" onClick={() => void sortList(l)}>
                  {l.name} <span class="n">{count(l.tracks.length, 'song')}</span>
                </button>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </div>
  );
}

function Welcome({ onFile }: { onFile: () => void }) {
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    await connect();
    setBusy(false);
  };
  return (
    <>
      <div class="hero">
        <h1>Your liked songs, filed by genre</h1>
        <p class="lead">
          Playlistr reads your Liked Songs, files each one under its genre and shows you the playlists. You fix what you like, then press Create. Until then nothing on Spotify changes.
        </p>
        <div class="ways">
          <button type="button" class="btn main" disabled={busy} onClick={() => void go()}>
            {busy ? 'Waiting for Spotify' : 'Connect Spotify'}
          </button>
          <button type="button" class="btn" onClick={onFile}>
            Sort songs from a file
          </button>
          <button type="button" class="btn quiet" onClick={() => void openSample()}>
            See it with sample songs
          </button>
        </div>
        <Agreement />
        {ACCESS === 'invite' && (
          <p class="hint">For now Spotify only lets invited accounts connect. Sorting from a file works for everyone.</p>
        )}
      </div>
      <LooseShelf filled={1} />
      <p class="under dim">
        Sorting happens on this computer. Your songs are never sent anywhere else.
      </p>
    </>
  );
}

function Choose({ onFile }: { onFile: () => void }) {
  const playlists = useApp((s) => s.playlists);
  const [q, setQ] = useState('');
  const [link, setLink] = useState('');
  const shown = useMemo(() => (playlists ?? []).filter((p) => p.total > 0 && nameKey(p.name).includes(nameKey(q))), [playlists, q]);
  return (
    <>
      <div class="hero">
        <h1>What should Playlistr sort?</h1>
        <div class="ways">
          <button type="button" class="btn main" onClick={() => void sortLiked()}>
            Sort my Liked Songs
          </button>
          <button type="button" class="btn" onClick={onFile}>
            Sort songs from a file
          </button>
        </div>
      </div>
      <section class="own" aria-label="Your playlists">
        <div class="listhead">
          <h2>Or one of your playlists</h2>
          {playlists && playlists.length > 8 && (
            <label class="search">
              <span class="sr">Find a playlist</span>
              <input type="search" placeholder="Find a playlist" value={q} onInput={(e) => setQ(e.currentTarget.value)} />
            </label>
          )}
        </div>
        {!playlists ? (
          <p class="dim" role="status">
            Loading your playlists
          </p>
        ) : shown.length ? (
          <ul class="tiles">
            {shown.map((p) => (
              <li key={p.id}>
                {p.img ? <img class="cover big" src={p.img} alt="" width="48" height="48" loading="lazy" /> : <span class="cover big" />}
                <div class="who">
                  {/* The button covers the whole tile, except for the link below it. */}
                  <button type="button" title={p.name} onClick={() => void sortPlaylist(p)}>
                    {p.name}
                  </button>
                  <p class="dim">
                    {count(p.total, 'song')}
                    {!p.mine && p.owner ? `, by ${p.owner}` : ''}{' '}
                    <a href={`https://open.spotify.com/playlist/${p.id}`} target="_blank" rel="noreferrer">
                      Open Spotify<span class="sr">: {p.name}</span>
                    </a>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p class="dim">{q ? `No playlist is called “${q}”.` : "You don't have any playlists with songs yet."}</p>
        )}
        <form
          class="bylink"
          onSubmit={(e) => {
            e.preventDefault();
            void sortLink(link);
          }}
        >
          <label for="link">Someone else's public playlist</label>
          <div>
            <input id="link" type="text" placeholder="Paste its Spotify link" value={link} onInput={(e) => setLink(e.currentTarget.value)} />
            <button type="submit" class="btn" disabled={!link.trim()}>
              Sort it
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

function FromFile({ onClose }: { onClose: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  return (
    <Modal title="Sort songs from a file" onClose={onClose}>
      <p>Files are read on this computer. Any of these work:</p>
      <ul class="formats">
        <li>
          <strong>Spotify's data download.</strong> Ask for your account data on <a href={LINKS.dataExport} target="_blank" rel="noreferrer">Spotify's privacy page</a>. When it arrives, choose YourLibrary.json for your Liked Songs or
          Playlist1.json for your playlists.
        </li>
        <li>
          <strong>A CSV</strong> from Exportify, TuneMyMusic, Soundiiz or any app that exports title and artist columns. This is the way in from Apple Music, YouTube Music and others.
        </li>
        <li>
          <strong>A plain list</strong> with one song per line, written as Artist - Title.
        </li>
      </ul>
      <input ref={input} class="sr" id="file" type="file" multiple accept=".json,.csv,.tsv,.txt" onChange={(e) => void openFiles([...(e.currentTarget.files ?? [])])} />
      <label for="file" class="btn main filebtn">
        Choose a file
      </label>
      <label class="paste" for="paste">
        Or paste songs here
      </label>
      <textarea id="paste" rows={5} placeholder={'Daft Punk - One More Time\nQueen - Bohemian Rhapsody'} value={text} onInput={(e) => setText(e.currentTarget.value)} />
      <button type="button" class="btn" disabled={!text.trim()} onClick={() => openText(text, 'Pasted songs')}>
        Sort these songs
      </button>
    </Modal>
  );
}

export function Reading() {
  const p = useApp((s) => s.progress);
  const share = p?.total ? p.done / p.total : 0;
  return (
    <div class="reading">
      <h1>{p?.label ?? 'Reading'}</h1>
      <p class="lead" role="status">
        {p?.total ? `${p.done.toLocaleString()} of ${count(p.total, 'song')}` : 'Asking Spotify for the list'}
      </p>
      <LooseShelf filled={share} />
      <button type="button" class="btn" onClick={stop}>
        Stop
      </button>
    </div>
  );
}
