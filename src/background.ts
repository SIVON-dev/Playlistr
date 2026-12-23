/** The background worker: opens Playlistr when its icon is clicked, and keeps chosen playlists up to date. */
import { Atlas } from '@/atlas/atlas';
import { isSignedIn } from '@/core/auth';
import { toAppError } from '@/core/errors';
import { SpotifyClient } from '@/core/spotify';
import { load, save } from '@/core/storage';
import { addNew, findNew } from '@/sync/update';

const ALARM = 'update-playlists';
const PAGE = 'app.html';

async function openApp(): Promise<void> {
  const url = chrome.runtime.getURL(PAGE);
  // getContexts finds our own tab without needing the "tabs" permission.
  const open = (await chrome.runtime.getContexts?.({ contextTypes: ['TAB' as chrome.runtime.ContextType] })) ?? [];
  const mine = open.find((c) => c.documentUrl?.startsWith(url));
  if (mine) {
    await chrome.tabs.update(mine.tabId, { active: true });
    await chrome.windows.update(mine.windowId, { focused: true });
  } else await chrome.tabs.create({ url });
}

async function updateAll(): Promise<void> {
  const due = ((await load('setups')) ?? []).filter((s) => s.auto && s.source.kind !== 'file');
  if (!due.length || !(await isSignedIn())) return;
  const api = new SpotifyClient();
  const atlas = await Atlas.load(chrome.runtime.getURL('atlas.bin'));
  for (const setup of due) {
    let next = setup;
    try {
      const found = await findNew(api, atlas, setup);
      next = found.placed.length ? (await addNew(api, found)).setup : { ...setup, syncedTo: found.newest, syncedIds: found.newestIds, lastRun: { at: Date.now(), added: 0 } };
    } catch (e) {
      next = { ...setup, lastRun: { at: Date.now(), added: 0, error: toAppError(e).message } };
    }
    // Read again before writing: the page may have changed or removed this one meanwhile.
    const now = (await load('setups')) ?? [];
    await save('setups', now.map((s) => (s.id === next.id ? { ...next, auto: s.auto } : s)));
  }
}

/**
 * Browsers put the background to sleep after 30 seconds without a call to them, and Spotify can ask for a longer pause.
 * An update that falls asleep isn't lost, the next one picks it up, but that is six hours later.
 */
async function stayAwake(work: Promise<void>): Promise<void> {
  const beat = setInterval(() => void chrome.runtime.getPlatformInfo(), 20_000);
  try {
    await work;
  } finally {
    clearInterval(beat);
  }
}

chrome.action.onClicked.addListener(() => void openApp());
chrome.runtime.onInstalled.addListener(({ reason }) => {
  void chrome.alarms.create(ALARM, { delayInMinutes: 5, periodInMinutes: 360 });
  if (reason === 'install') void openApp();
  if (reason === 'update') void forgetOldVersions();
});
chrome.runtime.onStartup.addListener(() => void chrome.alarms.create(ALARM, { delayInMinutes: 5, periodInMinutes: 360 }));
// Firefox also stays awake for as long as a promise returned here runs.
chrome.alarms.onAlarm.addListener((a) => (a.name === ALARM ? stayAwake(updateAll()) : undefined));

/** 0.x kept song caches, jobs and sign-ins under other names. None of it is used any more, so none of it is kept. */
async function forgetOldVersions(): Promise<void> {
  const known = new Set(['auth.refresh', 'auth.user', 'settings', 'draft', 'setups', 'api.blockedUntil']);
  const all = await chrome.storage.local.get(null);
  const old = Object.keys(all).filter((k) => !known.has(k));
  if (old.length) await chrome.storage.local.remove(old);
  const s = all['settings'] as Record<string, unknown> | undefined;
  if (s && !('publicPlaylists' in s)) await chrome.storage.local.remove('settings');
}
