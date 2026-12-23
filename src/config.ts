/**
 * Playlistr's Spotify app. A Client ID is public by design (sign-in uses PKCE, there is no secret), and Spotify's
 * rules ask for exactly one per product, so there is no "bring your own" setting.
 */
export const CLIENT_ID = 'a86c755fdd484924870a4087ac822c93';

/** What sorting needs. Clean-up asks for the two follow scopes only when someone opens it. */
export const SORT_SCOPES = [
  'user-library-read',
  'playlist-read-private',
  'playlist-read-collaborative',
  'playlist-modify-private',
  'playlist-modify-public',
];
export const CLEANUP_SCOPES = ['user-follow-read', 'user-follow-modify'];

/**
 * 'invite' while Spotify limits the app to a handful of listed people, 'open' once Spotify approves Business access.
 * It only changes what the start screen says and which way in it offers first.
 */
export const ACCESS: 'invite' | 'open' = 'invite';

const REPO = 'https://github.com/SIVON-dev/Playlistr';

export const LINKS = {
  privacy: `${REPO}/blob/main/PRIVACY.md`,
  terms: `${REPO}/blob/main/TERMS.md`,
  source: REPO,
  support: 'mailto:contact@sivoninc.com?subject=Playlistr',
  spotifyApps: 'https://www.spotify.com/account/apps/',
  dataExport: 'https://www.spotify.com/account/privacy/',
};
