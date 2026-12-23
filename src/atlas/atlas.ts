/**
 * The genre atlas: a read-only table shipped with the extension (public/atlas.bin, built by atlas/pack.py).
 * Looking a song up never touches the network.
 *
 * Layout, little endian: header of six u32 (magic, version, then the entry counts of the three sections, then 0), then per
 * section 65,537 u32 bucket starts, n × 3 bytes of key, and n bytes for each column.
 */
import { hashKey } from './keys';
import tables from './tables.json';

export interface Entry {
  fam: number;
  fam2: number;
  /** The lead's part of what the lead and the runner-up hold together, 0.5-1. */
  share: number;
  style: number;
  lang: string;
  sure: 1 | 2 | 3;
  /** Names only: a listed Spotify artist goes by this name, so another artist ID with the same name is someone else. */
  taken: boolean;
}

export interface AlbumEntry {
  fam: number;
  style: number;
}

const MAGIC = 0x54414c50; // "PLAT"
const NONE5 = 31;
const NONE8 = 255;

interface Section {
  starts: Uint32Array;
  keys: Uint8Array;
  cols: Uint8Array[];
}

export class Atlas {
  readonly sizes: { artists: number; names: number; albums: number };
  private readonly artists: Section;
  private readonly names: Section;
  private readonly albums: Section;

  constructor(buf: ArrayBuffer) {
    const head = new Uint32Array(buf, 0, 6);
    if (head[0] !== MAGIC || head[1] !== tables.version) throw new Error('The genre data does not match this version of Playlistr.');
    let at = 24;
    const section = (n: number, columns: number): Section => {
      const starts = new Uint32Array(buf, at, 65_537);
      at += starts.byteLength;
      const keys = new Uint8Array(buf, at, n * 3);
      at += n * 3;
      const cols: Uint8Array[] = [];
      for (let i = 0; i < columns; i++) {
        cols.push(new Uint8Array(buf, at, n));
        at += n;
      }
      at = (at + 3) & ~3;
      return { starts, keys, cols };
    };
    this.artists = section(head[2]!, 4);
    this.names = section(head[3]!, 4);
    this.albums = section(head[4]!, 2);
    this.sizes = { artists: head[2]!, names: head[3]!, albums: head[4]! };
  }

  static async load(url: string): Promise<Atlas> {
    return new Atlas(await (await fetch(url)).arrayBuffer());
  }

  private find(s: Section, text: string): number {
    const { hi, lo } = hashKey(text);
    let a = s.starts[hi]!;
    let b = s.starts[hi + 1]! - 1;
    while (a <= b) {
      const m = (a + b) >> 1;
      const v = s.keys[m * 3]! | (s.keys[m * 3 + 1]! << 8) | (s.keys[m * 3 + 2]! << 16);
      if (v === lo) return m;
      if (v < lo) a = m + 1;
      else b = m - 1;
    }
    return -1;
  }

  private entry(s: Section, i: number): Entry | null {
    if (i < 0) return null;
    const c0 = s.cols[0]![i]!;
    const c1 = s.cols[1]![i]!;
    const style = s.cols[2]![i]!;
    const fam = c0 & 31;
    const taken = c0 > 127;
    if (fam === NONE5) return { fam: -1, fam2: -1, share: 0, style: -1, lang: tables.languages[s.cols[3]![i]!] ?? '', sure: 1, taken };
    const fam2 = c1 & 31;
    return {
      fam,
      fam2: fam2 === NONE5 ? -1 : fam2,
      share: 0.5 + (c1 >> 5) / 14,
      style: style === NONE8 ? -1 : style,
      lang: tables.languages[s.cols[3]![i]!] ?? '',
      sure: Math.max(1, (c0 >> 5) & 3) as 1 | 2 | 3,
      taken,
    };
  }

  /** By Spotify artist ID. fam -1 means only the language is known. */
  artist(id: string): Entry | null {
    return id ? this.entry(this.artists, this.find(this.artists, id)) : null;
  }

  /** By nameKey(artist name), for artists Spotify IDs don't reach and for songs from files. */
  name(key: string): Entry | null {
    return key ? this.entry(this.names, this.find(this.names, key)) : null;
  }

  /** Albums and singles in another genre than their artist's usual one. */
  album(artistKey: string, title: string): AlbumEntry | null {
    if (!artistKey || !title) return null;
    const i = this.find(this.albums, `${artistKey}\n${title}`);
    if (i < 0) return null;
    const style = this.albums.cols[1]![i]!;
    return { fam: this.albums.cols[0]![i]!, style: style === NONE8 ? -1 : style };
  }
}
