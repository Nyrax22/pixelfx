// Bundle the game and inline it, with its pixel font, into one HTML file: games/ruinspire/dist/index.html
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const r = await build({ entryPoints: [join(here, "main.js")], bundle: true, minify: process.env.NOMIN ? false : true, format: "iife", target: "es2020", write: false });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
// the pixel font, inlined: the first screen needs nothing from the network
const font = (f) => `url(data:font/woff2;base64,${readFileSync(join(here, "fonts", f)).toString("base64")}) format("woff2")`;
const fonts = `@font-face{font-family:"Galmuri11";src:${font("Galmuri11.woff2")};font-weight:400;font-display:block}` +
  `@font-face{font-family:"Galmuri11";src:${font("Galmuri11-Bold.woff2")};font-weight:700;font-display:block}`;
// the painted pictures (tools/art.py): the title's backdrop goes in the page, the rest in art.js, fetched after
// the first screen is up
const art = join(here, "art"), png = (f) => `data:image/${f.endsWith(".webp") ? "webp" : "png"};base64,${readFileSync(join(art, f)).toString("base64")}`;
// (the map's room tokens are small, and the map comes soon after the title: they go in the page too)
const rooms = {};
if (existsSync(join(art, "rooms"))) for (const f of readdirSync(join(art, "rooms")).sort()) {
  const m = f.match(/^(.+)-([sl])\.png$/);
  if (m) (rooms[m[1]] = rooms[m[1]] || {})[m[2]] = png("rooms/" + f);
}
// (and the heroes' painted faces, for the battle HUD: a few KB)
const heroes = {};
if (existsSync(join(art, "heroes"))) for (const f of readdirSync(join(art, "heroes")).sort()) {
  const m = f.match(/^(.+)-([sl])\.png$/);
  if (m) (heroes[m[1]] = heroes[m[1]] || {})[m[2]] = png("heroes/" + f);
}
const first0 = { ...(existsSync(join(art, "bg0.png")) ? { bg: { bg0: png("bg0.png") } } : {}), ...(Object.keys(rooms).length ? { rooms } : {}), ...(Object.keys(heroes).length ? { heroes } : {}) };
const first = Object.keys(first0).length ? `window.__ART0=${JSON.stringify(first0)};` : "";
const pack = { cards: {}, bg: {} };
if (existsSync(join(art, "cards"))) for (const f of readdirSync(join(art, "cards")).sort()) if (/\.(png|webp)$/.test(f)) pack.cards[f.replace(/\.\w+$/, "")] = png("cards/" + f);
for (const k of ["bg1", "bg2", "bg3", "bg4", "bg5"]) if (existsSync(join(art, k + ".png"))) pack.bg[k] = png(k + ".png");
if (existsSync(join(art, "title.png"))) pack.tower = png("title.png");
const packJs = `window.__ARTPACK=${JSON.stringify(pack)};`;
const hash = (t) => createHash("sha256").update(t).digest("hex").slice(0, 10);
// art.js is asked for with its own hash, so no browser or cache keeps an old one after an update
const artv = hash(packJs);
const html = readFileSync(join(here, "index.template.html"), "utf8").replace("/*FONTS*/", () => fonts).replace("/*BUNDLE*/", () => `window.__ARTV="${artv}";` + first + js);
mkdirSync(join(here, "dist", "icons"), { recursive: true });
writeFileSync(join(here, "dist", "index.html"), html);
writeFileSync(join(here, "dist", "art.js"), packJs);
// the app shell (pwa/): the manifests, the icons, and the service worker, whose cache is named after this build
const pwa = join(here, "pwa");
let all = html + packJs;
for (const f of ["manifest.webmanifest", "manifest.ko.webmanifest"]) {
  const t = readFileSync(join(pwa, f), "utf8");
  JSON.parse(t);
  writeFileSync(join(here, "dist", f), t);
  all += t;
}
for (const f of readdirSync(join(pwa, "icons")).sort()) {
  copyFileSync(join(pwa, "icons", f), join(here, "dist", "icons", f));
  all += hash(readFileSync(join(pwa, "icons", f)));
}
writeFileSync(join(here, "dist", "sw.js"), readFileSync(join(pwa, "sw.js"), "utf8").replace("__VER__", hash(all)).replace("__ARTV__", artv));
console.log(`dist/index.html  ${(html.length / 1024).toFixed(0)} KB, dist/art.js  ${(packJs.length / 1024).toFixed(0)} KB`);
