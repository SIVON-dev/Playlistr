"""Step 4: the language each artist mostly releases music in, from MusicBrainz releases, then Wikidata.

  python3 languages.py DATA_DIR WORK_DIR      writes WORK/languages.pkl: {spotify id: two-letter code}
"""
import collections
import glob
import os
import pickle
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import qid, tsv  # noqa: E402
from tables import LANGUAGES, SAME  # noqa: E402

DATA, WORK = sys.argv[1], sys.argv[2]


def main():
    code = {}
    for i, two, name, three in tsv(os.path.join(WORK, 'mb', 'language.tsv')):
        c = SAME.get(two, two)
        if c in LANGUAGES and c:
            code[i] = c
        elif three == 'cmn' or name in ('Chinese', 'Cantonese', 'Mandarin Chinese'):
            code[i] = 'zh'
        elif three == 'fil':
            code[i] = 'tl'
        elif three in ('arz', 'ary', 'apc', 'arq'):
            code[i] = 'ar'
        elif three == 'grc':
            code[i] = 'el'
    E = pickle.load(open(os.path.join(WORK, 'evidence.pkl'), 'rb'))
    ids, mb = E['ids'], E['mb']
    del E
    of = collections.defaultdict(list)
    for s, m in zip(ids, mb):
        if m:
            of[str(m)].append(s)
    credit = collections.defaultdict(list)
    for c, pos, a in tsv(os.path.join(WORK, 'mb', 'artist_credit_name.tsv')):
        if a in of:
            credit[c].append((a, 1.0 if pos == '0' else 0.4))
    seen, votes = set(), collections.defaultdict(collections.Counter)
    for _, _, c, group, lang, _ in tsv(os.path.join(WORK, 'mb', 'release.tsv')):
        l = code.get(lang)
        if l and c in credit and (group, l) not in seen:
            seen.add((group, l))
            for a, w in credit[c]:
                votes[a][l] += w
    out = {}
    for a, v in votes.items():
        total = sum(v.values())
        l, n = v.most_common(1)[0]
        other = [(x, k) for x, k in v.most_common(3) if x != 'en']
        # English titles are common everywhere: an artist with a good share in another language sings in that one.
        if l == 'en' and other and other[0][1] >= 0.35 * total:
            l, n = other[0]
        if n >= 0.35 * total:
            for s in of[a]:
                out[s] = l
    print(len(out), 'artists from their releases')

    names = {}
    for i, p in enumerate(tsv(os.path.join(DATA, 'wikidata', 'language_labels.tsv'))):
        if i:
            m = re.match(r'"(\w+)"', p[1])
            c = SAME.get(m.group(1), m.group(1)) if m else ''
            if c in LANGUAGES:
                names[qid(p[0])] = c
    for q, c in (('Q7850', 'zh'), ('Q9192', 'zh'), ('Q9186', 'zh'), ('Q727694', 'zh'), ('Q34057', 'tl'), ('Q33298', 'tl'), ('Q9043', 'no'), ('Q25167', 'no')):
        names[q] = c
    extra = collections.defaultdict(collections.Counter)
    for f in sorted(glob.glob(os.path.join(DATA, 'wikidata', 'work_languages-?.tsv'))):
        for i, p in enumerate(tsv(f)):
            if i and qid(p[1]) in names:
                extra[p[0].strip('"')][names[qid(p[1])]] += int(re.search(r'\d+', p[2]).group(0))
    spoken = collections.defaultdict(set)
    for f in sorted(glob.glob(os.path.join(DATA, 'wikidata', 'languages-?.tsv'))):
        for i, p in enumerate(tsv(f)):
            if i and qid(p[1]) in names:
                spoken[p[0].strip('"')].add(names[qid(p[1])])
    n = 0
    for s, v in extra.items():
        l, k = v.most_common(1)[0]
        if s not in out and k >= 0.6 * sum(v.values()):
            out[s] = l
            n += 1
    for s, v in spoken.items():
        if s not in out and len(v) == 1:
            out[s] = next(iter(v))
            n += 1
    print(n, 'more from Wikidata')
    pickle.dump(out, open(os.path.join(WORK, 'languages.pkl'), 'wb'), protocol=4)
    print(collections.Counter(out.values()).most_common(24))


if __name__ == '__main__':
    main()
