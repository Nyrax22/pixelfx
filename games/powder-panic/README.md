# Powder Panic: Avalanche Escape

A 3D arcade snowboarding game for the browser, built for CrazyGames. An avalanche breaks loose
behind you; carve down an endless mountain, hit kickers, land backflips and 360s for speed boosts,
and never let the wall of snow catch you.

Everything is code: models are built from primitives, sounds and music are synthesized at runtime,
and the only files besides the script are two font weights. The whole game is about 650 KB
(about 170 KB gzipped) and the first screen is up in about a second.

## Play

- **Desktop:** `← →` / `A D` steer · `Space` jump · hold `Space` off a ramp to flip, let go before you land ·
  `←/→` in the air to spin · `P` / `Esc` pause
- **Touch:** drag to steer · tap (or swipe up) to jump · touch and hold in the air to flip · drag in the air to spin

## What's in it

- Endless procedural mountain in chunks, with a guaranteed safe line that the coin trail traces
- Four biomes that blend into each other: Pine Valley, Glacier Pass, Sunset Ridge, Aurora Night
- Hazards: pines, rocks, fallen logs, cabins, ice crystals and slippery ice, rolling snowballs, a yeti
- Fun stuff: kickers and big kickers, slalom gates, boost pads, snowmen to smash, gems
- Power-ups: coin magnet, shield, rocket board, double score
- Tricks: multi-backflips, 360/720 spins, PERFECT landings, combo multiplier, boosts on landing
- Meta: 6 riders, 6 boards with stats and trails, 4 upgrades x 5 levels, rotating missions and a rank multiplier
- First-run tutorial, pause, settings (music, sound, graphics quality, tutorial replay), auto quality drop on slow devices
- CrazyGames SDK v3: loading/gameplay events, happytime on a new best, midgame ads between runs,
  rewarded ads (revive once per run, double coins), cloud save via the data module, mute setting.
  Every call is optional: the game runs the same without the SDK.

## Build

```sh
npm install
npm run build        # -> dist/ (upload the contents of dist/ as the game)
npm run dev          # build and serve on http://localhost:8080
```

URL flags for testing: `?nosdk` skips the SDK, `?fakeads` makes rewarded ads succeed instantly,
`?auto` lets the autopilot play a real run.

`?capture=WxH&seed=N` is the deterministic frame-by-frame mode used to record the trailer and covers
(see `window.__cap` in `src/main.js`).

## Files

| file | what |
|---|---|
| `src/main.js` | boot, main loop, capture API |
| `src/game.js` | modes, collisions, scoring, camera, effects, shop stage |
| `src/world.js` | terrain chunks, patterns, obstacles, coins, moving hazards |
| `src/player.js` | snowboard physics, tricks, rider animation |
| `src/track.js` | the mountain: centre line, height, safe line |
| `src/models.js` | every 3D model, built from primitives |
| `src/env.js` | sky, mountains, snowfall, stars, aurora, lights, biome blending |
| `src/avalanche.js` | the avalanche |
| `src/fx.js` | particles and ribbon trails |
| `src/audio.js` | synthesized sound effects and music |
| `src/ui.js`, `src/index.html`, `src/style.css` | menus, shop, missions, HUD |
| `src/sdk.js` | CrazyGames SDK wrapper |
| `src/data.js` | riders, boards, upgrades, biomes, missions |

Font: Fredoka (SIL Open Font License, `public/fonts/OFL.txt`). Engine: three.js (MIT).

## Store assets (`store/`)

- `powder-panic-upload.zip`: the built game (`dist/`), ready to upload
- `cover_landscape.png` 1920x1080, `cover_portrait.png` 800x1200, `cover_square.png` 800x800, plus `_nologo` versions
- `trailer.mp4`: 18 s, 1920x1080, 30 fps. Its first frame is exactly `cover_landscape.png`
  (`trailer_nologo.mp4` starts on `cover_landscape_nologo.png`)

All of these were rendered from the game itself with the capture mode, not drawn separately.
