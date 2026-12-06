const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const holes = process.argv[3].split(';');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [];
  for (const h of holes) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
    await p.goto('file://' + process.cwd() + '/dist/web/index.html?hole=' + h);
    await p.waitForTimeout(4200);
    await p.keyboard.press('m');
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/o_${h.replace(',', '_')}.png` });
    await p.close();
  }
  console.log(errs.join('\n'));
  await b.close();
})();
