/** Shapes shared by the engine, the storage layer and the screens. */

export interface Artist {
  id: string;
  name: string;
}

export interface Track {
  id: string;
  /** Missing for songs from a file that carried no Spotify link. */
  uri?: string;
  name: string;
  artists: Artist[];
  album: { id: string; name: string; year?: number; img?: string };
  ms: number;
  /** When it was liked or added, ISO date. */
  added?: string;
  /** Spotify marks it as explicit, so Playlistr shows the mark too. */
  explicit?: true;
}

/** What told us a song's genre, best first. */
export type Why =
  | 'you' // you put this artist somewhere before
  | 'album' // this very album or single is listed
  | 'artist' // the artist is listed, found by Spotify ID
  | 'name' // found by name only
  | 'heard' // real listeners play it next to this genre
  | 'guest' // from another artist on the song
  | 'title' // from words in the title
  | 'library' // from what it sits next to in your own library
  | 'none';

export interface Genre {
  /** Broad genre, an index into FAMILIES; -1 when nothing is known. */
  fam: number;
  /** Runner-up, or -1. */
  fam2: number;
  /** How much of the evidence the lead holds, 0-1. */
  share: number;
  /** Sub-genre, an index into the atlas style list; -1 when unknown. */
  style: number;
  /** Two-letter language code, '' when unknown or wordless. */
  lang: string;
  /** 3 = certain, 2 = good, 1 = shaky, 0 = guess. */
  sure: 0 | 1 | 2 | 3;
  why: Why;
}

/** What belongs in a playlist. Every field that is set has to match. */
export interface Rule {
  fams?: number[];
  langs?: string[];
  styles?: number[];
  from?: number;
  to?: number;
}

export interface Playlist {
  key: string;
  name: string;
  emoji: string;
  /** Set once the name was typed by hand, so re-sorting keeps it. */
  named?: boolean;
  /** A song belongs here when any of these fits. Empty: only what you put here yourself. */
  rules: Rule[];
  songs: string[];
}

export interface Plan {
  playlists: Playlist[];
  leftOut: string[];
  /** Song ids placed by best guess. */
  unsure: string[];
}

export interface Source {
  kind: 'liked' | 'playlist' | 'file';
  id?: string;
  name: string;
}

export interface SavedDraft {
  source: Source;
  tracks: Track[];
  plan: Plan;
  /** artist id -> playlist key, from moves you made for a whole artist. */
  artistRules: Record<string, string>;
  count: number | null;
  languages: boolean;
  savedAt: number;
  /** Progress of an interrupted Create: playlist key -> what already exists on Spotify. */
  created?: Record<string, { id: string; added: number }>;
}

/** A finished sort that can be kept up to date with new songs. */
export interface SavedSetup {
  id: string;
  source: Source;
  createdAt: number;
  playlists: { key: string; name: string; emoji: string; rules: Rule[]; spotifyId: string; count: number }[];
  artistRules: Record<string, string>;
  /** Songs added after this moment are new. */
  syncedTo: string;
  /** Songs already handled at exactly syncedTo, so a tie is never added twice. */
  syncedIds: string[];
  auto: boolean;
  lastRun?: { at: number; added: number; error?: string };
}

export interface Settings {
  publicPlaylists: boolean;
  theme: 'system' | 'light' | 'dark';
  /** Put the genre's emoji in front of playlist names on Spotify. */
  emoji: boolean;
}
