// Bundle the game and inline it, with its pixel font, into one HTML file: games/ruinspire/dist/index.html
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const r = await build({ entryPoints: [join(here, "main.js")], bundle: true, minify: process.env.NOMIN ? false : true, format: "iife", target: "es2020", write: false });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
// the pixel font, inlined: the first screen needs nothing from the network
const font = (f) => `url(data:font/woff2;base64,${readFileSync(join(here, "fonts", f)).toString("base64")}) format("woff2")`;
const fonts = `@font-face{font-family:"Galmuri11";src:${font("Galmuri11.woff2")};font-weight:400;font-display:block}` +
  `@font-face{font-family:"Galmuri11";src:${font("Galmuri11-Bold.woff2")};font-weight:700;font-display:block}`;
const html = readFileSync(join(here, "index.template.html"), "utf8").replace("/*FONTS*/", () => fonts).replace("/*BUNDLE*/", () => js);
mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist", "index.html"), html);
console.log(`dist/index.html  ${(html.length / 1024).toFixed(0)} KB`);
