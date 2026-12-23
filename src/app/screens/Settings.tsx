import { useState } from 'preact/hooks';
import { LINKS } from '@/config';
import { connect, disconnect, resort, saveSettings, startOver } from '../actions';
import { Agreement, Modal, Switch } from '../parts/bits';
import { set, useApp } from '../store';
import { download, planCsv } from './Done';

export function SettingsDialog() {
  const user = useApp((s) => s.user);
  const settings = useApp((s) => s.settings);
  const [sure, setSure] = useState(false);
  return (
    <Modal title="Settings" onClose={() => set({ dialog: null })}>
      <fieldset class="themes">
        <legend>Appearance</legend>
        {(['system', 'light', 'dark'] as const).map((t) => (
          <label key={t}>
            <input type="radio" name="theme" checked={settings.theme === t} onChange={() => void saveSettings({ theme: t })} />
            {{ system: 'Same as my computer', light: 'Light', dark: 'Dark' }[t]}
          </label>
        ))}
      </fieldset>
      <h3>Spotify account</h3>
      {user ? (
        <>
          <p>
            Connected as <strong>{user.name}</strong>.
          </p>
          {sure ? (
            <div class="ways">
              <button type="button" class="btn danger" onClick={() => void disconnect()}>
                Yes, disconnect and delete
              </button>
              <button type="button" class="btn" onClick={() => setSure(false)}>
                Stay connected
              </button>
            </div>
          ) : (
            <button type="button" class="btn" onClick={() => setSure(true)}>
              Disconnect
            </button>
          )}
          <p class="hint">
            Disconnecting deletes everything Playlistr has stored on this computer. Playlists on Spotify stay. You can also remove Playlistr's access on{' '}
            <a href={LINKS.spotifyApps} target="_blank" rel="noreferrer">
              Spotify's apps page
            </a>
            .
          </p>
        </>
      ) : (
        <>
          <button type="button" class="btn" onClick={() => void connect()}>
            Connect Spotify
          </button>
          <Agreement />
        </>
      )}
      <h3>About</h3>
      <p class="hint">
        Playlistr {chrome.runtime.getManifest().version} by SIVON Inc. It isn't made or endorsed by Spotify. Genres come from a table built from Discogs, MusicBrainz, Wikidata and ListenBrainz data, all in the public domain.
      </p>
      <ul class="links">
        <li>
          <a href={LINKS.privacy} target="_blank" rel="noreferrer">
            Privacy policy
          </a>
        </li>
        <li>
          <a href={LINKS.terms} target="_blank" rel="noreferrer">
            Terms of use
          </a>
        </li>
        <li>
          <a href="licenses.txt" target="_blank" rel="noreferrer">
            Licences
          </a>
        </li>
        <li>
          <a href={LINKS.source} target="_blank" rel="noreferrer">
            Source code
          </a>
        </li>
        <li>
          <a href={LINKS.support}>contact@sivoninc.com</a>
        </li>
      </ul>
    </Modal>
  );
}

export function OptionsDialog() {
  const languages = useApp((s) => s.languages);
  const settings = useApp((s) => s.settings);
  const close = () => set({ dialog: null });
  return (
    <Modal title="Options" onClose={close}>
      <Switch label="Give languages their own playlist" hint="Greek Hip-Hop next to Hip-Hop, once there are enough songs. Changing this sorts again." on={languages} onChange={(on) => resort({ languages: on })} />
      <Switch label="Put an emoji in playlist names" hint="On Spotify, Hip-Hop becomes 🎤 Hip-Hop." on={settings.emoji} onChange={(on) => void saveSettings({ emoji: on })} />
      <Switch label="Make the playlists public" hint="Off: only you see them on your profile." on={settings.publicPlaylists} onChange={(on) => void saveSettings({ publicPlaylists: on })} />
      <div class="ways">
        <button type="button" class="btn" onClick={() => download('Playlistr playlists.csv', planCsv())}>
          Download as CSV
        </button>
        <button type="button" class="btn" onClick={startOver}>
          Start over
        </button>
      </div>
    </Modal>
  );
}
