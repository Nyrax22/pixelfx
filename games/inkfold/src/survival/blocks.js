// Blocks on the island: laying and taking them, what happens to the land under them and what foes do to them.
import { Isle } from './isle.js';
import { MATS, SH } from '../data/blocks.js';
import { Voxels, TOPY, SN, DX, DZ, TALL, keyOf, xOf, yOf, zOf, matOf, shapeOf } from './voxel.js';
import { BlockView } from './blockmesh.js';
import { CU } from './mesh.js';
import { NODES } from './data.js';
import { obbDist } from '../world/props.js';
import { TINT } from '../gfx/blocks.js';
import { F } from '../gfx/fx.js';
import { josa } from '../core/i18n.js';
import { TAU } from '../core/math.js';

const R = Math.random, SOUND = { nature: 'dig', wood: 'place', stone: 'thud', brick: 'thud', roof: 'thud', cloth: 'page', light: 'ting', metal: 'clank' }, BREAK = { nature: 'crumble', stone: 'crumble', brick: 'crumble', roof: 'crumble', metal: 'clank', light: 'shatter' };
const lampKey = (x, z) => (z >> 1) * 4096 + (x >> 1), hexOf = (g) => { const m = Math.max(g[0], g[1], g[2]), q = (v) => Math.round((v / m) * 255); return (q(g[0]) << 16) | (q(g[1]) << 8) | q(g[2]); };

Object.assign(Isle.prototype, {
  /* ---------- with the land ---------- */
  blocksIn() { const L = this.level; this.V = L.blk = new Voxels(L, this.sv); L.bv = new BlockView(L, this.V); L.bv.onChange = (x, y, z, o, c) => this.blockSet(x, y, z, o, c); this.blkLamp = new Map(); this.sv.brk ||= []; },
  // Columns of blocks within a stretch of land.
  *cols(cx, cz) { const V = this.V; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const u = cx * 3 + i, v = cz * 3 + j; if (!V.n[v * SN + u]) continue; for (let z = v * 8; z < v * 8 + 8; z++) for (let x = u * 8; x < u * 8 + 8; x++) if (this.sv.blk[x + ',' + z]) yield [x, z]; } },
  blocksOf(c, up) {
    const L = this.level, V = this.V; if (!V) return; L.bv.chunk(c.cx, c.cz, up); if (!V.total) return; let lit = 0; for (const [x, z] of this.cols(c.cx, c.cz)) { if (up) this.mow(x, z, c); for (let y = -1; y <= TOPY; y++) { const b = V.at(x, y, z); if (b && matOf(b).glow) { if (up) { if (this.lampUp(x, z, matOf(b), true)) lit++; } else this.lampOff(x, z, true); } } } if (lit) L.relight(c.cx * CU - 12, c.cz * CU - 12, (c.cx + 1) * CU + 12, (c.cz + 1) * CU + 12);
  },
  // Light blocks close together share one lamp.
  lampUp(x, z, M, quiet) { const k = lampKey(x, z), q = this.blkLamp.get(k), L = this.level; if (q) { q.n++; return false; } const o = { n: 1, l: null }, a = { x: x * 2 + 1, z: z * 2 + 1, color: hexOf(M.glow), r: M.glow[3] }; o.l = quiet ? L.lamp(a) : L.addLamp(a.x, a.z, a.color, a.r); this.blkLamp.set(k, o); return true; },
  lampOff(x, z, quiet) { const k = lampKey(x, z), q = this.blkLamp.get(k); if (!q || --q.n > 0) return; this.blkLamp.delete(k); if (quiet) this.level.lamps.delete(q.l); else this.level.dropLamp(q.l); },
  // Told of every change.
  blockSet(x, y, z, o, c) {
    const L = this.level, a = o && matOf(o).glow, b = c && matOf(c).glow; if (!L.map.loaded(x * 2 + 1, z * 2 + 1)) return; if (a) this.lampOff(x, z); if (b) this.lampUp(x, z, matOf(c)); L.refresh(x * 2 - 3, z * 2 - 3, x * 2 + 5, z * 2 + 5); if (!o !== !c) this.mow(x, z);
  },
  // No grass under blocks; it comes back when they go.
  mow(x, z, c = this.level.chunkAt(x * 2 + 1, z * 2 + 1)) {
    const m = c?.meshes?.grass; if (!m) return; const A = m.geometry.attributes.ia, B = m.geometry.attributes.ib; if (!c.gi) { c.gi = new Map(); c.gh = B.array.slice(); const a = A.array; for (let i = 0; i < a.length / 4; i++) { const k = (a[i * 4 + 2] >> 1) * 4096 + (a[i * 4] >> 1); let l = c.gi.get(k); if (!l) c.gi.set(k, (l = [])); l.push(i); } } const l = c.gi.get(z * 4096 + x); if (!l) return; const V = this.V, g = V.base(x, z), off = !!V.at(x, Math.max(0, g), z); for (const i of l) { B.array[i * 2] = off ? 0 : c.gh[i * 2]; B.addUpdateRange(i * 2, 1); } B.needsUpdate = true;
  },

  /* ---------- may a block lie here? ---------- */
  // Nothing if it may, otherwise the reason. cut: a set that takes the trees and rocks which would have to go; without it they are in the way.
  blockBad(x, y, z, s = 0, plan, cut) {
    const L = this.level, V = this.V, cx = x * 2 + 1, cz = z * 2 + 1; if (!L.map.loaded(cx, cz)) return ['너무 멉니다.', 'Too far away.']; if (y > TOPY - 1) return ['더 높이는 쌓을 수 없습니다.', 'It cannot get any higher.']; if (V.at(x, y, z)) return ['이미 블록이 있습니다.', 'There is a block already.']; const b = V.base(x, z); if (y < b) return ['땅속입니다.', 'That is under the ground.'];
    if (!plan && y > b && !(b < 0 && y === -1)) { let ok = false; for (const [a, c, d] of [[0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) if (V.at(x + a, y + c, z + d) || (!c && V.base(x + a, z + d) > y)) { ok = true; break; } if (!ok) return ['땅이나 다른 블록에 붙여서 놓으세요.', 'It has to touch the ground or another block.']; }
    const y0 = y * 2, y1 = y0 + (s === SH.floor ? 0.2 : 2); for (const c of L.near(cx, cz)) { if (c.off || c.soft) continue; const c0 = c.y ?? 0; if (c0 + Math.min(c.h ?? 3, 3.4) < y0 + 0.15 || c0 > y1 - 0.15) continue; const r = c.r ?? 0; if (c.r ? Math.hypot(Math.max(0, Math.abs(c.x - cx) - 1), Math.max(0, Math.abs(c.z - cz) - 1)) > r * 0.8 : !this.boxHits(c, x, z)) continue; if (cut && !c.build) { const n = this.nodeOf(c); if (n) { cut.add(n); continue; } } return c.build ? [`${josa(c.build.B.n[0], '이', '가')} 있습니다.`, `The ${c.build.B.n[1].toLowerCase()} is in the way.`] : this.nodeOf(c, true) ? ['나무나 바위가 막고 있습니다. 먼저 베거나 캐세요.', 'A tree or a rock is in the way. Fell it first.'] : ['다른 것이 자리를 막고 있습니다. 조금 옮겨 지으세요.', 'Something stands in the way. Build a little farther off.']; }
    if (s !== SH.floor && s !== SH.roof && s !== SH.door) for (const e of this.g.enemies) if (!e.dead && Math.abs(e.x - cx) < 1 + e.r * 0.7 && Math.abs(e.z - cz) < 1 + e.r * 0.7 && e.y < y1 && e.y + 1.4 > y0) return ['누가 서 있습니다.', 'Someone is standing there.'];
    const c = this.W.near[Math.floor(cz / CU) * this.W.nc + Math.floor(cx / CU)]; for (const p of c?.poi || []) if (/altar|throne|sleeper/.test(p.t) && Math.hypot(p.x * 2 - cx, p.z * 2 - cz) < p.r * 2 + 1) return ['이곳에는 지을 수 없습니다.', 'Nothing can be built here.'];
    if (s !== SH.floor && s !== SH.roof) for (const h of [this.g.hero, ...this.g.mates]) if (h.state !== 'dead' && this.inCell(h, x, y, z) && !V.free(x, z, y0 + 2, y)) return ['머리 위가 막혀 있습니다.', 'There is no room above.']; return null;
  },
  // Is something built here? Nothing appears inside a house.
  covered(x, z) { const V = this.V; if (!V?.some(x, z, 3)) return false; const a = Math.floor(x / 2), b = Math.floor(z / 2); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (let y = -1; y < 5; y++) if (V.at(a + i, y, b + j)) return true; return false; },
  // The tree or rock a collider belongs to, if a hero could fell it.
  nodeOf(c, any) { for (const n of this.level.nodesNear(c.x, c.z, 1)) if (n.id !== undefined && n.col && !n.off && Math.hypot(n.x - c.x, n.z - c.z) < 0.4) { const N = NODES[n.name]; if (any) return N ? n : null; return N && !(N.need > (this.sv.tool[N.tool] || 0)) && !/ore|type/.test(N.kind) ? n : null; } return null; },
  boxHits(c, x, z) { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (obbDist(c, x * 2 + 0.2 + i * 0.8, z * 2 + 0.2 + j * 0.8) < 0) return true; return Math.abs(c.x - x * 2 - 1) < 1 && Math.abs(c.z - z * 2 - 1) < 1; },
  inCell(h, x, y, z) { return h.x > x * 2 - 0.3 && h.x < x * 2 + 2.3 && h.z > z * 2 - 0.3 && h.z < z * 2 + 2.3 && h.y < y * 2 + 1.9 && h.y + TALL > y * 2; },

  /* ---------- laying and taking ---------- */
  // Puts a block down. quiet: no sound or dust, for whole buildings.
  brickOn(x, y, z, c, quiet) {
    const g = this.g, V = this.V, M = matOf(c), s = shapeOf(c); V.put(x, y, z, c); this.level.bv.pop(x, y, z); if (y === Math.max(0, V.base(x, z))) for (const n of [...this.level.nodesNear(x * 2 + 1, z * 2 + 1, 1.6)]) if (!n.off && n.id !== undefined && (!n.col || n.name === 'puff_bush') && Math.abs(n.x - x * 2 - 1) < 1.1 && Math.abs(n.z - z * 2 - 1) < 1.1) { (this.sv.cut[n.c.cx + ',' + n.c.cz] ||= {})[n.id] = 99999; this.level.hide(n); }
    if (s !== SH.floor && s !== SH.roof && s !== SH.door) for (const h of [g.hero, ...g.mates]) if (h.state !== 'dead' && this.inCell(h, x, y, z)) { const t = V.top(x, y, z, c, h.x - x * 2, h.z - z * 2); if (t <= -9) continue; const to = y * 2 + t; h.dip += h.y - to; h.dip = Math.max(-2, h.dip); h.gy = to; h.air = h.vair = 0; h.wet = false; }
    if (!quiet) { const X = x * 2 + 1, Y = y * 2, Z = z * 2 + 1; g.sfx(SOUND[M.g], { x: X, z: Z }, 0.6); g.haptic(8); for (let i = 0; i < 5; i++) { const a = R() * TAU; g.parts.add({ x: X + Math.cos(a), y: Y + 0.2, z: Z + Math.sin(a), vx: Math.cos(a) * 1.6, vz: Math.sin(a) * 1.6, vy: 0.8, life: 0.35, size: 0.3, size1: 0.6, f: F.puff, color: 0xf3ead8, a: 0.5 }); } }
  },
  // Lifts a block off again. Returns what it was.
  brickOff(x, y, z, quiet) { const V = this.V, c = V.at(x, y, z); if (!c) return 0; V.put(x, y, z, 0); if (!quiet) this.chips(x, y, z, matOf(c), 7); return c; },
  chips(x, y, z, M, n = 6) { const g = this.g, col = TINT[M.side], c2 = TINT[M.top]; g.parts.burst(n, { life: 0.6, grav: 15 }, (q) => { q.x = x * 2 + 0.3 + R() * 1.4; q.y = y * 2 + 0.3 + R() * 1.4; q.z = z * 2 + 0.3 + R() * 1.4; const a = R() * TAU; q.vx = Math.cos(a) * 2.6; q.vz = Math.sin(a) * 2.6; q.vy = 2 + R() * 3; q.f = R() < 0.5 ? F.cube : F.scrap; q.vr = 9; q.size = 0.14 + R() * 0.16; q.color = R() < 0.5 ? col : c2; q.floor = Math.max(0, y * 2); }); },

  /* ---------- blows ---------- */
  brickMax(M) { return M.hp * (1 + (this.st0?.mason || 0)) * (1 + this.tough * 0.12); },
  // A block as something that can be struck, for whoever tears at it.
  brick(k) { const V = this.V, c = V.m.get(k); return c ? { gone: false, hurt: (d, e) => this.hurtBlock(k, d * (e?.boss ? 5 : 1), e) } : null; },
  hurtBlock(k, d, src) {
    const g = this.g, V = this.V, c = V.m.get(k); if (!c) return; const M = matOf(c), x = xOf(k), y = yOf(k), z = zOf(k), max = this.brickMax(M), was = V.hp.get(k) ?? M.hp, hp = was - (d / max) * M.hp, at = { x: x * 2 + 1, z: z * 2 + 1 }; this.chips(x, y, z, M, 5); if (hp > 0) { V.hp.set(k, hp); const st = (v) => (v < M.hp * 0.34 ? 3 : v < M.hp * 0.67 ? 2 : v < M.hp ? 1 : 0); if (st(hp) !== st(was)) this.level.bv.touch(x, z, 0); g.sfx(/stone|brick|metal|roof/.test(M.g) ? 'mine' : 'chop', at, 0.5); if (src && src !== g.hero && (this.wallT || 0) < g.S.time) { this.wallT = g.S.time + 20; g.toast(['몬스터가 집을 부수고 있습니다!', 'Monsters are tearing at your building!'], 'home'); } return; }
    this.smash(k, src !== g.hero);
  },
  // A block breaks. What foes break stands again at dawn.
  smash(k, foe) { const g = this.g, V = this.V, c = V.m.get(k); if (!c) return; const M = matOf(c), x = xOf(k), y = yOf(k), z = zOf(k), at = { x: x * 2 + 1, z: z * 2 + 1 }; V.put(x, y, z, 0); this.chips(x, y, z, M, 14); g.sfx(BREAK[M.g] || 'crash', at, 0.8); g.combat.dust(at.x, Math.max(0, y * 2), at.z, 5, 1.1); if (foe) { const l = this.sv.brk; if (l.length < 600) l.push(k, c); } },
  mendBlocks() { const V = this.V, l = this.sv.brk; if (!V) return; for (const k of V.hp.keys()) this.level.bv.touch(xOf(k), zOf(k), 0); V.hp.clear(); let n = 0; for (let i = 0; i < l.length; i += 2) { const x = xOf(l[i]), y = yOf(l[i]), z = zOf(l[i]); if (V.at(x, y, z) || (this.level.map.loaded(x * 2 + 1, z * 2 + 1) && this.blockBad(x, y, z, shapeOf(l[i + 1]), true))) continue; V.put(x, y, z, l[i + 1]); n++; } this.sv.brk = []; if (n) this.g.toast([`부서진 블록 ${n}개가 밤새 다시 붙었습니다.`, `${n} broken blocks have mended themselves overnight.`], 'home'); },
  // Shots that end on a block.
  shotBlock(s) { if (s.team === 'hero' || !s.src) return; this.hurtBlock(s.hitB, (s.src.atk || 8) * 0.5, s.src); },
  // An explosion: what is near enough breaks. foe: it stands again at dawn; otherwise the pieces lie about.
  blastBlocks(x, y, z, r, foe) { const V = this.V; if (!V?.some(x, z, r)) return; const l = []; for (let c = -1; c <= TOPY; c++) for (let b = (z - r) >> 1; b <= (z + r) >> 1; b++) for (let a = (x - r) >> 1; a <= (x + r) >> 1; a++) if (V.at(a, c, b)) { const d = Math.hypot(a * 2 + 1 - x, c * 2 + 1 - y - 0.6, b * 2 + 1 - z); if (d < r) l.push([keyOf(a, c, b), d]); } for (const [k, d] of l) { const c = V.m.get(k); if (!c) continue; const M = matOf(c); if (M.hp > 250 && d > r * 0.45) continue; this.smash(k, foe); if (!foe && R() < 0.8) this.pop('b_' + M.id, 1, xOf(k) * 2 + 1, Math.max(0, yOf(k) * 2), zOf(k) * 2 + 1); } },
});
void MATS; void DX; void DZ;
