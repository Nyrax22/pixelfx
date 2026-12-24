// The model file the game loads: the packed models of the asset packs and the ones made here in one. A model made here replaces a
// packed one of the same name, whose arrays are left out. Corners, normals, surfaces and triangles are stored as differences from the
// one before, low and high bytes apart: that zips to about half. src/gfx/models.js puts them back together, model by model.
const read = (q) => { const hl = q.readUInt32LE(4); return [JSON.parse(q.subarray(8, 8 + hl)), q.subarray(8 + hl)]; }, up4 = (n) => (n + 3) & ~3;
const LEN = { p: (e) => e.v * 6, n: (e) => e.v * 3, c: (e) => e.v * 4, x: (e) => e.i * 2, l: (e) => e.v * 3, j: (e) => e.v * 4, w: (e) => e.v * 4 };
const u16 = (b) => new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const planes = (b, n, k) => { const o = Buffer.alloc(b.length); for (let c = 0; c < k; c++) { let q = 0; for (let i = 0; i < n; i++) { const v = b[i * k + c]; o[c * n + i] = (v - q) & 255; q = v; } } return o; };
const FILTER = {
  p: (b, e) => { const u = u16(b), n = e.v, o = Buffer.alloc(b.length); for (let c = 0; c < 3; c++) { let q = 0; for (let i = 0; i < n; i++) { const v = Math.round((u[i * 3 + c] / 65535) * 16383), d = v - q, z = d < 0 ? -d * 2 - 1 : d * 2; o[c * 2 * n + i] = z & 255; o[(c * 2 + 1) * n + i] = z >> 8; q = v; } } return o; },
  n: (b, e) => planes(b, e.v, 3), l: (b, e) => planes(b, e.v, 3),
  x: (b, e) => { const u = u16(b), n = e.i, o = Buffer.alloc(b.length); let hi = 0; for (let i = 0; i < n; i++) { const d = (hi - u[i]) & 65535; if (u[i] === hi) hi++; o[i] = d & 255; o[n + i] = d >> 8; } return o; },
};
export function join(a, b) {
  const [A, ba] = read(a), [B, bb] = read(b), out = [], done = new Map(), cut = []; let off = 0; const put = (s) => { const at = off; out.push(s); off += s.length; if (off & 3) { const p = Buffer.alloc(up4(off) - off); out.push(p); off += p.length; } return at; };
  // What is not a mesh (clips, skeletons) stays as it is, moved together.
  for (const e of Object.values(A.meshes)) for (const q in LEN) if (e[q] !== undefined) cut.push([e[q], up4(e[q] + LEN[q](e))]);
  cut.sort((x, y) => x[0] - y[0]); const keep = []; let at = 0; for (const [s, e] of cut) { if (s > at) keep.push([at, s]); at = Math.max(at, e); } if (at < ba.length) keep.push([at, ba.length]); const moved = keep.map(([s, e]) => [s, e, put(ba.subarray(s, e))]), to = (o) => { const k = moved.find(([s, e]) => o >= s && o < e); if (!k) throw new Error('lost array at ' + o); return k[2] + o - k[0]; };
  for (const c of Object.values(A.clips)) { c.r = to(c.r); if (c.pb.length) c.p = to(c.p); c.c = to(c.c); } for (const c of Object.values(A.chars)) { c.ibm = to(c.ibm); c.rest = to(c.rest); }
  const meshes = {}; for (const [H, src, id] of [[A, ba, 'a'], [B, bb, 'b']]) for (const [k, e] of Object.entries(H.meshes)) { if (id === 'a' && B.meshes[k]) continue; const r = (meshes[k] = { ...e }); for (const q in LEN) { if (e[q] === undefined) continue; const key = id + q + e[q]; if (!done.has(key)) { const s = src.subarray(e[q], e[q] + LEN[q](e)); done.set(key, put(FILTER[q] ? FILTER[q](s, e) : s)); } r[q] = done.get(key); } }
  const j = Buffer.from(JSON.stringify({ ...A, meshes, z: 1 })), pad = (4 - (j.length % 4)) % 4, h = Buffer.alloc(8); h.write('INKF'); h.writeUInt32LE(j.length + pad, 4); return Buffer.concat([h, j, Buffer.alloc(pad, 32), ...out]);
}
