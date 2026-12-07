const { chromium } = require('playwright');
const fs = require('fs');
const OUT = '/tmp/claude-0/s/881499748290/scratchpad/frames';
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT);
async function setup(p, W, H, mode) {
  await p.addInitScript(() => {
    window.__cbs = []; window.__t = 0;
    window.requestAnimationFrame = (cb) => { window.__cbs.push(cb); return 1; };
    window.__step = (n) => { for (let i = 0; i < n; i++) { window.__t += 1000 / 30; const c = window.__cbs; window.__cbs = []; for (const f of c) f(window.__t); } };
    Math.random = (() => { let a = 20261207; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
  });
  await p.goto('http://127.0.0.1:8765/');
  await p.waitForTimeout(500);
  await p.evaluate(({ W, H, mode }) => {
    document.fonts && document.fonts.ready;
    document.querySelector('#ui').style.display = 'none';
    G.run = newRun({ seed: 77 }); G.run.act = 1; G.run.step = 2; G.run.ball = 'lava'; G.run.relics = ['firedance', 'drum'];
    startStage({ layout: 'boss', mod: 'none', boss: true });
    G.boss.hp = G.boss.max = 50; G.ballsLeft = 99; G.mods.ballSave = 9999; G.saveT = 9999; G.bot = true; G.testMode = true;
    G.hooks.banner = () => {};
    // framing
    const M = R.M;
    let view;
    if (mode === 'land') { const s = H / 975; view = { s, ox: W * 0.1 + M * s, oy: H - 985 * s }; }
    else if (mode === 'port') { const s = W / 640; view = { s, ox: (W - 600 * s) / 2, oy: H * 0.30 - 40 * s }; }
    else { const s = W / 700; view = { s, ox: (W - 600 * s) / 2 - 10 * s, oy: H * 0.34 - 60 * s }; }
    window.__view = view;
    resizeRender(W, H, view);
    const ov = document.createElement('div');
    ov.id = 'poster';
    const pos = mode === 'land' ? 'right:4%;top:50%;transform:translateY(-50%);width:44%;text-align:center' : 'left:0;right:0;top:3%;text-align:center';
    const fs1 = mode === 'land' ? 170 : mode === 'port' ? 118 : 104;
    ov.innerHTML = `<div style="position:fixed;${pos};z-index:9;pointer-events:none">
      <h1 style="font-family:'Lilita One';font-weight:400;font-size:${fs1}px;line-height:.95;color:#ffcf3d;-webkit-text-stroke:${fs1 / 18}px #2a1508;paint-order:stroke fill;text-shadow:0 ${fs1 / 14}px 0 #2a1508,0 ${fs1 / 6}px ${fs1 / 3}px rgba(0,0,0,.55);transform:rotate(-4deg)">Tiki Pinball<span style="display:block;color:#fff1d0;font-size:.66em;transform:rotate(2deg)">Quest</span></h1>
      ${mode === 'land' ? `<div style="margin-top:36px;display:inline-block;background:#ff5a3c;color:#fff;font-family:'Lilita One';font-size:54px;padding:10px 34px 6px;border:6px solid #2a1508;border-radius:24px;box-shadow:0 10px 0 #2a1508;transform:rotate(2deg)">Roguelike Pinball</div>` : ''}
    </div>`;
    document.body.appendChild(ov);
  }, { W, H, mode });
}
(async () => {
  const b = await chromium.launch();
  const shots = [['land', 1920, 1080], ['port', 800, 1200], ['sq', 800, 800]];
  for (const [mode, W, H] of shots) {
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await setup(p, W, H, mode);
    await p.evaluate(() => { window.__step(150); startMultiball(3); window.__step(95); if (G.boss.hp < 14) G.boss.hp = 14; });
    await p.screenshot({ path: `${OUT}/cover-${mode}.png` });
    if (mode === 'land') {
      // trailer frames continue from the cover frame
      for (let i = 0; i < 600; i++) {
        await p.evaluate(() => { window.__step(1); if (G.balls.length < 2) startMultiball(2); if (G.boss.hp < 14) G.boss.hp = 14; });
        await p.screenshot({ path: `${OUT}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 });
      }
    }
    await p.close();
  }
  await b.close();
})();
