"""MusicBrainz core export (CC0) -> small tables. Streams the 7 GB archive once; keeps only what the atlas needs.

  python3 musicbrainz.py mbdump.tar.bz2 OUTDIR

Core tables only (artists, links, album and release titles, release languages): all CC0. Community tags and genres
live in a separate, non-commercial archive (mbdump-derived) and are never read here.
"""
import os
import re
import sys
import tarfile

import indexed_bzip2

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

SPOTIFY = re.compile(r'open\.spotify\.com/(artist|album)/([0-9A-Za-z]{22})')
DISCOGS = re.compile(r'discogs\.com/(artist|master|release)/(\d+)')
WIKIDATA = re.compile(r'wikidata\.org/wiki/(Q\d+)')

# table -> (columns to keep, row filter)
KEEP = {
    'artist': (0, 1, 2, 10, 11),            # id, gid, name, type, area
    'artist_credit_name': (0, 1, 2),        # credit, position, artist
    'release_group': (0, 2, 3, 4),          # id, name, credit, type
    'release': (0, 2, 3, 4, 7, 8),          # id, name, credit, group, language, script
    'l_artist_url': (2, 3),                 # artist, url
    'l_release_url': (2, 3),                # release, url
    'l_release_group_url': (2, 3),          # group, url
    'area': (0, 2),                         # id, name
    'iso_3166_1': (0, 1),                   # area, code
    'language': (0, 3, 4, 6),               # id, 2-letter code, name, 3-letter code
    'script': (0, 1, 3),                    # id, iso code, name
}


def rows(fh):
    tail = b''
    while True:
        block = fh.read(1 << 24)
        if not block:
            break
        block = tail + block
        cut = block.rfind(b'\n')
        tail = block[cut + 1:]
        for line in block[:cut].split(b'\n'):
            yield line.decode('utf-8', 'replace').split('\t')
    if tail:
        yield tail.decode('utf-8', 'replace').split('\t')


def main() -> None:
    wanted = {}
    with indexed_bzip2.open(SRC, parallelization=os.cpu_count()) as raw, tarfile.open(fileobj=raw, mode='r|') as tar:
        for m in tar:
            name = m.name.split('/')[-1]
            if name in ('COPYING', 'README', 'TIMESTAMP', 'SCHEMA_SEQUENCE'):
                print(name, tar.extractfile(m).read(300).decode('utf-8', 'replace').strip()[:160].replace('\n', ' '), flush=True)
                continue
            if name == 'url':
                n = 0
                with open(os.path.join(OUT, 'url.tsv'), 'w', encoding='utf-8') as out:
                    for r in rows(tar.extractfile(m)):
                        u = r[2]
                        hit = SPOTIFY.search(u)
                        if hit:
                            out.write(f'{r[0]}\tspotify-{hit.group(1)}\t{hit.group(2)}\n')
                        else:
                            hit = DISCOGS.search(u)
                            if hit:
                                out.write(f'{r[0]}\tdiscogs-{hit.group(1)}\t{hit.group(2)}\n')
                            else:
                                hit = WIKIDATA.search(u)
                                if not hit:
                                    continue
                                out.write(f'{r[0]}\twikidata\t{hit.group(1)}\n')
                        n += 1
                print('url', n, flush=True)
                continue
            if name not in KEEP:
                continue
            cols, n = KEEP[name], 0
            with open(os.path.join(OUT, name + '.tsv'), 'w', encoding='utf-8') as out:
                for r in rows(tar.extractfile(m)):
                    out.write('\t'.join(r[c] if c < len(r) else '' for c in cols) + '\n')
                    n += 1
            wanted[name] = n
            print(name, n, flush=True)
    print('missing:', sorted(set(KEEP) - set(wanted)), flush=True)


main()
