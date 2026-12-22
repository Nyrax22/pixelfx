// context loss, tab hide, resize and rotate
const { open, sleep } = require('./lib.js');
(async () => { const { b, p, errs, shot, ev } = await open({}); const ok = (n, v, x = '') => console.log((v ? 'ok   ' : 'FAIL ') + n, x === '' ? '' : JSON.stringify(x));
  const lum = () => ev(() => { const c = mk(64, 36), g = c.getContext('2d'); render(); g.drawImage(glc, 0, 0, 64, 36); const d = g.getImageData(0, 0, 64, 36).data; let s = 0; for (let i = 0; i < d.length; i += 4)s += d[i] + d[i + 1] + d[i + 2]; return +(s / (64 * 36 * 3)).toFixed(2) });
  await ev(() => play1(0)); await p.waitForFunction(() => state === 'play'); await sleep(200); const a = await lum(); ok('draws', a > 2, a);
  await ev(() => { window.LC = gl.getExtension('WEBGL_lose_context'); LC.loseContext() }); await sleep(300); ok('lost', await ev(() => glLost)); const t0 = await ev(() => T); await sleep(300); ok('game keeps running', await ev(() => T) > t0);
  await ev(() => LC.restoreContext()); await sleep(500); const c = await lum(); ok('restored', await ev(() => !glLost) && c > 2, c); await shot('ctx');
  await p.setViewportSize({ width: 900, height: 500 }); await sleep(250); const d = await lum(); ok('resize', d > 2, [d, await ev(() => [glc.width, glc.height, cv.width, cv.height])]); await p.setViewportSize({ width: 500, height: 900 }); await sleep(250); const e = await lum(); ok('rotate', e > 1, e); await shot('ctx_p');
  await ev(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }); await sleep(150); ok('hidden tab pauses', await ev(() => state === 'pause'), await ev(() => state));
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 4).join('\n') : 'no errors'); await b.close() })();
