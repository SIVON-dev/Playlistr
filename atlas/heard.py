"""Step 2: artists no database files under a genre. What do people play right before and after them?

  python3 heard.py WORK_DIR

Uses ListenBrainz listens (CC0), minus the held-out listeners. A small model learns, from artists whose genre is known,
how "played next to 80% metal by 12 people" translates into a genre and how sure to be. Writes WORK/heard.pkl.
"""
import gc
import os
import pickle
import sys

import numpy as np
from scipy import sparse
from sklearn.linear_model import LogisticRegression

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genre_map as G  # noqa: E402
from build import scores  # noqa: E402

WORK = sys.argv[1] if __name__ == '__main__' else ''
NF = len(G.FAMILIES)
CLANS = sorted({f[3] for f in G.FAMILIES})
CLAN_OF = np.array([CLANS.index(f[3]) for f in G.FAMILIES])
EPS = 0.003


def main():
    E = pickle.load(open(os.path.join(WORK, 'evidence.pkl'), 'rb'))
    F, strength = scores(E['D'], E['Wd'], E['Wk'], E['shares'])
    row = {s: i for i, s in enumerate(E['ids'])}
    dcF = np.asarray(E['dc_mat'] @ E['shares'], dtype=np.float32)
    by_name = E['by_name']
    del E
    gc.collect()

    L = np.load(os.path.join(WORK, 'listens.npz'), allow_pickle=True)
    keys = L['keys']
    n = len(keys)
    sp_artist, sp_id, sp_plays = L['sp_artist'], L['sp_id'], L['sp_plays']

    # What is already known about the artists people played
    FA = np.zeros((n, NF), np.float32)
    trust = np.zeros(n, np.float32)
    best = {}
    for a, s, c in zip(sp_artist, sp_id, sp_plays):
        if c > best.get(a, (0,))[0]:
            best[a] = (c, s)
    by_id = np.zeros(n, bool)
    for a, (_, s) in best.items():
        r = row.get(s)
        if r is not None and strength[r] > 0:
            FA[a], trust[a], by_id[a] = F[r], strength[r], True
    named = 0
    for i in np.where(~by_id)[0]:
        c = by_name.get(keys[i], ())
        if len(c) == 1:
            v = dcF[c[0]]
            s = v.sum()
            if s >= 1.5:
                FA[i], trust[i] = v / s, 0.5
                named += 1
    has = trust > 0
    print(int(by_id.sum()), 'known by ID,', named, 'by a unique name, of', n, 'artists played', flush=True)
    del dcF, by_name
    gc.collect()

    U, T, A = L['user'], L['time'], L['artist']
    nu = int(U.max()) + 1
    starts = np.searchsorted(U, np.arange(0, nu + 3000, 3000))
    PN, PT, sup, people = np.zeros((n, NF)), np.zeros((n, NF)), np.zeros(n), np.zeros(n)
    for b in range(len(starts) - 1):
        lo, hi = starts[b], starts[b + 1]
        if hi <= lo:
            continue
        u, t, a = U[lo:hi].astype(np.int64), T[lo:hi], A[lo:hi].astype(np.int64)
        ug, gi = np.unique((u - u[0]) * n + a, return_inverse=True)
        ng, au, uu = len(ug), ug % n, ug // n
        # genres of the five plays before and after, closest counting most
        near = np.zeros((ng, NF), np.float32)
        for s in range(1, 6):
            if len(u) <= s:
                break
            i = np.where((u[s:] == u[:-s]) & (t[s:] - t[:-s] < 900 * s) & (a[s:] != a[:-s]))[0]
            for x, y in ((i, i + s), (i + s, i)):
                k = has[a[y]]
                M = sparse.csr_matrix((np.full(int(k.sum()), 1 / s ** 0.5, np.float32), (gi[x[k]], a[y[k]])), shape=(ng, n))
                M.data = np.sqrt(M.data)
                near += M @ FA
        tot = near.sum(1)
        near /= np.maximum(tot[:, None], 1e-9)
        w = np.minimum(1, tot / 3)          # every person counts once, however often they pressed play
        AG = sparse.csr_matrix((w, (au, np.arange(ng))), shape=(n, ng))
        PN += AG @ near
        sup += np.asarray(AG.sum(1)).ravel()
        # and the person's taste overall, leaving out the artist in question
        cw = np.sqrt(np.bincount(gi, minlength=ng))
        taste = np.asarray(sparse.csr_matrix((cw, (uu, au)), shape=(int(uu.max()) + 1, n)) @ FA)[uu] - FA[au] * cw[:, None]
        ts = taste.sum(1, keepdims=True)
        taste = np.where(ts > 1e-6, taste / np.maximum(ts, 1e-9), 0)
        PT += sparse.csr_matrix((np.ones(ng), (au, np.arange(ng))), shape=(n, ng)) @ taste
        people += np.bincount(au, minlength=n)
    PN /= np.maximum(PN.sum(1, keepdims=True), 1e-9)
    PT /= np.maximum(PT.sum(1, keepdims=True), 1e-9)

    X = np.hstack([np.log(PN + EPS), np.log(PT + EPS), np.log1p(sup)[:, None]]).astype(np.float32)
    mu, sd = X.mean(0), X.std(0) + 1e-6
    X = (X - mu) / sd
    lead = FA.argmax(1)
    learn = by_id & (FA.max(1) >= 0.45) & (trust >= 0.35) & (sup >= 1)
    idx = np.where(learn)[0]
    test = np.random.default_rng(7).random(len(idx)) < 0.2
    clf = LogisticRegression(max_iter=600, C=0.3)
    clf.fit(X[idx[~test]], lead[idx[~test]])

    def predict(rows):
        p = np.zeros((len(rows), NF), np.float32)
        p[:, clf.classes_] = clf.predict_proba(X[rows])
        return p

    te = idx[test]
    p = predict(te)
    clan = np.zeros((len(te), len(CLANS)))
    for f in range(NF):
        clan[:, CLAN_OF[f]] += p[:, f]
    right, conf = clan.argmax(1) == CLAN_OF[lead[te]], clan.max(1)
    print(f'trained on {int((~test).sum())} artists, checked on {len(te)} others:')
    for a, b in ((1, 3), (3, 8), (8, 25), (25, 1e9)):
        k = (sup[te] >= a) & (sup[te] < b)
        print(f'  {a}-{b:g} people: ' + '  '.join(f'at {c:.0%} sure {right[k & (conf >= c)].mean():.1%} right ({(k & (conf >= c)).sum() / max(1, k.sum()):.0%} of them)' for c in (0.6, 0.8, 0.9)))
    clf.fit(X[idx], lead[idx])
    use = np.where(sup >= 1)[0]
    pickle.dump({'keys': keys, 'names': L['names'], 'rows': use, 'P': predict(use), 'sup': sup, 'people': people, 'sp_artist': sp_artist, 'sp_id': sp_id, 'sp_plays': sp_plays},
                open(os.path.join(WORK, 'heard.pkl'), 'wb'), protocol=4)
    print(len(use), 'artists with a listening signal')


if __name__ == '__main__':
    main()
