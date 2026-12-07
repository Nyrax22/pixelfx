# Dumpling Rumble

A 3D physics knockout brawler for the browser. Dumplings ram each other off kitchen arenas into the soup.
Last one on the plate wins.

- **Genre:** arena knockout brawler (party / .io style), single player vs. AI
- **Tech:** three.js (WebGL, toon shading), Web Audio synthesis (no audio files), plain ES modules bundled with esbuild
- **Content:** 8 dumplings with different stats, 10 toppers, 6 arenas with their own hazards, 18 career stages
  (54 stars), quick match, 12 trophies, daily treat, 5 power-ups
- **Controls:** WASD / arrows to move, Space / J / Shift to dash. Mouse: hold left button to steer, right click to dash.
  Touch: drag the left side, tap the right side. Gamepads work.

## Build

```sh
npm install
node build.mjs        # writes public/game.js
```

`public/` is the whole game: `index.html`, `game.js`, `fonts/`. Serve it from any static host, or zip it.

## CrazyGames

- The CrazyGames SDK v3 loads only when the game runs on a crazygames domain, so the same build works anywhere.
  It calls `loadingStart/Stop`, `gameplayStart/Stop`, `happytime` on a win, a midgame ad every third match, and an
  optional rewarded ad to double the coins of a match. Progress saves through the SDK's data module there, and
  to localStorage elsewhere.
- Upload: zip the contents of `public/` (index.html at the root of the zip).
- Covers in `covers/`: 1920x1080, 800x1200 and 800x800, rendered from the game itself.
- Size: about 0.7 MB in total. The first screen is ready in about a second on a local server.

## Layout

| file | what it does |
|---|---|
| `src/main.js` | renderer, camera, screens, game flow, shop, trophies |
| `src/match.js` | fighters, physics, knockback and steam, power-ups, AI |
| `src/arenas.js` | the six arenas: ground test, hazards, visuals; the soup bowl around them |
| `src/models.js` | procedural toon models: dumplings, toppers, power-ups |
| `src/fx.js` | particles, steam, floating text, screen shake |
| `src/audio.js` | synthesized sound effects and the two music loops |
| `src/platform.js` | CrazyGames SDK wrapper, save data, keyboard / mouse / touch / gamepad input |
| `src/data.js` | characters, toppers, arenas, stages, trophies |
