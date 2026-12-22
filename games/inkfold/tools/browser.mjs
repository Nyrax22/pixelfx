// Test harness: serves build/web and opens it in headless Chromium.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
const { chromium } = createRequire('/opt/node-tools/')('playwright');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
export async function open({ w = 1280, h = 720, dpr = 1, dir = new URL('../build/web', import.meta.url).pathname, query = '', wait = true, touch = false } = {}) {
  const srv = createServer((q, r) => { const p = join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); r.end(readFileSync(p)); });
  await new Promise((ok) => srv.listen(0, ok)); const url = `http://localhost:${srv.address().port}/${query}`;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] }); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
  const page = await c.newPage(); const logs = []; page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver Message|swiftshader/i.test(m.text())) logs.push(m.type() + ': ' + m.text().slice(0, 1500)); }); page.on('pageerror', (e) => logs.push('pageerror: ' + String(e.stack || e).slice(0, 1500)));
  await page.goto(url); if (wait) await page.waitForFunction(() => window.G && (window.G.ready || window.G.error), null, { timeout: 60000 }).catch((e) => logs.push('wait: ' + e.message)); return { page, b, logs, url, close: async () => { await b.close(); srv.close(); } };
}
