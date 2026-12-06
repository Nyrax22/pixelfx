// Renders a deterministic gameplay video frame by frame.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const out = process.argv[2];
  const [w, h] = (process.argv[3] || '3,5').split(',').map(Number);
  const W = +(process.argv[4] || 1920), H = +(process.argv[5] || 1080);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.addInitScript(() => {
    window.__vt = 0; const q = [];
    window.setTimeout = (f, ms) => { q.push({ t: window.__vt + (ms || 0), f }); return q.length; };
    window.clearTimeout = () => {};
    window.__advance = (dt) => { window.__vt += dt * 1000; q.sort((a, b) => a.t - b.t); while (q.length && q[0].t <= window.__vt) { const e = q.shift(); try { e.f(); } catch (err) {} } };
  });
  await p.goto('file://' + process.cwd() + '/dist/web/index.html?capture');
  await p.waitForFunction(() => window.__cap);
  let n = 0;
  const DT = 1 / 30;
  const snap = async () => { await p.screenshot({ path: `${out}/f${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); n++; };
  const frames = async (k, fn) => { for (let i = 0; i < k; i++) { if (fn) await p.evaluate(fn, i); await p.evaluate((dt) => window.__cap.frame(dt), DT); await snap(); } };
  await p.evaluate(([w, h]) => { window.__cap.menuHole(w, h); window.__cap.logoOnly(); }, [w, h]);
  if (process.argv[6] === 'still') { await p.evaluate(() => { for (let i = 0; i < 105; i++) window.__cap.frame(1 / 30); }); await snap(); await b.close(); return; }
  await p.evaluate(() => { for (let i = 0; i < 60; i++) window.__cap.frame(1 / 30); });
  await frames(75);
  await p.evaluate(([w, h]) => window.__cap.hole(w, h), [w, h]);
  await frames(70);
  for (let guard = 0; guard < 8; guard++) {
    const st = await p.evaluate(() => [window.__cap.G.state, window.__cap.G.ball.rest]);
    if (st[0] === 'result') break;
    if (st[0] === 'aim' && st[1]) {
      const plan = await p.evaluate(() => window.__cap.plan());
      for (let i = 0; i < 27; i++) {
        const k = Math.min(1, (i + 1) / 18);
        await p.evaluate(([a, pw]) => window.__cap.aim(a, pw), [plan.angle, Math.max(0.05, plan.power * k)]);
        await p.evaluate((dt) => window.__cap.frame(dt), DT);
        await snap();
      }
      await p.evaluate(([a, pw]) => window.__cap.shoot(a, pw), [plan.angle, plan.power]);
    }
    let waited = 0;
    while (waited < 360) {
      await frames(1);
      waited++;
      const st2 = await p.evaluate(() => [window.__cap.G.state, window.__cap.G.ball.rest]);
      if (st2[0] === 'result' || (st2[0] === 'aim' && st2[1] && waited > 10)) break;
    }
    await frames(8);
  }
  await frames(50);
  console.log('frames', n);
  await b.close();
})();
