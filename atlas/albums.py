"""Step 3: albums in another genre than their artist's usual one (Post Malone's F-1 Trillion is country).

  python3 albums.py WORK_DIR

An album counts when its own Discogs styles clearly point to another kind of music. Singles are trusted less: a remix
12-inch is filed under House although the song everyone streams is pop, so a single can never turn a song electronic.
Only genres where this rule was right at least 4 times out of 5 against votes on the albums themselves are allowed
(TRUSTED): Discogs files too many pop and rap albums under R&B, soul, folk or soundtrack for those to be used.
Writes WORK/albums.pkl: {(artist key, title key): (family, style)}
"""
import collections
import os
import pickle
import re
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genre_map as G  # noqa: E402
from build import NS, SHARES, album_styles, scores, tsv  # noqa: E402
from keys import name_key, title_key  # noqa: E402

WORK = sys.argv[1] if __name__ == '__main__' else ''
FAM = {f: i for i, f in enumerate(G.FAMILY_IDS)}
CLANS = sorted({f[3] for f in G.FAMILIES})
CLAN_OF = np.array([CLANS.index(f[3]) for f in G.FAMILIES])
TO_CLAN = np.zeros((len(G.FAMILIES), len(CLANS)), np.float32)
TO_CLAN[np.arange(len(G.FAMILIES)), CLAN_OF] = 1
REMIXED = {FAM[f] for f in ('elec', 'amb', 'pop')}   # what a remix single or a pop edit gets filed under
TRUSTED = {FAM[f] for f in ('rock', 'alt', 'metal', 'punk', 'elec', 'amb', 'pop', 'cty', 'jazz', 'blue', 'lat', 'bra', 'reg', 'desi', 'gosp')}
XMAS = FAM['xmas']
XMAS_TITLE = re.compile(r'christmas|xmas|holiday|navidad|noel|natale|natal\b|weihnacht|kerst|\bjul|joulu|winter|snow|santa|silent night|yule|jingle')
ALBUM, SINGLE, EP = '1', '2', '3'


def main():
    E = pickle.load(open(os.path.join(WORK, 'evidence.pkl'), 'rb'))
    F, strength = scores(E['D'], E['Wd'], E['Wk'], E['shares'])
    pos = {int(a): i for i, a in enumerate(E['dc_ids'])}
    # Discogs artist -> the Spotify artist it belongs to
    owner = {}
    for i, dcs in enumerate(E['dcs']):
        if strength[i] >= 0.5 and E['names'][i]:
            for d in dcs:
                if d in pos and strength[i] > strength[owner.get(d, i)] * 0.999:
                    owner[d] = i
    keys = {i: name_key(E['names'][i]) for i in set(owner.values())}
    print(len(owner), 'Discogs artists with a Spotify page', flush=True)

    # MusicBrainz knows what is an album and what is a single
    mb_owner = {}
    for i, m in enumerate(E['mb']):
        if m and i in keys:
            mb_owner[str(m)] = keys[i]
    del E
    credit = {c: mb_owner[a] for c, pos0, a in tsv(os.path.join(WORK, 'mb', 'artist_credit_name.tsv')) if pos0 == '0' and a in mb_owner}
    kind = {}
    for _, name, c, typ in tsv(os.path.join(WORK, 'mb', 'release_group.tsv')):
        k = credit.get(c)
        if k:
            t = (k, title_key(name))
            if kind.get(t) != ALBUM:
                kind[t] = typ
    del credit
    print(len(kind), 'albums and singles of theirs in MusicBrainz', flush=True)

    votes = {}
    for file, worth in (('masters.tsv', 1.0), ('singles.tsv', 0.4)):
        for _, _, arts, gs, ss, title in tsv(os.path.join(WORK, file)):
            a = arts.split(',', 1)[0]
            i = owner.get(int(a)) if a else None
            if i is None or not ss:
                continue
            t = (keys[i], title_key(title))
            if t not in kind:
                continue
            sty, st = album_styles(gs, ss)
            if not sty or st < 1:
                continue
            v = votes.get(t)
            if v is None:
                v = votes[t] = [i, collections.Counter(), 0.0]
            for s, x in sty:
                v[1][s] += x * worth
            v[2] += worth
    print(len(votes), 'of them have Discogs styles', flush=True)

    out = {}
    for t, (i, c, w) in votes.items():
        s = np.zeros(NS, np.float32)
        for k, x in c.items():
            s[k] = x
        f = s @ SHARES
        f /= f.sum()
        lead = F[i].argmax()
        if f[XMAS] >= 0.2 and lead != XMAS and XMAS_TITLE.search(t[1]):
            out[t] = (XMAS, int(np.argmax(SHARES[:, XMAS])))
            continue
        clan = f @ TO_CLAN
        top = int(clan.argmax())
        if w < 0.8 or top == CLAN_OF[lead] or clan[top] < 0.55 or clan[CLAN_OF[lead]] > 0.3:
            continue
        fam = int(np.where(CLAN_OF == top, f, -1).argmax())
        if fam not in TRUSTED or (kind[t] == SINGLE and fam in REMIXED):
            continue
        out[t] = (fam, int(np.argmax([s[k] * SHARES[k, fam] for k in range(NS)])))
    pickle.dump(out, open(os.path.join(WORK, 'albums.pkl'), 'wb'), protocol=4)
    print(len(out), 'albums and singles in another genre than usual')
    for who, what in (('Beyoncé', 'COWBOY CARTER'), ('Post Malone', 'F-1 Trillion'), ('Lil Yachty', "Let's Start Here."), ('Childish Gambino', '"Awaken, My Love!"'),
                      ('mgk', 'Tickets to My Downfall'), ('Lady Gaga', 'Cheek to Cheek'), ('Taylor Swift', 'Fearless'), ('Michael Bublé', 'Christmas'), ('Paul McCartney', 'Standing Stone')):
        hit = out.get((name_key(who), title_key(what)))
        print(f'  {who}, {what}:', G.FAMILY_IDS[hit[0]] + ' / ' + G.STYLES[hit[1]][0] if hit else 'as usual')


if __name__ == '__main__':
    main()
