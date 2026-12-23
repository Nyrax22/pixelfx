// gear that is carried into the next building makes that building harder in step with it, a fresh start stays as it was; and nothing that only stands there may keep an exit shut: node gear.js
const { open } = require('./lib.js');
(async () => {
  const { b, ev, ok, errs } = await open({ w: 640, h: 360 });
  await ev('window.requestAnimationFrame=()=>0');
  const all = async (f, a) => { for (const [n, v, x] of await ev(f, a) || [['FAILED TO RUN', false]]) ok(n, v, x === undefined ? '' : x) };
  await ev(() => {
    SV.runs = 5; SV.tut = 1; SV.lab = {}; SV.un = NBLD;
    window.tBag = (gs, dm = 0, v = 0, pk = {}) => { for (const g of gs) giveGun(g, 1); P.dmgUp = dm; P.vest = v; Object.assign(P.pk, pk) };
    // how many are on a whole building's storeys and how tough a plain one is on a given storey
    window.tSum = (s, keep, f) => { let n = 0, h = 0; const N = 6; for (let i = 0; i < N; i++) { if (f) { newRun(s - 1); f() } newRun(s, keep); for (let q = TOP; q > 1; q--) { FLR.clear(); enterFloor(q); n += Z.length + (cur.res | 0); if (q === 5) { const z = mkZ('walk', MID, true); h += z.mhp || z.hp } } } return { n: n / N, h: h / N, kp: run.kp } };
  });
  await all(() => {
    const o = []; newRun(0); o.push(['a fresh start has no threat level', run.kp === 0 && kpHp() === 1 && kpN() === 1 && !TOA.length, run.kp]);
    const lv = [[['smg']], [['smg', 'shotgun'], 1], [['shotgun', 'ar', 'rifle'], 2, 1, { fire: 1 }], [['shotgun', 'ar', 'rifle', 'lmg', 'launcher'], 5, 5, { fire: 1, ice: 1, hp: 1, spd: 1 }]].map(a => { newRun(0); tBag(...a); TOA.length = 0; newRun(1, 1); return [run.kp, kpI(), Object.keys(P.own).length, TOA.length, kpS()] });
    o.push(['the more is carried, the higher the threat', lv.every((l, i) => l[0] > 0 && l[0] <= 2.6 && l[1] >= 1 && l[1] <= 5 && (!i || l[0] > lv[i - 1][0])) && lv[0][1] < lv[3][1], lv.map(l => l.slice(0, 2))]);
    o.push(['the gear is still there and the player is told', lv.every(l => l[2] > 1 && l[3] === 1 && l[4] === l[1] * 20), lv.map(l => l.slice(2))]);
    const f = tSum(1, 0), c = tSum(1, 1, () => tBag(['shotgun', 'ar', 'rifle', 'lmg', 'launcher'], 3, 3, { fire: 1 })); o.push(['more of them, and tougher ones', c.n > f.n * 1.12 && c.h > f.h * 1.2 && c.h < f.h * 1.9, [f, c]]);
    newRun(0); tBag(['ar', 'lmg'], 3); newRun(0, 0, 2); o.push(["today's run has none", run.kp === 0, run.kp]); newRun(0); o.push(['and it is gone with the next fresh start', run.kp === 0 && Object.keys(P.own).join() === 'pistol' && kpN() === 1]); return o });
  // shop dummies that only stand there, sleeping toys: the waves must still arrive and end
  await all(() => {
    const o = [], S1 = (n, f) => { for (let i = 0; i < n * 60; i++) { P.inv = 1; P.hp = P.mhp; if (f) f(); step(1 / 60) } }, at = (s, f, ty) => { newRun(s); run.plan[f] = ty; run.plan[f - 1] = 'normal'; FLR.clear(); ST = null; TRN = null; enterFloor(f); setState('play'); P.y = FY; TUT.s = 9; BN = null };
    for (const k of ['vents', 'dark', 'pack', 'knock', 'siren']) {
      let tries = 0; do at(3, 7, 'statue'); while (!cur.rs && ++tries < 9); if (!cur.rs) { o.push(['a wave among the dummies: ' + k, false, 'no wave']); continue }
      const still = Z.filter(z => !z.dead && z.fk).length; cur.rs.k = k; P.x = cur.er ? CX0 + 30 : CX1 - 30; let t = 0; for (const z of Z) if (z.fk) z.st = 'idle';
      P.x = cur.er ? CX0 + cur.rs.at + 5 : CX1 - cur.rs.at - 5; while (cur.rs.st < 3 && t < 110) { for (const z of Z) { if (z.fk) { z.st = 'idle'; z.v = 0 } else if (!z.t.boss && (z.tg = (z.tg || 0) + 1) > 90) z.dead = true } S1(1 / 60); t += 1 / 60 }
      o.push(['the wave ends although dummies stand around: ' + k, cur.rs.st === 3 && Z.filter(z => !z.dead && z.fk).length >= Math.min(6, still), [still, Math.round(t)]]);
    }
    at(0, 6, 'normal'); const d = cur.doors.find(d => !d.bd && !d.rm); P.x = d.x + 60; Z.length = 0; cur.res = 0; cur.sur.length = 0; cur.rs = null; cur.pu = null; cur.hd = 1; d.ot = 1.5; d.pend = 'walk'; d.po = { hd: 1 }; burstDoor(d); S1(1); const n = Z.length; for (const z of Z) z.dead = true; S1(1);
    o.push(['a smashed door lets out who waited behind it, then the way is free', n > 0 && !d.pend && !cur.hd && canExit(), [n, d.pend, cur.hd]]); return o });
  ok('no errors', !errs.length, errs.slice(0, 3)); console.log('done'); await b.close();
})();
