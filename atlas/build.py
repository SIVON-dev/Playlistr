"""Step 1: who makes what. Combines Discogs, Wikidata and MusicBrainz links into genre evidence per artist.

  python3 build.py DATA_DIR WORK_DIR

Reads  WORK/masters.tsv, WORK/singles.tsv, WORK/dc_artists.tsv (Discogs), WORK/mb/ (MusicBrainz core), DATA/wikidata/
Writes WORK/evidence.npz + WORK/evidence.pkl for the next steps (heard.py, albums.py, pack.py)
"""
import array
import collections
import glob
import os
import pickle
import re
import sys

import numpy as np
from scipy import sparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genre_map as G  # noqa: E402
from keys import name_key  # noqa: E402

DATA, WORK = (sys.argv + ['', ''])[1:3] if __name__ == '__main__' else ('', '')
NS, NF = len(G.STYLES), len(G.FAMILIES)
FAM = {f: i for i, f in enumerate(G.FAMILY_IDS)}
SHARES = np.zeros((NS, NF), dtype=np.float32)
for i, (_, w) in enumerate(G.STYLES):
    for f, v in (w or {}).items():
        SHARES[i, FAM[f]] = v

NOT_ARTISTS = {194, 355, 118760, 151641, 967691, 2725, 0}  # Various, Unknown Artist, No Artist, Traditional...
SCREEN = {G.STYLE_ID[s] for s in ('Soundtrack', 'Musicals')}
PSYCH = G.STYLE_ID['Psychedelic Rock']
REGIONAL = {FAM[f] for f in ('desi', 'lat', 'bra', 'kpop', 'jpop', 'cpop', 'mena', 'world', 'afr')}


def tsv(path):
    with open(path, encoding='utf-8') as fh:
        for line in fh:
            yield line.rstrip('\n').split('\t')


def log(*a):
    print(*a, flush=True)


_memo = {}


def album_styles(gs, ss):
    """[(style, share)] for an album, and how much it says: 1 with styles, less with only a broad genre."""
    hit = _memo.get((gs, ss))
    if hit is None:
        genres = [g for g in gs.split('|') if g]
        ids = [x for x in (G.discogs_style(s, genres) for s in ss.split('|') if s) if x is not None]
        strength = 1.0
        if not ids:
            ids = [G.STYLE_ID[b] for b in (G.DISCOGS_GENRE.get(g) for g in genres) if b]
            strength = 0.45
        w = collections.Counter(ids)
        # "Psychedelic" on a funk or soul record is still funk
        if PSYCH in w and set(genres) & {'Funk / Soul'} and 'Rock' not in genres:
            w[G.STYLE_ID['Funk']] += w.pop(PSYCH)
        # Indian, Japanese or Latin film music is that country's pop first, a soundtrack second.
        if any(SHARES[s].argmax() in REGIONAL for s in w):
            for s in SCREEN & set(w):
                w[s] *= 0.15
        tot = sum(w.values())
        hit = ([(s, v / tot) for s, v in w.items()] if tot else [], strength)
        _memo[(gs, ss)] = hit
    return hit


def discogs_evidence():
    A, S, V = array.array('i'), array.array('B'), array.array('f')
    for name, worth in (('masters.tsv', 1.0), ('singles.tsv', 0.5)):
        path, n = os.path.join(WORK, name), 0
        if not os.path.exists(path):
            log('no', name)
            continue
        for _, _, arts, gs, ss, _ in tsv(path):
            ids = [a for a in dict.fromkeys(int(x) for x in arts.split(',') if x) if a not in NOT_ARTISTS]
            if not ids or len(ids) > 6:
                continue
            sty, strength = album_styles(gs, ss)
            if not sty:
                continue
            for k, a in enumerate(ids):
                w = worth * strength * (1.0 if k == 0 else 0.5)
                for s, v in sty:
                    A.append(a)
                    S.append(s)
                    V.append(v * w)
            n += 1
        log(name, n, 'with a genre')
    ids, inv = np.unique(np.frombuffer(A, np.int32), return_inverse=True)
    mat = sparse.csr_matrix((np.frombuffer(V, np.float32), (inv, np.frombuffer(S, np.uint8).astype(np.int32))), shape=(len(ids), NS))
    mat.sum_duplicates()
    return ids, mat


def qid(u):
    return u.rsplit('/', 1)[-1].rstrip('>')


def wikidata():
    lab = {}
    for f in ('genre_labels', 'genre_tree'):
        for i, p in enumerate(tsv(os.path.join(DATA, 'wikidata', f + '.tsv'))):
            m = re.match(r'"(.*)"@en$', p[1]) if i and len(p) > 1 else None
            if m:
                lab[qid(p[0])] = m.group(1)
    for i, p in enumerate(tsv(os.path.join(DATA, 'wikidata', 'genre_labels_extra.tsv'))):
        if i:
            lab.setdefault(p[0], p[1])
    style = {q: G.wikidata_style(l) for q, l in lab.items()}
    rows = {'genres': [], 'work_genres': []}
    for kind in rows:
        for f in sorted(glob.glob(os.path.join(DATA, 'wikidata', kind + '-?.tsv'))):
            for i, p in enumerate(tsv(f)):
                st = style.get(qid(p[1])) if i else None
                if st is not None:
                    rows[kind].append((p[0].strip('"'), st, int(re.search(r'\d+', p[2]).group(0)) if len(p) > 2 else 1))
    ids = {}
    for f in sorted(glob.glob(os.path.join(DATA, 'wikidata', 'ids-?.tsv'))):
        for i, p in enumerate(tsv(f)):
            if i:
                dc = p[3].strip('"') if len(p) > 3 else ''
                ids.setdefault(p[1].strip('"'), int(dc) if dc.isdigit() else 0)
    log(len({r[0] for r in rows['genres']}), 'artists with Wikidata genres,', len({r[0] for r in rows['work_genres']}), 'through songs and albums')
    return rows, ids


def main():
    dc_ids, mat = discogs_evidence()
    pos = {int(a): i for i, a in enumerate(dc_ids)}
    log(len(dc_ids), 'Discogs artists with evidence')

    # MusicBrainz: Spotify artist -> name and Discogs id
    mbdir = os.path.join(WORK, 'mb')
    url = {i: (k, v) for i, k, v in tsv(os.path.join(mbdir, 'url.tsv')) if k in ('spotify-artist', 'discogs-artist')}
    sp_of, dc_of = collections.defaultdict(list), collections.defaultdict(list)
    for a, u in tsv(os.path.join(mbdir, 'l_artist_url.tsv')):
        hit = url.get(u)
        if hit:
            (sp_of if hit[0] == 'spotify-artist' else dc_of)[a].append(hit[1])
    del url
    mb_name = {p[0]: p[2] for p in tsv(os.path.join(mbdir, 'artist.tsv')) if p[0] in sp_of}
    link = {}  # spotify id -> [name, musicbrainz row, discogs ids]
    for a, ss in sp_of.items():
        for s in ss:
            link.setdefault(s, [mb_name.get(a, ''), int(a), {int(x) for x in dc_of.get(a, ())}])
    del sp_of, dc_of, mb_name
    log(len(link), 'Spotify artists in MusicBrainz')
    wd_rows, wd_ids = wikidata()
    for s, d in wd_ids.items():
        rec = link.setdefault(s, ['', 0, set()])
        if d:
            rec[2].add(d)

    dc_name, by_name = {}, collections.defaultdict(list)
    for i, n, sps, _ in tsv(os.path.join(WORK, 'dc_artists.tsv')):
        r = pos.get(int(i))
        if r is None:
            continue
        plain = re.sub(r'\s\(\d+\)$', '', n)
        dc_name[r] = plain
        by_name[name_key(plain)].append(r)
        for s in filter(None, sps.split(',')):
            link.setdefault(s, [plain, 0, set()])[2].add(int(i))
    log(len(dc_name), 'Discogs names')

    ids = list(link)
    row = {s: i for i, s in enumerate(ids)}
    mass = np.asarray(mat.sum(1)).ravel()
    R, C, named = [], [], np.zeros(len(ids), dtype=bool)
    for i, s in enumerate(ids):
        nm, _, dcs = link[s]
        rows = [pos[d] for d in dcs if d in pos]
        if not rows and not dcs and nm:
            same = by_name.get(name_key(nm), ())
            if len(same) == 1 and len(name_key(nm)) >= 4:
                rows, named[i] = same, True
        for r in rows:
            R.append(i)
            C.append(r)
    D = (sparse.csr_matrix((np.ones(len(R), np.float32), (R, C)), shape=(len(ids), len(dc_ids))) @ mat).tocsr()

    def wd(kind):
        r = [(row[s], st, n) for s, st, n in wd_rows[kind] if s in row]
        a = np.array(r, dtype=np.int64).reshape(-1, 3)
        return sparse.csr_matrix((a[:, 2].astype(np.float32), (a[:, 0], a[:, 1])), shape=(len(ids), NS))

    Wd, Wk = wd('genres'), wd('work_genres')
    log('with evidence:', int((np.asarray(D.sum(1)).ravel() + np.asarray(Wd.sum(1)).ravel() + np.asarray(Wk.sum(1)).ravel() > 0).sum()), 'of', len(ids),
        '| matched by unique name:', int(named.sum()))
    names = [link[s][0] or next((dc_name[pos[d]] for d in link[s][2] if d in pos), '') for s in ids]
    pickle.dump({'ids': ids, 'names': names, 'mb': [link[s][1] for s in ids], 'dcs': [sorted(link[s][2]) for s in ids], 'named': named, 'D': D, 'Wd': Wd, 'Wk': Wk,
                 'dc_ids': dc_ids, 'dc_mat': mat, 'dc_mass': mass, 'dc_name': dc_name, 'by_name': dict(by_name), 'shares': SHARES},
                open(os.path.join(WORK, 'evidence.pkl'), 'wb'), protocol=4)


def scores(D, Wd, Wk, shares):
    """Broad genre shares per artist and how much evidence there is. Each source saturates, so a prolific artist's
    hundredth album adds nothing, and one source alone never looks fully certain."""
    def part(M, weight, half):
        n = np.asarray(M.sum(1)).ravel()[:, None]
        f = np.asarray(M @ shares, dtype=np.float32)
        return weight * n / (n + half) * f / np.maximum(f.sum(1, keepdims=True), 1e-9)
    F = part(D, 1.5, 3) + part(Wd, 1.0, 1) + part(Wk, 1.0, 6)
    strength = F.sum(1)
    return F / np.maximum(strength[:, None], 1e-9), strength


if __name__ == '__main__':
    main()
