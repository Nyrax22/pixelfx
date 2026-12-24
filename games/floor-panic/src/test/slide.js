// menus answer when a finger is lifted, never when it lands, and not at all when it slid: nobody buys anything by scrolling. node slide.js [WxH] [trader|menus] [part] [parts]
const { open, sleep } = require('./lib.js');
(async () => {
  const [w, h] = (process.argv[2] || '1280x768').split('x').map(Number), part = process.argv[3], [k = 0, of = 1] = process.argv.slice(4).map(Number), { p, ctx, ev, ok, end, until } = await open({ w, h, touch: 1, dsf: 1 });
  const cdp = await ctx.newCDPSession(p), T = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 1]) => ({ x, y, id })) });
  const slide = async (x, y, dx, dy, n = 4) => { await T('touchStart', [x, y]); for (let i = 1; i <= n; i++) await T('touchMove', [x + dx * i / n, y + dy * i / n]); await T('touchEnd') }, tap = (x, y) => slide(x, y, 0, 0, 0);
  // everything a button could change. Behind the title somebody plays on, so there only the page counts
  const snap = () => ev(() => JSON.stringify([state, SV, shopTab, bagS, selS, ...['title', 'lab', 'gift', 'mis', 'tdy', 'opt'].includes(state) ? [] : [run.cash, run.f, run.smS, run.x2, run.revived, P.own, P.g, P.med, P.fl, P.vest, P.dmgUp, P.ax, P.sil, P.pk]]));
  const at = f => ev(f), draw = () => ev(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const card = i => ev(i => { const b = btns.filter(b => !b.lb && b.w < UW / 1.5 && b.h > 30)[i]; return b && [(b.x + b.w / 2) * US / DPR, (b.y + b.h / 2) * US / DPR] }, i);
  const shop = async (cash = 400, k = 'shop', tab = 0) => { await ev(([cash, k, tab]) => { newRun(0); ST = null; TRN = null; setState('play'); run.plan[6] = 'shop'; FLR.delete(6); enterFloor(6); TRN = null; BN = null; run.cash = cash; openShop(k); shopTab = tab }, [cash, k, tab]); await sleep(420) };
  // ---- the trader, and the same with a mouse ----
  if (part !== 'menus') {
  await shop(); let c = await card(0), a = await snap(); await T('touchStart', c); await sleep(150); ok('a finger on a card buys nothing yet', await snap() === a); ok('the card is lit while the finger is on it', await at(() => btns.filter(b => litB(b)).length === 1));
  await T('touchEnd'); ok('it is bought when the finger is lifted', await until(() => !!P.own.smg && run.cash < 400), await at(() => run.cash));
  await shop(); c = await card(1); a = await snap(); await slide(...c, 0, -24); await sleep(60); ok('a finger that slides buys nothing', await snap() === a); await T('touchStart', c); await T('touchMove', [c[0], c[1] - 24]); ok('and the card goes dark', await at(() => !btns.some(b => litB(b)))); await T('touchMove', c); await T('touchEnd'); await sleep(60); ok('nor does one that slides away and back', await snap() === a);
  await slide(...c, 5, -7); ok('an unsteady tap still counts', await until(() => !!P.own.magnum)); await shop(); a = await snap(); await T('touchStart', c); await T('touchCancel'); await sleep(60); ok('a touch the phone takes back counts for nothing', await snap() === a);
  // sliding turns the page, as if there were more below
  const tab = () => at(() => shopTab), d = Math.min(90, h * .2); a = await at(() => run.cash); const seen = []; for (const [x, y] of [[0, d], [0, -d], [0, -d], [0, -d], [0, d], [-d, 0], [d, 0], [d, 0]]) { await slide(w / 2 + 6, h / 2, x, y); await draw(); seen.push(await tab()) }
  ok('sliding up or left turns to the next page, down or right turns back, and it ends at both ends', seen.join('') === '01221210', seen); ok('and costs nothing', await at(() => run.cash) === a);
  await shop(400, 'dealer'); a = await snap(); await slide(w / 2, h / 2, 0, -d); await draw(); ok('the back room has only one page', await snap() === a);
  // thumbs that were still firing when the page opened
  await ev(() => { closeUI(); run.cash = 400; openShop('shop') }); await draw(); c = await card(0); a = await snap(); await tap(...c); await sleep(40); ok('a tap in the moment the page opens buys nothing', await snap() === a); await sleep(400); await tap(...c); ok('the next one does', await until(() => !!P.own.smg));
  await shop(); await p.mouse.move(5, 5); await ev(() => { touchUI = false; resize() }); await draw(); c = await card(0); const e = await card(1); a = await snap(); await p.mouse.move(...c); await p.mouse.down(); await p.mouse.move(...e, { steps: 3 }); await p.mouse.up(); await sleep(60); ok('mouse: let go on another card, nothing is bought', await snap() === a);
  await p.mouse.click(...c, { button: 'right' }); await sleep(60); ok('mouse: the right button buys nothing', await snap() === a); await p.mouse.move(c[0] - 12, c[1]); await p.mouse.down(); await p.mouse.move(c[0] + 12, c[1] + 6); await p.mouse.up(); ok('mouse: a click buys, also with an unsteady hand', await until(() => !!P.own.smg));
  // a computer with a touch screen: the first touch turns the layout into the one for thumbs, and must count all the same
  await shop(); await ev(() => { touchUI = false; resize() }); await draw(); c = await card(1); await tap(...c); ok('the first touch on a computer with a touch screen counts', await until(() => touchUI && !!P.own.magnum), await at(() => [touchUI, Object.keys(P.own)]));
  }
  if (part !== 'trader') {
  // ---- every button of every menu: a slide of a finger's breadth does nothing, and neither does a finger that only lies there ----
  const M = { title: () => { SV.runs = 5; SV.un = 3; SV.sm = 900; newMis(); showTitle(1) }, lab: () => openMeta('lab'), gift: () => { closeMeta(); SV.day = { d: 1, n: 2 }; openMeta('gift') }, missions: () => { closeMeta(); openMeta('mis') }, today: () => { closeMeta(); openMeta('tdy') }, settings: () => { closeMeta(); openOpt() },
    weapons: () => { closeOpt(); newRun(0); ST = null; TRN = null; setState('play'); enterFloor(7); BN = null; run.cash = 900; openShop('shop') }, ammo: () => { for (const g of GO) giveGun(g, 1); P.own.smg.r = 9; shopTab = 1 }, supplies: () => { shopTab = 2 }, dealer: () => { closeUI(); openShop('dealer') }, bag: () => { closeUI(); openBag() }, rack: () => { closeUI(); for (const g of GO) if (g !== 'pistol') delete P.own[g]; P.g = 'pistol'; openRack({ k: 'rack', x: MID }) },
    perk: () => { setState('play'); openPerk() }, supply: () => { setState('play'); openSup({ k: 'box', x: MID }) }, elevator: () => { setState('play'); enterFloor(6); enterFloor(5); setState('elev') }, pause: () => { setState('play'); pause() }, arrange: () => { openPad() }, dead: () => { closePad(); setState('play'); P.dead = 1; run.smS = 5; setState('dead') }, win: () => { P.dead = 0; run.f = 1; run.first = 1; run.smS = 22; run.stars = [1, 1, 0]; win() } };
  let n = 0, i = 0; const bad = []; for (const [name, f] of Object.entries(M)) { await ev(`(${f})()`); await sleep(400); const L = await at(() => btns.filter(b => !b.dis).map(b => [(b.x + b.w / 2) * US / DPR, (b.y + b.h / 2) * US / DPR, b.lb || '?'])); const s0 = await snap(); if (!L || !L.length) bad.push(name + ': no buttons');
    for (const [x, y, l] of L || []) { if (i++ % of !== k) continue; n++; await T('touchStart', [x, y]); if (await snap() !== s0) bad.push(name + ' ' + l + ': at once'); await T('touchMove', [x, y + (y > h / 2 ? -12 : 12)]); await T('touchMove', [x, y + (y > h / 2 ? -26 : 26)]); await T('touchEnd'); if (await snap() !== s0) { bad.push(name + ' ' + l + ': by a slide'); await ev(`(${f})()`); await sleep(400) } } }
  ok('nothing in any menu answers to a slide or to a finger that has not been lifted, ' + n + ' buttons', !bad.length && n > 90 / of, bad.slice(0, 8));
  }
  await end();
})();
