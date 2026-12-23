// Bundles the game into build/web. --serve starts a small server that rebuilds on change.
import { build, context } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import './tools/clash.mjs';
if (process.exitCode) process.exit(1);
const out = 'build/web', serve = process.argv.includes('--serve'), dev = serve || process.argv.includes('--dev');
if (!dev) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const opts = { entryPoints: ['src/main.js'], bundle: true, outfile: `${out}/game.js`, format: 'iife', target: ['chrome87', 'safari15'], minify: !dev, sourcemap: dev ? 'inline' : false, define: { DEV: String(dev) }, legalComments: 'none', loader: { '.css': 'text' }, logLevel: 'warning' };
// The packed models of the asset packs and the ones made here, as one file; a model made here replaces a packed one of the same name.
const join = (a, b) => { const hl = (q) => q.readUInt32LE(4), hd = (q) => JSON.parse(q.subarray(8, 8 + hl(q))), A = hd(a), B = hd(b), ba = a.subarray(8 + hl(a)), bb = b.subarray(8 + hl(b)); for (const [k, e] of Object.entries(B.meshes)) { for (const q of ['p', 'n', 'c', 'x', 'l', 'j', 'w']) if (e[q] !== undefined) e[q] += ba.length; A.meshes[k] = e; } const j = Buffer.from(JSON.stringify(A)), pad = (4 - (j.length % 4)) % 4, h = Buffer.alloc(8); h.write('INKF'); h.writeUInt32LE(j.length + pad, 4); return Buffer.concat([h, j, Buffer.alloc(pad, 32), ba, bb]); };
const assets = () => {
  cpSync('index.html', `${out}/index.html`); cpSync('src/style.css', `${out}/style.css`);
  writeFileSync(`${out}/models.bin`, gzipSync(join(readFileSync('assets/models.bin'), readFileSync('assets/made.bin')), { level: 9 }));
  for (const d of ['audio', 'img', 'fonts']) if (existsSync(`assets/${d}`)) cpSync(`assets/${d}`, `${out}/${d}`, { recursive: true, filter: (f) => !f.endsWith('.json') });
};
assets();
if (serve) { const c = await context(opts); await c.watch(); const s = await c.serve({ servedir: out, port: 8123 }); console.log('http://localhost:' + s.port); } else { await build(opts); console.log('built', out); }
