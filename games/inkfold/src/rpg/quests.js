// Main story steps, side quests, bounties and achievements.
import { t } from '../core/i18n.js';
import { MAIN, SIDE, ACHS, BOUNTY } from '../story/quests.js';
import { rollItem, RARITY } from '../data/items.js';
import { ENEMIES, lvGain } from '../data/enemies.js';
import { REGIONS } from '../world/regions.js';

// Which exit leads towards a map.
const ROADS = { prologue: ['hub'], hub: ['prologue', 'meadow', 'grave', 'peak', 'gate', 'tower'], meadow: ['hub', 'grove'], grove: ['meadow'], grave: ['hub', 'crypt'], crypt: ['grave'], peak: ['hub', 'cave'], cave: ['peak'], gate: ['hub', 'castle'], castle: ['gate'], tower: ['hub'] };
const next = (a, b) => { const seen = { [a]: null }, q = [a]; while (q.length) { const c = q.shift(); if (c === b) break; for (const n of ROADS[c] || []) if (!(n in seen)) { seen[n] = c; q.push(n); } } if (!(b in seen)) return null; let c = b; while (seen[c] !== a) { c = seen[c]; if (c == null) return null; } return c; };
export class Quests {
  constructor(g) { this.g = g; g.quests = this; }
  get S() { return this.g.S; }
  get main() { return MAIN[this.S.main]; }
  /* ---- progress ---- */
  track(kind, n, d) {
    const S = this.S, g = this.g; let hit = false; for (const id in S.quests) { const q = S.quests[id], D = this.def(id); if (!D || q.st !== 1 || !D.goal || D.goal.kind !== kind) continue; if (D.goal.d && !(Array.isArray(D.goal.d) ? D.goal.d.includes(d) : D.goal.d === d)) continue; if (D.goal.map && D.goal.map !== g.map.id) continue; q.n = Math.min(D.goal.n, q.n + n); hit = true; if (q.n >= D.goal.n) this.ready(id); } if (hit) g.ui.last.trk = null; if (kind === 'kill' || kind === 'chest' || kind === 'item' || kind === 'splash' || kind === 'enhance') this.need = true; this.check();
  }
  def(id) { return id[0] === '*' ? this.S.quests[id]?.b && this.bdef(id) : SIDE[id]; }
  ready(id) { const S = this.S, q = S.quests[id], D = this.def(id); if (D.auto) { this.finish(id); return; } q.st = 2; this.g.sfx('quest'); this.g.toast([`${D.name[0]}: 돌아가 알리세요!`, `${D.name[1]}: report back!`], 'quest'); }
  // Story steps complete themselves as soon as their condition holds.
  check() {
    const g = this.g, S = this.S; if (!S || g.mode !== 'play') return; let m; while ((m = MAIN[S.main]) && m.done && m.done(S, g)) { S.main++; if (m.r) this.reward(m.r); g.sfx('quest'); const nx = MAIN[S.main]; if (nx) g.toast([`다음 이야기: ${nx.name[0]}`, `Next: ${nx.name[1]}`], 'crown'); g.ui.last.trk = null; if (m.end) m.end(g); }
    if (this.need) { this.need = false; for (const a of ACHS) { const lv = S.ach[a.id] || 0; if (lv < a.max.length && a.v(S) >= a.max[lv]) { S.ach[a.id] = lv + 1; const gem = 2 + lv * 2; S.gem += gem; g.toast([`업적 달성: ${a.n[0]} (잉크 결정 +${gem})`, `Feat: ${a.n[1]} (ink crystal +${gem})`], 'medal'); g.sfx('rare'); } } }
  }
  reward(r) { const g = this.g, S = this.S; if (r.xp) g.gainXp(r.xp); if (r.gold) g.addGold(r.gold); if (r.gem) S.gem += r.gem; if (r.pot) { S.potMax += r.pot; S.pot += r.pot; } if (r.item) for (const it of [].concat(r.item)) g.give(typeof it === 'function' ? it(g) : it); }
  rewardList(r) { if (!r) return null; const l = []; if (r.xp) l.push(['star', `EXP ${r.xp}`]); if (r.gold) l.push(['gold', r.gold]); if (r.gem) l.push(['gem', r.gem]); if (r.pot) l.push(['potion', `+${r.pot}`]); if (r.item) l.push(['bag', t(['장비', 'Gear'])]); return l; }
  /* ---- side quests ---- */
  offerable(id) { const S = this.S, D = SIDE[id]; return !S.quests[id] && !S.done.includes(id) && (!D.need || D.need(S)); }
  start(id) { const S = this.S; S.quests[id] = { st: 1, n: 0 }; S.trk = id; this.g.sfx('quest'); this.g.toast([`새 퀘스트: ${SIDE[id].name[0]}`, `New quest: ${SIDE[id].name[1]}`], 'quest'); SIDE[id].onStart?.(this.g); this.g.ui.last.trk = null; }
  finish(id) { const S = this.S, D = this.def(id); delete S.quests[id]; if (id[0] !== '*') S.done.push(id); else S.flags.bounties = (S.flags.bounties || 0) + 1; if (S.trk === id) S.trk = null; this.reward(D.reward); D.onDone?.(this.g); this.g.sfx('questDone'); this.g.toast([`퀘스트 완료: ${D.name[0]}`, `Quest complete: ${D.name[1]}`], 'check'); this.need = true; this.g.ui.last.trk = null; this.check(); this.g.save(); }
  // Quest talk for an NPC. Returns a script, or null if they only want to chat.
  *talk(npc) {
    const g = this.g, S = this.S; for (const id in SIDE) { const D = SIDE[id]; if (D.npc !== npc) continue; const q = S.quests[id]; if (q?.st === 2) { yield* g.talk(D.fin); this.finish(id); return true; } } for (const id in SIDE) { const D = SIDE[id]; if (D.npc !== npc || !this.offerable(id)) continue; const pick = yield* g.talk(D.offer); if (pick === 0 || pick === undefined) this.start(id); return true; } for (const id in SIDE) { const D = SIDE[id]; if (D.npc === npc && S.quests[id]?.st === 1) { yield* g.talk(D.wait); return true; } } return false;
  }
  hasTalk(npc) { const S = this.S; for (const id in SIDE) if (SIDE[id].npc === npc && (S.quests[id]?.st === 2 || this.offerable(id))) return true; return false; }
  markFor(npc) { const S = this.S, m = this.main; if (m?.npc === npc && m.at?.[0] === this.g.map.id) return ['!', 0xffd23a]; let w = null; for (const id in SIDE) { const D = SIDE[id]; if (D.npc !== npc) continue; const q = S.quests[id]; if (q?.st === 2) return ['?', 0xffd23a]; if (this.offerable(id)) w = ['!', 0x9fe0ff]; else if (q?.st === 1 && !w) w = ['?', 0xb5a99a]; } return w; }

  /* ---- bounties ---- */
  bounties() { const S = this.S; if (!S.board || S.board.lv !== S.lvl || !S.board.l.length) { const p = BOUNTY.filter((b) => b[1] <= S.lvl + 1 && b[1] >= S.lvl - 9), l = []; while (l.length < 3 && p.length) { const [k, , map] = p.splice((Math.random() * p.length) | 0, 1)[0]; l.push({ k, map, n: 4 + ((Math.random() * 5) | 0) }); } S.board = { lv: S.lvl, l }; } return S.board.l; }
  bdef(id) { const b = this.S.quests[id].b, e = ENEMIES[b.k], G = lvGain(b.lv); return { name: [`현상 수배: ${e.name[0]}`, `Bounty: ${e.name[1]}`], desc: [`${REGIONS[b.map].name[0]}에 있는 ${e.name[0]} ${b.n}마리를 물리치세요. 끝나면 보상이 바로 도착합니다.`, `Defeat ${b.n} ${e.name[1]}s in ${REGIONS[b.map].name[1]}. The reward arrives at once.`], goal: { kind: 'kill', d: b.k, n: b.n }, auto: 1, at: [b.map, null], reward: { xp: Math.round(e.exp * b.n * G * 0.8), gold: Math.round((e.gold * b.n + 20) * G), gem: 1 + (b.n > 6 ? 1 : 0) } }; }
  takeBounty(b) { const S = this.S, id = '*' + b.k; if (S.quests[id]) return false; S.quests[id] = { st: 1, n: 0, b: { ...b, lv: S.lvl } }; S.board.l.splice(S.board.l.indexOf(b), 1); S.trk = id; this.g.sfx('quest'); this.g.ui.last.trk = null; return true; }

  /* ---- what the interface shows ---- */
  text(id) { const S = this.S, D = this.def(id), q = S.quests[id]; if (!q) return ''; if (q.st === 2) return t(D.report || ['돌아가 알리기', 'Report back']); return t((typeof D.text === 'function' ? D.text(q) : D.text) || (D.goal.kind === 'kill' ? [`${ENEMIES[[].concat(D.goal.d)[0]].name[0]} 물리치기`, `Defeat ${ENEMIES[[].concat(D.goal.d)[0]].name[1]}s`] : ['', ''])) + (D.goal?.n > 1 ? ` ${q.n}/${D.goal.n}` : ''); }
  mainText() { const m = this.main; return m ? t(typeof m.text === 'function' ? m.text(this.S, this.g) : m.text) : ''; }
  trackId() { const S = this.S; return S.trk && S.quests[S.trk] ? S.trk : 'main'; }
  tracked() { const id = this.trackId(); if (id !== 'main') return { key: id + JSON.stringify(this.S.quests[id]), name: this.def(id).name, text: this.text(id) }; const m = this.main; return m ? { key: 'm' + this.S.main + this.mainText(), main: 1, name: m.name, text: this.mainText() } : null; }
  list() { const S = this.S, l = []; const m = this.main; if (m) l.push({ id: 'main', main: 1, name: m.name, desc: m.desc, text: this.mainText(), state: 'active', reward: this.rewardList(m.r) }); for (const id in S.quests) { const D = this.def(id); if (D) l.push({ id, name: D.name, desc: D.desc, text: this.text(id), state: S.quests[id].st === 2 ? 'ready' : 'active', reward: this.rewardList(D.reward) }); } for (const id of S.done) if (SIDE[id]) l.push({ id, name: SIDE[id].name, desc: SIDE[id].desc, state: 'done' }); for (let i = S.main - 1; i >= 0; i--) l.push({ id: 'm' + i, main: 1, name: MAIN[i].name, desc: MAIN[i].desc, state: 'done' }); return l; }
  achs() { const S = this.S; return ACHS.map((a) => { const lv = Math.min(S.ach[a.id] || 0, a.max.length - 1), done = (S.ach[a.id] || 0) >= a.max.length; return { ...a, v: a.v(S), max: a.max[lv], done }; }); }
  shardsIn(map) { return Object.keys(this.S.flags).filter((k) => k.startsWith(map + ':sh') && this.S.flags[k]).length; }
  // Where the golden marker points on the current map.
  target() {
    const g = this.g, S = this.S, id = this.trackId(); if (!g.map) return null; const key = id + S.main + g.map.id; let at; if (id === 'main') { const m = this.main; at = typeof m?.at === 'function' ? m.at(S, g) : m?.at; } else { const D = this.def(id), q = S.quests[id]; at = q.st === 2 ? D.home : typeof D.at === 'function' ? D.at(S, g) : D.at; } if (!at) return null; void key;
    const [map, where] = at; if (map === g.map.id) { if (!where) return null; if (typeof where === 'object') return where; const n = g.npcs.find((q) => q.id === where && q.visible); if (n) return n; const o = g.things.find((q) => q.id === where && !q.gone && !q.done); if (o) return o; return g.map.marks[where] || null; } const nx = next(g.map.id, map); return nx ? g.things.find((q) => q.type === 'exit' && q.to === nx) || null : null;
  }
}
void rollItem; void RARITY;
