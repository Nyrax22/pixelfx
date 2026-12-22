// shared helpers for the browser checks
const { chromium } = require('playwright');
const OUT = __dirname + '/shots/';
const URL = 'file://' + require('path').resolve(__dirname, '../../index.html');
require('fs').mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(o = {}) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: o.w || 1280, height: o.h || 720 }, deviceScaleFactor: o.dsf || 1, hasTouch: !!o.touch, isMobile: !!o.touch });
  const p = await ctx.newPage(); const errs = [];
  if (o.nogl || process.env.NOGL) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a) } });
  p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 500)));
  p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/poki|ERR_FAILED|ReadPixels|GPU stall|WebGL-/.test(m.text())) errs.push('console: ' + m.text().slice(0, 300)) });
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  const t0 = Date.now(); await p.goto(URL + (o.q == null ? '?all=1' : o.q));
  await p.waitForFunction(() => typeof state !== 'undefined' && state === 'title', null, { timeout: 60000 }).catch(e => errs.push('no title'));
  const ms = Date.now() - t0;
  const shot = async n => { await p.screenshot({ path: OUT + n + '.png' }) };
  const ev = (f, a) => p.evaluate(f, a).catch(e => { errs.push('eval: ' + String(e).slice(0, 400)); return null });
  return { b, p, ctx, errs, ms, shot, ev };
}
module.exports = { open, sleep, OUT };
