// Bundle the game and inline it, with its pixel font, into one HTML file: games/ruinspire/dist/index.html
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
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
const first0 = { ...(existsSync(join(art, "bg0.png")) ? { bg: { bg0: png("bg0.png") } } : {}), ...(Object.keys(rooms).length ? { rooms } : {}) };
const first = Object.keys(first0).length ? `window.__ART0=${JSON.stringify(first0)};` : "";
const pack = { cards: {}, bg: {} };
if (existsSync(join(art, "cards"))) for (const f of readdirSync(join(art, "cards")).sort()) if (/\.(png|webp)$/.test(f)) pack.cards[f.replace(/\.\w+$/, "")] = png("cards/" + f);
for (const k of ["bg1", "bg2", "bg3", "bg4", "bg5"]) if (existsSync(join(art, k + ".png"))) pack.bg[k] = png(k + ".png");
if (existsSync(join(art, "title.png"))) pack.tower = png("title.png");
const html = readFileSync(join(here, "index.template.html"), "utf8").replace("/*FONTS*/", () => fonts).replace("/*BUNDLE*/", () => first + js);
mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist", "index.html"), html);
const packJs = `window.__ARTPACK=${JSON.stringify(pack)};`;
writeFileSync(join(here, "dist", "art.js"), packJs);
console.log(`dist/index.html  ${(html.length / 1024).toFixed(0)} KB, dist/art.js  ${(packJs.length / 1024).toFixed(0)} KB`);
