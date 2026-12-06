# Sky Putt Islands

A 3D mini golf game on floating islands, built for CrazyGames. Drag anywhere to
aim, release to putt. 36 holes across four islands, an endless mode with
hearts, a ball shop, and a soundtrack and effects synthesised live in the
browser.

- **Meadow Isle**: windmills, spinners, bumpers, ponds.
- **Sunset Dunes**: sand traps, sliding blocks, boost pads, rail-less edges.
- **Frostpeak**: ice, jumps over the clouds, icy water.
- **Ember Peak**: lava pockets, everything at once.

## How it is made

- `src/core/course.js` generates every hole from a seed: a path on a grid,
  rooms, slopes, drops, jumps, hazards, obstacles, coins, rails and a
  floating-island border.
- `src/core/physics.js` is a fixed-step ball simulation (slopes, friction per
  surface, rails, moving obstacles, airtime, the cup's lip).
- `src/core/bot.js` is a golfer that searches shots with that same
  simulation. `tools/precompute.mjs` uses it to choose seeds that play well
  and to set par for every hole (`src/data/holes.js`).
- `src/render/` draws it all with three.js: merged low-poly geometry, a
  shader sky, a cloud sea, particles.
- `src/audio.js` makes every sound and the music with Web Audio.
- `src/sdk.js` wraps the CrazyGames SDK v3 (gameplay events, midgame and
  rewarded ads, cloud saves). Every call is a no-op without the SDK.

## Build

```sh
npm install
node tools/precompute.mjs   # optional: re-pick seeds and par
node tools/build.mjs        # dist/crazygames/index.html and dist/web/index.html
```

Each build is a single HTML file (about 750 KB) with the code and font
inlined, so the first screen appears in about two seconds. The CrazyGames build
also loads the SDK script.

Controls: drag to aim and set power, release to putt. Rotate the camera with
the on-screen arrows, A/D or arrow keys, right-drag or two fingers. Wheel or
pinch zooms. M toggles the overview, Esc pauses.
