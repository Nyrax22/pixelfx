# Tabletop Turbo

Top-down toy-car drift racing on household tables. Plain HTML5 canvas, no libraries, no image files.

- 8 tracks (breakfast table, playroom rug, sandbox, bathroom, workshop, garden, snowy windowsill at night, desk at night)
- 8 cars with different stats and perks, 10 paints, 3 upgrade lines
- Drift boosts (blue → orange → purple), rocket starts, ramps, boost pads, slick and sticky patches
- Items: turbo, triple turbo, bouncy ball (homing), juice spill, bubble shield
- Grand Prix (top 3 unlocks the next track, stars) and Time Trial with ghost replay and medals
- Keyboard, touch (auto-gas) and gamepad
- CrazyGames SDK v3: loading, gameplayStart/Stop, happytime, midgame ad after a race, rewarded "double coins", cloud save through the data module

## Upload to CrazyGames

Zip `index.html` and the `js/` folder (the `store/` folder is not part of the game).

`store/` has the cover images (1920x1080, 800x1200, 800x800) and a 15 s preview video (1920x1080, 30 fps, H.264).
The landscape cover is frame 0 of the preview video, so the video matches the thumbnail.

To regenerate a cover scene locally, open `index.html?cover&seed=21&t=4.8` (add `&w=330` for a closer camera).
