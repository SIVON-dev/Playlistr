/** One unsure artist at a time: keep the guess or press the right playlist. Made to be done entirely with number keys. */
import { useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { FAMILIES, STYLES } from '@/engine/kin';
import { languageName } from '@/engine/language';
import type { Song } from '@/engine/plan';
import type { Why } from '@/types';
import { giveOwnPlaylist, leaveOut, placeArtist, undo } from '../actions';
import { count } from '../parts/bits';
import { get, set, useApp } from '../store';

interface Case {
  who: string;
  name: string;
  songs: Song[];
}

const REASON: Record<Why, string> = {
  you: '',
  album: '',
  artist: 'This artist makes more than one kind of music, or has too few releases on file to be sure.',
  name: 'Found by name only, so it could be another artist with the same name.',
  heard: 'No music database lists a genre, so this goes by what listeners play it next to.',
  guest: 'Only a guest on the song is known.',
  title: 'Going by words in the title.',
  library: 'Going by who they share songs with in your library.',
  none: 'Nothing is known about this artist, so this one is up to you.',
};

const KEYS = '1234567890';

export function Check() {
  const plan = useApp((s) => s.plan)!;
  const songs = useApp((s) => s.songs);
  // The cases are fixed when the screen opens, so answering one never reshuffles the rest.
  const cases = useMemo(() => {
    const m = new Map<string, Case>();
    for (const id of get().plan!.unsure) {
      const s = songs.get(id)!;
      const a = s.track.artists[0]!;
      const who = a.id || a.name;
      (m.get(who) ?? m.set(who, { who, name: a.name, songs: [] }).get(who)!).songs.push(s);
    }
    return [...m.values()].sort((a, b) => b.songs.length - a.songs.length);
  }, []);
  const [at, setAt] = useState(0);
  const [done, setDone] = useState<number[]>([]);
  const now = cases[at];
  const home = now && plan.playlists.find((p) => p.songs.includes(now.songs[0]!.track.id));
  // The genre is known, there just isn't a playlist for it.
  const g = now?.songs[0]!.genre;
  const alone = g && g.fam >= 0 && g.sure >= 2 && !home?.rules.some((r) => r.fams?.includes(g.fam)) ? g.fam : -1;
  const close = () => set({ stage: 'board' });

  const onward = () => {
    set({ toast: null });
    setDone((d) => [...d, at]);
    // One answer can settle more than one artist, so skip those that no longer need asking.
    const unsure = new Set(get().plan!.unsure);
    let next = at + 1;
    while (cases[next] && !cases[next]!.songs.some((s) => unsure.has(s.track.id))) next++;
    setAt(next);
  };
  const answer = (key: string) => {
    if (!now) return;
    const ids = now.songs.map((s) => s.track.id);
    if (key === 'left-out') leaveOut(ids);
    else placeArtist(ids, now.who, key);
    onward();
  };
  const own = () => {
    giveOwnPlaylist(alone);
    onward();
  };
  const back = () => {
    if (!done.length) return;
    undo();
    setAt(done[done.length - 1]!);
    setDone((d) => d.slice(0, -1));
  };

  // Layout effect: the next key press must already meet the next artist, however fast it comes.
  useLayoutEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') return close();
      if (e.key === 'Backspace') {
        e.preventDefault();
        return back();
      }
      if (!now) return;
      const i = KEYS.indexOf(e.key);
      if (i >= 0 && plan.playlists[i]) answer(plan.playlists[i]!.key);
      else if (e.key === 'Enter' && home && !(e.target as HTMLElement).closest('button')) answer(home.key);
      else if (e.key.toLowerCase() === 'l') answer('left-out');
      else if (e.key.toLowerCase() === 'n' && alone >= 0) own();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });

  if (!now || !g)
    return (
      <div class="narrow center">
        <h1>That's all of them</h1>
        <p class="lead">{count(cases.length, 'artist')} checked. Playlistr remembers where you put them when it adds new songs later.</p>
        <button type="button" class="btn main" onClick={close} autofocus>
          Back to the playlists
        </button>
        {done.length > 0 && (
          <button type="button" class="btn" onClick={back}>
            Back one
          </button>
        )}
      </div>
    );

  const alike = alone >= 0 ? [...songs.values()].filter((s) => s.genre.fam === alone).length : 0;
  const facts = [g.lang && g.lang !== 'en' ? languageName(g.lang) : '', g.style >= 0 ? STYLES[g.style]! : ''].filter(Boolean).join(' ');
  return (
    <div class="narrow check">
      <div class="checktop">
        <p class="dim">
          {at + 1} of {count(cases.length, 'artist')}
        </p>
        <div class="pair">
          <button type="button" class="btn small" disabled={!done.length} onClick={back}>
            Back one
          </button>
          <button type="button" class="btn small" onClick={close}>
            Stop checking
          </button>
        </div>
      </div>
      <progress value={at} max={cases.length} aria-label="Artists checked" />
      <h1 key={now.who}>{now.name}</h1>
      <p class="lead">
        {alone < 0
          ? REASON[g.why]
          : `${alike === 1 ? 'The only song' : `One of just ${alike} songs`} here filed under ${FAMILIES[alone]!.name}, too few for a playlist of ${alike === 1 ? 'its' : 'their'} own. This is the closest fit.`}
      </p>
      <ul class="covers">
        {now.songs.slice(0, 5).map((s) => (
          <li key={s.track.id}>
            {s.track.album.img ? <img src={s.track.album.img} alt="" width="56" height="56" /> : <span class="cover big" />}
            <span>
              {s.track.uri ? (
                <a href={`https://open.spotify.com/track/${s.track.id}`} target="_blank" rel="noreferrer">
                  {s.track.name}
                </a>
              ) : (
                s.track.name
              )}
              <span class="dim">{s.track.album.name}</span>
            </span>
          </li>
        ))}
        {now.songs.length > 5 && <li class="dim">and {count(now.songs.length - 5, 'more song')}</li>}
      </ul>
      {home && (
        <button type="button" class="btn main" onClick={() => answer(home.key)}>
          Keep in {home.name} <kbd>Enter</kbd>
        </button>
      )}
      <h2 class="ask">
        Or put {now.songs.length === 1 ? 'it' : 'them'} in{facts ? <span class="dim"> (filed under {facts})</span> : null}
      </h2>
      <div class="choices">
        {alone >= 0 && (
          <button type="button" class="btn" onClick={own}>
            New playlist: {FAMILIES[alone]!.name} <kbd>N</kbd>
          </button>
        )}
        {plan.playlists.map((p, i) =>
          p.key === home?.key ? null : (
            <button type="button" class="btn" key={p.key} onClick={() => answer(p.key)}>
              {p.name}
              {i < 10 && <kbd>{KEYS[i]}</kbd>}
            </button>
          ),
        )}
        <button type="button" class="btn quiet" onClick={() => answer('left-out')}>
          Leave out <kbd>L</kbd>
        </button>
      </div>
    </div>
  );
}
