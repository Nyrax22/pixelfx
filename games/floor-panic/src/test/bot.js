// plays whole buildings by itself: node bot.js <building 0-2> <runs> <immortal 0/1> [skill] [verbose] [slow]
// "0 6 0 2.2 0 28" is roughly a first-time player
const { open } = require('./lib.js');const fs=require('fs');
const [, , st, n, im, sk, vb, slow] = process.argv;
(async () => {
  const { b, p, errs, ev } = await open({ w: 640, h: 360 });
  await ev('window.requestAnimationFrame=()=>0;window.LOOPOFF=1;' ); await ev(fs.readFileSync(__dirname + '/bot_in.js', 'utf8'));
  for (let i = 0; i < +n; i++) {
    const r = await ev(([s, im, sk, slow]) => BOT(s, { immortal: im, skill: sk, slow }).catch(e => ({ r: 'EXC ' + String(e.stack || e).slice(0, 700) })), [+st, im === '1', sk == null ? 1 : +sk, +slow || 0]);
    if (!r) break;
    if (/EXC/.test(r.r)) { console.log(r.r.slice(0, 400)); break }
    console.log(`S${+st + 1} #${i} ${r.r} t=${r.t} kills=${r.kills} obj=${r.obj} deaths=${(r.deaths || []).join(',')} guns=${r.guns} stars=${r.stars || ''} ${r.ms}ms ${JSON.stringify((r.cnt || {}).WHO || {})} ${r.x || ''} ${r.z || ''}`);
    if (+vb || /TIMEOUT|EXC/.test(r.r) || im === '1') { console.log('  ' + (r.L || []).map(l => l.STUCK ? 'STUCK' + JSON.stringify(l) : `${l.f}F ${l.ty} ${l.s}s -${l.lost}hp k${l.k} hp${l.hp} $${l.cash} m${l.med} f${l.fl}`).join('\n  ')); console.log('  ' + JSON.stringify(r.cnt)) }
  }
  if (errs.length) console.log('ERRORS', [...new Set(errs)].slice(0, 5).join('\n')); await b.close();
})();
