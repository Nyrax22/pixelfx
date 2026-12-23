// plays whole buildings by itself: node bot.js <building 0-4> <runs> <immortal 0/1> [skill] [verbose] [slow] [mode] [kit]
// TRIES=n: after dying, start over up to n more times, a little kinder each time as in the game, with the samples spent in the lab (NOLAB=1: without). LAB=1: with every upgrade bought
// TD=0..6: with that rule of today's run (0 rubber, 1 moon, 2 gun, 3 blackout, 4 fuse, 5 perks, 6 gold), every run in another week
// "0 6 0 2.2 0 28" is roughly a first-time player; mode spray / spray2 holds the trigger and walks to the exit and must never win; mode hold moves and shops like a player but never lets go of the trigger
const { open } = require('./lib.js');const fs=require('fs');
const [, , st, n, im, sk, vb, slow, mode, kit] = process.argv;
(async () => {
  const { b, p, errs, ev } = await open({ w: 640, h: 360 });
  await ev('window.requestAnimationFrame=()=>0;window.LOOPOFF=1;' ); await ev(fs.readFileSync(__dirname + '/bot_in.js', 'utf8'));
  let win = 0, N = 0, hd = 0, stk = 0; const depths = [];
  for (let i = 0; i < +n; i++) {
    const r = await ev(async ([s, im, sk, slow, mode, kit, tries, all, nolab, td, wk]) => {
      if (td >= 0) { const D0 = window.tD0 || (window.tD0 = Date), at = new D0(2026, 11, 20 + td + wk * 7, 12).getTime(); window.Date = class extends D0 { constructor(...a) { if (a.length) super(...a); else super(at) } static now() { return at } } } // the same rule in another week: other storeys
      SV.st[s].m = 0; SV.lab = {}; SV.sm = 0; const T0 = performance.now();
      if (all) { SV.lab = {}; for (const u of LABU) SV.lab[u.id] = u.max }
      if (kit) { newRun(s); for (const g of kit.split(',')) giveGun(g, 1); P.g = kit.split(',')[0]; P.med = 3; P.fl = 4 }
      const go = o => BOT(s, { immortal: im, skill: sk, slow, mode, td: td >= 0 ? td : undefined, ...o }).catch(e => ({ r: 'EXC ' + String(e.stack || e).slice(0, 700), L: [] }));
      let r = await go({ keep: kit ? 1 : 0 }), n = 0; const tr = [];
      while (n < tries && /^DEAD/.test(r.r)) { tr.push(r.r.replace(/^DEAD /, '').split(' ').slice(0, 2).join(' ') + ' ' + r.t + 's'); n++; endRun(0); if (!nolab) for (;;) { const u = LABU.filter(u => lab(u.id) < u.max && SV.sm >= labP(u)).sort((a, b) => labP(a) - labP(b))[0]; if (!u) break; SV.sm -= labP(u); SV.lab[u.id] = lab(u.id) + 1 } r = await go({}) }
      r.ms = Math.round(performance.now() - T0); r.lab = Object.values(SV.lab).reduce((a, b) => a + b, 0);
      r.tr = tr; return r }, [+st, im === '1', sk == null ? 1 : +sk, +slow || 0, mode || 'human', kit, +process.env.TRIES || 0, !!process.env.LAB, !!process.env.NOLAB, process.env.TD ? +process.env.TD : -1, i]);
    if (!r) break;
    if (/EXC/.test(r.r)) { console.log(r.r.slice(0, 400)); break }
    { const q = (r.L || []).find(l => l.STUCK); if (q) { stk++; console.log('STUCK ' + JSON.stringify(q).slice(0, 900)) } }
    N++; hd += r.hordes || 0; if (r.r === 'WIN') win++; depths.push(r.L.length);
    console.log(`S${+st + 1} ${mode || 'human'} #${i} ${r.r} by=${r.by} t=${r.t} kills=${r.kills} hordes=${r.hordes} obj=${r.obj} deaths=${(r.deaths || []).join(',')} guns=${r.guns} stars=${r.stars || ''} ${r.ms}ms ${r.tr.length ? 'after ' + r.tr.length + ' deaths [' + r.tr.join(', ') + '] lab ' + r.lab + ' ' : ''}${JSON.stringify((r.cnt || {}).WHO || {})} ${r.x || ''} ${r.z || ''}`);
    if (+vb || /TIMEOUT|EXC/.test(r.r) || im === '1') { console.log('  ' + (r.L || []).map(l => l.STUCK ? 'STUCK' + JSON.stringify(l) : `${l.f}F ${l.ty} ${l.s}s -${l.lost}hp k${l.k} hp${l.hp} $${l.cash} m${l.med} f${l.fl} ${l.g} hd${l.hd} noise${l.nm}`).join('\n  ')); console.log('  ' + JSON.stringify(r.cnt)) }
  }
  const nz = await ev(() => { const NZT = window.NZT || [0, 0, 0], t = NZT.reduce((a, b) => a + b, 0) || 1; return NZT.map(q => Math.round(q / t * 100)) }); console.log('noise green/yellow/red % of the time:', (nz || []).join('/'), ' hordes a storey:', (hd / Math.max(1, depths.reduce((a, b) => a + b, 0))).toFixed(2));
  console.log(`== S${+st + 1} ${mode || 'human'} skill ${sk} slow ${slow}: ${win}/${N} wins, floors reached ${depths.join(' ')}`);
  if (stk) console.log('FAIL a storey that never opened, ' + stk + ' runs');
  if (/^spray/.test(mode || '')) console.log(win ? 'FAIL spraying forward clears building ' + (+st + 1) : 'ok   spraying forward never clears building ' + (+st + 1));
  if (errs.length) console.log('ERRORS', [...new Set(errs)].slice(0, 5).join('\n')); await b.close();
})();
