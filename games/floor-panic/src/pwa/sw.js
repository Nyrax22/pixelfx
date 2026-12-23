// Keeps a copy of the game, so that the installed app also starts without a network.
// The page itself comes from the network first (a new upload shows up at the next start), the copy is used when that takes too long or fails.
const V = 'floor-panic-VERSION', FILES = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('floor-panic-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const page = r.mode === 'navigate', key = page ? './' : r;
  const kept = () => caches.open(V).then(c => c.match(key, { ignoreSearch: true }));
  if (!page) return e.respondWith(kept().then(q => q || fetch(r)));
  const net = fetch(r).then(q => { if (q.ok && q.type === 'basic') { const k = q.clone(); caches.open(V).then(c => c.put('./', k)) } return q });
  e.waitUntil(net.catch(() => 0));
  e.respondWith(new Promise((yes, no) => {
    const late = setTimeout(() => kept().then(q => q && yes(q)), 4000);// a very slow network: do not wait for it
    net.then(q => { clearTimeout(late); yes(q) }).catch(x => { clearTimeout(late); kept().then(q => q ? yes(q) : no(x)) }) }));
});
