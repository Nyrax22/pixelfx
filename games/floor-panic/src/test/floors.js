// what the floor generator really makes, floor by floor: node floors.js <building 0-2>
const { open } = require('./lib.js');
(async () => {
  const { b, ev, errs } = await open({ w: 640, h: 360 });
  const r = await ev(si => {
    const N = 60, F = {}; let bad = 0;
    for (let k = 0; k < N; k++) {
      mkRun(si);
      for (let f = TOP; f >= 1; f--) {
        const fl = genFloor(f), q = F[f] = F[f] || { ty: {}, dz: 0, dw: 0, home: 0, sur: 0 }, n = p => fl.inter.filter(i => i.k === p).length;
        q.ty[fl.type] = (q.ty[fl.type] || 0) + 1; if (fl.dz) { q.dz++; q.dw += fl.dz.x1 - fl.dz.x0 } q.home += n('room'); q.sur += fl.sur.length;
        const L = [...fl.scr, ...(fl.hz || [])].map(t => ({ ...t, w: (t.s.length * 4 * t.k) / RS }));
        L.forEach((a, i) => { if (fl.wins.some(v => a.x < v.x + v.w && a.x + a.w > v.x) || L.slice(0, i).some(c => a.x < c.x + c.w && c.x < a.x + a.w && Math.abs(a.y - c.y) < 8)) bad++ });
      }
    }
    return { bad, rows: Object.keys(F).sort((a, b) => b - a).map(f => { const q = F[f]; return `B${si + 1} ${String(f).padStart(2)}F  dark ${String(q.dz / N * 100 | 0).padStart(2)}% (${q.dz ? q.dw / q.dz | 0 : 0} wide)  homes ${(q.home / N).toFixed(1)}  surprises ${(q.sur / N).toFixed(1)}  ` + Object.entries(q.ty).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (v / N * 100 | 0) + '%').join(', ') }) };
  }, +process.argv[2] || 0);
  console.log(r ? r.rows.join('\n') : 'FAIL no result'); console.log(r && !r.bad ? 'ok   wall writing is clear of windows and other writing' : 'FAIL overlapping wall writing ' + (r && r.bad)); if (errs.length) console.log('ERRORS', errs.slice(0, 2)); await b.close();
})();
