const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2];
  const mobile = process.argv[3] === 'mobile';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = mobile ? await b.newContext({ ...devices['iPhone 13'] }) : await b.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const t0 = Date.now();
  await p.goto('file://' + process.cwd() + '/dist/web/index.html?debug');
  await p.waitForSelector('#menu:not(.hidden)');
  console.log('menu after', Date.now() - t0);
  const tag = mobile ? 'm' : 'd';
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/f_${tag}_menu.png` });
  await p.click('#b-play'); await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/f_${tag}_worlds.png` });
  await p.click('.wcard[data-w="0"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/f_${tag}_holes.png` });
  await p.click('.hcell[data-h="0"]');
  await p.waitForTimeout(4000);
  await p.screenshot({ path: `${out}/f_${tag}_hole.png` });
  for (let k = 0; k < 6; k++) {
    const st = await p.evaluate(() => window.__sp.G.state);
    if (st === 'result') break;
    if (st === 'aim' && (await p.evaluate(() => window.__sp.G.ball.rest))) { await p.evaluate(() => window.__sp.bot()); }
    await p.waitForTimeout(2500);
  }
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/f_${tag}_result.png` });
  await p.click('#r-next');
  await p.waitForTimeout(1000);
  await p.click('#b-pause');
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/f_${tag}_pause.png` });
  await p.click('#p-menu'); await p.waitForTimeout(300);
  await p.evaluate(() => { window.__sp.S.coins = 700; });
  await p.click('#b-shop'); await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/f_${tag}_shop.png` });
  console.log(errs.join('\n'));
  await b.close();
})();
