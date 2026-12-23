/** Spotify sign-in with PKCE through the browser's own sign-in window. No server and no secret are involved. */
import { CLIENT_ID } from '@/config';
import { AppError } from './errors';
import { load, remove, save } from './storage';

const AUTHORIZE = 'https://accounts.spotify.com/authorize';
const TOKEN = 'https://accounts.spotify.com/api/token';

interface AccessToken {
  token: string;
  expiresAt: number;
}

interface TokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
}

const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const random = (n: number) => b64url(crypto.getRandomValues(new Uint8Array(n)));

/** The access token lives in memory-only session storage; only the refresh token is written to disk. */
async function readAccess(): Promise<AccessToken | undefined> {
  return (await chrome.storage.session.get('access')).access as AccessToken | undefined;
}

async function keep(t: TokenResponse, previous?: { token: string; scopes: string[]; since: number }): Promise<string> {
  await chrome.storage.session.set({ access: { token: t.access_token, expiresAt: Date.now() + t.expires_in * 1000 } satisfies AccessToken });
  const refresh = t.refresh_token ?? previous?.token;
  if (!refresh) throw new AppError('SIGN_IN_FAILED', 'Spotify did not finish the sign-in. Try connecting again.');
  await save('auth.refresh', {
    token: refresh,
    scopes: t.scope ? t.scope.split(' ') : (previous?.scopes ?? []),
    since: previous?.since ?? Date.now(),
  });
  return t.access_token;
}

async function tokenRequest(params: Record<string, string>): Promise<TokenResponse> {
  let res: Response;
  try {
    res = await fetch(TOKEN, { method: 'POST', body: new URLSearchParams({ client_id: CLIENT_ID, ...params }) });
  } catch {
    throw new AppError('OFFLINE', "Couldn't reach Spotify. Check your internet connection.");
  }
  if (res.ok) return (await res.json()) as TokenResponse;
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  if (body.error === 'invalid_grant') throw new AppError('SIGNED_OUT', 'Your Spotify sign-in ran out. Connect again to carry on.');
  if (res.status >= 500 || res.status === 429) throw new AppError('SPOTIFY_DOWN', 'Spotify is not answering right now. Try again in a minute.');
  throw new AppError('SIGN_IN_FAILED', 'Spotify turned the sign-in down. Try connecting again.');
}

export async function signIn(scopes: string[]): Promise<void> {
  const verifier = random(64);
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  const state = random(16);
  const redirect = chrome.identity.getRedirectURL();
  const url = `${AUTHORIZE}?${new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: redirect,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
    scope: scopes.join(' '),
  })}`;
  let back: string | undefined;
  try {
    back = await chrome.identity.launchWebAuthFlow({ url, interactive: true });
  } catch (e) {
    const m = e instanceof Error ? e.message : String(e);
    if (/did not approve|cancel|closed/i.test(m)) throw new AppError('SIGN_IN_CANCELLED', 'The Spotify window closed before you finished.');
    throw new AppError('SIGN_IN_FAILED', "The Spotify sign-in page couldn't open. Try again.");
  }
  const q = new URL(back ?? redirect).searchParams;
  if (q.get('error') === 'access_denied') throw new AppError('SIGN_IN_CANCELLED', 'You pressed Cancel on the Spotify page.');
  const code = q.get('code');
  if (!code || q.get('state') !== state) throw new AppError('SIGN_IN_FAILED', 'Spotify sent back something unexpected. Try connecting again.');
  await keep(await tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: redirect, code_verifier: verifier }));
}

/**
 * A valid access token. Spotify replaces the refresh token on every use, so the page and the background worker must
 * never refresh at the same time: a lock makes the second one wait and pick up what the first one stored.
 */
export async function accessToken(rejected?: string): Promise<string> {
  const usable = (a: AccessToken | undefined) => (a && a.token !== rejected && a.expiresAt - Date.now() > 60_000 ? a.token : undefined);
  const now = usable(await readAccess());
  if (now) return now;
  return navigator.locks.request('playlistr-token', async () => {
    const other = usable(await readAccess());
    if (other) return other;
    const stored = await load('auth.refresh');
    if (!stored) throw new AppError('SIGNED_OUT', 'Connect Spotify to carry on.');
    try {
      return await keep(await tokenRequest({ grant_type: 'refresh_token', refresh_token: stored.token }), stored);
    } catch (e) {
      if (e instanceof AppError && e.code === 'SIGNED_OUT') {
        await remove('auth.refresh');
        await chrome.storage.session.remove('access');
      }
      throw e;
    }
  });
}

export async function isSignedIn(): Promise<boolean> {
  return !!(await load('auth.refresh'));
}

export async function hasScopes(scopes: string[]): Promise<boolean> {
  const got = (await load('auth.refresh'))?.scopes ?? [];
  return scopes.every((s) => got.includes(s));
}
