import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, ".tdbot.mjs");
await build({ entryPoints: [join(here, "td-bot.js")], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error" });
const { play } = await import(out + "?" + Date.now());
const N = +(process.argv[2] ?? 20), skill = +(process.argv[3] ?? 1);
let wins = 0, err = 0, tt = 0, kills = 0, lvl = 0, peak = 0;
const lostAt = [];
for (let i = 0; i < N; i++) {
  try {
    const { run, t } = play(500 + i, { skill });
    if (run.result?.win) wins++; else lostAt.push(Math.round(t));
    tt += t; kills += run.kills; lvl += run.lvl;
  } catch (e) { err++; console.log(e.stack); }
}
console.log(`runs ${N} skill ${skill} errors ${err} wins ${wins} avgTime ${(tt / N).toFixed(0)}s avgKills ${(kills / N).toFixed(0)} avgLvl ${(lvl / N).toFixed(1)} lostAt ${JSON.stringify(lostAt)}`);
