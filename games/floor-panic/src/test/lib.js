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
  const t0 = Date.now(); await p.goto(URL + (o.q == null || o.q === '?all=1' ? '' : o.q));
  // a page that breaks while it loads will never show the title: do not wait a minute for it
  const wait = Date.now() + 60000; let up = false;
  while (!up && Date.now() < wait) { up = await p.evaluate(() => { try { return state === 'title' } catch (e) { return false } }).catch(() => false); if (!up) { if (errs.some(e => /Error/.test(e) && !e.startsWith('console'))) break; await sleep(60) } }
  if (!up) errs.push('no title');
  const ms = Date.now() - t0;
  // every building open, as if the player had come this far
  if (o.q == null || o.q === '?all=1') await p.evaluate(() => { SV.un = NBLD }).catch(() => 0);
  // FAST=1 (run.sh): nobody looks at the pictures, so draw them coarsely and do not save them
  if (process.env.FAST) await p.evaluate(() => { QF = .3; resize() }).catch(() => 0);
  const shot = async n => { if (!process.env.FAST) await p.screenshot({ path: OUT + n + '.png' }) };
  const ev = (f, a) => p.evaluate(f, a).catch(e => { errs.push('eval: ' + String(e).slice(0, 400)); return null });
  // buttons are drawn, so they are found by the words on them
  const lb = (s, first) => ev(([s, first]) => { const a = btns.filter(q => !q.dis && q.lb && String(q.lb).startsWith(s)), q = first ? a[0] : a[a.length - 1]; return q ? { x: (q.x + q.w / 2) * US / DPR, y: (q.y + q.h / 2) * US / DPR } : null }, [s, first]);
  const click = async s => { const q = typeof s === 'string' ? await lb(s) : s; if (!q) return false; await p.mouse.move(q.x, q.y); await p.mouse.down(); await sleep(40); await p.mouse.up(); await sleep(130); return true };
  const play = () => p.waitForFunction(() => state === 'play' && !TRN, null, { timeout: 8000 }).then(() => sleep(150)).catch(() => 0);
  const ok = (n, v, x = '') => console.log((v ? 'ok   ' : 'FAIL ') + n, x === '' ? '' : JSON.stringify(x));
  // a busy machine is slow, not wrong: ask again for a while before calling it a failure
  const until = async (f, ms = 3000, a) => { const t = Date.now(); let v; do { v = await ev(f, a); if (v) return v; await sleep(40) } while (Date.now() - t < ms); return v };
  const end = async () => { console.log(errs.length ? 'ERRORS ' + errs.slice(0, 5).join('\n') : 'no errors'); await b.close() };
  return { b, p, ctx, errs, ms, shot, ev, lb, click, play, ok, end, until };
}
module.exports = { open, sleep, OUT };
