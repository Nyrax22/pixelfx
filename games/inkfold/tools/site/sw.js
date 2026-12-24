// Service worker of the web version. Every file is kept under its own fingerprint, so the installed game starts from the phone, plays without
// a network, and after a new upload fetches only what has changed. FILES is filled in by tools/netlify.mjs.
const FILES = /*FILES*/ {}, BOX = 'inkfold', base = new URL('./', self.location).pathname;
const key = (f) => `${base}${f}?${FILES[f]}`;
const nameOf = (url) => { const u = new URL(url); if (u.origin !== self.location.origin || !u.pathname.startsWith(base)) return null; return decodeURIComponent(u.pathname.slice(base.length)); };

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const box = await caches.open(BOX), keep = new Set([base, ...Object.keys(FILES).map(key)].map((k) => new URL(k, self.location).href));
  for (const q of await box.keys()) if (!keep.has(q.url)) await box.delete(q); await self.clients.claim();
})()));

// The page itself: the newest one, or the kept one when there is no network.
async function page(req) {
  const box = await caches.open(BOX), kept = await box.match(base);
  try { const r = await Promise.race([fetch(req, { cache: 'no-cache' }), new Promise((_, no) => { if (kept) setTimeout(no, 4000); })]); if (r.ok) { await box.put(base, r.clone()); return r; } if (kept) return kept; return r; } catch (e) { if (kept) return kept; throw e; }
}
async function file(f, e) {
  const box = await caches.open(BOX), k = key(f), kept = await box.match(k); if (kept) return kept;
  const r = await fetch(base + f, { cache: 'no-cache' }); if (r.ok && r.status === 200) e.waitUntil(box.put(k, r.clone()).catch(() => 0)); return r;
}
self.addEventListener('fetch', (e) => {
  const q = e.request; if (q.method !== 'GET' || q.headers.has('range')) return; const f = nameOf(q.url); if (f === null) return;
  if (q.mode === 'navigate' && (f === '' || f === 'index.html')) e.respondWith(page(q)); else if (FILES[f]) e.respondWith(file(f, e));
});
// What the page fetched before this worker was there is added right after the first start; the songs and the rest only once the game is installed.
const CORE = /^(style\.css|game\.js|models\.bin|img\/|fonts\/|icon-)/, add = async (box, k, url) => { if (await box.match(k)) return; const r = await fetch(url, { cache: 'no-cache' }); if (r.ok) await box.put(k, r); };
self.addEventListener('message', (e) => { if (e.data === 'core' || e.data === 'all') e.waitUntil((async () => { const box = await caches.open(BOX); try { await add(box, base, base); for (const f of Object.keys(FILES)) if (e.data === 'all' || CORE.test(f)) await add(box, key(f), base + f); } catch { /* no network any more: the next start goes on */ } })()); });
