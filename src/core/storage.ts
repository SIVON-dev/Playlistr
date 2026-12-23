/** Typed chrome.storage.local, so every key and its shape is listed in one place. */
import type { SavedSetup, SavedDraft, Settings } from '@/types';

export interface Stored {
  'auth.refresh': { token: string; scopes: string[]; since: number };
  'auth.user': { id: string; name: string };
  settings: Settings;
  draft: SavedDraft;
  setups: SavedSetup[];
  'api.blockedUntil': number;
}

export async function load<K extends keyof Stored>(key: K): Promise<Stored[K] | undefined> {
  return (await chrome.storage.local.get(key))[key] as Stored[K] | undefined;
}

export async function save<K extends keyof Stored>(key: K, value: Stored[K]): Promise<void> {
  await chrome.storage.local.set({ [key]: value });
}

export async function remove(...keys: (keyof Stored)[]): Promise<void> {
  await chrome.storage.local.remove(keys);
}

/** Disconnecting erases everything Playlistr knows about the account, straight away. */
export async function eraseAll(): Promise<void> {
  await chrome.storage.local.clear();
  await chrome.storage.session?.clear?.();
}

export function onChange<K extends keyof Stored>(key: K, fn: (value: Stored[K] | undefined) => void): () => void {
  const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
    if (area === 'local' && key in changes) fn(changes[key]!.newValue as Stored[K] | undefined);
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
