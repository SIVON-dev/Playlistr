export type ErrorCode =
  | 'SIGNED_OUT' // no valid sign-in
  | 'SIGN_IN_CANCELLED'
  | 'SIGN_IN_FAILED'
  | 'NOT_INVITED' // Spotify refuses this account until the app is opened to everyone
  | 'MISSING_SCOPE'
  | 'QUOTA' // Spotify's longer-term limit for the app
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'OFFLINE'
  | 'SPOTIFY_DOWN'
  | 'BAD_FILE'
  | 'CANCELLED'
  | 'UNKNOWN';

export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly retryAt?: number,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function toAppError(e: unknown): AppError {
  if (e instanceof AppError) return e;
  if (e instanceof DOMException && e.name === 'AbortError') return new AppError('CANCELLED', 'Stopped.');
  return new AppError('UNKNOWN', e instanceof Error ? e.message : String(e));
}

export function waitText(ms: number): string {
  const min = Math.ceil(ms / 60_000);
  if (min <= 1) return 'about a minute';
  if (min < 90) return `about ${min} minutes`;
  const h = Math.round(min / 60);
  return h < 36 ? `about ${h} hours` : `about ${Math.round(h / 24)} days`;
}
