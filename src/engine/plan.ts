/**
 * Sorting: songs with a genre in, a handful of named playlists out. Plain rules, no randomness, so the same library
 * always gives the same playlists and every placement can be explained.
 *
 *  1. One playlist per broad genre.
 *  2. A genre too small for a playlist of its own joins its closest sibling (Metal into Rock). Without a sibling, a
 *     dozen or so songs still get a small playlist if they would only be guesses anywhere else (Latin among rock).
 *     Fewer than that go to the playlist that suits each artist best, marked as unsure when it's a guess.
 *  3. A language with enough songs inside a genre gets its own playlist next to it: "Greek Hip-Hop" beside "Hip-Hop".
 *  4. Asked for a number of playlists, the closest pair merges or the clearest split is made until the number is right.
 */
import type { Genre, Plan, Playlist, Rule, Track } from '@/types';
import { FAMILIES, SIBLINGS, STYLES, kin } from './kin';
import { HOME, NAMED_BY_LANGUAGE, WORDLESS, languageName } from './language';

export interface Song {
  track: Track;
  genre: Genre;
}

export interface PlanOptions {
  /** Exact number of playlists, or null to let Playlistr decide. */
  count: number | null;
  languages: boolean;
}

interface Node {
  /** Broad genres in this playlist, biggest first once named. */
  fams: Set<number>;
  songs: Song[];
  lang?: string;
  style?: number;
  /** Small, but too unlike everything else to share a playlist. */
  odd?: boolean;
}

/** Fewest songs worth a playlist: about 2.5% of the library, between 8 and 30, less for short lists. */
export function minSize(n: number): number {
  if (n < 80) return Math.max(3, Math.round(n * 0.1));
  return Math.min(30, Math.max(8, Math.round(n * 0.025)));
}

/** Most playlists to make without being asked: 10, plus one per 500 songs, at most 16. */
export function maxPlaylists(n: number): number {
  return Math.min(16, 10 + Math.floor(n / 500));
}

/** A song that suits a playlist less than this is there as a guess, and gets marked. */
const GUESS = 0.5;

/** Siblings need more songs to stand apart than strangers do: 1.5 playlists' worth for Metal and Punk, 2 for Rock and Alternative. */
const standApart = (kinship: number) => 1.5 + (kinship - SIBLINGS) * 2.5;

const famOf = (s: Song) => s.genre.fam;

/** A broad genre in a playlist and how far it stands for the whole: fully from half the songs up, less below that. */
type Part = [fam: number, weight: number];

function parts(n: Node): Part[] {
  const c = counts(n);
  const total = c.reduce((t, [, v]) => t + v, 0);
  return total ? c.map(([f, v]) => [f, Math.min(1, (2 * v) / total)]) : [...n.fams].map((f) => [f, 1]);
}

/** How well a song suits a playlist, from its lead genre and its runner-up. */
function affinity(g: Genre, of: Part[]): number {
  let best = 0;
  for (const [f, weight] of of) {
    const lead = kin(g.fam, f);
    const second = g.fam2 >= 0 ? kin(g.fam2, f) * (0.35 + 0.6 * Math.min(1, (1 - g.share) * 1.6)) : 0;
    best = Math.max(best, weight * Math.max(lead, second));
  }
  return best;
}

/** The playlist that suits these songs best and how well it does, 0 to 1. Songs of one artist are asked about together. */
function bestHome(group: Song[], nodes: Node[], of: Map<Node, Part[]>): { node: Node; fit: number } {
  let node = nodes[0]!;
  let score = -1;
  let fit = 0;
  const known = group.some((s) => s.genre.fam >= 0);
  for (const n of nodes) {
    if (n.lang && group.some((s) => s.genre.lang !== n.lang)) continue;
    const suits = group.reduce((sum, s) => sum + affinity(s.genre, of.get(n)!), 0) / group.length + (n.lang ? 0.25 : 0);
    // Nothing known at all: the biggest playlist is the likeliest home.
    const v = suits + (n.songs.length / 1e6) * (known ? 1 : 1000);
    if (v > score) {
      score = v;
      node = n;
      fit = suits;
    }
  }
  return { node, fit };
}

function byArtist(songs: Song[]): Song[][] {
  const m = new Map<string, Song[]>();
  for (const s of songs) {
    const who = s.track.artists[0]?.id || s.track.artists[0]?.name || s.track.id;
    (m.get(who) ?? m.set(who, []).get(who)!).push(s);
  }
  return [...m.values()];
}

function byGenre(songs: Song[]): Node[] {
  const nodes = new Map<number, Node>();
  for (const s of songs) {
    const f = famOf(s);
    if (f < 0) continue;
    (nodes.get(f) ?? nodes.set(f, { fams: new Set([f]), songs: [] }).get(f)!).songs.push(s);
  }
  return [...nodes.values()].sort(bySize);
}

const bySize = (a: Node, b: Node) => b.songs.length - a.songs.length || Math.min(...a.fams) - Math.min(...b.fams);

/** Closeness of two playlists: how near their biggest genres are, so a merged Rock & Metal still counts as rock. */
function nodeKin(a: Node, b: Node): number {
  return kin(lead(a), lead(b));
}

function lead(n: Node): number {
  const c = counts(n);
  return c[0]?.[0] ?? [...n.fams][0]!;
}

function counts(n: Node): [number, number][] {
  const m = new Map<number, number>();
  for (const s of n.songs) if (n.fams.has(famOf(s))) m.set(famOf(s), (m.get(famOf(s)) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
}

function merge(into: Node, from: Node): void {
  into.songs.push(...from.songs);
  for (const f of from.fams) into.fams.add(f);
}

function drop(nodes: Node[], n: Node): void {
  nodes.splice(nodes.indexOf(n), 1);
}

export function makePlan(songs: Song[], opts: PlanOptions): Plan {
  if (!songs.length) return { playlists: [], leftOut: [], unsure: [] };
  const n = songs.length;
  const exact = opts.count;
  const min = exact ? Math.max(2, Math.round(minSize(n) / 3)) : minSize(n);
  const cap = exact ?? maxPlaylists(n);
  const nodes = byGenre(songs);
  const homeless: Song[] = songs.filter((s) => famOf(s) < 0);

  // Too small to stand alone: join the closest sibling, else each song finds its own home.
  for (;;) {
    let found: { node: Node; into: Node | null } | null = null;
    for (const x of [...nodes].reverse()) {
      if (x.odd) continue;
      const sibling = nodes
        .filter((y) => y !== x && nodeKin(y, x) >= SIBLINGS)
        .sort((a, b) => nodeKin(b, x) - nodeKin(a, x) || bySize(a, b))[0];
      const bar = !sibling || exact || bySize(sibling, x) > 0 ? min : min * standApart(nodeKin(sibling, x));
      if (x.songs.length < bar) {
        found = { node: x, into: sibling ?? null };
        break;
      }
    }
    if (!found || nodes.length === 1) break;
    if (!found.into && !exact && found.node.songs.length >= Math.max(4, min / 3) && isStranger(found.node, nodes)) {
      found.node.odd = true;
      continue;
    }
    drop(nodes, found.node);
    if (found.into) merge(found.into, found.node);
    else homeless.push(...found.node.songs);
    nodes.sort(bySize);
  }

  // Over the limit: siblings share first, then the smallest genre is set aside. With an exact number, strangers may
  // have to share too; a handful of songs is still spread to where each fits rather than dumped in one place.
  while (nodes.length > cap) {
    const pair = closestPair(nodes, exact ? 0 : SIBLINGS);
    const small = pair?.[1] ?? nodes[nodes.length - 1]!;
    drop(nodes, small);
    if (pair && (nodeKin(pair[0], small) >= SIBLINGS || small.songs.length >= minSize(n))) merge(pair[0], small);
    else homeless.push(...small.songs);
    nodes.sort(bySize);
  }

  if (!nodes.length) nodes.push({ fams: new Set(), songs: [] });
  const unsure = new Set<string>();

  if (opts.languages) splitLanguages(nodes, min, cap);
  if (exact) splitToCount(nodes, exact);

  const open = nodes.filter((x) => x.style === undefined);
  const made = new Map(open.map((x) => [x, parts(x)]));
  for (const group of byArtist(homeless)) {
    const { node, fit } = bestHome(group, open, made);
    node.songs.push(...group);
    if (fit < GUESS) for (const s of group) unsure.add(s.track.id);
  }
  for (const s of songs) if (s.genre.sure <= 1) unsure.add(s.track.id);

  return { playlists: finish(nodes, songs), leftOut: [], unsure: [...unsure] };
}

/** Whether these songs would only be guesses in every other playlist. */
function isStranger(n: Node, nodes: Node[]): boolean {
  const others = nodes.filter((x) => x !== n);
  const of = new Map(others.map((x) => [x, parts(x)]));
  return n.songs.reduce((sum, s) => sum + bestHome([s], others, of).fit, 0) / n.songs.length < GUESS;
}

/** The two playlists that lose least by sharing: few songs in the smaller one, and close genres. */
function closestPair(nodes: Node[], floor: number): [Node, Node] | null {
  let best: [Node, Node] | null = null;
  let least = Infinity;
  for (let i = 0; i < nodes.length; i++)
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]!;
      const b = nodes[j]!;
      const k = nodeKin(a, b);
      const loss = (1 - k) * b.songs.length;
      if (k >= floor && loss < least) {
        least = loss;
        best = [a, b];
      }
    }
  return best;
}

function languageGroups(n: Node): [string, Song[]][] {
  const groups = new Map<string, Song[]>();
  for (const s of n.songs) {
    const l = s.genre.lang;
    if (!l || l === 'en' || !languageName(l)) continue;
    const fam = FAMILIES[famOf(s)]?.id ?? '';
    if (WORDLESS.has(fam) || HOME[fam]?.includes(l)) continue;
    (groups.get(l) ?? groups.set(l, []).get(l)!).push(s);
  }
  return [...groups].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}

/** World music is really many languages, so there the split needs nothing left behind. */
const wholeAllowed = (n: Node) => n.fams.size === 1 && NAMED_BY_LANGUAGE.has(FAMILIES[lead(n)]?.id ?? '');

function splitLanguages(nodes: Node[], min: number, cap: number): void {
  const options: { node: Node; lang: string; songs: Song[] }[] = [];
  for (const node of nodes)
    for (const [lang, songs] of languageGroups(node)) if (songs.length >= min) options.push({ node, lang, songs });
  options.sort((a, b) => b.songs.length - a.songs.length);
  for (const o of options) {
    const rest = o.node.songs.length - o.songs.length;
    if (rest < min) {
      // Nearly all of it is one language: the whole playlist is named for it.
      if (o.songs.length >= 0.85 * o.node.songs.length || wholeAllowed(o.node)) o.node.lang = o.lang;
      continue;
    }
    if (nodes.length >= cap) break;
    take(nodes, o.node, o.songs, { lang: o.lang });
  }
  nodes.sort(bySize);
}

function take(nodes: Node[], from: Node, songs: Song[], extra: Partial<Node>): void {
  const gone = new Set(songs);
  from.songs = from.songs.filter((s) => !gone.has(s));
  const fams = new Set(songs.map(famOf).filter((f) => f >= 0));
  nodes.push({ fams, songs, ...(from.lang ? { lang: from.lang } : {}), ...extra });
}

/** More playlists than genres: undo a merge, else pull out the biggest clear sub-genre or language. */
function splitToCount(nodes: Node[], k: number): void {
  while (nodes.length < k) {
    let best: { node: Node; songs: Song[]; extra: Partial<Node>; score: number } | null = null;
    const offer = (node: Node, songs: Song[], extra: Partial<Node>, bonus: number) => {
      const small = Math.min(songs.length, node.songs.length - songs.length);
      if (small < 3) return;
      const score = small * bonus;
      if (!best || score > best.score) best = { node, songs, extra, score };
    };
    for (const node of nodes) {
      const c = counts(node);
      if (c.length > 1) for (const [f] of c.slice(1)) offer(node, node.songs.filter((s) => famOf(s) === f), {}, 2.5);
      if (!node.lang) for (const [lang, songs] of languageGroups(node)) offer(node, songs, { lang }, 1.6);
      if (node.style === undefined)
        for (const [style, songs] of styleGroups(node)) offer(node, songs, { style }, 1);
    }
    if (!best) break;
    const b = best as { node: Node; songs: Song[]; extra: Partial<Node> };
    take(nodes, b.node, b.songs, b.extra);
    for (const f of [...b.node.fams]) if (!b.node.songs.some((s) => famOf(s) === f)) b.node.fams.delete(f);
    nodes.sort(bySize);
  }
}

export function styleGroups(n: { songs: Song[] }): [number, Song[]][] {
  const m = new Map<number, Song[]>();
  for (const s of n.songs) if (s.genre.style >= 0) (m.get(s.genre.style) ?? m.set(s.genre.style, []).get(s.genre.style)!).push(s);
  return [...m].sort((a, b) => b[1].length - a[1].length || a[0] - b[0]);
}

/** Its broad genres with the biggest first, and the language or sub-genre it was made for. */
const ruleOf = (n: Node): Rule => ({
  ...(n.fams.size ? { fams: [...new Set([...counts(n).map(([f]) => f), ...n.fams])] } : {}),
  ...(n.lang ? { langs: [n.lang] } : {}),
  ...(n.style !== undefined ? { styles: [n.style] } : {}),
});

/** Genres that make up at least a sixth of a playlist are in its name, two at most. */
export function nameFor(genres: Genre[], rule: Rule): { name: string; emoji: string } {
  const c = new Map<number, number>();
  for (const g of genres) if (g.fam >= 0 && (!rule.fams || rule.fams.includes(g.fam))) c.set(g.fam, (c.get(g.fam) ?? 0) + 1);
  const total = [...c.values()].reduce((a, b) => a + b, 0) || 1;
  const main = [...c]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .filter(([, v]) => v / total >= 1 / 6)
    .map(([f]) => f);
  if (!main.length && rule.fams?.length) main.push(rule.fams[0]!);
  const first = FAMILIES[main[0] ?? -1];
  const lang = rule.langs?.length === 1 ? languageName(rule.langs[0]!) : '';
  if (rule.styles?.length === 1) {
    const style = STYLES[rule.styles[0]!]!;
    return { name: lang ? `${lang} ${style}` : style, emoji: first?.emoji ?? '🎵' };
  }
  if (!first) return { name: lang || 'Everything', emoji: '🎵' };
  if (NAMED_BY_LANGUAGE.has(first.id) && lang) return { name: lang, emoji: first.emoji };
  const second = FAMILIES[main[1] ?? -1];
  // "R&B & Soul & Funk" reads badly: two-part names keep their first word when joined.
  const short = (f: Family2) => f.name.replace(/ & .*$/, (m) => (f.id === 'rnb' ? m : ''));
  const base = second && main.length <= 3 ? `${short(first)} & ${short(second)}` : first.name;
  return { name: lang ? `${lang} ${base}` : base, emoji: first.emoji };
}
type Family2 = (typeof FAMILIES)[number];

export function uniqueName(name: string, taken: Iterable<string>): string {
  const used = new Set([...taken].map((t) => t.toLowerCase()));
  if (!used.has(name.toLowerCase())) return name;
  for (let i = 2; ; i++) if (!used.has(`${name} ${i}`.toLowerCase())) return `${name} ${i}`;
}

function finish(nodes: Node[], songs: Song[]): Playlist[] {
  const order = new Map(songs.map((s, i) => [s.track.id, i]));
  const names: string[] = [];
  return nodes
    .filter((n) => n.songs.length)
    .sort(bySize)
    .map((n, i) => {
      const rule = ruleOf(n);
      const { name, emoji } = nameFor(n.songs.map((s) => s.genre), rule);
      const unique = uniqueName(name, names);
      names.push(unique);
      return {
        key: `p${i + 1}`,
        name: unique,
        emoji,
        rules: [rule],
        songs: n.songs.map((s) => s.track.id).sort((a, b) => order.get(a)! - order.get(b)!),
      };
    });
}

function fits(g: Genre, year: number | undefined, r: Rule): boolean {
  return (
    (!r.fams || r.fams.includes(g.fam)) &&
    (!r.langs || r.langs.includes(g.lang)) &&
    (!r.styles || r.styles.includes(g.style)) &&
    (r.from === undefined || (year !== undefined && year >= r.from)) &&
    (r.to === undefined || (year !== undefined && year <= r.to))
  );
}

const strictness = (r: Rule) => (r.styles ? 4 : 0) + (r.langs ? 2 : 0) + (r.from !== undefined || r.to !== undefined ? 2 : 0) + (r.fams ? 1 / (r.fams.length + 1) : 0);

/** Where one new song goes among existing playlists: your own rules, then the closest matching rule, then the best guess. */
export function placeSong(
  s: Song,
  playlists: { key: string; rules: Rule[]; songs?: string[] }[],
  artistRules: Record<string, string>,
): { key: string; sure: boolean } | null {
  for (const a of s.track.artists) {
    const key = artistRules[a.id || a.name];
    if (key && playlists.some((p) => p.key === key)) return { key, sure: true };
  }
  let best: string | null = null;
  let score = 0;
  for (const p of playlists)
    for (const r of p.rules)
      if ((r.fams || r.langs || r.styles) && fits(s.genre, s.track.album.year, r) && strictness(r) > score) {
        score = strictness(r);
        best = p.key;
      }
  if (best) return { key: best, sure: s.genre.sure >= 2 };
  if (s.genre.fam < 0) return null;
  let near: string | null = null;
  let fit = 0.3;
  for (const p of playlists)
    for (const r of p.rules) {
      if (!r.fams || (r.langs && !r.langs.includes(s.genre.lang)) || r.styles) continue;
      const v = affinity(s.genre, r.fams.map((f, i) => [f, i ? 0.5 : 1]));
      if (v > fit) {
        fit = v;
        near = p.key;
      }
    }
  return near ? { key: near, sure: false } : null;
}
