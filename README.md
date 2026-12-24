# Rosablock

A calm, nostalgic falling-block puzzle for iOS and Android, built with React Native (Expo). Soft, muted colors that are easy on the eyes, synthesized "sweet" sounds, and a game that works fully offline.

[Türkçe](README.tr.md)

## Features

- **Six modes**
  - **Marathon**: classic, 15 levels; speed rises as you clear lines; ends at 150 lines.
  - **Sprint**: clear 40 lines as fast as you can (timed).
  - **Calm**: no speed-ups, play at your own pace; it ends when the board fills up.
  - **Ultra**: score as much as you can in 2 minutes.
  - **Party**: clear lines with two pieces in a row and the next piece is a bomb (it clears the 3x3 area where it lands); clearing four rows slows time down for 10 seconds.
  - **Dig**: the board starts with junk rows (6, 10 or 14, by difficulty); clear them all as fast as you can.
- **Two ways to play**
  - **Gestures** (full screen): tap to rotate, drag sideways to move, hold to drop, speeding up the longer you hold, flick down to hard drop.
  - **Buttons**: a compact 2x2 pad next to a status box, built for one thumb; a small ⇄ button swaps the sides.
- **Classic falling-block rules**: SRS rotation with wall kicks, 7-bag randomizer, the next three pieces shown, ghost piece, hold piece (once per piece), level-based gravity and a lock delay (half a second to slide and rotate a landed piece).
- **Scoring**: rows x level, combos, back-to-back four-row clears (x1.5) and a perfect clear bonus, with pop-up text for each.
- **Feel**: cleared rows flash before they collapse, the board shakes on a 3 or 4 line clear, haptics scale with the number of rows, and a haze fills the board when the game ends.
- **Autosave and resume**: every mode keeps its own saved game; picking a mode with a saved game asks "Continue / Start over", and a continued game starts with a 3-2-1 countdown.
- **Best scores** per mode (Sprint keeps the best time).
- **Languages**: English and Turkish (follows the device language, changeable in Settings).
- **Accessibility**: a colorblind-friendly piece palette (Okabe-Ito based) in Settings.
- **How to play**: opens by itself the first time, and is always one tap away (home screen and pause menu).
- **Themes**: Rose, Lavender and Mint, the last two with soft vector backdrops (lavender sprigs, mint branches).
- **Sound**: soft marimba and bell-like effects and a calm music loop, all synthesized by a script (no samples). Effects and music have separate switches; the phone's silent switch is respected.
- **Ads**: a rewarded ad can continue a game once after game over (the top 10 rows are cleared); an interstitial may appear between games, paced so it is not annoying. Consent is asked where the law requires it.

## Tech

- Expo SDK 58, React Native 0.88, React 19, TypeScript (strict)
- `@react-native-async-storage/async-storage`: best scores, settings, saved games
- `expo-audio`, `expo-haptics`, `react-native-svg`, `react-native-safe-area-context`
- `react-native-google-mobile-ads`: AdMob (rewarded and interstitial) with UMP consent

Gameplay needs no network; only ads do.

## Getting started

```bash
npm install
npm run typecheck      # strict TypeScript check
npm test               # game engine, saved games and ad pacing (vitest)
npx expo start         # dev server
```

Parts of the app have native code (ads, audio, haptics, SVG). A development or TestFlight build is the reference; features whose native module is missing (ads, sound) are skipped instead of crashing.

Regenerate the sounds and the music (needs `ffmpeg` for the music):

```bash
node scripts/makeSounds.mjs
```

## Project structure

```
App.tsx                  entry point: providers and screen routing
src/
  ads/                   AdMob: rewarded, interstitial, pacing, consent
  app/AppContext.tsx     settings, theme and translations for the whole app
  components/            Board, Controls, GestureArea, ScoreBoard, Dialog, ThemeBackground ...
  constants/             tetrominoes (SRS shapes and kicks), modes, themes, vector backdrops
  game/engine.ts         the game engine: pure functions, no React (tested in tests/)
  hooks/useTetris.ts     the React hook that runs the engine (clock, gravity, app state)
  i18n/strings.ts        English and Turkish texts
  screens/               Home, Game, Settings
  settings/              settings model, defaults and storage
  utils/                 saves, storage, haptics, sound, gesture tracker, formatting
scripts/makeSounds.mjs   synthesizes the sounds and the music
```

The engine in `src/game/engine.ts` is plain functions on an immutable `GameState` (collision, rotation with kicks, line clearing, scoring, hold, revive), driven by a thin hook that owns the timers.

## Web version

The same code also runs in the browser at https://mifarosa.com/rosablock/ as an installable app (PWA) that works offline. It has **no ads**: Metro picks the `*.web.ts` files in `src/ads/` instead of the AdMob ones, and the one continue per game is free. Computers get keyboard controls (`src/hooks/useGameKeys.web.ts`) and, in a big enough window, a layout of their own with a navigation bar and panels beside the board (`src/hooks/useWideLayout.web.ts`).

```bash
npm run web                                      # dev server
npm run build:web                                # production build in dist/web
npm run build:web -- ../mifarosa.github.io/public  # build and copy into the site repository
```

`public/` holds the page, the manifest and the icons, `web/sw.js` the service worker. The build fails if ad code ends up in the web bundle.

## Release

Builds run on GitHub (`.github/workflows/ios-build.yml`) with EAS. See [RELEASE.md](RELEASE.md) for setup, TestFlight and the ads checklist.

Real ads are on only in the `store` EAS build profile (it sets `EXPO_PUBLIC_ADS_LIVE`); every other build shows Google's test ads. The App Store submission kit (texts, privacy answers, checklist) is in [STORE.md](STORE.md).
