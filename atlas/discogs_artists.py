"""Discogs artists dump (CC0) -> id, name, Spotify IDs, MusicBrainz id, Wikidata id, member/alias ids.

  zcat discogs_YYYYMMDD_artists.xml.gz | python3 -I discogs_artists.py > artists.tsv
"""
import html
import re
import sys

ID = re.compile(r'<id>(\d+)</id>')
NAME = re.compile(r'<name>(.*?)</name>', re.S)
SPOTIFY = re.compile(r'open\.spotify\.com/(?:intl-[a-z-]+/)?artist/([0-9A-Za-z]{22})')
MB = re.compile(r'musicbrainz\.org/artist/([0-9a-f-]{36})')


def clean(s: str) -> str:
    return ' '.join(html.unescape(s).split())


def main() -> None:
    src = open(sys.stdin.fileno(), 'r', encoding='utf-8', errors='replace', newline='')
    out = open(sys.stdout.fileno(), 'w', encoding='utf-8', newline='\n')
    buf, n, linked = '', 0, 0
    while True:
        block = src.read(1 << 22)
        if not block:
            break
        buf += block
        parts = buf.split('</artist>')
        buf = parts.pop()
        for p in parts:
            i, nm = ID.search(p), NAME.search(p)
            if not i or not nm:
                continue
            sp = sorted(set(SPOTIFY.findall(p)))
            mb = MB.search(p)
            out.write('\t'.join([i.group(1), clean(nm.group(1)), ','.join(sp), mb.group(1) if mb else '']) + '\n')
            n += 1
            linked += bool(sp)
    print(f'{n} artists, {linked} with a Spotify link', file=sys.stderr)


main()
