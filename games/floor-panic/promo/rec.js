// rec.js <shots file> [names,...] [jobs]: films each shot in a page of its own, picture and sound frame by frame, so nothing ever stutters
// a shot: {s: seconds, seed, w, h, ws, fps, tail, init(), f(t, i), rate(t)}; init and f run inside the game. Writes clip/<name>.jpgs (all frames one after the other), .wav and .json (sizes: bytes of every frame, log: what the game says at every frame)
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { openGame } = require('./page.js');
const [, , file, names, jobs] = process.argv, SH = require(path.resolve(file)), OUT = path.join(__dirname, 'clip'); fs.mkdirSync(OUT, { recursive: true });
const FILM = async o => {
  const fps = o.fps, N = Math.round(o.s * fps), ac = window.__ac, oc = document.createElement('canvas'); oc.width = DW; oc.height = DH; const og = oc.getContext('2d', { willReadFrequently: true, alpha: false }); og.imageSmoothingEnabled = false;
  const url = 'http://127.0.0.1:' + o.port, log = []; let busy = Promise.resolve();
  const F = o.f ? (0, eval)('(' + o.f + ')') : null, RT = o.rate ? (0, eval)('(' + o.rate + ')') : null; let now = 0; last = 0; acc = 0;
  const R0 = render; let skip = 0; render = () => { if (!skip) R0() };
  const frame = async i => {
    const t = i / fps; skip = o.pre && i % o.pre; if (F) F(t, i); const r = RT ? RT(t) : 1; now += 1000 / fps * r; loop(now); if (skip) return;
    if (window.ONLY2D) { og.fillRect(0, 0, DW, DH); og.drawImage(cv, 0, 0, UW * US, UH * US) } else og.drawImage(glc, 0, 0); if (!window.ONLY2D) if (HUD.pops || HUD.all || HUD.cross || HUD.labels || HUD.aim) og.drawImage(cv, 0, 0, UW * US, UH * US);
    log.push({ nz: +run.nz.toFixed(3), inf: Math.round(infP()), x: +P.x.toFixed(1), cam: +cam.x.toFixed(1), z: Z.filter(z => !z.dead).length, g: P.g, m: P.own[P.g].m, k: run.kills, st: state, mz: muzzle > 0 ? 1 : 0, u: window.LOGX ? LOGX() : undefined });
    const bl = await new Promise(r => oc.toBlob(r, 'image/jpeg', 1)); await busy; busy = fetch(url + '/v', { method: 'POST', body: bl }) };
  await frame(0); for (let i = 1; i < N; i++) ac.suspend(i / fps).then(() => frame(i)).then(() => ac.resume(), e => { window.__err = String(e.stack || e); ac.resume() });
  const buf = await ac.startRendering(); await busy; const a = buf.getChannelData(0), b = buf.getChannelData(1), m = new Float32Array(a.length * 2); for (let i = 0; i < a.length; i++) { m[i * 2] = a[i]; m[i * 2 + 1] = b[i] }
  await fetch(url + '/a', { method: 'POST', body: m.buffer }); return { log, err: window.__err, n: N };
};
async function film(name) {
  const PRE = +process.env.PRE || 0, s = { fps: 60, w: 1080, h: 990, ws: 9, seed: 1, tail: 1.2, ...SH[name] }; if (PRE) { s.w >>= 1; s.h >>= 1; s.ws /= 2; s.us = (s.us || 5) / 2 }
  const t0 = Date.now(), raw = path.join(OUT, name + '.f32');
  const { b, p, errs } = await openGame(s);
  const vf = fs.openSync(path.join(OUT, name + '.jpgs'), 'w'), sizes = [];
  const srv = http.createServer((q, r) => { const c = []; q.on('data', d => c.push(d)); q.on('end', () => { const d = Buffer.concat(c); if (q.method === 'POST') { if (q.url === '/v') { fs.writeSync(vf, d); sizes.push(d.length) } else fs.writeFileSync(raw, d) } r.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }); r.end('ok') }) });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const t1 = Date.now();
  const rep = await p.evaluate(([seed, len, hud, side]) => { reseed(seed); window.__ac = new __Rec(2, Math.ceil(len * 48000), 48000); AC = null; initAudio(); Object.assign(HUD, hud || {}); GX.side = side; return AU.left }, [s.seed, s.s + s.tail, s.hud, s.side == null ? .03 : s.side]);
  const w = await p.evaluate(s.init).catch(e => 'INIT ' + String(e.stack || e).slice(0, 500)); if (w != null) console.log(name, 'init:', w);
  const r = await p.evaluate('(' + FILM + ')(' + JSON.stringify({ s: s.s, pre: PRE, fps: s.fps, port: srv.address().port, f: s.f && String(s.f), rate: s.rate && String(s.rate) }) + ')').catch(e => ({ err: String(e.stack || e).slice(0, 600) }));
  fs.closeSync(vf); srv.close(); await b.close(); if (r.err) console.log(name, 'ERR', r.err);
  if (r.log) { fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify({ w: s.w, h: s.h, fps: s.fps, pre: PRE, sizes, log: r.log })); await new Promise(z => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', raw, '-c:a', 'pcm_f32le', path.join(OUT, name + '.wav')], { stdio: 'inherit' }).on('close', z)); fs.unlinkSync(raw);
    const l = r.log[r.log.length - 1]; console.log(name, r.n + ' frames', ((Date.now() - t1) / r.n).toFixed(0) + ' ms each,', ((Date.now() - t0) / 1000).toFixed(0) + ' s; kills', l.k, 'left', l.z, 'inf', l.inf, 'noise', l.nz, errs.length ? 'ERRORS ' + errs.length : '') }
}
(async () => { const L = names && names !== 'all' ? names.split(',') : Object.keys(SH); let i = 0; const run = async () => { while (i < L.length) await film(L[i++]).catch(e => console.log('FAILED', String(e.stack || e).slice(0, 500))) }; await Promise.all(Array.from({ length: Math.min(+jobs || 3, L.length) }, run)) })();
