// touch run (landscape phone)
const { open, sleep } = require('./lib.js');
(async () => {
  const [w, h] = (process.argv[2] || '844x390').split('x').map(Number);
  const { b, p, ctx, errs, ms, shot, ev } = await open({ w, h, dsf: 3, touch: 1, q: '' }); const ok = (n, v, x = '') => console.log((v ? 'ok   ' : 'FAIL ') + n, x === '' ? '' : JSON.stringify(x));
  const cdp = await ctx.newCDPSession(p); const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const btn = i => ev(i => { const q = btns[i]; return { x: (q.x + q.w / 2) * US / DPR, y: (q.y + q.h / 2) * US / DPR } }, i), tc = id => ev(id => { const q = TC.find(c => c.id === id); return q && { x: (q.x + q.w / 2) * US / DPR, y: (q.y + q.h / 2) * US / DPR } }, id);
  const tap = async q => { await T('touchStart', [{ x: q.x, y: q.y, id: 1 }]); await sleep(50); await T('touchEnd', []); };
  await sleep(300); await shot('m_title_' + w); ok('touch ui at start', await ev(() => touchUI), ms);
  await tap(await btn(0)); await sleep(300); ok('tap play', await ev(() => state === 'stairs')); await p.waitForFunction(() => state === 'play', null, { timeout: 6000 }); await sleep(200);
  const x0 = await ev(() => P.x), r = await tc('R'); await T('touchStart', [{ ...r, id: 1 }]); await sleep(600);
  const j = await tc('J'); await T('touchStart', [{ ...r, id: 1 }, { ...j, id: 2 }]); await sleep(130); const y = await ev(() => P.y); await T('touchEnd', [{ ...r, id: 1 }]); await sleep(100); await T('touchEnd', []); ok('hold right + jump', await ev(() => P.x) - x0 > 25 && y < 126, [Math.round(x0), await ev(() => Math.round(P.x)), Math.round(y)]);
  await ev(() => { Z.length = 0; cur.res = 0; cur.sur.forEach(s => s.done = 1); mkZ('walk', P.x + 90, true) }); await sleep(100); const f = await tc('F'), a0 = await ev(() => P.own.pistol.m); await T('touchStart', [{ ...f, id: 3 }]); await sleep(1500); await shot('m_fire_' + w); await T('touchEnd', []); ok('hold fire kills', await ev(() => run.kills) > 0, await ev(() => [P.own.pistol.m, run.kills]));
  await tap(await tc('T')); await sleep(200); ok('flare', await ev(() => FLA.length === 1));
  await ev(() => { P.hp = 30 }); await tap(await tc('M')); await sleep(150); ok('heal', await ev(() => P.hp > 60), await ev(() => P.hp));
  await ev(() => { const d = cur.inter.find(i => i.k === 'room'); P.x = d.x; P.vx = 0; Z.length = 0 }); await sleep(300); const e = await tc('E'); ok('use button', !!e); if (e) { await tap(e); await p.waitForFunction(() => room && !TRN, null, { timeout: 5000 }).catch(() => 0); ok('enter home', await ev(() => !!room)); await sleep(300); await shot('m_home_' + w) }
  // a zombie behind you: fire turns around
  await ev(() => { if (room) { P.x = (room.x0 + room.x1) / 2; Z.length = 0; mkZ('walk', P.x - 60, true); P.face = 1 } }); await sleep(100); await T('touchStart', [{ ...f, id: 3 }]); await sleep(500); ok('auto turn', await ev(() => P.face === -1)); await T('touchEnd', []);
  await ev(() => { P.inv = 0; hurtP(999, 1) }); await sleep(2700); ok('dead', await ev(() => state === 'dead')); await tap(await btn(1)); await sleep(1300); ok('retry', await ev(() => run.f === 8 && !P.dead));
  await ev(() => { enterFloor(5); ST = null; P.y = FY; state = 'play'; run.cash = 300; P.x = MID + 8 }); await sleep(600); ok('shop', await ev(() => state === 'shop')); await shot('m_shop_' + w); await tap(await btn(3)); await sleep(100); ok('tap buys', await ev(() => run.cash < 300), await ev(() => run.cash));
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 5).join('\n') : 'no errors'); await b.close();
})();
