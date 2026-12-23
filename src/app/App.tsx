import { useEffect } from 'preact/hooks';
import { LINKS } from '@/config';
import { connect, go, start } from './actions';
import { Mark } from './parts/bits';
import { Board } from './screens/Board';
import { Check } from './screens/Check';
import { CleanUp } from './screens/CleanUp';
import { Creating, Done } from './screens/Done';
import { OptionsDialog, SettingsDialog } from './screens/Settings';
import { Reading, Start } from './screens/Start';
import { Updates } from './screens/Updates';
import { set, useApp, type Tab } from './store';

const TABS: [Tab, string][] = [
  ['sort', 'Sort'],
  ['updates', 'Keep updated'],
  ['cleanup', 'Clean up'],
];

export function App() {
  const ready = useApp((s) => s.ready);
  const tab = useApp((s) => s.tab);
  const stage = useApp((s) => s.stage);
  const theme = useApp((s) => s.settings.theme);
  const dialog = useApp((s) => s.dialog);
  const toast = useApp((s) => s.toast);
  useEffect(() => void start(), []);
  useEffect(() => {
    if (theme === 'system') delete document.documentElement.dataset['theme'];
    else document.documentElement.dataset['theme'] = theme;
  }, [theme]);
  useEffect(() => scrollTo(0, 0), [tab, stage]);
  if (!ready) return null;
  return (
    <>
      <header class="site">
        <a class="brand" href="#sort" onClick={(e) => { e.preventDefault(); go('sort'); }}>
          <Mark />
          Playlistr
        </a>
        <nav aria-label="Main">
          {TABS.map(([id, name]) => (
            <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>
              {name}
            </button>
          ))}
        </nav>
        <button type="button" class="plain" onClick={() => set({ dialog: 'settings' })}>
          Settings
        </button>
      </header>
      <main>
        <Trouble />
        {tab === 'updates' ? (
          <Updates />
        ) : tab === 'cleanup' ? (
          <CleanUp />
        ) : (
          { start: <Start />, reading: <Reading />, board: <Board />, check: <Check />, creating: <Creating />, done: <Done /> }[stage]
        )}
      </main>
      <footer class="site">
        <SpotifyCredit />
      </footer>
      <div class="toasts" role="status" aria-live="polite">
        {toast && (
          <div class="toast">
            <span>{toast.text}</span>
            {toast.action && (
              <button
                type="button"
                class="btn small"
                onClick={() => {
                  set({ toast: null });
                  toast.action!.run();
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
      {dialog === 'settings' && <SettingsDialog />}
      {dialog === 'options' && <OptionsDialog />}
      <div id="ghost" aria-hidden="true" />
    </>
  );
}

function Trouble() {
  const p = useApp((s) => s.problem);
  if (!p) return null;
  return (
    <div class="trouble" role="alert">
      <p>{p.message}</p>
      {p.code === 'SIGNED_OUT' || p.code === 'SIGN_IN_FAILED' || p.code === 'SIGN_IN_CANCELLED' || p.code === 'MISSING_SCOPE' ? (
        <button type="button" class="btn strong" onClick={() => void connect()}>
          Connect Spotify
        </button>
      ) : null}
      {p.code === 'NOT_INVITED' && (
        <a class="btn" href={`${LINKS.support}%20invitation`}>
          Ask for an invitation
        </a>
      )}
      <button type="button" class="btn" onClick={() => set({ problem: null })}>
        Dismiss
      </button>
    </div>
  );
}

/** Spotify asks apps to credit it with its own logo. Drop the file from its brand page in src/app/brand/spotify.svg. */
const logo = Object.values(import.meta.glob<string>('./brand/spotify.svg', { eager: true, query: '?url', import: 'default' }))[0];
function SpotifyCredit() {
  return (
    <p>
      Songs, covers and playlists are supplied by {logo ? <img src={logo} alt="Spotify" height="21" width="70" /> : <a href="https://open.spotify.com" target="_blank" rel="noreferrer">Spotify</a>}
    </p>
  );
}
