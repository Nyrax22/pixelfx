// The game itself: one loaded map, the party, everything that moves, and the rule that ties them together —
// the world can be folded flat at any moment.
import * as THREE from 'three';
import { Engine } from './gfx/engine.js';
import { Particles, Decals, Slashes, Overlay, D, F } from './gfx/fx.js';
import { U, foldAt, MAX_LIGHTS } from './gfx/uniforms.js';
import { geometry } from './gfx/models.js';
import { worldMat, depthMat } from './gfx/materials.js';
import { Combat } from './combat/combat.js';
import { Level } from './world/level.js';
import { makeThing } from './world/things.js';
import { Hero } from './actors/hero.js';
import { Enemy } from './actors/enemy.js';
import { Runner } from './core/run.js';
import { input } from './core/input.js';
import { t, lang } from './core/i18n.js';
import { settings, saveSlot } from './core/save.js';
import { clamp, damp, TAU } from './core/math.js';
import { HEROES } from './data/heroes.js';
import { lvGain } from './data/enemies.js';
import { RARITY, rollItem, itemName, BASES, UNIQ, itemPower, rollUniq, uniqOf } from './data/items.js';
import { powerFold, powerKill } from './combat/powers.js';
import { heroStats, xpNeed, MAXLV, BAG } from './rpg/state.js';
import { THEMES } from './data/themes.js';
import { REGIONS } from './world/regions.js';
import { makeCreature } from './gfx/creatures.js';
import { Actor } from './actors/actor.js';
import { Doll } from './actors/doll.js';
import { arm, traitDraw, traitStand } from './combat/traits.js';

// Difficulty: damage taken, how many enemies may attack at once, pause between attacks.
export const DIFFS = [{ dmg: 0.6, tokens: 1, rest: 1.6, hp: 0.85 }, { dmg: 1, tokens: 2, rest: 1, hp: 1 }, { dmg: 1.45, tokens: 3, rest: 0.6, hp: 1.2 }];
const DEP = depthMat({});
export class Game {
  constructor(canvas) {
    const e = (this.e = new Engine(canvas)); this.parts = new Particles(e.scene); this.decals = new Decals(e.scene); this.slashes = new Slashes(e.scene); this.over = new Overlay(e); this.combat = new Combat(this); this.runner = new Runner(); this.tv = new THREE.Vector3(); this.tmp = {};
    this.level = null; this.mode = 'idle'; this.paused = true; this.lock = 0; this.flat = false; this.S = null; this.heroes = {}; this.hero = null; this.mates = []; this.enemies = []; this.things = []; this.npcs = []; this.lights = []; this.extra = []; this.run = {}; this.boss = null; this.ui = null; this.audio = null; this.quests = null; this.hid = false; this.hidT = 0; this.doll = null; this.foldCd = 0; this.foldMax = 1; this.nudge = 0; this.ambT = 0; this.tokens = 0; this.dt = 0; this.stopT = 0; this.slowT = 0; this.slowK = 1; this.kNow = 1; this.ink = 100; this.ult = 0; this.foldCd = 0; this.inkWait = 0; this.focusUse = null; this.camAt = null; this.flowT = 0; this.zoomT = 0; this.zoomV = 1; this.flashA = 0; this.secondT = 0; this.sw = {}; this.stCache = {}; this.hover = 0; this.god = false; this.shotT = 0; this.perfT = 0; this.combatT = 0; this.snap = true;
    this.fl = document.createElement('div'); this.fl.className = 'flash'; document.body.append(this.fl);
  }
  get locked() { return this.lock > 0 || this.mode !== 'play'; }
  get diff() { return DIFFS[this.S?.diff ?? 1]; }
  get inCombat() { return this.combatT > 0; }
  t(p, v) { return t(p, v); }
  run_(gen) { return this.runner.start(gen); }
  // Run fn once every scene is over (menus must not open inside one).
  after(fn) { const g = this; this.run_((function* () { while (g.lock) yield; yield 0.05; fn(); })()); }
  get region() { return REGIONS[this.map?.reg || this.map?.id]; }
  sfx(n, at, vol = 1) { if (!this.audio) return; let pan = 0, v = vol; if (at && at !== this.hero && this.hero) { const dx = at.x - this.hero.x, dz = at.z - this.hero.z, d = Math.hypot(dx, dz); v *= clamp(1.25 - d / 26); pan = clamp(dx / 16, -0.8, 0.8); } if (v > 0.02) this.audio.sfx(n, v, pan); }
  haptic(ms) { if (settings.haptic) try { if (window.InkfoldNative?.vibrate) window.InkfoldNative.vibrate(ms); else navigator.vibrate?.(ms); } catch { /* no motor */ } }
  toast(p, icon) { this.ui.toast(t(p), icon); }
  hint(id) { this.ui.hint?.(id); }
  title3(name, color) { this.ui.skillName?.(t(name), color); }
  track(k, n = 1, d) { if (k === 'splash') this.S.st.splash = (this.S.st.splash || 0) + 1; this.quests?.track(k, n, d); }
  foes() { return this.enemies; }
  // Those of the party who stand in the world. In the story that is the hero alone, on the island everyone freed.
  friends() { const h = this.hero, l = h && h.state !== 'dead' ? [h] : []; for (const m of this.mates) if (m.state !== 'dead') l.push(m); return l; }

  /* ---- numbers ---- */
  stats(id) { return (this.stCache[id] ||= this.calc(id)); }
  calc(id) { const s = heroStats(this.S, id); s.guard = 0; this.boon?.(s); return s; }
  dirty() { this.stCache = {}; for (const id of this.S.party) { const h = this.S.heroes[id], m = this.stats(id).hp; if (h.hp > m) h.hp = m; } }
  weaponOf(id) { const it = this.S?.heroes[id]?.eq.w; if (!it) return null; const b = BASES[it.b]; return { model: b.m, scale: b.s || 1, tint: it.q ? UNIQ[it.q].tint : undefined }; }
  get lvCap() { return this.isle ? 99 : MAXLV; }
  get inkMax() { return this.stats(this.hero.id).inkMax; }
  gainUlt(v) { const o = this.ult; this.ult = Math.min(100, this.ult + v * (this.S.heroes[this.hero.id].sk.ult ? 1 : 0)); if (o < 100 && this.ult >= 100) { this.sfx('ultReady'); this.ui.ultReady?.(); } }
  heal(h, v, quiet) { const s = this.S.heroes[h.id], m = this.stats(h.id).hp, n = Math.min(m - s.hp, v); if (n <= 0) return 0; s.hp = Math.min(m, s.hp + n); if (!quiet || n >= 1) this.over.pop('+' + Math.max(1, Math.round(n)), h.x, h.y + h.h, h.z, { color: 0x8fe07a, size: quiet ? 13 : 22 }); return n; }
  addGold(v) { v = Math.round(v); this.S.gold += v; this.S.st.gold += Math.max(0, v); this.ui.gold?.(v); }
  gainXp(v) {
    const S = this.S; v = Math.round(v * (1 + this.stats(this.hero.id).xp)); const M = this.lvCap; if (S.lvl >= M) return; S.xp += v; let up = 0; while (S.lvl < M && S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; up++; } if (S.lvl >= M) S.xp = 0; if (!up) return;
    this.dirty(); for (const id in S.heroes) { S.heroes[id].sp += up; S.heroes[id].hp = this.calc(id).hp; } S.fp += up; const h = this.hero; this.sfx('levelup'); this.ui.levelUp(S.lvl, up); this.haptic(30); this.combat.ring(h.x, h.dy, h.z, 4, 0xffe08a, 0.7); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; this.parts.add({ x: h.x + Math.cos(a) * 1.1, y: h.dy + 0.2, z: h.z + Math.sin(a) * 1.1, vy: 4 + Math.random() * 4, life: 0.9 + Math.random() * 0.4, size: 0.5, size1: 0.1, f: F.star, color: [0xffe08a, 0xfff6d0, 0xffb84a][i % 3], add: 1, drag: 1.5, vr: 4 }); } this.quests?.check();
  }
  give(it, quiet) { const S = this.S; if (S.inv.length >= BAG) { const w = S.inv.filter((q) => !q.lock).sort((a, b) => itemPower(a) - itemPower(b))[0]; if (w) { S.inv.splice(S.inv.indexOf(w), 1); this.addGold(20 + w.l * 4); this.toast(['가방이 가득 차 약한 장비를 팔았습니다.', 'Bag full: sold your weakest piece.']); } } it.n = 1; S.inv.push(it); if (it.r >= 3) S.st.epic = (S.st.epic || 0) + 1; if (!quiet) { this.ui.item(it); this.sfx(it.r >= 3 ? 'rare' : 'item'); } if (it.q) { (S.uq ||= {})[it.q] = (S.uq[it.q] || 0) + 1; this.found?.('uniq', it.q); this.save?.(); } this.track('item', 1, it); return it; }

  // The piece of gear that only this chief, guardian or king has. The first time it is sure to fall.
  relic(by, x, z, lv, p = 0.35) { const S = this.S, id = uniqOf(by); if (!id || (S.uq?.[id] && Math.random() > p)) return; this.drop(x, z, { item: rollUniq(id, lv, [HEROES[S.hero].weapon, ...this.classes()]) }); this.sfx('rare', { x, z }); }

  /* ---- time ---- */
  stop(s) { this.stopT = Math.min(0.16, Math.max(this.stopT, s)); }
  slow(k, s) { this.slowK = k; this.slowT = Math.max(this.slowT, s); }
  zoom(z, s) { this.zoomV = z; this.zoomT = s; }
  flash(a, color = 0xffffff) { if (settings.shake === 0) a *= 0.35; this.fl.style.transition = 'none'; this.fl.style.background = '#' + color.toString(16).padStart(6, '0'); this.fl.style.opacity = a; requestAnimationFrame(() => requestAnimationFrame(() => { this.fl.style.transition = 'opacity .45s ease-out'; this.fl.style.opacity = 0; })); }
  light(x, y, z, r, color, life = 0.3) { this.lights.push({ x, y, z, r, c: new THREE.Color(color), t: 0, life }); }

  /* ---- loose meshes ---- */
  mesh(name, tint) { const m = new THREE.Mesh(geometry(name), worldMat({ actor: true })); if (tint) m.material.uniforms.uTint.value.set(tint); m.customDepthMaterial = DEP; m.castShadow = true; m.frustumCulled = false; this.e.scene.add(m); this.extra.push(m); return m; }
  unmesh(m) { this.e.scene.remove(m); m.material.dispose(); const i = this.extra.indexOf(m); if (i >= 0) this.extra.splice(i, 1); }
  spike(name, x, z, s = 1, life = 0.5) { this.run_(this.spikeGen(name, x, z, s, life)); }
  *spikeGen(name, x, z, s, life) { const m = this.mesh(name), y = this.level.height(x, z), yaw = Math.random() * TAU; m.rotation.y = yaw; let q = 0; while (q < life + 0.35) { q += this.dt; const up = q < 0.09 ? q / 0.09 : q < 0.16 ? 1.12 - ((q - 0.09) / 0.07) * 0.12 : q > life ? Math.max(0, 1 - (q - life) / 0.3) : 1; m.position.set(x, y * (1 - foldAt(x, z)), z); m.scale.set(s * (0.6 + 0.4 * up), Math.max(0.01, s * up), s * (0.6 + 0.4 * up)); yield; } this.unmesh(m); }
  // A flying cut thrown by a finishing blow (the Echoing Line power).
  wave2(h) { const s = Math.sin(h.yaw), c = Math.cos(h.yaw); this.sfx('gust', h, 0.6); this.combat.shoot(h, { x: h.x + s * 1.2, z: h.z + c * 1.2, y: h.y + 1.05, yaw: h.yaw, speed: 17, life: 0.55, r: 1.1, m: 0.9, kb: 5, pierce: 9, multi: 1, orb: 0.7, orbF: F.smear, color: 0xffe08a, core: 0xfffbe8, tr: { f: F.streak, size: 1, life: 0.2, every: 0.02, along: 1 } }); }
  // A ground shockwave: it runs along the floor, so it misses anyone folded flat or in the air.
  wave(src, x, z, R, speed, m, color = 0xff8a4a) { this.run_(this.waveGen(src, x, z, R, speed, m, color)); }
  *waveGen(src, x, z, R, speed, m, color) { let r = 1.4; const y = this.level.height(x, z); const hit = new Set(); const lv = this.level.map.levelAt(x, z); while (r < R) { r += speed * this.dt; const a = clamp((R - r) / 2) * 0.9; if (!this.flat) this.decals.put(D.ring, x, y, z, r, r / 0.88, r / 0.88, 0, color, a); for (let i = 0; i < 3 && !this.flat; i++) { const q = Math.random() * TAU; this.parts.add({ x: x + Math.cos(q) * r, y: y + 0.1, z: z + Math.sin(q) * r, vy: 2.5, life: 0.3, size: 0.6, size1: 0.2, f: F.puff, color: 0xe9d3a8, a: 0.7 }); } if (!this.flat) for (const h of this.friends()) if (!hit.has(h) && h.air < 0.6 && Math.abs(Math.hypot(h.x - x, h.z - z) - r) < 0.55 && this.level.map.levelAt(h.x, h.z) === lv) { hit.add(h); h.hurt(src, { m, kb: 6, kx: h.x - x, kz: h.z - z }); } yield; } }

  /* ---- folding ---- */
  // How long the page has to rest once it stands up again. A fold slips past nearly anything, so on the island that takes patience;
  // guardians see through it, so against them it comes back sooner. A perfect flip needs no rest at all.
  foldWait() { const b = this.boss && !this.boss.dead ? 4 : this.isle ? 8 : this.inCombat ? 3.5 : 0.7; const s = this.stats(this.hero.id); return b * (1 - Math.min(0.6, (s.foldCd || 0) + (s.pow.crown ? 0.3 : 0))); }
  inkDrain() { return (this.isle ? 11 : 9) * (this.stats(this.hero.id).pow.crown ? 0.65 : 1); } // ink a second while flat
  // Folded, the party is only a drawing on the ground: ordinary foes lose it and fall upon the paper doll left in its place.
  hide() {
    const h = this.hero; if (this.mode !== 'play' || this.lock > 0) return; const near = this.enemies.filter((e) => !e.dead && !e.asleep && e.distTo(h) < (e.aggro ? 30 : 10)); this.hid = true; this.hidT = 0; (this.doll ||= new Doll(this)).stand(h, near.length > 0); let n = 0;
    for (const e of near) if (!e.sees) n += e.aggro ? 1 : 0; else if (e.aggro && e.distTo(h) < 15) this.over.pop(t(['안 속아!', 'Not fooled!']), e.x, e.y + e.h + 0.5, e.z, { color: 0xc58aff, size: 17, split: false, life: 1 }); if (n) { this.track('hide', n); if (this.isle) this.isle.sv.nhide = (this.isle.sv.nhide || 0) + 1; } this.ui.hidden?.(true, n);
  }
  // Seen again: by striking, or by standing up.
  reveal() { if (!this.hid) return; this.hid = false; this.doll?.tear(); this.ui.hidden?.(false); }
  tryFold() {
    const h = this.hero, S = this.S; if (this.locked || h.state === 'dead') return false; if (this.foldCd > 0) { if (S.flags.fold) { this.sfx('deny'); this.ui.inkLow?.(); } return false; } if (!S.flags.fold) return false; if (this.flatLock > 0 || this.dimLock > 0) { this.sfx('deny'); this.toast(this.dimLock > 0 ? ['왕명 때문에 접거나 펼칠 수 없습니다!', 'The decree holds the page still!'] : this.flatMsg || ['높이가 없어 펼칠 수 없습니다!', 'There is no height left to unfold into!']); return false; }
    if (!this.flat) { if (this.ink < 12) { this.sfx('deny'); this.ui.inkLow?.(); return false; } if (this.noFold) { this.sfx('deny'); this.toast(this.noFold); return false; } this.ink -= 4; this.setFlat(true); return true; }
    const s = this.level.unfoldSpot(h.x, h.z, 1.15); if (!s) { this.sfx('deny'); this.toast(['여기서는 펼칠 수 없습니다. 땅 위로 가세요.', 'No room to unfold here. Get over solid ground.']); this.e.addKick(0.12, 0, 1); return false; } h.x = s.x; h.z = s.z; this.setFlat(false); return true;
  }
  setFlat(on, quiet) {
    const h = this.hero, L = this.level, st = this.stats(h.id); this.flat = on; h.foldT = 0; h.air = h.vair = 0; h.pt = Math.min(h.pt, 0.12); const sly = this.hid; this.foldCd = 0.3; if (on) { this.fold0 = L.height(h.x, h.z); this.wet = false; } else if (!quiet) { this.foldCd = this.foldMax = this.foldFree ? 0.3 : this.foldWait(); this.foldFree = false; if (this.isle && (this.wet || Math.abs(L.height(h.x, h.z) - this.fold0) > 0.9)) { this.isle.sv.ncross = (this.isle.sv.ncross || 0) + 1; this.track('cross'); } } this.inkWait = 0.45; L.ground(h, on, on); for (const m of this.mates) if (m.state !== 'dead') m.ctl.fold(on); this.e.fold(on, h.x, h.z); this.flowT = 0; if (!quiet) { this.sfx(on ? 'fold' : 'unfold'); this.haptic(12); } this.audio?.fold(on); this.ui.flat(on); this.S.st.folds++; this.track('fold');
    this.parts.burst(16, { y: h.dy + 0.3, life: 0.6, size: 0.3, f: F.scrap, drag: 2 }, (q) => { const a = Math.random() * TAU, v = 5 + Math.random() * 6; q.x = h.x; q.z = h.z; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 1 + Math.random() * 3; q.vr = 9; q.color = on ? [0xb3a3e9, 0x7cc4e0, 0xfff6dc][(Math.random() * 3) | 0] : [0xfff6dc, 0xf7c96c, 0x93c257][(Math.random() * 3) | 0]; });
    // Standing up throws back whoever is near, and out of hiding it takes them by surprise.
    const wide = !on && h.id === 'bram', pop = ((st.shock || 0) + (on ? 0 : (sly ? 1 : 0.4) + (st.pow.boom ? 2.5 : 0))) * (wide ? 2 : 1), far = wide ? 5 : 3.7; if (!on) for (const m of [h, ...this.mates]) traitStand(m); if ((pop || st.pow.press) && !quiet && this.mode === 'play') { let n = 0; for (const e of this.combat.arc(h, { range: far, up: 4 })) { n++; if (pop) this.combat.hit(h, e, { m: pop, kb: on ? 7 : 9, heavy: on ? 0 : 1, multi: 1 }); if (!e.dead && (on ? st.pow.press : sly && !e.sees)) e.status('stun', on ? 1.5 : 1.1); } if (n || st.shock) this.combat.ring(h.x, h.dy, h.z, far, on ? 0xb3a3e9 : 0xffd27a, 0.4); if (n && !on) { this.sfx('slam', h, 0.6); this.e.addShake(0.35); } } if (on && !quiet) this.hide(); else this.reveal(); if (!quiet && this.mode === 'play') for (const m of [h, ...this.mates]) powerFold(m, on);
    if (!on) for (const e of this.enemies) { if (e.dead || e.fly || e.boss || e.distTo(h) > 32) continue; if (L.dryAt(e.x, e.z, 0.1)) { L.ground(e, false); e.air = 0; continue; } const s = L.unfoldSpot(e.x, e.z, 5); this.combat.ink(e.x, 0.2, e.z, 14, 0xa8ecf0, 1.4); this.sfx('splash', e); if (s) { e.x = s.x; e.z = s.z; L.ground(e, false); e.air = 0; e.hp -= e.maxHp * (e.elite ? 0.12 : 0.4); this.over.pop(t(['풍덩!', 'SPLASH!']), e.x, e.y + e.h, e.z, { color: 0xa8ecf0, size: 24, split: false }); this.track('splash'); if (e.hp <= 0) e.die({}); else e.status('stun', 1.6); } else { e.hp = 0; this.track('splash'); e.die({}); } }
  }
  popUp() { // out of ink: the page stands up by itself
    const h = this.hero, s = this.level.unfoldSpot(h.x, h.z, 5); this.ink = 0; if (s) { const far = Math.hypot(s.x - h.x, s.z - h.z) > 0.8; if (far) this.combat.ink(h.x, 0.2, h.z, 12, 0xa8ecf0); h.x = s.x; h.z = s.z; } else { this.combat.ink(h.x, 0.2, h.z, 18, 0xa8ecf0, 1.4); h.x = this.safe.x; h.z = this.safe.z; const S = this.S.heroes[h.id]; S.hp = Math.max(1, S.hp - this.stats(h.id).hp * 0.1); this.e.hurt = 0.7; this.sfx('splash'); this.toast(['잉크가 말라 물에 빠졌습니다.', 'Out of ink over open water!']); } this.setFlat(false); this.ui.inkLow?.(); this.hint('inkout');
  }
  perfect(kind, src) {
    const h = this.hero; if (this.perfT > 0) return; this.perfT = 0.6; arm(h); h.inv = Math.max(h.inv, 0.55); h.focus = 2.5; this.slow(0.2, 0.85); this.gainUlt(kind === 'flip' ? 9 : 5); const st = this.stats(h.id); if (kind === 'flip') { if (this.flat) this.foldFree = true; else this.foldCd = Math.min(this.foldCd, 0.3); this.ink = st.pow.refund ? this.inkMax : Math.min(this.inkMax, this.ink + 28); this.S.st.perfect++; this.track('perfect'); if (src?.status && !src.boss) src.status('stun', 1.1); else src?.brkMax && (src.brk += 14); }
    this.sfx('perfect'); this.haptic(18); this.e.punch = 1; this.over.pop(t(kind === 'flip' ? ['퍼펙트 플립!', 'PERFECT FLIP!'] : ['완벽 회피!', 'PERFECT DODGE!']), h.x, h.y + h.h + 0.5, h.z, { color: kind === 'flip' ? 0x9fe0ff : 0xfff0a0, size: 27, split: false, life: 1.1, big: 0.6, dx: 0 }); this.combat.ring(h.x, h.dy, h.z, 3.4, 0xbfe8ff, 0.5);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; this.parts.add({ x: h.x, y: h.dy + 1, z: h.z, vx: Math.cos(a) * 8, vz: Math.sin(a) * 8, vy: 1, life: 0.5, size: 0.6, size1: 0.05, f: F.star, color: 0xdff4ff, add: 1, drag: 4 }); }
  }

  /* ---- kills, drops, breakables ---- */
  onKill(e, cols) {
    if (e.once && !this.enemies.some((q) => q !== e && !q.dead && q.once === e.once)) this.S.flags[e.once] = 1;
    const S = this.S, h = this.hero, d = e.d, m = lvGain(e.level) * (e.elite ? 5 : 1); void cols; e.releaseTok(); S.st.kills++; S.beast[e.type] = (S.beast[e.type] || 0) + 1; this.ink = Math.min(this.inkMax, this.ink + 10); this.gainXp((e.xp ?? d.exp) * m * (1 + Math.max(-0.7, Math.min(0.3, (e.level - S.lvl) * 0.1)))); this.track('kill', 1, e.type); if (e.elite) this.track('elite', 1, e.type); e.onDie?.(e); if (e.by?.pw) powerKill(e.by, e); this.isle?.onKill(e);
    if (e.boss) return; const g = Math.round(d.gold * m * (0.8 + Math.random() * 0.5) * (1 + this.stats(h.id).gold) * (this.isle?.night && this.isle.ev === 'gold' ? 2 : 1)); this.coins(e.x, e.dy + 0.6, e.z, g); const luck = this.stats(h.id).luck + (e.elite ? 2.2 + (e.mods?.length || 0) * 0.7 : 0), p = e.elite || e.gear ? 1 : (d.big ? 0.4 : 0.11) * (e.noLoot ? 0.3 : 1) * (this.isle ? (e.raid ? 0.6 : 0.45) : 1); if (Math.random() < p) this.drop(e.x, e.z, { item: rollItem(Math.max(1, e.level), { luck, cls: this.classes() }) }); if (e.elite) this.drop(e.x, e.z, { gem: 2 + ((e.level / 5) | 0) }); else if (Math.random() < (d.big ? 0.5 : 0.07)) this.drop(e.x, e.z, { gem: 1 }); const low = S.heroes[h.id].hp / this.stats(h.id).hp; if (Math.random() < (low < 0.4 ? 0.3 : 0.09) * (e.elite ? 3 : 1)) this.drop(e.x, e.z, { heart: 1 });
  }
  classes() { return this.S.party.map((i) => HEROES[i].weapon); }
  coins(x, y, z, g) { if (g <= 0) return; const n = Math.min(14, 2 + Math.round(Math.sqrt(g))); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 2 + Math.random() * 3; this.parts.add({ x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 5 + Math.random() * 3, grav: 15, drag: 0.6, life: 0.95 + Math.random() * 0.35, size: 0.42, f: F.coin, color: 0xffffff, vr: (Math.random() - 0.5) * 7, seek: this.hero, fadeOut: 0.06, floor: y - 0.4 }); } this.addGold(g); this.run_(this.coinSnd(n)); if (this.stats(this.hero.id).pow.greed) this.heal(this.hero, this.stats(this.hero.id).hp * 0.01, true); }
  *coinSnd(n) { yield 0.55; for (let i = 0; i < Math.min(4, n); i++) { this.sfx('coin', null, 0.5); yield 0.07; } }
  drop(x, z, o) { const a = Math.random() * TAU; this.things.push(makeThing(this, { type: 'drop', x, z, a, ...o })); }
  breakProps(src, range, arc) { for (const p of this.things) if (p.breakable && !p.gone && p.inDim() && Math.hypot(p.x - src.x, p.z - src.z) < range + (p.r || 0.5)) { const a = Math.abs(((Math.atan2(p.x - src.x, p.z - src.z) - src.yaw + Math.PI * 5) % TAU) - Math.PI); if (a < arc / 2 + 0.3 || Math.hypot(p.x - src.x, p.z - src.z) < 1.1) p.hit(src); } }

  /* ---- party ---- */
  setParty() { for (const id of this.S.party) if (!this.heroes[id]) { const h = (this.heroes[id] = new Hero(this, id, { x: this.hero?.x || 0, z: this.hero?.z || 0 })); h.visible = false; h.m.visible = false; } this.hero = this.heroes[this.S.hero] || this.heroes[this.S.party[0]]; for (const id in this.heroes) this.heroes[id].visible = this.heroes[id] === this.hero; this.isle?.allies(); }
  swapTo(id, forced) {
    if (this.isle?.away(id)) { this.isle.jump(id); return true; } const S = this.S, o = this.hero; if (id === S.hero || !S.party.includes(id) || S.heroes[id].hp <= 0 || (!forced && (this.locked || this.swapCd > 0 || o.state === 'hit'))) { if (!forced) this.sfx('deny'); return false; }
    const h = this.heroes[id]; S.hero = id; this.hero = h; this.swapCd = 0.9; if (this.isle) this.isle.handOver(o, h); else { o.act?.stop(); o.end(); o.visible = false; o.m.visible = false; Object.assign(h, { x: o.x, z: o.z, yaw: o.yaw, yawTo: o.yawTo, gy: o.gy, lv: o.lv, air: 0, vair: 0, vx: o.vx, vz: o.vz, kx: 0, kz: 0, foldT: 9, visible: true, clip: null, inv: 0.45 }); h.end(); } this.sfx('swap'); this.combat.ring(h.x, h.dy, h.z, 2.6, h.def.color, 0.35); this.parts.burst(12, { x: h.x, z: h.z, life: 0.6, size: 0.26, f: F.scrap, color: h.def.color, drag: 2 }, (q) => { const a = Math.random() * TAU; q.y = h.dy + Math.random() * 2; q.vx = Math.cos(a) * 5; q.vz = Math.sin(a) * 5; q.vy = 2; q.vr = 9; }); if (!this.locked) for (const e of this.combat.arc(h, { range: 2.8 })) this.combat.hit(h, e, { m: 0.8, kb: 7 }); this.ui.party?.(); this.track('swap'); return true;
  }
  nextHero() { const P = this.S.party, i = P.indexOf(this.S.hero); for (let k = 1; k < P.length; k++) { const id = P[(i + k) % P.length]; if (this.S.heroes[id].hp > 0 && !this.isle?.away(id)) return this.swapTo(id); } return false; }
  potion() { if (this.isle) { this.isle.eat(); return; } const S = this.S, h = this.hero, s = S.heroes[h.id], m = this.stats(h.id).hp; if (h.state === 'dead' || this.locked) return; if (S.pot <= 0 || s.hp >= m) { this.sfx('deny'); if (S.pot <= 0) this.toast(['물약이 없습니다. 책갈피에서 쉬면 채워집니다.', 'No potions left. Rest at a bookmark to refill.']); return; } S.pot--; this.heal(h, m * 0.45 * (1 + (S.tree.pot || 0) * 0.08)); this.sfx('potion'); this.parts.burst(14, { life: 0.9, size: 0.5, size1: 0.1, f: F.heart, color: 0x8fe07a, add: 0.6 }, (q) => { q.x = h.x + (Math.random() - 0.5) * 1.4; q.z = h.z + (Math.random() - 0.5); q.y = h.dy + Math.random(); q.vy = 1.5 + Math.random() * 2; }); }
  onHeroDown(h) { if (h !== this.hero) { h.ctl.down?.(); return; } this.slow(0.25, 0.7); this.sfx('down'); this.haptic(60); if (this.standing()) this.run_(this.autoSwap()); else this.run_(this.gameOver()); }
  standing() { const S = this.S, h = this.hero, l = S.party.filter((i) => S.heroes[i].hp > 0 && !this.isle?.away(i)); return this.isle ? l.sort((a, b) => this.heroes[a].distTo(h) - this.heroes[b].distTo(h))[0] : l[0]; }
  *autoSwap() { yield 0.9; const id = this.standing(); if (id) this.swapTo(id, true); else yield* this.gameOver(); }
  *gameOver() { if (this.isle) { yield* this.isle.fallen(); return; } this.S.st.deaths++; yield 0.9; this.ui.gameOver(); }
  restAll() { const S = this.S; for (const id in S.heroes) S.heroes[id].hp = this.calc(id).hp; S.pot = S.potMax; this.ink = this.inkMax; for (const id in this.heroes) if (this.heroes[id].state === 'dead') this.heroes[id].revive(); }
  save() { const S = this.S; if (!S || this.noSave) return; this.isle?.stamp(); S.time = Math.round(S.time); saveSlot(S.slot, S); }

  /* ---- scripts ---- */
  // Runs a story script with the controls taken away.
  *scene(gen) { this.lock++; this.ui.cine?.(true); this.hero.vx = this.hero.vz = 0; try { yield* gen; } finally { this.lock--; if (!this.lock) { this.ui.cine?.(false); this.ui.hideSay?.(); this.camAt = null; } input.clear(); } }
  // Lines: { w: speaker id, t: [ko, en], ask: [[ko, en], ...] }. Returns the index of the last answer.
  *talk(lines) { this.lock++; let pick; try { for (const l of [].concat(lines)) { const r = this.ui.say(l); yield () => r.done; if (r.pick !== undefined) pick = r.pick; } } finally { this.lock--; if (!this.lock) this.ui.hideSay?.(); input.clear(); } return pick; }
  *lookAt(x, z, s = 1) { this.lock++; try { this.camAt = { x, z, k: 0.7 }; yield s + 0.7; this.camAt = null; yield 0.45; } finally { this.lock--; this.camAt = null; } }
  setSwitch(k, on) { if (!k) return; this.sw[k] = on ? 1 : 0; for (const q of [...this.things]) q.check?.(k); this.map.onSwitch?.(this, k, on); }
  npc(id) { return this.npcs.find((n) => n.id === id); }

  /* ---- loading a map ---- */
  clearMap() { this.hid = false; this.foldCd = 0; if (this.doll) { this.doll.remove(); this.doll = null; } if (this.isle && !this.isle.keep) this.isle.leave(); if (this.gp) { this.gp.remove(); this.gp = null; } this.runner.clear(); this.combat.clear(); this.parts.clear(); this.decals.clear(); for (const l of [this.enemies, this.things, this.npcs]) { for (const o of l) if (!o.gone) o.remove(); l.length = 0; } for (const m of [...this.extra]) this.unmesh(m); this.lights = []; this.tokens = 0; this.boss = null; this.ui.boss?.(null); this.sw = {}; this.camAt = null; this.noFold = this.flatMsg = null; this.flatLock = this.dimLock = 0; this.zoomT = 0; this.stopT = this.slowT = 0; this.level?.dispose(); this.level = null; }
  // level: already built (the island is loaded step by step behind a cover).
  loadMap(map, at, level) {
    if (!level) this.clearMap(); const th = THEMES[map.theme]; this.level = level || new Level(map, th, this.e); this.map = map; if (this.flat) { this.flat = false; this.ui.flat(false); this.audio?.fold(false); } this.e.setFlat(false); this.parts.ambient(AMB[th.amb] || null); this.setParty(); const p = typeof at === 'string' ? map.marks[at] : at; const h = this.hero, q = p || map.marks.start || { x: map.ww / 2, z: map.wh / 2 }; for (const id in this.heroes) { const a = this.heroes[id]; a.x = q.x; a.z = q.z; a.air = a.vair = 0; a.kx = a.kz = a.vx = a.vz = a.pt = 0; a.gy = 99; this.level.ground(a, true); a.end(); a.clip = null; } if (q.yaw !== undefined) h.yaw = h.yawTo = q.yaw; this.safe = { x: q.x, z: q.z };
    map.ents.forEach((o, i) => { const id = map.id + ':' + (o.id ?? i); this.addEnt({ ...o, key: o.key ?? id, eid: id }); }); this.level.updateFlow(h.x, h.z, false); this.snap = true; this.ink = this.inkMax; this.ink = Math.min(this.ink, this.inkMax);
  }
  addEnt(o) { if (o.type === 'enemy') { if (o.once && this.S.flags[o.key]) return; if (o.need && !o.need(this)) return; const n = o.n ?? 1; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 1, r = n > 1 ? o.r ?? 1.6 + n * 0.3 : 0; this.spawn(o.id_ || o.kind, o.x + Math.cos(a) * r, o.z + Math.sin(a) * r, o); } return; } const th = makeThing(this, o); if (th) (th.npc ? this.npcs : this.things).push(th); }
  spawn(kind, x, z, o = {}) { const s = this.level.dryAt(x, z, 0.5) ? { x, z } : this.level.unfoldSpot(x, z, 5) || { x, z }; const e = new Enemy(this, kind, { level: o.lv || this.map.level || 1, elite: o.elite, spawn: o.spawn, key: o.key, leash: o.leash, hpMul: (o.hpMul || 1) * this.diff.hp, atkMul: o.atkMul ?? (this.isle ? 1.5 : 1), s: o.s, yaw: Math.random() * TAU, ...s }); if (o.onDie) e.onDie = o.onDie; if (o.once) e.once = o.key; this.enemies.push(e); return e; }

  /* ---- one frame ---- */
  frame(rdt) {
    rdt = this.rdt = Math.min(rdt, 0.1); input.update(rdt); this.ui.update?.(rdt); if (!this.level || !this.hero) return; if (this.paused) { if (this.redraw) { this.redraw = false; this.draw(0, 0, 0); } return; }
    let k = 1; if (this.stopT > 0) { this.stopT -= rdt; k = 0.04; } else if (this.slowT > 0) { this.slowT -= rdt; k = this.slowK; } this.kNow = k < 1 ? k : damp(this.kNow, 1, 14, rdt); const dt = (this.dt = Math.min(rdt, 0.05) * this.kNow); this.S.time += rdt; this.decals.begin(); this.over.begin(); this.step(dt, rdt); this.draw(dt, rdt * Math.max(this.kNow, 0.25), rdt);
  }
  step(dt, rdt) {
    const h = this.hero, i = input, L = this.level; this.foldCd -= rdt; this.swapCd = (this.swapCd || 0) - rdt; this.perfT -= rdt; this.combatT -= dt; this.inkWait -= dt; this.secondT -= dt; if (!this.locked) { if (i.peek('fold') && (this.foldCd <= 0 || this.foldCd > 0.45)) { i.take('fold'); this.tryFold(); } if (i.take('potion')) this.potion(); if (i.take('swap')) this.nextHero(); if (i.take('use')) this.useNow(); }
    const d = this.map.inkRate ?? 1; this.nudge -= rdt; if (this.hid) { this.hidT += dt; this.doll.update(dt); } if (this.flat) { this.ink -= this.inkDrain() * dt * d * (this.locked || this.flatLock > 0 ? 0 : 1); if (this.ink <= 0) this.popUp(); } else if (this.inkWait <= 0) { this.ink = Math.min(this.inkMax, this.ink + 14 * this.stats(h.id).inkRe * dt * (this.inCombat ? 1 : 1.8)); if (L.dryAt(h.x, h.z, 0.4) && h.air < 0.1) { this.safe.x = h.x; this.safe.z = h.z; } }
    this.runner.update(dt); if (!this.level) return; h.update(dt); this.mates.forEach((m, i) => { m.ctl.update(dt, i); m.update(dt); }); this.moveGalpi(dt); this.flowT -= dt; if (this.flowT <= 0 && (this.flowWant || this.enemies.some((e) => e.aggro && !e.dead))) { this.flowT = 0.22; this.flowWant = false; L.updateFlow(h.x, h.z, this.flat, 32); }
    for (const e of this.enemies) { const far = !e.boss && Math.abs(e.x - h.x) + Math.abs(e.z - h.z) > 44; e.asleep = far; if (far) { e.m.visible = false; if (e.dead) e.remove(); continue; } e.update(dt); if (e.aggro && !e.dead && !this.locked && !(this.hid && !e.sees && !this.doll.up) && e.distTo(h) < 20) this.combatT = 2.2; } for (const n of this.npcs) n.update(dt); for (const q of this.things) q.update(dt); this.combat.update(dt); this.isle?.step(dt, rdt); const gone = (o) => !o.gone; if (!this.enemies.every(gone)) this.enemies = this.enemies.filter(gone); if (!this.things.every(gone)) this.things = this.things.filter(gone);
    let best = null, bd = 1e9; if (!this.locked) for (const l of [this.npcs, this.things]) for (const q of l) { if (!q.use || !q.canUse()) continue; const r = Math.hypot(q.x - h.x, q.z - h.z) - (q.useR || 1.9); if (r < 0 && r < bd) { bd = r; best = q; } } if (this.focusUse !== best) { this.focusUse = best; this.ui.focus?.(best); }
  }
  // Galpi floats behind the hero's shoulder once she has been freed.
  moveGalpi(dt) {
    const h = this.hero, on = this.S.flags.fold && this.mode !== 'idle' && !this.npc('galpi') && !this.S.flags.noGalpi; if (!on) { if (this.gp) { this.gp.remove(); this.gp = null; } return; } let q = this.gp; if (!q || q.gone) { q = this.gp = new Actor(this, makeCreature('fairy'), { x: h.x - 1, z: h.z - 1, r: 0.3, s: 0.62 }); q.height = 1; q.a = 0; } q.a += dt; const s = Math.sin(h.yaw), c = Math.cos(h.yaw), tx = h.x - s * 1.1 + c * 1.15, tz = h.z - c * 0.9 - s * 1.15, d = Math.hypot(tx - q.x, tz - q.z); if (d > 14) { q.x = tx; q.z = tz; } else { q.x = damp(q.x, tx, 4.2, dt); q.z = damp(q.z, tz, 4.2, dt); } q.gy = damp(q.gy, h.gy, 6, dt); q.air = 1.9 + Math.sin(q.a * 2.4) * 0.18 + h.air; if (d > 0.7) q.face(tx, tz); else q.yawTo = h.yaw; q.yaw += (((q.yawTo - q.yaw + Math.PI * 5) % TAU) - Math.PI) * (1 - Math.exp(-8 * dt)); if (Math.random() < dt * 5) this.parts.add({ x: q.x, y: q.dy + 0.2, z: q.z, vy: -0.3, life: 0.7, size: 0.22, size1: 0.05, f: F.star, color: 0xffb0a0, add: 1 });
  }
  useNow() { const q = this.focusUse; if (!q || this.locked) return false; input.clear(); this.hero.vx = this.hero.vz = 0; q.use(); return true; }
  draw(dt, fdt, rdt) {
    const h = this.hero, e = this.e, L = this.level, u = this.S; void u; h.sync(dt); h.shadow(); for (const m of this.mates) { m.sync(dt); m.shadow(); } if (this.doll?.up) { this.doll.sync(dt); this.doll.shadow(); } const sc = Math.min(innerHeight, innerWidth) / 390; for (const q of this.enemies) { if (q.asleep) continue; q.sync(dt); q.shadow(); if (!this.lock) q.bar(sc); } for (const q of this.npcs) q.draw(dt, sc); for (const q of this.things) q.draw(dt, sc); this.isle?.draw(dt, sc); if (!this.lock) traitDraw(this, dt, sc); if (this.gp) { this.gp.visible = !this.cine || !this.npc('galpi'); this.gp.sync(dt); this.gp.shadow(); }
    this.zoomT -= rdt; const near = this.boss ? 1.22 : this.inCombat ? 1.05 : 1; e.zoomTo = this.camZoom ?? (this.zoomT > 0 ? this.zoomV : near); const c = this.camAt || (this.mode === 'title' ? this.titleCam() : null); if (c) e.follow(c.x, c.y ?? L.height(c.x, c.z), c.z, rdt * (c.k ?? 0.6), this.snap); else { const bx = this.boss && !this.boss.dead ? (this.boss.x - h.x) * 0.22 : 0, bz = this.boss && !this.boss.dead ? (this.boss.z - h.z) * 0.22 : 0; e.follow(h.x + h.vx * 0.12 + clamp(bx, -3, 3), h.gy + h.air * 0.3, h.z + h.vz * 0.12 + clamp(bz, -3, 3), rdt, this.snap); }
    U.uHero.value.set(h.x, h.m.position.y, h.z, 1); e.heroPos.set(h.x, h.m.position.y + 1, h.z); const P = L.props.push; if (P) { P[0].set(h.x, h.z, 1.3, 0); let n = 1; for (const q of this.mates) if (n < 6 && q.state !== 'dead') P[n++].set(q.x, q.z, 1.1, 0); for (const q of this.enemies) { if (n >= 6) break; if (q.asleep || q.fly || q.dead) continue; P[n++].set(q.x, q.z, q.r + 0.7, 0); } for (; n < 6; n++) P[n].set(0, 0, 0, 0); }
    this.updLights(fdt); this.parts.update(fdt, e.target); this.slashes.update(fdt); this.decals.update(fdt); e.update(fdt, rdt); L.terrain.setFlat(e.flat && !e.folding); L.tick?.(fdt); this.over.update(fdt); e.render(); if (this.snap) { this.snap = false; e.render(); }
  }
  updLights(dt) { const o = U.uPL.value, c = U.uPLC.value, h = this.hero; o.fill(0); c.fill(0); const l = this.lights.filter((q) => (q.t += dt) < q.life); this.lights = l; const all = []; const T = this.level.theme; if (T.lamp) all.push([h.x, h.dy + 2.2, h.z, T.lamp[3] ?? 8, T.lamp[0], T.lamp[1], T.lamp[2]]); for (const q of l) { const k = 1 - q.t / q.life; all.push([q.x, q.y, q.z, q.r, q.c.r * 3 * k, q.c.g * 3 * k, q.c.b * 3 * k]); } const lk = this.level.dark ?? 1; for (const q of this.things) if (q.lum && !q.gone && all.length < 12) all.push([q.x, (q.dy ?? q.y) + 1.4, q.z, q.lum[3], q.lum[0] * lk, q.lum[1] * lk, q.lum[2] * lk]); if (all.length > MAX_LIGHTS) all.sort((a, b) => Math.hypot(a[0] - h.x, a[2] - h.z) - Math.hypot(b[0] - h.x, b[2] - h.z)); for (let i = 0; i < Math.min(MAX_LIGHTS, all.length); i++) { const q = all[i]; o.set(q.slice(0, 4), i * 4); c.set(q.slice(4, 7), i * 3); } }
}
// Things that drift through the air in each region.
export const AMB = {
  leaf: { n: 26, f: [F.leaf, F.petal, F.leaf], c: [0xb7d86a, 0xf3a7b8, 0x8fc45a, 0xffe08a], vx: 1.1, vy: -0.45, vz: 0.35, sway: 1.1, size: 0.26, a: 0.85, spin: 0.8 }, petal: { n: 34, f: [F.petal], c: [0xf3a7b8, 0xffd3dc, 0xffffff], vx: 1.2, vy: -0.5, vz: 0.3, sway: 1.2, size: 0.26, a: 0.9, spin: 1 }, firefly: { n: 34, f: [F.dot], c: [0xd9ff8a, 0xfff0a0], vx: 0.2, vy: 0.12, vz: 0, sway: 1, size: 0.34, a: 0.9, spin: 0, blink: 1, add: 1 }, snow: { n: 80, f: [F.snow, F.dot, F.dot], c: [0xffffff, 0xe6f4ff], vx: 1.6, vy: -1.5, vz: 0.6, sway: 0.7, size: 0.2, a: 0.95, spin: 0.6 },
  ash: { n: 36, f: [F.dot, F.scrap], c: [0xffa04a, 0xff7a3a, 0x5a4a5a], vx: 0.5, vy: 0.6, vz: 0.1, sway: 0.9, size: 0.17, a: 0.9, spin: 1.4, add: 0.5, blink: 1 }, dust: { n: 26, f: [F.dot], c: [0xffe8b8, 0xffffff], vx: 0.15, vy: 0.08, vz: 0.05, sway: 0.4, size: 0.13, a: 0.6, spin: 0, blink: 1, add: 0.6 }, scraps: { n: 30, f: [F.scrap, F.scrapT, F.page], c: [0xfaf1dc, 0xd9caf0, 0xf3e4c4], vx: 0.9, vy: -0.4, vz: 0.2, sway: 1.2, size: 0.26, a: 0.85, spin: 1.2 }, spirit: { n: 28, f: [F.dot, F.star], c: [0x9fe0ff, 0xc9a8ff], vx: 0.1, vy: 0.35, vz: 0, sway: 0.7, size: 0.26, a: 0.8, spin: 0, blink: 1, add: 1 },
};
void itemName; void RARITY; void lang;
