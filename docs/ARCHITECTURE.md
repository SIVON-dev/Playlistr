# Playlistr architecture (1.0)

Playlistr 1.0 is a rewrite. Version 0.7 asked Spotify, MusicBrainz, Deezer, ReccoBeats and Last.fm about every artist and read pages in the Spotify tab. Version 1.0 carries its own genre table and talks to Spotify's API only.

```
app.html ─ src/app        screens (Preact) and the store
             │
             ├─ src/library    songs in:  Spotify API, or a file
             ├─ src/engine     sorting:   genre per song → plan → edits      pure functions, no network
             │     └─ src/atlas    the shipped genre table
             └─ src/sync       songs out: create, keep updated, unfollow
                   └─ src/core     sign-in, API client, storage, errors
background.js ─ src/background.ts   opens the page, updates playlists every 6 hours
```

## One sort, start to finish

1. **Read** (`library/collect.ts`). Liked Songs in pages of 50, playlists in pages of 100, five requests at a time. Podcasts, local files and removed songs are skipped. `library/files.ts` reads Spotify's data download, CSV exports and plain lists instead.
2. **Classify** (`engine/classify.ts`). For each song, in this order: its album or single is listed in another genre; Christmas titles; the artist by Spotify ID; the artist by name; guests; words in the title; what the artist shares songs with in this library. The result is a `Genre`: broad genre, runner-up, sub-genre, language, and `sure` 0 to 3.
3. **Plan** (`engine/plan.ts`). See below. Returns playlists with the rule each one follows, and which songs are guesses.
4. **Edit** (`engine/edit.ts`, `engine/split.ts`). Every change returns a new plan, so undo is the previous one. The plan is saved after each change (`draft`), and closing the tab loses nothing.
5. **Create** (`sync/create.ts`). Progress is saved after each request, so a stopped run carries on.
6. **Remember**. A finished sort becomes a `SavedSetup`: rules, playlist IDs, artists you placed by hand, and the date of the newest song. `sync/update.ts` files newer songs by the same rules, on request or by the background worker.

## The planner's rules

- One playlist per broad genre (30 of them, `atlas/genre_map.py`).
- Smallest playlist: 2.5% of the library, between 8 and 30 songs. At most 10 playlists plus one per 500 songs, never over 16. An exact number asked for with − and + is always met.
- A genre too small for that joins its closest sibling (`engine/kin.ts`, kinship 0.5 or more: Metal into Rock). Two siblings stand apart only when the smaller has 1.5 to 2 times the smallest size.
- Without a sibling, a third of the smallest size is enough for a playlist of their own, if the songs would only be guesses elsewhere (a fit under 0.5). Fewer than that go to the playlist that suits each artist best, marked as a guess.
- A language with enough songs inside a genre gets its own: "Greek Hip-Hop" next to "Hip-Hop". World and Middle Eastern music is named after its language. Instrumental genres are never split.
- No randomness: the same library always gives the same playlists.

Settling borderline artists by the rest of a person's library was tried and made them worse (72% to 59% right), so it isn't done.

## The atlas

`public/atlas.bin`, 10.6 MB, read once and searched in memory (`src/atlas/atlas.ts` documents the layout). Three sections: artists by Spotify ID, names, and albums. Keys are 40-bit hashes of normalised text; `src/atlas/keys.ts` and `atlas/keys.py` must stay identical, and `tests/keys.test.ts` checks them against each other. `atlas/README.md` covers how it is built.

## Spotify

- Sign-in is PKCE through `chrome.identity.launchWebAuthFlow`. The access token stays in memory (`storage.session`), the refresh token in `storage.local`. Spotify replaces refresh tokens on use, so refreshing is guarded by a lock shared by page and worker.
- **One Client ID**, in `src/config.ts`. Spotify's rules allow exactly one per product. It is public by design.
- The extension ID is fixed by `key` in the manifest (`scripts/pack.mjs`): `gjkekodhcfbdpilmkaadbjpcoblagnoi`. The redirect address `https://gjkekodhcfbdpilmkaadbjpcoblagnoi.chromiumapp.org/` must be listed in Spotify's dashboard. Stores assign their own ID, so each store version needs its redirect address added there too. For Firefox it is always `https://c2022863f0b14f96a6d8c017acac73ac82b95e01.extensions.allizom.org/`, made from the add-on ID `playlistr@sivoninc.com`.
- Rate limits (429) wait for `Retry-After`. The longer quota pause (`QUOTA_EXCEEDED`) stops everything and is remembered until it ends. Browsers put an idle background to sleep after 30 seconds, so a background update keeps itself awake while it waits (`stayAwake` in `src/background.ts`).
- **A write can happen twice.** If the answer to a request gets lost, Chromium may send it again by itself. So the first write of a playlist replaces its contents (safe to repeat), and Spotify's own song count is checked at the end; if it is off, that playlist is filled again.
- Since 8 December 2026 an app is either Personal (the owner and 5 invited people) or Business (everyone, after Spotify approves a registered company). `ACCESS` in `src/config.ts` is `'invite'` until then and only changes the start screen. The Personal tier returns no artist genres.

### Spotify's rules that shaped this

From the developer policy in force for existing apps from 7 January 2027. Keep to them when adding features:

- No reading pages of the Spotify site or app, only the API.
- No analysing Spotify's content or feeding it to AI models. Genres come from other sources, and songs go nowhere but back to Spotify.
- No mixing in audio or content from other music services.
- Nothing that raises follower counts by itself. Clean up only unfollows.
- Follow the [design guidelines](https://developer.spotify.com/business/documentation/design): every song, artist and playlist links back to Spotify, names can be read in full, covers stay whole with 4-pixel corners, and explicit songs carry the mark.
- Credit Spotify with its logo, black on light and white on dark, never inside a sentence. It shows by itself once `Full_Logo_Black_RGB.svg` and `Full_Logo_White_RGB.svg` from the "Full Logo" download on that page are in `src/app/brand/`. Until then the credit is text.
- Don't look like Spotify.

## Storage

`chrome.storage.local`: `auth.refresh`, `auth.user`, `settings`, `draft`, `setups`, `api.blockedUntil`. Typed in `src/core/storage.ts`. Disconnect clears all of it. On updating from 0.x, the background worker removes everything else, so people connect once more.

## Permissions

`identity` (sign-in), `storage` and `unlimitedStorage` (a draft of a large library is over the normal limit), `alarms` (updates), and one site, `https://api.spotify.com/*`, because `Retry-After` can't be read without it.

## Tests

- `npm test`: the planner, edits, file formats, the atlas file itself, name matching, and creating playlists while answers get lost.
- `npm run e2e`: the built extension in Chromium. `e2e/spotify.py` is a stand-in Spotify that can deny, throttle, expire and drop connections. `e2e/run.py` presses every button, runs an accessibility scan on every screen in both themes, and writes `e2e/out/report.txt`. With `SPOTIFY_SPEC` pointing to a copy of Spotify's OpenAPI file, it also checks every request against it.
- `FIREFOX=/path/to/firefox npm run e2e:firefox`: the packed Firefox version in a real Firefox, for everything that differs between the browsers: installing, the toolbar button, the sign-in window, reading, creating, background updates, files and the clipboard. Passed in 140 (the oldest version allowed) and 162. `npx web-ext lint -s packages/firefox` checks the package against Mozilla's rules.
- A test tool that stays connected keeps the background awake, so anything about the background falling asleep has to be tested disconnected (`Run(loose=True)` in `e2e/run.py`).
- Not covered: a real Spotify account.

## Releasing

1. Change the version in `package.json`.
2. `npm run build && npm test && npm run e2e && npm run e2e:firefox`
3. Commit, including `extension/`, which people load straight from the repository.
4. Upload `packages/playlistr-X-chrome.zip` to the Chrome Web Store and Edge Add-ons, `-firefox.zip` to Firefox Add-ons with `-source.zip` as its source. Mozilla rebuilds it with `npm run build-for-amo` and compares.
