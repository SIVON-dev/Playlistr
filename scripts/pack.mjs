/**
 * After `vite build`: writes the manifests and lays out every version.
 *   extension/                       load unpacked in Chrome (keeps the fixed extension ID)
 *   packages/playlistr-X-chrome.zip  Chrome Web Store and Edge Add-ons
 *   packages/playlistr-X-firefox.zip Firefox Add-ons
 *   packages/playlistr-X-source.zip  the source, which Firefox Add-ons asks for next to it
 *
 * `npm run build-for-amo` only turns dist/ into the Firefox version. Mozilla runs it to check an upload against the source.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zip } from './zip.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const { version } = JSON.parse(readFileSync(`${root}/package.json`, 'utf8'));

// Fixes the ID to gjkekodhcfbdpilmkaadbjpcoblagnoi, which Spotify's sign-in address depends on. The Web Store sets its own.
const KEY =
  'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAof6tx9lcjp/146WWMA8/w0aRaOWgMkmruxnpsVFAMTXYDX5JCIRlAPsLqGwLK9MnudbN1vAgnniz8KptVWB1AkmqAgJjtb7/+rVRQwgTnWc9i/8yKkGxLySRy+qEgdXfmVnIlMCgcJeJ9pgYngHhSueFz+41SSkRK30f/rG0uX5lAa5/hEQSO66HdUgtYWpcCPJCXGlGUOwTxyU9hg30scFhBlCmSdUK1ep4i0gXEl3zHc30QM5nBFxN/DjnZ60Q6Ax5hcjWR2Ki1xxy3KRwWQP+LX9WsxRkKkWGZAga+MaUVLD3JN1RqRsP9SuL4SPCVBL3ciSadoPrZiljnmEWUQIDAQAB';

const icons = { 16: 'icons/icon16.png', 32: 'icons/icon32.png', 48: 'icons/icon48.png', 128: 'icons/icon128.png' };
const base = {
  manifest_version: 3,
  name: 'Playlistr: sort liked songs by genre',
  short_name: 'Playlistr',
  version,
  description: 'Files your Spotify Liked Songs or any playlist into a few genre playlists. Look them over, fix what you like, then create them.',
  icons,
  action: { default_title: 'Open Playlistr', default_icon: { 16: icons[16], 32: icons[32] } },
  // One website: Spotify's API. Everything else happens inside the extension.
  permissions: ['identity', 'storage', 'unlimitedStorage', 'alarms'],
  host_permissions: ['https://api.spotify.com/*'],
};
const chrome = { ...base, minimum_chrome_version: '120', background: { service_worker: 'background.js', type: 'module' } };
const firefox = {
  ...base,
  background: { scripts: ['background.js'], type: 'module' },
  browser_specific_settings: {
    gecko: {
      id: 'playlistr@sivoninc.com',
      strict_min_version: '140.0',
      // Mozilla counts everything that leaves the browser as collected. Here that is the Spotify sign-in and the songs, and they only go to Spotify.
      data_collection_permissions: { required: ['authenticationInfo', 'websiteContent'] },
    },
  },
};

const json = (o) => `${JSON.stringify(o, null, 2)}\n`;
if (base.description.length > 132) throw new Error('The store cuts descriptions at 132 characters');

if (process.argv[2] === 'firefox') {
  writeFileSync(`${root}/dist/manifest.json`, json(firefox));
  console.log(`Playlistr ${version} for Firefox is in dist/`);
  process.exit();
}

const lay = (dir, manifest) => {
  rmSync(dir, { recursive: true, force: true });
  cpSync(`${root}/dist`, dir, { recursive: true });
  writeFileSync(`${dir}/manifest.json`, json(manifest));
};

lay(`${root}/extension`, { ...chrome, key: KEY });
mkdirSync(`${root}/packages`, { recursive: true });
for (const old of readdirSync(`${root}/packages`)) if (old.endsWith('.zip')) rmSync(`${root}/packages/${old}`);
for (const [name, manifest] of [['chrome', chrome], ['firefox', firefox]]) {
  const dir = `${root}/packages/${name}`;
  lay(dir, manifest);
  const inside = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
  zip(`${root}/packages/playlistr-${version}-${name}.zip`, dir, inside.map((f) => relative(dir, join(f.parentPath, f.name)).replaceAll('\\', '/')));
}
if (existsSync(`${root}/.git`)) {
  // Without the built Chrome version, so nobody mistakes that for the result of the build.
  const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' }).split('\0');
  const source = files.filter((f) => f && existsSync(`${root}/${f}`) && !f.startsWith('extension/') && !/^store\/.*\.png$/.test(f));
  zip(`${root}/packages/playlistr-${version}-source.zip`, root, source);
}
console.log(`Playlistr ${version}: extension/ and packages/ are ready`);
