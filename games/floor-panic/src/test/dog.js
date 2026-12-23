// the dog: where he waits, how he comes along, and everything he can do.  node dog.js <building 0-4> [a|b|c]   a: where he waits, b: what he does, c: untying and following
const { open } = require('./lib.js');
(async () => {
  const si = +process.argv[2] || 0, half = process.argv[3] || '', { ev, ok, end } = await open({ w: 640, h: 360, dsf: 1 });
  await ev(si => {
    window.requestAnimationFrame = () => 0;
    window.S1 = (n, f) => { for (let i = 0; i < n * 120; i++) { if (f && f(i / 120)) return i / 120; step(1 / 120); shakeA = 0 } return -1 };
    window.tOff = () => { for (const k of ['KeyA', 'KeyD', 'KeyW', 'KeyJ']) keys[k] = false; mouse.down = false };
    window.tQuiet = () => { Z.length = PK.length = 0; cur.res = 0; cur.zk = 0; cur.sur.length = 0; cur.rs = null; cur.lul = 0; cur.hd = 0; cur.pu = null; cur.htD = 1; run.hq.length = 0; run.nz = 0; cur.gas = null; cur.dz = null; for (const l of cur.lamps) l.dz = 0 };
    window.tFresh = (f = 5, ty = 'normal') => { ts = 0; slowT = 0; newRun(si); ST = null; TRN = null; for (let i = 0; i <= TOP; i++) if (i !== f && i > 1) run.plan[i] = 'normal'; run.plan[f] = ty; run.dgF = 0; FLR.clear(); enterFloor(f); ST = null; TRN = null; setState('play'); TUT.s = 9; ts = 0; tQuiet(); P.y = FY; P.vy = 0; P.onG = true; P.x = MID; P.face = cur.er ? 1 : -1; P.hp = P.mhp; P.inv = 0; P.med = 0; P.g = 'pistol'; tOff(); for (const s of [...cur.inter]) if (Math.abs(s.x - MID) < 200) cur.inter.splice(cur.inter.indexOf(s), 1); cur.doors = cur.doors.filter(d => Math.abs(d.x + 11 - MID) > 120) };
    window.tDog = (pk, f, ty) => { tFresh(f, ty); getDog(P.x - P.face * 20, 'SCOUT', 0); run.dog.gf = 99; Object.assign(P.pk, pk || {}); return run.dog };
    window.tPut = (t, d, hp = 200) => { const z = mkZ(t, P.x + d, true, { fi: 0 }); z.st = 'chase'; z.face = -sgn(d); z.al = 1; z.cool = 99; z.hp = z.mhp = hp; return z };
    window.tBad = () => { const o = []; for (const [n, l] of [['P', [P]], ['dog', [run.dog || {}]], ['Z', Z], ['PK', PK], ['PT', PT], ['HRT', HRT]]) for (const q of l) for (const k in q) if (typeof q[k] === 'number' && !isFinite(q[k]) && k !== 'gT') o.push(n + '.' + k); return [...new Set(o)].slice(0, 6) };
    window.tGo = () => { let n = 0; while ((TRN || ST || state !== 'play') && n++ < 1200) { if (state === 'perk') choosePerk(uiP[0]); else if (state === 'sup') takeSup(SUPD.L[0]); else if (state === 'shop' || state === 'bag') closeUI(); else if (state === 'rack') takeRack(rackL[0]); step(1 / 60) } };
  }, si);
  const PT0 = { 'where he waits': 'a', untying: 'c', following: 'c' }, run1 = async (name, f, a) => { if (half && half !== (PT0[name] || 'b')) return; const r = await ev(f, a) || [['FAILED TO RUN ' + name, false]]; for (const [n, v, x] of r) ok(n, v, x === undefined ? '' : x) };

  await run1('where he waits', si => {
    const o = []; for (const old of [0, 1]) {
      SV.dg = old; const at = {}, bad = []; let none = 0, two = 0, first = 0, N = 40;
      for (let i = 0; i < N; i++) {
        mkRun(si); P = mkP(); let n = 0; const suit = []; for (let f = TOP - 1; f > 1; f--) if (DGT.has(run.plan[f])) suit.push(f);
        for (let f = TOP; f >= 1; f--) {
          const fl = genFloor(f), L = fl.inter.filter(q => q.k === 'dog'); n += L.length; // only planned, not painted: painting is what takes the time
          if (!L.length) continue; const d = L[0], sh = suit.find(q => run.plan[q] === 'shop'); at[TOP - f] = (at[TOP - f] | 0) + 1; if (f === (sh >= TOP - 3 ? sh : suit[0])) first++;
          if (d.x < CX0 + 30 || d.x > CX1 - 30) bad.push('edge'); for (const q of fl.inter) if (q !== d && Math.abs(q.x - d.x) < 20) bad.push('on ' + q.k); for (const q of fl.doors) if (Math.abs(q.x + 11 - d.x) < 14) bad.push('door'); if (fl.dz && d.x > fl.dz.x0 && d.x < fl.dz.x1) bad.push('dark'); if (fl.holes && fl.holes.some(h => Math.abs(h.x - d.x) < 20)) bad.push('hole');
          const w = fl.scr.filter(q => /HIM|TAKE|GOOD BOY|WAITS/.test(q.s)); if (!w.length) bad.push('no writing'); for (const q of w) if (q.x < CX0 || q.x + tw(q.s, q.k) / RS > CX1) bad.push('writing outside')
        }
        if (!n) none++; if (n > 1) two++
      }
      o.push([old ? 'later: one of the first storeys' : 'the first time: with the first trader or right under the roof', !two && none <= 1 && (old || first >= N - 3), { below: at, none, two }]); o.push(['in a good spot, with his writing on the wall', !bad.length, [...new Set(bad)]])
    } return o
  }, si);

  await run1('untying', si => {
    const o = []; SV.dg = 0; SV.mt = {}; SV.ms = [{ k: 'dog', n: 1, r: 8, p: 0 }]; tFresh(5); const it = { x: P.x + P.face * 30, k: 'dog', lb: () => touchUI ? 'UNTIE' : 'UNTIE HIM', nm: 'SCOUT', co: 0, nr: 20, ht: 34, bt: 1, ph: 0, fn: untie, dr: drawTied }; cur.inter.push(it); let barks = 0; const b0 = S.bark; S.bark = (...a) => { barks++; return b0(...a) }; S1(4); o.push(['he barks or whines until you come', barks > 0 || it.bt < 4, barks]); render();
    P.x = it.x - 3; P.vx = 0; S1(.1); o.push(['USE says what to do', near === it && lbOf(near) === 'UNTIE HIM', near && lbOf(near)]); BN = null; doInteract(); o.push(['he comes along, with his name', run.dog && run.dog.nm === 'SCOUT' && SV.dg === 1 && BN && BN.big === 'SCOUT', BN && BN.big]);
    S1(.35); o.push(['you kneel down', petting()]); render(); S1(1.4); o.push(['and get up again', !petting() && run.dog.m !== 'pet', run.dog.m]); findNear(); o.push(['the rope is gone', !near || near.k !== 'dog']); S.bark = b0;
    // petting
    P.hp = P.mhp * .5; const h = P.hp; S1(4, () => { tQuiet() }); o.push(['a quiet moment: he lets you pet him', near && near.k === 'pet' && /PET SCOUT/.test(lbOf(near)), near && lbOf(near)]); const p0 = SV.ms.find(m => m.k === 'dog'); doInteract(); o.push(['that helps a little', P.hp > h && P.hp < h + P.mhp * .05, +(P.hp - h).toFixed(1)]); o.push(['and counts for the mission', !p0 || p0.done, p0 && p0.p]); const h2 = P.hp; S1(4.5, () => { tQuiet() }); if (near && near.k === 'pet') doInteract(); o.push(['but heals only once on every storey', Math.abs(P.hp - h2) < .5]);
    S1(4); keys[P.face > 0 ? 'KeyD' : 'KeyA'] = true; S1(.2); o.push(['walking on ends it', !petting()]); tOff(); return o
  }, si);

  await run1('following', async si => {
    const o = []; let c = tDog(null, 5), far = 0, nan = []; for (const k of ['KeyD', 'KeyA', 'KeyD']) { tOff(); keys[k] = true; S1(1.6, t => { tQuiet(); P.hp = P.mhp; far = Math.max(far, Math.abs(c.x - P.x)); if (c.x < CX0 || c.x > CX1) nan.push('out') }) } tOff(); o.push(['stays close while you run to and fro', far < 95 && !nan.length, Math.round(far)]); S1(1.5, () => tQuiet()); o.push(['stands behind you when you stop', Math.abs(c.x - P.x) < 32 && !c.m, Math.round(c.x - P.x)]);
    // rooms
    const d = cur.doors.find(d => d.rm); if (d) { const i = cur.inter.find(q => q.k === 'room' && q.d === d) || { k: 'room', d, x: d.x + 11 }; P.x = d.x + 11; enterRoom(i); tGo(); S1(.2); o.push(['comes into the rooms', dogHere() === c && c.x > W0 && c.x < W1, [room && room.k, Math.round(c.x - P.x)]]); render(); Z.length = 0; if (room) { room.shut = 0; exitRoom(); tGo(); S1(.2); o.push(['and out again', !room && dogHere() === c && Math.abs(c.x - P.x) < 40]) } }
    // stairs, down to the next storeys
    c = tDog(null, 5); let ok1 = 0, off = 0; for (let k = 0; k < 3; k++) { tQuiet(); if (cur.ls || cur.ev) { cur.ev = { ...cur.ev, st: 'done', done: 1, dn: 1, out: 1 } } const f = cur.f; P.x = cur.er ? CX1 - 30 : CX0 + 30; c.x = P.x - (cur.er ? 1 : -1) * 20; keys[cur.er ? 'KeyD' : 'KeyA'] = true; for (let i = 0; i < 900 && (cur.f === f || ST || TRN || state !== 'play'); i++) { if (cur.f === f && !ST) { tQuiet(); P.hp = P.mhp; cur.sh = 0; if (cur.ev) cur.ev.on = false } else tOff(); if (state === 'perk') choosePerk(uiP[0]); else if (state === 'sup') takeSup(SUPD.L[0]); else if (state === 'shop') closeUI(); step(1 / 60); if (ST && dogHere()) off = Math.max(off, Math.abs(c.x - P.x)); if (i % 40 === 0) render() } S1(.1); if (cur.f < f && dogHere() === c && Math.abs(c.x - P.x) < 60) ok1++ } o.push(['walks down the stairs with you', ok1 === 3 && off < 75, [ok1, Math.round(off)]]);
    // the lift
    tQuiet(); const f0 = cur.f; rideTo(Math.min(TOP, f0 + 1)); let sat = 0; for (let i = 0; i < 900 && (TRN || state !== 'play'); i++) { step(1 / 60); await 0; if (i % 30 === 0) { render(); sat++ } } S1(.2); o.push(['rides the lift', cur.f !== f0 && dogHere() === c, cur.f - f0]);
    // the next building
    if (si < 4) { newRun(si + 1, 1); o.push(['comes along to the next building', run.dog === c]); updDog(1 / 60); let n = 0; for (let f = TOP; f > 0; f--) n += getFloor(f).inter.filter(q => q.k === 'dog').length; o.push(['where no second dog waits', !n]) } newRun(si); o.push(['a new run starts alone', !run.dog]); return o
  }, si);

  await run1('biting', si => {
    const o = []; let c = tDog(), z = tPut('walk', 60 * P.face), x0; c.cd = 0; c.ck = 0; const t = S1(2, () => { P.inv = 1; return c.m === 'bite' }); o.push(['jumps at one that comes close', t >= 0 && t < 1.2, +t.toFixed(2)]); const hp = z.hp; x0 = z.x; S1(1.2, () => { P.inv = 1 }); o.push(['holds it', c.m === 'bite' && z.stun > 0 && Math.abs(z.x - x0) < 12 && z.hp < hp, [+(hp - z.hp).toFixed(1), Math.round(z.x - x0)]]); render(); S1(1.5, () => { P.inv = 1 }); o.push(['lets go after two seconds and waits', c.m !== 'bite' && c.cd > 3, +c.cd.toFixed(1)]); S1(1.5, () => { P.inv = 1 }); o.push(['comes back to you', Math.abs(c.x - P.x) < 60]);
    const wait = lv => { c = tDog({ dog: lv }); const L = []; tPut('walk', 40 * P.face, 9999); c.cd = 0; let was = 0, last = 0; S1(30, t => { P.inv = 1; P.hp = P.mhp; const z = Z[0]; if (z) { z.cool = 99; if (Math.abs(z.x - P.x) < 24) z.x = P.x + sgn(z.x - P.x) * 40 } if (c.m === 'bite' && !was) { if (last) L.push(t - last); last = t } was = c.m === 'bite' }); return L.reduce((a, b) => a + b, 0) / Math.max(1, L.length) }; const a = wait(0), b = wait(1); o.push(['the bone card: twice as often', a > 6 && b < a * .72, [+a.toFixed(1), +b.toFixed(1)]]);
    c = tDog(); z = tPut('rat', 50 * P.face, 1); c.cd = 0; c.ck = 0; S1(1.5, () => { P.inv = 1; return z.dead }); o.push(['snaps up a rat', z.dead]);
    c = tDog(); z = tPut('brute', 60 * P.face, 300); c.cd = 0; c.ck = 0; let ow = 0; S1(4, () => { P.inv = 1; if (c.m === 'ow') ow = 1 }); o.push(['a brute shakes him off, unhurt', ow && run.dog === c && isFinite(c.x)]);
    c = tDog(); z = tPut('boss', 60 * P.face, 300); c.cd = 0; S1(2, () => { P.inv = 1 }); o.push(['keeps away from the boss', c.m !== 'bite' && c.m !== 'go']);
    // the three combos
    c = tDog({ dog: 1, fire: 1 }); z = tPut('walk', 40 * P.face); c.cd = 0; S1(1.6, () => { P.inv = 1; return z.burn > 0 }); o.push(['HOT DOG: burns', z.burn > 0]); c = tDog({ dog: 1, ice: 1 }); z = tPut('walk', 40 * P.face); c.cd = 0; S1(2.2, () => { P.inv = 1; return z.frz > 0 }); o.push(['COLD NOSE: freezes', z.frz > 0]); c = tDog({ dog: 1, bolt: 1 }); z = tPut('walk', 40 * P.face); const y = tPut('walk', 80 * P.face); c.cd = 0; let arc = 0; S1(4, () => { P.inv = 1; if (ARCS.length) arc = 1 }); o.push(['STATIC FUR: lightning when he lets go', arc && y.hp < 200, +(200 - y.hp).toFixed(1)]); return o
  }, si);

  await run1('his nose', si => {
    const o = []; let c = tDog(), z = lurker(P.x + 100 * P.face, Math.random, 2); z.bk = 99; z.gT = 0; cur.dz = null; c.bk = 0; c.ck = 0; S1(.4); o.push(['barks at what hides and marks it', DGM.some(m => m.z === z) && c.m === 'bark', c.m]); render(); S1(1.2); z.st = 'chase'; S1(.1); o.push(['the mark goes when it comes out', !DGM.some(m => m.z === z)]);
    c = tDog(); let n = 0, N = 40; for (let i = 0; i < N; i++) { cur.sur.length = 0; dgOff(c, 0); c.m = ''; c.bk = 0; c.ck = 0; cur.sur.push({ k: 'winz', x: P.x + (30 + i % 50) * P.face, done: 0, _t: 1 }); const s = cur.sur[0]; updDog(1 / 120); if (c.m === 'grr') n++; s.done = 1 } o.push(['growls at about half of what waits behind walls and doors', n > N * .25 && n < N * .85, n / N]);
    c = tDog(); P.inv = 9; P.gb = null; const g = tPut('walk', 12 * P.face, 60); g.st = 'grab'; P.gb = { z: g, x: g.x, t: 0, n: 0, m: 0, bt: 9 }; const t = S1(3, () => { P.inv = 1; return !P.gb }); o.push(['pulls you out when something holds you', t > .5 && t < 2.2, +t.toFixed(2)]); return o
  }, si);

  await run1('fetching', si => {
    const o = []; let c = tDog(); P.hp = P.mhp; PK.push({ k: 'med', x: P.x + 90 * P.face, y: FY, vx: 0, vy: 0, t: 2, oy: 0 }); const m0 = P.med; let t = S1(9, () => P.med > m0); o.push(['brings a medkit', t > 0, +t.toFixed(1)]); S1(1); PK.push({ k: 'cash', v: 20, x: P.x - 100 * P.face, y: FY, vx: 0, vy: 0, t: 2, oy: 0 }); const c0 = run.cash; t = S1(6, () => run.cash > c0); o.push(['picks up the money you left', t > 0, +t.toFixed(1)]);
    let dug = 0, N = 24; for (let i = 0; i < N; i++) { c = tDog(null, 5); c.gf = .1; c.calm = 2; const got = S1(5, () => c.m === 'dig'); if (got > 0) dug++ } o.push(['digs something up on two storeys of three', dug > N * .4 && dug < N * .9, dug / N]); c.gf = .1; const n0 = run.cash; PK.length = 0; S1(4); o.push(['only once on every storey', !PK.length && run.cash === n0 || c.dg, PK.length]); return o
  }, si);

  await run1('odds and ends', si => {
    const o = []; tFresh(); let off = 0; for (let i = 0; i < 300; i++) if (perkOffer().some(p => p.id === 'dog')) off++; o.push(['no bone card without a dog', !off, off]); tDog(); for (let i = 0; i < 300; i++) if (perkOffer().some(p => p.id === 'dog')) off++; o.push(['with a dog it turns up', off > 20, off]);
    let c = tDog(); P.hp = 1; P.inv = 0; run.lifeU = 1; die(); S1(2.5, () => { if (state !== 'play') setState('play'); return false }); o.push(['he stays with you to the end', c.m === 'sad' && Math.abs(c.x - P.x) < 60, [c.m, Math.round(c.x - P.x)]]); render(); P.dead = false; P.hp = P.mhp; setState('play'); S1(.5); o.push(['and comes along if you get up again', c.m !== 'sad', c.m]);
    c = tDog(); P.hid = 1; S1(1); o.push(['hides with you', c.m === 'hide' || Math.abs(c.x - P.x) < 12, c.m]); P.hid = 0; S1(.4); o.push(['and comes out', c.m !== 'hide']);
    for (const ty of ['fall', 'fire', 'chase']) { try { c = tDog(null, 5, ty); cur.ev = cur.ev || {}; if (ty === 'chase') cur.ev.st = 'on'; keys[cur.er ? 'KeyD' : 'KeyA'] = true; P.x = cur.er ? CX0 + 160 : CX1 - 160; c.x = P.x; const f1 = cur.f; let ld = 0; S1(1.2, () => { P.inv = 1; P.hp = P.mhp; Z.length = 0; if (ty === 'chase') cur.ev.st = 'on'; if (cur.f === f1 && !TRN && P.y <= FY) ld = (c.x - P.x) * (cur.er ? 1 : -1); return cur.f !== f1 }); tOff(); o.push(['runs ahead when it gets hot: ' + ty, ld > 5, Math.round(ld)]) } catch (e) { o.push([ty, false, String(e).slice(0, 200)]) } }
    P.hp = P.mhp; SV.dg = 0; run.dog = null; showTitle(si); o.push(['no dog on the title before you found one', !run.dog]); SV.dg = 1; showTitle(si); o.push(['afterwards he walks there with you', !!run.dog]); const h = HRT.length, m = JSON.stringify(SV.ms); S1(6); render(); o.push(['without bothering the missions', JSON.stringify(SV.ms) === m && isFinite(run.dog.x)]);
    SV.dg = 0; let q = 0; for (let i = 0; i < 60; i++) { SV.ms = []; SV.lk = ''; SV.runs = 3; newMis(); if (SV.ms.some(m => m.k === 'dog')) q++ } o.push(['no dog mission before you have met him', !q]); SV.dg = 1; for (let i = 0; i < 60; i++) { SV.ms = []; SV.lk = ''; newMis(); if (SV.ms.some(m => m.k === 'dog')) q++ } o.push(['later there is one', q > 3, q]); return o
  }, si);

  // a wild minute with everything going on: nothing may break and he must stay cheap
  await run1('afraid of noise', si => {
    const o = []; const c = tDog(); tQuiet(); S1(.5); const z = tPut('walk', 60); run.nz = .9; let bit = 0, fear = 0; S1(2.5, () => { run.nz = .9; P.inv = 1; if (c.m === 'bite' || c.m === 'go') bit++; if (c.m === 'fear') fear++ });
    o.push(['the red noise bar frightens him: he hides behind you and bites nobody', fear > 200 && c.m === 'fear' && !bit && (P.x - c.x) * P.face > 0 && Math.abs(P.x - c.x) < 40, [fear, c.m, bit, Math.round(P.x - c.x)]]);
    let back = -1; for (let i = 0; i < 720 && back < 0; i++) { run.nz = .2; P.inv = 1; step(1 / 120); if (c.m === 'go' || c.m === 'bite') back = i / 120 } o.push(['when it is quiet again he goes for them again', back >= 0 && back < 5, back]);
    run.nz = .9; S1(.5, () => { run.nz = .9; P.inv = 1 }); P.gb = null; z.x = P.x + 6; const h = P.hp; S1(1, () => { run.nz = .9 }); o.push(['no nonsense numbers', !tBad().length, tBad()]); return o });
  await run1('a wild minute', si => {
    const o = [], all = { dog: 2, fire: 2, ice: 2, bolt: 2, boom: 2 }; let bad = [], tD = 0, n = 0, far = 0, bites = 0; const u = updDog; for (const f of [TOP - 2, 6, 4, 2]) { const c = tDog(all, f); c.gf = 1; P.x = CX0 + 200; let was = ''; const L = Object.keys(ZT).filter(k => k !== 'king' && k !== 'boss' && !ZT[k].boss); for (let i = 0; i < 1500; i++) { if (i % 30 === 0) { const t = L[(i / 30 + f) % L.length | 0]; if (!DGNO.has(t)) tPut(t, (i % 60 ? 1 : -1) * (40 + Math.random() * 100), 9) } if (i % 200 === 0) { tOff(); keys[i % 400 ? 'KeyA' : 'KeyD'] = true } P.inv = 1; P.hp = P.mhp; if (state !== 'play') tGo(); step(1 / 60); if (c.m === 'bite' && was !== 'bite') bites++; was = c.m; far = Math.max(far, Math.abs(c.x - P.x)); if (i % 50 === 0) { const b = tBad(); if (b.length) bad.push(...b); render() } const t0 = performance.now(); updDog(0); tD += performance.now() - t0; n++ } } tOff(); o.push(['nothing breaks', !bad.length, [...new Set(bad)]]); o.push(['he bites a lot and never gets lost', bites > 6 && far < 420, [bites, Math.round(far)]]); o.push(['and costs next to nothing', tD / n < .3, +(tD / n).toFixed(3) + ' ms a step']); return o
  }, si);
  await end();
})();
