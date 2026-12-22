// Helpers to play the survival adventure by script: gather, craft, build, fight, live through nights.
import { drive } from './drive.mjs';
export async function survive(o = {}, run = {}) {
  const d = await drive(o); await d.ev((r) => { window.LANG(r.lang || 'ko'); window.RUN({ seed: 1, diff: 1, hero: 'rian', ...r }); }, run);
  await d.page.waitForFunction(() => window.G.isle && window.G.mode === 'play' && !window.G.turning && window.G.hero, null, { timeout: 60000 });
  await d.ev(() => {
    const G = window.G, T = window.T, B = (window.B = {}), I = () => G.isle, near = (f, r = 60) => { const h = G.hero; let b = null, bd = r; for (const c of G.level.chunks.values()) for (const n of c.nodes || []) { if (n.off || !f(n)) continue; const q = Math.hypot(n.x - h.x, n.z - h.z); if (q < bd) { bd = q; b = n; } } return b; };
    B.near = near; B.nodes = null;
    // Which node names give a resource.
    B.gives = (id) => Object.entries(window.NODES).filter(([, N]) => (N.y || []).some((q) => q[0] === id)).map(([k]) => k);
    B.closeMenus = () => { while (G.ui.layers.length && G.ui.layers[G.ui.layers.length - 1].onBack !== false) G.ui.pop(); const m = G.ui.layers[G.ui.layers.length - 1]; if (m) { const b = m.querySelector('.boon,.first'); b?.click(); } };
    // Work on nodes until the bag holds n of id.
    B.gather = async (id, n, sec = 60, names) => { const L = names || B.gives(id), t0 = G.S.time; let bad = new Set(); while (I().amount(id) < n && G.S.time - t0 < sec) { if (G.hero.state === 'dead' || !G.isle) return false; if (G.ui.layers.length) { B.closeMenus(); await T.sim(0.2); continue; } if (G.enemies.some((e) => !e.dead && e.aggro && G.hero.distTo(e) < 9)) { await T.fight(12); continue; } const q = near((k) => L.includes(k.name) && !bad.has(k) && (window.NODES[k.name].need || 0) <= (I().sv.tool[window.NODES[k.name].tool] || 0)); if (!q) return 'none of ' + L.join(); const r = q.col ? (q.col.r ?? Math.min(q.col.hx, q.col.hz)) : 0.3, a = Math.atan2(G.hero.x - q.x, G.hero.z - q.z), tx = q.x + Math.sin(a) * (r + 1.2), tz = q.z + Math.cos(a) * (r + 1.2); if (Math.hypot(G.hero.x - q.x, G.hero.z - q.z) > r + 1.6) { await T.go(tx / 2, tz / 2, 10, 0.5); if (Math.hypot(G.hero.x - q.x, G.hero.z - q.z) > r + 2.4) { bad.add(q); continue; } } G.hero.yaw = G.hero.yawTo = Math.atan2(q.x - G.hero.x, q.z - G.hero.z); let k = 0; while (!q.off && k++ < 40 && I().amount(id) < n && !G.ui.layers.length && !G.enemies.some((e) => !e.dead && e.aggro && G.hero.distTo(e) < 6)) { G.input.press('attack'); await T.sim(0.25); G.input.release('attack'); } if (k >= 40) bad.add(q); } G.input.release('attack'); return I().amount(id); };
    B.craft = (id) => { I().eye(); const r = window.RECIPES.find((q) => q.id === id); return r ? !!I().craft(r) : 'no recipe ' + id; };
    B.build = async (k) => { I().startPlan(k); for (let i = 0; i < 16 && I().plan; i++) { await T.sim(0.15); if (I().plan?.ok) { G.input.press('attack'); await T.sim(0.1); G.input.release('attack'); await T.sim(0.4); I().stopPlan(true); return I().count(k); } const a = i * 0.8; G.input.stick = [Math.sin(a), Math.cos(a)]; await T.sim(0.35); G.input.stick = [0, 0]; } I().stopPlan(true); return false; };
    B.clock = (t) => { I().sv.t = t; I().light(true); };
    B.stat = () => { const s = I().sv; return { day: s.day, t: Math.round(s.t), hp: Math.round(G.S.heroes[G.hero.id].hp) + '/' + Math.round(G.stats(G.hero.id).hp), hun: Math.round(s.hunger), lv: G.S.lvl, gold: G.S.gold, res: JSON.stringify(s.res), food: JSON.stringify(s.food), tool: JSON.stringify(s.tool), v: JSON.stringify(s.verses), goal: s.goal, kills: s.kills, lives: s.lives, at: T.at().join(), foes: G.enemies.filter((e) => !e.dead).length }; };
  });
  return d;
}
