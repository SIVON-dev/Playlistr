"""Pull artist facts from Wikidata (CC0) for every artist that has a Spotify ID.

  python3 wikidata.py OUTDIR

Writes TSVs: ids (item, spotify, musicbrainz, discogs), genres (spotify, genre, n), work_genres, languages, countries, labels.
Uses the public query service politely: one query at a time, a pause between them, and results cached on disk.
"""
import os
import subprocess
import sys
import time

OUT = sys.argv[1]
UA = 'PlaylistrAtlas/1.0 (https://github.com/SIVON-dev/Playlistr; contact@sivoninc.com)'
HEADS = '01234567'  # Spotify IDs are 128-bit numbers in base 62, so the first digit is 0-7
B62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'


def run(name: str, query: str, tries: int = 5) -> int:
    path = os.path.join(OUT, name + '.tsv')
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return sum(1 for _ in open(path, encoding='utf-8')) - 1
    for attempt in range(tries):
        r = subprocess.run(
            ['curl', '-sS', '-m', '110', '-w', '%{http_code}', '-o', path + '.part', 'https://query.wikidata.org/sparql',
             '-H', 'Accept: text/tab-separated-values', '-H', 'User-Agent: ' + UA, '--data-urlencode', 'query=' + query],
            capture_output=True, text=True)
        ok = r.stdout.strip().endswith('200')
        if ok:
            tail = open(path + '.part', 'rb').read()[-400:]
            if b'Exception' not in tail:
                os.replace(path + '.part', path)
                n = sum(1 for _ in open(path, encoding='utf-8')) - 1
                print(f'{name}: {n}', flush=True)
                time.sleep(1.5)
                return n
        print(f'{name}: retry {attempt + 1} ({r.stdout.strip()} {r.stderr.strip()[:120]})', flush=True)
        time.sleep(8 * (attempt + 1))
    print(f'{name}: FAILED', flush=True)
    return -1


def split(name: str, body: str, heads=HEADS, deeper=True) -> None:
    """Run a query once per leading character of the Spotify ID; split further where one is too big."""
    for h in heads:
        q = body.replace('%FILTER%', f'FILTER(STRSTARTS(?s, "{h}"))')
        if run(f'{name}-{h}', q, tries=2 if deeper else 5) < 0 and deeper:
            split(name, body, [h + c for c in B62], deeper=False)


os.makedirs(OUT, exist_ok=True)
split('ids', 'SELECT ?a ?s ?mb ?dc WHERE { ?a wdt:P1902 ?s . %FILTER% OPTIONAL { ?a wdt:P434 ?mb } OPTIONAL { ?a wdt:P1953 ?dc } }')
split('genres', 'SELECT ?s ?g WHERE { ?a wdt:P1902 ?s . %FILTER% ?a wdt:P136 ?g }')
split('languages', 'SELECT ?s ?l WHERE { ?a wdt:P1902 ?s . %FILTER% ?a wdt:P1412 ?l }')
split('countries', 'SELECT DISTINCT ?s ?c WHERE { ?a wdt:P1902 ?s . %FILTER% ?a wdt:P27|wdt:P495 ?c }')
split('work_genres', 'SELECT ?s ?g (COUNT(?w) AS ?n) WHERE { ?a wdt:P1902 ?s . %FILTER% ?w wdt:P175 ?a . ?w wdt:P136 ?g } GROUP BY ?s ?g')
split('work_languages', 'SELECT ?s ?l (COUNT(?w) AS ?n) WHERE { ?a wdt:P1902 ?s . %FILTER% ?w wdt:P175 ?a . ?w wdt:P407 ?l } GROUP BY ?s ?l')
run('genre_labels', 'SELECT ?g ?label ?parent WHERE { { SELECT DISTINCT ?g WHERE { ?a wdt:P1902 ?s . ?a wdt:P136 ?g } } '
    'OPTIONAL { ?g rdfs:label ?label . FILTER(LANG(?label) = "en") } OPTIONAL { ?g wdt:P279 ?parent } }')
run('genre_tree', 'SELECT ?g ?label ?parent WHERE { ?g wdt:P31/wdt:P279* wd:Q188451 . '
    'OPTIONAL { ?g rdfs:label ?label . FILTER(LANG(?label) = "en") } OPTIONAL { ?g wdt:P279 ?parent } }')
run('language_labels', 'SELECT DISTINCT ?l ?iso ?label WHERE { ?l wdt:P218 ?iso . ?l rdfs:label ?label . FILTER(LANG(?label) = "en") }')
print('done', flush=True)
