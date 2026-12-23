# Store listing

Text for the Chrome Web Store, Edge Add-ons and Firefox Add-ons. The pictures here are made by `python3 scripts/store_shots.py`.

## Name

Playlistr: sort liked songs by genre

## Short description

Files your Spotify Liked Songs or any playlist into a few genre playlists. Look them over, fix what you like, then create them.

## Description

Hundreds of liked songs in one long list? Playlistr files them into a handful of playlists by genre: rock with rock, rap with rap.

You see every playlist before anything happens. Drag a song to another playlist, rename, merge, split off a sub-genre or a decade, or ask for more or fewer playlists. Songs Playlistr had to guess at stick out, and you can go through them one artist at a time. When it looks right, press Create.

- Sorts your Liked Songs, any playlist of yours, or someone else's playlist from its link
- Gives a language its own playlist when there are enough songs: Greek Hip-Hop next to Hip-Hop
- Keeps the playlists up to date with songs you like later, if you want that
- Shows which artists you follow without a single liked song, and unfollows the ones you pick
- Works without a Spotify account too: sort a CSV, a pasted list or Spotify's own data download

Your songs stay in your browser. Playlistr has no server, no ads and no tracking. Genres come from a table inside the extension, built from public domain music data.

Playlistr works with Spotify but is not made or endorsed by Spotify.

## Category and language

Entertainment, English

## Single purpose (Chrome asks for it)

Sorting the user's own music library into genre playlists on Spotify, and keeping those playlists and the artists they follow tidy.

## Why each permission is needed

| Permission | Reason |
|---|---|
| identity | Opens Spotify's own sign-in window. No password passes through the extension. |
| storage | Keeps the sign-in, an unfinished sort and settings on the user's computer. |
| unlimitedStorage | An unfinished sort of a library with thousands of songs can be larger than the normal limit. |
| alarms | Checks for newly liked songs a few times a day, only for playlists where the user switched that on. |
| https://api.spotify.com/* | Reads the songs and creates the playlists. This is the only site the extension talks to besides Spotify's sign-in and cover images. |

Remote code: none. Everything the extension runs is in the package.

## Data use answers (Chrome's privacy form)

- Collected: "Website content" (songs and playlists from the user's Spotify account) and "Authentication information" (the Spotify sign-in). Both stay on the user's computer and are not sent to the developer.
- Not sold, not used for anything but sorting, not used for credit decisions.
- Privacy policy: https://github.com/SIVON-dev/Playlistr/blob/main/PRIVACY.md

Firefox reads its answers from the manifest: "authenticationInfo" and "websiteContent", because Mozilla counts everything that leaves the browser, even back to Spotify.

## Notes for reviewers (all stores)

Everything except connecting works without an account: press "See it with sample songs" on the first page, or "Sort songs from a file".

Connecting works for Spotify accounts we have added, until Spotify opens the app to everyone. Write the email address of your Spotify test account to contact@sivoninc.com and we will add it.

Firefox only: the source package is `playlistr-X-source.zip`. `npm ci && npm run build-for-amo` writes the add-on to `dist/`, file for file what was uploaded. `atlas.bin` is a data file with genres per artist.
