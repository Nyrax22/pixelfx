// What the island sounds like: the ground under the feet, blocks by what they are made of, and small voices of the land that lead somewhere.
import { Isle } from './isle.js';
import { matOf } from './voxel.js';
import { CU } from './mesh.js';
import { TAU } from '../core/math.js';
import { F } from '../gfx/fx.js';
const R = Math.random;
const OWN = { turf: 'moss', moss: 'moss', leaf: 'leaf', leaf_d: 'leaf', leaf_a: 'leaf', hay: 'leaf', thatch: 'leaf', snow: 'snow', sand: 'sand', sand_r: 'sand', ice: 'glass', tile_c: 'tile', tile_w: 'tile', tile_g: 'tile', lamp_m: 'metal', lamp: 'wood', lamp_s: 'stone' };
const KIND = { nature: 'dirt', wood: 'wood', stone: 'stone', brick: 'brick', roof: 'tile', cloth: 'cloth', light: 'glass', metal: 'metal' };
const LAY = { moss: 'leaf' }, BRK = { wood: 'wood', stone: 'stone', brick: 'stone', tile: 'stone', dirt: 'dirt', moss: 'dirt', glass: 'glass', metal: 'metal' }, STRIKE = { wood: 'chop', stone: 'mine', brick: 'mine', tile: 'mine', metal: 'clank' }, STEP = { wood: 'wood', stone: 'stone', brick: 'stone', tile: 'stone', dirt: 'dirt', moss: 'grass', leaf: 'leaf', sand: 'sand', snow: 'snow', cloth: 'soft', glass: 'stone', metal: 'metal' };
export const stuff = (M) => OWN[M.id] || KIND[M.g] || 'stone';
export const laid = (M) => { const k = stuff(M); return 'lay_' + (LAY[k] || k); };
export const broke = (M) => { const k = stuff(M); return BRK[k] ? 'brk_' + BRK[k] : 'lay_' + (LAY[k] || k); };
export const struck = (M) => STRIKE[stuff(M)] || laid(M);
const LAND = ['st_grass', 'st_leaf', 'st_dirt', 'st_snow', 'st_dirt', 'st_stone'];
// Voices by the hush of the place: [name, how often, loudness, far?]
const DAY_ = [['n_bird', 6, 1], ['n_bird', 3, 0.7], ['n_twig', 0.6, 0.7], ['n_leaves', 1.6, 0.8]], VOICES = {
  field: DAY_, wood: [['n_bird', 6, 1], ['n_peck', 2.2, 1], ['n_twig', 1.2, 0.8], ['n_leaves', 2.4, 1]], sea: [['n_gull', 5, 1], ['n_leaves', 0.7, 0.5]], night: [['v_hoot', 1.4, 0.34], ['n_twig', 1.6, 0.8], ['n_leaves', 1.4, 0.7]],
  wind: [['n_leaves', 2, 0.7], ['n_twig', 0.5, 0.5]], castle: [['n_drip', 2, 0.8], ['n_leaves', 0.6, 0.4]], rain: [['n_drip', 3, 0.8], ['v_croak', 0.8, 0.22]],
};
Object.assign(Isle.prototype, {
  // The sound of a foot at this place.
  footing(a) {
    const L = this.level, M = L.map, V = this.V, x = a.x, z = a.z, y = a.gy + a.air; if (a.wet || y < -0.12) return 'st_wet';
    if (V?.some(x, z, 1)) { const i = x >> 1, k = z >> 1; for (let l = Math.floor((y + 0.4) / 2); l >= -1; l--) { const c = V.at(i, l, k); if (!c) continue; const t = l * 2 + V.top(i, l, k, c, x - i * 2, z - k * 2); if (t > -9 && t < y + 0.3 && t > y - 0.45) return 'st_' + STEP[stuff(matOf(c))]; } }
    const n = this.W.near[Math.floor(z / CU) * this.W.nc + Math.floor(x / CU)]; for (const d of n?.deck || []) if (x > d.x * 2 - 0.2 && x < (d.x + d.w) * 2 + 0.2 && z > d.z * 2 - 0.2 && z < (d.z + d.h) * 2 + 0.2) return 'st_wood';
    const b = this.W.biome(x / 2, z / 2); if (M.sample(M.stoneF, x, z) > 0) return 'st_stone'; if (M.sample(M.shore, x, z) > -1.7 && b !== 3) return 'st_sand'; if (M.sample(M.pathF, x, z) > 0) return b === 5 ? 'st_stone' : b === 3 ? 'st_snow' : 'st_dirt'; return LAND[b];
  },
  // Now and then something calls, never on top of a fight.
  hark(dt) {
    const g = this.g, h = g.hero; if ((this.harkT ??= 4) > 0) { this.harkT -= dt; return; } this.harkT = 5 + R() * 8; if (g.inCombat || g.boss || this.waves?.length || h.state === 'dead') return;
    if (this.flock && R() < 0.45 && this.flock.n-- > 0) { this.harkT = 1.6 + R() * 2.4; g.sfx(this.flock.k, this.flock, this.flock.v * (this.level.bv.room ? 0.45 : 1), this.flock.r); return; }
    const air = this.air(), l = VOICES[this.night && /sea|field|wood|castle/.test(air) ? 'night' : air] || DAY_; let s = 0; for (const q of l) s += q[1]; let u = R() * s, q = l[0]; for (const c of l) { u -= c[1]; if (u <= 0) { q = c; break; } } const a = R() * TAU, d = 9 + R() * 9; this.flock = { k: q[0], v: q[2], n: /bird|gull|hoot/.test(q[0]) ? 2 : 0, r: 0.94 + R() * 0.12, x: h.x + Math.cos(a) * d, z: h.z + Math.sin(a) * d }; g.sfx(q[0], this.flock, q[2] * (this.level.bv.room ? 0.45 : 1), this.flock.r);
  },
  // An insect that sings can be found by ear: louder the nearer, silent once it is startled.
  sing(b, dt) {
    if (b.id !== 'cicada' && b.id !== 'cricket' && b.id !== 'hopper') return; if ((b.st = (b.st ?? R() * 2) - dt) > 0) return; const g = this.g, h = g.hero, d = Math.hypot(b.x - h.x, b.z - h.z); b.st = b.id === 'cicada' ? 4.6 + R() * 2.4 : b.id === 'cricket' ? 2.9 + R() * 1.4 : 4 + R() * 4; if (d > 20 || b.a < 0.5 || (b.id !== 'cicada' && b.hop > 0)) return;
    if (g.inCombat) return; g.sfx({ cicada: 'i_cicada', cricket: 'i_bell', hopper: 'i_hopper' }[b.id], b, 1.1); const n = b.id === 'cicada' ? 3 : 2; g.run_((function* () { for (let i = 0; i < n; i++) { if (b.gone || b.mode !== 'live') return; g.parts.add({ x: b.x, y: b.y + 0.15, z: b.z + 0.1, life: 0.95, size: 0.4, size1: 2, f: F.ringT, color: 0xfff3c8, a: 0.42 }); yield 0.42; } })());
  },
});
