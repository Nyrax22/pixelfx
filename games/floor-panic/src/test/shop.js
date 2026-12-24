// the trader, with real clicks and taps: bullets for every single gun can be bought, on the gun's own card and on the ammo page. node shop.js [WxH] [touch 0/1]
const { open, sleep } = require('./lib.js');
const [, , sz = '1181x647', t = '1'] = process.argv, [w, h] = sz.split('x').map(Number), touch = t === '1';
(async () => {
  const { p, ev, ok, end } = await open({ w, h, touch, dsf: 1 }), T = sz + (touch ? ' touch ' : ' mouse ');
  await ev(touch => { touchUI = touch; newRun(0); ST = null; setState('play'); run.plan[6] = 'shop'; FLR.delete(6); enterFloor(6); TRN = null; BN = null; run.cash = 2000; openShop('shop'); resize() }, touch); await sleep(450);
  // the n-th card of the page, or a tab by its name
  const at = async f => { const q = await ev(f); if (!q) return false; const x = q[0], y = q[1]; if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await sleep(110); return true };
  const card = i => ev(i => { const L = btns.filter(b => !b.lb && b.w < UW / 1.5 && b.h > 30), b = L[i]; return b ? [(b.x + b.w / 2) * US / DPR, (b.y + b.h / 2) * US / DPR] : null }, i), press = async q => { if (!q) return false; if (touch) await p.touchscreen.tap(...q); else await p.mouse.click(...q); await sleep(110); return true };
  const tab = async s => press(await ev(s => { const b = btns.find(b => b.lb === s); return b && [(b.x + b.w / 2) * US / DPR, (b.y + b.h / 2) * US / DPR] }, s));
  await tab('AMMO'); ok(T + 'the ammo page shows the bullets of all eight guns before you own one', await ev(() => shopTab === 1 && shopItems().length === 8 && shopItems().every(i => i.lk)));
  await press(await card(2)); ok(T + 'bullets for a gun you do not have lead to that gun', await ev(() => shopTab === 0 && hiG === 'shotgun' && run.cash === 2000 && !P.own.shotgun));
  await press(await card(2)); ok(T + 'the gun is bought', await ev(() => !!P.own.shotgun && run.cash === 2000 - GUNS.shotgun.price));
  const a = await ev(() => { P.own.shotgun.r = 3; return [run.cash, P.own.shotgun.r] }); await press(await card(2)); const b = await ev(() => [run.cash, P.own.shotgun.r]);
  ok(T + 'its own card now sells its shells', b[0] === a[0] - 24 && b[1] === a[1] + 21, [a, b]);
  await ev(() => { for (const g of GO) giveGun(g, 1); for (const g of GO) if (!GUNS[g].inf) P.own[g].r = 0; run.cash = 2000 }); await tab('AMMO'); const r = [];
  for (let i = 0; i < 8; i++) { const c0 = await ev(() => ({ c: run.cash, r: GO.map(g => P.own[g].r) })); await press(await card(i)); const c1 = await ev(() => ({ c: run.cash, r: GO.map(g => P.own[g].r) })); const ch = c1.r.map((v, k) => v !== c0.r[k] ? k : -1).filter(k => k >= 0); r.push(ch.length === 1 && ch[0] === i + 1 && c1.c < c0.c) }
  ok(T + 'every gun gets its own bullets and nobody else\'s', r.every(Boolean), r);
  await press(await card(0)); await press(await card(0)); const f = await ev(() => [run.cash, P.own.smg.r, GUNS.smg.max]); await press(await card(0)); const f2 = await ev(() => [run.cash, P.own.smg.r]);
  ok(T + 'a full gun costs nothing more', f[1] === f[2] && f2[0] === f[0], [f, f2]);
  await ev(() => { run.cash = 3; P.own.ar.r = 0 }); await press(await card(3)); ok(T + 'without money there are no bullets', await ev(() => run.cash === 3 && P.own.ar.r === 0));
  await ev(() => { closeUI(); for (const g in P.own) if (g !== 'pistol' && g !== 'smg') delete P.own[g]; P.g = 'smg'; P.own.smg = { m: 0, r: 0 }; SUBS.length = 0; subCur = null; reload() }); ok(T + 'an empty gun is put away and somebody says where bullets come from', await ev(() => P.g === 'pistol' && (subCur || SUBS.length > 0)));
  await end();
})();
