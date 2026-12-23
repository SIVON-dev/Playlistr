"""Step 5: put everything together into the file the extension ships, public/atlas.bin.

  python3 pack.py WORK_DIR              writes public/atlas.bin and src/atlas/tables.json
  python3 pack.py WORK_DIR --review 600 also prints the most-played artists with their genre, to read through by eye.
                                        Corrections go in overrides.tsv; add --accept to note the rest as read (reviewed.tsv).

Reads evidence.pkl (build.py), heard.pkl (heard.py), albums.pkl (albums.py), languages.pkl (languages.py)
The file layout is described in src/atlas/atlas.ts.
"""
import collections
import os
import pickle
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import genre_map as G  # noqa: E402
import tables  # noqa: E402
from build import scores, tsv  # noqa: E402
from keys import hash_key, name_key, title_key  # noqa: E402

NF, NS = len(G.FAMILIES), len(G.STYLES)
FAM = {f: i for i, f in enumerate(G.FAMILY_IDS)}
CLANS = sorted({f[3] for f in G.FAMILIES})
CLAN_OF = np.array([CLANS.index(f[3]) for f in G.FAMILIES])
MAGIC = 0x54414C50
NO_FAM, NO_STYLE = 31, 255
LINKED = 1 << 7
NOT_XMAS = np.arange(NF) != FAM['xmas']
NOBODY = {'variousartists', 'various', 'unknownartist', 'unknown', 'verschiedeneinterpreten', 'variosartistas', 'artistesdivers'}
# Styles that only repeat the broad genre: a finer one is more useful when both fit.
PLAIN = {G.STYLE_ID[s] for s in ('Pop', 'Hip-Hop', 'R&B', 'Soul', 'Rock', 'Alternative Rock', 'Heavy Metal', 'Punk', 'Electronic', 'Ambient', 'Country', 'Folk', 'Jazz', 'Blues',
                                 'Classical', 'Soundtrack', 'Latin') if s in G.STYLE_ID}


def clan_sum(x):
    out = np.zeros((len(x), len(CLANS)), np.float32)
    for f in range(NF):
        out[:, CLAN_OF[f]] += x[:, f]
    return out


def decide(B):
    """Blended scores -> (family, runner-up, share of the lead against the runner-up (0.5-1), certainty 1-3).

    The certainty steps come from comparing 94,572 artists with independent votes. 3: at most 4 in 100 are plainly wrong
    (the votes give that kind of music under a quarter of the say). 2: about 1 in 10. 1: more, so the app marks the song."""
    total = B.sum(1)
    x = B / np.maximum(total, 1e-9)[:, None]
    clan = clan_sum(x)
    n = np.arange(len(x))
    lead = (x + 0.3 * clan[:, CLAN_OF]).argmax(1)
    top = clan[n, CLAN_OF[lead]]
    rest = x.copy()
    rest[n, lead] = -1
    second = rest.argmax(1)
    second[rest[n, second] < 0.08] = NO_FAM
    sure = np.ones(len(x), np.uint8)
    sure[((total >= 1.4) & (top >= 0.45)) | ((total >= 0.3) & (top >= 0.55)) | ((total >= 0.15) & (top >= 0.8))] = 2
    sure[((total >= 0.7) & (top >= 0.65)) | ((total >= 0.3) & (top >= 0.8))] = 3
    other = np.where(second == NO_FAM, 0, rest[n, np.minimum(second, NF - 1)])
    share = np.maximum(0.5, x[n, lead] / np.maximum(x[n, lead] + other, 1e-9))
    return lead.astype(np.uint8), second.astype(np.uint8), share, sure


def best_style(D, Wd, Wk, lead, shares):
    """The finest sub-genre with the most evidence inside the chosen broad genre."""
    out = np.full(len(lead), NO_STYLE, np.uint8)
    plain = np.ones(NS, np.float32)
    plain[list(PLAIN)] = 0.5
    for lo in range(0, len(lead), 20000):
        hi = min(len(lead), lo + 20000)
        m = np.zeros((hi - lo, NS), np.float32)
        for M, w, half in ((D, 1.5, 3), (Wd, 1.0, 1), (Wk, 1.0, 6)):
            d = np.asarray(M[lo:hi].todense(), dtype=np.float32)
            t = d.sum(1, keepdims=True)
            m += w * t / (t + half) * d / np.maximum(t, 1e-9)
        m *= shares[:, np.minimum(lead[lo:hi], NF - 1)].T * plain
        s = m.argmax(1)
        ok = m[np.arange(hi - lo), s] > 0
        out[lo:hi][ok] = s[ok]
    return out


def ear(P, sup):
    return 0.75 * P * (sup / (sup + 6))[:, None]


def section(entries, columns):
    """entries: {40-bit key: tuple of column bytes} -> bytes, in the layout atlas.ts reads."""
    keys = np.fromiter(entries, np.uint64, len(entries))
    order = np.argsort(keys)
    keys = keys[order]
    bucket, low = (keys >> np.uint64(24)).astype(np.int64), (keys & np.uint64(0xFFFFFF)).astype(np.uint32)
    starts = np.searchsorted(bucket, np.arange(65537)).astype('<u4')
    low3 = np.stack([low & 255, (low >> 8) & 255, (low >> 16) & 255], 1).astype(np.uint8)
    vals = np.array(list(entries.values()), np.uint8).reshape(-1, columns)[order]
    raw = starts.tobytes() + low3.tobytes() + b''.join(vals[:, c].tobytes() for c in range(columns))
    return raw + b'\0' * (-len(raw) % 4)


def read_overrides():
    artists, albums = {}, {}
    path = os.path.join(HERE, 'overrides.tsv')
    if os.path.exists(path):
        for p in tsv(path):
            if len(p) < 3 or p[0].startswith('#'):
                continue
            who, what, fam = p[0], p[1], FAM[p[2]]
            style = G.STYLE_ID[p[3]] if len(p) > 3 and p[3] else NO_STYLE
            if what:
                albums[(name_key(who), title_key(what))] = (fam, style)
            else:
                artists[name_key(who)] = (fam, style, FAM[p[4]] if len(p) > 4 and p[4] else NO_FAM)
    return artists, albums


def main():
    work = sys.argv[1]
    review = int(sys.argv[sys.argv.index('--review') + 1]) if '--review' in sys.argv else 0
    E = pickle.load(open(os.path.join(work, 'evidence.pkl'), 'rb'))
    H = pickle.load(open(os.path.join(work, 'heard.pkl'), 'rb'))
    lang = pickle.load(open(os.path.join(work, 'languages.pkl'), 'rb'))
    ids, names, shares = E['ids'], E['names'], E['shares']
    F, strength = scores(E['D'], E['Wd'], E['Wk'], shares)

    # What listeners play next to each artist. A name shared by several Spotify artists only speaks for the one people
    # mostly mean by it.
    n_heard = len(H['keys'])
    P = np.zeros((n_heard, NF), np.float32)
    P[H['rows']] = H['P']
    sup, people, heard_keys = H['sup'].astype(np.float32), H['people'].astype(np.float32), H['keys']
    of_name = collections.defaultdict(list)
    for a, s, c in zip(H['sp_artist'].tolist(), H['sp_id'].tolist(), H['sp_plays'].tolist()):
        of_name[a].append((c, s))
    heard_as = {}
    for a, lst in of_name.items():
        total = sum(c for c, _ in lst)
        for c, s in lst:
            share = c / total
            if share > heard_as.get(s, (0, 0))[1] and share >= 0.2:
                heard_as[s] = (a, share)
    del of_name

    # 1. Artists by Spotify ID: those with database evidence, then those only listeners know.
    row = {s: i for i, s in enumerate(ids)}
    extra = [s for s in heard_as if s not in row]
    all_ids = ids + extra
    n, m = len(all_ids), len(ids)
    ha = np.array([heard_as.get(s, (-1, 0))[0] for s in all_ids])
    hshare = np.array([heard_as.get(s, (-1, 0))[1] for s in all_ids], np.float32)
    hs = np.where(ha >= 0, sup[ha] * np.where(hshare >= 0.5, 1, 0.25), 0)
    pop = np.where(ha >= 0, people[ha] * hshare, 0)
    B = ear(np.where((ha >= 0)[:, None], P[ha], 0), hs)
    B[:m] += F * np.where(E['named'], strength * 0.6, strength)[:, None]
    B[:, FAM['xmas']] = 0   # a song is Christmas music, an artist isn't: titles and albums decide that
    lead, second, share, sure = decide(B)
    known = B.sum(1) >= 0.08
    known[[i for i in range(m) if name_key(names[i]) in NOBODY or names[i].startswith('[')]] = False
    style = np.full(n, NO_STYLE, np.uint8)
    style[:m] = best_style(E['D'], E['Wd'], E['Wk'], lead[:m], shares)
    language = np.array([tables.lang_index(lang.get(s, '')) for s in all_ids], np.uint8)
    all_names = names + [''] * len(extra)

    fix_artists, fix_albums = read_overrides()
    seen_file = os.path.join(HERE, 'reviewed.tsv')
    reviewed = {p[0]: FAM[p[1]] for p in tsv(seen_file)} if os.path.exists(seen_file) else {}
    used = set()
    top_of = {}   # name key -> the artist people mostly mean
    for i, s in enumerate(all_ids):
        nm = name_key(all_names[i]) if all_names[i] else (heard_keys[ha[i]] if ha[i] >= 0 else '')
        if nm and (known[i] or language[i]):
            j = top_of.get(nm)
            if j is None or (pop[i], B[i].sum()) > (pop[j], B[j].sum()):
                top_of[nm] = i
    for nm, (f, st, f2) in fix_artists.items():
        i = top_of.get(nm)
        if i is not None:
            lead[i], second[i], style[i], sure[i], known[i] = f, f2 if f2 != NO_FAM else (second[i] if second[i] != f else NO_FAM), st if st != NO_STYLE else style[i], 3, True
            share[i] = max(share[i], 0.7)
            if st == NO_STYLE and style[i] != NO_STYLE and shares[style[i], f] == 0:
                style[i] = NO_STYLE
            used.add(nm)

    for nm, f in reviewed.items():
        i = top_of.get(nm)
        if i is not None and lead[i] == f:
            sure[i] = 3

    def cols(i, flag=0):
        if not known[i]:
            return (NO_FAM | flag, NO_FAM, NO_STYLE, int(language[i]))
        q = int(np.clip(round((share[i] - 0.5) * 14), 0, 7))
        return (int(lead[i]) | int(sure[i]) << 5 | flag, int(second[i]) | q << 5, int(style[i]), int(language[i]))

    artists, clash = {}, 0
    for i in np.argsort(-pop, kind='stable'):
        if known[i] or language[i]:
            k = hash_key(all_ids[i])
            clash += k in artists
            artists.setdefault(k, cols(i))
    print(f'{len(artists)} artists by ID ({int(known.sum())} with a genre, {clash} hash clashes)', flush=True)

    # 2. Names: for songs from files, and for artists whose Spotify ID nobody has linked.
    entries = {}
    for nm, i in top_of.items():
        entries[hash_key(nm)] = cols(i, LINKED)
    linked = len(entries)
    have = set(top_of)
    dcF = np.asarray(E['dc_mat'] @ shares, dtype=np.float32)
    mass = dcF.sum(1)
    by_name = E['by_name']
    rest = [i for i in range(n_heard) if sup[i] >= 1 and heard_keys[i] not in have]
    BN = ear(P[rest], sup[rest])
    BN[:, FAM['xmas']] = 0
    one = {}
    for r, i in enumerate(rest):
        c = by_name.get(heard_keys[i], ())
        if len(c) == 1 and mass[c[0]] >= 0.8 and len(heard_keys[i]) >= 4:
            t = mass[c[0]]
            BN[r] += 0.9 * t / (t + 3) * np.where(NOT_XMAS, dcF[c[0]], 0) / t
            one[r] = c[0]
    l2, s2, q2, c2 = decide(BN)
    st2 = np.full(len(rest), NO_STYLE, np.uint8)
    if one:
        rr = np.array(list(one))
        Dn = E['dc_mat'][np.array(list(one.values()))]
        empty = type(Dn)((len(rr), NS), dtype=np.float32)
        st2[rr] = best_style(Dn, empty, empty, l2[rr], shares)
    for r, i in enumerate(rest):
        q = int(np.clip(round((q2[r] - 0.5) * 14), 0, 7))
        entries.setdefault(hash_key(heard_keys[i]), (int(l2[r]) | int(c2[r]) << 5, int(s2[r]) | q << 5, int(st2[r]), 0))
        have.add(heard_keys[i])
    print(f'{len(entries)} names ({linked} of artists listed by ID, {len(entries) - linked} more that people play)', flush=True)

    # 3. Albums and singles in another genre than usual
    albums = pickle.load(open(os.path.join(work, 'albums.pkl'), 'rb'))
    albums.update(fix_albums)
    alb = {hash_key(f'{a}\n{t}'): (f, s) for (a, t), (f, s) in albums.items() if a and t}
    print(len(alb), 'albums')

    head = struct.pack('<6I', MAGIC, tables.VERSION, len(artists), len(entries), len(alb), 0)
    raw = head + section(artists, 4) + section(entries, 4) + section(alb, 2)
    out = os.path.join(HERE, '..', 'public', 'atlas.bin')
    with open(out, 'wb') as fh:
        fh.write(raw)
    tables.write(os.path.join(HERE, '..', 'src', 'atlas', 'tables.json'))
    print(f'{os.path.relpath(out)}: {len(raw) / 1e6:.1f} MB')
    for nm in set(fix_artists) - used:
        print('override not used:', nm)

    if review:
        order = [i for i in np.argsort(-pop) if all_names[i] and top_of.get(name_key(all_names[i])) == i and known[i]]

        def line(rows):
            return '; '.join(f"{all_names[i]} = {G.FAMILY_IDS[lead[i]]}{'?' * (3 - int(sure[i]))}/{G.STYLES[style[i]][0] if style[i] != NO_STYLE else '-'}"
                             f"/{tables.LANGUAGES[language[i]] or '-'}" for i in rows)
        if '--accept' in sys.argv:
            read = [i for i in order if sure[i] == 1][:review] if '--shaky' in sys.argv else order[:review]
            done = {**{k: G.FAMILY_IDS[f] for k, f in reviewed.items()}, **{name_key(all_names[i]): G.FAMILY_IDS[lead[i]] for i in read}}
            with open(seen_file, 'w', encoding='utf-8') as fh:
                fh.writelines(f'{k}\t{f}\n' for k, f in done.items())
            print(len(done), 'artists noted as read')
        elif '--shaky' in sys.argv:
            print(line([i for i in order if sure[i] == 1][:review]))
        elif '--lang' in sys.argv:
            code = tables.lang_index(sys.argv[sys.argv.index('--lang') + 1])
            print(line([i for i in order if language[i] == code][:review]))
        elif '--each' in sys.argv:
            for f in range(NF):
                print(f'\n{G.FAMILIES[f][1]}:', line([i for i in order if lead[i] == f][:review]))
        else:
            print(line(order[:review]))


if __name__ == '__main__':
    main()
