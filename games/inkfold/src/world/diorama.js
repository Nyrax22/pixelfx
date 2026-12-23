// The little diorama behind the title. It opens like a pop-up book.
import { GameMap, N_ } from './map.js';
import { noise2, TAU } from '../core/math.js';

const SET = { tree: ['ptree_a', 'ptree_b', 'ptree_c', 'puff_a', 'puff_b', 'puff_c'], small: ['puff_bush', 'bush', 'bush_b', 'flower_p', 'flower_r', 'flower_y', 'fern'], rock: ['rock_a', 'rock_b', 'rock_c'], shore: ['reed_a', 'reed_b'] };
const at = (m, x, z) => { const i = Math.floor((x + 2) * 4), j = Math.floor((z + 2) * 4); return i < 0 || j < 0 || i >= m.cw || j >= m.ch ? -1 : j * m.cw + i; };
// Is there open, level ground around (x, z)? All in tiles.
function open(m, x, z, r = 0.6, path = 1.2) {
  const k = at(m, x, z); if (k < 0 || m.lv[k] < 0 || m.pathF[k] > -path || m.stoneF[k] > -0.8 || m.inkF[k] > -1.1 || m.rampId[k] || m.deck[k]) return false; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = at(m, x + Math.cos(a) * r, z + Math.sin(a) * r); if (q < 0 || m.lv[q] !== m.lv[k] || m.rampId[q] || m.deck[q]) return false; }
  for (const c of m.keep) if (Math.hypot(c[0] - x * 2, c[1] - z * 2) < c[2]) return false; for (const e of m.ents) { if (e.type === 'trig' || e.type === 'deco') continue; const w = e.type === 'exit' ? 5 : e.type === 'arena' ? (e.r || 6) * 2 + 1 : e.type === 'enemy' ? 2 : 3; if (Math.hypot(e.x - x * 2, e.z - z * 2) < w) return false; } return true;
}
// Scatter trees, plants and rocks. zones = [[x, z, radius], ...] get thick woods; o.tree / small / rock are densities.
function dress(m, o = {}) {
  const S = SET, r = m.r, add = (n, x, z, gap, s, e) => { for (const p of m.props) if ((p.x - x * 2) ** 2 + (p.z - z * 2) ** 2 < (gap + (p.gap || 0)) ** 2) return; m.prop(n, x, z, { r: r() * TAU, s, gap, ...e }); }; const zones = o.zones || [], tree = o.tree ?? 0.5, sd = m.seed;
  for (const p of m.props) p.gap ??= /^(home|tavern|church|castle|blacksmith|market|barr|crypt|mill|wind|water|mine|lumber|archery|tower|ruin)/.test(p.name) ? 4.5 : 1.2;
  for (let z = 0.6; z < m.h - 0.4; z += 1.15) for (let x = 0.6; x < m.w - 0.4; x += 1.15) { const px = x + r.range(-0.45, 0.45), pz = z + r.range(-0.45, 0.45); let d = (noise2(px * 0.16, pz * 0.16, sd + 50) - 0.52) * 2.4 * tree; const e = Math.min(px, pz, m.w - px, m.h - pz); if (e < 2.2) d += (o.edge ?? 0.75) * (1 - e / 2.6); for (const q of zones) { const f = 1 - Math.hypot(px - q[0], pz - q[1]) / q[2]; if (f > 0) d += 0.35 + f * 0.9; } if (r() > d) continue; if (open(m, px, pz, 0.62, 1.7)) add(r.pick(S.tree), px, pz, 1.7, r.range(0.85, 1.28) * (o.ts || 1)); }
  const sm = o.small ?? 0.13; if (sm) for (let z = 0.5; z < m.h; z += 0.95) for (let x = 0.5; x < m.w; x += 0.95) { const px = x + r.range(-0.4, 0.4), pz = z + r.range(-0.4, 0.4), n = noise2(px * 0.3, pz * 0.3, sd + 80); if (r() > sm * (0.4 + n * 1.5)) continue; if (open(m, px, pz, 0.45, 0.35)) add(r.pick(S.small), px, pz, 0.9, r.range(0.8, 1.2)); }
  const rk = o.rock ?? 0.04; for (let z = 0.5; z < m.h; z += 1.2) for (let x = 0.5; x < m.w; x += 1.2) if (r() < rk) { const px = x + r.range(-0.4, 0.4), pz = z + r.range(-0.4, 0.4); if (open(m, px, pz, 0.5, 0.9)) add(r.pick(S.rock), px, pz, 1.5, r.range(0.6, 1.15)); }
  if (S.shore.length) for (let z = 0.5; z < m.h; z += 0.7) for (let x = 0.5; x < m.w; x += 0.7) { const px = x + r.range(-0.3, 0.3), pz = z + r.range(-0.3, 0.3), k = at(m, px, pz); if (k < 0 || m.lv[k] !== 0 || m.pathF[k] > -1 || m.deck[k] || r() > (o.shore ?? 0.32)) continue; let wet = false, dry = true; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = at(m, px + Math.cos(a) * 0.9, pz + Math.sin(a) * 0.9), q2 = at(m, px + Math.cos(a) * 0.35, pz + Math.sin(a) * 0.35); if (q >= 0 && m.lv[q] === -1) wet = true; if (q2 < 0 || m.lv[q2] !== 0 || m.deck[q2] || m.rampId[q2]) dry = false; } if (wet && dry) add(r.pick(S.shore), px, pz, 0.8, r.range(0.8, 1.2), { col: 0 }); } return m;
}

export function titleMap() {
  const m = new GameMap('title', 40, 26, { theme: 'dawn', seed: 77 }); m.level = 1; m.noTravel = true;
  m.blob(9, 5, 9, 5.4, 1); m.blob(7, 4, 5, 3, 2); m.blob(31, 6, 8, 5.5, 1); m.blob(34, 4.5, 4.4, 2.8, 2); m.river([[21, -2], [20, 5], [23, 11], [19, 17], [21, 28]], 3); m.bridge(18, 14.6, 7, 2.2, 0); m.ramp(12, 9, 2.6, 3, N_, 0); m.ramp(27, 10, 2.6, 3, N_, 0);
  m.path([[-1, 17], [8, 16], [16, 15.7], [26, 15.7], [34, 17], [42, 16]], 1.7); m.path([[13.300, 16], [13.300, 12]], 1.3); m.path([[28.300, 15.700], [28.300, 13]], 1.3);
  m.prop('windmill', 9.500, 5.500, { s: 0.82, r: 0.25 }); m.ent('deco', 9.500, 5.500, { model: 'windmill.fan', r: 0.25, s: 0.82, y0: 7.66 * 0.82, z0: 2.66 * 0.82, spin: 0.7 }); m.prop('home_a_red', 29.500, 5.500, { s: 0.8, r: -0.3 }); m.prop('home_b', 34, 11.500, { s: 0.8, r: -0.5 }); m.prop('home_a_yellow', 5, 12.500, { s: 0.8, r: 0.4 }); m.prop('well', 25.500, 19, { s: 0.8 }); m.prop('sign', 16, 17.300, { s: 0.85, r: 0.3 });
  m.ent('chest', 35, 4.500, { r: -0.3 }); m.ent('npc', 15.700, 14.400, { id_: 'galpi', r: 0.3 }); for (const [w, x, z, r] of [['sera', 16.000, 18.500, -0.4], ['mori', 13.300, 18, 0.35], ['bram', 17.400, 15.300, -0.35]]) m.ent('npc', x, z, { id_: w, r, still: 1 });
  m.mark('start', 15.500, 16.600); m.clear(15.500, 17, 5); m.ent('enemy', 24.500, 12, { kind: 'slime', n: 2 }); return dress(m, { tree: 0.7, small: 0.2, zones: [[38, 20, 6], [2, 6, 3]] }).build();
}
