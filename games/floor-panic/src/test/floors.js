// what the floor generator really makes, floor by floor: node floors.js <building 0-4>
const { open } = require('./lib.js');
(async () => {
  const { b, ev, errs } = await open({ w: 640, h: 360 });
  const r = await ev(si => {
    const N = 60, F = {}; let bad = 0, lost = {};
    for (let k = 0; k < N; k++) {
      mkRun(si);
      for (let f = TOP; f >= 1; f--) {
        const fl = genFloor(f), q = F[f] = F[f] || { ty: {}, dz: 0, dw: 0, home: 0, sur: 0 }, n = p => fl.inter.filter(i => i.k === p).length;
        q.ty[fl.type] = (q.ty[fl.type] || 0) + 1; if (fl.dz) { q.dz++; q.dw += fl.dz.x1 - fl.dz.x0 } q.home += n('room'); q.sur += fl.sur.length;
        // the third star needs the building's own task on every storey that counts for it
        if (objFloor(f) && ![fl.doors.some(d => d.rm && d.rm.nb), n('fuse') > 0, n('valve') > 0, n('mbox') > 0, fl.egx != null][si]) lost[fl.type] = (lost[fl.type] || 0) + 1;
        const L = [...fl.scr.map(t => ({ ...t, lh: 5 * t.k / RS + 1 })), ...(fl.hz || []).map(t => ({ ...t, lh: 8 }))].map(t => ({ ...t, w: (t.s.length * 4 * t.k) / RS })); // lh: so far below it the next line may start
        L.forEach((a, i) => { if (fl.wins.some(v => a.x < v.x + v.w && a.x + a.w > v.x) || L.slice(0, i).some(c => a.x < c.x + c.w && c.x < a.x + a.w && Math.abs(a.y - c.y) < Math.max(a.lh, c.lh))) bad++ });
      }
    }
    return { bad, lost, rows: Object.keys(F).sort((a, b) => b - a).map(f => { const q = F[f]; return `B${si + 1} ${String(f).padStart(2)}F  dark ${String(q.dz / N * 100 | 0).padStart(2)}% (${q.dz ? q.dw / q.dz | 0 : 0} wide)  homes ${(q.home / N).toFixed(1)}  surprises ${(q.sur / N).toFixed(1)}  ` + Object.entries(q.ty).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (v / N * 100 | 0) + '%').join(', ') }) };
  }, +process.argv[2] || 0);
  console.log(r ? r.rows.join('\n') : 'FAIL no result'); console.log(r && !r.bad ? 'ok   wall writing is clear of windows and other writing' : 'FAIL overlapping wall writing ' + (r && r.bad)); console.log(r && !Object.keys(r.lost).length ? 'ok   every storey that counts for the star has its task' : 'FAIL storeys without their task ' + JSON.stringify(r && r.lost)); if (errs.length) console.log('ERRORS', errs.slice(0, 2)); await b.close();
})();
