// plays whole buildings by itself: node bot.js <building 0-4> <runs> <immortal 0/1> [skill] [verbose] [slow] [mode] [kit]
// "0 6 0 2.2 0 28" is roughly a first-time player; mode spray / spray2 holds the trigger and walks to the exit and must never win
const { open } = require('./lib.js');const fs=require('fs');
const [, , st, n, im, sk, vb, slow, mode, kit] = process.argv;
(async () => {
  const { b, p, errs, ev } = await open({ w: 640, h: 360 });
  await ev('window.requestAnimationFrame=()=>0;window.LOOPOFF=1;' ); await ev(fs.readFileSync(__dirname + '/bot_in.js', 'utf8'));
  let win = 0, N = 0; const depths = [];
  for (let i = 0; i < +n; i++) {
    const r = await ev(([s, im, sk, slow, mode, kit]) => { if (kit) { newRun(s); for (const g of kit.split(',')) giveGun(g, 1); P.g = kit.split(',')[0]; P.med = 3; P.fl = 4 } return BOT(s, { immortal: im, skill: sk, slow, mode, keep: kit ? 1 : 0 }).catch(e => ({ r: 'EXC ' + String(e.stack || e).slice(0, 700) })) }, [+st, im === '1', sk == null ? 1 : +sk, +slow || 0, mode || 'human', kit]);
    if (!r) break;
    if (/EXC/.test(r.r)) { console.log(r.r.slice(0, 400)); break }
    N++; if (r.r === 'WIN') win++; depths.push(r.L.length);
    console.log(`S${+st + 1} ${mode || 'human'} #${i} ${r.r} by=${r.by} t=${r.t} kills=${r.kills} hordes=${r.hordes} obj=${r.obj} deaths=${(r.deaths || []).join(',')} guns=${r.guns} stars=${r.stars || ''} ${r.ms}ms ${JSON.stringify((r.cnt || {}).WHO || {})} ${r.x || ''} ${r.z || ''}`);
    if (+vb || /TIMEOUT|EXC/.test(r.r) || im === '1') { console.log('  ' + (r.L || []).map(l => l.STUCK ? 'STUCK' + JSON.stringify(l) : `${l.f}F ${l.ty} ${l.s}s -${l.lost}hp k${l.k} hp${l.hp} $${l.cash} m${l.med} f${l.fl} ${l.g} hd${l.hd}`).join('\n  ')); console.log('  ' + JSON.stringify(r.cnt)) }
  }
  console.log(`== S${+st + 1} ${mode || 'human'} skill ${sk} slow ${slow}: ${win}/${N} wins, floors reached ${depths.join(' ')}`);
  if (/^spray/.test(mode || '')) console.log(win ? 'FAIL spraying forward clears building ' + (+st + 1) : 'ok   spraying forward never clears building ' + (+st + 1));
  if (errs.length) console.log('ERRORS', [...new Set(errs)].slice(0, 5).join('\n')); await b.close();
})();
