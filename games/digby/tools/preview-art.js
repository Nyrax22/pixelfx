// Dev only: lays every generated sprite out on one sheet (bundled to /tmp and screenshotted).
import { loadImages } from "../src/assets.js";
import { buildArt, relicArt } from "../src/art.js";
import { RELICS } from "../src/data.js";

loadImages().then((img) => {
  const t0 = performance.now();
  const A = buildArt(img);
  const R = relicArt(RELICS);
  const ms = performance.now() - t0;
  const c = document.createElement("canvas");
  c.width = 1400; c.height = 1300;
  document.body.appendChild(c);
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.fillStyle = "#2a2a3a"; g.fillRect(0, 0, c.width, c.height);
  let x = 10, y = 10, rowH = 0;
  const put = (im, s = 1) => {
    if (x + im.width * s > c.width - 10) { x = 10; y += rowH + 8; rowH = 0; }
    g.drawImage(im, x, y, im.width * s, im.height * s);
    x += im.width * s + 6; rowH = Math.max(rowH, im.height * s);
  };
  const br = () => { x = 10; y += rowH + 12; rowH = 0; };
  Object.values(A.tiles).forEach((t) => put(t)); br();
  Object.values(A.walls).forEach((t) => put(t)); br();
  A.ores.forEach((o) => put(o[0])); br();
  A.oreIcons.forEach((o) => put(o, 2)); put(A.chest); put(A.relic); put(A.gas[0]); put(A.boulder); put(A.icicle); put(A.station); put(A.lava[0]); A.cracks.forEach((cr) => put(cr)); br();
  Object.values(A.enemies).forEach((e) => { put(e[0].r); put(e[1].r); }); br();
  put(A.bossHead[0].r); put(A.bossHead[1].r); put(A.bossSeg); put(A.bossTail); put(img.mole); br();
  Object.values(A.icons).forEach((i) => put(i, 2)); br();
  R.on.forEach((i) => put(i)); br();
  Object.values(A.build).forEach((b) => put(b)); A.trees.forEach((t) => put(t)); A.bushes.forEach((b) => put(b)); put(A.grass);
  g.fillStyle = "#fff"; g.font = "16px monospace"; g.fillText(`buildArt ${ms.toFixed(0)} ms`, 10, c.height - 10);
  window.__done = true;
});
