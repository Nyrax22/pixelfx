// Helpers for authoring maps and scenes.
import { GameMap, N_, E_, S_, W_, VOID } from '../world/map.js';
import { noise2, TAU } from '../core/math.js';
import { rollItem } from '../data/items.js';
export { GameMap, N_, E_, S_, W_, rollItem };

// One line of dialogue.
export const L = (w, ko, en, o) => ({ w, t: [ko, en], ...o });
export const gear = (lv, r, o = {}) => (g) => rollItem(lv, { r, cls: g.classes(), ...o });
export const F = (k) => (g) => !!g.S.flags[k];
export const notF = (k) => (g) => !g.S.flags[k];

// A spoken remark when the hero walks past, once. A quest item lying around until it is picked up.
export const say = (m, x, z, r, lines, o = {}) => m.ent('trig', x, z, { r, need: (g) => !g.flat && !g.inCombat, ...o, run: function* (g) { yield* g.talk(typeof lines === 'function' ? lines(g) : lines); o.then?.(g); } });
export const pick = (m, quest, q, n, x, z, qf) => m.ent('drop', x, z, { id: q + n, q, qf, fix: 1, a: 0, if: (g) => g.S.quests[quest]?.st === 1 && !g.S.flags[q + n], onTake: (g) => { g.S.flags[q + n] = 1; } });
// A brass seal that puts the boxes around it back where they started.
export const reset = (m, x, z, r = 12) => m.ent('sign', x, z, { id: 'reset' + Math.round(x), model: 'plate', s: 0.55, flat: 1, verb: ['상자 되돌리기', 'Reset crates'], useR: 1.6, use: (g, q) => { g.sfx('plate', q); for (const b of g.things) if (b.isBlock && Math.hypot(b.x - q.x, b.z - q.z) < r * 2) b.home(); g.level.navBlock2 = g.level.navBlock3 = null; } });
// A gate that fills a corridor `w` tiles wide: walls (or boulders) close the gaps beside it.
export function door(m, x, z, o = {}) {
  const w = o.w ?? 4, s = o.s ?? 1, r = o.r || 0, side = o.side || 'wall_half', dx = Math.cos(r), dz = -Math.sin(r), half = 1.04 * s; m.ent('gate', x, z, { ...o, s, w: undefined, side: undefined });
  if (side === 'rock') { for (let d = half + 0.36; d < w / 2 + 0.5; d += 0.62) for (const q of [1, -1]) m.prop(m.r.pick(['rock_d', 'rock_b']), x + dx * d * q, z + dz * d * q, { r: m.r() * 6, s: m.r.range(1, 1.25), sy: 1.7, col: 0.85, tint: o.tint }); return m; }
  const n = Math.max(0, Math.round(w / 2 - s)); for (let i = 0; i < n; i++) { const a = -(w / 2) + i, b = w / 2 - 1 - i; for (const q of [a, b]) m.prop(side, x + dx * q, z + dz * q, { r }); } return m;
}
// Loot tables for chests: gold and a chance of gear fit for the place.
export const loot = (lv, r, o = {}) => ({ gold: Math.round((30 + lv * 14) * (1 + r * 0.6)), item: gear(lv, r, o.k ? { k: o.k } : {}), ...o });

const SETS = {
  meadow: { tree: ['ptree_a', 'ptree_b', 'ptree_c', 'puff_a', 'puff_b', 'puff_c'], small: ['puff_bush', 'bush', 'bush_b', 'flower_p', 'flower_r', 'flower_y', 'fern'], rock: ['rock_a', 'rock_b', 'rock_c'], shore: ['reed_a', 'reed_b'] },
  hub: { tree: ['ptree_a', 'puff_a', 'puff_b', 'puff_c', 'tree_round'], small: ['puff_bush', 'flower_p', 'flower_r', 'flower_y', 'bush'], rock: ['rock_a', 'rock_c'], shore: ['reed_a', 'reed_b'] },
  grove: { tree: ['ptree_a', 'ptree_b', 'ptree_b', 'puff_a', 'puff_b', 'fir', 'pine'], small: ['fern', 'fern', 'mushroom_r', 'mushroom_t', 'bush', 'bush_b', 'stump', 'log'], rock: ['rock_a', 'rock_d', 'rock_e'], shore: ['reed_a', 'reed_b'] },
  grave: { tree: ['dead_tree_l', 'dead_tree_m', 'dead_tree_s', 'maple_l', 'maple_m'], small: ['pumpkin', 'pumpkin_small', 'pumpkin_jack', 'skull_candle', 'bone_a', 'bone_b', 'grave_wood_b', 'grave_broken'], rock: ['rock_d', 'rock_e'], shore: ['reed_a'] },
  peak: { tree: ['ptree_b', 'ptree_a', 'fir', 'pine', 'dead_tree_s'], small: ['stump', 'log', 'bush'], rock: ['rock_a', 'rock_b', 'rock_c', 'rock_d', 'rock_e'], shore: [] },
  gate: { tree: ['dead_tree_l', 'dead_tree_m', 'maple_m', 'maple_s', 'dead_tree_s'], small: ['stump', 'bone_a', 'skull', 'barrier_half'], rock: ['rock_b', 'rock_d', 'rock_e'], shore: ['reed_a'] },
};
const at = (m, x, z) => { const i = Math.floor((x + 2) * 4), j = Math.floor((z + 2) * 4); return i < 0 || j < 0 || i >= m.cw || j >= m.ch ? -1 : j * m.cw + i; };
// Is there open, level ground around (x, z)? All in tiles.
export function open(m, x, z, r = 0.6, path = 1.2) {
  const k = at(m, x, z); if (k < 0 || m.lv[k] < 0 || m.pathF[k] > -path || m.stoneF[k] > -0.8 || m.inkF[k] > -1.1 || m.rampId[k] || m.deck[k]) return false; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = at(m, x + Math.cos(a) * r, z + Math.sin(a) * r); if (q < 0 || m.lv[q] !== m.lv[k] || m.rampId[q] || m.deck[q]) return false; }
  for (const c of m.keep) if (Math.hypot(c[0] - x * 2, c[1] - z * 2) < c[2]) return false; for (const e of m.ents) { if (e.type === 'trig' || e.type === 'deco') continue; const w = e.type === 'exit' ? 5 : e.type === 'arena' ? (e.r || 6) * 2 + 1 : e.type === 'enemy' ? 2 : 3; if (Math.hypot(e.x - x * 2, e.z - z * 2) < w) return false; } return true;
}
// Scatter trees, plants and rocks. zones = [[x, z, radius], ...] get thick woods; o.tree / small / rock are densities.
export function dress(m, set, o = {}) {
  const S = SETS[set], r = m.r, add = (n, x, z, gap, s, e) => { for (const p of m.props) if ((p.x - x * 2) ** 2 + (p.z - z * 2) ** 2 < (gap + (p.gap || 0)) ** 2) return; m.prop(n, x, z, { r: r() * TAU, s, gap, ...e }); }; const zones = o.zones || [], tree = o.tree ?? 0.5, sd = m.seed;
  for (const p of m.props) p.gap ??= /^(home|tavern|church|castle|blacksmith|market|barr|crypt|mill|wind|water|mine|lumber|archery|tower|ruin)/.test(p.name) ? 4.5 : 1.2;
  for (let z = 0.6; z < m.h - 0.4; z += 1.15) for (let x = 0.6; x < m.w - 0.4; x += 1.15) { const px = x + r.range(-0.45, 0.45), pz = z + r.range(-0.45, 0.45); let d = (noise2(px * 0.16, pz * 0.16, sd + 50) - 0.52) * 2.4 * tree; const e = Math.min(px, pz, m.w - px, m.h - pz); if (e < 2.2) d += (o.edge ?? 0.75) * (1 - e / 2.6); for (const q of zones) { const f = 1 - Math.hypot(px - q[0], pz - q[1]) / q[2]; if (f > 0) d += 0.35 + f * 0.9; } if (r() > d) continue; if (open(m, px, pz, 0.62, 1.7)) add(r.pick(S.tree), px, pz, 1.7, r.range(0.85, 1.28) * (o.ts || 1)); }
  const sm = o.small ?? 0.13; if (sm) for (let z = 0.5; z < m.h; z += 0.95) for (let x = 0.5; x < m.w; x += 0.95) { const px = x + r.range(-0.4, 0.4), pz = z + r.range(-0.4, 0.4), n = noise2(px * 0.3, pz * 0.3, sd + 80); if (r() > sm * (0.4 + n * 1.5)) continue; if (open(m, px, pz, 0.45, 0.35)) add(r.pick(S.small), px, pz, 0.9, r.range(0.8, 1.2)); }
  const rk = o.rock ?? 0.04; for (let z = 0.5; z < m.h; z += 1.2) for (let x = 0.5; x < m.w; x += 1.2) if (r() < rk) { const px = x + r.range(-0.4, 0.4), pz = z + r.range(-0.4, 0.4); if (open(m, px, pz, 0.5, 0.9)) add(r.pick(S.rock), px, pz, 1.5, r.range(0.6, 1.15)); }
  if (S.shore.length) for (let z = 0.5; z < m.h; z += 0.7) for (let x = 0.5; x < m.w; x += 0.7) { const px = x + r.range(-0.3, 0.3), pz = z + r.range(-0.3, 0.3), k = at(m, px, pz); if (k < 0 || m.lv[k] !== 0 || m.pathF[k] > -1 || m.deck[k] || r() > (o.shore ?? 0.32)) continue; let wet = false, dry = true; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = at(m, px + Math.cos(a) * 0.9, pz + Math.sin(a) * 0.9), q2 = at(m, px + Math.cos(a) * 0.35, pz + Math.sin(a) * 0.35); if (q >= 0 && m.lv[q] === -1) wet = true; if (q2 < 0 || m.lv[q2] !== 0 || m.deck[q2] || m.rampId[q2]) dry = false; } if (wet && dry) add(r.pick(S.shore), px, pz, 0.8, r.range(0.8, 1.2), { col: 0 }); } return m;
}
// A line of fence pieces between two points.
export function fence(m, x0, z0, x1, z1, name = 'fence_wood', len = 2, o = {}) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(d / len)), a = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; if (o.gap && Math.abs(t - o.gap[0]) < o.gap[1]) continue; m.prop(name, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, { r: a, ...o }); } return m; }

/* ---- dungeons: floors on nothing, walls put up along the edges ---- */
export class Dungeon extends GameMap {
  constructor(id, w, h, o) { super(id, w, h, { fill: VOID, soft: 1, wob: 0, ...o }); this.dungeon = true; }
  // Room corners sit on even tiles so that wall pieces fit.
  room(x, z, w, h, o = {}) { this.land(x, z, w, h, o.lv || 0); this.stone(x - 1, z - 1, w + 2, h + 2); if (o.carpet) { const [a, b, c, d] = o.carpet === true ? [x + w / 2 - 1, z + 1, 2, h - 2] : o.carpet; this.each(a, b, a + c, b + d, (k, tx, tz) => { const q = Math.min(tx - a, a + c - tx, tz - b, b + d - tz) * 2; if (q > 0) { this.pathF[k] = Math.max(this.pathF[k], q); this.stoneF[k] = -4; } }); } return this; }
  walls(o = {}) {
    const r = this.r, solid = (x, z) => { const k = at(this, x, z); return k < 0 || (this.lv[k] === VOID && !this.pit?.[k]); }, kinds = o.kinds || ['wall', 'wall', 'wall', 'wall_crack', 'wall_pillar', 'wall_shelf', 'wall_window']; const skip = (x, z) => (o.skip || []).some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.9);
    for (let z = 0; z <= this.h; z += 2) for (let x = 0; x < this.w; x += 2) { const c = [x + 1, z], f = !solid(x + 1, z + 0.3), b = solid(x + 1, z - 0.3); if (f && b && !skip(...c)) { const n = r.pick(kinds); this.prop(n, x + 1, z - 0.12, { r: 0, tint: o.tint }); if (r() < (o.torch ?? 0.22)) { this.prop('torch_wall', x + 1, z + 0.18, { col: 0, y: this.hAt(x + 1, z + 0.4) + 1.7 }); this.ent('deco', x + 1, z + 0.32, { fx: 'fire', h: 2.75, s: 0.5, wall: 1 }); this.light(x + 1, z + 0.9, o.lcol ?? 0xff9a4a, o.lr ?? 10); } else if (r() < (o.banner ?? 0.1)) this.prop(r.pick(o.banners || ['banner_red', 'banner_shield']), x + 1, z + 0.16, { col: 0, y: this.hAt(x + 1, z + 0.4) + 0.2 }); } }
    for (let x = 0; x <= this.w; x += 2) for (let z = 0; z < this.h; z += 2) for (const s of [1, -1]) { const f = !solid(x + 0.3 * s, z + 1), b = solid(x - 0.3 * s, z + 1); if (f && b && !skip(x, z + 1)) this.prop('wall', x - 0.12 * s, z + 1, { r: Math.PI / 2, tint: o.tint }); } return this;
  }
  hAt(x, z) { const k = at(this, x, z); return k < 0 ? 0 : Math.max(0, this.lv[k]) * 2; }
}

// A cave: round rooms cut out of rock, with boulders heaped along the walls.
export function crust(m, o = {}) {
  const big = o.big || ['rock_b', 'rock_d', 'rock_a'], low = o.low || ['rock_c', 'rock_e'], r = m.r, floor = (x, z) => { const k = at(m, x, z); return k >= 0 && m.lv[k] >= 0; }, rock = (x, z) => { const k = at(m, x, z); return k < 0 || (m.lv[k] === VOID && !m.pit?.[k]); }, put = [];
  for (let z = -1.4; z < m.h + 1.4; z += 0.8) for (let x = -1.4; x < m.w + 1.4; x += 0.8) {
    const px = x + r.range(-0.22, 0.22), pz = z + r.range(-0.22, 0.22); if (!rock(px, pz)) continue; let near = 9, south = false; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; for (let d = 0.4; d < 2.3; d += 0.35) if (!rock(px + Math.cos(a) * d, pz + Math.sin(a) * d)) { if (d < near) { near = d; south = Math.sin(a) > 0.2; } break; } } if (near > 2.2) continue;
    const face = south && floor(px, pz + near + 0.6), s = face ? r.range(1.5, 2.3) * (near > 1.1 ? 1.25 : 1) : near < 0.7 ? r.range(0.7, 1) : r.range(1, 1.5), gap = s * 0.72; if (put.some((q) => (q[0] - px) ** 2 + (q[1] - pz) ** 2 < (gap * 0.62 + q[2] * 0.62) ** 2)) continue; put.push([px, pz, gap]);
    m.prop(r() < (o.ice ?? 0) && face ? 'ice_spike' : r.pick(face ? big : low), px, pz, { r: r() * TAU, s, sy: face ? r.range(1.2, 1.9) : 0.9, col: 0, y: -1.1, tint: o.tint });
  } return m;
}
