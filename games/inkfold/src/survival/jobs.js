// Work for companions: beside the player, at a chosen spot, or alone at the far end of the island.
// Those out of sight are not walked step by step: what they gather is counted, and a paper plane brings it.
import { Isle, PLACE_N } from './isle.js';
import { FLORA } from './chunk.js';
import { FOOD, NODES, KIND, DAY, RAID } from './data.js';
import { CU } from './mesh.js';
import { Ally } from './ally.js';
import { HEROES } from '../data/heroes.js';
import { ENEMIES } from '../data/enemies.js';
import { rollItem } from '../data/items.js';
import { F } from '../gfx/fx.js';
import { input } from '../core/input.js';
import { t, josa } from '../core/i18n.js';
import { TAU, clamp } from '../core/math.js';

const R = Math.random;
export const HOLD = 52; // farther off than this they are out of sight
const PACE = 15; // how fast they travel when sent away, units a second
export const JOBS = {
  follow: { ic: 'party', n: ['함께 다니기', 'Come along'], d: ['곁에서 함께 싸우고 일을 거듭니다.', 'Fights at your side and helps with your work.'] },
  stay: { ic: 'shield', n: ['자리 지키기', 'Hold a place'], d: ['정해 준 자리를 지키며 다가오는 적과 싸웁니다.', 'Holds a place and fights whatever comes near.'] },
  wood: { ic: 'axe', n: ['나무 베기', 'Cut wood'], d: ['나무를 베어 모읍니다.', 'Fells trees and gathers the wood.'] },
  mine: { ic: 'pick', n: ['광석 캐기', 'Mine ore'], d: ['지금 곡괭이로 캘 수 있는 광석과 돌을 캡니다.', 'Mines stone and any ore your pickaxe can work.'] },
  forage: { ic: 'hand', n: ['채집', 'Forage'], d: ['먹을 것, 풀실, 종이를 모읍니다.', 'Gathers food, fibre and paper.'] },
  hunt: { ic: 'meat', n: ['사냥', 'Hunt'], d: ['적을 찾아 싸우며 고기, 가죽, 깃, 금화를 모읍니다.', 'Hunts for meat, hide, feathers and coins.'] },
  scout: { ic: 'eye', n: ['정찰', 'Scout'], d: ['섬을 돌며 지도를 밝힙니다.', 'Roams the island and fills in the map.'] },
};
// What each of them is best at. BEST is what they turn to when left on their own.
export const TALENT = { rian: { mine: 1.6, hunt: 1.15 }, sera: { scout: 1.7, hunt: 1.5 }, mori: { forage: 1.6, mine: 1.15 }, bram: { wood: 1.7, hunt: 1.15 } };
export const BEST = { rian: 'mine', sera: 'hunt', mori: 'forage', bram: 'wood' };
// Per minute and region, for someone without a talent.
const WOODS = [13, 17, 12, 11, 9, 7];
const FORAGE = [{ berry: 2.2, fiber: 3, wheat: 1.3, paper: 0.9 }, { mush: 2.6, fiber: 2.4, berry: 1.4, paper: 1 }, { pumpkin: 1.8, mush: 1.2, bone: 1.3, paper: 1.6 }, { iceberry: 2, paper: 2.4, berry: 0.8, fiber: 1 }, { pepper: 1.7, fiber: 1.8, coal: 1.2, paper: 1.8 }, { rose: 0.6, paper: 3.2, fiber: 1.6, coal: 1 }];
const HUNT = [{ meat: 1.5, feather: 1.6, jelly: 1.8 }, { meat: 1.9, hide: 1.8, feather: 1.1, jelly: 0.6 }, { bone: 3.2, jelly: 1.5, crystal: 0.06 }, { hide: 2.1, meat: 1.5, jelly: 1.3, iceberry: 0.5 }, { feather: 1.5, paper: 1.6, jelly: 1.4, coal: 0.9, iron: 0.35 }, { paper: 1.8, iron: 0.9, feather: 1.3, bone: 1, crystal: 0.12 }];
const BONUS = { quarry: { mine: 1.5 }, meteor: { mine: 1.4 }, farm: { forage: 1.6 }, tree: { wood: 1.5 }, giant: { forage: 1.35 }, camp: { hunt: 1.5 }, nest: { hunt: 1.4 }, graves: { hunt: 1.4 }, spring: { forage: 1.25 }, pond: { forage: 1.2 } };
const WORTH = { wood: 1, stone: 0.7, fiber: 0.8, paper: 1.2, coal: 1.6, copper: 2.4, iron: 3.4, silver: 4.4, ink: 4.4, crystal: 9, star: 8, hide: 1.7, feather: 1.6, jelly: 1.3, bone: 1.4 };
Object.assign(PLACE_N, {
  altar: ['제단', 'Altar'], throne: ['왕좌', 'Throne'], cage: ['우리', 'Cage'], sleeper: ['거대한 석상', 'Great statue'], ruin: ['무너진 집', 'Ruin'], chest1: ['상자가 있는 빈터', 'Clearing with a chest'], chest2: ['푸른 상자', 'Blue chest'], chest3: ['금빛 상자', 'Golden chest'], totem: ['싸움 말뚝', 'Battle totem'], camp: ['적의 야영지', 'Enemy camp'], quarry: ['채석장', 'Quarry'], farm: ['농장', 'Farm'], spring: ['샘', 'Spring'], statue: ['석상', 'Statue'], shrine: ['사당', 'Shrine'], ring: ['버섯 고리', 'Mushroom ring'], perch: ['높은 바위', 'High rock'], giant: ['거인의 꽃밭', "Giant's garden"], meteor: ['운석', 'Meteor'], library: ['버려진 서재', 'Lost library'], nest: ['둥지', 'Nest'], trader: ['떠돌이 상인', 'Wandering trader'], graves: ['묘지', 'Graves'], tree: ['큰 나무', 'Great tree'], islet: ['작은 섬', 'Islet'], pond: ['연못', 'Pond'],
});

Object.assign(Isle.prototype, {
  /* ---------- who does what ---------- */
  job(id) { return this.sv.jobs?.[id] || null; },
  away(id) { return id !== this.S.hero && !!this.job(id)?.away; },
  // Practice makes better: up to ten levels, earned by the minute.
  workLv(id) { return Math.min(10, Math.floor(Math.sqrt((this.S.heroes[id].wx || 0) / 3))); },
  talent(id, k) { return (TALENT[id][k] || 1) * (1 + 0.06 * this.workLv(id)); },
  // How well they can look after themselves: level and gear, both count.
  might(id) { const q = this.S.heroes[id].eq; let n = 0; for (const s of ['w', 'a', 'c']) if (q[s]) n += q[s].l + q[s].r * 0.8 + (q[s].p || 0) * 0.5; return this.S.lvl * 0.5 + (n / 3) * 0.5 + this.workLv(id) * 0.4; },
  placeAt(x, z) { const n = this.W.near[Math.floor(z / CU) * this.W.nc + Math.floor(x / CU)]; let b = null, bd = 1e9; if (n) for (const p of n.poi) { if (p.t === 'nook') continue; const d = Math.hypot(p.x * 2 - x, p.z * 2 - z) - p.r * 2; if (d < 22 && d < bd) { bd = d; b = p; } } return b; },
  // What a minute of work brings there.
  yields(id, k, x, z) {
    const b = this.W.biome(x / 2, z / 2), T = this.sv.tool, p = this.placeAt(x, z), l = []; if (k === 'wood') l.push(['wood', WOODS[b] * (0.7 + 0.3 * T.axe)]);
    else if (k === 'mine') { const o = FLORA[b].ore.map(([n, w]) => [NODES[n].y[0][0], w * (n === 'ore_crystal' ? 0.5 : 1), NODES[n].need || 0]).filter((q) => q[2] <= T.pick), s = o.reduce((a, q) => a + q[1], 0); for (const [r, w] of o) l.push([r, (4.4 * (0.7 + 0.22 * T.pick) * w) / s]); if (p?.t === 'meteor' && T.pick >= 3) l.push(['star', 0.8]); l.push(['stone', o.length ? 3 : 8]); }
    else if (k === 'forage') l.push(...Object.entries(FORAGE[b])); else if (k === 'hunt') l.push(...Object.entries(HUNT[b]));
    const bonus = BONUS[p?.t]?.[k] || 1, m = this.talent(id, k) * bonus * clamp(1 - 0.05 * (this.wildLv(x, z) - this.might(id) - 2), 0.5, 1); return { l: l.map(([r, v]) => [r, v * m]).sort((a, c) => c[1] * (WORTH[c[0]] || 1.2) - a[1] * (WORTH[a[0]] || 1.2)), bonus, p };
  },
  // The odds of being set upon there at night. Villages, bookmarks and the light of a fire are safe.
  peril(id, x, z) { const p = this.placeAt(x, z); if ((p && /village|start|mark/.test(p.t)) || this.lit(x, z)) return { safe: true, p: 0, lv: 1 }; const lv = Math.max(this.wildLv(x, z), Math.round(0.6 + 1.1 * this.sv.day + this.tough)); return { lv, p: clamp(0.3 + 0.07 * (lv - this.might(id)), 0.06, 0.85) }; },
  seen(x, z) { return this.fog[Math.floor(z / CU) * this.W.nc + Math.floor(x / CU)]; },
  // Known places for a job, the most rewarding first.
  spots(id, k) {
    const j = this.job(id), h = j?.away ? j : this.g.heroes[id], out = [], add = (x, z, o) => { const Y = this.yields(id, k, x, z), Q = this.peril(id, x, z), v = Y.l.reduce((a, [r, q]) => a + q * (WORTH[r] || 1.2), 0) * (1 - Q.p * 0.45); out.push({ x, z, Y, Q, v, d: Math.hypot(x - h.x, z - h.z), ...o }); };
    for (const p of this.W.pois) if (!/altar|throne|sleeper|islet|cage|margin|start|nook|cannon/.test(p.t) && this.seen(p.x * 2, p.z * 2)) add(p.x * 2, p.z * 2, { p, n: PLACE_N[p.t] || PLACE_N.mark }); const s = this.W.start; add(s.x * 2, s.z * 2 + 4, { n: PLACE_N.start }); const f = this.sv.builds.find((b) => b.k === 'mark') || this.sv.builds.find((b) => b.k === 'fire'); if (f) add(f.x, f.z + 2, { n: ['우리 기지', 'Our camp'], own: 1 }); if (this.pin) add(this.pin.x, this.pin.z, { n: ['지도에 찍은 곳', 'Pin on the map'], pin: 1 });
    out.sort((a, b) => (b.pin || 0) - (a.pin || 0) || b.v - a.v); const seen = new Set(), l = []; for (const q of out) { const key = q.pin || q.own ? 'x' + l.length : q.p?.t + ':' + this.W.biome(q.x / 2, q.z / 2); if (seen.has(key)) continue; seen.add(key); l.push(q); if (l.length >= 16) break; } return l;
  },
  // Give work. at: { x, z } somewhere else, or nothing for right here.
  order(id, k, at) {
    const g = this.g, L = g.hero, n = HEROES[id].name, J = (this.sv.jobs ||= {}), o = J[id], h = g.heroes[id]; if (id === this.S.hero) { if (k === 'follow') this.autoOff(); else this.autoOn(k); return true; } if (this.S.heroes[id].hp <= 0) { g.sfx('deny'); g.toast([`${josa(n[0], '은', '는')} 쓰러져 있습니다.`, `${n[1]} is down.`], 'heart'); return false; }
    const from = o?.away ? this.where(id) : { x: h.x, z: h.z }; if (k === 'follow') { if (!o) return true; if (o.away) { const d = Math.hypot(from.x - L.x, from.z - L.z); Object.assign(o, { k, x: L.x, z: L.z, fx: from.x, fz: from.z, go: clamp(d / PACE, 2.5, 110), auto: 0, sos: 0, soT: undefined }); o.T = o.go; g.toast([`${josa(n[0], '이', '가')} 돌아옵니다. ${mmss(o.go)}`, `${n[1]} is on the way back. ${mmss(o.go)}`], 'party'); } else { delete J[id]; h.ctl.say('back'); } g.sfx('page'); g.ui.jobs?.(); g.save(); return true; }
    const p = k === 'scout' ? from : at || { x: L.x, z: L.z }, d = Math.hypot(p.x - from.x, p.z - from.z), far = d > HOLD || !!o?.away || k === 'scout', j = (J[id] = { k, x: +p.x.toFixed(1), z: +p.z.toFixed(1), go: far && d > 4 ? clamp(d / PACE, 3, 130) : 0, fx: from.x, fz: from.z, acc: o?.acc || {}, bag: o?.bag || {}, m: 45 + R() * 20, away: far }); j.T = j.go;
    if (far) { if (h.visible && !o?.away) { h.ctl.say('leave'); this.vanish(h); } this.allies(); g.toast(j.go ? [`${n[0]}: ${JOBS[k].n[0]}, 도착까지 ${mmss(j.go)}`, `${n[1]}: ${JOBS[k].n[1]}, there in ${mmss(j.go)}`] : [`${n[0]}: ${JOBS[k].n[0]}`, `${n[1]}: ${JOBS[k].n[1]}`], JOBS[k].ic); } else h.ctl.say('order'); g.sfx('stampit'); g.track('order', 1, far ? 'far' : k); this.sv.norder = (this.sv.norder || 0) + 1; if (far) this.sv.nfar = (this.sv.nfar || 0) + 1; g.ui.jobs?.(); g.save(); return true;
  },
  where(id) { const j = this.job(id); if (!j?.away) { const h = this.g.heroes[id]; return { x: h.x, z: h.z }; } const q = j.go > 0 && j.T ? j.go / j.T : 0; return { x: j.x + ((j.fx ?? j.x) - j.x) * q, z: j.z + ((j.fz ?? j.z) - j.z) * q }; },
  puff(h) { const g = this.g; g.parts.burst(12, { life: 0.7, size: 0.36, f: F.page, color: h.def.color, drag: 2 }, (p) => { const b = R() * TAU; p.x = h.x; p.z = h.z; p.y = h.dy + R() * 2; p.vx = Math.cos(b) * 3; p.vz = Math.sin(b) * 3; p.vy = 1.5 + R() * 2.4; p.vr = 8; }); g.combat.dust(h.x, h.dy, h.z, 5); },
  vanish(h) { this.puff(h); this.g.sfx('page', h); h.act?.stop(); h.end(); h.clip = null; },
  // Into sight: the player has come near, or they have come back.
  appear(id, x, z) { const g = this.g, h = g.heroes[id], L = this.level; if (!g.map.loaded(x, z)) return false; const s = L.dryAt(x, z, 0.5) ? { x, z } : L.landSpot(x, z, 9); if (!s) return false; Object.assign(h, { x: s.x, z: s.z, air: 0, vair: 0, vx: 0, vz: 0, kx: 0, kz: 0, pt: 0 }); L.settle(h); if (h.state === 'dead') h.revive(); else { h.end(); h.clip = null; } this.sv.jobs[id].away = false; this.allies(); this.puff(h); return true; },

  /* ---------- the hours they spend ---------- */
  jobs(dt) {
    const g = this.g, sv = this.sv, S = this.S, L = g.hero, J = sv.jobs; if (this.auto) this.lead(dt); this.jT = (this.jT || 0) - dt; if (this.jT > 0 || !J) return; const q = 0.4 - this.jT; this.jT = 0.4;
    for (const id in J) {
      const j = J[id]; if (id === S.hero || !S.party.includes(id)) continue; const h = g.heroes[id], H = S.heroes[id];
      if (!j.away) { const d = L.distTo(h); if (j.auto && d < 30 && L.state !== 'dead' && h.state !== 'dead') { delete J[id]; h.ctl.say('met'); g.ui.jobs?.(); continue; } if (d > HOLD) { j.away = true; this.allies(); } else if (h.ctl.job && h.state !== 'dead') H.wx = (H.wx || 0) + q / 60; continue; }
      if (j.go > 0) { j.go -= q; if (j.go <= 0) this.arrive(id, j); continue; } if (H.hp <= 0) continue; if (j.sos > 0) { j.sos -= q; if (j.sos <= 0) this.verdict(id, j); continue; }
      if (this.night && j.soT !== undefined) { j.soT -= q; if (j.soT <= 0) { j.soT = undefined; this.cry(id, j); continue; } } if (j.k === 'scout') this.explore(id, j, q); else this.toil(id, j, q);
      if (j.k !== 'scout' && L.state !== 'dead' && Math.hypot(j.x - L.x, j.z - L.z) < 40) this.appear(id, j.x, j.z);
    }
    if (this.saved) this.relief();
  },
  arrive(id, j) { const g = this.g, L = g.hero, n = HEROES[id].name; j.go = 0; if (j.k === 'follow') { const bag = j.bag; if (!this.appear(id, L.x, L.z)) { j.go = 1; return; } delete this.sv.jobs[id]; const h = g.heroes[id]; h.ctl.rejoin(true); h.ctl.say('back'); for (const r in bag) this.pop(r, bag[r], h.x, h.gy, h.z); g.ui.jobs?.(); return; } g.ui.jobs?.(); if (j.k !== 'scout') g.toast([`${josa(n[0], '이', '가')} 도착해 일을 시작했습니다: ${JOBS[j.k].n[0]}`, `${n[1]} has arrived: ${JOBS[j.k].n[1]}`], JOBS[j.k].ic); },
  toil(id, j, q) { const H = this.S.heroes[id], Y = this.yields(id, j.k, j.x, j.z), k = this.night && j.k !== 'hunt' ? 0.4 : 1, o = this.workLv(id); H.wx = (H.wx || 0) + (q / 60) * k; if (this.workLv(id) > o) this.better(id); for (const [r, v] of Y.l) { const a = (j.acc[r] || 0) + (v * k * q) / 60, n = Math.floor(a); j.acc[r] = a - n; if (n) j.bag[r] = (j.bag[r] || 0) + n; } if (j.k === 'hunt') j.gold = (j.gold || 0) + (q / 60) * (4 + this.wildLv(j.x, j.z) * 1.4); j.m -= q; if (j.m <= 0) this.mail(id, j); },
  better(id) { const n = HEROES[id].name, l = this.workLv(id); this.g.toast([`${n[0]}의 일 솜씨가 늘었습니다: Lv.${l}`, `${n[1]} works better now: Lv.${l}`], 'star'); this.g.sfx('questDone', null, 0.6); },
  // Scouts walk from one blank patch of the map to the next.
  explore(id, j, q) {
    const g = this.g, W = this.W, C = W.nc, H = this.S.heroes[id]; H.wx = (H.wx || 0) + q / 60; if (this.night && !this.peril(id, j.x, j.z).safe && R() < 0.5) return; const at = (v) => Math.floor(v / CU);
    if (!j.to || this.fog[j.to[1] * C + j.to[0]]) { let b = null, bs = 1e9; const cx = at(j.x), cz = at(j.z); for (let a = 0; a < C; a++) for (let c = 0; c < C; c++) { if (this.fog[a * C + c] || W.at(W.D, c * 24 + 12, a * 24 + 12) < 3) continue; const d = Math.hypot(c - cx, a - cz) + R() * 2.4; if (d < bs) { bs = d; b = [c, a]; } } if (!b) { g.toast([`${josa(HEROES[id].name[0], '이', '가')} 섬 전체를 그렸습니다!`, `${HEROES[id].name[1]} has mapped the whole island!`], 'map'); this.order(id, 'follow'); return; } j.to = b; }
    const x = (j.to[0] + 0.5) * CU, z = (j.to[1] + 0.5) * CU, d = Math.hypot(x - j.x, z - j.z) || 1, v = Math.min(d, 5.4 * this.talent(id, 'scout') * q); j.x += ((x - j.x) / d) * v; j.z += ((z - j.z) / d) * v; const k = at(j.z) * C + at(j.x); if (k === j.last) return; j.last = k;
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const X = at(j.x) + c, Z = at(j.z) + a; if (X < 0 || Z < 0 || X >= C || Z >= C || this.fog[Z * C + X]) continue; this.fog[Z * C + X] = 1; for (const p of W.near[Z * C + X].poi) if (Math.floor(p.x / 24) === X && Math.floor(p.z / 24) === Z) this.spotted(id, p); }
  },
  spotted(id, p) { if (p.t === 'nook') return; const g = this.g, S = this.S, n = HEROES[id].name, b = 'isle/' + p.id; g.gainXp(3); if (/village|mark/.test(p.t) && id === 'sera' && !S.marks.includes(b)) { S.marks.push(b); g.sfx('bookmark'); g.toast([`세라가 ${josa(PLACE_N[p.t][0], '을', '를')} 지도에 그렸습니다. 이제 바로 갈 수 있습니다.`, `Sera has drawn a ${PLACE_N[p.t][1].toLowerCase()} on the map. You can travel there now.`], 'mark'); } else if (/village|mark|altar|cage|throne|quarry|meteor|chest3|library/.test(p.t)) { g.sfx('quest', null, 0.6); g.toast([`${josa(n[0], '이', '가')} 찾았습니다: ${PLACE_N[p.t]?.[0] || ''}`, `${n[1]} has found: ${PLACE_N[p.t]?.[1] || ''}`], 'eye'); } this.onSpot?.(id, p); },

  /* ---------- the paper post ---------- */
  mail(id, j) {
    const g = this.g; if (!Object.keys(j.bag).length && !(j.gold >= 1)) { j.m = 15; return; } if (g.lock || g.boss || g.turning || g.hero.state === 'dead' || (g.inCombat && (j.wait = (j.wait || 0) + 1) < 8)) { j.m = 4; return; } j.wait = 0; j.m = 58 + R() * 26;
    const L = g.hero, a = Math.atan2(j.x - L.x, j.z - L.z), m = g.mesh('mail_plane', HEROES[id].color); (this.planes ||= []).push({ m, id, bag: j.bag, gold: Math.floor(j.gold || 0), a, t: 0 }); j.bag = {}; j.gold = 0; g.sfx('gust', null, 0.35);
  },
  // Planes swoop in from where the sender is, drop the load over the player and sail on.
  post(dt, sc) {
    const g = this.g, L = g.hero; if (!this.planes?.length) return; this.planes = this.planes.filter((q) => {
      q.t += dt; const u = q.t / 2.5, s = (0.5 - u) * 44, y = L.y + 2.7 + Math.abs(s) * 0.34 + Math.sin(q.t * 3) * 0.15; q.x = L.x + Math.sin(q.a) * s + Math.cos(q.a) * 0.6; q.z = L.z + Math.cos(q.a) * s * 0.8 - 0.6; q.m.position.set(q.x, y, q.z); q.m.rotation.set(s > 0 ? 0.24 : -0.3, q.a + Math.PI, Math.sin(q.t * 4) * 0.25, 'YXZ'); q.m.scale.setScalar(1.15);
      if (R() < dt * 26) g.parts.add({ x: q.x, y, z: q.z, life: 0.5, size: 0.3, size1: 0.05, f: F.dot, color: 0xfff6dc, a: 0.7, add: 0.4 }); if (Math.abs(s) < 9) { const v = g.tv.set(q.x, y + 0.9, q.z), o = g.over.tmp; g.e.project(v, o); if (!o.behind) g.over.text(t(HEROES[q.id].name), o.x, o.y, 14 * sc, 0xfff6dc); }
      if (!q.done && s < 1.2) { q.done = 1; g.sfx('pluck', L, 0.8); if (this.deliver(q.bag)) g.toast([`${HEROES[q.id].name[0]}의 소포 일부를 상자에 넣었습니다.`, `Part of ${HEROES[q.id].name[1]}'s parcel went into a chest.`], 'chest'); for (const r in q.bag) this.pop(r, q.bag[r], q.x, L.y, q.z, null, 2.2); if (q.gold) g.coins(q.x, y - 0.4, q.z, q.gold); this.sv.nmail = (this.sv.nmail || 0) + 1; } if (u < 1) return true; g.unmesh(q.m); return false;
    });
  },
  // Everything still in the air counts at once.
  postNow() { const g = this.g; for (const q of this.planes || []) { if (!q.done) { this.deliver(q.bag); for (const r in q.bag) this.take(r, q.bag[r], r in FOOD, true); if (q.gold) this.S.gold += q.gold; } g.unmesh(q.m); } this.planes = []; },

  /* ---------- alone in the dark ---------- */
  // Nightfall: who of those out there will be attacked, and when.
  duskJobs() { const J = this.sv.jobs; for (const id in J || {}) { const j = J[id]; if (!this.away(id) || j.go > 0 || this.S.heroes[id].hp <= 0 || j.soT !== undefined || j.sos > 0) continue; const Q = this.peril(id, j.x, j.z); if (!Q.safe && R() < Q.p) j.soT = 10 + R() * Math.max(10, DAY.dawn - this.sv.t - 55); } },
  cry(id, j) { const g = this.g, n = HEROES[id].name; if (g.boss || this.chief || g.locked) { j.sos = 0.1; return; } j.sos = 32; g.sfx('alert'); g.sfx('horn', null, 0.5); g.haptic(40); g.toast([`${josa(n[0], '이', '가')} 습격당했습니다! 얼굴을 누르면 바로 바꿔 싸울 수 있습니다.`, `${n[1]} is under attack! Press their face to jump in and fight.`], 'skull'); g.hint('sos'); g.ui.jobs?.(); },
  // Nobody came: they win or fall by themselves.
  verdict(id, j) {
    const g = this.g, n = HEROES[id].name, H = this.S.heroes[id], lv = this.peril(id, j.x, j.z).lv || 1, win = R() < clamp(0.5 + 0.075 * (this.might(id) - lv), 0.08, 0.92); j.sos = 0; g.ui.jobs?.(); if (win) { H.hp = Math.max(1, Math.round(H.hp * (0.35 + R() * 0.4))); j.gold = (j.gold || 0) + 8 + lv * 3; for (const [r, v] of this.yields(id, 'hunt', j.x, j.z).l.slice(0, 3)) j.bag[r] = (j.bag[r] || 0) + Math.ceil(v * 1.4); g.toast([`${josa(n[0], '이', '가')} 혼자서 적을 물리쳤습니다!`, `${n[1]} fought them off alone!`], 'star'); g.sfx('questDone', null, 0.6); return; }
    H.hp = 0; for (const r in j.bag) j.bag[r] = Math.floor(j.bag[r] / 2); g.sfx('down'); g.toast([`${josa(n[0], '이', '가')} 쓰러졌습니다. 새벽에 일어나 다시 일합니다.`, `${n[1]} has fallen, and will get up at dawn.`], 'heart'); g.ui.last.php = null;
  },
  dawnJobs() { const J = this.sv.jobs; for (const id in J || {}) { if (id === this.S.hero || !J[id].away) continue; const H = this.S.heroes[id], st = this.g.calc(id); J[id].soT = undefined; J[id].sos = 0; H.hp = Math.max(H.hp, Math.round(st.hp * (H.hp > 0 ? 1 : 0.6))); } this.g.ui.jobs?.(); this.g.ui.last.php = null; },

  /* ---------- taking over someone far away ---------- */
  async jump(id) {
    const g = this.g, S = this.S, J = (this.sv.jobs ||= {}), j = J[id], n = HEROES[id].name, no = (a, b, ic) => { g.sfx('deny'); g.toast([a, b], ic); return false; }; if (!j || g.turning || g.locked) return false; if (S.heroes[id].hp <= 0) return no(`${josa(n[0], '은', '는')} 쓰러져 있습니다. 새벽에 일어납니다.`, `${n[1]} is down until dawn.`, 'heart'); if (g.boss || this.chief) return no('우두머리 앞에서는 자리를 뜰 수 없습니다.', 'You cannot leave with a chief at your heels.', 'skull'); if (j.go > 0) return no(`${josa(n[0], '은', '는')} 아직 가는 중입니다. ${mmss(j.go)} 뒤에 바꿀 수 있습니다.`, `${n[1]} is still on the way. ${mmss(j.go)} to go.`, 'boot');
    this.autoOff(); const sos = j.sos > 0, o = g.hero, at = { x: j.x, z: j.z }, own = j.auto ? null : j; for (const q of S.party) { if (q === id || J[q]?.away) continue; const h = g.heroes[q]; if (J[q]) { if (q === S.hero) { J[q].x = h.x; J[q].z = h.z; } J[q].away = true; continue; } J[q] = { k: BEST[q], x: +h.x.toFixed(1), z: +h.z.toFixed(1), go: 0, acc: {}, bag: {}, m: 40 + R() * 20, auto: 1, away: true }; } void o;
    if (own) { own.away = false; own.sos = 0; own.soT = undefined; } else delete J[id]; g.sfx('swap'); await this.warp(at.x, at.z, { name: [`${n[0]}에게`, `To ${n[1]}`], who: id }); g.swapCd = 0.5; g.hero.inv = 1.2; if (sos) this.rescue(id); g.track('jump'); this.sv.njump = (this.sv.njump || 0) + 1; return true;
  },
  // The player arrived in time: the attackers are here.
  rescue(id) {
    const g = this.g, I = this, h = g.hero, lv = Math.max(1, this.peril(id, h.x, h.z).lv || 1), day = this.sv.day + (this.sv.vol - 1) * 12, pool = RAID.filter((q) => q[2] <= day + 1 && q[2] > day - 16), list = []; let left = (5 + 2.4 * Math.min(day, 9)) * this.rule.foe; this.level.updateFlow(h.x, h.z, 36); g.ui.region([`${josa(HEROES[id].name[0], '을', '를')} 구하세요`, `Save ${HEROES[id].name[1]}`], ['몰려온 적을 모두 물리치세요', 'Beat everyone who came']); g.audio?.fight?.(true); g.sfx('war', null, 0.7);
    g.run_((function* () { for (let i = 0; i < 9 && left > 0.5; i++) { const q = pool[(R() * pool.length) | 0]; if (q[1] > left + 0.8) continue; left -= q[1]; const s = I.spot(9, 15, ENEMIES[q[0]].fly) || I.spot(10, 20, true); if (!s) continue; const e = g.spawn(q[0], s.x, s.z, { lv, spawn: true, leash: 1e9, hpMul: 1.3, atkMul: 1.5 }); e.aggro = true; e.raid = true; e.noOffer = true; I.mobs.add(e); list.push(e); g.combat.ink(s.x, I.level.height(s.x, s.z), s.z, 8, 0x2a1f4a, 1.2); yield 0.14; } I.saved = { id, list, lv }; })());
  },
  relief() { const g = this.g, q = this.saved, h = g.hero; if (h.state === 'dead' || q.list.some((e) => !e.dead && !e.gone)) return; this.saved = null; if (!q.list.length) return; g.sfx('clear'); g.slow(0.3, 0.6); g.coins(h.x, h.dy + 1.2, h.z, 20 + q.lv * 6); g.drop(h.x, h.z + 1, { item: rollItem(q.lv + 1, { r: R() < 0.3 ? 2 : 1, cls: g.classes() }) }); g.gainXp(20 + q.lv * 8); this.sv.nsave = (this.sv.nsave || 0) + 1; g.toast([`${josa(HEROES[q.id].name[0], '을', '를')} 지켜 냈습니다!`, `${HEROES[q.id].name[1]} is safe!`], 'crown'); },

  /* ---------- letting the leader work alone ---------- */
  autoOn(k) { const g = this.g, L = g.hero; if (k === 'follow' || k === 'scout' || L.state === 'dead') return; this.stopPlan?.(true); this.auto = this.sv.auto = { k, x: +L.x.toFixed(1), z: +L.z.toFixed(1), lead: 1 }; if (!(L.ctl instanceof Ally)) L.ctl = new Ally(this, L); input.clear(); g.sfx('stampit'); g.ui.autoTag?.(k); },
  autoOff() { if (!this.auto) return; const g = this.g, L = g.hero; this.auto = this.sv.auto = null; if (L.ctl !== input) { L.ctl = input; if (L.state === 'busy') { L.act?.stop(); L.end(); L.clip = null; if (L.state !== 'dead') L.wear(); } } g.ui.autoTag?.(null); },
  lead(dt) { const g = this.g, L = g.hero; if (input.x || input.z || Object.values(input.held).some(Boolean) || L.state === 'dead') { this.autoOff(); return; } if (g.locked) return; L.ctl.update(dt, 0); if (this.eatT <= 0 && (L.ctl.hp < 0.5 || this.sv.hunger < 22) && this.meal()) this.eat(); },

  /* ---------- work near the player ---------- */
  // The nearest piece of work of a kind round a place. bad: what could not be reached.
  nodeFor(h, j, taken, bad) {
    const T = this.sv.tool; let b = null, bs = 1e9; for (const n of this.level.nodesNear(j.x, j.z, 27)) { const N = NODES[n.name]; if (!N || n.id === undefined || n.off || KIND[N.kind] !== j.k || taken.includes(n) || bad.has(n) || (N.need || 0) > (T[N.tool] || 0)) continue; const s = Math.hypot(n.x - h.x, n.z - h.z) + (Math.abs(n.y - h.gy) > 1.1 ? 14 : 0) - (N.kind === 'ore' ? 12 : 0); if (s < bs) { bs = s; b = n; } } return b;
  },
  // Nothing left here: move on to fresh ground a little farther away, out of sight.
  wander(id) { const j = this.job(id), W = this.W; if (!j) return; const b = W.biome(j.x / 2, j.z / 2); for (let i = 0; i < 40; i++) { const a = R() * TAU, d = 60 + R() * 60, x = j.x + Math.cos(a) * d, z = j.z + Math.sin(a) * d; if (W.at(W.D, x / 2, z / 2) < 6 || (i < 25 && W.biome(x / 2, z / 2) !== b)) continue; const h = this.g.heroes[id]; this.vanish(h); Object.assign(j, { fx: h.x, fz: h.z, x: +x.toFixed(1), z: +z.toFixed(1), go: d / 9, T: d / 9, away: true }); this.allies(); this.g.toast([`${josa(HEROES[id].name[0], '이', '가')} 일감을 찾아 조금 더 멀리 갑니다.`, `${HEROES[id].name[1]} goes a little farther to find more work.`], JOBS[j.k].ic); return; } },

  /* ---------- while the game was closed ---------- */
  // Twenty minutes away count as one minute of work, twelve at the most.
  idle(ms) {
    const s = Math.min(ms / 20000, 720), out = []; if (s < 45) return null; const l = { ...(this.sv.jobs || {}) }; if (this.sv.auto) l[this.S.hero] = this.sv.auto; for (const id in l) { const j = l[id]; if (!this.S.party.includes(id) || j.k === 'follow' || j.k === 'stay' || j.k === 'scout' || this.S.heroes[id].hp <= 0) continue; const got = {}; for (const [r, v] of this.yields(id, j.k, j.x, j.z).l) { const n = Math.round((v * s) / 60); if (n) { got[r] = n; this.take(r, n, r in FOOD, true); } } this.S.heroes[id].wx = (this.S.heroes[id].wx || 0) + s / 60; if (Object.keys(got).length) out.push([id, j.k, got]); } this.sv.auto = null; return out.length ? out : null;
  },
});
export const mmss = (s) => { const q = Math.max(1, Math.round(s)); return `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; };
