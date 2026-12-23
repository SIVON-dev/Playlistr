/** What the buttons do. Screens call these; nothing here knows about markup. */
import { Atlas } from '@/atlas/atlas';
import { CLEANUP_SCOPES, SORT_SCOPES } from '@/config';
import { hasScopes, isSignedIn, signIn } from '@/core/auth';
import { AppError, toAppError } from '@/core/errors';
import { SpotifyClient } from '@/core/spotify';
import { eraseAll, load, onChange, remove, save } from '@/core/storage';
import { classify } from '@/engine/classify';
import * as edit from '@/engine/edit';
import { FAMILIES } from '@/engine/kin';
import { makePlan, type Song } from '@/engine/plan';
import { likedSongs, myPlaylists, parsePlaylistLink, playlistInfo, playlistSongs, type PlaylistInfo } from '@/library/collect';
import { readText, type ImportedList } from '@/library/files';
import { createPlaylists, removePlaylists, stillThere, type Created } from '@/sync/create';
import { addNew, findNew } from '@/sync/update';
import type { Plan, SavedDraft, SavedSetup, Settings, Source, Track } from '@/types';
import { get, set, type Tab } from './store';

export const api = new SpotifyClient();
let atlasPromise: Promise<Atlas> | null = null;
export const atlas = () => (atlasPromise ??= Atlas.load(chrome.runtime.getURL('atlas.bin')));
let running: AbortController | null = null;

const KEEP_UNDO = 60;

function problem(e: unknown): void {
  const err = toAppError(e);
  if (err.code === 'CANCELLED') return;
  if (err.code === 'SIGNED_OUT') set({ user: null });
  set({ problem: { code: err.code, message: err.message } });
}

// --- Starting up and signing in

export async function start(): Promise<void> {
  const [user, settings, draft, setups] = await Promise.all([load('auth.user'), load('settings'), load('draft'), load('setups')]);
  const signedIn = await isSignedIn();
  set({
    ready: true,
    user: signedIn && user ? user : null,
    settings: { ...get().settings, ...settings },
    draft: draft ?? null,
    setups: setups ?? [],
  });
  // The background worker and other tabs write here too. Without this, an open page would save over their work.
  onChange('setups', (setups) => set({ setups: setups ?? [] }));
  onChange('settings', (settings) => settings && set({ settings: { ...get().settings, ...settings } }));
  onChange('auth.user', (user) => set({ user: user ?? null }));
  void atlas();
  if (signedIn) void refreshPlaylists();
}

export async function connect(extra: string[] = []): Promise<boolean> {
  set({ problem: null });
  try {
    await signIn([...SORT_SCOPES, ...extra]);
    const me = await api.call<{ id: string; display_name?: string | null }>('/me');
    const user = { id: me.id, name: me.display_name || me.id };
    await save('auth.user', user);
    set({ user });
    void refreshPlaylists();
    return true;
  } catch (e) {
    const err = toAppError(e);
    // Spotify lets anyone sign in but refuses people it hasn't cleared for the app: forget that sign-in.
    if (err.code === 'NOT_INVITED') await remove('auth.refresh', 'auth.user');
    problem(err);
    return false;
  }
}

export async function refreshPlaylists(): Promise<void> {
  const me = get().user;
  if (!me) return;
  try {
    set({ playlists: await myPlaylists(api, me.id) });
  } catch (e) {
    set({ playlists: [] });
    problem(e);
  }
}

/** Disconnects and deletes everything stored on this computer. */
export async function disconnect(): Promise<void> {
  running?.abort();
  await eraseAll();
  set({ user: null, playlists: null, draft: null, setups: [], found: {}, songs: new Map(), plan: null, past: [], future: [], stage: 'start', tab: 'sort', dialog: null, problem: null, source: null, artistRules: {}, created: undefined });
  toast('Disconnected. Everything Playlistr had stored is deleted.');
}

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  const settings = { ...get().settings, ...patch };
  set({ settings });
  await save('settings', settings);
}

export const go = (tab: Tab) => set({ tab, problem: null, selected: new Set() });

export function toast(text: string, action?: { label: string; run: () => void }): void {
  const t = { text, ...(action ? { action } : {}) };
  set({ toast: t });
  setTimeout(() => get().toast === t && set({ toast: null }), action ? 9000 : 5000);
}

// --- Reading and sorting

async function read(source: Source, fetchSongs: (onProgress: (d: number, t: number) => void, signal: AbortSignal) => Promise<{ tracks: Track[]; skipped: number }>): Promise<void> {
  running?.abort();
  const job = (running = new AbortController());
  const label = `Reading ${source.name}`;
  set({ stage: 'reading', source, problem: null, imported: null, progress: { label, done: 0, total: 0 }, plan: null, songs: new Map() });
  try {
    const { tracks, skipped } = await fetchSongs((done, total) => set({ progress: { label, done, total } }), job.signal);
    if (job.signal.aborted) return;
    if (!tracks.length) {
      set({ stage: 'start', progress: null });
      return problem(new AppError('NOT_FOUND', `${source.name} has no songs to sort.`));
    }
    await sortNew(source, tracks, skipped);
  } catch (e) {
    if (running === job) set({ stage: 'start', progress: null });
    problem(e);
  }
}

async function sortNew(source: Source, tracks: Track[], skipped: number): Promise<void> {
  const list = classify(await atlas(), tracks);
  const songs = new Map(list.map((s) => [s.track.id, s]));
  const plan = makePlan(list, { count: null, languages: get().languages });
  set({ source, songs, plan, skipped, past: [], future: [], artistRules: {}, count: null, touched: false, created: undefined, stage: 'board', progress: null, open: plan.playlists[0]?.key ?? '', selected: new Set(), query: '' });
  void keepDraft();
}

export const sortLiked = () => read({ kind: 'liked', name: 'your Liked Songs' }, (p, s) => likedSongs(api, p, s));

export const sortPlaylist = (p: PlaylistInfo) => read({ kind: 'playlist', id: p.id, name: p.name }, (prog, s) => playlistSongs(api, p.id, prog, s));

export async function sortLink(text: string): Promise<void> {
  const id = parsePlaylistLink(text);
  if (!id) return problem(new AppError('NOT_FOUND', "That isn't a Spotify playlist link. On Spotify, open the playlist, choose Share, then Copy link."));
  try {
    set({ problem: null });
    await sortPlaylist(await playlistInfo(api, id, get().user?.id ?? ''));
  } catch (e) {
    problem(e);
  }
}

export function sortList(list: ImportedList): Promise<void> {
  return read({ kind: 'file', name: list.name }, async () => ({ tracks: list.tracks, skipped: 0 }));
}

export function openText(text: string, fileName: string): void {
  try {
    const lists = readText(text, fileName);
    set({ problem: null });
    if (lists.length === 1) void sortList(lists[0]!);
    else set({ imported: lists });
  } catch (e) {
    problem(e);
  }
}

export async function openFiles(files: File[]): Promise<void> {
  const lists: ImportedList[] = [];
  try {
    for (const f of files) lists.push(...readText(await f.text(), f.name));
    set({ problem: null });
    if (lists.length === 1) await sortList(lists[0]!);
    else set({ imported: lists });
  } catch (e) {
    problem(e);
  }
}

export async function openSample(): Promise<void> {
  const text = await (await fetch(chrome.runtime.getURL('sample.csv'))).text();
  await sortList({ ...readText(text, 'sample.csv')[0]!, name: 'the sample songs' });
}

export function stop(): void {
  running?.abort();
  set({ stage: get().plan ? 'board' : 'start', progress: null });
}

export const startOver = () => {
  running?.abort();
  void remove('draft');
  set({ stage: 'start', plan: null, songs: new Map(), past: [], future: [], draft: null, source: null, problem: null, dialog: null, created: undefined, selected: new Set() });
};

// --- The draft: every change is saved, so closing the tab loses nothing

let draftTimer: ReturnType<typeof setTimeout> | undefined;
function keepDraft(): Promise<void> {
  clearTimeout(draftTimer);
  return new Promise((done) => {
    draftTimer = setTimeout(async () => {
      const s = get();
      if (s.plan && s.source) {
        const draft: SavedDraft = {
          source: s.source, tracks: [...s.songs.values()].map((x) => x.track), plan: s.plan, artistRules: s.artistRules, count: s.count, languages: s.languages, savedAt: Date.now(),
          ...(s.created ? { created: s.created } : {}),
        };
        await save('draft', draft);
      }
      done();
    }, 250);
  });
}

export async function resumeDraft(): Promise<void> {
  const d = get().draft;
  if (!d) return;
  const songs = new Map(classify(await atlas(), d.tracks).map((s) => [s.track.id, s]));
  set({ source: d.source, songs, plan: d.plan, artistRules: d.artistRules, count: d.count, languages: d.languages, created: d.created, past: [], future: [], touched: true, stage: 'board', draft: null, open: d.plan.playlists[0]?.key ?? '', problem: null });
}

// --- Editing the plan

function apply(plan: Plan, patch: Partial<ReturnType<typeof get>> = {}): void {
  const s = get();
  if (!s.plan || plan === s.plan) return;
  const open = plan.playlists.some((p) => p.key === (patch.open ?? s.open)) || (patch.open ?? s.open) === 'left-out' ? (patch.open ?? s.open) : (plan.playlists[0]?.key ?? '');
  set({ touched: true, selected: new Set(), ...patch, plan, open, past: [...s.past, s.plan].slice(-KEEP_UNDO), future: [] });
  void keepDraft();
}

export function undo(): void {
  const s = get();
  const back = s.past[s.past.length - 1];
  if (!back || !s.plan) return;
  set({ plan: back, past: s.past.slice(0, -1), future: [s.plan, ...s.future], selected: new Set(), open: back.playlists.some((p) => p.key === s.open) ? s.open : (back.playlists[0]?.key ?? '') });
  void keepDraft();
}

export function redo(): void {
  const s = get();
  const next = s.future[0];
  if (!next || !s.plan) return;
  set({ plan: next, past: [...s.past, s.plan], future: s.future.slice(1), selected: new Set(), open: next.playlists.some((p) => p.key === s.open) ? s.open : (next.playlists[0]?.key ?? '') });
  void keepDraft();
}

const artistKey = (s: Song) => s.track.artists[0]?.id || s.track.artists[0]?.name || '';

export function move(ids: string[], key: string): void {
  const s = get();
  if (!s.plan || !ids.length) return;
  if (key === 'new') return newPlaylist(ids);
  if (key === 'left-out') return leaveOut(ids);
  const target = s.plan.playlists.find((p) => p.key === key);
  if (!target) return;
  const from = new Set(ids.map((id) => edit.findSong(s.plan!, id)?.key));
  const artists = new Set(ids.map((id) => artistKey(s.songs.get(id)!)));
  apply(edit.moveSongs(s.plan, ids, key));
  const what = ids.length === 1 ? `“${s.songs.get(ids[0]!)!.track.name}”` : `${ids.length} songs`;
  // One artist moved: offer the rest of that artist's songs, the quickest way to fix a wrong guess for good.
  if (artists.size === 1 && from.size === 1) {
    const who = [...artists][0]!;
    const rest = get().plan!.playlists.filter((p) => p.key !== key).flatMap((p) => p.songs).filter((id) => artistKey(s.songs.get(id)!) === who);
    const name = s.songs.get(ids[0]!)!.track.artists[0]!.name;
    if (rest.length)
      return toast(`Moved ${what} to ${target.name}.`, {
        label: `Move ${name}'s other ${rest.length === 1 ? 'song' : `${rest.length} songs`} too`,
        run: () => {
          apply(edit.moveSongs(get().plan!, rest, key), { artistRules: { ...get().artistRules, [who]: key } });
          toast(`All of ${name} is in ${target.name} now.`, { label: 'Undo', run: undo });
        },
      });
  }
  toast(`Moved ${what} to ${target.name}.`, { label: 'Undo', run: undo });
}

/** From the check screen: an artist's songs go here, now and in later updates. */
export function placeArtist(ids: string[], who: string, key: string): void {
  const s = get();
  if (!s.plan) return;
  const same = ids.every((id) => edit.findSong(s.plan!, id)?.key === key);
  apply(same ? edit.confirm(s.plan, ids) : edit.moveSongs(s.plan, ids, key), { artistRules: { ...s.artistRules, [who]: key } });
}

/** From the check screen: a genre that was too small gets a playlist after all, with every song that was waiting for it. */
export function giveOwnPlaylist(fam: number): void {
  const s = get();
  if (!s.plan) return;
  const waiting = s.plan.unsure.filter((id) => s.songs.get(id)!.genre.fam === fam);
  const { name, emoji } = FAMILIES[fam]!;
  const r = edit.pullOut(s.plan, { label: name, name, rule: { fams: [fam] }, ids: waiting }, emoji);
  apply(edit.confirm(r.plan, waiting.filter((id) => s.songs.get(id)!.genre.sure >= 2)));
}

export function leaveOut(ids: string[]): void {
  const s = get();
  if (!s.plan) return;
  apply(edit.leaveOut(s.plan, ids));
  toast(ids.length === 1 ? 'Left out 1 song.' : `Left out ${ids.length} songs.`, { label: 'Undo', run: undo });
}

export const looksRight = (ids: string[]) => get().plan && apply(edit.confirm(get().plan!, ids));

export function rename(key: string, name: string): void {
  if (get().plan) apply(edit.rename(get().plan!, key, name));
}

export function newPlaylist(ids: string[] = []): void {
  const s = get();
  if (!s.plan) return;
  const r = edit.addPlaylist(s.plan, 'New playlist', ids);
  apply(r.plan, { open: r.key });
}

export function merge(from: string, into: string): void {
  const s = get();
  if (!s.plan) return;
  const a = s.plan.playlists.find((p) => p.key === from);
  const b = s.plan.playlists.find((p) => p.key === into);
  if (!a || !b) return;
  const rules = Object.fromEntries(Object.entries(s.artistRules).map(([k, v]) => [k, v === from ? into : v]));
  apply(edit.mergeInto(s.plan, from, into), { open: into, artistRules: rules });
  toast(`${a.name} is now part of ${b.name}.`, { label: 'Undo', run: undo });
}

export function removePlaylist(key: string): void {
  const s = get();
  const p = s.plan?.playlists.find((x) => x.key === key);
  if (!s.plan || !p) return;
  apply(edit.deletePlaylist(s.plan, key));
  toast(p.songs.length ? `Removed ${p.name}. Its ${p.songs.length} songs are under Left out.` : `Removed ${p.name}.`, { label: 'Undo', run: undo });
}

export function splitOff(o: edit.PullOut): void {
  const s = get();
  if (!s.plan) return;
  const from = s.plan.playlists.find((p) => p.key === s.open);
  const fam = o.rule.fams?.[0];
  const r = edit.pullOut(s.plan, o, fam !== undefined ? FAMILIES[fam]!.emoji : (from?.emoji ?? '🎵'));
  const made = r.plan.playlists.find((p) => p.key === r.key)!;
  apply(r.plan);
  toast(`${made.name} has its own playlist now.`, { label: 'Undo', run: undo });
}

/** Sort again with another number of playlists or another language setting. Undo brings hand edits back. */
export function resort(patch: { count?: number | null; languages?: boolean }): void {
  const s = get();
  if (!s.plan) return;
  const count = patch.count === undefined ? s.count : patch.count;
  const languages = patch.languages ?? s.languages;
  const edited = s.touched;
  const plan = makePlan([...s.songs.values()], { count, languages });
  apply(plan, { count, languages, touched: false, open: plan.playlists[0]?.key ?? '' });
  if (edited) toast('Sorted again from scratch, without your changes.', { label: 'Bring my changes back', run: undo });
}

// --- Writing to Spotify

const describe = (source: Source) => `Sorted from ${source.kind === 'liked' ? 'Liked Songs' : source.name} with Playlistr.`.slice(0, 280);

export async function create(): Promise<void> {
  const s = get();
  if (!s.plan || !s.source) return;
  if (!s.user && !(await connect())) return;
  const job = (running = new AbortController());
  const lists = s.plan.playlists.filter((p) => p.songs.length);
  const tracks = new Map([...s.songs].map(([id, x]) => [id, x.track]));
  set({ stage: 'creating', problem: null, progress: { label: lists[0]?.name ?? '', done: 0, total: lists.reduce((n, p) => n + p.songs.length, 0) } });
  try {
    const created = await createPlaylists(api, {
      playlists: lists, tracks, public: s.settings.publicPlaylists, emoji: s.settings.emoji, description: describe(s.source), created: s.created ?? {}, signal: job.signal,
      onStep: async (c, done, total, name) => {
        set({ created: c, progress: { label: name, done, total } });
        await saveCreated(c);
      },
    });
    await remember(created);
    set({ stage: 'done', progress: null, created });
    void refreshPlaylists();
  } catch (e) {
    set({ stage: 'board', progress: null });
    problem(e);
  }
}

async function saveCreated(created: Created): Promise<void> {
  const d = await load('draft');
  if (d) await save('draft', { ...d, created });
}

/** Turns the finished sort into something that can be kept up to date. */
async function remember(created: Created): Promise<void> {
  const s = get();
  const all = [...s.songs.values()].map((x) => x.track);
  const newest = all.reduce((m, t) => ((t.added ?? '') > m ? t.added! : m), '');
  const setup: SavedSetup = {
    id: crypto.randomUUID(),
    source: s.source!,
    createdAt: Date.now(),
    playlists: s.plan!.playlists.filter((p) => created[p.key]).map((p) => ({ key: p.key, name: p.name, emoji: p.emoji, rules: p.rules, spotifyId: created[p.key]!.id, count: created[p.key]!.added })),
    artistRules: s.artistRules,
    syncedTo: newest || new Date().toISOString(),
    syncedIds: all.filter((t) => (t.added ?? '') === newest).map((t) => t.id),
    auto: false,
  };
  const setups = [setup, ...s.setups];
  set({ setups });
  await save('setups', setups);
  await remove('draft');
}

async function putSetup(next: SavedSetup): Promise<void> {
  const setups = get().setups.map((x) => (x.id === next.id ? next : x));
  set({ setups });
  await save('setups', setups);
}

export async function setAuto(id: string, auto: boolean): Promise<void> {
  const s = get().setups.find((x) => x.id === id);
  if (s) await putSetup({ ...s, auto });
}

export async function lookForNew(id: string): Promise<void> {
  const setup = get().setups.find((x) => x.id === id);
  if (!setup) return;
  set((s) => ({ found: { ...s.found, [id]: 'looking' }, problem: null }));
  try {
    const found = await findNew(api, await atlas(), setup);
    set((s) => ({ found: { ...s.found, [id]: found } }));
  } catch (e) {
    const err = toAppError(e);
    set((s) => ({ found: { ...s.found, [id]: { code: err.code, message: err.message } } }));
  }
}

export async function addFound(id: string): Promise<void> {
  const found = get().found[id];
  if (!found || found === 'looking' || 'code' in found) return;
  set((s) => ({ found: { ...s.found, [id]: 'looking' } }));
  try {
    const { setup, added } = await addNew(api, found);
    await putSetup(setup);
    set((s) => {
      const rest = { ...s.found };
      delete rest[id];
      return { found: rest };
    });
    toast(added === 1 ? 'Added 1 song.' : `Added ${added} songs.`);
  } catch (e) {
    const err = toAppError(e);
    set((s) => ({ found: { ...s.found, [id]: { code: err.code, message: err.message } } }));
  }
}

/** Takes the playlists Playlistr made out of the person's Spotify library. */
export async function deleteSetup(id: string, fromSpotify: boolean): Promise<void> {
  const setup = get().setups.find((x) => x.id === id);
  if (!setup) return;
  try {
    if (fromSpotify) {
      const ids = setup.playlists.map((p) => p.spotifyId);
      const there = await stillThere(api, ids);
      if (there.size) await removePlaylists(api, [...there]);
    }
    const setups = get().setups.filter((x) => x.id !== id);
    set({ setups });
    await save('setups', setups);
    toast(fromSpotify ? `Removed ${setup.playlists.length} playlists from Spotify.` : 'Playlistr will leave those playlists alone.');
    if (get().stage === 'done') startOver();
  } catch (e) {
    problem(e);
  }
}

export async function canCleanUp(): Promise<boolean> {
  return hasScopes(CLEANUP_SCOPES);
}
export const allowCleanUp = () => connect(CLEANUP_SCOPES);
