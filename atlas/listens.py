"""ListenBrainz listens (CC0) -> who played which artist when, as plain numbers. User names are dropped on read.

  python3 listens.py WORK_DIR dump1.tar.zst dump2.tar.zst ...

Writes WORK/listens.npz for building, and WORK/heldout.tsv: the Spotify libraries of one listener in ten. Those people
are left out of everything the atlas is built from, so accuracy measured on them is honest.
"""
import collections
import os
import re
import sys
import tarfile

import numpy as np
import orjson
import zstandard

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from keys import name_key  # noqa: E402

FEAT = re.compile(r'\s+(?:feat\.?|ft\.?|featuring|with|x|vs\.?)\s+.*$|\s*[,;/]\s+.*$', re.I)
work, files = sys.argv[1], sys.argv[2:]
index, names, spot, memo = {}, [], {}, {}
U, T, A = [], [], []
held = {}
held_ids = {}


def artist_index(raw):
    hit = memo.get(raw)
    if hit is None:
        lead = FEAT.sub('', raw).strip() or raw
        k = name_key(lead)
        hit = -1
        if k:
            hit = index.get(k)
            if hit is None:
                hit = index[k] = len(names)
                names.append(lead)
        memo[raw] = hit
    return hit


clean = lambda s: ' '.join(str(s or '').split())
tail = lambda u: str(u or '').rsplit('/', 1)[-1]

for path in files:
    n = 0
    u, t, a = np.empty(1 << 24, np.int32), np.empty(1 << 24, np.int64), np.empty(1 << 24, np.int32)
    with open(path, 'rb') as fh, tarfile.open(fileobj=zstandard.ZstdDecompressor().stream_reader(fh), mode='r|') as tar:
        for m in tar:
            if not (m.isfile() and m.name.endswith('.listens') and m.size > 1000):
                continue
            for line in tar.extractfile(m):
                d = orjson.loads(line)
                tm = d['track_metadata']
                ai = tm.get('additional_info') or {}
                ids = ai.get('spotify_artist_ids')
                who = d['user_id']
                if who % 10 == 0:
                    if ids and ai.get('spotify_id'):
                        nm = ai.get('artist_names') or [tm.get('artist_name')]
                        key = (who, tail(ai['spotify_id']))
                        if key not in held:
                            held[key] = '\t'.join([str(held_ids.setdefault(who, len(held_ids))), key[1], clean(tm.get('track_name')), tail(ai.get('spotify_album_id')),
                                                   clean(tm.get('release_name')), ','.join(tail(x) for x in ids), '|'.join(clean(x).replace('|', '/') for x in nm)])
                    continue
                nm = (ai.get('artist_names') or [None])[0] if ids else None
                i = artist_index(nm or tm.get('artist_name') or '')
                if i < 0:
                    continue
                if ids:
                    spot.setdefault(i, collections.Counter())[tail(ids[0])] += 1
                u[n], t[n], a[n] = who, d['timestamp'], i
                n += 1
    U.append(u[:n].copy())
    T.append(t[:n].copy())
    A.append(a[:n].copy())
    print(os.path.basename(path), n, 'listens,', len(names), 'artists so far', flush=True)

U, T, A = np.concatenate(U), np.concatenate(T), np.concatenate(A)
order = np.lexsort((A, T, U))
U, T, A = U[order], T[order], A[order]
same = np.zeros(len(U), dtype=bool)
same[1:] = (U[1:] == U[:-1]) & (T[1:] == T[:-1]) & (A[1:] == A[:-1])
U, T, A = U[~same], T[~same], A[~same]
_, U = np.unique(U, return_inverse=True)
# One name can be several Spotify artists: keep each ID that is a real share of the plays under that name.
pairs = [(i, s, c) for i, cs in spot.items() for s, c in cs.items() if c >= 0.2 * sum(cs.values())]
np.savez(os.path.join(work, 'listens.npz'), user=U.astype(np.int32), time=T, artist=A, keys=np.array(list(index), dtype=object), names=np.array(names, dtype=object),
         sp_artist=np.array([p[0] for p in pairs], np.int32), sp_id=np.array([p[1] for p in pairs]), sp_plays=np.array([p[2] for p in pairs], np.int32))
with open(os.path.join(work, 'heldout.tsv'), 'w', encoding='utf-8') as fh:
    for row in held.values():
        fh.write(row + '\n')
print(len(U), 'listens by', int(U.max()) + 1, 'people;', len(names), 'artists;', len(pairs), 'Spotify ids; held out:', len(held), 'songs of', len(held_ids), 'people')
