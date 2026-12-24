// Building by hand: where the next block goes, what one stroke of the finger covers, what it costs, and taking it all back.
import * as THREE from 'three';
import { Isle } from './isle.js';
import { MAT, SH, SHAPES, SHOW, LEARN } from '../data/blocks.js';
import { DRAFTS, draw } from '../data/drafts.js';
import { NODES, thingOf } from './data.js';
import { TOPY, keyOf, xOf, yOf, zOf, codeOf, matOf, shapeOf } from './voxel.js';
import { Ghost } from './blockpic.js';
import { D as D_ } from '../gfx/fx.js';
import { input } from '../core/input.js';
import { view } from '../core/view.js';

const REACH_ = 17, UNDO = 30, { floor: FLOOR, roof: ROOF, door: DOOR, stair: STAIR, cube: CUBE } = SH;
// What the finger draws. The first corner is where it touches down, the second where it lifts.
export const BRUSH = [{ id: 'one', n: ['하나씩', 'One'] }, { id: 'line', n: ['한 줄', 'Row'] }, { id: 'wall', n: ['벽', 'Wall'] }, { id: 'floor', n: ['바닥', 'Floor'] }, { id: 'room', n: ['방', 'Room'] }];
// The first row of blocks at hand: all a hut needs.
const HOT = [['plank_oak', 'cube'], ['plank_oak', 'wall'], ['plank_oak', 'window'], ['plank_oak', 'door'], ['plank_pine', 'floor'], ['thatch', 'roof'], ['cobble', 'cube']];
const ray = new THREE.Vector3(), org = new THREE.Vector3();

Object.assign(Isle.prototype, {
  /* ---------- what there is ---------- */
  // Loose blocks lie in a pouch of their own (sv.odd) and take no room in the bag. More are made from materials as they are needed.
  hotbar() { const sv = this.sv; sv.hb ||= HOT.map(([m, s]) => [m, SH[s], 0]); sv.hbi = Math.min(sv.hbi || 0, sv.hb.length - 1); sv.odd ||= {}; return sv.hb; },
  matKnown(M) { return !M.from || !!this.sv.mats?.[M.id] || !!this.sv.odd?.[M.id]; },
  batches(M) { let n = 1e6; for (const r in M.c) n = Math.min(n, Math.floor(this.amount(r) / M.c[r])); return n; },
  // [loose ones, how many more the materials at hand would give]
  stockOf(id) { const M = MAT[id]; return [this.sv.odd?.[id] || 0, this.matKnown(M) ? this.batches(M) * M.k : 0]; },
  // need: material -> number. What has to be paid, and what is missing for it.
  priceOf(need) {
    const cost = {}, miss = {}; for (const id in need) { const M = MAT[id], b = Math.ceil(Math.max(0, need[id] - (this.sv.odd?.[id] || 0)) / M.k); for (const r in M.c) if (b) cost[r] = (cost[r] || 0) + M.c[r] * b; } for (const r in cost) { const h = this.amount(r); if (h < cost[r]) miss[r] = cost[r] - h; } return { cost, miss, ok: !Object.keys(miss).length };
  },
  payBricks(need) { const o = (this.sv.odd ||= {}), c = {}; for (const id in need) { const M = MAT[id], b = Math.ceil(Math.max(0, need[id] - (o[id] || 0)) / M.k); for (const r in M.c) if (b) c[r] = (c[r] || 0) + M.c[r] * b; o[id] = (o[id] || 0) + b * M.k - need[id]; if (o[id] <= 0) delete o[id]; } this.pay(c); },
  gotBrick(id, n = 1) { const o = (this.sv.odd ||= {}); o[id] = (o[id] || 0) + n; this.g.ui.last.bmS = null; },
  // The first tree and the first rock cut in a new land teach what can be built of them.
  learnLand(kind, x, z) {
    const b = this.W.biome(x / 2, z / 2), L = LEARN[b - 1]; if (!L) return; const m = (this.sv.mats ||= {}), l = (kind === 'tree' ? L.tree : L.rock).filter((id) => !m[id]); if (!l.length) return; for (const id of l) m[id] = 1; this.g.ui.brickCard?.(l);
  },

  /* ---------- on and off ---------- */
  masonOn(sel) {
    const g = this.g, h = g.hero; if (this.bm || g.mode !== 'play' || g.lock || h.state === 'dead') return false; if (g.boss || (g.inCombat && this.foeNear(h))) { g.sfx('deny'); g.toast(['적이 가까이 있어 지을 수 없습니다.', 'Not while foes are this close.'], 'skull'); return false; }
    this.stopPlan(true); this.hotbar(); if (sel !== undefined) this.sv.hbi = sel; this.bm = { rm: false, brush: 0, a: null, b: null, at: null, hover: null, cells: null, key: '', mode: 0, why: null, undo: [], q: [], ghost: new Ghost(this.level), hp: g.S.heroes[h.id].hp, t: 0, draft: null }; g.camZoom = 1.14; g.ui.mason(true); g.sfx('unfold', null, 0.6); g.hint('mason'); this.eye(); return true;
  },
  masonOff(quiet) { const b = this.bm, g = this.g; if (!b) return; this.flushBricks(); b.ghost.dispose(); this.bm = null; g.camZoom = null; if (b.cam) g.camAt = null; g.ui.mason(false); if (!quiet) g.sfx('uiBack'); g.save(); },
  slotNow() { const l = this.hotbar(); return l[this.sv.hbi]; },
  pickSlot(i) { const n = this.hotbar().length; this.sv.hbi = ((i % n) + n) % n; const b = this.bm; if (b) { b.rm = false; b.draft = null; b.key = ''; } this.g.sfx('uiMove', null, 0.7); this.g.ui.last.bmS = null; },
  // Put something into the hand: into the slot that is chosen.
  holdBrick(id, s = 0) { const l = this.hotbar(), i = this.sv.hbi; l[i] = [id, s, l[i][2] || 0]; if (this.bm) { this.bm.rm = false; this.bm.draft = null; this.bm.key = ''; } this.g.ui.last.bmS = null; },
  setShape(s) { const q = this.slotNow(); q[1] = s; if (this.bm) { this.bm.rm = false; this.bm.key = ''; } this.g.ui.last.bmS = null; },
  nextShape(d = 1) { const q = this.slotNow(), i = SHOW.indexOf(q[1]); this.setShape(SHOW[(i + d + SHOW.length) % SHOW.length]); this.g.sfx('uiMove', null, 0.7); },
  setBrush(i) { const b = this.bm; if (!b) return; b.brush = ((i % BRUSH.length) + BRUSH.length) % BRUSH.length; b.a = b.b = null; b.key = ''; b.draft = null; this.g.ui.last.bmS = null; },
  turnBrick() { const b = this.bm; if (b?.draft) b.draft.r = (b.draft.r + 1) & 3; else { const q = this.slotNow(); q[2] = ((q[2] || 0) + 1) & 3; } if (b) b.key = ''; this.g.sfx('uiMove', null, 0.7); this.g.ui.last.bmS = null; },

  /* ---------- where ---------- */
  // The square in front of the hero, one step up or down with the land; over a gap or the water the way goes on level with where they stand.
  frontCell(rm) {
    const h = this.g.hero, V = this.V, r = 2.15, x = Math.floor((h.x + Math.sin(h.yaw) * r) / 2), z = Math.floor((h.z + Math.cos(h.yaw) * r) / 2), l0 = Math.max(-1, Math.round(h.gy / 2)), full = (l) => l < V.base(x, z) || (V.at(x, l, z) && shapeOf(V.at(x, l, z)) !== FLOOR);
    if (rm) { let l = l0 + 2; while (l >= -1 && !V.at(x, l, z)) l--; return l < -1 ? null : { x, y: l, z }; } let l = l0; if (full(l)) { while (l <= TOPY && full(l)) l++; return { x, y: l, z }; } if (!full(l - 1) && l > -1) l--; return { x, y: l, z };
  },
  // What lies under a point of the screen: { x, y, z } of the square to build in, k: the block that was hit, th: a building.
  pickAt(px, py) {
    const g = this.g, c = g.e.cam, V = this.V, m = this.level.map; ray.set((px / view.w) * 2 - 1, 1 - (py / view.h) * 2, 0.5).unproject(c); org.copy(c.position); ray.sub(org).normalize(); const S = 0.16, at = (t) => [org.x + ray.x * t, org.y + ray.y * t, org.z + ray.z * t], hit = (p) => { const k = p[1] < TOPY * 2 + 2 ? V.solid(p[0], p[1], p[2]) : 0; return k || (p[1] <= Math.max(-0.02, m.heightAt(p[0], p[2])) ? -1 : 0); };
    let t = Math.max(0.5, (org.y - TOPY * 2 - 2) / Math.max(0.05, -ray.y)), k = 0; for (let i = 0; i < 620 && !k; i++) { t += S; k = hit(at(t)); } if (!k) return null; let a = t - S, b = t; for (let i = 0; i < 6; i++) { const u = (a + b) / 2, q = hit(at(u)); if (q) { b = u; k = q; } else a = u; } const p = at(a - 0.01), e = at(b);
    if (k < 0) { const x = Math.floor(e[0] / 2), z = Math.floor(e[2] / 2), l = Math.max(-1, V.base(x, z)), th = this.builtAt(e[0], e[2]), f = V.at(x, l, z); return { x, y: f && shapeOf(f) !== FLOOR ? V.open(x, z) : l, z, k: f ? keyOf(x, l, z) : 0, th, e }; }
    const x = xOf(k), y = yOf(k), z = zOf(k), s = shapeOf(V.m.get(k)); if (s === ROOF || s === FLOOR) return { x, y: y + 1, z, k, e }; let n = 1; // which side was touched?
    { let bd = -1e9; for (const q of V.boxes(x, y, z, V.m.get(k))) { const u = p[0] - x * 2, v = p[1] - y * 2, w = p[2] - z * 2, d = [[u - q[2], 3], [q[0] - u, 2], [v - q[5], 1], [w - q[3], 5], [q[1] - w, 4]]; if (e[0] - x * 2 < q[0] - 0.05 || e[0] - x * 2 > q[2] + 0.05 || e[2] - z * 2 < q[1] - 0.05 || e[2] - z * 2 > q[3] + 0.05) continue; for (const [o, i] of d) if (o > bd) { bd = o; n = i; } } }
    return { x: x + (n === 3 ? 1 : n === 2 ? -1 : 0), y: y + (n === 1 ? 1 : 0), z: z + (n === 5 ? 1 : n === 4 ? -1 : 0), k, e };
  },
  // A stroke stays on the level on which it began, whatever comes to lie under the finger on its way.
  slide(px, py) {
    const B = this.bm, a = B.a, c = this.g.e.cam, [y, i, j] = B.o; ray.set((px / view.w) * 2 - 1, 1 - (py / view.h) * 2, 0.5).unproject(c); org.copy(c.position); ray.sub(org).normalize(); if (ray.y > -0.05) return null; const t = (y - org.y) / ray.y, x = Math.floor((org.x + ray.x * t) / 2) + i, z = Math.floor((org.z + ray.z * t) / 2) + j; if (!B.take) return { x, y: a.y, z, k: 0 }; const l = a.k > 0 ? yOf(a.k) : a.y; return { x, y: l, z, k: this.V.at(x, l, z) ? keyOf(x, l, z) : 0 };
  },
  builtAt(x, z) { let b = null, bd = 1.3; for (const th of this.built.values()) { const d = Math.hypot(th.x - x, th.z - z); if (d < bd && !th.gone) { bd = d; b = th; } } return b; },

  /* ---------- what a stroke covers ---------- */
  // Which way something faces if it is laid now: stairs lead away from the hero, thin pieces lie across their view.
  facing(x, z, s, t) { const h = this.g.hero, u = x * 2 + 1 - h.x, v = z * 2 + 1 - h.z, w = Math.abs(u) > Math.abs(v) * 1.15 ? (u > 0 ? 1 : 3) : v > 0 ? 2 : 0; return s === STAIR ? (w + t) & 3 : SHAPES[s].thin ? (w + t) & 1 : 0; },
  // Squares between two corners for the chosen brush: a list of [x, y, z, code].
  stroke_(a, b) {
    const V = this.V, B = this.bm, [id, s, t = 0] = this.slotNow(), m = MAT[id].i, br = BRUSH[B.brush].id, out = [], c = (x, y, z, S = s, T) => out.push([x, y, z, codeOf(m, S, T ?? this.facing(x, z, S, t))]), sx = Math.sign(b.x - a.x) || 1, sz = Math.sign(b.z - a.z) || 1, cap = (n) => Math.min(n, 23); let X = Math.abs(b.x - a.x), Z = Math.abs(b.z - a.z); X = cap(X); Z = cap(Z);
    const roofAt = (x0, z0, x1, z1) => { let y = -9; for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let l = TOPY; l >= -1; l--) { const q = V.at(x, l, z); if (q && shapeOf(q) !== FLOOR && shapeOf(q) !== ROOF) { y = Math.max(y, l + 1); break; } } return y > -9 ? y : a.y; };
    if (br === 'one') { c(a.x, s === ROOF ? roofAt(a.x, a.z, a.x, a.z) : a.y, a.z); return out; }
    if (br === 'line' || br === 'wall') { const wide = X >= Z, n = wide ? X : Z, T = SHAPES[s].thin ? (wide ? 0 : 1) : undefined, H = br === 'wall' ? 2 : 1, y0 = s === ROOF ? roofAt(a.x, a.z, wide ? a.x + n * sx : a.x, wide ? a.z : a.z + n * sz) : a.y; for (let l = 0; l < H; l++) for (let i = 0; i <= n; i++) { const S = l && (s === DOOR || s === STAIR || s === SH.fence || s === FLOOR || s === SH.slab) ? SH.wall : s; c(wide ? a.x + i * sx : a.x, y0 + l, wide ? a.z : a.z + i * sz, S, T); } return out; }
    const x1 = a.x + X * sx, z1 = a.z + Z * sz, y0 = s === ROOF ? roofAt(a.x, a.z, x1, z1) : a.y; if (br === 'floor') { for (let j = 0; j <= Z; j++) for (let i = 0; i <= X; i++) c(a.x + i * sx, y0, a.z + j * sz); return out; }
    // a whole room: floor, walls two high with windows, and a door to the south
    const lx = Math.min(a.x, x1), hx = Math.max(a.x, x1), lz = Math.min(a.z, z1), hz = Math.max(a.z, z1), dx = (lx + hx) >> 1, W = s === CUBE ? CUBE : SH.wall; for (let z = lz; z <= hz; z++) for (let x = lx; x <= hx; x++) { const ex = x === lx || x === hx, ez = z === lz || z === hz; if (!ex && !ez) { c(x, a.y, z, FLOOR, 0); continue; } const T = ez && !ex ? 0 : ex && !ez ? 1 : 0; for (let l = 0; l < 2; l++) { const door = z === hz && x === dx && X > 1 && Z > 1, mid = ex !== ez && ((ez ? x - lx : z - lz) & 1) === 0 && !(z === hz && Math.abs(x - dx) < 2); c(x, a.y + l, z, l ? (door ? SH.wall : W) : door ? DOOR : mid && X > 1 && Z > 1 ? SH.window : W, T); } } return out;
  },
  // Trees and rocks where something is to be built, or a reason why it cannot be.
  spotBad(x, y, z, s, cut) {
    const V = this.V, h = this.g.hero, o = V.at(x, y, z), r0 = this.bm.draft ? 20 : 0; if (Math.abs(x * 2 + 1 - h.x) > REACH_ + 4 + r0 || Math.abs(z * 2 + 1 - h.z) > REACH_ + r0) return ['너무 멉니다. 가까이 다가가세요.', 'Too far away. Step closer.']; if (o && shapeOf(o) === FLOOR && y >= V.base(x, z)) { V.m.delete(keyOf(x, y, z)); const r = this.spotBad(x, y, z, s, cut); V.m.set(keyOf(x, y, z), o); return r; }
    const w = this.blockBad(x, y, z, s, true, cut); return w;
  },
  // Works out what would be built between the corners a and b.
  masonPlan(a, b) {
    const B = this.bm, V = this.V, D = B.draft, l = D ? this.draftCells(a) : this.stroke_(a, b), dry = D && DRAFTS[D.id].water && l.filter((q) => q[1] < 0).length < 6, cells = new Map(), cut = new Set(), need = {}; let why = dry ? ['물가에 서서 물 쪽을 보고 지으세요.', 'Stand on the shore and face the water.'] : null, bad = dry ? 1 : 0; for (const [x, y, z, c] of l) { if (V.at(x, y, z) === c) { if (!D) { bad++; why ||= ['이미 있는 블록입니다.', 'That block is already there.']; } continue; } const k = keyOf(x, y, z), w = y < -1 || y > TOPY ? ['더 높이는 쌓을 수 없습니다.', 'It cannot get any higher.'] : this.spotBad(x, y, z, shapeOf(c), cut); if (w) { bad++; if (!why || /^(이미|땅속)/.test(why[0])) why = w; continue; } cells.set(k, c); }
    // whatever hangs in the air falls away
    const ok = new Set(), q = [], stuck = (x, y, z) => { if (y <= V.base(x, z)) return true; for (const [i, j, n] of SIX) if (V.at(x + i, y + j, z + n) || (!j && V.base(x + i, z + n) > y)) return true; return false; }; for (const k of cells.keys()) if (stuck(xOf(k), yOf(k), zOf(k))) { ok.add(k); q.push(k); } while (q.length) { const k = q.pop(), x = xOf(k), y = yOf(k), z = zOf(k); for (const [i, j, n] of SIX) { if (y + j < -1 || y + j > TOPY) continue; const e = keyOf(x + i, y + j, z + n); if (cells.has(e) && !ok.has(e)) { ok.add(e); q.push(e); } } }
    for (const k of [...cells.keys()]) if (!ok.has(k)) { cells.delete(k); bad++; why ||= ['땅이나 다른 블록에 붙여서 놓으세요.', 'It has to touch the ground or another block.']; } for (const c of cells.values()) { const id = matOf(c).id; need[id] = (need[id] || 0) + 1; }
    const P = this.priceOf(need), whole = D || BRUSH[B.brush].id === 'room'; Object.assign(B, { cells, cut, need, price: P, why: cells.size && !(D && bad) ? (P.ok ? null : ['재료가 모자랍니다.', 'Not enough materials.']) : why || ['여기에는 놓을 수 없습니다.', 'It cannot go here.'], mode: !cells.size || (D && bad) ? 1 : P.ok ? 0 : 2, whole, bad });
  },
  // The cells of a plan around the square a, turned as chosen, with a footing down to the ground.
  draftCells(a) {
    const D = this.bm.draft, V = this.V, d = DRAFTS[D.id], P = draw(D.id, D.p), r = D.r, w = P.w, l = P.l, W = r & 1 ? l : w, H = r & 1 ? w : l, ox = a.x - (W >> 1), oz = a.z - (H >> 1), out = []; let y0 = -9; const T = (x, z) => (r === 0 ? [x, z] : r === 1 ? [l - 1 - z, x] : r === 2 ? [w - 1 - x, l - 1 - z] : [z, w - 1 - x]);
    if (!d.water) { for (const [x, y, z] of P.c) if (!y) { const [i, j] = T(x, z); y0 = Math.max(y0, V.base(ox + i, oz + j)); } } else y0 = Math.max(0, Math.round(this.g.hero.gy / 2)); y0 = Math.max(0, y0); D.y = y0; D.w = W; D.h = H; for (const [x, y, z, m, s, t] of P.c) { const [i, j] = T(x, z), X = ox + i, Z = oz + j, S = SH[s]; if (d.water && y0 + y < V.base(X, Z)) continue; out.push([X, y0 + y, Z, codeOf(MAT[m].i, S, S === STAIR ? (t + r) & 3 : SHAPES[S].thin ? (t + r) & 1 : 0)]); if (!y && !d.water) for (let q = Math.max(-1, V.base(X, Z)); q < y0; q++) if (!V.at(X, q, Z)) out.push([X, q, Z, codeOf(MAT[P.foot].i, CUBE)]); } return out;
  },

  /* ---------- doing it ---------- */
  // Everything planned is paid for and goes down one after the other, from the bottom up.
  layPlan() {
    const g = this.g, B = this.bm, h = g.hero; if (!B?.cells) return false; if (B.mode === 1 || !B.cells.size) { this.no_(B.why); return false; } let l = [...B.cells]; if (!B.price.ok) { if (B.whole) { this.no_(this.missing(B.price.miss)); return false; } const id = matOf(l[0][1]).id, [o, m] = this.stockOf(id), n = o + m; if (!n) { this.no_(this.missing(B.price.miss)); return false; } l = l.slice(0, n); g.toast([`재료가 모자라 ${n}개만 놓았습니다.`, `Only ${n} laid: not enough materials.`]); }
    const need = {}; for (const [, c] of l) { const id = matOf(c).id; need[id] = (need[id] || 0) + 1; } this.payBricks(need); for (const n of B.cut) if (!n.off) this.clearNode(n); const act = []; l.sort((a, b) => yOf(a[0]) - yOf(b[0])); for (const [k, c] of l) { const o = this.V.m.get(k) || 0; if (o) this.gotBrick(matOf(o).id); act.push([k, o, c]); } B.undo.push(act); if (B.undo.length > UNDO) B.undo.shift(); const one = l.length === 1; if (one) { const [k, c] = l[0]; this.brickOn(xOf(k), yOf(k), zOf(k), c); } else { for (const [k, c] of l) B.q.push([k, c]); B.qn = 0; B.qs = Math.max(1, Math.ceil(l.length / 46)); }
    const k0 = l[0][0], dx = xOf(k0) * 2 + 1 - h.x, dz = zOf(k0) * 2 + 1 - h.z; if (Math.hypot(dx, dz) > 0.8 && !input.x && !input.z) h.yawTo = Math.atan2(dx, dz); if (h.state === 'free' && !input.x && !input.z) h.play('PickUp', { speed: 3, from: 0.24, fade: 0.05, loop: false }); g.track('brick', l.length); B.key = ''; g.ui.last.bmS = null; if (B.draft) { g.gainXp(12 + Math.round(l.length / 6)); g.track('house', 1, B.draft.id); B.draft = null; } return true;
  },
  missing(m) { const l = Object.keys(m).map((r) => [r, m[r]]); return [`${l.map(([r, n]) => `${thingOf(r).n[0]} ${n}`).join(', ')} 더 필요합니다.`, `You need ${l.map(([r, n]) => `${n} more ${thingOf(r).n[1].toLowerCase()}`).join(', ')}.`]; },
  no_(w) { const g = this.g, B = this.bm; if (B && (B.noT || 0) > g.S.time) return; if (B) B.noT = g.S.time + 0.5; g.sfx('deny', null, 0.7); if (w) g.toast(w); },
  // A tree or rock that stands where something is to be built goes. It gives nothing: that is what axe and pick are for.
  clearNode(n) { const g = this.g; (this.sv.cut[n.c.cx + ',' + n.c.cz] ||= {})[n.id] = 99999; g.sfx(NODES[n.name]?.tool === 'axe' ? 'timber' : 'crumble', n, 0.6); g.combat.dust(n.x, n.y, n.z, 7, 1.2); if (NODES[n.name]?.kind === 'tree') for (let i = 0; i < 8; i++) this.leaf(n); this.level.hide(n); },
  // The next few of a long row.
  layNext() { const B = this.bm, g = this.g; if (!B?.q.length) return; for (let i = 0; i < B.qs && B.q.length; i++) { const [k, c] = B.q.shift(); if (this.V.m.get(k) === c) continue; const x = xOf(k), y = yOf(k), z = zOf(k); this.brickOn(x, y, z, c, true); if (!i && B.qn++ % 2 === 0) { g.sfx(SOUNDS[matOf(c).g] || 'place', { x: x * 2 + 1, z: z * 2 + 1 }, 0.5, 0.9 + Math.min(0.5, B.qn * 0.012)); g.combat.dust(x * 2 + 1, Math.max(0, y * 2), z * 2 + 1, 2, 0.8); } } if (!B.q.length) { g.sfx('place'); g.haptic(14); g.save(); } },
  flushBricks() { const B = this.bm; if (!B) return; while (B.q.length) { const [k, c] = B.q.shift(); if (this.V.m.get(k) !== c) this.brickOn(xOf(k), yOf(k), zOf(k), c, true); } },
  // Takes away what lies between two corners. Every block comes back whole.
  takeOff(a, b) {
    const g = this.g, B = this.bm, V = this.V, h = g.hero; this.flushBricks(); const l = this.takeCells(a, b); if (!l.length) { if (a.th && !a.th.gone) { this.takeDown(a.th); return true; } this.no_(['치울 블록이 없습니다.', 'There is no block to take away.']); return false; } if (Math.hypot(xOf(l[0]) * 2 + 1 - h.x, zOf(l[0]) * 2 + 1 - h.z) > REACH_ + 5) { this.no_(['너무 멉니다. 가까이 다가가세요.', 'Too far away. Step closer.']); return false; }
    const act = []; let n = 0; for (const k of l) { const c = V.m.get(k), quiet = n++ > 14; if (!c) continue; act.push([k, c, 0]); this.brickOff(xOf(k), yOf(k), zOf(k), quiet); this.gotBrick(matOf(c).id); } B.undo.push(act); if (B.undo.length > UNDO) B.undo.shift(); const M = matOf(act[0][1]); g.sfx(BREAKS[M.g] || 'crumble', { x: a.x * 2 + 1, z: a.z * 2 + 1 }, 0.6); g.haptic(10); B.key = ''; g.ui.last.bmS = null; if (h.state === 'free' && !input.x && !input.z) h.play('1H_Melee_Attack_Chop', { speed: 2.2, from: 0.25, fade: 0.04, loop: false }); return true;
  },
  takeCells(a, b) {
    const V = this.V, br = BRUSH[this.bm.brush].id, out = [], add = (x, y, z) => { if (V.at(x, y, z)) out.push(keyOf(x, y, z)); }, K = a.k > 0 ? { x: xOf(a.k), y: yOf(a.k), z: zOf(a.k) } : a; if (br === 'one') { add(K.x, K.y, K.z); return out; } const e = b.k > 0 ? { x: xOf(b.k), z: zOf(b.k) } : b, X = Math.min(23, Math.abs(e.x - K.x)), Z = Math.min(23, Math.abs(e.z - K.z)), sx = Math.sign(e.x - K.x) || 1, sz = Math.sign(e.z - K.z) || 1, H = br === 'wall' ? 2 : br === 'room' ? TOPY : 1;
    for (let l = 0; l < H; l++) { if (br === 'line' || br === 'wall') { const w = X >= Z; for (let i = 0; i <= (w ? X : Z); i++) add(w ? K.x + i * sx : K.x, K.y + l, w ? K.z : K.z + i * sz); } else for (let j = 0; j <= Z; j++) for (let i = 0; i <= X; i++) add(K.x + i * sx, K.y + l, K.z + j * sz); } return out;
  },
  undoBrick() {
    const g = this.g, B = this.bm, V = this.V; if (!B) return; this.flushBricks(); const act = B.undo.pop(); if (!act) { this.no_(['되돌릴 것이 없습니다.', 'Nothing to take back.']); return; } for (const [k, o, c] of act.reverse()) { const now = V.m.get(k) || 0; if (now !== c && (now || c)) continue; const x = xOf(k), y = yOf(k), z = zOf(k); if (c) { this.brickOff(x, y, z, true); this.gotBrick(matOf(c).id); } if (o) { const id = matOf(o).id; if (this.priceOf({ [id]: 1 }).ok) { this.payBricks({ [id]: 1 }); this.brickOn(x, y, z, o, true); } } } g.sfx('fold', null, 0.6); B.key = ''; g.ui.last.bmS = null; g.save();
  },

  /* ---------- fingers, mouse and buttons ---------- */
  masonDown(px, py, rm) { const B = this.bm; if (!B) return; const p = this.pickAt(px, py); if (!p) return; B.finger = true; B.take = rm || B.rm; B.a = B.b = p; B.last = null; B.moved = false; { const q = B.take && p.k > 0; B.o = [p.e[1], (q ? xOf(p.k) : p.x) - Math.floor(p.e[0] / 2), (q ? zOf(p.k) : p.z) - Math.floor(p.e[2] / 2)]; } if (B.draft && !rm) { B.at = p; B.key = ''; } const u = this.g.ui; if (u.hintNow === 'mason') u.hintT = Math.min(u.hintT, 0.3); this.masonShow(); },
  masonMove(px, py, hover) { const B = this.bm; if (!B) return; const p = !hover && B.a && (!B.draft || B.take) ? this.slide(px, py) : this.pickAt(px, py); if (!p) return; if (hover) { B.hover = p; B.hovT = 3; if (B.draft && !B.set) { B.at = p; } return; } if (!B.a) return; if (p.x !== B.b.x || p.z !== B.b.z || p.y !== B.b.y) { B.moved = true; if (B.draft && !B.take) { B.at = p; B.b = p; return; } if (BRUSH[B.brush].id === 'one') { if (!B.last) this.masonOne(B.a); this.masonOne(p); } B.b = p; } },
  // One more while the finger slides on.
  masonOne(p) { const B = this.bm, k = p.x + ',' + p.z + ',' + (B.take ? p.k : p.y); if (B.last === k) return; B.last = k; if (B.take) { if (p.k > 0) this.takeOff(p, p); return; } this.masonPlan(p, p); this.layPlan(); },
  masonUp() { const B = this.bm; if (!B?.finger) return; B.finger = false; const a = B.a, b = B.b; B.a = B.b = null; if (!a) return; if (B.draft && !B.take) { this.g.sfx('uiMove', null, 0.5); return; } if (BRUSH[B.brush].id === 'one' && B.last) return; if (B.take) { this.takeOff(a, b); B.take = false; return; } this.masonPlan(a, b); this.layPlan(); },
  masonCancel() { const B = this.bm; if (B) { B.finger = false; B.a = B.b = null; B.take = false; } },
  // The big button: builds in front of the hero, or where the mouse points.
  masonPress(rm) {
    const B = this.bm, g = this.g; if (!B) return; const at = B.hovT > 0 && input.device === 'key' ? B.hover : this.frontCell(rm); if (rm) { if (B.corner) { B.corner = null; return; } if (!at) { const h = g.hero, th = this.builtAt(h.x + Math.sin(h.yaw) * 1.8, h.z + Math.cos(h.yaw) * 1.8); if (th) this.takeDown(th); else this.no_(['치울 블록이 없습니다.', 'There is no block to take away.']); return; } const p = at.k === undefined ? { ...at, k: keyOf(at.x, at.y, at.z) } : at; const s = B.brush; B.brush = 0; this.takeOff(p, p); B.brush = s; return; }
    if (!at) return; if (B.draft) { this.masonPlan(B.at || this.draftAt(), null); this.layPlan(); return; } if (B.brush > 0) { if (!B.corner) { B.corner = at; g.sfx('uiMove'); return; } this.masonPlan(B.corner, at); B.corner = null; this.layPlan(); return; } this.masonPlan(at, at); B.fk = keyOf(at.x, at.y, at.z); this.layPlan();
  },
  // Where a plan stands until a finger moves it: in front of the hero.
  draftAt() { const h = this.g.hero, P = draw(this.bm.draft.id, this.bm.draft.p), d = Math.max(P.w, P.l) / 2 + (DRAFTS[this.bm.draft.id].water ? 0.1 : 1.4), u = Math.abs(Math.sin(h.yaw)) > Math.abs(Math.cos(h.yaw)) ? [Math.sign(Math.sin(h.yaw)), 0] : [0, Math.sign(Math.cos(h.yaw))]; return { x: Math.floor(h.x / 2 + u[0] * d), y: 0, z: Math.floor(h.z / 2 + u[1] * d) }; },
  startDraft(id, p = 0) { if (!this.bm && !this.masonOn()) return false; const B = this.bm, h = this.g.hero, s = Math.sin(h.yaw), c = Math.cos(h.yaw); B.draft = { id, p, r: Math.abs(s) > Math.abs(c) ? (s > 0 ? 1 : 3) : c > 0 ? 2 : 0 }; B.at = this.draftAt(); B.rm = false; B.key = ''; this.g.ui.last.bmS = null; this.g.sfx('page'); return true; },
  // Works out anew what is shown, if anything has changed.
  masonShow() {
    const B = this.bm, V = this.V, q = this.slotNow(), h = this.g.hero, key = input.device === 'key' && B.hovT > 0; let a, b, rm = B.rm; if (B.draft) a = b = B.at || (B.at = this.draftAt()); else if (B.finger) { a = B.a; b = B.b; rm = B.take; } else { b = key ? B.hover : this.frontCell(rm); a = B.corner || b; } B.shown = b; if (!a || !b) { B.ghost.set(null, ''); B.mode = 1; B.cells = null; return; }
    const k = [a.x, a.y, a.z, b.x, b.y, b.z, rm ? 'r' + (b.k || 0) + (a.k || 0) : '', B.brush, q.join(), B.draft ? [B.draft.id, B.draft.p, B.draft.r].join() : SHAPES[q[1]].turn ? this.facing(a.x, a.z, q[1], q[2] || 0) : '', this.level.bv.stamp, h.x >> 1, h.z >> 1, B.st || 0].join(); if (k === B.key) return; B.key = k; if (rm) { const A = a.k === undefined ? { ...a, k: keyOf(a.x, a.y, a.z) } : a, C = b.k === undefined ? { ...b, k: keyOf(b.x, b.y, b.z) } : b, l = this.takeCells(A, C), c = new Map(l.map((i) => [i, V.m.get(i)])); B.cells = c; B.mode = 3; B.need = {}; B.price = null; B.why = null; B.ghost.set(c, 'r' + k); return; } this.masonPlan(a, b); B.ghost.set(B.cells.size ? B.cells : new Map((B.draft ? this.draftCells(a) : this.stroke_(a, b)).filter(([x, y, z]) => y >= -1 && y <= TOPY && !V.at(x, y, z)).map(([x, y, z, c]) => [keyOf(x, y, z), c])), k);
  },
  // A plan is looked at from farther off, and between it and the hero. An arrow lies before its door.
  view_() {
    const B = this.bm, g = this.g, D = B.draft, h = g.hero; if (!D || !B.at || !D.w) { g.camZoom = 1.14; if (B.cam) { g.camAt = null; B.cam = false; } return; } const x = (B.at.x - (D.w >> 1) + D.w / 2) * 2, z = (B.at.z - (D.h >> 1) + D.h / 2) * 2, [i, j] = [[0, 1], [-1, 0], [0, -1], [1, 0]][D.r], y = D.y * 2, H = draw(D.id, D.p).h; g.camZoom = Math.min(1.75, 1.05 + Math.max(D.w, D.h) * 0.045 + H * 0.02); if (!B.finger || !B.cam) { const k = 0.72; g.camAt = { x: h.x + (x - h.x) * k, z: h.z + (z - h.z) * k - H * 0.35, y: Math.max(0, y), k: 0.8 }; B.cam = true; } if (!DRAFTS[D.id].water) g.decals.put(D_.arrow, x + i * (D.w + 1.5), y, z + j * (D.h + 1.5), Math.atan2(i, j), 1.2, 1.5, (B.t * 2) % 1, B.mode ? 0xff8a5a : 0xffe08a, 0.9);
  },
  // Every frame while building.
  mason(dt) {
    const B = this.bm, g = this.g, h = g.hero; if (!B) return; B.t += dt; B.hovT = (B.hovT || 0) - dt; if (h.state === 'dead' || g.boss || g.lock) { this.masonOff(true); return; } const hp = g.S.heroes[h.id].hp; if (this.foeNear(h) && (hp < B.hp - 0.5 || h.struck > g.S.time - 0.2)) { this.masonOff(true); g.toast(['공격받아 짓기를 멈췄습니다!', 'You are under attack: building stops!'], 'skull'); return; } B.hp = hp;
    this.view_(); this.layNext(); if (B.t > 0.25) { B.t = 0; let s = 0; const q = B.draft ? null : this.slotNow(); if (q) { const [o, m] = this.stockOf(q[0]); s = o * 1000 + m; } else if (B.need) { const m = this.priceOf(B.need).miss; for (const r in m) s += r + m[r]; } B.st = s; } this.masonShow(); // held down while walking: one after the other
    if (input.held.attack && !B.finger && !B.brush && !B.draft && B.shown && !(input.device === 'key' && B.hovT > 0)) { const k = keyOf(B.shown.x, B.shown.y, B.shown.z); if (B.fk && k !== B.fk && B.mode === 0 && (input.x || input.z) && !(xOf(B.fk) === B.shown.x && zOf(B.fk) === B.shown.z)) { B.fk = k; this.masonPlan(B.shown, B.shown); this.layPlan(); } } else B.fk = 0;
  },
});
const SIX = [[0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]], SOUNDS = { nature: 'dig', wood: 'place', stone: 'thud', brick: 'thud', roof: 'thud', cloth: 'page', light: 'ting', metal: 'clank' }, BREAKS = { nature: 'crumble', wood: 'crate', stone: 'crumble', brick: 'crumble', roof: 'crumble', cloth: 'page', metal: 'clank', light: 'ting' };
