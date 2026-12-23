// keyboard only
const { open, sleep } = require('./lib.js');
(async () => { const { p, shot, ev, play, ok, end, until } = await open({ q: '' });
  await p.keyboard.press('Enter'); await sleep(200); ok('Enter starts', await ev(() => state === 'stairs' || state === 'play')); await play();
  await ev(() => { useMouse = false }); await sleep(80); ok('aims forward', await ev(() => Math.abs(P.a) < .01 || Math.abs(P.a - Math.PI) < .01), await ev(() => [+P.a.toFixed(2), P.face]));
  await ev(() => { Z.length = 0; cur.res = 0; cur.sur.forEach(s => s.done = 1); P.x = CX0 + 200; mkZ('walk', P.x + 80, true) }); await sleep(100); await p.keyboard.down('KeyJ'); await sleep(1500); await p.keyboard.up('KeyJ'); ok('J shoots straight ahead', await ev(() => run.kills) > 0, await ev(() => [run.kills, P.own.pistol.m]));
  await ev(() => { Z.length = 0; P.rl = 0; P.own.pistol.m = 12; mkZ('walk', P.x - 70, true); P.face = 1 }); await p.keyboard.down('KeyJ'); await sleep(400); const f = await ev(() => [P.face, +Math.cos(P.a).toFixed(2)]); await p.keyboard.up('KeyJ'); ok('does not turn towards zombies by itself', f[0] === 1 && f[1] > .95, f); await ev(() => { Z.length = 0; P.hp = P.mhp; P.fv = 0 });
  await ev(() => { P.own.pistol.m = 1; P.rl = 0; P.cd = 0 }); await p.keyboard.down('KeyJ'); const em = await until(() => P.own.pistol.m === 0 && P.rl > 0); await p.keyboard.up('KeyJ'); ok('an empty gun reloads by itself', em); await until(() => !(P.rl > 0)); await ev(() => { P.own.pistol.m = 5 }); await p.keyboard.press('KeyR'); await sleep(100); ok('R loads a part-empty one', await ev(() => P.rl > 0));
  await p.keyboard.down('KeyI'); await sleep(350); const a = await ev(() => P.a); await p.keyboard.up('KeyI'); ok('I tilts the gun up', a < -.1, a);
  await p.keyboard.down('KeyA'); await sleep(250); ok('turns with the keys', await ev(() => P.face === -1)); await p.keyboard.up('KeyA');
  await p.mouse.move(900, 400); await p.mouse.move(905, 402); await sleep(120); ok('mouse takes over', await ev(() => useMouse && P.face === 1)); await p.keyboard.press('KeyX'); await sleep(60); ok('X goes back to keys', await ev(() => !useMouse));
  await p.keyboard.press('KeyB'); await sleep(120); ok('B opens the gun bag', await ev(() => state === 'bag')); await shot('kb_bag'); await p.keyboard.press('Escape'); await sleep(100); ok('Esc closes it', await ev(() => state === 'play'));
  await ev(() => { P.inv = 0; hurtP(999, 1) }); await sleep(4300); await p.keyboard.press('Enter'); await play(); ok('Enter tries again', await ev(() => !P.dead && run.f === 8), await ev(() => state));
  await end() })();
