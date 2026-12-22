// what stays between runs: the first visit, saved runs, samples and the lab, missions, the daily gift
const { open, sleep } = require('./lib.js');
(async () => {
  const { b, p, errs, ms, ev } = await open({ q: '' }); const ok = (n, v, x = '') => console.log((v ? 'ok   ' : 'FAIL ') + n, x === '' ? '' : JSON.stringify(x));
  const go = async () => { await p.waitForFunction(() => state === 'play', null, { timeout: 8000 }).catch(() => 0) }, back = async () => { await p.reload(); await p.waitForFunction(() => typeof state !== 'undefined' && ['title', 'gift'].includes(state), null, { timeout: 20000 }) };
  const press = async n => { const q = await ev(n => { const i = btns.length - 1 - [...btns].reverse().findIndex(b => b.fn.toString().includes(n)); const q = btns[i]; return q && { x: (q.x + q.w / 2) * US / DPR, y: (q.y + q.h / 2) * US / DPR } }, n); if (!q) return false; await p.mouse.move(q.x, q.y); await p.mouse.down(); await sleep(40); await p.mouse.up(); await sleep(120); return true };
  // first visit: nothing but a way in, one click anywhere starts building 1
  ok('first visit has no menus', await ev(() => fresh() && btns.length === 4), await ev(() => btns.length));
  await p.mouse.move(200, 300); await p.mouse.down(); await sleep(40); await p.mouse.up(); await sleep(100); ok('one click starts', await ev(() => state === 'stairs' && run.f === 8 && SGI === 0), await ev(() => state)); await go();
  ok('first floor guide', await ev(() => tutOn() && TUT.s === 0)); await p.keyboard.down('KeyD'); await sleep(700); await p.keyboard.up('KeyD'); ok('guide moves on after walking', await ev(() => TUT.s >= 1), await ev(() => TUT.s));
  ok('a zombie in sight at the start', await ev(() => Z.some(z => !z.dead && Math.abs(z.x - (CX0 + 118)) < 40)));
  ok('missions of the first run', await ev(() => SV.ms.map(m => m.k).join() === 'kill,gun,room'));
  await ev(() => { for (let i = 0; i < 25; i++) { const z = mkZ('walk', P.x + 120, false); killZ(z, i % 3 === 0, 0) } }); ok('mission pays samples', await ev(() => SV.ms[0].done === 1 && SV.sm === 8), await ev(() => [SV.ms[0], SV.sm])); ok('kills leave samples', await ev(() => PK.some(q => q.k === 'vial')));
  await ev(() => { PK.length = 0; Z.length = 0; addSm(3, P.x, P.y) });
  // going down saves; closing the page in the middle of a floor brings you back to its start
  await ev(() => { P.own.smg = { m: 30, r: 90 }; run.cash = 77; enterFloor(7); enterFloor(6); run.cash = 5; P.med = 0; save() }); const s1 = await ev(() => JSON.stringify([run.seed, run.plan, cur.doors.map(d => d.x), SV.st[0].r.f, SV.st[0].c.f, SV.sm])); await back();
  ok('title offers to continue', await ev(() => !fresh() && SV.st[0].r.f === 6), JSON.parse(s1)[3]); await p.keyboard.press('Enter'); await go();
  const s2 = await ev(() => JSON.stringify([run.seed, run.plan, cur.doors.map(d => d.x), SV.st[0].r.f, SV.st[0].c.f, SV.sm])); ok('same floor, same layout', s1 === s2, [s1.length, s2.length]);
  ok('gear and money are back', await ev(() => run.cash === 77 && !!P.own.smg && P.med === 1 && run.f === 6), await ev(() => [run.cash, Object.keys(P.own), P.med]));
  // dying: samples are kept, trying again starts in the last safe room
  const q0 = await ev(() => { addSm(5, P.x, P.y); const s = SV.sm; P.inv = 0; hurtP(999, 1); return s }); await sleep(4200); ok('dead screen', await ev(() => state === 'dead' && SV.runs === 1), await ev(() => [state, SV.runs])); ok('samples are kept', await ev(q => SV.sm === q + 5, q0), await ev(() => SV.sm));
  await press('retry()') || await press('retry'); await go(); ok('try again starts in the safe room', await ev(() => run.f === 7 && cur.type === 'shop' && run.dn === 1 && P.hp >= P.mhp * .8 && run.cash === 77), await ev(() => [run.f, cur.type, run.dn, run.cash]));
  ok('objectives still add up', await ev(() => { let n = 0; for (let f = 2; f <= TOP; f++) if (objFloor(f)) n++; return n === run.objT }));
  // the lab
  await ev(() => { closeUI(); pause() }); await sleep(100); ok('pause: save and quit', await press('showTitle(SGI)')); await sleep(200); ok('back on the title', await ev(() => state === 'title' && SV.st[0].r.f === 7), await ev(() => state)); await ev(() => { SV.sm = 40; save() });
  ok('lab opens', await press("openMeta('lab')") && await ev(() => state === 'lab')); const box = await ev(() => { const q = btns[2]; return { x: (q.x + q.w / 2) * US / DPR, y: (q.y + q.h / 2) * US / DPR } }); const d0 = await ev(() => dmgMul()); await p.mouse.click(box.x, box.y); await sleep(100); ok('upgrade bought', await ev(d => SV.sm === 28 && lab('dmg') === 1 && dmgMul() > d, d0), await ev(() => [SV.sm, SV.lab]));
  await p.mouse.click(box.x, box.y); await sleep(100); await p.mouse.click(box.x, box.y); await sleep(100); ok('no debt', await ev(() => SV.sm === 3 && lab('dmg') === 2), await ev(() => [SV.sm, SV.lab])); await p.keyboard.press('Escape'); await sleep(100); ok('back to the title', await ev(() => state === 'title'));
  // the daily gift: once a day
  ok('gift opens', await press("openMeta('gift')") && await ev(() => state === 'gift')); await press('takeGift(0)'); ok('gift taken', await ev(() => SV.sm === 13 && SV.day.n === 1), await ev(() => [SV.sm, SV.day])); await ev(() => takeGift(0)); ok('only once a day', await ev(() => SV.sm === 13)); await back(); ok('no gift twice after reloading', await ev(() => state === 'title' && SV.sm === 13 && lab('dmg') === 2)); await ev(() => { SV.day.d--; save() }); await back(); ok('next day the gift is waiting', await ev(() => state === 'gift')); await p.keyboard.press('Enter'); await sleep(150); ok('second day pays more', await ev(() => SV.sm === 25 && SV.day.n === 2), await ev(() => SV.sm)); await p.keyboard.press('Escape'); await sleep(100); ok('then the title', await ev(() => state === 'title'));
  // winning clears the saved run and pays; second chance works once
  await ev(() => { SV.lab.life = 1; newRun(0); ST = null; P.y = FY; setState('play'); P.inv = 0; hurtP(999, 1) }); ok('second chance', await ev(() => !P.dead && P.hp > 0 && run.lifeU === 1)); await ev(() => { P.inv = 0; hurtP(999, 1) }); ok('only once', await ev(() => P.dead)); await sleep(4200);
  await ev(() => { retry() }); await go(); const m0 = await ev(() => { enterFloor(1); ST = null; P.y = FY; setState('play'); const s = SV.sm + (run.sm | 0); cur.ev.done = 1; win(); return s }); await sleep(150); ok('win pays samples', await ev(s => state === 'win' && SV.sm >= s + 30 && !SV.st[0].r && !SV.st[0].c && SV.un === 2, m0), await ev(() => [state, SV.sm, SV.un, run.smS]));
  await press('doubleSm'); await sleep(150); ok('double samples', await ev(() => run.x2 === 1 && state === 'win'), await ev(() => [SV.sm, run.smS])); await press('nextStage'); await go(); ok('next building with the gear', await ev(() => SGI === 1 && run.f === 10 && SV.st[1].r.f === 10), await ev(() => [SGI, run.f]));
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 5).join('\n') : 'no errors'); await b.close();
})();
