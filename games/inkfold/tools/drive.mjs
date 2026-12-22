// Plays the game by script: fast frames without drawing, helpers to walk, fold, talk and look.
import { open } from './browser.mjs';
export async function drive(o = {}) {
  const S = await open({ w: 844, h: 390, dpr: 1.5, touch: true, ...o }), p = S.page; S.shots = o.shots || '/tmp/claude-0/s/441659120890/scratchpad/shots/';
  await p.evaluate(() => {
    window.FAST = true; const G = window.G, R = G.e.render.bind(G.e); G.manual = true; const T = (window.T = {});
    T.talk = true; T.log = []; T.render = R; const err = console.error; console.error = (...a) => { T.log.push(a.join(' ')); err(...a); };
    // run n seconds of game time without drawing; stop early once until() holds
    T.sim = async (sec, until, step) => { G.e.render = () => {}; const dt = 1 / 30; let n = Math.round(sec / dt), ok = false; for (let i = 0; i < n; i++) { const r = G.ui.sayR; if (T.talk && r && !r.done) { if (!T.said || T.said !== r) { T.said = r; T.lines = (T.lines || 0) + 1; } if (G.ui.ask) { r.pick = T.pick ?? 0; r.done = true; G.ui.ask = null; } else r.done = true; } step?.(i, dt); G.frame(dt); if (until && until()) { ok = true; break; } if (i % 6 === 5 || G.turning || G.lock) await new Promise((r) => setTimeout(r)); } G.e.render = R; return ok; };
    T.shot = async (n = 2) => { G.e.render = R; for (let i = 0; i < n; i++) G.frame(1 / 30); await new Promise((r) => requestAnimationFrame(r)); };
    T.tp = (x, z) => { const h = G.hero; h.x = x * 2; h.z = z * 2; h.air = h.vair = 0; h.gy = 99; G.level.ground(h, true); G.safe = { x: h.x, z: h.z }; G.snap = true; };
    T.at = () => { const h = G.hero; return [+(h.x / 2).toFixed(1), +(h.z / 2).toFixed(1), G.flat ? '2D' : '3D', Math.round(G.ink)]; };
    // walk to a tile with path finding in the current dimension
    T.go = async (x, z, sec = 12, near = 0.8) => { const h = G.hero, tx = x * 2, tz = z * 2; let ft = 0; const I = G.input; const ok = await T.sim(sec, () => Math.hypot(h.x - tx, h.z - tz) < near || G.hero !== h || G.turning, () => { if (--ft <= 0) { ft = 12; G.level.updateFlow(tx, tz, G.flat, 200); T.dir = null; } const H = G.hero, d = Math.hypot(tx - H.x, tz - H.z), q = d < 2.2 ? [(tx - H.x) / d, (tz - H.z) / d] : G.level.flowDir(H.x, H.z, G.flat); if (q) { I.stick[0] = q[0]; I.stick[1] = q[1]; } else I.stick[0] = I.stick[1] = 0; }); I.stick[0] = I.stick[1] = 0; return ok ? 'ok ' + T.at() : 'STUCK ' + T.at(); };
    T.fold = async (on) => { if (G.flat !== on) { G.input.press('fold'); await T.sim(0.6); } return G.flat === on; };
    // fight whatever is near: chase, strike, dodge now and then
    T.fight = async (sec = 40, until) => { const I = G.input; const done = until || (() => !G.enemies.some((e) => !e.dead && e.aggro)); const ok = await T.sim(sec, done, (i) => { const h = G.hero; let b = null, bd = 40; for (const e of G.enemies) { if (e.dead) continue; const d = h.distTo(e); if (d < bd) { bd = d; b = e; } } if (b) { G.level.updateFlow(b.x, b.z, G.flat, 60); const q = G.level.flowDir(h.x, h.z, G.flat) || [(b.x - h.x) / bd, (b.z - h.z) / bd]; const far = bd > (h.def.ranged ? 8 : b.r + 1.7); I.stick[0] = far ? q[0] : 0; I.stick[1] = far ? q[1] : 0; if (!far && i % 4 === 0) I.press('attack'); if (i % 40 === 7) I.press('s1'); if (i % 70 === 33) I.press('s2'); if (G.ult >= 100) I.press('ult'); const want = b.barrier ? b.barrier.dim === '2D' : b.fly && b.air > 1.6 ? true : null; if (want !== null && want !== G.flat && i % 20 === 0) I.press('fold'); else if (want === null && G.flat && i % 30 === 0) I.press('fold'); } else I.stick[0] = I.stick[1] = 0; if (T.cheat) { const s = G.S.heroes[h.id]; s.hp = G.stats(h.id).hp; } }); I.stick[0] = I.stick[1] = 0; return ok; };
    T.use = async () => { await T.sim(0.2); const f = G.focusUse; if (!f) return 'nothing to use'; G.useNow(); await T.sim(1.2); await T.sim(30, () => !G.lock); return f.type + ':' + (f.id || ''); };
  });
  S.ev = (f, a) => p.evaluate(f, a); S.pic = async (name, n = 2) => { await p.evaluate((k) => window.T.shot(k), n); await p.screenshot({ path: S.shots + name + '.png' }); };
  S.done = async () => { const l = await p.evaluate(() => window.T.log); if (l.length || S.logs.length) console.log('LOGS', [...new Set([...S.logs, ...l])].slice(0, 12).join('\n---\n')); else console.log('no errors'); await S.close(); };
  return S;
}
