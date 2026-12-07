# Tiki Pinball Quest

A roguelike pinball game for the browser. Flip through cursed jungle temples, hit score targets,
collect relics that stack into combos, and topple three boss idols. Built for CrazyGames.

- Pure Canvas 2D and plain JavaScript, no engine, no build step. Open `index.html` through any static server.
- Custom pinball physics (`js/physics.js`): capsule walls, bumpers, rotating flippers, 720 Hz collision steps.
- 5 table layouts, 3 themed acts, 3 bosses, 33 relics, 6 balls, 5 permanent perks, 9 temple twists, a daily seeded run and an endless mode.
- Sound effects and music are synthesized with WebAudio, so there are no audio files to load. Total size is about 150 KB.
- CrazyGames SDK v3 is loaded in the background (`js/sdk.js`): gameplay start/stop, happytime on boss kills,
  midgame ads between temples, a rewarded ad for a second chance. Without the SDK every call is a no-op.

Controls: Left / Right arrows (or A / D) flip, hold Space to launch, Space while playing nudges, P pauses.
Touch: left or right half of the screen flips; touch and hold to launch.

Fonts: Lilita One and Nunito, SIL Open Font License 1.1.
