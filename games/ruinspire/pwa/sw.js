// Ruinspire's service worker: the game keeps working offline once it has been opened.
// The page always tries the network first, so a new version shows up at once; the rest (art, icons) comes from the
// cache, which a new build replaces as a whole (its name carries the build's hash).
const V = "rs-__VER__";
const CORE = ["./", "index.html", "art.js?v=__ARTV__", "manifest.webmanifest", "manifest.ko.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-192.png", "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/favicon-64.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith("rs-") && k !== V).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(V).then((c) => c.put("index.html", copy)); }
      return res;
    }).catch(() => caches.match("index.html", { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => {
    if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(V).then((c) => c.put(r, copy)); }
    return res;
  })));
});
