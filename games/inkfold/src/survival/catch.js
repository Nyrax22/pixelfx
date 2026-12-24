// Catching things. Shadows of fish glide below the water, insects flutter, hop and sit about, and star-shaped cracks show where
// something old lies in the ground. The big button does it all: throw the line, creep up with the net, dig.
import { Isle } from './isle.js';
import { NODES, DAY } from './data.js';
import { CU } from './mesh.js';
import { FISH, BUGS, RELICS } from '../data/species.js';
import { meta } from '../gfx/models.js';
import { D, F } from '../gfx/fx.js';
import { WATER_Y } from '../world/map.js';
import { addKinds } from '../world/things.js';
import { input } from '../core/input.js';
import { TAU, clamp, damp, easeOutBack, hashStr, lerp, rng, weighted, wrapA } from '../core/math.js';
import { Toy, confetti, shout, ting } from './gimmicks.js';
import { dig, soil } from './finds.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), hyp = Math.hypot;
const LEN = [0.44, 0.68, 1.02, 2.3]; // half the length of a shadow, by size
const RARE = [10, 4.5, 1.3, 0.4], WIN = [1.15, 1, 0.9, 0.85]; // how often a fish turns up, and how long it holds on to the bait, by rarity
const PAY = [4, 10, 28, 110], BIG = [1, 1.35, 1.8, 3.4], ZOOM = 0.76; // gold for a catch, how large it is held up, and how near the camera comes to look
const SPAN = { ladybird: 0.52, stag: 0.84, rhino: 0.88, cicada: 0.78, firefly: 0.56, hopper: 0.8, cricket: 0.72, darter: 1.02, emperor: 1.18, rainbow: 1.2, moth: 1.12, snowfly: 0.66 };
const TILT = { ladybird: 0.9, darter: 0.9, emperor: 0.9, firefly: 0.95, stag: 1.32, rhino: 1.32, cicada: 1.32 };
const TALL = /ptree|puff_[abc]|oak|fir|pine|tree_|maple_[lm]|dead_tree/;
const AX = { x: 0, y: 0, z: 0 };

Object.assign(Isle.prototype, {
  dark_() { return this.sv.t >= DAY.dusk + 12 && this.sv.t < DAY.dawn; },
  // Depth of the water at a place, in units from the shore; below 0 on land.
  depth(x, z) { const m = this.map; return m.loaded(x, z) ? -m.sample(m.dry, x, z) : -9; },
  waterAt(x, z) { if (this.depth(x, z) < 0.4) return ''; const W = this.W, X = x / 2, Z = z / 2, D0 = W.at(W.D, X, Z), rd = W.at(W.RD, X, Z); if (D0 < 1) return 's'; for (const l of W.lakes) if (hyp(l.x - X, l.z - Z) < l.r + 1.5) return 'l'; return rd < 2.5 ? 'r' : D0 < 4 ? 's' : 'l'; },
  // The nearest shore with room for a line, for the arrow.
  shore_() { const h = this.g.hero, W = this.W; if (this.shX && hyp(this.shX.x - h.x, this.shX.z - h.z) < 260 && this.S.time - this.shTm < 20) return this.shX; this.shTm = this.S.time; for (let r = 4; r < 130; r += 3) for (let a = 0; a < 32; a++) { const x = h.x / 2 + Math.cos((a / 32) * TAU) * r, z = h.z / 2 + Math.sin((a / 32) * TAU) * r; if (W.at(W.D, x, z) < 0 || W.at(W.RD, x, z) < -0.5) return (this.shX = { x: x * 2, z: z * 2 }); } return null; },
  nature(dt) { if (!this.met_) this.recall(); this.shoals(dt); this.swarm(dt); },

  /* ---------- fish ---------- */
  pickFish(w, b) { const l = [], n = this.dark_(); for (const id in FISH) { const K = FISH[id]; if (!K.w.includes(w) || (K.t && (K.t === 'n') !== n) || (K.b && !K.b.includes(b))) continue; l.push([id, RARE[K.r] * (K.b ? 2.4 : 1) * (this.get_('fish', id) ? 1 : 1.5) * (this.sky_ === 'rain' && K.r ? 2 : 1)]); } return l.length ? weighted(l, R()) : null; },
  shoals(dt) {
    const g = this.g, h = g.hero, l = (this.shoal ||= []); for (let i = l.length - 1; i >= 0; i--) { const f = l[i]; this.glide_(f, dt); if ((f.gone && f.a < 0.02) || hyp(f.x - h.x, f.z - h.z) > 28) l.splice(i, 1); }
    this.shT = (this.shT ?? 0.4) - dt; if (this.shT > 0) return; this.shT = this.sky_ === 'rain' ? 0.6 : 1.1; if (l.filter((f) => !f.gone).length >= (this.sky_ === 'rain' ? 5 : 3)) return;
    for (let i = 0; i < 8; i++) { const a = R() * TAU, d = 4.5 + R() * 8.5, x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d * 0.85, w = this.waterAt(x, z), q = w && this.depth(x, z); if (!w || q < 1.3 || q > 7 || l.some((f) => hyp(f.x - x, f.z - z) < 3.2)) continue; const id = this.pickFish(w, this.W.biome(x / 2, z / 2)); if (!id || (FISH[id].s > 2 && q < 3)) continue; this.stock(id, x, z); break; }
  },
  stock(id, x, z) { const f = { id, K: FISH[id], x, z, hx: x, hz: z, yaw: R() * TAU, want: 0, v: 0, sp: 0.4, t: R() * 9, tt: 0, life: 50 + R() * 40, a: 0, mode: 'swim' }; f.want = f.yaw; this.shoal.push(f); if (!this.told) { const o = this.sv.made.rod ? 'rod' : 'fishy'; this.told = 1; this.g.hint(o); } return f; },
  scare(f) { f.mode = 'flee'; f.gone = true; f.want = Math.atan2(f.x - this.g.hero.x, f.z - this.g.hero.z) + (R() - 0.5); },
  glide_(f, dt) {
    const g = this.g, h = g.hero, G = this.fishing, L = LEN[f.K.s]; f.t += dt; f.life -= dt; f.a = damp(f.a, f.gone ? 0 : 1, f.gone ? 2.6 : 1.5, dt); let v = f.sp;
    if (f.mode === 'swim') { if ((f.tt -= dt) < 0) { f.tt = 1.3 + R() * 2.4; f.want = f.yaw + (R() - 0.5) * 2; f.sp = R() < 0.22 ? 0.05 : 0.35 + R() * 0.55; if (hyp(f.x - f.hx, f.z - f.hz) > 3) f.want = Math.atan2(f.hx - f.x, f.hz - f.z); } if (this.depth(f.x + Math.sin(f.yaw) * (L + 0.9), f.z + Math.cos(f.yaw) * (L + 0.9)) < 0.9) { f.want = Math.atan2(f.hx - f.x, f.hz - f.z); f.tt = 1.2; } if (f.life < 0) f.gone = true; if (h.wet && h.deep === undefined && !f.gone && hyp(f.x - h.x, f.z - h.z) < 2.6) this.scare(f); }
    else if (f.mode === 'come' && G) { const dx = G.x - f.x, dz = G.z - f.z, d = hyp(dx, dz) - L * 0.9; f.want = Math.atan2(dx, dz); v = d > 0.12 ? Math.min(1.7, d * 1.8 + 0.2) : 0; } else if (f.mode === 'look' || f.mode === 'hold') v = 0; else if (f.mode === 'flee') v = 6;
    if (f.mode === 'hold' && G) { f.x = G.x - Math.sin(f.yaw) * L * 0.8; f.z = G.z - Math.cos(f.yaw) * L * 0.8; f.want = f.yaw + Math.sin(f.t * 6) * 0.9; } f.v = damp(f.v, v, 5, dt); f.yaw += wrapA(f.want - f.yaw) * Math.min(1, dt * (f.mode === 'flee' ? 8 : 2.6)); f.x += Math.sin(f.yaw) * f.v * dt; f.z += Math.cos(f.yaw) * f.v * dt;
    if (f.a > 0.5 && R() < dt * 0.1) g.combat.ring(f.x, WATER_Y + 0.02, f.z, 0.7 + L * 0.5, 0xdff4ff, 1, 0.4); if (f.K.r > 1 && f.a > 0.5 && R() < dt * 5) g.parts.add({ x: f.x + (R() - 0.5) * L * 1.6, y: WATER_Y + 0.15, z: f.z + (R() - 0.5) * L, vy: 0.5, life: 0.7, size: 0.5, size1: 0.05, f: F.spark6, color: f.K.r > 2 ? 0xbfe4ff : 0xffe07a, add: 1, vr: 3 });
  },
  fishAt(h) { if (!this.sv.made.rod || h.swim || h.air > 0.05 || this.plan) return null; let b = null, bd = 7.6; for (const f of this.shoal || []) { if (f.gone || f.a < 0.4) continue; const d = hyp(f.x - h.x, f.z - h.z); if (d < bd) { bd = d; b = f; } } return b; },
  // The tip of the rod in the hand of whoever holds it.
  tip_(h) { const m = h.m.gear.r?.mesh, v = this.g.tv; if (!m) return v.set(h.x, h.dy + 1.6, h.z); h.m.updateMatrixWorld(); return v.set(0, 2.3, 0.36).applyMatrix4(m.matrixWorld); },
  *angle(h, f) {
    const g = this.g, K = f.K, L = LEN[K.s], G = (this.fishing = { f, h, x: h.x, y: h.dy + 1.5, z: h.z, state: 'cast', dip: 0, m: g.mesh('bobber'), pull: 0 }), off = () => hyp(input.x, input.z) > 0.6 || g.locked || f.gone || this.foeNear(h); let prize = null, up = null;
    try {
      h.yaw = h.yawTo = Math.atan2(f.x - h.x, f.z - h.z); f.mode = 'look'; h.m.equip('l', null); h.m.equip('r', 'g_rod', { grip: '1H_Axe' }); h.play('Throw', { speed: 1.7, from: 0.12, fade: 0.05, loop: false }); g.sfx('cast', h); yield 0.3;
      const p = this.tip_(h), x0 = p.x, y0 = p.y, z0 = p.z; let x1 = f.x + Math.sin(f.yaw) * (L + 0.8), z1 = f.z + Math.cos(f.yaw) * (L + 0.8); if (this.depth(x1, z1) < 0.5) { x1 = f.x - Math.sin(f.yaw) * (L + 0.8); z1 = f.z - Math.cos(f.yaw) * (L + 0.8); } if (this.depth(x1, z1) < 0.5) { x1 = f.x; z1 = f.z; }
      for (let q = 0; q < 0.44; q += g.dt) { const u = q / 0.44; G.x = lerp(x0, x1, u); G.z = lerp(z0, z1, u); G.y = lerp(y0, WATER_Y, u) + Math.sin(u * Math.PI) * 1.5; yield; }
      G.x = x1; G.z = z1; G.y = WATER_Y; G.dip = 0.3; g.sfx('plop', G, 0.8); g.combat.ring(G.x, WATER_Y + 0.02, G.z, 1.1, 0xdff4ff, 0.6, 0.8); h.play('2H_Melee_Idle', { fade: 0.2 }); G.state = 'wait'; f.mode = 'come'; input.take('attack', 9); let n = ri(0, 2) + (K.r > 1 ? 1 : 0), early = 0, t = 0.9 + R() * 0.9;
      for (;;) {
        for (let q = 0; q < t; q += g.dt) { if (off()) return; if (input.take('attack')) { if (++early > 2) { this.scare(f); g.sfx('splash', G, 0.5); this.lost(['달아났다!', 'It got away!']); return; } this.lost(['아직!', 'Not yet!'], 0xffe9b0); } yield; }
        if (n-- <= 0) break; G.dip = 0.26; g.sfx('plop', G, 0.45); g.combat.ring(G.x, WATER_Y + 0.02, G.z, 0.8, 0xdff4ff, 0.5, 0.6); t = 0.55 + R() * 0.95;
      }
      // It bites.
      G.state = 'bite'; G.dip = 9; f.mode = 'hold'; g.sfx('splash', G); g.haptic?.(40); g.combat.ring(G.x, WATER_Y + 0.02, G.z, 1.7, 0xffffff, 0.5, 1); this.spray(G, 10); let ok = false; for (let q = 0; q < WIN[K.r]; q += g.dt) { if (input.take('attack', 0.3)) { ok = true; break; } if (g.locked || this.foeNear(h)) break; yield; } if (!ok) { this.scare(f); g.sfx('plop', G); this.lost(['놓쳤다!', 'Missed!']); return; }
      // Big ones have to be pulled in: tap fast, or simply hold on.
      if (K.s > 1) {
        G.state = 'pull'; G.pull = 0.3; let T = 0, r = 0; const need = K.s > 2 ? 17 : 9, drain = K.s > 2 ? 0.15 : 0.09, cx = G.x, cz = G.z; this.lost(['연타!', 'Tap fast!'], 0xffd23a);
        while (G.pull < 1) { T += g.dt; if (input.take('attack', 0.4)) { G.pull += 1 / need; G.yank = 0.14; g.haptic?.(8); g.e.addKick(0, 1, 0.05); if ((r -= 1) < 0) { r = 1; g.sfx('reel', h, 0.5); } } if (input.held.attack) G.pull += g.dt * 0.29; G.pull -= g.dt * drain * (1 + 0.6 * Math.sin(T * 3.1)); G.x = cx + Math.sin(T * 4.3) * 0.8; G.z = cz + Math.cos(T * 3.3) * 0.5; if (R() < g.dt * 9) { this.spray(G, 3); if (R() < 0.3) g.sfx('splash', G, 0.35); } if (G.pull <= 0 || T > 14 || g.locked || this.foeNear(h)) { this.scare(f); g.sfx('snap', h); this.lost(['줄이 끊어졌다!', 'The line snapped!']); return; } yield; }
      }
      f.gone = true; f.a = 0; G.state = 'up'; this.spray(G, 18); g.sfx('splash', G); g.sfx('found', h, 0.7); g.haptic?.(30); g.stop(0.05); const junk = K.r === 0 && (this.sv.nfish || 0) > 2 && R() < 0.05, name = junk ? 'fish_boot' : 'fish_' + f.id, q = meta(name), s = BIG[K.s] / Math.max(q.max[0] - q.min[0], q.max[1] - q.min[1]); prize = g.mesh(name); up = { x: G.x, y: G.y, z: G.z }; G.m.visible = false; h.play('1H_Melee_Attack_Slice_Diagonal', { speed: 1.6, from: 0.1, fade: 0.05, loop: false }); const res = this.landed(f, junk, h), top = h.dy + 2.5 + BIG[K.s] * 0.34; this.look_(1);
      for (let u = 0; u < 1; u += g.dt / 0.5) { prize.position.set(lerp(up.x, h.x, u), lerp(up.y, top, u) + Math.sin(u * Math.PI) * 1.9, lerp(up.z, h.z + 0.2, u)); prize.rotation.set(0, 0, -u * TAU); prize.scale.setScalar(s * Math.min(1, 0.3 + u * 2)); if (R() < 0.5) g.parts.add({ x: prize.position.x, y: prize.position.y, z: prize.position.z, grav: 9, life: 0.5, size: 0.24, f: F.drop, color: 0xcfeeff }); yield; }
      h.yaw = h.yawTo = 0; h.play('Cheer', { fade: 0.1 }); if (res?.first) confetti(g, h.x, top, h.z, 22); for (let u = 0; u < 1.5; u += g.dt) { prize.position.set(h.x, top + Math.sin(u * 5) * 0.05, h.z + 0.2); prize.rotation.set(0, Math.sin(u * 2.6) * 0.35, 0); prize.scale.setScalar(s * (u < 1.3 ? 1 : (1.5 - u) * 5)); h.cancel = u > 0.55; yield; }
    } finally { g.unmesh(G.m); if (prize) g.unmesh(prize); this.fishing = null; this.look_(0); if (!f.gone) { f.mode = 'swim'; f.tt = 0; } if (h.state !== 'dead') h.wear(); input.take('attack', 9); g.ui.verb?.(null); }
  },
  word_(s, h, dy, color, size) { const g = this.g, o = g.over.tmp; g.e.project(g.tv.set(h.x, h.dy + dy, h.z), o); if (!o.behind) g.over.text(s, o.x, o.y, size, color); },
  // The camera leans in while something is held up to be seen.
  look_(on) { const g = this.g; if (on) g.camZoom = ZOOM; else if (g.camZoom === ZOOM) g.camZoom = this.big ? 1.18 : null; },
  spray(p, n) { this.g.parts.burst(n, { x: p.x, y: WATER_Y + 0.1, z: p.z, life: 0.7, grav: 13 }, (q) => { const a = R() * TAU, v = 0.6 + R() * 2; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 3 + R() * 4; q.f = F.drop; q.color = R() < 0.4 ? 0xffffff : 0x9fdcf4; q.size = 0.16 + R() * 0.2; q.floor = WATER_Y; }); },
  lost(m, color = 0xff9a7a) { const h = this.g.hero; shout(this.g, m, h, 2.5, color, 22); },
  // What a catch is worth: food for the pot, gold, and a line in the book.
  landed(f, junk, h) {
    const g = this.g, sv = this.sv, K = f.K; sv.nfish = (sv.nfish || 0) + 1; if (junk) { const n = 20 + sv.day * 6; g.coins(h.x, h.dy + 1.6, h.z, n); g.toast(['젖은 장화를 낚았습니다. 안에 금화가 들어 있네요!', 'A wet boot. There is gold inside!'], 'gold'); return null; }
    const cm = K.cm[0] + (K.cm[1] - K.cm[0]) * R() ** 1.7, size = cm < 100 ? Math.round(cm * 10) / 10 : Math.round(cm), res = this.record('fish', f.id, size); this.pop('fish', [1, 2, 3, 8][K.s], h.x, h.dy + 1.8, h.z, h); if (f.id === 'squid') this.pop('jelly', 2, h.x, h.dy + 1.8, h.z, h); g.coins(h.x, h.dy + 1.6, h.z, Math.round(PAY[K.r] * (1 + sv.day * 0.07) * (0.8 + (0.6 * (cm - K.cm[0])) / (K.cm[1] - K.cm[0])))); g.gainXp(5 * (K.r + 1) ** 2 * (1 + sv.day * 0.12)); g.track('fish', 1, f.id); g.ui.entry?.('fish', f.id, { ...res, cm: size }); return res;
  },

  /* ---------- insects ---------- */
  swarm(dt) {
    const g = this.g, h = g.hero, l = (this.bugs ||= []); for (let i = l.length - 1; i >= 0; i--) { const b = l[i]; this.flit(b, dt); if (b.gone && b.a < 0.03) { g.unmesh(b.m); l.splice(i, 1); } else if (hyp(b.x - h.x, b.z - h.z) > 26) { g.unmesh(b.m); l.splice(i, 1); } }
    this.swT = (this.swT ?? 5) - dt; if (this.swT > 0) return; this.swT = 2.4; const fine = this.sky_ === 'sun'; if (l.length >= (fine ? 5 : 3) || g.inCombat || g.boss || this.big || this.sky_ === 'rain') return; const b = this.breed(); if (b) this.swT = (5 + R() * 7) * (fine ? 0.5 : 1);
  },
  // One more insect, a little way off, where its kind likes to be.
  breed(only) {
    const g = this.g, h = g.hero, L = this.level, n = this.dark_(), bio = this.W.biome(h.x / 2, h.z / 2), tree = [], l = []; let wet = null; for (let i = 0; i < 10 && !wet; i++) { const a = R() * TAU, d = 6 + R() * 8, x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d * 0.85, q = this.depth(x, z); if (q < -0.6 && q > -3.4) wet = { x, z }; }
    for (const q of L.nodesNear(h.x, h.z, 13)) if (!q.off && q.id !== undefined && NODES[q.name]?.kind === 'tree' && TALL.test(q.name) && hyp(q.x - h.x, q.z - h.z) > 5 && L.dryAt(q.x, q.z + 1.5, 0.4) && !this.bugs.some((b) => b.n === q)) tree.push(q);
    for (const id in BUGS) { const K = BUGS[id]; if (only ? id !== only : (K.t && (K.t === 'n') !== n) || (K.b && !K.b.includes(bio)) || this.bugs.some((b) => b.id === id)) continue; if ((K.h === 'w' && !wet) || (K.h === 't' && !tree.length)) continue; l.push([id, [10, 5, 1.7, 0.5][K.r] * (this.get_('bug', id) ? 1 : 1.5)]); } if (!l.length) return null; const id = weighted(l, R()), K = BUGS[id];
    if (K.h === 't') { const q = tree[ri(0, tree.length - 1)], m = meta(q.name), H = m.max[1] * q.s, w = Math.min(2.4, ((m.max[2] - m.min[2]) / 2) * q.s * 0.92 + 0.28); return this.hatch(id, q.x + (R() - 0.5) * 0.7, q.y + clamp(H * 0.32, 0.9, 1.9), q.z + w, q); }
    for (let i = 0; i < 14; i++) { const a = R() * TAU, d = 7 + R() * 6, x = K.h === 'w' && i < 5 ? wet.x : h.x + Math.cos(a) * d, z = K.h === 'w' && i < 5 ? wet.z : h.z + Math.sin(a) * d * 0.85; if (!L.dryAt(x, z, 0.5) || (K.h === 'g' && !this.clear(x, z))) continue; return this.hatch(id, x, L.height(x, z), z); } return null;
  },
  hatch(id, x, y, z, n) {
    const g = this.g, K = BUGS[id], q = meta('bug_' + id), m = g.mesh('bug_' + id), b = { id, K, m, n, x, z, y: y + (K.go === 'flutter' || K.go === 'dart' ? 1.2 : 0), gy: y, hx: x, hz: z, tx: x, tz: z, yaw: R() * TAU, t: R() * 9, tt: R(), mode: 'live', s: (SPAN[id] || 0.98) / Math.max(q.max[0] - q.min[0], q.max[1] - q.min[1]), a: 0, vx: 0, vz: 0, hop: 0 }; (this.bugs ||= []).push(b); if (!this.told2) { this.told2 = 1; g.hint(this.sv.made.net ? 'net' : 'buggy'); } return b;
  },
  spook(b) { if (b.mode === 'flee') return; const h = this.g.hero, a = Math.atan2(b.x - h.x, b.z - h.z) + (R() - 0.5) * 0.7; b.mode = 'flee'; b.ft = 0; b.vx = Math.sin(a) * 6.5; b.vz = Math.cos(a) * 6.5; b.yaw = a; this.g.sfx('rustle', b, 0.3); },
  flit(b, dt) {
    const g = this.g, h = g.hero, L = this.level, K = b.K, d = hyp(b.x - h.x, b.z - h.z), v = hyp(h.vx, h.vz); b.t += dt; b.a = damp(b.a, b.gone ? 0 : 1, b.gone ? 3 : 4, dt); if (b.mode === 'held') return;
    if (b.mode === 'flee') { b.ft += dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += dt * (2.2 + b.ft * 3); if (b.ft > 0.75) b.gone = true; return; }
    if (((v > 3.6 && d < K.f && !this.netting) || (d < 2.3 && h.state === 'busy' && !this.netting) || (b.n && b.n.off) || (K.t && (K.t === 'n') !== this.dark_() && b.t > 14)) && b.a > 0.5) { this.spook(b); return; }
    const o = (r) => { for (let i = 0; i < 6; i++) { const a = R() * TAU, q = r * (0.4 + R() * 0.6), x = b.hx + Math.cos(a) * q, z = b.hz + Math.sin(a) * q; if (L.dryAt(x, z, 0.3) || (K.h === 'w' && this.depth(x, z) > -9)) { b.tx = x; b.tz = z; return; } } b.tx = b.hx; b.tz = b.hz; }, gy = b.n ? b.gy : Math.max(L.height(b.x, b.z), WATER_Y);
    if (K.go === 'flutter') {
      if (b.rest > 0) { b.rest -= dt; b.y = damp(b.y, gy + 0.3, 5, dt); b.vx = b.vz = 0; } else { if ((b.tt -= dt) < 0) { b.tt = 0.9 + R() * 1.6; o(3.4); if (R() < 0.2 && b.t > 4) b.rest = 1.8 + R() * 1.8; } const dx = b.tx - b.x, dz = b.tz - b.z, l = hyp(dx, dz) || 1, s = Math.min(1.7, l * 1.4); b.vx = damp(b.vx, (dx / l) * s, 3, dt); b.vz = damp(b.vz, (dz / l) * s, 3, dt); b.y = damp(b.y, gy + 1.15 + Math.sin(b.t * 2.3) * 0.32, 5, dt); if (l > 0.4) b.yaw += wrapA(Math.atan2(b.vx, b.vz) - b.yaw) * Math.min(1, dt * 4); } b.x += b.vx * dt; b.z += b.vz * dt;
    } else if (K.go === 'dart') { if ((b.tt -= dt) < 0) { b.tt = 1 + R() * 1.3; o(4.4); b.ox = b.x; b.oz = b.z; b.dq = 0; b.yaw = Math.atan2(b.tx - b.x, b.tz - b.z); } if (b.dq < 1) { b.dq = Math.min(1, b.dq + dt / 0.36); const u = 1 - (1 - b.dq) ** 3; b.x = lerp(b.ox, b.tx, u); b.z = lerp(b.oz, b.tz, u); } b.y = damp(b.y, gy + 1.15 + Math.sin(b.t * 9) * 0.03, 5, dt); }
    else if (K.go === 'hop') { if (b.hop > 0) { b.hop = Math.max(0, b.hop - dt / 0.42); const u = 1 - b.hop; b.x = lerp(b.ox, b.tx, u); b.z = lerp(b.oz, b.tz, u); b.y = gy + Math.sin(u * Math.PI) * 1; } else { b.y = gy; if ((b.tt -= dt) < 0) { b.tt = 1.6 + R() * 2.4; o(2.2); b.ox = b.x; b.oz = b.z; b.hop = 1; b.yaw = Math.atan2(b.tx - b.x, b.tz - b.z); if (b.id === 'cricket') { g.run_((function* () { for (let i = 0; i < 3; i++) { ting(g, 6 + (i % 2), 0.16); yield 0.16; } })()); } } } }
    else if (K.go === 'crawl') { if ((b.tt -= dt) < 0) { b.tt = 1.4 + R() * 2; o(1.6); } const dx = b.tx - b.x, dz = b.tz - b.z, l = hyp(dx, dz); if (l > 0.1) { b.x += (dx / l) * 0.32 * dt; b.z += (dz / l) * 0.32 * dt; b.yaw += wrapA(Math.atan2(dx, dz) - b.yaw) * Math.min(1, dt * 3); } b.y = gy + 0.08; }
    else if (b.id === 'cicada' && (b.tt -= dt) < 0) { b.tt = 3 + R() * 2; if (d < 12) g.sfx('sizzle', b, 0.22); }
  },
  // The nearest insect the net could reach.
  bugNear(h, r) { if (!this.sv.made.net) return null; let b = null, bd = r; for (const q of this.bugs || []) { if (q.gone || q.mode !== 'live' || q.a < 0.4) continue; const d = hyp(q.x - h.x, q.z - h.z); if (d < bd && Math.abs(q.y - h.dy - 0.8) < 2.4) { bd = d; b = q; } } return b; },
  // While the button is held the hero creeps with the net raised; letting go swings it.
  *net(h) {
    const g = this.g; let got = null, m = null; this.netting = 1;
    try {
      h.m.equip('l', null); h.m.equip('r', 'g_net', { grip: '1H_Axe' }); let clip = '';
      while (input.held.attack && !g.locked && !this.foeNear(h)) { const l = hyp(input.x, input.z), b = this.bugNear(h, 7), c = l > 0.15 ? 'Walking_A' : 'Idle_Combat'; h.moveMul = 0.42; if (c !== clip) { clip = c; h.play(c, { fade: 0.14 }); h.m.anim.speed = 0.9; } if (b) h.yawTo = Math.atan2(b.x - h.x, b.z - h.z); else if (l > 0.15) h.yawTo = Math.atan2(input.x, input.z); this.aimed = b; yield; }
      h.moveMul = 0; const t = this.bugNear(h, 3.4); if (t) h.yaw = h.yawTo = Math.atan2(t.x - h.x, t.z - h.z); h.play('1H_Melee_Attack_Chop', { speed: 2.2, from: 0.2, fade: 0.04, loop: false }); h.m.anim.speed = 1; yield 0.13; g.sfx('swing', h, 0.7); const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw); g.combat.dust(h.x + fx * 1.5, h.dy, h.z + fz * 1.5, 2, 0.6);
      let bd = 2.75; for (const b of this.bugs) { if (b.gone || (b.mode === 'flee' && b.ft > 0.3)) continue; const x = b.x - h.x, z = b.z - h.z, d = hyp(x, z); if (d > bd || (d > 0.7 && (x * fx + z * fz) / d < 0.3) || Math.abs(b.y - h.dy - 0.8) > 2.4) continue; bd = d; got = b; }
      if (!got) { for (const b of this.bugs) if (hyp(b.x - h.x, b.z - h.z) < 4.5 && b.mode === 'live') this.spook(b); yield 0.12; h.cancel = true; yield 0.24; return; }
      got.mode = 'held'; m = got.m; this.bugs.splice(this.bugs.indexOf(got), 1); g.sfx('pluck', h); g.sfx('found', h, 0.6); g.haptic?.(20); g.stop(0.05); g.parts.burst(12, { x: got.x, y: got.y, z: got.z, life: 0.6, size: 0.5, size1: 0.05, f: F.star, color: 0xfff0a0, add: 1 }, (q) => { const a = R() * TAU; q.vx = Math.cos(a) * 3; q.vz = Math.sin(a) * 3; q.vy = 1 + R() * 3; }); const res = this.netted(got, h), s = got.s * 1.15, x0 = got.x, y0 = got.y, z0 = got.z, top = h.dy + 2.75; this.look_(1);
      for (let u = 0; u < 1; u += g.dt / 0.28) { m.position.set(lerp(x0, h.x, u), lerp(y0, top, u) + Math.sin(u * Math.PI) * 0.5, lerp(z0, h.z + 0.2, u)); m.rotation.set(0, 0, 0); m.scale.setScalar(s); yield; }
      h.yaw = h.yawTo = 0; h.play('Cheer', { fade: 0.08 }); if (res.first) confetti(g, h.x, top, h.z, 18); const wing = got.K.go === 'flutter';
      for (let u = 0; u < 1.35; u += g.dt) { const o = clamp((u - 0.95) / 0.4); m.position.set(h.x + o * 1.6, top + Math.sin(u * 5) * 0.05 + o * 2.6, h.z + 0.2 - o); m.scale.set(s * (wing ? 0.45 + 0.55 * Math.abs(Math.sin(u * (o ? 22 : 5))) : 1) * (1 - o * 0.6), s * (1 - o * 0.6), s * (1 - o * 0.6)); h.cancel = u > 0.45; yield; }
    } finally { if (m) g.unmesh(m); this.look_(0); this.netting = 0; this.aimed = null; if (h.state !== 'dead') h.wear(); g.ui.verb?.(null); }
  },
  netted(b, h) { const g = this.g, sv = this.sv, K = b.K, res = this.record('bug', b.id); sv.nbug = (sv.nbug || 0) + 1; g.coins(h.x, h.dy + 1.6, h.z, Math.round(PAY[K.r] * 1.5 * (1 + sv.day * 0.07))); g.gainXp(5 * (K.r + 1) ** 2 * (1 + sv.day * 0.12)); g.track('bug', 1, b.id); g.ui.entry?.('bug', b.id, res); return res; },

  /* ---------- drawing ---------- */
  natureDraw(dt, sc) {
    const g = this.g; for (const f of this.shoal || []) { if (f.a < 0.03) continue; const L = LEN[f.K.s], s = Math.sin(f.yaw), c = Math.cos(f.yaw), w = Math.sin(f.t * (2.6 + f.v * 6)) * (0.3 + f.v * 0.05), y = WATER_Y + 0.03, a = 0.62 * f.a, tx = f.x - s * L * 0.98, tz = f.z - c * L * 0.98; g.decals.put(D.shadow, f.x, y, f.z, f.yaw, L * 1.05, L * 0.42, 0, 0x0b2438, a); g.decals.put(D.shadow, tx - Math.sin(f.yaw + w) * L * 0.12, y, tz - Math.cos(f.yaw + w) * L * 0.12, f.yaw + w, L * 0.34, L * 0.32, 0, 0x0b2438, a * 0.85); }
    for (const b of this.bugs || []) {
      if (b.mode === 'held') continue; const K = b.K, m = b.m, s = b.s * Math.max(0.01, b.a), side = K.go === 'hop'; let w = 1; if (K.go === 'flutter') w = b.rest > 0 ? 0.35 + 0.65 * Math.abs(Math.sin(b.t * 1.7)) : 0.25 + 0.75 * Math.abs(Math.sin(b.t * 11)); else if (K.go === 'dart' || b.mode === 'flee') w = 0.86 + 0.14 * Math.sin(b.t * 60); m.position.set(b.x, b.y, b.z); m.scale.set(s * w, s, s);
      if (side) { m.rotation.set(0.35, Math.sin(b.yaw) < 0 ? Math.PI : 0, b.hop > 0 ? 0.3 * Math.cos((1 - b.hop) * Math.PI) : 0); } else if (K.go === 'perch') m.rotation.set(0, 0, Math.sin(b.t * 0.9) * 0.08); else { const q = TILT[b.id] || 0.85; AX.y = Math.cos(q); AX.z = Math.sin(q); m.quaternion.setFromAxisAngle(AX, b.yaw - Math.PI); }
      if (!b.n) g.decals.put(D.shadow, b.x, b.K.go === 'flutter' || b.K.go === 'dart' ? Math.max(b.y - 1.2, this.level.height(b.x, b.z)) : this.level.height(b.x, b.z), b.z, 0, 0.34, 0.26, 0, 0x1c1230, 0.35 * b.a);
      if (b.id === 'firefly' && b.a > 0.3) { const q = 0.5 + 0.5 * Math.sin(b.t * 2.2); g.parts.put(b.x, b.y, b.z, 1.1 + q * 0.7, F.dot, 0xfff27a, 0.35 + q * 0.5, 0, 1); if (q > 0.7 && R() < dt * 8) g.light(b.x, b.y, b.z, 5, 0xfff09a, 0.3); } else if (K.r > 1 && R() < dt * 5) g.parts.add({ x: b.x + (R() - 0.5) * 0.8, y: b.y + (R() - 0.3) * 0.6, z: b.z + 0.2, vy: 0.4, life: 0.7, size: 0.42, size1: 0.05, f: F.spark6, color: K.r > 2 ? 0xffb0f0 : 0xffe07a, add: 1, vr: 3 });
      if (this.netting && this.aimed === b) { const p = 0.6 + Math.sin(b.t * 7) * 0.05; g.decals.put(D.ring, b.x, b.n ? this.level.height(b.x, b.z) : this.level.height(b.x, b.z), b.z, 0, p, p, 0, 0xfff0b0, 0.9); }
    }
    const G = this.fishing; if (!G) return; const h = G.h, m = G.m; G.dip = Math.max(0, G.dip - dt); if (G.yank > 0) G.yank -= dt; const float = G.state === 'cast' ? 0 : Math.sin(g.S.time * 3) * 0.05, down = G.state === 'bite' || G.state === 'pull' ? 0.42 : G.dip > 0 ? 0.22 * Math.sin(Math.min(1, G.dip / 0.26) * Math.PI) : 0; m.position.set(G.x, G.y + float - down, G.z); m.scale.setScalar(1.4); m.rotation.z = Math.sin(g.S.time * 2.1) * 0.12 + (G.state === 'pull' ? Math.sin(g.S.time * 21) * 0.5 : 0);
    if (G.state !== 'up') { const p = this.tip_(h), x0 = p.x, y0 = p.y, z0 = p.z, x1 = G.x, y1 = G.y + 0.55 + float - down, z1 = G.z, sag = G.state === 'bite' || G.state === 'pull' ? 0.02 : 0.55; let px = x0, py = y0, pz = z0; for (let i = 1; i <= 9; i++) { const u = i / 9, x = lerp(x0, x1, u), z = lerp(z0, z1, u), y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * sag, dx = x - px, dy = (y - py - (z - pz)) * 0.7071, l = hyp(dx, dy); g.parts.put((x + px) / 2, (y + py) / 2, (z + pz) / 2, 0.045, F.px, 0xfffaf0, 0.9, Math.atan2(dy, dx), 0, l / 0.045 + 0.5); px = x; py = y; pz = z; } }
    if (G.state === 'bite') { const k = 1 + 0.12 * Math.sin(g.S.time * 26); g.parts.put(h.x, h.dy + 3.25, h.z, 1.5 * k, F.dot, 0xffd23a, 0.55, 0, 1); this.word_('!', h, 3.2, 0xff5a3a, 46 * k * sc); g.decals.put(D.ring, G.x, WATER_Y + 0.03, G.z, 0, 1.4 * k, 1.4 * k, 0, 0xffd23a, 1); } else if (G.state === 'pull') { g.decals.put(D.circle, G.x, WATER_Y + 0.03, G.z, 0, 1.7, 1.7, clamp(G.pull), 0xffd23a, 1); this.word_('!!', h, 3.2, 0xffd23a, (34 + 4 * Math.sin(g.S.time * 20)) * sc); }
  },

  /* ---------- things in the ground ---------- */
  cracks(c) { const T = this.treat(), sv = this.sv, W = this.W, id = c.cx + ',' + c.cz, tk = 'c' + id; if (T.k[tk] || this.g.things.some((o) => !o.gone && o.tk === tk)) return; const first = sv.day === 1 && sv.vol === 1 && c.cx - Math.floor(W.start.x / 24) === 0 && c.cz - Math.floor(W.start.z / 24) === -1, r = rng(hashStr(`k${sv.seed}:${sv.vol}:${sv.day}:${id}`)); const want = !first && this.wanted?.(c) === 'crack'; if (!first && !want && r() > (this.sky_ === 'fog' ? 0.36 : 0.19)) return; const p = this.room(c, r, 0.9, first ? (x, z) => hyp(x - W.start.x * 2, z - W.start.z * 2) > 17 : null, 16); if (p) this.lay('crack', p[0], p[1], c, { tk }); },
  // Which relic lies there: mostly one that is still missing.
  buried() { const l = Object.keys(RELICS), miss = l.filter((k) => !this.get_('relic', k)); return miss.length && R() < 0.72 ? miss[ri(0, miss.length - 1)] : l[ri(0, l.length - 1)]; },
});

class Crack extends Toy {
  constructor(g, o) { super(g, o); this.m = this.add('star_crack', { s: 0.95 }); this.useR = 2.1; this.verb = ['파기', 'Dig']; }
  canUse() { return !this.busy && super.canUse(); }
  use() { this.busy = 1; const h = this.g.hero; h.do(this.dig(h)); }
  *dig(h) {
    const g = this.g, I = g.isle, sv = I.sv, { x, y, z } = this; let m = null;
    try {
      yield* dig(g, h, this, 3); this.show = 0; this.spent(); soil(g, x, y, z, 16); const id = I.buried(), q = meta(id), s = 1.05 / Math.max(q.max[0] - q.min[0], q.max[1] - q.min[1]), res = I.record('relic', id), top = h.dy + 2.5; m = g.mesh(id); I.look_(1); sv.nrelic = (sv.nrelic || 0) + 1; g.track('relic', 1, id); g.sfx('found', this); g.gainXp(12 * (1 + sv.day * 0.12)); if (!res.first) { g.coins(x, y + 1, z, 24 + sv.day * 6); g.drop(x + 0.8, z + 0.7, { gem: 1, from: this }); }
      for (let u = 0; u < 1; u += g.dt / 0.45) { m.position.set(lerp(x, h.x, u), lerp(y, top, easeOutBack(u)) + Math.sin(u * Math.PI) * 0.8, lerp(z, h.z + 0.2, u)); m.rotation.y = u * TAU; m.scale.setScalar(s * Math.min(1, 0.4 + u * 1.5)); yield; }
      g.ui.entry?.('relic', id, res); h.yaw = h.yawTo = 0; h.play('Cheer', { fade: 0.1 }); if (res.first) confetti(g, h.x, top, h.z, 22); for (let u = 0; u < 1.4; u += g.dt) { m.position.set(h.x, top + Math.sin(u * 5) * 0.05, h.z + 0.2); m.rotation.y = 0.5 + Math.sin(u * 2.4) * 0.6; m.scale.setScalar(s * (u < 1.2 ? 1 : (1.4 - u) * 5)); h.cancel = u > 0.5; yield; }
    } finally { if (m) g.unmesh(m); I.look_(0); if (this.show === 0) this.remove(); else this.busy = 0; }
  }
  update(dt) { super.update(dt); this.tip('crack'); if (R() < dt * 1.6) this.g.parts.add({ x: this.x + (R() - 0.5) * 1.2, y: this.y + 0.15, z: this.z + (R() - 0.5), vy: 0.8, life: 0.8, size: 0.4, size1: 0.05, f: F.spark6, color: 0xffe9b0, add: 1, vr: 2 }); }
  draw() { this.place(); }
}
addKinds({ crack: Crack });
void CU;
