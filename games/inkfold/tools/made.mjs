// Builds the models of tools/made/*.mjs into assets/made.bin, in the format of tools/pack-models.mjs (build.mjs joins the two).
//   node tools/made.mjs [name ...]   only these, the others are kept as they are
import fs from 'fs';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import os from 'os';
import { createHash } from 'crypto';

const HERE = new URL('.', import.meta.url).pathname, OUT = HERE + '../assets/made.bin', files = fs.readdirSync(HERE + 'made').filter((f) => f.endsWith('.mjs')).sort();
const all = async () => { const o = {}; for (const f of files) { const m = (await import(HERE + 'made/' + f)).default; for (const k in m) { if (o[k]) throw new Error('twice: ' + k); o[k] = m[k]; } } return o; };
function pack(m, extra) { // one model as [record, arrays]
  const nv = m.pos.length / 3; if (!nv) throw new Error('empty'); if (nv > 65535) throw new Error('too big'); const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; m.pos.forEach((v, i) => { mn[i % 3] = Math.min(mn[i % 3], v); mx[i % 3] = Math.max(mx[i % 3], v); }); const sc = Math.max(...mx.map((v, k) => v - mn[k])) || 1;
  return [{ v: nv, i: m.idx.length, min: mn.map((v) => +v.toFixed(4)), max: mx.map((v) => +v.toFixed(4)), s: +sc.toFixed(6), ...extra }, { p: new Uint16Array(m.pos.map((v, i) => Math.round(((v - mn[i % 3]) / sc) * 65535))), n: new Int8Array(m.nor.map((v) => Math.round(v * 127))), c: new Uint8Array(m.col), x: new Uint16Array(m.idx), l: new Uint8Array(m.lay), ...(m.jnt?.length ? { j: new Uint8Array(m.jnt), w: new Uint8Array(m.wgt) } : {}) }]; }
if (!isMainThread) {
  const M = await all(); for (const n of workerData) { try { const r = M[n](), parts = r.pos ? { '': r } : r; for (const k in parts) { const q = parts[k]; parentPort.postMessage([k ? n + '.' + k : n, ...pack(q, q.extra || {})]); } } catch (e) { parentPort.postMessage([n, null, String(e.stack || e)]); } }
} else {
  const t0 = Date.now(), M = await all(), want = process.argv.slice(2), todo = want.length ? want : Object.keys(M), got = {}; let bad = 0;
  if (want.length && fs.existsSync(OUT)) { const b = fs.readFileSync(OUT), hl = b.readUInt32LE(4), head = JSON.parse(b.subarray(8, 8 + hl)); const at = (T, o, n) => new T(b.buffer.slice(b.byteOffset + 8 + hl + o, b.byteOffset + 8 + hl + o + n * T.BYTES_PER_ELEMENT)); for (const [k, e] of Object.entries(head.meshes)) if (M[k.split('.')[0]]) { const { p, n, c, x, l, j, w, ...r } = e; got[k] = [r, { p: at(Uint16Array, p, e.v * 3), n: at(Int8Array, n, e.v * 3), c: at(Uint8Array, c, e.v * 4), x: at(Uint16Array, x, e.i), l: at(Uint8Array, l, e.v * 3), ...(j === undefined ? {} : { j: at(Uint8Array, j, e.v * 4), w: at(Uint8Array, w, e.v * 4) }) }]; } }
  const W = Math.min(4, os.cpus().length, todo.length); await Promise.all(Array.from({ length: W }, (_, w) => new Promise((ok, no) => { const wk = new Worker(new URL(import.meta.url), { workerData: todo.filter((_, i) => i % W === w) }); wk.on('message', ([n, r, a]) => { if (!r) { bad++; console.error(n, a); } else got[n] = [r, a]; }); wk.on('error', no); wk.on('exit', ok); })));
  const chunks = [], header = { meshes: {} }, same = new Map(); let off = 0, tris = 0; // arrays that are alike (one body in several colours) are kept once
  for (const k of Object.keys(got).sort()) { const [r, a] = got[k], e = { ...r }; for (const q in a) { const bf = Buffer.from(a[q].buffer, a[q].byteOffset, a[q].byteLength), h = createHash('sha1').update(bf).digest('hex'); if (same.has(h)) { e[q] = same.get(h); continue; } same.set(h, off); e[q] = off; chunks.push(bf); off += bf.length; const pad = (4 - (off % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; } } header.meshes[k] = e; tris += r.i / 3; }
  const hj = Buffer.from(JSON.stringify(header)), pad = (4 - (hj.length % 4)) % 4, head = Buffer.alloc(8); head.write('INKF'); head.writeUInt32LE(hj.length + pad, 4); fs.writeFileSync(OUT, Buffer.concat([head, hj, Buffer.alloc(pad, 32), ...chunks]));
  console.log(todo.length, 'made,', Object.keys(got).length, 'in all,', tris, 'triangles,', (off / 1e6).toFixed(2), 'MB,', Date.now() - t0, 'ms'); if (want.length) for (const k of want) if (got[k]) console.log(' ', k, got[k][0].v, 'corners', got[k][0].i / 3, 'triangles'); if (bad) process.exitCode = 1;
}
