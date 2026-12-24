// real mouse and keyboard: node input.js a|b|c
const { open, sleep } = require('./lib.js');
const PART = process.argv[2] || 'abc';
(async () => {
  const { p, ms, shot, ev, lb, click, play, ok, end, until } = await open({ q: '' });
  const start = async () => { await ev(() => play1(0)); await play() }, still = () => ev(() => { for (const z of Z) z.dead = true; cur.res = 0; cur.sur.forEach(s => s.done = 1) });
  if (PART.includes('a')) {
    ok('title in under 10 s', ms < 10000, ms); await click({ x: 640, y: 300 }); ok('a click anywhere starts', await ev(() => state === 'stairs' && run.f === 8)); await play();
    ok('one gun at the start', await ev(() => Object.keys(P.own).join() === 'pistol')); await still();
    await p.mouse.move(900, 440); const x0 = await ev(() => P.x); await p.keyboard.down('KeyD'); await sleep(700); await p.keyboard.up('KeyD'); const x1 = await ev(() => P.x); ok('D walks right', x1 - x0 > 25, [Math.round(x0), Math.round(x1)]);
    await p.keyboard.down('KeyA'); await sleep(350); const back = await ev(() => ({ mv: P.mv, face: P.face, v: Math.round(P.vx) })); await p.keyboard.up('KeyA'); ok('A backpedals while facing the mouse', back.mv === -1 && back.face === 1, back);
    const a0 = await ev(() => P.own.pistol.m); await sleep(300); ok('no auto fire', await ev(() => P.own.pistol.m) === a0); await p.mouse.down(); await sleep(600); await p.mouse.up(); ok('mouse fires', await ev(() => P.own.pistol.m) < a0, [a0, await ev(() => P.own.pistol.m)]);
    // aiming goes exactly where the mouse is, zombie or not
    await sleep(300); const d = await ev(() => { Z.length = 0; mkZ('walk', P.x + 60, false); const want = Math.atan2(mwy() - (P.y - 16), mwx() - P.x); return [P.a, want] }); await sleep(150); const a1 = await ev(() => P.a); ok('no auto aim', Math.abs(a1 - d[0]) < .02, [d, a1]); await ev(() => { Z.length = 0 });
    // the last bullet: the gun loads itself. With bullets left it waits for R
    await ev(() => { P.own.pistol.m = 1; P.rl = 0; P.cd = 0 }); await p.mouse.down(); const em = await until(() => P.own.pistol.m === 0 && P.rl > 0); await p.mouse.up(); ok('an empty gun reloads by itself', em); ok('and is full again', await until(() => P.own.pistol.m === magOf('pistol') && !(P.rl > 0)), await ev(() => P.own.pistol.m));
    await ev(() => { P.own.pistol.m = 3 }); await sleep(500); ok('with bullets left it waits', await ev(() => P.own.pistol.m === 3 && !(P.rl > 0))); await p.keyboard.press('KeyR'); await sleep(80); ok('R reloads', await ev(() => P.rl > 0));
    // guns without a single bullet: skipped, and put away when they run out in your hands
    ok('Q skips a gun without bullets', await ev(() => { P.own.smg = { m: 0, r: 0 }; P.own.shotgun = { m: 2, r: 0 }; P.g = 'pistol'; P.rl = 0; swapGun(1); return P.g === 'shotgun' })); ok('and so does its number', await ev(() => { setGun('smg'); return P.g === 'shotgun' }));
    await ev(() => { P.own.shotgun.m = 0 }); ok('the pistol comes out when nothing is left', await until(() => P.g === 'pistol')); await ev(() => { delete P.own.smg; delete P.own.shotgun; P.rl = 0; P.own.pistol.m = 12; SUBS.length = 0; subCur = null });
    await p.keyboard.press('KeyF'); await sleep(150); ok('F throws a torch', await ev(() => P.fl === 1 && FLA.length === 1));
    await p.keyboard.press('KeyC'); await sleep(80); ok('C keeps the cure when you are not infected', await ev(() => P.med === 1));
    await ev(() => { P.hp = 40 }); await p.keyboard.press('KeyC'); await sleep(80); ok('C cures', await ev(() => P.med === 0 && P.hp >= 80), await ev(() => P.hp));
    await p.keyboard.down('KeyW'); await sleep(160); const y = await ev(() => P.y); await p.keyboard.up('KeyW'); ok('W jumps', y < 92, Math.round(y));
  }
  if (PART.includes('b')) {
    await start(); await p.mouse.move(900, 440); await still();
    await ev(() => { const d = cur.inter.find(i => i.k === 'room'); P.x = d.x; P.vx = 0 }); await sleep(400); ok('door prompt', await ev(() => near && near.k === 'room'));
    await p.keyboard.press('KeyE'); await p.waitForFunction(() => room && !TRN, null, { timeout: 5000 }).catch(() => 0); ok('E enters', await ev(() => !!room), await ev(() => room && room.k)); await sleep(500); await shot('t_home');
    await ev(() => { P.x = room.dc; P.vx = 0; room.shut = 0; Z.forEach(z => z.dead = true) }); await sleep(300); await p.keyboard.press('KeyE'); await p.waitForFunction(() => !room && !TRN, null, { timeout: 5000 }).catch(() => 0); ok('E leaves', await ev(() => !room));
    await still(); await ev(() => { P.x = cur.er ? CX1 - 30 : CX0 + 30 }); await p.mouse.move(1100, 440); await p.keyboard.down('KeyD'); await p.waitForFunction(() => run.f === 7 && state === 'play', null, { timeout: 9000 }).catch(() => 0); await p.keyboard.up('KeyD'); ok('stairs to 7F, the first trader', await ev(() => run.f === 7 && cur.type === 'shop'), await ev(() => [Math.round(P.x), P.y, state])); await sleep(300);
    await ev(() => { P.x = cur.elx; P.vx = 0; P.hp = 100 }); await sleep(400); ok('elevator prompt', await ev(() => near && near.k === 'elev'), await ev(() => near && near.k)); await p.keyboard.press('KeyE'); await sleep(250); ok('elevator menu', await ev(() => state === 'elev')); await shot('t_elev');
    const q = await ev(() => { const q = btns.find(q => !q.dis && !q.lb && String(q.fn).includes('rideTo')); return q && { x: (q.x + q.w / 2) * US / DPR, y: (q.y + q.h / 2) * US / DPR } }); await click(q); await sleep(900); await shot('t_ride'); await play(); ok('rode to 8F', await ev(() => run.f === 8 && Math.abs(P.x - cur.elx) < 5), await ev(() => run.f));
    await p.keyboard.press('Escape'); await sleep(150); ok('pause', await ev(() => state === 'pause')); await click('RESUME'); ok('resume', await ev(() => state === 'play')); await p.keyboard.press('Escape'); await sleep(100);
    await click('SETTINGS'); ok('settings', await ev(() => state === 'opt')); await shot('t_opt'); await click('-'); await click('BACK'); await click('RESUME'); ok('back in the game', await ev(() => state === 'play' && (SV.vs === 4 || SV.vm === 3)), await ev(() => [state, SV.vs, SV.vm]));
  }
  if (PART.includes('c')) {
    await start(); await ev(() => { run.cash = 500; enterFloor(7); ST = null; setState('play'); P.x = MID + 60; P.y = FY }); await sleep(300); await ev(() => { P.x = MID + 10; P.vx = 0 }); await sleep(400); ok('shop opens at the counter', await ev(() => state === 'shop')); await sleep(200); await shot('t_shop');
    const g0 = await ev(() => Object.keys(P.own).length), q = await ev(() => { const q = btns[3]; return { x: (q.x + q.w / 2) * US / DPR, y: (q.y + q.h / 2) * US / DPR } }); await click(q); ok('buy a gun', await ev(() => Object.keys(P.own).length) > g0, await ev(() => [Object.keys(P.own), run.cash])); await p.keyboard.press('Escape'); await sleep(150); ok('close shop', await ev(() => state === 'play'));
    await p.keyboard.press('Digit1'); await sleep(100); ok('1 = pistol', await ev(() => P.g === 'pistol')); await p.mouse.move(640, 300); await p.mouse.wheel(0, 100); await sleep(100); ok('wheel swaps', await ev(() => P.g !== 'pistol'));
    await ev(() => { P.inv = 0; hurtP(999, 1) }); await p.waitForFunction(() => state === 'dead', null, { timeout: 15000 }).catch(() => 0); await sleep(450); ok('death screen', await ev(() => state === 'dead')); await shot('t_dead'); await click('CURE ME'); await sleep(900); ok('revive', await ev(() => state === 'play' && P.hp > 0), await ev(() => [state, P.hp]));
    await ev(() => { P.inv = 0; hurtP(999, 1) }); await p.waitForFunction(() => state === 'dead', null, { timeout: 15000 }).catch(() => 0); await sleep(150); ok('one revive per try', !(await lb('CURE ME'))); await p.keyboard.press('Enter'); await play(); ok('a new run from the top, with the money of a new run', await ev(() => run.f === 8 && !P.dead && run.cash === SG.cash && Object.keys(P.own).join() === 'pistol'), await ev(() => [state, run.f, run.cash]));
    await ev(() => { closeUI(); enterFloor(1); cur.ev.done = true; Z.length = 0; P.y = FY; ST = null; setState('play'); P.x = cur.er ? CX1 - 20 : CX0 + 20 }); await p.mouse.move(await ev(() => cur.er) ? 1200 : 80, 440); const k = await ev(() => cur.er) ? 'KeyD' : 'KeyA'; await p.keyboard.down(k); await sleep(1500); await p.keyboard.up(k); ok('win', await ev(() => state === 'win' && SV.un === 2)); await sleep(200); await shot('t_win');
    await click('NEXT BUILDING'); await play(); ok('next building, money starts over', await ev(() => SGI === 1 && run.f === 10 && run.cash === SG.cash), await ev(() => [state, SGI, run.cash]));
    await p.reload(); await p.waitForFunction(() => typeof state !== 'undefined' && state === 'title'); ok('opened buildings stay open', await ev(() => SV.un === 2 && SV.st[0].win === 1)); await sleep(200); ok('locked building does nothing', await ev(() => { showTitle(4); return true })); await click('LOCKED'); ok('still on the title', await ev(() => state === 'title'));
  }
  await end();
})();
