/** Every song's genre and language, from the atlas and from the song itself. */
import type { Atlas, Entry } from '@/atlas/atlas';
import { nameKey, titleKey } from '@/atlas/keys';
import type { Genre, Track } from '@/types';
import { FAM } from './kin';
import { scriptLanguage } from './language';
import type { Song } from './plan';

const GUEST = 0.35;

const CHRISTMAS =
  /\b(?:christmas\w*|x-?mas|santa claus|santa baby|santa's|santa tell me|(?:hey|dear|cool|secret|little|here comes|run,? run) santa|jingle bells?|sleigh ride|silent night|stille nacht|let it snow|winter wonderland|white christmas|carol of the bells|a-?caroling|o holy night|joy to the world|hark!? the herald|o come,? all ye|god rest ye|away in a manger|we three kings|good king wenceslas|ding dong merrily|(?:the )?twelve days of|auld lang syne|baby,? it's cold outside|most wonderful time of the year|look a lot like|(?:feliz )?navidad|(?:first|papa|joyeux|petit papa) no[eë]l|noël|deck the halls?|red-?nosed reindeer|frosty the snowman|little drummer boy|holly jolly|mistletoe|weihnacht\w*|o tannenbaum|jul(?:en|tid|sång\w*)|buon natale|bianco natale)\b|χριστο[υύ]γενν|κ[αά]λαντα|рождеств|новогод|новый год|クリスマス|크리스마스|圣诞|聖誕/iu;
const CLASSICAL =
  /\b(?:op\.? ?\d+|bwv ?\d+|k(?:v|\.) ?\d{2,}|hwv ?\d+|rv ?\d+|(?:symphony|concerto|sonata|quartet|prelude|étude|etude|nocturne|suite|partita|fugue|requiem|mazurka|impromptu)\b.*\b(?:no\.? ?\d+|in [a-g](?:[- ](?:sharp|flat))? (?:major|minor))|(?:allegro|adagio|andante|presto|larghetto|allegretto)\b)/i;
const SCREEN = /\b(?:original (?:motion picture|game|television|series|broadway|score)|soundtrack|film score|o\.?s\.?t\.?|music from the)\b/i;
const CHILL = /\b(?:lo-?fi|chillhop|sleep sounds|rain sounds|white noise|meditation|binaural)\b/i;
const CLUB = /\b(?:techno|house|trance|dnb|drum ?(?:&|and|n) ?bass|dubstep|hardstyle|phonk|rave|club|extended|festival) (?:mix|remix|edit|version)\b/i;

const UNKNOWN: Genre = { fam: -1, fam2: -1, share: 0, style: -1, lang: '', sure: 0, why: 'none' };

function lookUp(atlas: Atlas, id: string, name: string): { e: Entry; byId: boolean } | null {
  const own = atlas.artist(id);
  if (own && own.fam >= 0) return { e: own, byId: true };
  const named = atlas.name(nameKey(name));
  if (named && named.fam >= 0) {
    // Same name as a listed artist but another ID: often a second page of the same artist, sometimes a namesake.
    const e = id && named.taken ? { ...named, sure: 1 as const } : named;
    return { e: own?.lang && !e.lang ? { ...e, lang: own.lang } : e, byId: false };
  }
  return own ? { e: own, byId: true } : null;
}

export function classifyTrack(atlas: Atlas, t: Track): Genre {
  const hits = t.artists.slice(0, 5).map((a) => lookUp(atlas, a.id, a.name));
  const lead = hits[0] ?? null;
  const lang = languageOf(t, hits);
  const album = titleKey(t.album.name);
  const artist = nameKey(t.artists[0]?.name ?? '');

  // 1. This album or single is filed under another genre than the artist's usual one.
  // "F-1 Trillion: Long Bed" is still F-1 Trillion.
  const short = t.album.name.includes(':') ? titleKey(t.album.name.split(':')[0]!) : '';
  const special = atlas.album(artist, album) ?? atlas.album(artist, short) ?? atlas.album(artist, titleKey(t.name));
  const christmas = CHRISTMAS.test(t.name) || CHRISTMAS.test(t.album.name);
  if (special && !(christmas && special.fam !== FAM['xmas']))
    return { fam: special.fam, fam2: lead && lead.e.fam !== special.fam ? lead.e.fam : -1, share: 0.75, style: special.style, lang, sure: 3, why: 'album' };

  // 2. The artists on the song, the first one counting most.
  const g = fromArtists(hits);
  if (christmas) return { fam: FAM['xmas']!, fam2: g?.fam ?? FAM['pop']!, share: 0.6, style: -1, lang, sure: 3, why: 'title' };
  if (g) return { ...g, lang };

  // 3. Nobody knows the artist: the title and album can still give it away.
  const text = `${t.name} ${t.album.name}`;
  const byTitle = (id: string, sure: 1 | 2): Genre => ({ fam: FAM[id]!, fam2: -1, share: 0.6, style: -1, lang, sure, why: 'title' });
  if (CLASSICAL.test(t.name)) return byTitle('clas', 2);
  if (SCREEN.test(t.album.name)) return byTitle('ost', 2);
  if (CHILL.test(text)) return byTitle('amb', 1);
  if (CLUB.test(text)) return byTitle('elec', 1);
  return { ...UNKNOWN, lang };
}

function fromArtists(hits: ({ e: Entry; byId: boolean } | null)[]): Omit<Genre, 'lang'> | null {
  const score = new Map<number, number>();
  const add = (f: number, v: number) => f >= 0 && score.set(f, (score.get(f) ?? 0) + v);
  hits.forEach((h, i) => {
    if (!h || h.e.fam < 0) return;
    const w = (i === 0 ? 1 : GUEST / Math.sqrt(i)) * (h.e.sure === 1 ? 0.6 : 1);
    add(h.e.fam, w * h.e.share);
    if (h.e.fam2 >= 0) add(h.e.fam2, w * (1 - h.e.share) * 0.8);
  });
  if (!score.size) return null;
  const total = [...score.values()].reduce((a, b) => a + b, 0);
  const [first, second] = [...score].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const lead = hits[0]?.e.fam !== undefined && hits[0].e.fam >= 0 ? hits[0] : null;
  const from = lead?.e.fam === first![0] ? lead : hits.find((h) => h?.e.fam === first![0]) ?? null;
  const agreeing = hits.filter((h) => h?.e.fam === first![0]).length;
  const share = Math.min(1, first![1] / total);
  let sure: 0 | 1 | 2 | 3;
  if (lead) sure = lead.e.fam === first![0] ? lead.e.sure : 2;
  else sure = agreeing > 1 ? 2 : 1;
  return {
    fam: first![0],
    fam2: second?.[0] ?? -1,
    share,
    style: from?.e.style ?? -1,
    sure,
    why: !lead ? 'guest' : !lead.byId ? 'name' : lead.e.sure === 1 ? 'heard' : 'artist',
  };
}

function languageOf(t: Track, hits: ({ e: Entry } | null)[]): string {
  const leadLang = hits[0]?.e.lang ?? '';
  const written = scriptLanguage(t.name) || scriptLanguage(t.album.name);
  if (written) {
    // Chinese characters alone could be Japanese: the artist knows better.
    if (written === 'zh' && (leadLang === 'ja' || leadLang === 'ko')) return leadLang;
    return written;
  }
  return leadLang || scriptLanguage(t.artists[0]?.name ?? '') || (hits.slice(1).find((h) => h?.e.lang && h.e.lang !== 'en')?.e.lang ?? '');
}

/**
 * Artists no source knows: borrow the genre of what surrounds them in the person's own library, when most of an
 * unknown artist's album-mates and song partners agree.
 */
export function classify(atlas: Atlas, tracks: Track[]): Song[] {
  const songs = tracks.map((track) => ({ track, genre: classifyTrack(atlas, track) }));
  const partners = new Map<string, Map<number, number>>();
  const note = (who: string, fam: number, v: number) => {
    const m = partners.get(who) ?? partners.set(who, new Map()).get(who)!;
    m.set(fam, (m.get(fam) ?? 0) + v);
  };
  for (const s of songs) {
    if (s.genre.fam < 0 || s.genre.why === 'title') continue;
    for (const a of s.track.artists) note(a.id || a.name, s.genre.fam, 1);
  }
  for (const s of songs) {
    if (s.genre.fam >= 0) continue;
    const votes = new Map<number, number>();
    for (const a of s.track.artists) for (const [f, v] of partners.get(a.id || a.name) ?? []) votes.set(f, (votes.get(f) ?? 0) + v);
    const top = [...votes].sort((a, b) => b[1] - a[1])[0];
    if (top) s.genre = { ...s.genre, fam: top[0], share: 0.5, sure: 1, why: 'library' };
  }
  return songs;
}
