/**
 * Name matching and hashing for the genre atlas. atlas/keys.py is the same code in Python: change both together
 * (tests/keys.test.ts compares them on tests/fixtures/keys.json, which the Python side writes).
 */

const LETTERS: Record<string, string> = {
  ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', đ: 'd', ð: 'd', þ: 'th', ł: 'l', ı: 'i', $: 's', '&': ' and ', '+': ' and ',
};
const LETTER_RE = /[ßæœøđðþłı$&+]/g;
const ACCENTS = /[\u0300-\u036f]/g;
const NOT_WORD = /[^\p{L}\p{N}\p{M}]+/gu;

function fold(s: string): string {
  return s.normalize('NFKD').toLowerCase().replace(ACCENTS, '').replace(LETTER_RE, (c) => LETTERS[c]!);
}

/** "The Beatles" -> "beatles", "A$AP Rocky" -> "asaprocky", "blink-182" -> "blink182". Keeps every script. */
export function nameKey(name: string): string {
  const spaced = fold(name).replace(NOT_WORD, ' ').trim();
  const bare = spaced.startsWith('the ') && spaced.length > 6 ? spaced.slice(4) : spaced;
  return bare.replace(/ /g, '');
}

const BRACKETS = /\s*[([{][^)\]}]*[)\]}]/g;
const TAIL =
  /\s+[-–—:]\s+(?=[^-–—:]*\b(?:remaster(?:ed)?|edition|version|deluxe|expanded|anniversary|single|ep|live|mix|remix|edit|bonus|mono|stereo|acoustic|soundtrack|from)\b).*$/i;

/** Album or song title without "(Deluxe Edition)", "[feat. X]", "- 2011 Remaster" and the like. */
export function titleKey(title: string): string {
  const cut = title.replace(BRACKETS, '').replace(TAIL, '').trim();
  return nameKey(cut || title) || nameKey(title);
}

const utf8 = new TextEncoder();

function fnv(bytes: Uint8Array, seed: number): number {
  let h = seed;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i]!;
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** A 40-bit key: 16 bits pick the bucket, 24 bits are stored. */
export interface Key40 {
  hi: number;
  lo: number;
}

export function hashKey(text: string): Key40 {
  const b = utf8.encode(text);
  return { hi: fnv(b, 0x811c9dc5) >>> 16, lo: fnv(b, 0x9e3779b9) >>> 8 };
}
