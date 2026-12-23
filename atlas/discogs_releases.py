"""Discogs releases dump (CC0) -> releases that belong to no master, in the same columns as discogs_masters.py.

  zcat discogs_YYYYMMDD_releases.xml.gz | python3 -I discogs_releases.py > singles.tsv

These are mostly small artists and one-off pressings the masters file misses.
"""
import html
import re
import sys

ID = re.compile(r'<release id="(\d+)"')
ARTIST_ID = re.compile(r'<id>(\d+)</id>')
GENRE = re.compile(r'<genre>(.*?)</genre>')
STYLE = re.compile(r'<style>(.*?)</style>')
TITLE = re.compile(r'<title>(.*?)</title>', re.S)
YEAR = re.compile(r'<released>(\d{4})')
MASTER = re.compile(r'<master_id[^>]*>(\d+)</master_id>')  # 0 means none


def clean(s: str) -> str:
    return ' '.join(html.unescape(s).split())


def between(s: str, a: str, b: str) -> str:
    i = s.find(a)
    if i < 0:
        return ''
    j = s.find(b, i)
    return s[i:j] if j > 0 else ''


def main() -> None:
    src = open(sys.stdin.fileno(), 'r', encoding='utf-8', errors='replace', newline='')
    out = open(sys.stdout.fileno(), 'w', encoding='utf-8', newline='\n')
    buf, n, seen = '', 0, 0
    while True:
        block = src.read(1 << 23)
        if not block:
            break
        buf += block
        parts = buf.split('</release>')
        buf = parts.pop()
        for p in parts:
            seen += 1
            m0 = MASTER.search(p)
            if m0 and m0.group(1) != '0':
                continue
            m = ID.search(p)
            genres = GENRE.findall(between(p, '<genres>', '</genres>'))
            if not m or not genres:
                continue
            ids = ARTIST_ID.findall(between(p, '<artists>', '</artists>'))
            if not ids:
                continue
            styles = STYLE.findall(between(p, '<styles>', '</styles>'))
            t, y = TITLE.search(p), YEAR.search(p)
            out.write('\t'.join([m.group(1), y.group(1) if y else '0', ','.join(ids), '|'.join(map(clean, genres)), '|'.join(map(clean, styles)),
                                 clean(t.group(1)) if t else '']) + '\n')
            n += 1
    print(f'{seen} releases, {n} without a master', file=sys.stderr)


main()
