// What is carried and where it is kept: a bag with so many slots, bundles on the ground for what does not fit, and chests.
import { Isle } from './isle.js';
import { RES, FOOD, BUILD, RECIPES, stackOf, kindOf } from './data.js';
import { CU } from './mesh.js';
import { Thing, addKinds, makeThing } from '../world/things.js';
import { WATER_Y } from '../world/map.js';
import { D, F } from '../gfx/fx.js';
import { blockId } from '../data/blocks.js';
import { t } from '../core/i18n.js';
import { TAU } from '../core/math.js';

export const SLOTS = 20; // to begin with
const BAGS = RECIPES.filter((r) => r.bag), R = Math.random, MAXSACK = 14;
const slotsOf = (s) => { let n = 0; for (const id in s || {}) if (s[id] > 0) n += Math.ceil(s[id] / stackOf(id)); return n; };
const free = (s, id, open) => { const h = s?.[id] || 0, k = stackOf(id); return Math.ceil(h / k) * k - h + Math.max(0, open) * k; };

Object.assign(Isle.prototype, {
  /* ---------- the bag ---------- */
  // The list a thing is counted in.
  shelf(id) { const sv = this.sv; return id in RES ? sv.res : id in FOOD ? sv.food : (sv.goods ||= {}); },
  cap() { let n = SLOTS; for (const r of BAGS) if (this.sv.made[r.id]) n += r.bag; return n; },
  used() { const sv = this.sv; return this.S.inv.length + slotsOf(sv.goods) + slotsOf(sv.food) + slotsOf(sv.res); },
  // How many more of a thing fit into the bag.
  fits(id) { return free(this.shelf(id), id, this.cap() - this.used()); },
  gearFits() { return this.used() < this.cap(); },
  has(id, n = 1) { return this.amount(id) >= n; },
  // What the hero has at hand: in the bag and in the chests close by.
  amount(id) { let n = this.shelf(id)[id] || 0; for (const b of this.chests || []) n += b.it?.[id] || 0; return n; },
  // The bag pays first, then the chests.
  pay(c) { for (const id in c) { const s = this.shelf(id), k = Math.min(c[id], s[id] || 0); let n = c[id] - k; if (k > 0 && (s[id] -= k) <= 0) delete s[id]; for (const b of this.chests || []) { if (n <= 0) break; n -= this.chestTake(b, id, n); } } this.g.ui.last.res = null; },
  // Something new is in hand. What the bag cannot hold goes into a chest close by, or into a bundle on the ground.
  take(id, n, food, quiet) {
    const bl = blockId(id); if (bl) { this.gotBrick(bl, n); if (!quiet) this.g.ui.got?.(id, n, this.sv.odd[bl], false); return; }
    const sv = this.sv, s = this.shelf(id), k = Math.min(n, this.fits(id)), fresh = !sv.got[id], kind = kindOf(id); let left = n - k; if (k > 0) s[id] = (s[id] || 0) + k; sv.got[id] = (sv.got[id] || 0) + n; const nw = kind !== 'made' && this.note?.(kind, id);
    if (left > 0) { for (const b of this.chests || []) if ((left -= this.chestPut(b, id, left)) <= 0) break; if (left > 0) this.spill({ [id]: left }); this.fullSay(left > 0); } if (fresh) this.learnt?.(id); this.g.ui.last.res = null; if (!quiet) this.g.ui.got?.(id, n, this.amount(id), food, nw);
  },
  fullSay(out) { const T = this.S.time; if ((this.fullT || 0) > T) return; this.fullT = T + 14; const g = this.g; g.sfx('deny', null, 0.6); g.toast(out ? ['가방이 가득 찼습니다. 남은 것은 발밑 보따리에 담았습니다.', 'Your bag is full. The rest is in a bundle at your feet.'] : ['가방이 가득 차 가까운 상자에 넣었습니다.', 'Your bag is full, so it went into the chest close by.'], 'bag'); if (out) g.hint('fullbag'); },
  // Throw away by hand: it stays where it is put until someone picks it up.
  toss(id, n) { const h = this.g.hero, s = this.shelf(id), k = Math.min(n, s[id] || 0); if (k <= 0) return; s[id] -= k; if (s[id] <= 0) delete s[id]; const a = h.yaw; this.spill({ [id]: k }, { x: h.x + Math.sin(a) * 1.5, z: h.z + Math.cos(a) * 1.5, hand: 1 }); this.g.sfx('drop', h); this.g.ui.last.res = null; },
  tossGear(it) { const l = this.S.inv, i = l.indexOf(it), h = this.g.hero; if (i < 0) return; l.splice(i, 1); this.spill({}, { x: h.x + Math.sin(h.yaw) * 1.5, z: h.z + Math.cos(h.yaw) * 1.5, gear: [it], hand: 1 }); },
  // Sort of what a building is worth when it is taken apart in the bag.
  scrapOf(k) { const o = {}, c = BUILD[k].c; for (const id in c) { const n = Math.floor(c[id] * 0.75); if (n) o[id] = n; } return o; },

  /* ---------- bundles on the ground ---------- */
  spill(it, { x, z, gear, hand } = {}) {
    const g = this.g, h = g.hero, L = this.level, l = (this.sv.sacks ||= []), at = x !== undefined; x ??= h.x; z ??= h.z; let q = null, bd = hand ? 2.4 : 6; for (const s of l) { const d = Math.hypot(s.x - x, s.z - z); if (!!s.d === !!hand && d < bd) { bd = d; q = s; } } if (!q && l.length >= MAXSACK) q = l.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a));
    if (!q) { const y = L.height(x, z), ok = (u, v) => L.dryAt(u, v, 0.45) && Math.abs(L.height(u, v) - y) < 0.6; if (!at || !ok(x, z)) for (let i = 0; i < 10; i++) { const a = h.yaw + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.62, u = x + Math.sin(a) * 1.3, v = z + Math.cos(a) * 1.3; if (ok(u, v)) { x = u; z = v; break; } } q = { x: +x.toFixed(1), z: +z.toFixed(1), it: {} }; if (hand) q.d = 1; l.push(q); const c = L.chunkAt(q.x, q.z); if (c?.ready) this.sackUp(q, c.key); }
    for (const id in it) q.it[id] = (q.it[id] || 0) + it[id]; if (gear?.length) (q.gear ||= []).push(...gear); return q;
  },
  sackUp(q, ck) { const th = makeThing(this.g, { type: 'sack', q, x: q.x, z: q.z, ck, key: 'sack' + q.x + ',' + q.z }); if (th) this.g.things.push(th); return th; },
  sacksIn(c) { for (const q of this.sv.sacks || []) if (Math.floor(q.x / CU) === c.cx && Math.floor(q.z / CU) === c.cz) this.sackUp(q, c.key); },
  // Take as much as fits. Tells whether anything did.
  unsack(q, dry) { let n = 0; for (const id in q.it) { const k = Math.min(q.it[id], this.fits(id)); if (k <= 0) continue; if (dry) return true; n += k; if ((q.it[id] -= k) <= 0) delete q.it[id]; this.take(id, k, id in FOOD); } while (q.gear?.length && this.gearFits()) { if (dry) return true; const it = q.gear.pop(); this.S.inv.push(it); if (n++ < 3) this.g.ui.item(it); } return n > 0; },
  // Everything at once?
  fitsAll(q) { let open = this.cap() - this.used() - (q.gear?.length || 0); for (const id in q.it) { const h = this.shelf(id)[id] || 0, k = stackOf(id); open -= Math.ceil((h + q.it[id]) / k) - Math.ceil(h / k); } return open >= 0; },
  // The belongings from the last island wait beside the hero.
  unload() { const m = this.sv.moving, h = this.g.hero; if (!m) return; this.sv.moving = null; this.spill(m.it, { x: h.x + 2, z: h.z + 1, gear: m.gear, hand: 1 }); this.g.toast(['옮겨 온 짐이 곁의 보따리에 있습니다.', 'Your belongings are in the bundle beside you.'], 'bag'); },
  sackDone(q) { return !Object.keys(q.it).length && !q.gear?.length; },

  /* ---------- chests ---------- */
  // A bundle opens like a chest without a limit.
  chestCap(b) { return b.k ? BUILD[b.k].slots : 9999; },
  chestUsed(b) { return slotsOf(b.it) + (b.gear?.length || 0); },
  chestFits(b, id) { return free(b.it, id, this.chestCap(b) - this.chestUsed(b)); },
  chestPut(b, id, n) { const k = Math.min(n, this.chestFits(b, id)); if (k > 0) { b.it ||= {}; b.it[id] = (b.it[id] || 0) + k; } return Math.max(0, k); },
  chestTake(b, id, n) { const k = Math.min(n, b.it?.[id] || 0); if (k > 0 && (b.it[id] -= k) <= 0) delete b.it[id]; return k; },
  // Every store of this kind on the island, wherever it stands.
  allChests() { return this.sv.builds.filter((b) => BUILD[b.k]?.slots); },
  // Between bag and chest. n: how many; tells how many moved.
  stow(b, id, n) { const s = this.shelf(id), k = this.chestPut(b, id, Math.min(n, s[id] || 0)); if (k > 0 && (s[id] -= k) <= 0) delete s[id]; this.g.ui.last.res = null; return k; },
  fetch_(b, id, n) { const k = Math.min(n, b.it?.[id] || 0, this.fits(id)); if (k > 0) { this.chestTake(b, id, k); const s = this.shelf(id); s[id] = (s[id] || 0) + k; } this.g.ui.last.res = null; return k; },
  // Everything of which the chest already holds some, or all materials.
  stowAll(b, all) { let n = 0; const sv = this.sv; for (const s of [sv.res, sv.food, sv.goods]) for (const id of Object.keys(s || {})) if (all ? id in RES : b.it?.[id] > 0) n += this.stow(b, id, s[id]); return n; },
  fetchAll(b) { let n = 0; for (const id of Object.keys(b.it || {})) n += this.fetch_(b, id, b.it[id]); while (b.gear?.length && this.gearFits()) { this.S.inv.push(b.gear.pop()); n++; } return n; },
  // A chest that is gone leaves what was in it lying there.
  empty_(b) { const it = b.it || {}, gear = b.gear || []; delete b.it; delete b.gear; if (Object.keys(it).length || gear.length) this.spill(it, { x: b.x, z: b.z, gear }); },
  // The post finds a place for what the bag cannot hold: any chest of the island will do.
  deliver(bag) { let some = false, open = Math.max(0, this.cap() - this.used()); for (const id in bag) { let n = bag[id]; const s = this.shelf(id), k = Math.min(n, free(s, id, open)), was = Math.ceil((s[id] || 0) / stackOf(id)); open -= Math.ceil(((s[id] || 0) + k) / stackOf(id)) - was; if (k < n) for (const b of this.allChests()) { const m = this.chestPut(b, id, n - k); n -= m; if (m) { some = true; this.sv.got[id] = (this.sv.got[id] || 0) + m; } if (n <= k) break; } bag[id] = n; if (n <= 0) delete bag[id]; } return some; },
});

class Sack extends Thing {
  constructor(g, o) { super(g, o); this.add('sack', { s: 0.92 }); this.useR = 1.9; this.verb = ['담기', 'Pick up']; this.age = 0; this.wait = this.q.d ? 0 : 1.4; if (this.y < WATER_Y) this.y = WATER_Y - 0.1; }
  canUse() { return super.canUse() || Math.abs(this.g.hero.y - this.y) < 1.4; }
  use() { const g = this.g; if (!g.isle.fitsAll(this.q)) { g.sfx('chest', this, 0.6); g.ui.openChest(this.q, this); } else this.grab(); }
  grab() { const g = this.g, I = g.isle, q = this.q; if (!I.unsack(q)) return false; g.sfx('pluck', this); for (let i = 0; i < 8; i++) { const a = R() * TAU; g.parts.add({ x: this.x, y: this.dy + 0.5, z: this.z, vx: Math.cos(a) * 2.4, vz: Math.sin(a) * 2.4, vy: 2 + R() * 2, life: 0.5, size: 0.4, size1: 0.1, f: F.star, color: 0xffe08a, add: 1 }); } this.over(); return true; }
  over() { const I = this.g.isle, l = I.sv.sacks, i = l.indexOf(this.q); if (!I.sackDone(this.q)) return false; if (i >= 0) l.splice(i, 1); this.remove(); return true; }
  update(dt) { super.update(dt); const g = this.g, h = g.hero; this.age += dt; this.wait -= dt; if (Math.abs(h.x - this.x) < 4 && this.over()) return; if (this.q.d || this.wait > 0 || g.locked || h.state === 'dead' || Math.hypot(h.x - this.x, h.z - this.z) > 1.8) return; this.wait = 0.5; if (g.isle.unsack(this.q, true)) this.grab(); }
  draw(dt, sc) { const g = this.g, near = Math.hypot(g.hero.x - this.x, g.hero.z - this.z); this.lift = this.y < WATER_Y ? Math.sin(this.t * 2) * 0.05 : 0; this.place(); g.decals.put(D.shadow, this.x, this.y, this.z, 0, 0.7, 0.6, 0, 0x1c1230, 0.4); g.decals.put(D.glow, this.x, this.y, this.z, 0, 1.5, 1.5, 0, 0xffd23a, 0.35 + 0.1 * Math.sin(this.t * 3)); if (near < 9) { const n = Object.keys(this.q.it).length + (this.q.gear?.length || 0); this.label(t([`보따리 (${n}가지)`, `Bundle (${n})`]), sc, 1.6, 0xffe9a8, 12); } }
}
addKinds({ sack: Sack });
