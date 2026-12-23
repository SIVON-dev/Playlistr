/** Everything the screens show, in one place, and a tiny way to subscribe to it. */
import { useLayoutEffect, useState } from 'preact/hooks';
import type { ErrorCode } from '@/core/errors';
import type { Song } from '@/engine/plan';
import type { PlaylistInfo } from '@/library/collect';
import type { ImportedList } from '@/library/files';
import type { NewSongs } from '@/sync/update';
import type { Plan, SavedDraft, SavedSetup, Settings, Source } from '@/types';

export type Tab = 'sort' | 'updates' | 'cleanup';
export type Stage = 'start' | 'reading' | 'board' | 'check' | 'creating' | 'done';

export interface Problem {
  code: ErrorCode;
  message: string;
}

export interface Toast {
  text: string;
  action?: { label: string; run: () => void };
}

export interface State {
  ready: boolean;
  user: { id: string; name: string } | null;
  settings: Settings;
  tab: Tab;
  stage: Stage;
  /** A sort left unfinished earlier. */
  draft: SavedDraft | null;
  playlists: PlaylistInfo[] | null;
  /** Lists found in a file, waiting for a choice. */
  imported: ImportedList[] | null;
  progress: { label: string; done: number; total: number } | null;
  problem: Problem | null;
  source: Source | null;
  skipped: number;
  songs: Map<string, Song>;
  plan: Plan | null;
  past: Plan[];
  future: Plan[];
  artistRules: Record<string, string>;
  count: number | null;
  languages: boolean;
  /** Edited by hand since the last automatic sort. */
  touched: boolean;
  /** The open playlist, or 'left-out'. */
  open: string;
  selected: Set<string>;
  query: string;
  created: SavedDraft['created'];
  setups: SavedSetup[];
  found: Record<string, NewSongs | 'looking' | Problem>;
  dialog: 'settings' | 'options' | null;
  toast: Toast | null;
}

export const initial: State = {
  ready: false,
  user: null,
  settings: { publicPlaylists: false, theme: 'system', emoji: true },
  tab: 'sort',
  stage: 'start',
  draft: null,
  playlists: null,
  imported: null,
  progress: null,
  problem: null,
  source: null,
  skipped: 0,
  songs: new Map(),
  plan: null,
  past: [],
  future: [],
  artistRules: {},
  count: null,
  languages: true,
  touched: false,
  open: '',
  selected: new Set(),
  query: '',
  created: undefined,
  setups: [],
  found: {},
  dialog: null,
  toast: null,
};

let state = initial;
const listeners = new Set<() => void>();

export const get = (): State => state;

export function set(patch: Partial<State> | ((s: State) => Partial<State>)): void {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  for (const l of [...listeners]) l();
}

export function useApp<T>(pick: (s: State) => T): T {
  const [value, update] = useState(() => pick(state));
  useLayoutEffect(() => {
    const check = () => update(() => pick(state));
    check();
    listeners.add(check);
    return () => void listeners.delete(check);
  }, []);
  return value;
}
