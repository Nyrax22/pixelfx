// Starts the web version: first the service worker of the newest upload, then the game. Without one (or when it takes too long) the game starts anyway.
// When a new upload is found while the old one is still loading, the page starts over once, so that old and new files never mix.
(() => {
  let on = false; const go = () => { if (on) return; on = true; const s = document.createElement('script'); s.src = 'game.js'; document.body.append(s); };
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.INKFOLD_INSTALL = e; dispatchEvent(new Event('inkfold-install')); });
  const sw = navigator.serviceWorker, wait = (ms) => new Promise((r) => setTimeout(r, ms)), installed = () => matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches && !document.fullscreenElement || navigator.standalone === true;
  if (!sw || !window.isSecureContext) return go();
  const had = !!sw.controller; sw.addEventListener('controllerchange', () => { if (!had || window.G?.ready) return; const t = +sessionStorage.getItem('inkfold.new') || 0; if (Date.now() - t < 20000) return; sessionStorage.setItem('inkfold.new', Date.now()); on = true; location.reload(); });
  const ready = (async () => {
    const r = await sw.register('sw.js', { updateViaCache: 'none' }); await r.update().catch(() => 0); const w = r.installing || r.waiting;
    if (w) await new Promise((ok) => { const f = () => { if (w.state === 'activated' || w.state === 'redundant') ok(); }; w.addEventListener('statechange', f); f(); });
    if (!sw.controller) await Promise.race([new Promise((ok) => sw.addEventListener('controllerchange', ok, { once: true })), wait(600)]);
  })().catch(() => 0);
  Promise.race([ready, wait(3000)]).then(go); ready.then(() => wait(1500)).then(() => sw.controller?.postMessage('core'));
  const all = () => ready.then(() => sw.controller?.postMessage('all')); addEventListener('appinstalled', () => { window.INKFOLD_INSTALL = null; dispatchEvent(new Event('inkfold-install')); all(); }); if (installed()) setTimeout(all, 20000);
})();
