// keyboard only
const { open, sleep } = require('./lib.js');
(async () => { const { b, p, errs, shot, ev } = await open({ q: '' }); const ok = (n, v, x = '') => console.log((v ? 'ok   ' : 'FAIL ') + n, x === '' ? '' : JSON.stringify(x));
  await p.keyboard.press('Enter'); await sleep(200); ok('Enter starts', await ev(() => state === 'stairs' || state === 'play')); await p.waitForFunction(() => state === 'play', null, { timeout: 6000 }); await sleep(200);
  ok('aims forward', await ev(() => Math.abs(P.a) < .01 || Math.abs(P.a - Math.PI) < .01 || !!P.tgt), await ev(() => [+P.a.toFixed(2), P.face])); await shot('kb_a');
  await ev(() => { Z.length = 0; cur.res = 0; cur.sur.forEach(s => s.done = 1); mkZ('walk', P.x + 80, true) }); await sleep(100); await p.keyboard.down('KeyJ'); await sleep(1400); await p.keyboard.up('KeyJ'); ok('J shoots at the nearest', await ev(() => run.kills) > 0, await ev(() => [run.kills, P.own.pistol.m]));
  await p.keyboard.down('KeyA'); await sleep(250); ok('turns with the keys', await ev(() => P.face === -1)); await p.keyboard.up('KeyA');
  await p.mouse.move(900, 400); await p.mouse.move(905, 402); await sleep(120); ok('mouse takes over', await ev(() => useMouse && P.face === 1)); await p.keyboard.press('KeyX'); await sleep(60); ok('X goes back to keys', await ev(() => !useMouse));
  await ev(() => { P.inv = 0; hurtP(999, 1) }); await sleep(2600); await p.keyboard.press('Enter'); await sleep(900); ok('Enter retries', await ev(() => !P.dead && run.f === 8), await ev(() => state));
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 4).join('\n') : 'no errors'); await b.close() })();
