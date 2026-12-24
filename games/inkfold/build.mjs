// Bundles the game into build/web. --serve starts a small server that rebuilds on change.
import { build, context } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import './tools/clash.mjs';
import { join } from './tools/pack.mjs';
if (process.exitCode) process.exit(1);
const out = 'build/web', serve = process.argv.includes('--serve'), dev = serve || process.argv.includes('--dev');
if (!dev) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const opts = { entryPoints: ['src/main.js'], bundle: true, outfile: `${out}/game.js`, format: 'iife', target: ['chrome87', 'safari15'], minify: !dev, sourcemap: dev ? 'inline' : false, define: { DEV: String(dev) }, legalComments: 'none', loader: { '.css': 'text' }, logLevel: 'warning' };
const assets = () => {
  cpSync('index.html', `${out}/index.html`); cpSync('src/style.css', `${out}/style.css`);
  writeFileSync(`${out}/models.bin`, gzipSync(join(readFileSync('assets/models.bin'), readFileSync('assets/made.bin')), { level: 9 }));
  for (const d of ['audio', 'img', 'fonts']) if (existsSync(`assets/${d}`)) cpSync(`assets/${d}`, `${out}/${d}`, { recursive: true, filter: (f) => !f.endsWith('.json') });
};
assets();
if (serve) { const c = await context(opts); await c.watch(); const s = await c.serve({ servedir: out, port: 8123 }); console.log('http://localhost:' + s.port); } else { await build(opts); console.log('built', out); }
