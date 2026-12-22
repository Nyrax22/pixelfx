// the pressure: waves, the horde on your heels, the last stand and the four floors that do not wait: node thrill.js <building 0-4>
const { open } = require('./lib.js');
(async () => {
  const si = +process.argv[2] || 0, { b, ev, ok, errs } = await open({ w: 640, h: 360 });
  await ev('window.requestAnimationFrame=()=>0');
  const run1 = async (name, f, a) => { const r = await ev(f, a) || [['FAILED TO RUN ' + name, false]]; for (const [n, v, x] of r) ok('B' + (si + 1) + ' ' + n, v, x === undefined ? '' : x) };
  await ev(si => {
    window.S1 = (n, f) => { for (let i = 0; i < n * 120; i++) { if (f) f(i / 120); step(1 / 120); shakeA = 0 } };
    window.till = (c, max, f) => { let t = 0; while (!c() && t < max) { if (f) f(t); step(1 / 120); shakeA = 0; t += 1 / 120 } return t };
    window.dirX = () => cur.er ? 1 : -1; window.from = k => cur.er ? CX0 + k : CX1 - k;
    window.go = d => { keys.KeyD = d > 0; keys.KeyA = d < 0 }; window.free = () => { go(0); keys.KeyW = false; mouse.down = false; for (const k in kp) delete kp[k] };
    window.gone = () => { for (const z of Z) if (!z.dead && !z.t.boss) z.dead = true; cur.res = 0; for (const s of cur.sur) s.done = 1 };
    window.safe = () => { P.hp = P.mhp; P.inv = 1 };
    window.press = () => { findNear(); if (near) doInteract() };
    // a new run standing on floor f, which is of the given type
    window.at = (ty, f) => { free(); ts = 0; slowT = 0; newRun(si); f = f || TOP - 3; if (ty) run.plan[f] = ty; run.plan[f - 1] = 'normal'; FLR.clear(); ST = null; TRN = null; enterFloor(f); setState('play'); P.y = FY; P.x = from(30); P.face = dirX(); P.hp = P.mhp; BN = null; TUT.s = 9; ts = 0; cur.lul = 0; snapCam(); return cur };
  }, si);
  await run1('what is built', si => {
    const bad = { wave: 0, gap: 0, over: 0, piece: 0, calm: 0, obj: 0, race: 0 }, n = 40; let races = 0;
    for (let k = 0; k < n; k++) {
      mkRun(si); let q = 0, c = 0, inPlan = 0;
      for (let f = TOP; f >= 1; f--) {
        const fl = genFloor(f), t = fl.type; if (RSF.has(t) !== !!fl.rs) bad.wave++; if (NOOBJ.has(t)) { q++; races++ } if (SG.ev.includes(f) && !HOTF.has(t)) c++; if (t === 'wave') inPlan++;
        if (t === 'fall') { for (const p of fl.ev.ps) { if (p.w > 33 || p.w < 20) bad.gap++; if (fl.inter.some(i => i.k !== 'elev' && i.x > p.x - 6 && i.x < p.x + p.w + 6)) bad.over++ } const s = fl.ev.ps.map(p => p.x).sort((a, b) => a - b); if (s.some((x, i) => i && x - s[i - 1] < 90)) bad.gap++ }
        if (t === 'lift' && (!fl.inter.some(i => i.k === 'sw') || !fl.inter.some(i => i.k === 'elev')) || t === 'boil' && fl.inter.filter(i => i.k === 'bv').length !== 3 || t === 'stamp' && fl.inter.filter(i => i.k === 'nook').length < 4) bad.piece++;
      }
      if (q < 1 || q > 3) bad.race++; if (c > 2) bad.calm++; if (!inPlan) bad.obj++;
    }
    return [['every calm floor has its wave', !bad.wave, bad.wave], ['gaps can be jumped and hang under nothing', !bad.gap && !bad.over, [bad.gap, bad.over]], ['switch, valves and doorways are there', !bad.piece, bad.piece], ['one to three race floors, never more than two calm event floors, always a horde floor', !bad.race && !bad.calm && !bad.obj, [races / n, bad.race, bad.calm, bad.obj]]];
  }, si);
  for (const k of ['knock', 'dark', 'vents', 'siren', 'pack']) await run1('wave ' + k, k => {
    if (k === 'dark' && SGI === 1) return [];
    at('perk'); gone(); cur.pu && (cur.pu.t = 60); const r = cur.rs; r.k = k; P.x = from(r.at + 5); S1(.1, safe); const o = [], c0 = run.cash;
    o.push([k + ' starts and shuts the ways out', r.st === 1 && !canExit() && !elevOK() && evBusy(), [r.st, canExit(), elevOK()]]);
    const warn = till(() => r.st === 2, 5, safe); o.push([k + ' warns for over two seconds', warn > 1.8 && warn < 3.2, warn.toFixed(1)]);
    let most = 0, tot = 0; const seen = new Set(), t = till(() => r.st === 3, 90, () => { safe(); const a = Z.filter(z => !z.dead); most = Math.max(most, a.length); for (const z of a) { if (!seen.has(z)) { seen.add(z); z._b = run.t } else if (run.t - z._b > 2.2 && !z.t.boss) z.dead = true } });
    o.push([k + ' comes in several pushes, ends once they are beaten and opens the way', r.st === 3 && canExit() && t < 70 && most > 3 && seen.size >= 7 && r.wn >= 2 && r.wv === r.wn, { s: Math.round(t), most, all: seen.size, pushes: r.wv }]);
    o.push([k + ' pays and puts the lights back', (PK.length > 0 || run.cash > c0) && !cur.rdk && !cur.lamps.some(l => l.rx)]); return o }, k);
  await run1('pursuit', () => {
    const o = [], fl = at('perk'); if (SGI === 2) return [['no clock where the gas hunts you', !fl.pu]];
    gone(); fl.rs.st = 3; P.x = MID; S1(.3, safe); o.push(['the clock runs after the wave', fl.pu.on === 1 && fl.pu.t < fl.pu.t0, fl.pu.t.toFixed(1)]);
    fl.pu.t = 1; till(() => fl.pu.st === 1, 3, safe); const n = fl.pu.n; S1(2, safe); const z = Z.filter(z => !z.dead); o.push(['they break in behind you and the stairs stay open', fl.pu.st === 1 && canExit() && n > 7 && z.length > 2 && z.every(z => (z.x - P.x) * dirX() < 0), [n, z.length]]);
    const t = till(() => fl.pu.st === 2, 60, () => { safe(); for (const z of Z) if (!z.dead && Math.random() < .02) z.dead = true }); o.push(['whoever beats them all is paid', fl.pu.st === 2 && PK.length > 0, Math.round(t)]);
    for (let i = 0, d; i < 12; i++) { at('perk'); d = cur.inter.find(i => i.k === 'room'); if (!d) continue; gone(); cur.rs.st = 3; P.x = d.x; run.hbag = ['loot']; d.d.rm.nb = 0; S1(.1, safe); cur.pu.t = 30; near = d; enterRoom(d); till(() => room && !TRN, 3); if (!room) continue; gone(); cur.pu.t = .6; S1(4, safe); const c = Z.filter(z => !z.dead).length; near = room.inter.find(i => i.k === 'exit'); P.x = near.x; S1(.05, safe); press(); till(() => !room && !TRN, 3, safe); o.push(['they find you at home, and you can still get out', c > 0 && !room, c]); break }
    at('perk'); gone(); cur.rs.st = 3; S1(.2, safe); const c1 = run.cash; P.x = cur.er ? CX1 - 8 : CX0 + 8; go(dirX()); till(() => run.f < TOP - 3 && !TRN && state === 'play', 9, safe); free(); o.push(['leaving early pays a little', run.f === TOP - 4 && run.cash > c1, [run.f, run.cash - c1]]); return o });
  await run1('falling floor', () => {
    const o = []; let fl = at('fall'), fell = 0; const f = run.f, d = dirX(); gone();
    const t = till(() => run.f !== f && !TRN && state === 'play', 30, () => { safe(); go(d); if (P.fd) fell = 1; const j = fl.ev.ps.some(p => { const k = d > 0 ? p.x - P.x : P.x - p.x - p.w; return k > 0 && k < 14 }); if (j && P.onG) P.jb = .1; keys.KeyW = false }); free();
    o.push(['a runner who taps jump at the gaps gets across', run.f === f - 1 && !fell, [Math.round(t), run.f, fell]]);
    fl = at('fall'); gone(); S1(2.5, safe); P.x = from(40); const h = P.hp; P.inv = 0; till(() => run.f < f && !TRN && P.onG, 12); o.push(['who stands still falls one storey, hurt but alive', run.f === f - 1 && P.hp > 0 && P.hp < h, [run.f, Math.round(h - P.hp)]]);
    P.x = MID; const v = belowF(f + 1); o.push(['a collapsed storey is skipped from then on', v === f - 1, v]);
    at('fall'); gone(); const p = cur.ev.ps[0]; mkZ('walk', p.x + p.w / 2, true); S1(1.2, safe); o.push(['zombies fall in, too', !Z.some(z => !z.dead), Z.length]); return o });
  await run1('last lift', () => {
    const o = [], fl = at('lift'), f = run.f; gone(); S1(.2, safe); const sw = fl.inter.find(i => i.k === 'sw'); P.x = cur.elx; S1(.05, safe); press(); o.push(['stairs buried, lift dead at first', !canExit() && fl.ev.st === 'wait' && state === 'play']);
    P.x = sw.x; S1(.05, safe); press(); o.push(['the switch calls it', fl.ev.st === 'on' && fl.ev.t > 25, Math.round(fl.ev.t)]); P.x = from(76); let most = 0; const t = till(() => fl.ev.st === 'here', 60, () => { safe(); most = Math.max(most, Z.filter(z => !z.dead).length); for (const z of Z) if (!z.dead && Math.random() < .004) z.dead = true });
    o.push(['they come while you wait', most >= 4 && t > 25 && t < 45, [most, Math.round(t)]]); P.x = cur.elx; gone(); S1(.1, safe); press(); till(() => state === 'play' && !TRN && run.f < f, 8); o.push(['it takes you down', run.f === f - 1 && state === 'play' && Math.abs(P.x - cur.elx) < 30, [run.f, state]]); return o });
  await run1('boiler', () => {
    const o = []; let fl = at('boil'), f = run.f; gone(); P.x = from(100); S1(.2, safe); o.push(['the alarm shuts the exit', fl.ev.st === 'on' && !canExit() && !elevOK()]);
    for (const v of fl.inter.filter(i => i.k === 'bv')) { P.x = v.x; S1(.05, safe); press(); S1(1.5, () => { safe(); gone() }) } o.push(['three valves save it', fl.ev.st === 'ok' && canExit(), [fl.ev.n, fl.ev.st]]);
    fl = at('boil'); gone(); P.x = from(100); S1(.2, safe); fl.ev.t = .3; P.hp = P.mhp; P.inv = 0; S1(.6, gone); o.push(['too late: a blast, but nobody is stuck or dead', fl.ev.st === 'blown' && canExit() && !P.dead && P.hp < P.mhp, Math.round(P.mhp - P.hp)]); return o });
  await run1('stampede', () => {
    const o = [], fl = at('stamp'), e = fl.ev; gone(); P.x = MID; S1(.1, safe); const w = till(() => e.w === 2, 6, safe); o.push(['two seconds to find a doorway', w > 2 && w < 4, w.toFixed(1)]);
    const h0 = P.hp; P.inv = 0; till(() => e.w === 0, 12); const hit = h0 - P.hp; o.push(['standing in the way hurts', hit > 5, Math.round(hit)]); o.push(['one herd alone does not finish you', !P.dead, Math.round(P.hp)]);
    if (P.dead) return o; P.hp = P.mhp; till(() => e.w === 1, 6); const n = fl.inter.filter(i => i.k === 'nook').sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; P.x = n.x; P.kx = P.vx = 0; S1(.05); press(); const hid = P.hid; till(() => e.w === 2, 4); let c = 0; P.inv = 0; P.fv = 0; const h1 = P.hp; till(() => e.w === 0, 12, () => { c = Math.max(c, Z.filter(z => !z.dead && Math.abs(z.x - P.x) < 12).length) }); o.push(['they run past whoever hides', hid && c > 0 && P.hp >= h1 - .01, [c, P.hp, h1]]);
    go(dirX()); S1(.3); free(); o.push(['walking takes you out again', !P.hid]); o.push(['the stairs stay open', canExit()]); return o });
  await run1('grab', () => {
    const o = [], set = () => { for (let i = 0; i < 8; i++) { at('perk'); gone(); cur.rs.st = 3; const q = cur.doors.find(d => !d.bd && !d.rm); if (!q) continue; P.x = q.x + 11; S1(.05, safe); const s = { k: 'armz', x: q.x + 11, d: q, on: 1, t: 0, n: 0 }; surStart(s); P.inv = 0; P.hp = P.mhp; return !!P.gb } return false };
    if (!set()) return [['somebody grabs you', false]]; let k = 0; const t = till(() => !P.gb, 6, t => { go((t / .14 | 0) % 2 ? 1 : -1) }); free(); o.push(['left and right shakes them off', t < 2.2 && P.mhp - P.hp < 12, [t.toFixed(1), Math.round(P.mhp - P.hp)]]);
    set(); const t2 = till(() => !P.gb, 6); o.push(['they let go in the end', t2 > 2.8 && t2 < 3.6 && !P.dead && P.mhp - P.hp > 5, [t2.toFixed(1), Math.round(P.mhp - P.hp)]]); return o });
  await run1('last stand', () => {
    const o = []; at(null, 1); const e = cur.ev, z = e.boss; P.x = MID; S1(.2, safe); wake(z); S1(.2, safe); z.hp = 0; killZ(z, false, 100); S1(.5, safe); o.push(['the gate stays shut after the boss', e.ls > 5 && !e.done && !canExit(), Math.round(e.ls)]);
    let most = 0; const t = till(() => e.done, 30, () => { safe(); most = Math.max(most, Z.filter(z => !z.dead).length); for (const z of Z) if (!z.dead && Math.random() < .004) z.dead = true }); o.push(['you hold out, then it opens', e.done && canExit() && most > 2 && t < 20, [Math.round(t), most]]); return o });
  await run1('adrenaline', () => {
    at('perk'); gone(); cur.rs.st = 3; P.x = MID; const v = () => { P.x = MID; P.vx = 0; go(dirX()); S1(.5, safe); free(); return Math.abs(P.vx) }, a = v(); for (let i = 0; i < 6; i++) killZ(mkZ('walk', P.x + 60, true), false, 100); const b = v(); S1(6, () => { safe(); gone() }); return [['six in a row make you faster for a while', b > a * 1.1 && !(P.ad > 0), [Math.round(a), Math.round(b)]]] });
  console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 5).join('\n') : 'no errors'); await b.close();
})();
