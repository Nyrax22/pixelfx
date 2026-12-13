// Bundle the game and inline it into one HTML file: games/candle-spirit/dist/index.html
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const r = await build({ entryPoints: [join(here, "main.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = readFileSync(join(here, "index.template.html"), "utf8").replace("/*BUNDLE*/", () => js);
mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist", "index.html"), html);
console.log(`dist/index.html  ${(html.length / 1024).toFixed(0)} KB`);
