// real mouse + keyboard run through the first floors
const { open, sleep } = require('./lib.js');
const PART = process.argv[2] || 'abc';
(async () => {
  const { b, p, errs, ms, shot, ev } = await open({ q: '' }); const ok = (n, v, x = '') => console.log((v ? 'ok   ' : 'FAIL ') + n, x === '' ? '' : JSON.stringify(x));
  ok('title', ms < 10000, ms);
  const at = f => ev(f).then(r => r && p.mouse.move(r.x, r.y));
  const btnAt = i => `(()=>{const q=btns[${i}];return{x:(q.x+q.w/2)*US/DPR,y:(q.y+q.h/2)*US/DPR}})()`;
  const start = async () => { await ev(() => play1(0)); await p.waitForFunction(() => state === 'play', null, { timeout: 6000 }); await sleep(150); };
  if (PART.includes('a')) {
  ok('locked buildings', await ev(() => SV.un === 1));
  await at(btnAt(1)); await p.mouse.down(); await p.mouse.up(); await sleep(200); ok('locked card does nothing', await ev(() => state === 'title' && selS === 0));
  await at(btnAt(0)); await p.mouse.down(); await p.mouse.up(); await sleep(300); ok('play starts', await ev(() => state === 'stairs' && run.f === 8));
  await p.waitForFunction(() => state === 'play', null, { timeout: 5000 }); await sleep(200);
  await p.mouse.move(900, 440); const x0 = await ev(() => P.x); await p.keyboard.down('KeyD'); await sleep(700); await p.keyboard.up('KeyD'); const x1 = await ev(() => P.x); ok('D walks right', x1 - x0 > 25, [Math.round(x0), Math.round(x1)]);
  await p.keyboard.down('KeyA'); await sleep(350); const back = await ev(() => ({ mv: P.mv, face: P.face, v: Math.round(P.vx) })); await p.keyboard.up('KeyA'); ok('A backpedals while facing the mouse', back.mv === -1 && back.face === 1, back);
  const a0 = await ev(() => P.own.pistol.m); await sleep(300); ok('no auto fire', await ev(() => P.own.pistol.m) === a0); await p.mouse.down(); await sleep(600); await p.mouse.up(); ok('mouse fires', await ev(() => P.own.pistol.m) < a0, [a0, await ev(() => P.own.pistol.m)]);
  await p.keyboard.press('KeyR'); await sleep(80); ok('R reloads', await ev(() => P.rl > 0));
  await p.keyboard.press('KeyF'); await sleep(150); ok('F throws a flare', await ev(() => P.fl === 1 && FLA.length === 1));
  await p.keyboard.press('KeyC'); await sleep(80); ok('C keeps the medkit at full HP', await ev(() => P.med === 1));
  await ev(() => { P.hp = 40 }); await p.keyboard.press('KeyC'); await sleep(80); ok('C heals', await ev(() => P.med === 0 && P.hp >= 80), await ev(() => P.hp));
  await p.keyboard.down('KeyW'); await sleep(160); const y = await ev(() => P.y); await p.keyboard.up('KeyW'); ok('W jumps', y < 115, Math.round(y));
  }
  if (PART.includes('b')) { await start(); await p.mouse.move(900, 440);
  // a home
  await ev(() => { for (const z of Z) z.dead = true; cur.res = 0; cur.sur.forEach(s => s.done = 1); const d = cur.inter.find(i => i.k === 'room'); P.x = d.x; P.vx = 0 }); await sleep(400); ok('door prompt', await ev(() => near && near.k === 'room')); await shot('t_door');
  await p.keyboard.press('KeyE'); await p.waitForFunction(() => room && !TRN, null, { timeout: 5000 }).catch(() => 0); ok('E enters', await ev(() => !!room), await ev(() => room && room.k)); await sleep(500); await shot('t_home');
  await ev(() => { P.x = room.dc; Z.forEach(z => z.dead = true) }); await sleep(300); await p.keyboard.press('KeyE'); await p.waitForFunction(() => !room && !TRN, null, { timeout: 5000 }).catch(() => 0); ok('E leaves', await ev(() => !room));
  // stairs
  await ev(() => { for (const z of Z) z.dead = true; P.x = cur.er ? CX1 - 30 : CX0 + 30 }); await p.mouse.move(1100, 440); await p.keyboard.down('KeyD'); await p.waitForFunction(() => run.f === 7 && state === 'play', null, { timeout: 9000 }).catch(() => 0); await p.keyboard.up('KeyD'); ok('stairs to 7F', await ev(() => run.f === 7), await ev(() => [Math.round(P.x), P.y, state])); await sleep(300); await shot('t_7f');
  // elevator back up
  await ev(() => { for (const z of Z) if (Math.abs(z.x - cur.elx) < 200) z.dead = true; P.x = cur.elx; P.vx = 0; P.hp = 100 }); await sleep(400); ok('elevator prompt', await ev(() => near && near.k), await ev(() => near && near.k)); await p.keyboard.press('KeyE'); await sleep(250); ok('elevator menu', await ev(() => state === 'elev')); await shot('t_elev');
  const bi = await ev(() => btns.findIndex(q => !q.dis && q.w === 42)); await at(btnAt(bi)); await p.mouse.down(); await p.mouse.up(); await sleep(900); await shot('t_ride'); await p.waitForFunction(() => state === 'play', null, { timeout: 8000 }).catch(() => 0); ok('rode to 8F', await ev(() => run.f === 8 && Math.abs(P.x - cur.elx) < 5), await ev(() => run.f));
  // pause
  await p.keyboard.press('Escape'); await sleep(150); ok('pause', await ev(() => state === 'pause')); await at(btnAt(0)); await p.mouse.down(); await p.mouse.up(); await sleep(150); ok('resume', await ev(() => state === 'play'));
  }
  if (PART.includes('c')) { await start();
  // shop
  await ev(() => { run.cash = 500; enterFloor(5); P.x = MID + 60; P.y = FY }); await sleep(300); await ev(() => { P.x = MID + 10 }); await sleep(400); ok('shop opens at the counter', await ev(() => state === 'shop')); await sleep(200); await shot('t_shop'); await at(btnAt(1)); await p.mouse.down(); await p.mouse.up(); await sleep(200); await shot('t_shop2'); const g0 = await ev(() => Object.keys(P.own).length); await at(btnAt(3)); await p.mouse.down(); await p.mouse.up(); await sleep(150); ok('buy a gun', await ev(() => Object.keys(P.own).length) > g0, await ev(() => [Object.keys(P.own), run.cash])); await p.keyboard.press('Escape'); await sleep(150); ok('close shop', await ev(() => state === 'play'));
  await p.keyboard.press('Digit1'); await sleep(100); ok('1 = pistol', await ev(() => P.g === 'pistol')); await p.mouse.wheel(0, 100); await sleep(100); ok('wheel swaps', await ev(() => P.g !== 'pistol'));
  // die, revive, die, retry
  await ev(() => { P.inv = 0; hurtP(999, 1) }); await sleep(2600); ok('death screen', await ev(() => state === 'dead')); await shot('t_dead'); await at(btnAt(0)); await p.mouse.down(); await p.mouse.up(); await sleep(1500); ok('revive', await ev(() => state === 'play' && P.hp > 0), await ev(() => [state, P.hp]));
  await ev(() => { P.inv = 0; hurtP(999, 1) }); await sleep(2600); await p.keyboard.press('Enter'); await sleep(1200); ok('retry', await ev(() => run.f === 8 && !P.dead && (state === 'stairs' || state === 'play')), await ev(() => [state, run.f]));
  // win unlocks the next building
  await ev(() => { enterFloor(1); cur.ev.done = true; Z.length = 0; P.y = FY; ST = null; state = 'play'; P.x = cur.er ? CX1 - 20 : CX0 + 20 }); await p.mouse.move(await ev(() => cur.er) ? 1200 : 80, 440); const k = await ev(() => cur.er) ? 'KeyD' : 'KeyA'; await p.keyboard.down(k); await sleep(1500); await p.keyboard.up(k); ok('win', await ev(() => state === 'win' && SV.un === 2)); await sleep(200); await shot('t_win');
  await at(btnAt(0)); await p.mouse.down(); await p.mouse.up(); await sleep(1500); ok('next building', await ev(() => SGI === 1 && run.f === 10), await ev(() => [state, SGI]));
  await p.reload(); await p.waitForFunction(() => typeof state !== 'undefined' && state === 'title'); ok('save kept', await ev(() => SV.un === 2 && SV.st[0].win === 1));
  }
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 5).join('\n') : 'no errors'); await b.close();
})();
