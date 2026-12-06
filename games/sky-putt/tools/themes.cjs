const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const holes = (process.argv[3] || '0,0;1,4;2,6;3,8').split(';');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [];
  for (const h of holes) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
    const q = h.startsWith('e') ? 'endless=' + h.slice(1) : 'hole=' + h;
    await p.goto('file://' + process.cwd() + '/dist/web/index.html?' + q);
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${out}/t_${h.replace(/[,;]/g, '_')}_a.png` });
    await p.waitForTimeout(3200);
    await p.screenshot({ path: `${out}/t_${h.replace(/[,;]/g, '_')}_b.png` });
    await p.close();
  }
  console.log(errs.join('\n'));
  await b.close();
})();
