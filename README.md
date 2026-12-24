# Playlistr

A browser extension that files your Spotify Liked Songs, or any playlist, into a handful of genre playlists.

1. Press **Sort my Liked Songs**. A few seconds later the playlists are on a shelf in front of you.
2. Change what you like: drag songs, rename, merge, split, or ask for more or fewer playlists. Songs Playlistr had to guess at stick out, and **Check them** goes through those one artist at a time.
3. Press **Create**. Until then nothing on Spotify changes.

It can also keep those playlists up to date with the songs you like later, clean up the artists you follow, and sort songs from a file without a Spotify account.

Everything happens in your browser. There is no server, and songs are not looked up anywhere: genres come from a table inside the extension. See the [privacy policy](PRIVACY.md) and [terms of use](TERMS.md).

## Try it

1. Download this repository (Code, then Download ZIP) and unzip it.
2. In Chrome, Edge or Brave, open `chrome://extensions` and switch on Developer mode.
3. Choose **Load unpacked** and pick the **`extension`** folder.

Spotify currently lets only invited accounts connect. Everyone else can try the sample songs or sort songs from a file.

## How good is the sorting?

Checked in December 2026 on 154,522 songs from 1,242 people whose listening was kept out of the data the table was built from ([ListenBrainz](https://listenbrainz.org), public domain). The answer key is what MusicBrainz users voted for each artist, which the table never uses.

- 98% of songs get a genre.
- Where voters clearly agree on the kind of music (59,216 songs), Playlistr picks the same kind for 99%. In the finished playlists 97% are in one that fits, and 98.9% of the songs not marked as a guess.
- Counting the artists voters disagree on too (104,113 songs), votes support Playlistr's choice for 96%.
- On the same 300 songs, version 0.7 took 3 minutes 12 seconds and put 87% in a playlist of the right kind. Version 1.0 took about a second and got 96%.

"Kind of music" means groups like rock (with alternative, metal and punk), hip-hop, electronic or jazz. The exact label is a matter of taste more often: 88% of songs get one that voters also use for that artist.

## Work on it

Needs Node 22.2 or later. Built and tested on Ubuntu 24.04 with Node 22.24 and npm 10.9; Windows 11 with Node 26 gives the same files.

```
npm ci
npm run build         type-check, build, and write extension/ and the store packages in packages/
npm test              unit tests
npm run e2e           the built extension in Chromium against a stand-in Spotify (Python, pip install playwright)
npm run e2e:firefox   the same for Firefox: set FIREFOX to its program (Python, pip install marionette_driver)
```

**Reviewing the Firefox version?** `npm ci && npm run build-for-amo` writes it to `dist/`, file for file what was uploaded. Node 24 with npm 11 gives the same result. The code isn't minified. `public/atlas.bin` is data, not code: the genre table, read by `src/atlas/atlas.ts`.

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how it fits together, and [atlas/README.md](atlas/README.md) how the genre table is made.

## Credits

Genre data from [Discogs](https://data.discogs.com), [MusicBrainz](https://musicbrainz.org), [Wikidata](https://www.wikidata.org) and [ListenBrainz](https://listenbrainz.org), all published under CC0. Typeface: Schibsted Grotesk (OFL). Playlistr is made by SIVON Inc. and is not made or endorsed by Spotify.
