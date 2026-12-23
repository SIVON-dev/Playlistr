"""Discogs masters dump (CC0) -> one compact line per master.

  zcat discogs_YYYYMMDD_masters.xml.gz | python3 -I discogs_masters.py > masters.tsv

Columns: master id, year, credited artist ids (comma separated, billing order), genres (|), styles (|), title
"""
import html
import re
import sys

HEAD = re.compile(r'<master id="(\d+)">')
ARTISTS = re.compile(r'<artists>(.*?)</artists>', re.S)
ARTIST_ID = re.compile(r'<id>(\d+)</id>')
GENRES = re.compile(r'<genres>(.*?)</genres>', re.S)
GENRE = re.compile(r'<genre>(.*?)</genre>')
STYLES = re.compile(r'<styles>(.*?)</styles>', re.S)
STYLE = re.compile(r'<style>(.*?)</style>')
YEAR = re.compile(r'<year>(\d+)</year>')
TITLE = re.compile(r'</year><title>(.*?)</title>', re.S)
TITLE_ANY = re.compile(r'<title>(.*?)</title>', re.S)


def clean(s: str) -> str:
    return ' '.join(html.unescape(s).split())


def emit(chunk: str, out) -> bool:
    # Videos carry their own titles; everything we need comes before them.
    cut = chunk.find('<videos>')
    if cut >= 0:
        chunk = chunk[:cut]
    m = HEAD.search(chunk)
    if not m:
        return False
    a = ARTISTS.search(chunk)
    ids = ARTIST_ID.findall(a.group(1)) if a else []
    g = GENRES.search(chunk)
    s = STYLES.search(chunk)
    genres = [clean(x) for x in GENRE.findall(g.group(1))] if g else []
    styles = [clean(x) for x in STYLE.findall(s.group(1))] if s else []
    y = YEAR.search(chunk)
    t = TITLE.search(chunk) or TITLE_ANY.search(chunk)
    title = clean(t.group(1)) if t else ''
    out.write('\t'.join([m.group(1), y.group(1) if y else '0', ','.join(ids), '|'.join(genres), '|'.join(styles), title]) + '\n')
    return True


def main() -> None:
    src = open(sys.stdin.fileno(), 'r', encoding='utf-8', errors='replace', newline='')
    out = open(sys.stdout.fileno(), 'w', encoding='utf-8', newline='\n')
    buf, n = '', 0
    while True:
        block = src.read(1 << 22)
        if not block:
            break
        buf += block
        parts = buf.split('</master>')
        buf = parts.pop()
        for p in parts:
            n += emit(p, out)
    print(f'{n} masters', file=sys.stderr)


main()
