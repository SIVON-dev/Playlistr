/**
 * Songs from a file or pasted text, so Playlistr works without connecting Spotify and with any other music service.
 * Understands Spotify's own "Download your data" files, CSV exports (Exportify, TuneMyMusic, Soundiiz, Apple Music,
 * YouTube Music and friends) and plain lines like "Artist - Title". Everything is read on this computer.
 */
import { AppError } from '@/core/errors';
import type { Track } from '@/types';

export interface ImportedList {
  name: string;
  tracks: Track[];
}

let made = 0;
const ID = /(?:track[/:])([0-9A-Za-z]{22})/;

function song(title: string, artists: string[], album = '', link = '', extra: Partial<Track> = {}): Track | null {
  const name = title.trim();
  const who = artists.map((a) => a.trim()).filter(Boolean);
  if (!name || !who.length) return null;
  const id = ID.exec(link)?.[1];
  return {
    id: id ?? `file-${++made}`,
    ...(id ? { uri: `spotify:track:${id}` } : {}),
    name,
    artists: who.map((n) => ({ id: '', name: n })),
    album: { id: '', name: album.trim() },
    ms: 0,
    ...extra,
  };
}

function unique(tracks: (Track | null)[]): Track[] {
  const seen = new Set<string>();
  const out: Track[] = [];
  for (const t of tracks) {
    if (!t) continue;
    const key = t.uri ?? `${t.artists[0]!.name}\n${t.name}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out;
}

/** CSV with quotes, any of , ; or tab, and a byte-order mark. */
export function parseCsv(text: string): string[][] {
  const s = text.replace(/^\uFEFF/, '');
  const head = s.slice(0, s.indexOf('\n') + 1 || undefined);
  const sep = [',', ';', '\t'].map((c) => [c, head.split(c).length] as const).sort((a, b) => b[1] - a[1])[0]![0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && !cell) quoted = true;
    else if (c === sep) {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}

const COLUMNS = {
  title: ['track name', 'title', 'track', 'song', 'name', 'song name', 'track title'],
  artist: ['artist name(s)', 'artist name', 'artist', 'artists', 'artist name(s) ', 'track artist', 'artist names'],
  album: ['album name', 'album', 'release', 'album title'],
  link: ['track uri', 'spotify uri', 'uri', 'spotify - id', 'spotify id', 'track url', 'url', 'link', 'spotify url', 'track id', 'id'],
  list: ['playlist name', 'playlist'],
  added: ['added at', 'added date', 'date added', 'added'],
  year: ['release date', 'year', 'album release date'],
};

function fromCsv(rows: string[][], fallback: string): ImportedList[] {
  const head = rows[0]!.map((h) => h.trim().toLowerCase());
  const col = (names: string[]) => names.map((n) => head.indexOf(n)).find((i) => i >= 0) ?? -1;
  const c = { title: col(COLUMNS.title), artist: col(COLUMNS.artist), album: col(COLUMNS.album), link: col(COLUMNS.link), list: col(COLUMNS.list), added: col(COLUMNS.added), year: col(COLUMNS.year) };
  if (c.title < 0 || c.artist < 0) return [];
  const lists = new Map<string, (Track | null)[]>();
  for (const r of rows.slice(1)) {
    const at = (i: number) => (i >= 0 ? (r[i] ?? '') : '');
    const rawLink = at(c.link).trim();
    const link = /^[0-9A-Za-z]{22}$/.test(rawLink) ? `track:${rawLink}` : rawLink;
    const year = Number(/\d{4}/.exec(at(c.year))?.[0]);
    const added = Date.parse(at(c.added));
    const t = song(at(c.title), splitArtists(at(c.artist)), at(c.album), link, Number.isFinite(added) ? { added: new Date(added).toISOString() } : {});
    if (t && year > 1000) t.album.year = year;
    const name = at(c.list).trim() || fallback;
    (lists.get(name) ?? lists.set(name, []).get(name)!).push(t);
  }
  return [...lists].map(([name, t]) => ({ name, tracks: unique(t) }));
}

/** "Drake;21 Savage" and "Drake, 21 Savage" are two artists; "Tyler, The Creator" and "Earth, Wind & Fire" are one. */
export function splitArtists(text: string): string[] {
  if (/[;|]/.test(text)) return text.split(/\s*[;|]\s*/);
  if (/\\,/.test(text)) return text.split(/(?<!\\),\s*/).map((s) => s.replace(/\\,/g, ','));
  if (/^(?:tyler, the creator|earth, wind|crosby, stills|emerson, lake|peter, paul|blood, sweat|love, victor)/i.test(text)) return [text];
  return text.split(/,\s+(?!the\b|jr\b|sr\b|wind\b)/i);
}

interface ExportSong {
  artist?: string;
  album?: string;
  track?: string;
  uri?: string;
}
interface ExportPlaylist {
  name?: string;
  items?: { track?: { trackName?: string; artistName?: string; albumName?: string; trackUri?: string } | null; addedDate?: string }[];
}

function fromSpotifyExport(data: unknown): ImportedList[] {
  const d = data as { tracks?: ExportSong[]; playlists?: ExportPlaylist[] };
  if (Array.isArray(d.tracks))
    return [{ name: 'Liked Songs', tracks: unique(d.tracks.map((t) => song(t.track ?? '', [t.artist ?? ''], t.album, t.uri))) }];
  if (Array.isArray(d.playlists))
    return d.playlists.map((p) => ({
      name: p.name || 'Untitled playlist',
      tracks: unique((p.items ?? []).map((i) => (i.track ? song(i.track.trackName ?? '', [i.track.artistName ?? ''], i.track.albumName, i.track.trackUri, i.addedDate ? { added: `${i.addedDate}T00:00:00Z` } : {}) : null))),
    }));
  return [];
}

/** One song per line: "Artist - Title" or "Title by Artist". */
function fromLines(text: string, name: string): ImportedList[] {
  const tracks = text.split(/\r?\n/).map((raw) => {
    const line = raw.replace(/^\s*\d+[.)]\s+/, '').trim();
    if (!line) return null;
    const dash = /^(.+?)\s+[-–—]\s+(.+)$/.exec(line);
    if (dash) return song(dash[2]!, splitArtists(dash[1]!));
    const by = /^(.+?)\s+by\s+(.+)$/i.exec(line);
    return by ? song(by[1]!, splitArtists(by[2]!)) : null;
  });
  return [{ name, tracks: unique(tracks) }];
}

export function readText(text: string, fileName: string): ImportedList[] {
  const base = fileName.replace(/\.[^.]+$/, '') || 'Pasted songs';
  let lists: ImportedList[] = [];
  const trimmed = text.replace(/^\uFEFF/, '').trimStart();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      lists = fromSpotifyExport(JSON.parse(trimmed));
    } catch {
      throw new AppError('BAD_FILE', `${fileName} looks damaged: it isn't valid JSON.`);
    }
  } else {
    const rows = parseCsv(text);
    if (rows.length > 1 && rows[0]!.length > 1) lists = fromCsv(rows, base);
    if (!lists.length) lists = fromLines(text, base);
  }
  lists = lists.filter((l) => l.tracks.length);
  if (!lists.length)
    throw new AppError('BAD_FILE', "Playlistr couldn't find songs in that. It reads YourLibrary.json and Playlist1.json from Spotify's data download, CSV exports with title and artist columns, or lines like Artist - Title.");
  return lists;
}
