// the copy for a site of one's own: can it be installed, does its icon work, does it start without a network, does a new upload show up.  node test/pwa.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const sleep = ms => new Promise(r => setTimeout(r, ms)), ok = (n, v, x = '') => console.log((v ? 'ok   ' : 'FAIL ') + n, x === '' ? '' : JSON.stringify(x));
const TY = { html: 'text/html; charset=utf-8', json: 'application/json', js: 'application/javascript', png: 'image/png' };
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fpwa-')); execFileSync('node', [path.join(__dirname, '../pwa/build.js'), dir]);
  // unpack the zip itself: what is checked is what gets uploaded
  const site = path.join(dir, 'site'); fs.mkdirSync(site); execFileSync('unzip', ['-q', path.join(dir, 'floor-panic-netlify.zip'), '-d', site]); const F = fs.readdirSync(site).sort();
  ok('the page is at the top of the zip', F.includes('index.html') && F.length === 7 && !F.some(f => fs.statSync(path.join(site, f)).isDirectory()), F);
  // the other zip, for Poki
  { const d = path.join(dir, 'poki'); fs.mkdirSync(d); execFileSync('unzip', ['-q', path.join(dir, 'floor-panic-poki.zip'), '-d', d]); const L = fs.readdirSync(d), s = fs.readFileSync(path.join(d, 'index.html'), 'utf8'), net = [...s.matchAll(/(?:src|href)="(https?:[^"]+)"/g)].map(m => m[1]);
    ok('the zip for Poki: one page with their script, nothing of the installable copy, below 8 MB', L.join() === 'index.html' && net.length === 1 && net[0].startsWith('https://game-cdn.poki.com/') && !/serviceWorker|manifest\.json/.test(s) && s.length < 8e6, [L, net, s.length]) }
  let late = 0, asked = []; const srv = http.createServer(async (q, r) => { const u = q.url.split('?')[0], f = path.join(site, u === '/' ? 'index.html' : u); asked.push(u); if (late) await sleep(late); if (!f.startsWith(site) || !fs.existsSync(f)) { r.writeHead(404); return r.end('no') } r.writeHead(200, { 'content-type': TY[f.split('.').pop()], 'cache-control': 'public, max-age=0, must-revalidate' }); fs.createReadStream(f).pipe(r) });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const U = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch(process.env.CH ? { channel: process.env.CH } : {}), ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), p = await ctx.newPage(), errs = [], out = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 300))); p.on('request', r => { if (!r.url().startsWith(U) && !/^(data|blob):/.test(r.url())) out.push(r.url()) });
  const title = ms => p.waitForFunction(() => { try { return state === 'title' } catch (e) { return false } }, null, { timeout: ms }).then(() => true).catch(() => false);
  let t = Date.now(); await p.goto(U); ok('the title comes up', await title(20000), Date.now() - t);
  ok('the icon that shows while it loads is gone', await p.evaluate(() => !document.getElementById('ld')));
  // what the browser thinks of it
  const c = await ctx.newCDPSession(p), m = await c.send('Page.getAppManifest'); ok('the manifest is read without complaints', !m.errors.length && /manifest\.json$/.test(m.url), m.errors);
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 8000 }).catch(() => 0);
  const inst = await c.send('Page.getInstallabilityErrors').catch(e => ({ installabilityErrors: [{ errorId: String(e).slice(0, 80) }] })); ok('it can be installed', !inst.installabilityErrors.length, inst.installabilityErrors);
  const ic = await p.evaluate(async () => { const m = await (await fetch('manifest.json')).json(), o = [], L = m.icons.map(i => [i.src, i.sizes, i.purpose]); L.push([document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href'), '180x180', 'apple'], [document.querySelector('link[rel="icon"]').getAttribute('href'), '192x192', 'tab']); for (const [s, z, w] of L) { const i = await createImageBitmap(await (await fetch(s)).blob()), k = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), g = k.getContext('2d'); g.drawImage(i, 0, 0); o.push([w, i.width + 'x' + i.height === z, g.getImageData(1, 1, 1, 1).data[3], g.getImageData(i.width >> 1, i.height >> 1, 1, 1).data[3]]) } return { o, n: m.name, d: m.display, s: new URL(m.start_url, location).href === location.href } });
  ok('every icon has the size it claims', ic.o.length === 5 && ic.o.every(q => q[1] && q[3] === 255), ic.o); ok('rounded for computers, full to the corners for phones that cut it themselves', ic.o.every(q => (q[0] === 'any' || q[0] === 'tab') === (q[2] === 0)), ic.o.map(q => [q[0], q[2]])); ok('it has a name, starts at the game and takes the whole screen', ic.n === 'Floor Panic' && ic.d === 'fullscreen' && ic.s, ic);
  ok('the phone keeps the page clear of the camera', !/viewport-fit/.test(await p.evaluate(() => document.querySelector('meta[name=viewport]').content)));
  // a phone's browser has a bar of its own: the picture has to be as high as what is left, not as high as 100vh
  const hi = await p.evaluate(async () => { const o = [], d0 = Object.getOwnPropertyDescriptor(window, 'innerHeight'); for (const h of [innerHeight, 300]) { Object.defineProperty(window, 'innerHeight', { value: h, configurable: true }); for (let i = 0; i < 40; i++) await new Promise(r => requestAnimationFrame(r)); o.push([h, Math.round(glc.getBoundingClientRect().height), Math.round(DH / DPR)]) } Object.defineProperty(window, 'innerHeight', d0); for (let i = 0; i < 40; i++) await new Promise(r => requestAnimationFrame(r)); return o }); ok('the picture follows the visible height, also when nobody says that it changed', hi.every(q => q[0] === q[1] && q[0] === q[2]), hi);
  // playing it: no portal, no video signs, nothing asked for from elsewhere
  await p.evaluate(() => { SV.runs = 3; newRun(0); setState('play') }); await sleep(600); ok('a run starts', await p.evaluate(() => state === 'play' && cur.f === TOP && !pk())); ok('nothing comes from another site', !out.length, out.slice(0, 3));
  await p.evaluate(() => { SV.sm = 77; save() });
  // no network at all
  const kept = await p.evaluate(async () => { const n = (await caches.keys()).filter(k => k.startsWith('floor-panic-')), c = await caches.open(n[0]); return [n.length, (await c.keys()).length] }); ok('one copy is kept, with every file', kept[0] === 1 && kept[1] === 6, kept);
  await ctx.setOffline(true); srv.closeAllConnections && srv.closeAllConnections(); t = Date.now(); await p.reload().catch(e => errs.push('reload ' + String(e).slice(0, 80))); ok('it starts without a network', await title(20000), Date.now() - t); ok('what was earned is still there', await p.evaluate(() => SV.sm === 77)); await p.evaluate(() => { newRun(1); setState('play') }); await sleep(400); ok('and can be played', await p.evaluate(() => state === 'play' && !!cur)); await ctx.setOffline(false);
  // a network that hardly answers
  late = 9000; t = Date.now(); await p.reload().catch(() => 0); const slow = await title(15000), ms = Date.now() - t; ok('a very slow network does not keep you waiting', slow && ms < 8000, ms); late = 0; await sleep(200);
  // a new upload
  const f = path.join(site, 'index.html'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('<title>Floor Panic</title>', '<title>Floor Panic 2</title>')); await sleep(5200); await p.reload(); await title(15000); ok('a new upload shows up at the next start', await p.title() === 'Floor Panic 2', await p.title());
  await ctx.setOffline(true); await p.reload(); await title(15000); ok('and is the one that is kept', await p.title() === 'Floor Panic 2'); await ctx.setOffline(false);
  console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 5).join('\n') : 'no errors'); await b.close(); srv.closeAllConnections && srv.closeAllConnections(); srv.close(); fs.rmSync(dir, { recursive: true, force: true })
})().catch(e => { console.log('ERROR ' + (e.stack || e)); process.exit(1) });
