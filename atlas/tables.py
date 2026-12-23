"""Write src/atlas/tables.json: the names behind the numbers in atlas.bin."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genre_map as G  # noqa: E402

VERSION = 1
LANGUAGES = ['', 'en', 'es', 'pt', 'fr', 'de', 'it', 'el', 'tr', 'ru', 'uk', 'pl', 'cs', 'sk', 'hu', 'ro', 'bg', 'sr', 'hr', 'bs', 'sl', 'mk', 'sq', 'nl', 'sv', 'da',
             'no', 'fi', 'is', 'et', 'lv', 'lt', 'ja', 'ko', 'zh', 'vi', 'th', 'id', 'ms', 'tl', 'hi', 'pa', 'ta', 'te', 'ml', 'kn', 'mr', 'gu', 'bn', 'ur', 'ne', 'si',
             'ar', 'fa', 'he', 'ku', 'az', 'hy', 'ka', 'ca', 'gl', 'eu', 'ga', 'cy', 'gd', 'br', 'la', 'yi', 'af', 'zu', 'xh', 'sw', 'yo', 'ha', 'ig', 'am', 'so', 'mn',
             'kk', 'uz', 'be', 'mt', 'lb', 'ht', 'km', 'lo', 'my', 'jv', 'su', 'fo', 'mi', 'haw']
SAME = {'nb': 'no', 'nn': 'no', 'sh': 'sr'}


def lang_index(code: str) -> int:
    code = SAME.get(code, code)
    return LANGUAGES.index(code) if code in LANGUAGES else 0


def write(path: str) -> None:
    data = {
        'version': VERSION,
        'families': [{'id': i, 'name': n, 'emoji': e, 'clan': c} for i, n, e, c in G.FAMILIES],
        'styles': [s[0] for s in G.STYLES],
        'languages': LANGUAGES,
    }
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, separators=(',', ':'))
        fh.write('\n')


if __name__ == '__main__':
    write(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'atlas', 'tables.json'))
