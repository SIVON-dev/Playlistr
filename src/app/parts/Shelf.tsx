/**
 * The library as a record shelf. Every song is a spine, every playlist a section behind its divider tab, and songs
 * Playlistr only guessed at stick out until you've looked at them. Sections are buttons and drop targets; the spines are
 * one canvas behind them, so when songs change place you see them slide there.
 */
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import type { Playlist } from '@/types';

const PITCH = 4;
const WIDTH = 3;
const PAD = 5;
const MOVE_MS = 620;

interface Spine {
  x: number;
  base: number;
  h: number;
  tone: number;
  out: boolean;
}

function hash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h ^ (h >>> 13)) >>> 0;
}

/** Which songs get a spine when there isn't room for all: an even sample, with guesses in their true proportion (at least one). */
function visible(songs: string[], unsure: Set<string>, room: number): string[] {
  if (songs.length <= room) return songs;
  const even = (from: string[], n: number) => Array.from({ length: n }, (_, i) => from[Math.floor((i * from.length) / n)]!);
  const guesses = songs.filter((id) => unsure.has(id));
  const amber = guesses.length ? Math.max(1, Math.round((room * guesses.length) / songs.length)) : 0;
  const pick = new Set([...even(guesses, amber), ...even(songs.filter((id) => !unsure.has(id)), room - amber)]);
  return songs.filter((id) => pick.has(id));
}

/** Words stay whole, so "K-Pop" never breaks after its hyphen. */
const keepWords = (name: string) => name.split(' ').flatMap((w, i) => [i ? ' ' : '', <span key={i} class="word">{w}</span>]);

interface ShelfProps {
  playlists: Playlist[];
  unsure: Set<string>;
  open: string;
  onOpen: (key: string) => void;
  onDrop: (key: string) => void;
}

export function Shelf({ playlists, unsure, open, onOpen, onDrop }: ShelfProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef(new Map<string, Spine>());
  /** Where every song stood last time, drawn or not, so a song that gets a spine only now still arrives from its old place. */
  const stood = useRef(new Map<string, { x: number; base: number }>());
  const frame = useRef(0);

  const layout = (animate: boolean) => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const W = el.clientWidth;
    const H = el.clientHeight;
    // Many playlists make several rows. The shelf stays in view while you scroll only as long as it leaves room for songs.
    el.closest('.stick')?.classList.toggle('tall', H > innerHeight * 0.42);
    const dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      animate = false;
    }
    const target = new Map<string, Spine>();
    const standing = new Map<string, { x: number; base: number }>();
    for (const bin of el.querySelectorAll<HTMLElement>('[data-bin]')) {
      const p = playlists.find((x) => x.key === bin.dataset['bin']);
      const slot = bin.querySelector<HTMLElement>('.slot');
      if (!p || !slot) continue;
      const left = bin.offsetLeft + PAD;
      const base = bin.offsetTop + slot.offsetTop + slot.offsetHeight;
      const full = slot.offsetHeight;
      const here = { x: left + slot.offsetWidth / 2, base };
      for (const id of p.songs) standing.set(id, here);
      const room = Math.max(1, Math.floor((slot.offsetWidth - PAD * 2 + (PITCH - WIDTH)) / PITCH));
      visible(p.songs, unsure, room).forEach((id, i) => {
        const n = hash(id);
        const out = unsure.has(id);
        target.set(id, { x: left + i * PITCH, base, h: out ? full * 0.96 : full * (0.56 + ((n % 100) / 100) * 0.18), tone: (n >>> 8) % 4, out });
        const before = stood.current.get(id);
        if (before && !shown.current.has(id)) shown.current.set(id, { ...before, h: 0, tone: (n >>> 8) % 4, out });
      });
    }
    stood.current = standing;
    draw(cv, dpr, shown.current, target, animate);
  };

  const draw = (cv: HTMLCanvasElement, dpr: number, from: Map<string, Spine>, to: Map<string, Spine>, animate: boolean) => {
    cancelAnimationFrame(frame.current);
    const css = getComputedStyle(cv);
    const tones = [1, 2, 3, 4].map((i) => css.getPropertyValue(`--spine-${i}`).trim());
    const flag = css.getPropertyValue('--flag').trim();
    const ctx = cv.getContext('2d')!;
    const began = performance.now();
    const still = !animate || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = new Map(from);
    const paint = (now: number) => {
      const t = still ? 1 : Math.min(1, (now - began) / MOVE_MS);
      const e = 1 - (1 - t) ** 3;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      const live = new Map<string, Spine>();
      for (const [id, b] of to) {
        const a = start.get(id) ?? { ...b, h: 0 };
        // Songs that change shelf row lift over instead of cutting through the divider tabs.
        const s = { x: a.x + (b.x - a.x) * e, base: a.base + (b.base - a.base) * e, h: a.h + (b.h - a.h) * e, tone: b.tone, out: b.out };
        live.set(id, s);
        ctx.fillStyle = b.out ? flag : tones[b.tone]!;
        ctx.fillRect(s.x, s.base - s.h, WIDTH, s.h);
      }
      shown.current = live;
      if (t < 1) frame.current = requestAnimationFrame(paint);
    };
    paint(began);
  };

  useLayoutEffect(() => layout(true), [playlists, unsure]);
  // On a narrow window the shelf scrolls sideways: bring the open playlist's tab into view.
  useEffect(() => {
    const row = box.current?.parentElement;
    const tab = box.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    const left = tab.offsetLeft - 24;
    const right = tab.offsetLeft + tab.offsetWidth + 24;
    if (left < row.scrollLeft) row.scrollLeft = left;
    else if (right > row.scrollLeft + row.clientWidth) row.scrollLeft = right - row.clientWidth;
  }, [open, playlists]);
  useEffect(() => {
    const again = () => layout(false);
    const watch = new ResizeObserver(again);
    watch.observe(box.current!);
    const dark = matchMedia('(prefers-color-scheme: dark)');
    dark.addEventListener('change', again);
    const theme = new MutationObserver(again);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    void document.fonts?.ready.then(again);
    return () => {
      watch.disconnect();
      dark.removeEventListener('change', again);
      theme.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [playlists, unsure]);

  return (
    <div class="shelfrow">
      <div class="shelf" ref={box}>
        <canvas ref={canvas} aria-hidden="true" />
        {playlists.map((p) => {
          const guesses = p.songs.reduce((n, id) => n + (unsure.has(id) ? 1 : 0), 0);
          return (
            <button
              key={p.key}
              type="button"
              class="bin"
              data-bin={p.key}
              style={{ flexGrow: Math.max(1, p.songs.length) }}
              aria-pressed={open === p.key}
              onClick={() => onOpen(p.key)}
              onDragOver={(e) => {
                if (!e.dataTransfer?.types.includes('text/playlistr')) return;
                e.preventDefault();
                e.currentTarget.classList.add('over');
              }}
              onDragLeave={(e) => e.currentTarget.classList.remove('over')}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove('over');
                onDrop(p.key);
              }}
            >
              <span class="tab">
                <span class="tabname">{keepWords(p.name)}</span>
                <span class="tabcount">
                  {p.songs.length}
                  <span class="sr">{` songs${guesses ? `, ${guesses} to check` : ''}`}</span>
                </span>
              </span>
              <span class="slot" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** The same shelf before sorting: spines arrive as songs are read, or stand in for them on the start screen. */
export function LooseShelf({ filled }: { filled: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvas.current!;
    const paint = () => {
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      const css = getComputedStyle(cv);
      const tones = [1, 2, 3, 4].map((i) => css.getPropertyValue(`--spine-${i}`).trim());
      const ctx = cv.getContext('2d')!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const n = Math.floor((W * Math.min(1, filled)) / PITCH);
      for (let i = 0; i < n; i++) {
        const r = hash(`loose${i}`);
        const h = H * (0.5 + ((r % 100) / 100) * 0.42);
        ctx.fillStyle = tones[(r >>> 8) % 4]!;
        ctx.fillRect(i * PITCH, H - h, WIDTH, h);
      }
    };
    paint();
    const watch = new ResizeObserver(paint);
    watch.observe(cv);
    return () => watch.disconnect();
  }, [filled]);
  return (
    <div class="loose">
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
