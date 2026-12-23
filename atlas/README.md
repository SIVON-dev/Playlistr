# The genre atlas

`public/atlas.bin` is the table Playlistr looks artists up in: 410,000 Spotify artists with a genre, 880,000 artist names and 20,000 albums that are in another genre than their artist's usual one. It ships inside the extension, so sorting needs no outside service.

## Sources, all CC0

| Source | What it gives |
|---|---|
| Discogs data dumps (artists, masters, releases) | styles of every album, and artists' Spotify links |
| MusicBrainz core dump | Spotify and Discogs links per artist, album types, release languages |
| Wikidata | genres and languages of artists, songs and albums |
| ListenBrainz listens | what people play right before and after an artist |

MusicBrainz community tags are CC BY-NC-SA. They are used only as the answer key when measuring accuracy. **Never build anything that ships from them.** Nothing here comes from Spotify's own data beyond the public artist IDs those sources list, and Spotify's rules don't allow using its content for this.

## Building it

Needs Python 3.11+, `numpy`, `scipy`, `scikit-learn`, about 40 GB of disk and 8 GB of memory. `DATA` holds the downloads, `WORK` the results in between. Each script's first lines say which files it reads and writes.

```
python3 discogs_masters.py …    python3 discogs_releases.py …    python3 discogs_artists.py …
python3 musicbrainz.py …        python3 wikidata.py …            python3 listens.py …
python3 build.py DATA WORK      evidence per artist from Discogs and Wikidata
python3 heard.py WORK           a genre from what people play next to an artist
python3 albums.py WORK          albums in another genre than usual
python3 languages.py DATA WORK  the language each artist mostly releases in
python3 pack.py WORK            blends it all, writes public/atlas.bin and src/atlas/tables.json
```

`python3 pack.py WORK --review 300` prints the most-played artists with their genre (`--shaky` only the uncertain ones, `--each` per genre, `--lang el` per language). Read through them, put corrections in `overrides.tsv`, then add `--accept` to note the rest as read in `reviewed.tsv`.

After a rebuild run `npm test`: `tests/atlas.test.ts` looks up well-known artists in the new file.

## How sure it is

Discogs, Wikidata and listening data each vote, and the share held by the winning kind of music tells how sure to be. Compared with 94,572 artists people voted on: level 3 is plainly wrong at most 4 times in 100, level 2 about 1 in 10, level 1 more often, so the app marks those songs as guesses. The 960 most-played artists were read through one by one.

One tenth of ListenBrainz listeners (user ID ending in 0) are left out of `heard.py` and used only for testing.
