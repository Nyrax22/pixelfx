// The traps as buildings: pixel-art towers drawn once per kind and level and cached. Each level
// reads at a glance: rough wood and stone, then iron and dressed stone, then black stone, crimson
// and gold. Turret heads are separate sprites so the renderer can swing them toward a target.

import { Pix, cardIcon } from "./sprites.js";

const INK = "#0a0608";
const MAT = [
  { st: ["#1c1618", "#30262a", "#4a3c40", "#64545a"], tr: ["#2a1810", "#4e3018", "#76492a", "#9c6a3e"], ac: "#8a7a6a" },
  { st: ["#1a1a22", "#34323e", "#504c5c", "#6e6a7c"], tr: ["#1e2430", "#3a4456", "#66748e", "#a6b2c8"], ac: "#c8d0e0" },
  { st: ["#100810", "#28121a", "#44202a", "#6a2c36"], tr: ["#4a2a0c", "#8a5a18", "#c8902a", "#ffd25a"], ac: "#ff3a4a" },
];
const memo = new Map();
const cached = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };

/** Stone blocks with mortar lines, lit from the upper left. */
function masonry(px, x, y, w, h, S, seed = 0) {
  px.rect(x, y, w, h, S[1]);
  for (let j = 0; j < h; j++) {
    const row = Math.floor(j / 4), off = row % 2 ? 3 : 0;
    for (let i = 0; i < w; i++) {
      const edge = j % 4 === 3 || (i + off) % 6 === 5;
      if (edge) px.set(x + i, y + j, S[0]);
      else if (j % 4 === 0 || (i + off) % 6 === 0) px.set(x + i, y + j, S[2]);
    }
  }
  px.vline(x, y, h, S[2]); px.vline(x + w - 1, y, h, S[0]);
  for (let i = 0; i < w; i += 7) px.set(x + ((i * 13 + seed) % w), y + ((i * 7 + seed) % h), S[3]);
}

/** The body of a tower without its turning head: [canvas, pivot x, pivot y] in sprite pixels. */
export function towerBody(id, lvl) {
  return cached(`${id}:${lvl}`, () => {
    const M = MAT[lvl - 1];
    if (id === "arrow") {
      const W = 30, H = 52, px = new Pix(W, H), cx = 15;
      // plinth, column, crenellated top
      masonry(px, 3, H - 6, 24, 6, M.st, 3);
      masonry(px, 8, 14, 14, H - 20, M.st, 7);
      masonry(px, 5, 8, 20, 7, M.st, 1);
      for (const x of [5, 11, 17, 23]) px.rect(x, 5, 3, 3, M.st[2]);
      px.rect(13, 22, 4, 8, INK); px.rect(14, 23, 2, 6, "#3a0e14"); // arrow slit
      if (lvl >= 2) { px.hline(8, 20, 14, M.tr[1]); px.hline(8, 34, 14, M.tr[1]); px.hline(8, 21, 14, M.tr[2]); }
      if (lvl === 3) {
        // a torn crimson banner and a gold skull
        px.rect(9, 16, 5, 14, "#7a0a14"); px.rect(10, 16, 3, 13, "#b0101e"); px.set(9, 30, "#7a0a14"); px.set(12, 30, "#b0101e"); px.set(10, 31, "#7a0a14");
        px.oval(cx + 3, 11, 2.5, 2.2, M.tr[3]); px.set(cx + 2, 11, INK); px.set(cx + 4, 11, INK);
      }
      px.outline(INK);
      return [px.canvas(), cx, 6];
    }
    if (id === "tesla") {
      const W = 26, H = 52, px = new Pix(W, H), cx = 13;
      masonry(px, 2, H - 6, 22, 6, M.st, 5);
      // a stone stem wound with copper coils
      px.rect(9, 12, 8, H - 18, M.st[1]); px.vline(9, 12, H - 18, M.st[2]);
      const cu = lvl === 3 ? ["#5a1018", "#a01c2a", "#ff4a5a"] : ["#5a2814", "#a0582a", "#eaa65a"];
      for (let y = 14; y < H - 8; y += 3) { px.hline(7, y, 12, cu[0]); px.hline(8, y, 10, cu[1]); px.set(9, y, cu[2]); }
      // torus
      px.oval(cx, 10, 10, 4, M.tr[0]); px.oval(cx, 9.5, 9, 3, M.tr[2]); px.oval(cx, 9, 6, 1.6, M.tr[0]);
      if (lvl >= 2) for (const x of [3, 22]) { px.vline(x, 4, 7, M.tr[1]); px.set(x, 3, M.tr[3]); }
      if (lvl === 3) { px.vline(cx, 0, 5, M.tr[3]); px.set(cx, 0, "#ffffff"); }
      px.outline(INK);
      return [px.canvas(), cx, 6];
    }
    if (id === "flame") {
      const W = 30, H = 30, px = new Pix(W, H), cx = 15;
      masonry(px, 3, H - 6, 24, 6, M.st, 2);
      // an iron dragon's head breathing up out of the floor
      const ir = lvl === 3 ? ["#1a0a0c", "#3a141a", "#6a2430", "#9a3a44"] : ["#14121a", "#2c2836", "#4c4658", "#78708a"];
      px.rect(9, 12, 12, 12, ir[1]); px.vline(9, 12, 12, ir[2]);
      px.oval(cx, 11, 9, 6, ir[1]); px.oval(cx - 2, 9, 6, 3, ir[2]);
      px.rect(6, 12, 18, 3, INK); px.rect(7, 13, 16, 1, "#ff6a1a"); // jaws glowing
      px.set(10, 8, "#ffd25a"); px.set(20, 8, "#ffd25a");           // eyes
      if (lvl >= 2) { px.line(6, 6, 9, 9, M.tr[2]); px.line(24, 6, 21, 9, M.tr[2]); }
      if (lvl === 3) { px.line(4, 2, 8, 7, M.tr[3]); px.line(26, 2, 22, 7, M.tr[3]); }
      px.outline(INK);
      return [px.canvas(), cx, 12];
    }
    if (id === "nest") {
      const W = 34, H = 22, px = new Pix(W, H), cx = 17;
      const fl = lvl === 3 ? ["#1a0a10", "#4a1424", "#7a2034", "#b03a4a"] : ["#0e1a0a", "#1e3410", "#345a1c", "#5a8a2a"];
      px.oval(cx, 16, 16, 6, fl[1]); px.oval(cx - 2, 14, 12, 5, fl[2]); px.oval(cx - 4, 12, 6, 2.5, fl[3]);
      const eggs = lvl === 1 ? [[11, 11], [20, 10]] : lvl === 2 ? [[9, 12], [16, 9], [23, 11]] : [[8, 12], [14, 8], [20, 9], [26, 12]];
      for (const [x, y] of eggs) { px.oval(x, y, 3, 3.5, "#c8e8a0"); px.oval(x - 0.6, y - 0.8, 1.6, 1.8, "#f4ffe0"); px.set(x + 1, y + 1, "#7aa858"); }
      if (lvl === 3) for (const x of [6, 28]) { px.line(x, 18, x + (x < cx ? 3 : -3), 6, "#e8dcc8"); }
      px.outline(INK);
      return [px.canvas(), cx, 10];
    }
    // spikes: a plate in the road
    const W = 28, H = 8, px = new Pix(W, H);
    px.rect(1, 5, 26, 3, MAT[lvl - 1].st[1]); px.hline(1, 5, 26, MAT[lvl - 1].st[2]);
    for (let x = 3; x < 26; x += lvl === 3 ? 3 : 4) px.set(x, 4, INK);
    px.outline(INK);
    return [px.canvas(), 14, 6];
  });
}

/** The crossbow on top of the arrow tower, pointing right, pivot at its middle. */
export function crossbow(lvl) {
  return cached(`xbow:${lvl}`, () => {
    const W = 22, H = 15, px = new Pix(W, H), M = MAT[lvl - 1];
    const wood = M.tr;
    px.rect(2, 6, 16, 3, wood[1]); px.hline(2, 6, 16, wood[2]); // stock
    px.rect(16, 5, 4, 5, M.st[2]);                              // bolt head
    px.set(20, 7, "#e8e8f0");
    // bow arms
    px.line(13, 7, 11, 1, wood[2]); px.line(13, 7, 11, 13, wood[2]);
    px.line(12, 7, 10, 1, wood[1]); px.line(12, 7, 10, 13, wood[1]);
    px.line(11, 1, 5, 7, "#d8d0c0"); px.line(11, 13, 5, 7, "#d8d0c0"); // string
    if (lvl === 3) { px.line(15, 7, 13, 0, wood[3]); px.line(15, 7, 13, 14, wood[3]); px.set(19, 6, "#ff3a4a"); }
    px.outline(INK);
    return [px.canvas(), 9, 7];
  });
}

/** The stone pad of an empty build spot. */
export function pad() {
  return cached("pad", () => {
    const px = new Pix(26, 7);
    px.rect(1, 2, 24, 5, "#2a2226"); px.hline(1, 2, 24, "#4a3e42"); px.hline(1, 6, 24, "#140e10");
    for (const x of [6, 13, 20]) { px.rect(x - 1, 3, 3, 2, "#5a0a14"); px.set(x, 3, "#ff3a4a"); }
    px.outline(INK);
    return [px.canvas(), 13, 5];
  });
}

// ---------------------------------------------------------------- painted towers
import arrow1 from "../assets/t_arrow1.png";
import arrow2 from "../assets/t_arrow2.png";
import arrow3 from "../assets/t_arrow3.png";
import tesla1 from "../assets/t_tesla1.png";
import tesla2 from "../assets/t_tesla2.png";
import tesla3 from "../assets/t_tesla3.png";
import { createFx, createFrame, clearFrame, composite } from "../../../src/core/index.js";
import * as brazier from "../../../src/fx/fire/brazier.js";

const img = (src) => { const i = new Image(); i.src = src; return i; };
const ART = { arrow: [arrow1, arrow2, arrow3].map(img), tesla: [tesla1, tesla2, tesla3].map(img) };
/** The painted sprite for a tower, or null when this kind is drawn by hand. */
export const towerArt = (id, lvl) => { const i = ART[id]?.[lvl - 1]; return i && i.complete && i.naturalWidth ? i : null; };

// the flame vent is a burning brazier from the effect library, crimson at the top level
const BLOOD_FIRE = ["#2a0610", "#5a0a18", "#9a1020", "#d81c30", "#ff3a4a", "#ff7a6a", "#ffc0a0", "#ffe8d8", "#ffffff"];
const fires = {};
/** A canvas holding the brazier at game time t (shared by every flame vent of that level). */
export function fireCanvas(lvl, t) {
  const k = lvl === 3 ? 3 : 1;
  let F = fires[k];
  if (!F) {
    const [w, h] = brazier.meta.size, [ox, oy] = brazier.meta.origin;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    F = fires[k] = { fx: createFx(brazier, { x: ox, y: oy, seed: 3 + k, ...(k === 3 ? { palette: BLOOD_FIRE } : {}) }), frame: createFrame(w, h), cv, img: cv.getContext("2d").createImageData(w, h), t: -1, ox, oy };
  }
  const q = Math.floor(t * 20) / 20;
  if (q !== F.t) {
    F.fx.update(F.t < 0 ? 1 : Math.max(0, q - F.t)); F.t = q;
    clearFrame(F.frame);
    F.fx.draw(F.frame);
    F.img.data.fill(0);
    composite(F.frame, F.img.data, null);
    F.cv.getContext("2d").putImageData(F.img, 0, 0);
  }
  return F;
}
/** A small picture of a tower for menus. */
export function towerIcon(id, lvl = 1) {
  const a = towerArt(id, lvl);
  if (a) { const c = document.createElement("canvas"); c.width = a.naturalWidth; c.height = a.naturalHeight; c.getContext("2d").drawImage(a, 0, 0); return c; }
  if (id === "flame") { const F = fireCanvas(lvl, 1.2), c = document.createElement("canvas"); c.width = 80; c.height = 110; c.getContext("2d").drawImage(F.cv, -16, -20); return c; }
  if (id === "spike") return cardIcon("spike");
  return towerBody(id, lvl)[0];
}
