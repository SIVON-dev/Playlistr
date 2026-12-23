# Playlistr

Browser extension (Manifest V3, version 1.0) that sorts Spotify Liked Songs or a playlist into genre playlists, keeps them updated and cleans up followed artists. TypeScript, Preact, Vite. Read `docs/ARCHITECTURE.md` before changing how something works.

## Important

- The source is in `src/`. `extension/` is **built output**, committed so people can load it from the repository: never edit it, run `npm run build`.
- Git repository: SIVON-dev/Playlistr (**public**, branch `main`). Anything pushed there can be seen by anyone, so never commit keys or passwords. The Spotify Client ID in `src/config.ts` is public by design.
- Keep `KEY` in `scripts/pack.mjs`: it fixes the extension ID, which Spotify's sign-in address depends on.
- Spotify's developer policy limits what may be added (see "Spotify's rules that shaped this" in the architecture doc). One Client ID, API only, no other music services, no bulk following.
- MusicBrainz tags may be used to measure accuracy, never in anything that ships.

## Commands

- `npm run build` type-checks, builds, and writes `extension/` and `packages/`
- `npm test` unit tests, `npm run e2e` the click-through in Chromium against a stand-in Spotify, `FIREFOX=/path/to/firefox npm run e2e:firefox` the same in Firefox
- Try it: `chrome://extensions`, Developer mode, Load unpacked, choose `extension/`. Reload it there after each build.

## Style

UI text is plain and short: say what happens, no em dashes, no marketing words. Amber is only for the next step and for guesses. Sorting code stays pure and deterministic.
