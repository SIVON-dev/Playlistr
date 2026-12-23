/**
 * The Spotify Web API client. Follows Spotify's guidance for both limits: a rate limit (429) waits for Retry-After and
 * tries again a few times; a quota limit (429 with reason QUOTA_EXCEEDED) stops everything and says when to come back.
 */
import { accessToken } from './auth';
import { AppError, waitText } from './errors';
import { Limiter, sleep } from './limiter';
import { load, remove, save } from './storage';

const API = 'https://api.spotify.com/v1';
const MAX_WAIT = 120_000;

export interface Call {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  signal?: AbortSignal;
  /** Set for writes that must not run twice: a lost answer is reported instead of retried. */
  once?: boolean;
}

export interface Page<T> {
  items: T[];
  total: number;
  next: string | null;
}

export class SpotifyClient {
  constructor(
    private readonly limiter = new Limiter(5, 60),
    private readonly getToken: (rejected?: string) => Promise<string> = accessToken,
  ) {}

  async call<T>(path: string, o: Call = {}): Promise<T> {
    const url = new URL(API + path);
    for (const [k, v] of Object.entries(o.query ?? {})) if (v !== undefined) url.searchParams.set(k, String(v));
    await this.checkQuota();
    let rejected: string | undefined;
    for (let attempt = 0; ; attempt++) {
      const token = await this.getToken(rejected);
      let res: Response;
      try {
        res = await this.limiter.run(
          () =>
            fetch(url, {
              method: o.method ?? 'GET',
              headers: { Authorization: `Bearer ${token}`, ...(o.body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
              ...(o.body !== undefined ? { body: JSON.stringify(o.body) } : {}),
              ...(o.signal ? { signal: o.signal } : {}),
            }),
          o.signal,
        );
      } catch (e) {
        if (e instanceof AppError) throw e;
        if (o.signal?.aborted) throw new AppError('CANCELLED', 'Stopped.');
        if (attempt >= 3 || o.once) throw new AppError('OFFLINE', "Couldn't reach Spotify. Check your internet connection.");
        await sleep(600 * 2 ** attempt, o.signal);
        continue;
      }
      if (res.ok) {
        const text = await res.text();
        return (text ? JSON.parse(text) : undefined) as T;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string; reason?: string } };
      const reason = body.error?.reason ?? '';
      const message = body.error?.message ?? '';
      if (res.status === 401 && !rejected) {
        rejected = token;
        continue;
      }
      if (res.status === 429) {
        const wait = Math.max(1, Number(res.headers.get('Retry-After')) || 2 ** attempt) * 1000;
        if (reason === 'QUOTA_EXCEEDED') throw await this.quota(wait);
        if (wait > MAX_WAIT || attempt >= 5)
          throw new AppError('RATE_LIMITED', `Spotify asked Playlistr to slow down. Try again in ${waitText(wait)}.`, Date.now() + wait);
        this.limiter.pause(wait);
        continue;
      }
      if (res.status >= 500) {
        if (attempt >= 3 || o.once) throw new AppError('SPOTIFY_DOWN', 'Spotify is not answering right now. Try again in a minute.');
        await sleep(800 * 2 ** attempt, o.signal);
        continue;
      }
      throw failure(res.status, message);
    }
  }

  /** Every page of a list, fetched side by side once the first page says how long it is. */
  async all<T>(path: string, o: Call & { limit: number; pick?: (body: unknown) => Page<T>; onProgress?: (done: number, total: number) => void }): Promise<T[]> {
    const pick = o.pick ?? ((b: unknown) => b as Page<T>);
    const get = async (offset: number) =>
      pick(await this.call<unknown>(path, { ...o, query: { ...o.query, limit: o.limit, offset } }));
    const first = await get(0);
    const pages: T[][] = [first.items];
    let done = first.items.length;
    o.onProgress?.(done, first.total);
    const offsets: number[] = [];
    for (let at = o.limit; at < first.total; at += o.limit) offsets.push(at);
    await Promise.all(
      offsets.map(async (offset, i) => {
        const page = await get(offset);
        pages[i + 1] = page.items;
        done += page.items.length;
        o.onProgress?.(Math.min(done, first.total), first.total);
      }),
    );
    return pages.flat();
  }

  private async checkQuota(): Promise<void> {
    const until = await load('api.blockedUntil');
    if (!until) return;
    if (until > Date.now())
      throw new AppError('QUOTA', `Spotify has paused Playlistr for a while. Try again in ${waitText(until - Date.now())}.`, until);
    await remove('api.blockedUntil');
  }

  private async quota(wait: number): Promise<AppError> {
    const until = Date.now() + wait;
    await save('api.blockedUntil', until);
    return new AppError('QUOTA', `Spotify has paused Playlistr for a while. Try again in ${waitText(wait)}.`, until);
  }
}

function failure(status: number, message: string): AppError {
  if (status === 401) return new AppError('SIGNED_OUT', 'Your Spotify sign-in ran out. Connect again to carry on.');
  if (status === 403) {
    if (/scope/i.test(message)) return new AppError('MISSING_SCOPE', 'Playlistr needs one more permission from Spotify for this.');
    if (/registered|allowlist|developer dashboard|not have access to this app/i.test(message))
      return new AppError('NOT_INVITED', "Spotify hasn't opened Playlistr to your account yet.");
    return new AppError('FORBIDDEN', message || 'Spotify does not allow that.');
  }
  if (status === 404) return new AppError('NOT_FOUND', "Spotify can't find that.");
  return new AppError('UNKNOWN', message || `Spotify answered with an error (${status}).`);
}
