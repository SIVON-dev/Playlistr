/** Ways to split one playlist in two: by sub-genre, language or decade, whichever its songs actually offer. */
import type { Rule } from '@/types';
import type { PullOut } from './edit';
import { FAMILIES, STYLES } from './kin';
import { HOME, languageName } from './language';
import type { Song } from './plan';

export interface SplitGroup {
  kind: 'style' | 'language' | 'decade';
  options: PullOut[];
}

export function splitOptions(songs: Song[], playlist: { name: string; rules: Rule[] }): SplitGroup[] {
  const n = songs.length;
  const least = Math.max(4, Math.ceil(n * 0.03));
  const most = n * 0.85;
  const groups = <K,>(key: (s: Song) => K | null) => {
    const m = new Map<K, Song[]>();
    for (const s of songs) {
      const k = key(s);
      if (k !== null) (m.get(k) ?? m.set(k, []).get(k)!).push(s);
    }
    return [...m].filter(([, v]) => v.length >= least && v.length <= most).sort((a, b) => b[1].length - a[1].length);
  };
  const base = playlist.rules.length === 1 ? playlist.rules[0]! : {};
  const ids = (v: Song[]) => v.map((s) => s.track.id);
  const mainFam = (v: Song[]) => {
    const c = new Map<number, number>();
    for (const s of v) if (s.genre.fam >= 0) c.set(s.genre.fam, (c.get(s.genre.fam) ?? 0) + 1);
    return [...c].sort((a, b) => b[1] - a[1])[0]?.[0];
  };
  const plain = playlist.name.toLowerCase();

  const style = groups((s) => (s.genre.style >= 0 ? s.genre.style : null))
    // "Rock" inside Rock is no split at all.
    .filter(([k]) => STYLES[k]!.toLowerCase() !== plain && !base.styles?.includes(k))
    .map(([k, v]): PullOut => {
      const fam = mainFam(v);
      return { label: STYLES[k]!, name: STYLES[k]!, rule: { ...base, ...(fam !== undefined ? { fams: [fam] } : {}), styles: [k] }, ids: ids(v) };
    });
  const language = groups((s) => {
    const l = s.genre.lang;
    const fam = FAMILIES[s.genre.fam]?.id ?? '';
    return l && l !== 'en' && languageName(l) && !HOME[fam]?.includes(l) && !base.langs?.includes(l) ? l : null;
  }).map(([k, v]): PullOut => ({ label: languageName(k), name: `${languageName(k)} ${playlist.name}`, rule: { ...base, langs: [k] }, ids: ids(v) }));
  const decade = groups((s) => (s.track.album.year ? Math.floor(s.track.album.year / 10) * 10 : null))
    .sort((a, b) => a[0] - b[0])
    .map(([k, v]): PullOut => ({ label: `${k}s`, name: `${k}s ${playlist.name}`, rule: { ...base, from: k, to: k + 9 }, ids: ids(v) }));

  const all: SplitGroup[] = [
    { kind: 'style', options: style },
    { kind: 'language', options: language },
    { kind: 'decade', options: decade },
  ];
  return all.filter((g) => g.options.length);
}

/** The few most useful splits: the two biggest sub-genres, the biggest language, the biggest decade. */
export function bestSplits(groups: SplitGroup[]): PullOut[] {
  const of = (k: SplitGroup['kind']) => groups.find((g) => g.kind === k)?.options ?? [];
  const biggest = (o: PullOut[], n: number) => [...o].sort((a, b) => b.ids.length - a.ids.length).slice(0, n);
  return [...biggest(of('style'), 2), ...biggest(of('language'), 1), ...biggest(of('decade'), 1)];
}
