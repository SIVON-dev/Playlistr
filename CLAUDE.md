# Playlistr

Chrome extension (Manifest V3, version 0.7.0) that sorts Spotify Liked Songs or a playlist into genre playlists and bulk follows or unfollows artists. It uses Spotify, ReccoBeats, Deezer, Last.fm and MusicBrainz.

## Important

This folder holds only the **built extension**. `background.js` and `assets/*.js` are bundled output, and the original source isn't here. For anything beyond a small fix, ask Alex where the source is; changes made here are lost at the next build.

## Try it

`chrome://extensions`, turn on Developer mode, Load unpacked, choose this folder. Reload the extension after each change.

- Pages: `popup/index.html`, `options/index.html`. Service worker: `background.js`.
- Keep `key` in `manifest.json`: it fixes the extension ID, which sign-in redirects can depend on.
- Git repository: SIVON-dev/Playlistr (**public**, branch `main`). Anything pushed there can be seen by anyone, so never commit keys or passwords.
