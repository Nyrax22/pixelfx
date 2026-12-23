// locked homes: every door can be broken with the axe, and behind every one of them there is something that bites, pays and makes you smile. node homes.js <building 0-4>
const { open } = require('./lib.js');
(async () => {
  const si = +process.argv[2] || 0, half = process.argv[3], { ev, ok, end } = await open({ w: 640, h: 360, dsf: 1 });
  await ev(si => {
    window.requestAnimationFrame = () => 0;
    window.tSim = (n, f) => { for (let i = 0; i < n * 60; i++) { if (f) f(i); step(1 / 60); shakeA = 0 } };
    window.tFresh = (f, ty) => { ts = 0; slowT = 0; newRun(si); ST = null; TRN = null; run.plan[f] = ty || 'normal'; FLR.delete(f); setState('play'); enterFloor(f); ST = null; TRN = null; P.y = FY; Z.length = 0; cur.res = 0; cur.zk = 0; cur.sur.forEach(s => s.done = 1); cur.rs = null; setState('play') };
    window.tOff = () => { for (const k of ['KeyA', 'KeyD', 'KeyW', 'KeyJ']) keys[k] = false; mouse.down = false };
    window.tDoor = b => { let d = cur.doors.find(d => lockD(d) && !d.brk); if (!d) { d = cur.doors.find(d => !d.nk && !d.brk) || cur.doors[0]; cur.inter = cur.inter.filter(i => i.d !== d); Object.assign(d, { rm: null, nk: 0, brk: 0, axd: 0, sx: 'cat' }) } d.dmg = 0; d.bd = b ? 1 : 0; return d };
    window.tBad = () => { const o = []; for (const [n, l] of [['P', [P]], ['cam', [cam]], ['Z', Z], ['PK', PK], ['PT', PT], ['CP', CP]]) for (const q of l) for (const k in q) if (typeof q[k] === 'number' && !isFinite(q[k]) && !(k === 'gT')) o.push(n + '.' + k); return [...new Set(o)].slice(0, 6) };
    window.tGo = () => { let n = 0; while ((TRN || state !== 'play') && n++ < 600) { if (state === 'perk') choosePerk(uiP[0]); else if (state === 'sup') takeSup(SUPD.L[0]); else if (state === 'shop' || state === 'bag') closeUI(); else if (state === 'rack') takeRack(rackL[0]); step(1 / 60) } }
  }, si);
  // what the generator makes
  const g = await ev(si => {
    const o = { doors: 0, open: 0, nook: 0, dead: 0, axe: [], rep: 0, kinds: new Set(), seen: 0, first: {} };
    for (let k = 0; k < 14; k++) { mkRun(si); let ax = 0; const L = []; for (let f = TOP; f >= 1; f--) { const fl = genFloor(f); ax += fl.inter.filter(i => i.k === 'axec').length; for (const d of fl.doors) { if (d.rm) o.open++; else if (d.nk) o.nook++; else if (fl.type !== 'shop') { o.doors++; if (!lockD(d) || !SEC[d.sx]) o.dead++; else { L.push(d.sx); o.kinds.add(d.sx) } } } } o.axe.push(ax); for (let i = 0; i < Math.min(L.length, SXN.length); i++) if (L.indexOf(L[i]) < i) o.rep++; o.first[L[0]] = 1; o.seen = Math.max(o.seen, L.length) }
    o.kinds = o.kinds.size; o.n = SXN.length; o.first = Object.keys(o.first); o.easy = o.first.every(k => EASYS.includes(k)); return o
  }, si);
  ok('every locked door can be broken', g && g.doors > 100 && !g.dead, g && [g.doors, g.dead]); ok('all homes turn up, none twice before the others', g && g.kinds === g.n && !g.rep, g && [g.kinds, g.n, g.rep, g.seen]);
  ok('fire cases on the way down', g && g.axe.every(n => n >= 1) && g.axe.reduce((a, b) => a + b) / g.axe.length > 2, g && g.axe.join(' ')); ok('the first doors are the friendly ones', g && g.easy, g && g.first);
  // the axe itself
  const a = await ev(() => {
    const o = {}; tFresh(TOP - 2);
    let d = tDoor(0); P.ax = 3; P.x = d.x + 11; findNear(); o.near = near && near.k; doInteract(); let t = 0; o.cp = !!P.cp; while (!d.brk && t < 6) { step(1 / 60); t += 1 / 60 } o.t = +t.toFixed(2); o.ax = P.ax; tSim(.3); findNear(); o.open = near && near.k;
    // a boarded one takes longer; walking off keeps the notches
    d = tDoor(1); Z.length = 0; cur.sur.length = 0; P.x = d.x + 11; P.vx = 0; findNear(); doInteract(); t = 0; while ((d.dmg | 0) < 2 && t < 5) { step(1 / 60); t += 1 / 60 } keys.KeyD = true; tSim(.25); keys.KeyD = false; o.off = !P.cp && (d.dmg | 0) === 2 && !d.brk; P.x = d.x + 11; P.vx = 0; tSim(.2); findNear(); doInteract(); let t2 = 0; while (!d.brk && t2 < 6) { step(1 / 60); t2 += 1 / 60 } o.tb = +(t + t2).toFixed(2); o.ax2 = P.ax;
    // no axe, no way in; no time while a wave is on
    d = tDoor(0); if (d) { Z.length = 0; P.ax = 0; P.x = d.x + 11; P.vx = 0; tSim(.2); findNear(); o.no = near && near.k === 'lock' && lockBad(near); doInteract(); tSim(.5); o.no = o.no && !P.cp && !d.brk; P.ax = 1; cur.hd = { t: 1 }; o.wave = noHome(); cur.hd = null }
    // the case and the trader
    P.ax = 0; const it = { k: 'axec', x: P.x, used: 0 }; takeAxe(it); o.cs = P.ax; P.ax = 0; run.cash = 200; const c0 = P.ax; openShop('shop'); shopTab = 2; const c = shopItems().find(q => /AXE/.test(q.n)); o.sh = c && !c.dis && c.p; if (c) buy(c); o.sh2 = P.ax - c0; closeUI(); return o
  });
  ok('three blows open a door', a && a.near === 'lock' && a.cp && a.t > 1 && a.t < 2.1 && a.ax === 2 && a.open === 'room', a); ok('five for a boarded one, and the notches stay when you walk off', a && a.off && a.tb > 1.9 && a.tb < 3.6 && a.ax2 === 1, a && [a.off, a.tb, a.ax2]);
  ok('nothing without an axe or while a wave is on', a && a.no && a.wave, a && [a.no, a.wave]); ok('new axes from the glass case and the trader', a && a.cs === 2 && a.sh > 0 && a.sh2 === 2, a && [a.cs, a.sh, a.sh2]);
  // every home, early in the building and deep down
  const keys2 = await ev(() => SXN.slice());
  for (const deep of half == null ? [0, 1] : [+half]) for (const k of keys2) {
    const r = await ev(([k, deep]) => {
      const o = { err: null };
      try {
        tFresh(deep ? 3 : TOP - 1); const d = tDoor(0); d.sx = k; P.ax = 3; P.x = d.x + 11; breakIn(d); tSim(.1); findNear(); o.in0 = near && near.k; doInteract(); tGo(); o.room = !!room; if (!room) return o;
        const rm = room, c0 = run.cash; o.w = rm.w; o.name = SEC[k].n; let mx = 0, val = 0, seen = new Set(), cure = 0, perks = 0, t = 0; const cntPK = () => { for (const q of PK) if (!q._c) { q._c = 1; val += q.k === 'cash' ? q.v || 5 : 0; if (q.k === 'perk' || q.k === 'gun' || q.k === 'mod') perks++; if (q.k === 'med' || q.k === 'flare' || q.k === 'ammo' || q.k === 'vest' || q.k === 'axe') cure++ } for (const z of Z) if (!seen.has(z)) seen.add(z) };
        cntPK(); o.z0 = Z.length; o.out = [...rm.inter, ...rm.props, ...PK].filter(q => q.x < rm.x0 + 8 || q.x > rm.x1 - 8).map(q => q.k + ':' + Math.round(q.x - rm.x0) + '/' + rm.w); o.nr = rm.inter.filter(q => q.k !== 'exit' && Math.abs(clamp(q.x, W0 + 7, W1 - 7) - q.x) > (q.nr || 9)).map(q => q.k);
        // walks to one thing after the other, uses it, and shoots whatever comes
        const use = []; let tm = 0, idle = 0, last = '', hit = 0; const lim = (k === 'arcade' ? 100 : 70) * 60; let i = 0, bl = 0;
        for (; i < lim; i++) {
          P.hp = P.mhp; P.fv = 0; P.inv = 0; if (P.gb) P.gb = null; if (state !== 'play' || TRN) { tGo(); if (!room) break } cntPK(); mx = Math.max(mx, Z.filter(z => !z.dead).length);
          if (i % 9 === 0) { const z = Z.filter(z => !z.dead && z.st !== 'down' && (z.st !== 'idle' || !CALM[z.br] && Math.abs(z.x - P.x) < 28)).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; if (z && Math.abs(z.x - P.x) < 130) { P.face = sgn(z.x - P.x) || 1; hitZ(z, 6 + depth(cur.f) * .6, false, P.face * 10, z.x, z.y - 10); hit++ } }
          if (rm.tg && i % 14 === 0) { const q = rm.tg.find(q => !q.off); if (q) { const f = q.x > P.x ? 1 : -1; if (Math.abs(q.x - P.x) > 20) { P.face = f; P.own[P.g].m = 9; P.rl = 0; P.cd = 0; mouse.in = true; useMouse = true; for (let j = 0; j < 2; j++) { mouse.x = uX(q.x); mouse.y = uY(q.y - q.h / 2) } mouse.down = true; step(1 / 120); step(1 / 120); mouse.down = false } } }
          const its = rm.inter.filter(q => q.k !== 'exit' && !q.used && !q.gone && !q.lk && !(q.bad && q.bad(q)) && ((q._n | 0) < 5 || q.k === 'safe')).sort((a, b) => (b.k === 'safe' && b.on ? 1 : 0) - (a.k === 'safe' && a.on ? 1 : 0)), aw = Z.some(z => !z.dead && z.st !== 'idle' && z.st !== 'down'), pk = PK.find(q => q.t > .3), busy = rm.shut || (rm.ev && rm.ev.on) || aw; tOff();
          const gl = P.ar ? null : k === 'mirror' && (rm.ev.s | 0) < 3 && !(rm.ev.s > 0) ? rm.mx :  its.length ? its[0].x : pk && !aw ? pk.x : !busy && idle > 2 ? rm.dc : aw ? null : doorX(rm, ((i / 60 * 60) % (rm.w - 60)));
          if (P.ar && (P.ar.won = rm.ev.won, P.ar.t > 26 || rm.ev.won)) { keys.KeyA = true; near && (near._n = 9); for (const q of rm.inter) if (q.k === 'cab') q._n = 9 }
          if (gl != null && Math.abs(gl - P.x) > 3) { keys[gl > P.x ? 'KeyD' : 'KeyA'] = true; bl = Math.abs(P.vx) < 9 || Math.abs(P.x - (P._lx || 0)) < .1 ? bl + 1 / 60 : 0; P._lx = P.x; if (bl > .5 && P.onG) { P.jb = .13; bl = .2 } keys.KeyW = !P.onG }
          if (P.ar && P.ar.ob.some(q => q.x > 20 && q.x < 27)) P.jb = .13;
          if (near && near.k !== 'exit' && its.includes(near) && !(near.k === 'safe' && near.on) && Math.abs(near.x - P.x) < (near.nr || 10) && !P.ar) { near._n = (near._n | 0) + 1; use.push(near.k); doInteract() }
          idle = its.length || busy || pk ? 0 : idle + 1 / 60; if (idle > 6) break; step(1 / 60); shakeA = 0; if (i % 60 === 0) { const b = tBad(); if (b.length) { o.nan = b; break } render() }
        }
        tOff(); tGo(); cntPK(); o.t = Math.round(i / 60); o.use = [...new Set(use)].join(','); o.left = rm.inter.filter(q => q.k !== 'exit' && !q.used && !q.gone && !(q._n > 0)).map(q => q.k + (q.lk ? '(locked)' : '')); o.z = seen.size; o.mx = mx; o.val = Math.round(val); o.perks = perks; o.cure = cure; o.cash = run.cash - c0; o.shut = rm.shut;
        // and out again, and in once more with the picture thrown away
        P.ar = null; Z.length = 0; tGo(); P.x = rm.dc; P.vx = 0; P.y = FY; P.vy = 0; P.onG = true; tSim(.2); findNear(); o.ex = near && near.k; exitRoom(); tGo(); o.back = !room; tSim(.2); rm.cv = rm.nv = rm.g = rm.g2 = null; P.x = d.x + 11; P.vx = 0; Z.length = 0; findNear(); o.again = near && near.k; if (near && near.k === 'room') { enterRoom(near); tGo(); tSim(1); render(); o.re = !!room; Z.length = 0; exitRoom(); tGo(); o.re = o.re && !room } o.nan2 = tBad()
      } catch (e) { o.err = String(e.stack || e).slice(0, 500) } return o
    }, [k, deep]);
    const good = r && !r.err && r.room && !r.nan && !(r.nan2 || []).length && !r.out.length && !r.nr.length && !r.left.length && r.z >= 2 && (r.val > 20 || r.perks) && !r.shut && r.ex === 'exit' && r.back && r.again === 'room' && r.re;
    ok((deep ? 'deep ' : 'early ') + k, good, r && (good ? { t: r.t, z: r.z, mx: r.mx, val: r.val, big: r.perks, small: r.cure } : r));
  }
  // the homes that were open all along: never empty
  const h = await ev(si => {
    const o = { n: 0, noz: {}, noe: 0, nor: {}, eg: {}, far: [], steve: 0 };
    for (let r = 0; r < 9; r++) { tFresh(TOP - 1 - r % 6); const L = cur.doors.filter(d => d.rm && !d.brk); for (const k of HEV[SGI]) { const d = L[o.n % (L.length || 1)] || (() => { const d = cur.doors.find(d => lockD(d)); d.rm = mkRoom(cur, d, Math.random); return d })(), rm = d.rm, keep = { ...rm }; rm.gen = 0; run.hbag = [k]; rm.nb = 0; run.r1 = run.r2 = run.r3 = 1; genRoom(rm); o.n++;
      const own = { trap: 1, lurk: 1, shades: 1, down: 1, mimic: 1, rw: 1, bear: 1, tvg: 1, crib: 1, jackr: 1, eggs: 1, rats: 1, ceil: 1, bloat: 1 }; if (!rm.mk.length && !rm.lurk.length && !own[rm.k]) o.noz[rm.k] = 1; const e = rm.inter.find(i => i.k === 'egg'); if (!e) o.noe++; else { o.eg[e.eg] = (o.eg[e.eg] | 0) + 1; if (Math.abs(e.x - rm.dc) < 14 || rm.inter.some(i => i !== e && Math.abs(i.x - e.x) < 9)) o.far.push(rm.k + ' ' + e.eg) }
      if (!rm.inter.some(i => ['search', 'chest', 'safe', 'altar', 'dealer', 'nb'].includes(i.k))) o.nor[rm.k] = 1; if (rm.k === 'dealer') o.steve += rm.mk.some(m => m[2] === 3) ? 1 : 0; for (const m of rm.mk) if (m[1] < rm.x0 + 8 || m[1] > rm.x1 - 8) o.far.push('zombie ' + rm.k); Object.assign(rm, keep) } } o.far = [...new Set(o.far)].slice(0, 8); return o
  }, si);
  ok('open homes always have somebody in them', h && !Object.keys(h.noz).length, h && [h.n, h.noz]); ok('something to find in each', h && !Object.keys(h.nor).length, h && h.nor); ok('and a small joke in each', h && !h.noe && Object.keys(h.eg).length === 6 && !h.far.length, h && [h.eg, h.far]);
  // the jokes work
  const j = await ev(() => { const o = {}; tFresh(TOP - 2); const d = cur.doors.find(d => d.rm) || cur.doors.find(d => lockD(d)); if (!d.rm) d.rm = mkRoom(cur, d, Math.random); run.hbag = ['loot']; run.r1 = run.r2 = run.r3 = 1; enterRoom({ k: 'room', d }); tGo(); for (const k in EGGS) { const [pr, ht, lb, fn] = EGGS[k]; for (let n = 0; n < 3; n++) { const it = { k: 'egg', x: P.x + 20, pr, used: 0 }; const c = PK.length; lb(it); for (let i = 0; i < 4 && !it.used; i++) fn(it); o[k] = (o[k] | 0) + (it.used && PK.length > c ? 1 : 0) } } tSim(1); tGo(); return { o, nan: tBad() } });
  ok('every joke pays a little', j && Object.values(j.o).every(n => n === 3) && !j.nan.length, j);
  await end();
})();
