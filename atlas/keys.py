"""Name matching and hashing for the genre atlas. src/atlas/keys.ts is the same code in TypeScript: change both together."""
import re
import unicodedata

LETTERS = {'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ø': 'o', 'đ': 'd', 'ð': 'd', 'þ': 'th', 'ł': 'l', 'ı': 'i', '$': 's', '&': ' and ', '+': ' and '}
LETTER_RE = re.compile('[' + re.escape(''.join(LETTERS)) + ']')
ACCENTS = re.compile('[\u0300-\u036f]')
ASCII_WORDS = re.compile(r'[^a-z0-9]+')


def _fold(s: str) -> str:
    s = unicodedata.normalize('NFKD', s).lower()
    return LETTER_RE.sub(lambda m: LETTERS[m.group(0)], ACCENTS.sub('', s))


def _words(s: str) -> str:
    if s.isascii():
        return ASCII_WORDS.sub(' ', s).strip()
    out = []
    gap = False
    for c in s:
        if unicodedata.category(c)[0] in 'LNM':
            if gap and out:
                out.append(' ')
            gap = False
            out.append(c)
        else:
            gap = True
    return ''.join(out)


def name_key(name: str) -> str:
    spaced = _words(_fold(name))
    bare = spaced[4:] if spaced.startswith('the ') and len(spaced) > 6 else spaced
    return bare.replace(' ', '')


BRACKETS = re.compile(r'\s*[(\[{][^)\]}]*[)\]}]')
TAIL = re.compile(
    r'\s+[-–—:]\s+(?=[^-–—:]*\b(?:remaster(?:ed)?|edition|version|deluxe|expanded|anniversary|single|ep|live|mix|remix|edit|bonus|mono|stereo|acoustic|soundtrack|from)\b).*$',
    re.I)


def title_key(title: str) -> str:
    cut = TAIL.sub('', BRACKETS.sub('', title)).strip()
    return name_key(cut or title) or name_key(title)


M = 0xFFFFFFFF


def _fnv(b: bytes, seed: int) -> int:
    h = seed
    for x in b:
        h = ((h ^ x) * 0x01000193) & M
    h ^= h >> 16
    h = (h * 0x85EBCA6B) & M
    h ^= h >> 13
    h = (h * 0xC2B2AE35) & M
    return h ^ (h >> 16)


def hash_key(text: str) -> int:
    """40-bit key as one integer: bucket (16 bits) then stored part (24 bits)."""
    b = text.encode('utf-8')
    return ((_fnv(b, 0x811C9DC5) >> 16) << 24) | (_fnv(b, 0x9E3779B9) >> 8)


if __name__ == '__main__':
    import json
    import sys
    names = ['The Beatles', 'The The', 'A$AP Rocky', 'blink-182', 'Beyoncé', 'Sigur Rós', 'Motörhead', 'Σωκράτης Μάλαμας', 'ΛΕΞ', 'ΑΝΝΑ ΒΙΣΣΗ', '椎名林檎', 'がんばれ',
             'BTS', '방탄소년단', 'P!nk', 'AC/DC', 'Simon & Garfunkel', 'Florence + The Machine', 'MØ', 'Björk', 'Łona', 'Şebnem Ferah', 'İbrahim Tatlıses', 'अरिजीत सिंह',
             'กรุงเทพ', 'Дмитрий Шостакович', 'نانسي عجرم', 'Straße', '!!!', '100 gecs', 'deadmau5', 'Tyler, The Creator', 'Noël', '🎵', 'Guns N’ Roses', 'half·alive', 'ＡＢＣ']
    titles = ['F-1 Trillion: Long Bed', 'Abbey Road (Remastered)', 'Rumours (Super Deluxe)', 'Bohemian Rhapsody - Remastered 2011', '1989 (Taylor\'s Version) [Deluxe]', 'Thriller 25',
              '(What\'s the Story) Morning Glory?', 'Hotel California - 2013 Remaster', 'Old Town Road - Remix', 'Self-Titled', '...And Justice for All', 'OK Computer', '(What\'s Going On)', 'Stay – Live', 'Suite No. 1: Prelude']
    json.dump({'names': [[n, name_key(n), hash_key(name_key(n))] for n in names], 'titles': [[t, title_key(t)] for t in titles]}, sys.stdout, ensure_ascii=False, indent=0)
