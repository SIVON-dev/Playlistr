import { AppError } from './errors';

export const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(new AppError('CANCELLED', 'Stopped.'));
    const t = setTimeout(() => {
      signal?.removeEventListener('abort', stop);
      resolve();
    }, ms);
    const stop = () => {
      clearTimeout(t);
      reject(new AppError('CANCELLED', 'Stopped.'));
    };
    signal?.addEventListener('abort', stop, { once: true });
  });

/** At most `slots` requests at once, spaced out, and everyone waits together when Spotify asks for a pause. */
export class Limiter {
  private active = 0;
  private queue: (() => void)[] = [];
  private nextAt = 0;
  private pausedUntil = 0;

  constructor(
    private readonly slots: number,
    private readonly gapMs: number,
  ) {}

  pause(ms: number): void {
    this.pausedUntil = Math.max(this.pausedUntil, Date.now() + ms);
  }

  async run<T>(fn: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    if (this.active >= this.slots) await new Promise<void>((r) => this.queue.push(r));
    this.active++;
    try {
      for (;;) {
        const now = Date.now();
        const wait = Math.max(this.nextAt, this.pausedUntil) - now;
        if (wait <= 0) break;
        await sleep(wait, signal);
      }
      if (signal?.aborted) throw new AppError('CANCELLED', 'Stopped.');
      this.nextAt = Date.now() + this.gapMs;
      return await fn();
    } finally {
      this.active--;
      this.queue.shift()?.();
    }
  }
}
