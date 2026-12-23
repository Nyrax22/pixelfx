// Blocks laid by the player: where they are, what shape they have, and what that means for whoever walks, jumps or
// shoots there. One block fills a square of the map (2 x 2 units) and is as high as one step of the land (2 units).
// Layer y reaches from 2y to 2y + 2; layer -1 lies in the water and ends level with the shore.
import { MATS, SH } from '../data/blocks.js';

export const BW = 1152, TOPY = 14, SN = BW / 8, STEP = 1.05, HOLD = 0.5, TALL = 1.6; // step taken in walking, edge caught in the air, room someone needs
export const ROOF_K = 1.3, ROOF_MAX = 3; // height a roof gains per square from its edge, and for how many squares
export const FLOOR_H = 0.09;
const { cube: CUBE, slab: SLAB, stair: STAIR, wall: WALL, window: WINDOW, door: DOOR, roof: ROOF, floor: FLOOR, fence: FENCE, pillar: PILLAR } = SH;
export const keyOf = (x, y, z) => (z * BW + x) * 16 + y + 1, xOf = (k) => (k >> 4) % BW, zOf = (k) => ((k >> 4) / BW) | 0, yOf = (k) => (k & 15) - 1;
const ON = 1 << 14; // set in every code, so that none is 0
export const codeOf = (m, s = 0, t = 0) => m | (s << 8) | (t << 12) | ON, matOf = (c) => MATS[c & 255], shapeOf = (c) => (c >> 8) & 15, turnOf = (c) => (c >> 12) & 3;
export const DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0]; // north, east, south, west

/* ---------- solid parts of the shapes: [x0, z0, x1, z1, y0, y1] in units from the corner of the square ---------- */
const FULL = [[0, 0, 2, 2, 0, 2]], HALF = [[0, 0, 2, 2, 0, 1]], FLAT = [[0, 0, 2, 2, 0, FLOOR_H]], POST = [[0.62, 0.62, 1.38, 1.38, 0, 2]], NONE = [];
const HIGH = [[0, 0, 2, 1], [1, 0, 2, 2], [0, 1, 2, 2], [0, 0, 1, 2]], STEPS = HIGH.map((h) => [[0, 0, 2, 2, 0, 1], [...h, 1, 2]]); // the high half points where the turn does
const thin = (a, h) => Array.from({ length: 16 }, (_, m) => { const o = [], b = 2 - a, x = m & 10, z = m & 5; if (x) o.push([m & 8 ? 0 : a, a, m & 2 ? 2 : b, b, 0, h]); if (z) o.push([a, m & 1 ? 0 : a, b, m & 4 ? 2 : b, 0, h]); if (!o.length) o.push([a, a, b, b, 0, h]); return o; });
export const WALLS = thin(0.8, 2), FENCES = thin(0.84, 1.15);
const DOORS = [[[0, 0.78, 2, 1.22, 0, 2]], [[0.78, 0, 1.22, 2, 0, 2]]];
const JOIN = new Set([CUBE, WALL, WINDOW, DOOR, PILLAR]), FJOIN = new Set([CUBE, WALL, FENCE, DOOR, PILLAR]);

export class Voxels {
  // level: knows the height of the land. sv.blk: columns, 'x,z' -> five signs per block (layer, material 2, shape, turn).
  constructor(level, sv) {
    this.L = level; this.sv = sv; this.m = new Map(); this.n = new Uint16Array(SN * SN); this.hp = new Map(); this.changed = null; this.total = 0; sv.blk ||= {};
    for (const q in sv.blk) { const [x, z] = q.split(',').map(Number), s = sv.blk[q]; for (let i = 0; i + 5 <= s.length; i += 5) { const y = parseInt(s[i], 36) - 1, m = parseInt(s.slice(i + 1, i + 3), 36), h = parseInt(s[i + 3], 36), t = +s[i + 4]; if (!MATS[m]) continue; this.m.set(keyOf(x, y, z), codeOf(m, h, t)); this.n[(z >> 3) * SN + (x >> 3)]++; this.total++; } }
  }
  at(x, y, z) { return y < -1 || y > TOPY ? 0 : this.m.get((z * BW + x) * 16 + y + 1) || 0; }
  // Any blocks around a point given in units?
  some(x, z, r = 2) { if (!this.total) return false; const a = (x - r) >> 4, b = (x + r) >> 4, d = (z + r) >> 4; for (let j = (z - r) >> 4; j <= d; j++) for (let i = a; i <= b; i++) if (this.n[j * SN + i]) return true; return false; }
  // c = 0 takes the block away. Returns what was there.
  put(x, y, z, c) {
    const k = keyOf(x, y, z), o = this.m.get(k) || 0, s = (z >> 3) * SN + (x >> 3); if (c) { this.m.set(k, c); if (!o) { this.n[s]++; this.total++; } } else if (o) { this.m.delete(k); this.n[s]--; this.total--; } this.hp.delete(k);
    let q = ''; for (let l = -1; l <= TOPY; l++) { const v = this.at(x, l, z); if (v) q += (l + 1).toString(36) + (v & 255).toString(36).padStart(2, '0') + shapeOf(v).toString(36) + turnOf(v); } if (q) this.sv.blk[x + ',' + z] = q; else delete this.sv.blk[x + ',' + z]; this.changed?.(x, y, z, o, c); return o;
  }

  /* ---------- how a block meets its neighbours ---------- */
  // Which way a window or a door runs: 0 west to east, 1 north to south.
  axis(x, y, z, c) { const j = (i) => { const q = this.at(x + DX[i], y, z + DZ[i]); return !!q && JOIN.has(shapeOf(q)); }, h = j(1) || j(3), v = j(0) || j(2); return h && !v ? 0 : v && !h ? 1 : turnOf(c) & 1; }
  // Sides on which a thin piece goes on, one bit each: 1 north, 2 east, 4 south, 8 west.
  arms(x, y, z, c) {
    const s = shapeOf(c); if (s === WINDOW || s === DOOR) return this.axis(x, y, z, c) ? 5 : 10; const J = s === FENCE ? FJOIN : JOIN; let m = 0;
    for (let i = 0; i < 4; i++) { const X = x + DX[i], Z = z + DZ[i], q = this.at(X, y, Z); if (!q) continue; const h = shapeOf(q); if (!J.has(h) || ((h === WINDOW || h === DOOR) && this.axis(X, y, Z, q) !== (i & 1 ? 0 : 1))) continue; m |= 1 << i; }
    if (!m) return turnOf(c) & 1 ? 5 : 10; if (m === 1 || m === 4) return 5; if (m === 2 || m === 8) return 10; return m;
  }
  boxes(x, y, z, c) { switch (shapeOf(c)) { case CUBE: return FULL; case SLAB: return HALF; case STAIR: return STEPS[turnOf(c)]; case FLOOR: return FLAT; case PILLAR: return POST; case WALL: case WINDOW: return WALLS[this.arms(x, y, z, c)]; case FENCE: return FENCES[this.arms(x, y, z, c)]; case DOOR: return DOORS[this.axis(x, y, z, c)]; default: return NONE; } }

  /* ---------- roofs ---------- */
  // A roof, or something that stands in the middle of one, such as a chimney.
  roofy(x, y, z) { const c = this.at(x, y, z); if (!c) return false; if (shapeOf(c) === ROOF) return true; let n = 0; for (let i = 0; i < 4; i++) { const q = this.at(x + DX[i], y, z + DZ[i]); if (q && shapeOf(q) === ROOF) n++; } return n > 2; }
  // Height of the roof over its layer at a point given in squares: it rises from every edge towards the middle.
  roofH(px, y, pz) { const x = Math.floor(px), z = Math.floor(pz), R = ROOF_MAX; let d = R; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const u = Math.max(x + i - px, px - x - i - 1, 0), v = Math.max(z + j - pz, pz - z - j - 1, 0), q = u > v ? u : v; if (q < d && !this.roofy(x + i, y, z + j)) d = q; } return d * ROOF_K; }

  /* ---------- standing on them ---------- */
  // Level of the land in a square, -1 for water. Where a ramp runs: its foot.
  base(x, z) { const m = this.L.map, k = m.cellAt(x * 2 + 1, z * 2 + 1); if (k < 0) return 0; const r = m.rampId[k]; return r && m.ramps[r - 1] ? m.ramps[r - 1].from : Math.max(-1, m.clv[k]); }
  // A shore square: land in the middle, but water in a corner.
  shore(x, z) { const m = this.L.map; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const k = m.cellAt(x * 2 + 0.25 + i * 0.5, z * 2 + 0.25 + j * 0.5); if (k >= 0 && m.clv[k] < 0 && !m.rampId[k]) return true; } return false; }
  // Water that a neighbouring block in the water closes as well, so that a bridge meets the shore.
  apron(x, z) { if (this.at(x, -1, z)) return false; let n = 0; for (let i = 0; i < 4; i++) { const q = this.at(x + DX[i], -1, z + DZ[i]); if (q && shapeOf(q) === CUBE) n++; } return n > 0 && this.base(x, z) >= 0 && this.shore(x, z); }
  // Height of the top of one block at a point (u, v units from the corner of its square), or -9 beside it.
  top(x, y, z, c, u, v) { const s = shapeOf(c); if (s === CUBE) return y < 0 ? 2.02 : 2; if (s === SLAB) return 1; if (s === FLOOR) return FLOOR_H; if (s === STAIR) { const h = HIGH[turnOf(c)]; return u >= h[0] && u <= h[2] && v >= h[1] && v <= h[3] ? 2 : 1; } if (s === ROOF) return this.roofH(x + u / 2, y, z + v / 2); for (const b of this.boxes(x, y, z, c)) if (u > b[0] - 0.1 && u < b[2] + 0.1 && v > b[1] - 0.1 && v < b[3] + 0.1) return b[5]; return -9; }
  // Highest top at a point that is not above y. -9: none.
  topAt(px, pz, y) { const x = px >> 1, z = pz >> 1; for (let l = Math.min(TOPY, Math.floor(y / 2)); l >= -1; l--) { const c = this.at(x, l, z); if (!c) continue; const t = l * 2 + this.top(x, l, z, c, px - x * 2, pz - z * 2); if (t > -9 && t <= y) return t; } return this.sv && y >= 0 && y < 2 && this.apron(x, z) ? 0 : -9; }
  // The same under someone's feet, who may stand a little over the edge.
  under(px, pz, y) { let t = this.topAt(px, pz, y); const x = px - (px >> 1) * 2, z = pz - (pz >> 1) * 2, a = x < 0.15 ? -0.15 : x > 1.85 ? 0.15 : 0, b = z < 0.15 ? -0.15 : z > 1.85 ? 0.15 : 0; if (a) t = Math.max(t, this.topAt(px + a, pz, y)); if (b) t = Math.max(t, this.topAt(px, pz + b, y)); return t; }
  // Room for someone whose feet are at y? Thin pieces are left to the pushing.
  free(x, z, y, not = -9) { for (let l = Math.floor((y + 0.05) / 2); l <= Math.floor((y + TALL - 0.05) / 2); l++) { if (l === not) continue; const c = this.at(x, l, z); if (!c) continue; const s = shapeOf(c); if (s === CUBE || s === STAIR || (s === SLAB && l * 2 + 1 > y + 0.05)) return false; } return true; }
  // Lowest ceiling over a point above y, or 99.
  ceil(px, pz, y) { const x = px >> 1, z = pz >> 1; for (let l = Math.max(-1, Math.ceil((y - 0.05) / 2)); l <= TOPY; l++) { const c = this.at(x, l, z); if (!c) continue; const s = shapeOf(c); if (s === FLOOR || s === CUBE || s === SLAB || s === STAIR || s === ROOF) return l * 2; } return 99; }

  /* ---------- in the way ---------- */
  // Push someone out of whatever they cannot step onto. y: where their feet are.
  push(a, y, fly) {
    const r = a.r, up = fly ? 0 : a.air > 0.05 ? HOLD : STEP, mine = a.team === 'hero'; if (fly) y = Math.max(y, a.gy + 2.25); let hit = false; const l0 = Math.max(-1, Math.floor((y + 0.05) / 2)), l1 = Math.min(TOPY, Math.floor((y + TALL - 0.05) / 2));
    for (let pass = 0; pass < 2; pass++) for (let z = (a.z - r) >> 1; z <= (a.z + r) >> 1; z++) for (let x = (a.x - r) >> 1; x <= (a.x + r) >> 1; x++) for (let l = l0; l <= l1; l++) {
      const c = this.at(x, l, z); if (!c) continue; const s = shapeOf(c); if (s === FLOOR || s === ROOF || (s === DOOR && mine)) continue;
      for (const b of this.boxes(x, l, z, c)) {
        const t = l * 2 + b[5]; if (t <= y + 0.04 || l * 2 + b[4] >= y + TALL || (t <= y + up && this.free(x, z, t, l))) continue; const x0 = x * 2 + b[0], x1 = x * 2 + b[2], z0 = z * 2 + b[1], z1 = z * 2 + b[3], cx = a.x < x0 ? x0 : a.x > x1 ? x1 : a.x, cz = a.z < z0 ? z0 : a.z > z1 ? z1 : a.z; let nx = a.x - cx, nz = a.z - cz, p; if (!pass && nx && nz) continue; const d = Math.hypot(nx, nz);
        if (d < 1e-5) { const w = a.x - x0, e = x1 - a.x, n = a.z - z0, o = z1 - a.z, m = Math.min(w, e, n, o); nx = m === w ? -1 : m === e ? 1 : 0; nz = nx ? 0 : m === n ? -1 : 1; p = m + r; } else { if (d >= r) continue; p = r - d; nx /= d; nz /= d; } a.x += nx * p; a.z += nz * p; a.hitN = [nx, nz]; a.hitB = keyOf(x, l, z); hit = true;
      }
    } return hit;
  }
  // Is there something solid at this point? For shots and for lines of sight.
  solid(px, py, pz, see) { const x = px >> 1, z = pz >> 1, l = Math.floor(py / 2), c = this.at(x, l, z); if (!c) return 0; const s = shapeOf(c), u = px - x * 2, v = pz - z * 2, h = py - l * 2; if (s === ROOF) return h < this.roofH(px / 2, l, pz / 2) ? keyOf(x, l, z) : 0; if (see && (s === FENCE || (s === CUBE && matOf(c).see))) return 0; for (const b of this.boxes(x, l, z, c)) if (u > b[0] && u < b[2] && v > b[1] && v < b[3] && h > b[4] && h < b[5]) return keyOf(x, l, z); return 0; }
  // Blocks in this square from the ground up, for the path map. h: height of the land, wet: there is none.
  // Returns the height one walks at, 1e3 where nobody gets through, or null where no block changes anything.
  nav(px, pz, h, wet) {
    const x = px >> 1, z = pz >> 1, u = px - x * 2, v = pz - z * 2; let l = wet ? -1 : Math.floor(h / 2 + 0.01), t = h, any = false; if (wet) { while (l <= TOPY && !this.at(x, l, z)) l++; if (l > TOPY) return this.apron(x, z) ? 0 : null; t = l * 2; }
    for (; l <= TOPY; l++) { const c = this.at(x, l, z); if (!c) break; const s = shapeOf(c); any = true; if (s === CUBE) { t = l * 2 + 2; continue; } if (s === DOOR) { t = l * 2; l++; break; } if (s === WALL || s === WINDOW || s === PILLAR || s === FENCE) { for (const b of this.boxes(x, l, z, c)) if (u > b[0] - 0.35 && u < b[2] + 0.35 && v > b[1] - 0.35 && v < b[3] + 0.35) { if (s !== FENCE) return 1e3; t = l * 2 + 1.15; } l++; break; } t = l * 2 + this.top(x, l, z, c, u, v); l++; break; }
    if (!any && !wet) return this.free(x, z, h) ? null : 1e3; return this.free(x, z, t, l - 1) ? t : 1e3;
  }
  // The height at which someone who is put down here stands. h: height of the land or the water.
  floor(px, pz, h) { const x = px >> 1, z = pz >> 1, u = px - x * 2, v = pz - z * 2; let l = h < -0.1 ? -1 : Math.floor(h / 2 + 0.01), t = h; if (h < -0.1) { while (l <= TOPY && !this.at(x, l, z)) l++; if (l > TOPY) return this.apron(x, z) ? 0 : h; } for (; l <= TOPY; l++) { const c = this.at(x, l, z); if (!c) break; const s = shapeOf(c), q = s === DOOR ? -9 : this.top(x, l, z, c, u, v); if (q <= -9) break; t = l * 2 + q; if (s !== CUBE) break; } return t; }
  // Something in front that can be hopped onto: its height, -1 if it is too high or too thin, null if there is nothing.
  ledge(px, pz, y, up) { const x = px >> 1, z = pz >> 1, u = px - x * 2, v = pz - z * 2; let best = null; for (let l = Math.max(-1, Math.floor((y + 0.3) / 2)); l * 2 < y + up && l <= TOPY; l++) { const c = this.at(x, l, z); if (!c) continue; const s = shapeOf(c); if (s === WALL || s === WINDOW || s === DOOR || s === PILLAR) return -1; const q = this.top(x, l, z, c, u, v), t = l * 2 + q; if (q <= -9) continue; if (t > y + up) return best ?? -1; if (t > y + 0.35 && this.free(x, z, t, l)) best = t; } return best; }
  // Does a block carry someone here whose feet are at y, over water?
  deck(px, pz, y) { return this.topAt(px, pz, y + 0.6) > -9 || this.apron(px >> 1, pz >> 1); }
  // Room to put someone or something down? false: a block is in the way, true: a deck over water, null: the land decides.
  stand(px, pz, r) { let deck = 0; for (let i = 0; i < 4; i++) { const x = (px + (i & 1 ? r : -r)) >> 1, z = (pz + (i & 2 ? r : -r)) >> 1, b = this.base(x, z), d = this.at(x, -1, z) || this.apron(x, z), c = this.at(x, Math.max(0, b), z); if (c && shapeOf(c) !== FLOOR) return false; if (b < 0 && !d) return null; if (d) deck++; } return deck ? true : null; }
  // The first open layer over the ground of a square.
  open(x, z) { let l = this.base(x, z); while (l <= TOPY && this.at(x, l, z)) l++; return l; }
}
