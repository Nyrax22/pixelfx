import { loadModels } from './gfx/models.js';
import { registerProc } from './gfx/proc.js';
import { Game } from './game.js';
import * as test from './test.js';

async function start() {
  const res = await fetch('models.bin'); const buf = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); await loadModels(buf); registerProc();
  const g = (window.G = new Game(document.getElementById('game'))); window.addEventListener('resize', () => g.e.resize()); const q = new URLSearchParams(location.search);
  if (DEV && q.has('test')) test.start(g, q);
  let last = performance.now(); const loop = (t) => { if (!g.manual) { const dt = (t - last) / 1000; last = t; g.frame(dt); } else last = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop); g.ready = true;
}
start().catch((e) => { console.error(e); window.G = { error: String(e.stack || e) }; });
