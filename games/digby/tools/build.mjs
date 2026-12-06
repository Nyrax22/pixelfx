// Builds the game into one self-contained file: dist/index.html (scripts, styles, art and fonts inlined).
// node games/digby/tools/build.mjs [--dev]
import { build, transform } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const dev = process.argv.includes("--dev");
const out = await build({
  entryPoints: [join(root, "src/main.js")],
  bundle: true, minify: !dev, write: false, format: "iife", target: ["es2019"],
  loader: { ".png": "dataurl", ".woff2": "dataurl" }, legalComments: "none",
});
const js = out.outputFiles[0].text;
const css = (await transform(readFileSync(join(root, "src/style.css"), "utf8"), { loader: "css", minify: true })).code;
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Digby's Deep Dig</title>
<meta name="description" content="Dig down as Digby the mole: mine ore, upgrade your gear, find 27 relics and defeat the Molten Heartworm.">
<style>${css}</style>
</head>
<body>
<canvas id="c"></canvas>
<div id="ui"></div>
<script>${js.replace(/<\/script/g, "<\\/script")}</script>
</body>
</html>
`;
mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/index.html"), html);
console.log(`dist/index.html  ${(html.length / 1024).toFixed(1)} KB`);
