import * as esbuild from "esbuild";
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";

const serve = process.argv.includes("--serve");
const out = process.env.OUT || "dist";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync("public", out, { recursive: true });

await esbuild.build({
  entryPoints: ["src/main.js"],
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2019"],
  outfile: `${out}/game.js`,
  legalComments: "none",
  // ARTIFACT=1: a build for playing on a claude.ai page, where the CrazyGames SDK can't load
  define: { __ARTIFACT__: process.env.ARTIFACT ? "true" : "false" },
});
const html = readFileSync("src/index.html", "utf8").replace("{{CSS}}", readFileSync("src/style.css", "utf8"));
writeFileSync(`${out}/index.html`, process.env.ARTIFACT ? html.replaceAll("<small>watch ad</small>", "<small>free</small>") : html);
console.log("built", out);

if (serve) {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png", ".txt": "text/plain" };
  http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(out, p);
    try { const d = readFileSync(f); res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); res.end(d); }
    catch { res.writeHead(404); res.end("nf"); }
  }).listen(+(process.env.PORT || 8080), () => console.log(`http://localhost:${process.env.PORT || 8080}`));
}
