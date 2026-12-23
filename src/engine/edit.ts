/** Every change you can make to a plan by hand. Pure: each returns a new plan, so undo is just going back to the old one. */
import type { Plan, Playlist, Rule } from '@/types';
import { uniqueName } from './plan';

const nextKey = (plan: Plan) => `p${Math.max(0, ...plan.playlists.map((p) => Number(p.key.slice(1)) || 0)) + 1}`;

export function findSong(plan: Plan, id: string): Playlist | undefined {
  return plan.playlists.find((p) => p.songs.includes(id));
}

/** Songs you place yourself are no longer guesses. */
function settle(plan: Plan, ids: Set<string>): string[] {
  return plan.unsure.filter((id) => !ids.has(id));
}

export function moveSongs(plan: Plan, ids: string[], toKey: string): Plan {
  const set = new Set(ids);
  const target = plan.playlists.find((p) => p.key === toKey);
  if (!target || !ids.length) return plan;
  const already = new Set(target.songs);
  return {
    playlists: plan.playlists.map((p) =>
      p.key === toKey
        ? { ...p, songs: [...ids.filter((id) => !already.has(id)), ...p.songs] }
        : p.songs.some((id) => set.has(id))
          ? { ...p, songs: p.songs.filter((id) => !set.has(id)) }
          : p,
    ),
    leftOut: plan.leftOut.filter((id) => !set.has(id)),
    unsure: settle(plan, set),
  };
}

export function leaveOut(plan: Plan, ids: string[]): Plan {
  const set = new Set(ids);
  return {
    playlists: plan.playlists.map((p) => (p.songs.some((id) => set.has(id)) ? { ...p, songs: p.songs.filter((id) => !set.has(id)) } : p)),
    leftOut: [...ids.filter((id) => !plan.leftOut.includes(id)), ...plan.leftOut],
    unsure: settle(plan, set),
  };
}

/** "These are fine where they are." */
export function confirm(plan: Plan, ids: string[]): Plan {
  return { ...plan, unsure: settle(plan, new Set(ids)) };
}

export function rename(plan: Plan, key: string, name: string): Plan {
  const clean = name.replace(/\s+/g, ' ').trim().slice(0, 100);
  if (!clean) return plan;
  return { ...plan, playlists: plan.playlists.map((p) => (p.key === key ? { ...p, name: clean, named: true } : p)) };
}

export function addPlaylist(plan: Plan, name: string, ids: string[] = [], rules: Rule[] = [], emoji = '🎵'): { plan: Plan; key: string } {
  const key = nextKey(plan);
  const made: Playlist = { key, name: uniqueName(name.trim() || 'New playlist', plan.playlists.map((p) => p.name)), emoji, rules, songs: [] };
  const withNew = { ...plan, playlists: [...plan.playlists, made] };
  return { plan: ids.length ? moveSongs(withNew, ids, key) : withNew, key };
}

export function mergeInto(plan: Plan, fromKey: string, intoKey: string): Plan {
  const from = plan.playlists.find((p) => p.key === fromKey);
  if (!from || fromKey === intoKey || !plan.playlists.some((p) => p.key === intoKey)) return plan;
  return {
    ...plan,
    playlists: plan.playlists
      .filter((p) => p.key !== fromKey)
      .map((p) => (p.key === intoKey ? { ...p, rules: [...p.rules, ...from.rules], songs: [...p.songs, ...from.songs] } : p)),
  };
}

/** Delete a playlist. Its songs are left out, and can be put back. */
export function deletePlaylist(plan: Plan, key: string): Plan {
  const gone = plan.playlists.find((p) => p.key === key);
  if (!gone) return plan;
  return {
    playlists: plan.playlists.filter((p) => p.key !== key),
    leftOut: [...gone.songs, ...plan.leftOut],
    unsure: settle(plan, new Set(gone.songs)),
  };
}

export interface PullOut {
  label: string;
  name: string;
  rule: Rule;
  ids: string[];
}

/** Songs of a playlist matching a rule move to a playlist of their own, which keeps that rule for later songs. */
export function pullOut(plan: Plan, o: PullOut, emoji: string): { plan: Plan; key: string } {
  const unsure = new Set(plan.unsure);
  const r = addPlaylist(plan, o.name, o.ids, [o.rule], emoji);
  // Splitting is not checking: a guess stays a guess.
  return { key: r.key, plan: { ...r.plan, unsure: plan.unsure.filter((id) => unsure.has(id)) } };
}
