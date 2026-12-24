// the end of the world outside: holes in the walls, the far explosions, the helicopter. node ruins.js <building 0-4>
const { open } = require('./lib.js');
(async () => {
  const si = +process.argv[2] || 0, { b, ev, ok, end } = await open({ w: 640, h: 360, dsf: 1 });
  const g = await ev(si => {
    window.requestAnimationFrame = () => 0;// from here on only the checks move the game
    const o = { n: 0, dark: 0, hit: [], none: 0, start: 0, runs: 1500, lm: 0, holes: 0 }, say = s => { if (o.hit.length < 6 && !o.hit.includes(s)) o.hit.push(s) };
    for (let k = 0; k < o.runs; k++) {
      mkRun(si);
      for (let f = TOP; f >= 1; f--) {
        const fl = genFloor(f), H = fl.wins.filter(w => w.hole), nm = fl.type + ' ' + f + 'F '; if (f === 1 || fl.type === 'shop') { if (H.length) say(nm + 'hole in a safe place'); continue }
        o.n++; o.holes += H.length; if (!fl.wins.some(w => !w.bd)) o.none++; if (f === TOP && H.length) o.start++; if (fl.props.some(q => ['drumf', 'camp', 'gen', 'candle', 'post'].includes(q.k))) o.lm++;
        for (const w of H) {
          const a = w.x, z = w.x + w.w, m = (a + z) / 2, cut = (x0, x1) => x1 > a && x0 < z;
          if (fl.doors.some(d => cut(d.x, d.x + 22))) say(nm + 'hole over a door'); if (fl.inter.some(i => cut(i.x - 5, i.x + 5))) say(nm + 'hole behind ' + fl.inter.find(i => cut(i.x - 5, i.x + 5)).k);
          if (fl.wins.some(v => v !== w && cut(v.x, v.x + v.w))) say(nm + 'hole over a window'); if (fl.art.some(q => Math.abs(q.x - m) < 40)) say(nm + 'hole over a picture'); if (Math.abs(fl.elx - m) < 44) say(nm + 'hole over the lift');
          if (a < CX0 || z > CX1) say(nm + 'hole in the stairs'); if (BUSY.has(fl.type) && Math.abs(m - MID) < 70) say(nm + 'hole over the main thing')
        }
      }
    }
    newRun(si); ST = null; setState('play'); return o
  }, si);
  ok('holes keep clear of doors, lifts, windows and pictures', g && !g.hit.length, g && (g.hit.length ? g.hit : g.holes)); ok('nearly every storey looks out at the city', g && g.none < g.n * .04, g && [g.none, g.n]);
  ok('the first storey has a hole' + (si ? ' most of the time' : ', always'), g && g.start >= g.runs * (si ? .7 : 1), g && g.start); ok('something burns or glows on nearly every storey', g && g.lm > g.n * .9, g && [g.lm, g.n]);
  // painted: the opening is really open, in corridors and in homes
  const p = await ev(si => {
    const share = m => { const d = m.c.getContext('2d').getImageData(0, 0, m.c.width, m.c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (!d[i]) n++; return n / (d.length / 4) }, a = [], r = [];
    SV.un = NBLD; newRun(si); ST = null; setState('play');
    // one run in fifty shows a single hole on its way down: then a second one is walked through
    for (let k = 0; k < 6 && a.length < 3; k++) { if (k) { newRun(si); ST = null; setState('play') } for (let f = TOP; f > 1 && a.length < 5; f--) { enterFloor(f); render(); for (const w of cur.wins) if (w.hole) a.push(w.mk ? +share(w.mk).toFixed(2) : 0) } }
    for (let i = 0; i < 900 && r.length < 3; i++) { mkRun(si); const fl = genFloor(3 + i % 4), d = fl.doors.find(d => d.rm); if (!d) continue; const rm = d.rm; genRoom(rm); ruinRoom(rm); if (!rm.wins.some(w => w.hole)) continue; bakeRoom(rm); for (const w of rm.wins) if (w.hole) r.push(w.mk ? +share(w.mk).toFixed(2) : 0) }
    return { a, r }
  }, si);
  ok('corridor holes are open', p && p.a.length > 2 && p.a.every(v => v > .16 && v < .8), p && p.a); ok('holes in homes are open', p && p.r.length > 0 && p.r.every(v => v > .16 && v < .8), p && p.r);
  // a minute on the title and a minute inside, with the sound on
  const q = await ev(async si => {
    initAudio(); const s = []; const _s = snd; showTitle(si); let ev0 = 0, he = 0; const run1 = (n, f) => { for (let i = 0; i < n * 60; i++) { step(1 / 60); if (f) f(); if (FE.ev.length) ev0++; if (FE.he) he++; if (i % 6 === 0) { sndTick(.1); render() } } };
    run1(40); const t = [ev0, he]; ev0 = he = 0; newRun(si); ST = null; setState('play'); const h = cur.wins.find(w => w.hole); let cr = 0, big = 0, line = 0;
    run1(44, () => { P.hp = P.mhp; if (si === 1 && FE.t > 4) FE.t = 4;/* the hotel stands in a quieter street: more chances in the same time */ if (cur.f === TOP) { Z.length = 0; P.x = h ? h.x - 30 : P.x } if (FE.he && FE.he.cr) cr++; if (FE.ev.some(e => e.big)) big++; if (subCur && /HELICOPTER/.test(subCur.s) || SUBS.some(q => /HELICOPTER/.test(q.s || q))) line++; });
    return { t, p: [ev0, he], cr, big, line, st: state, ac: AC && AC.state }
  }, si);
  ok('the title has far fires and a helicopter', q && q.t[0] > 0 && q.t[1] > 0, q && q.t); ok('they go on while you play', q && q.p[0] > 0, q && q.p);
  if (si === 0) ok('the helicopter comes down in the first minute, and is spoken of', q && q.cr > 30 && q.big > 0 && q.line > 0, q); else ok('no crash in the other buildings', q && !q.cr);
  await end();
})();
