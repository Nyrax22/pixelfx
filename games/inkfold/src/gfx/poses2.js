// More ways to move: wings, hops, two legs, eight legs, no legs at all. See poses.js for the skeleton and the meaning of the turns.
import { Rig, RIGS, S, C, PI, TAU, clamp, lerp, smooth, whim, bump, step, rnd, frac } from './poses.js';
export { Rig, RIGS };
const { abs, min, max, hypot, sqrt } = Math;

/* ---------- wings ---------- */
// o: len height of the body, beat strokes a second, sink how far the body hangs below its place while flying, trail: legs stretched out behind, glide
RIGS.bird = {
  legs: [['ll', 'll1', 'll2', 'll3', [0, 0, -1]], ['lr', 'lr1', 'lr2', 'lr3', [0, 0, -1]]],
  pose(c, s, u, t, dt) {
    const { body, neck, nek2, head, jaw, wl1, wl2, wl3, wr1, wr2, wr3, tail } = c.B, F = c.F, o = c.o, e = c.seed, L = o.len || 0.62, root = c.root, sp = hypot(c.vf, c.vs), N2 = nek2 || {}, act = c.act;
    const W = (a, b, d, sw = 0, roll = 0, sb = 0, sd = 0) => { wl1.rz = a; wr1.rz = -a; wl2.rz = b; wr2.rz = -b; wl3.rz = d; wr3.rz = -d; wl1.ry = sw; wr1.ry = -sw; wl2.ry = sb; wr2.ry = -sb; wl3.ry = sd; wr3.ry = -sd; wl1.rx = wr1.rx = roll; };
    const flap = (k = 1, up = 0.1, sw = 0) => { const p = c.ph * TAU, q = max(0, C(p)) * k; W(up + 0.74 * k * S(p), 0.34 * k * S(p - 0.75), 0.55 * k * S(p - 1.35), sw + 0.22 * q, 0.12 * k * C(p), -0.42 * q, 0.62 * q); body.ty = -S(p) * 0.075 * L * k; };
    const fold = (k) => { W(-0.42 * k, 0, 0, 1.36 * k, 0.72 * k, -0.06 * k, 0.1 * k); for (const w of [wl1, wr1]) w.sx = lerp(1, 0.62, k); for (const w of [wl3, wr3]) w.sx = lerp(1, 0.7, k); };
    const tuck = (k, bk = o.trail || 0) => { for (const f of [F.ll, F.lr]) { f.k = 1; f.y = (0.36 - 0.05 * bk) * L * k; f.z = lerp(0.16, -0.62, bk) * L * k; f.r = lerp(0.5, 1.4, bk) * k; } };
    const beat = (o.beat || 3) * (s === 'windup' ? 1.5 : s === 'move' ? 1 + min(0.5, sp * 0.06) : 1); c.ph = frac(c.ph + beat * dt);
    const g = whim(t * 0.5 + e, e), nod = whim(t * 0.37 + e, e + 4); neck.ry = g * 0.25; head.ry = g * 0.45; head.rx = nod * 0.12; tail.ry = whim(t * 0.4, e + 7) * 0.12; const sit = o.stand && (s === 'idle' || s === 'talk' || s === 'guard' || s === 'eat' || s === 'cast');
    if (sit) { fold(1); body.ty = S(t * 1.8 + e) * 0.01 * L; if (o.tuckneck) { neck.rx -= o.tuckneck; if (nek2) N2.rx = o.tuckneck; } }
    else if (s === 'move' && o.stand && !c.up) { fold(1); const f = sp / (L * 1.25), q = 0.34 * L * min(1.4, sp / L); c.ph = frac(c.ph - beat * dt + f * dt); step(F.ll, c.ph, 0.6, 0, q, 0.2 * L); step(F.lr, frac(c.ph + 0.5), 0.6, 0, q, 0.2 * L); neck.rx = S(c.ph * TAU * 2) * 0.16; head.rx = -S(c.ph * TAU * 2) * 0.16; body.ty = abs(S(c.ph * TAU)) * 0.04 * L; }
    else {
      root.ty = -(o.sink ?? 0.45); tuck(1); const gl = o.glide ? smooth(0.1, 0.5, whim(t * 0.35 + e, e + 9)) : 0, fast = s === 'move' ? clamp(sp / 4) : 0; flap(1 - gl * 0.9, 0.1 + gl * 0.1); body.rx = lerp(-0.5, -0.06, fast) * (o.level ?? 1); neck.rx = lerp(0.3, 0.05, fast) * (o.level ?? 1); if (nek2) N2.rx = neck.rx * 0.4; tail.rx = lerp(0.32, 0.04, fast); body.rz = clamp(-c.vw * 0.12 - c.vs * 0.05, -0.5, 0.5);
      if (fast < 0.5) tuck(1, (o.trail || 0) * 0.45);
    }
    if (s === 'windup') { const k = smooth(0, 0.6, u), sh = S(t * 46) * 0.02 * L * smooth(0.55, 1, u); body.tx = sh; if (act === 'shoot' || act === 'lob' || act === 'sweep' || act === 'nova') { W(lerp(0.1, 0.55, k), 0.15 * k, 0.25 * k, 0.75 * k, -0.5 * k, 0.1 * k, 0.3 * k); body.rx = -0.75 * k; neck.rx = 0.5 * k; tail.rx = 0.5 * k; } else { W(1.05 * k, 0.25 * k, 0.3 * k, 0.1 * k, 0, -0.2 * k, 0.35 * k); body.rx = -0.62 * k; neck.rx = 0.62 * k; head.rx = 0.12 * k; tail.rx = 0.45 * k; for (const f of [F.ll, F.lr]) { f.k = 1; f.y = 0.2 * L; f.z = 0.34 * L * k; f.r = -0.7 * k; } } jaw.rx = 0.4 * k; }
    if (s === 'attack' || s === 'sweep') {
      if (act === 'shoot' || act === 'lob' || act === 'nova' || s === 'sweep') { const k = smooth(0, 0.3, u), b = 1 - smooth(0.55, 1, u); W(lerp(0.55, -0.25, k) * b, -0.25 * k * b, -0.3 * k * b, lerp(0.75, -0.62, k) * b, 0.35 * k * b, -0.35 * k * b, -0.2 * k * b); body.rx = lerp(-0.75, 0.02, k) * b - 0.2 * (1 - b); neck.rx = 0.1; jaw.rx = 0.6 * b; } // claps its wings forward
      else { W(0.1, 0.06, 0.04, 0.5, 0, -0.35, 0.95); body.rx = 0.95 - smooth(0.7, 1, u) * 0.5; neck.rx = -0.42; head.rx = -0.3; jaw.rx = 0.5; tail.rx = -0.1; for (const f of [F.ll, F.lr]) { f.k = 1; f.y = 0.16 * L; f.z = 0.4 * L; f.r = -0.9; } } }
    if (s === 'hit') { const k = 1 - u * 0.6; W(0.7 * k, 0.5 * k, 0.7 * k, 0.3, 0, -0.5 * k, 0.6 * k); wr1.rz = 0.2 * k; body.rx = -0.55 * k; body.rz = 0.5 * k * (e % 2 < 1 ? 1 : -1); neck.rx = 0.5 * k; jaw.rx = 0.6 * k; }
    if (s === 'stun' || s === 'down') { root.ty = -0.12 * L; F.ll.k = F.lr.k = 0; F.ll.x = 0.06 * L; F.lr.x = -0.06 * L; F.ll.y = F.lr.y = 0.12 * L; body.ty = -0.34 * L; body.rx = 0.12; W(-0.24 + S(t * 3) * 0.05, -0.22, -0.12, 0.45, 0.1, -0.25, 0.45); neck.rx = 0.55 + S(t * 2.2) * 0.08; neck.ry = S(t * 1.6) * 0.3; if (nek2) N2.rx = 0.4; head.rz = S(t * 2.1) * 0.25; jaw.rx = 0.25; tail.rx = -0.2; }
    if (s === 'die') { const k = smooth(0, 0.55, u), d = e % 2 < 1 ? 1 : -1; root.ty = -0.36 * L * k; root.rz = d * 2.5 * k; root.ty += bump(u, 0, 0.55) * 0.35 * L + 0.42 * L * k; F.ll.k = F.lr.k = 1; F.ll.y = 0.12 * L * k; F.lr.y = 0.2 * L * k; F.ll.z = 0.1 * L; F.ll.r = F.lr.r = 0.9; W(-0.5 * k, -0.25 * k, -0.2 * k, 0.4 * k, 0, -0.4 * k, 0.7 * k); neck.rx = -0.5 * k; neck.rz = 0.5 * d * k; if (nek2) N2.rx = -0.4 * k; jaw.rx = 0.4 * k; body.rx = 0; }
    if (s === 'spawn') { const k = smooth(0, 1, u); root.ty = -(o.sink ?? 0.45) - 1.6 * L * (1 - k); flap(1.2, 0.3); body.rx = -0.8 * (1 - k); }
    if (s === 'roar' || s === 'summon' || s === 'cast' || s === 'howl') { const k = smooth(0, 0.22, u) * (1 - smooth(0.88, 1, u)), tr = S(t * 26) * 0.07 * k; W(0.62 * k + tr, 0.3 * k, 0.22 * k + tr, -0.12 * k, -0.2 * k); body.rx = -0.6 * k; neck.rx = lerp(0, 0.1, k); if (nek2) N2.rx = -0.2 * k; head.rx = -0.32 * k + tr; jaw.rx = 0.75 * k; tail.rx = 0.5 * k; if (o.stand) { root.ty = 0; F.ll.k = F.lr.k = 0; for (const f of [F.ll, F.lr]) f.y = f.z = f.r = 0; } }
    if (s === 'eat') { const q = frac(t * 1.4); neck.rx = 0.5 + smooth(0.1, 0.3, q) * 0.9 * (1 - smooth(0.45, 0.8, q)); if (nek2) N2.rx = 0.35; head.rx = 0.2; body.rx = 0.25; jaw.rx = q > 0.3 && q < 0.5 ? 0.3 : 0; }
  },
};

/* ---------- hops ---------- */
// o: len, tongue: how many times its length the tongue shoots out
RIGS.frog = {
  legs: ['fl', 'fr', 'bl', 'br'].map((n) => [n, n + 1, n + 2, n + 3, [n[1] === 'l' ? 1 : -1, 0, 0]]),
  pose(c, s, u, t, dt) {
    const { body, head, jaw, thr, tng } = c.B, F = c.F, o = c.o, L = o.len || 0.5, e = c.seed, root = c.root, act = c.act, all = [F.fl, F.fr, F.bl, F.br], br = 0.5 + 0.5 * S(t * (c.hot ? 9 : 5) + e); thr.sy = thr.sx = 1 + br * 0.12; thr.ty = -br * 0.02 * L; body.sx = 1 + br * 0.015; const g = whim(t * 0.4 + e, e); head.ry = g * 0.12; tng.sz = 0.6;
    // stretched out in the air: k from the jump to the landing
    const fly = (k, big = 1) => { for (const f of all) f.k = 1; F.bl.z = F.br.z = lerp(-1.5, 0.1, smooth(0.35, 1, k)) * L * big; F.bl.y = F.br.y = lerp(-0.05, 0.12, k) * L; F.bl.x = -0.34 * L * (1 - k); F.br.x = 0.34 * L * (1 - k); F.bl.r = F.br.r = lerp(1.5, 0, smooth(0.4, 1, k)); F.fl.z = lerp(-0.5, 0.35, smooth(0.2, 0.9, k)) * L; F.fr.z = F.fl.z; F.fl.y = F.fr.y = lerp(0.3, 0.02, smooth(0.4, 1, k)) * L; F.fl.r = F.fr.r = lerp(0.9, -0.5, k); body.rx = lerp(-0.55, 0.42, smooth(0.05, 0.95, k)); };
    if (s === 'move') { const sp = hypot(c.vf, c.vs), f = sp / (3.4 * L); if (sp > 0.05) { c.ph = frac(c.ph + f * dt); const p = c.ph, D = 0.42; c.quick = 60; if (p < D) { const a = 0.5 - p / D, tr = min(0.8 * L, (sp * D) / f); for (const q of all) { q.z = a * tr; q.x = 0; } body.ty = -S((p / D) * PI) * 0.18 * L; body.rx = -0.05 - 0.3 * smooth(0.5, 1, p / D); } else { const k = (p - D) / (1 - D); fly(k, 0.75); root.ty = S(k * PI) * 0.62 * L; } } }
    if (s === 'windup') { const k = smooth(0, 0.6, u), sh = S(t * 44) * 0.012 * smooth(0.5, 1, u); if (act === 'bite') { head.rx = -0.12 * k; jaw.rx = 0.28 * k; body.tz = -0.12 * L * k; body.tx = sh; thr.sy = thr.sx = 1 + 0.35 * k; } else { body.ty = -0.26 * L * k; body.rx = -0.22 * k; body.tx = sh * 1.4; thr.sy = thr.sx = 1 + 0.2 * k; } }
    if (s === 'attack' || s === 'sweep') { if (act === 'bite' || s === 'sweep') { const k = smooth(0, 0.16, u) * (1 - smooth(0.4, 0.62, u)); jaw.rx = 0.62 * (1 - smooth(0.6, 0.8, u)); head.rx = -0.24 * k; tng.sz = 0.6 + (o.tongue || 5) * k; tng.sx = tng.sy = 1 - 0.25 * k; tng.ry = s === 'sweep' ? lerp(-1, 1, smooth(0.1, 0.5, u)) * k : 0; body.tz = 0.16 * L * k; } else { const k = 1 - smooth(0.1, 0.8, u); body.ty = -0.3 * L * k; body.sy = 1 - 0.18 * k; body.sx = 1 + 0.12 * k; F.fl.x = 0.12 * L * k; F.fr.x = -0.12 * L * k; jaw.rx = 0.3 * k; } }
    if (s === 'air') { fly(u); jaw.rx = 0.12; }
    if (s === 'hit') { const k = 1 - u * 0.7; body.rx = -0.3 * k; body.tz = -0.14 * L * k; body.rz = 0.22 * k * (e % 2 < 1 ? 1 : -1); jaw.rx = 0.4 * k; body.sy = 1 - 0.1 * k; }
    if (s === 'stun') { body.ty = -0.2 * L; body.rz = S(t * 3) * 0.08; head.rz = S(t * 2.2) * 0.18; jaw.rx = 0.3; tng.sz = 1.7; tng.rx = 0.5; F.fl.x = 0.16 * L; F.fr.x = -0.16 * L; F.bl.x = 0.1 * L; F.br.x = -0.1 * L; }
    if (s === 'die') { const k = smooth(0, 0.6, u), d = e % 2 < 1 ? 1 : -1; root.rz = PI * 0.96 * k * d; root.ty = 0.78 * L * k + bump(u, 0, 0.6) * 0.5 * L; for (const f of all) { f.k = k; f.r = 0.8 * k; } F.bl.z = F.br.z = -0.5 * L * k; F.fl.x = 0.2 * L * k; F.fr.x = -0.2 * L * k; F.fl.y = F.fr.y = 0.24 * L * k; F.bl.y = 0.3 * L * k; F.br.y = 0.14 * L * k; jaw.rx = 0.22 * k; }
    if (s === 'spawn') { const k = smooth(0, 1, u); root.ty = -1.6 * L * (1 - k); body.rx = -0.4 * (1 - k); jaw.rx = 0.3 * (1 - k); }
    if (s === 'roar' || s === 'howl' || s === 'summon' || s === 'laugh' || s === 'cast') { const k = smooth(0, 0.2, u) * (1 - smooth(0.86, 1, u)), q = s === 'laugh' ? abs(S(t * 9)) : 0.8 + 0.2 * S(t * 30); body.rx = -0.32 * k; head.rx = -0.1 * k; jaw.rx = 0.55 * k * q; thr.sy = thr.sx = 1 + 0.75 * k * q; thr.ty = -0.06 * L * k; }
    if (s === 'eat' || s === 'down') { const q = frac(t * 0.8); jaw.rx = q < 0.4 ? 0.4 : 0; thr.sy = 1 + (q > 0.4 ? 0.3 : 0); body.ty = -0.1 * L; }
  },
};

/* ---------- a drop of ink ---------- */
RIGS.drop = {
  pose(c, s, u, t, dt) {
    const { body, top, e: eyes, a, b } = c.B, o = c.o, L = o.len || 0.8, sp = hypot(c.vf, c.vs), q = c.seed, w = S(t * 2.6 + q), root = c.root; const press = (k) => { body.sy = 1 + k; body.sx = body.sz = 1 / sqrt(max(0.3, 1 + k)); };
    press(w * 0.035); top.rx = S(t * 1.9 + q) * 0.09; top.rz = C(t * 1.6 + q) * 0.09; top.sy = 1 + S(t * 2.6 + q - 0.9) * 0.05; a.ty = S(t * 2 + q) * 0.03 * L; b.ty = S(t * 2.3 + q + 2) * 0.03 * L; const g = whim(t * 0.5 + q, q); eyes.ry = g * 0.35; const bl = frac(t * 0.23 + q * 0.31); eyes.sy = bl > 0.965 ? 0.08 : 1;
    if (s === 'move' && sp > 0.05) { c.ph = frac(c.ph + dt * (1.1 + sp * 0.28)); const p = c.ph; if (p < 0.4) { const k = S((p / 0.4) * PI); press(-0.24 * k); top.rx = -0.2 * k; } else { const k = (p - 0.4) / 0.6; root.ty = S(k * PI) * 0.42 * L; press(lerp(0.24, -0.05, k)); body.rx = lerp(-0.22, 0.24, k); top.rx = lerp(-0.35, 0.3, k); } }
    if (s === 'windup') { const k = smooth(0, 0.7, u), sh = S(t * 40) * 0.02 * k; press(-0.42 * k); body.tx = sh; top.rx = -0.2 * k; eyes.sy = 0.6; }
    if (s === 'attack') { const k = 1 - smooth(0, 0.7, u); press(-0.5 * k); }
    if (s === 'air') { press(lerp(0.34, 0.1, u)); body.rx = lerp(-0.3, 0.35, u); top.rx = lerp(-0.5, 0.4, u); }
    if (s === 'hit') { const k = 1 - u; press(-0.2 * k); body.rx = -0.4 * k; top.rx = -0.7 * k; eyes.sy = 0.3; }
    if (s === 'stun') { press(-0.45 + S(t * 4) * 0.04); eyes.sy = 0.25; eyes.rz = S(t * 3) * 0.3; top.rz = S(t * 3) * 0.3; }
    if (s === 'die') { const k = smooth(0, 0.8, u); body.sy = lerp(1, 0.06, k); body.sx = body.sz = lerp(1, 1.75, k); eyes.sy = 0.05; }
    if (s === 'spawn') { const k = smooth(0, 1, u); body.sy = lerp(0.05, 1, k) + bump(u, 0.5, 1) * 0.3; body.sx = body.sz = lerp(1.6, 1, k); }
    if (s === 'roar') { const k = smooth(0, 0.3, u); press(0.3 * k + S(t * 30) * 0.03); }
  },
};

/* ---------- on two legs ---------- */
// o: len height of the hip, heavy, shield, spear, sword, crumble: falls apart into its stones
RIGS.biped = {
  legs: [['ll', 'll1', 'll2', 'll3', [0, 0, 1]], ['lr', 'lr1', 'lr2', 'lr3', [0, 0, 1]]],
  pose(c, s, u, t, dt) {
    const { hip, chest, head, al1, al2, al3, ar1, ar2, ar3 } = c.B, cp1 = c.B.cp1 || {}, cp2 = c.B.cp2 || {}, F = c.F, o = c.o, L = o.len || 1, e = c.seed, root = c.root, act = c.act, hot = c.hot ? 1 : 0, sp = hypot(c.vf, c.vs), H = o.heavy ? 1 : 0;
    const br = S(t * 1.7 + e), g = whim(t * 0.4 + e, e); chest.ty = br * 0.012 * L; chest.rx = br * 0.012 + H * 0.1; head.ry = g * (hot ? 0.1 : 0.4); head.rx = whim(t * 0.3, e + 2) * 0.08 - H * 0.08; hip.ty = -0.03 * L; F.ll.x = 0.04 * L; F.lr.x = -0.04 * L; cp1.rx = 0.05 + S(t * 1.3 + e) * 0.03; cp2.rx = S(t * 1.3 + e - 0.8) * 0.05;
    const level = (v = 0) => { ar3.rx = -(chest.rx + ar1.rx + ar2.rx + hip.rx) + v; }; // keeps what it holds pointing forward
    const block = (k = 1) => { al1.rx = lerp(0.05, -0.55, k); al1.ry = -0.45 * k; al2.rx = lerp(-0.25, -1.2, k); al2.ry = -0.5 * k; al3.ry = 0.9 * k; al3.rx = 1.7 * k; };
    al1.rz = 0.1 + H * 0.08; ar1.rz = -0.1 - H * 0.08; al2.rx = ar2.rx = -0.25 - H * 0.15; al1.rx = S(t * 1.7 + e) * 0.04; ar1.rx = -S(t * 1.7 + e) * 0.04; if (o.shield) block(0.6 + hot * 0.4); if (o.spear) { ar1.rx = -0.25; ar2.rx = -1.0; level(hot ? -0.12 : -1.35); } else if (o.sword) { ar1.rx = -0.1; ar2.rx = -0.75; level(hot ? -0.7 : 0.9); }
    if (s === 'move') { const f = sp / (L * (H ? 1.5 : 1.35 + sp * 0.14)); if (sp > 0.05) { c.ph = frac(c.ph + f * dt); c.quick = 60; } const run = !H && sp > 3.2 * sqrt(L), D = run ? 0.4 : 0.62, tr = min(1.1 * L, (sp * D) / max(0.2, f)), p = c.ph, k = min(1, sp * 2), zz = (c.vf / (sp || 1)) * tr * k, xx = (c.vs / (sp || 1)) * tr * k; step(F.ll, p, D, xx, zz, (run ? 0.3 : 0.17) * L * k, 0.7); step(F.lr, frac(p + 0.5), D, xx, zz, (run ? 0.3 : 0.17) * L * k, 0.7); const q = p * TAU, a = (run ? 0.75 : H ? 0.32 : 0.42) * k; hip.ty = -0.05 * L + abs(S(q)) * (run ? 0.09 : 0.045) * L; hip.rz = C(q) * (H ? 0.07 : 0.035) * k; hip.ry = -C(q) * 0.1 * k; chest.ry = C(q) * 0.16 * k; chest.rx += (run ? 0.22 : 0.06) + H * 0.05; if (!o.shield) al1.rx = C(q) * a; if (!o.spear && !o.sword) ar1.rx = -C(q) * a; if (run) { al2.rx = min(al2.rx, -1.1); if (!o.spear && !o.sword) ar2.rx = -1.1; } if (o.spear) level(-0.2); cp1.rx = 0.12 + min(0.7, sp * 0.13); cp2.rx = min(0.5, sp * 0.08) + S(t * 9) * 0.08; }
    if (s === 'windup' || s === 'sweepup') {
      const k = smooth(0, 0.65, u), sh = S(t * 40) * 0.014 * smooth(0.55, 1, u); hip.tx = sh * L;
      if (act === 'slam' || act === 'leap' || act === 'nova') { al1.rx = ar1.rx = -2.75 * k; al2.rx = ar2.rx = -0.55 * k; al1.rz = 0.24; ar1.rz = -0.24; chest.rx = -0.28 * k; hip.ty = -0.06 * L * k; hip.tz = -0.06 * L * k; head.rx = 0.25 * k; if (o.sword || o.spear) level(-1.2 * k); }
      else if (act === 'sweep') { chest.ry = -0.75 * k; hip.ry = -0.25 * k; ar1.rx = -1.15 * k; ar1.rz = -0.75 * k; ar2.rx = -0.5 * k; chest.rx = 0.12 * k; if (o.sword) ar3.rx = 0.4; al1.rx = -0.5 * k; hip.ty = -0.1 * L * k; }
      else if (act === 'dash') { hip.ty = -0.16 * L * k; chest.rx = 0.42 * k; hip.tz = -0.12 * L * k; F.lr.z = -0.3 * L * k; F.ll.z = 0.18 * L * k; ar1.rx = 0.55 * k; ar2.rx = -1.5 * k; if (o.shield) block(1.1); else al1.rx = -0.8 * k; if (o.spear) level(-0.02); }
      else if (act === 'lob' || act === 'shoot' || act === 'throw') { ar1.rx = -2.3 * k; ar2.rx = -1.2 * k; chest.ry = -0.4 * k; chest.rx = -0.12 * k; F.lr.z = -0.2 * L * k; }
      else if (o.sword) { chest.ry = -0.5 * k; ar1.rx = -2.3 * k; ar1.rz = -0.4; ar2.rx = -0.7 * k; level(-1.9 * k); F.lr.z = -0.22 * L * k; F.ll.z = 0.12 * L * k; }
      else { chest.ry = -0.55 * k; hip.ry = -0.15 * k; hip.ty = -0.08 * L * k; hip.tz = -0.1 * L * k; ar1.rx = 0.62 * k; ar2.rx = -1.55 * k; ar1.rz = -0.2; F.lr.z = -0.26 * L * k; F.ll.z = 0.14 * L * k; if (o.shield) block(1); if (o.spear) { level(0.02); ar3.ry = 0.55 * k; } }
    }
    if (s === 'attack' || s === 'sweep') {
      const k = smooth(0, 0.22, u), b = 1 - smooth(0.6, 1, u);
      if (act === 'slam' || act === 'leap' || act === 'nova') { al1.rx = ar1.rx = lerp(-2.75, -0.75, k) * b; al2.rx = ar2.rx = -0.12 * b - 0.3 * (1 - b); chest.rx = lerp(-0.28, 0.62, k) * b; hip.ty = -0.3 * L * k * b; hip.tz = 0.08 * L * k * b; head.rx = -0.4 * k * b; F.ll.x = 0.14 * L * b; F.lr.x = -0.14 * L * b; if (o.sword || o.spear) level(0.12); }
      else if (s === 'sweep' || act === 'sweep') { const q = smooth(0, 0.42, u); chest.ry = lerp(-0.75, 0.95, q) * b; hip.ry = lerp(-0.25, 0.35, q) * b; ar1.rx = -1.2 * b; ar1.rz = lerp(-0.75, 0.35, q) * b; ar2.rx = -0.15 * b; chest.rx = 0.24 * b; hip.ty = -0.14 * L * b; al1.rx = 0.5 * q * b; }
      else if (act === 'dash') { hip.ty = -0.12 * L; chest.rx = 0.5; F.ll.z = 0.4 * L; F.lr.z = -0.5 * L; F.lr.r = 0.7; ar1.rx = -0.9; ar2.rx = -0.35; if (o.shield) block(0.7); if (o.spear) level(0); }
      else if (act === 'lob' || act === 'shoot' || act === 'throw') { ar1.rx = lerp(-2.3, -0.7, k) * b; ar2.rx = lerp(-1.2, -0.1, k) * b; chest.ry = lerp(-0.4, 0.4, k) * b; chest.rx = 0.25 * k * b; F.ll.z = 0.2 * L * k * b; }
      else if (o.sword) { chest.ry = lerp(-0.5, 0.6, k) * b; ar1.rx = lerp(-2.3, -0.55, k) * b; ar2.rx = lerp(-0.7, -0.15, k) * b; level(lerp(-1.9, 0.35, k) * b); chest.rx = 0.32 * k * b; hip.ty = -0.12 * L * k * b; F.ll.z = 0.3 * L * k * b; F.lr.z = -0.2 * L * b; }
      else { chest.ry = lerp(-0.55, 0.5, k) * b; hip.ty = -0.14 * L * b; hip.tz = 0.22 * L * k * b; ar1.rx = lerp(0.62, -1.35, k) * b; ar2.rx = lerp(-1.55, -0.12, k) * b; F.ll.z = 0.42 * L * k * b; F.lr.z = -0.24 * L * b; F.lr.r = 0.5 * k * b; chest.rx = 0.2 * k * b; if (o.shield) block(0.8); if (o.spear) level(0.03); }
      cp1.rx = 0.5 * b; }
    if (s === 'air') { chest.rx = lerp(-0.2, 0.4, u); al1.rx = ar1.rx = lerp(-2.6, -1.8, u); F.ll.k = F.lr.k = 1; F.ll.y = 0.3 * L; F.lr.y = 0.2 * L; F.ll.z = 0.15 * L; F.lr.z = -0.2 * L; F.lr.r = 0.5; }
    if (s === 'hit') { const k = 1 - u * 0.7, d = e % 2 < 1 ? 1 : -1; chest.rx = -0.32 * k; chest.ry = 0.35 * d * k; head.rx = -0.3 * k; head.ry = -0.3 * d * k; hip.tz = -0.12 * L * k; al1.rx = -0.6 * k; ar1.rx = -0.4 * k; F.lr.z = -0.18 * L * k; }
    if (s === 'stun') { hip.ty = -0.34 * L; hip.tz = -0.05 * L; chest.rx = 0.5 + S(t * 2) * 0.05; chest.rz = S(t * 2.4) * 0.07; head.rx = 0.4; head.rz = S(t * 2.4 + 1) * 0.2; al1.rx = -0.55; ar1.rx = -0.6; al2.rx = ar2.rx = -0.3; al1.ry = al3.ry = al3.rx = 0; F.lr.z = -0.36 * L; F.lr.r = 0.9; F.ll.z = 0.12 * L; if (o.spear || o.sword) level(0.35); }
    if (s === 'die') {
      const k = smooth(0, 0.6, u), d = e % 2 < 1 ? 1 : -1;
      if (o.crumble) { const q = smooth(0, 0.5, u) ** 1.7; let i = 0; for (const n in c.B) { const b = c.B[n], r = rnd(i + e), r2 = rnd(i * 3 + e); if (n !== 'hip') { b.tx += (r - 0.5) * 0.7 * L * q; b.tz += (r2 - 0.5) * 0.6 * L * q; b.rx += (r - 0.5) * 2 * q; b.rz += (r2 - 0.5) * 2 * q; } i++; } for (const f of [F.ll, F.lr]) f.k = 1; hip.ty = -0.72 * L * q; chest.ty = -0.72 * L * q; head.ty = -0.5 * L * q; head.tz += 0.6 * L * q; al1.ty = ar1.ty = -0.55 * L * q; al1.tx += 0.35 * L * q; ar1.tx -= 0.35 * L * q; al1.rz += 0.9 * q; ar1.rz -= 0.9 * q; F.ll.y = F.lr.y = 0.5 * L * q; F.ll.x = 0.2 * L * q; F.lr.x = -0.2 * L * q; return; }
      root.rx = -1.45 * k * (1 + 0.04 * bump(u, 0.6, 0.85)); root.ty = 0.16 * L * k; F.ll.k = F.lr.k = k; chest.rx = 0.1; al1.rz = 0.9 * k; ar1.rz = -1.1 * k; al1.rx = al1.ry = al3.rx = al3.ry = 0; al2.rx = -0.3; head.ry = 0.5 * d * k; F.ll.x = 0.14 * L * k; F.lr.x = -0.06 * L * k; if (o.spear || o.sword) level(1.5 * k); }
    if (s === 'spawn') { const k = smooth(0, 1, u); root.ty = -1.9 * L * (1 - k); chest.rx = 0.7 * (1 - k); al1.rx = ar1.rx = -1.2 * (1 - k); head.rx = 0.4 * (1 - k); }
    if (s === 'roar' || s === 'howl' || s === 'summon' || s === 'cast') { const k = smooth(0, 0.2, u) * (1 - smooth(0.88, 1, u)), tr = S(t * 32) * 0.03 * k; if (s === 'cast' || s === 'summon') { ar1.rx = -2.5 * k; ar2.rx = -0.3 * k; al1.rx = -0.7 * k; al1.rz = 0.7 * k; chest.rx = -0.18 * k; head.rx = -0.25 * k; if (o.sword) level(-1.5 * k); } else { al1.rz = 1.05 * k; ar1.rz = -1.05 * k; al1.rx = ar1.rx = -0.35 * k; al1.ry = al3.ry = al3.rx = 0; al2.rx = ar2.rx = -0.9 * k; chest.rx = -0.32 * k + tr; head.rx = -0.4 * k + tr; hip.ty = -0.12 * L * k; F.ll.x = 0.12 * L * k; F.lr.x = -0.12 * L * k; } cp1.rx = 0.3 * k; }
    if (s === 'laugh') { const q = abs(S(t * 8)); chest.rx = -0.2; chest.ty += q * 0.03 * L; head.rx = -0.32 + q * 0.12; al1.rz = 0.5; al2.rx = -1.2; al1.ry = al3.ry = al3.rx = 0; }
    if (s === 'spin') { root.ry = u * TAU * 2; ar1.rz = -1.3; ar1.rx = -0.3; al1.rz = 1.2; chest.rx = 0.15; hip.ty = -0.1 * L; cp1.rx = 0.9; if (o.sword) ar3.rx = 0; }
    if (s === 'eat' || s === 'down') { const q = 0.5 + 0.5 * S(t * 5); hip.ty = -0.3 * L; chest.rx = 0.62 + q * 0.08; head.rx = 0.2; al1.rx = -0.95; ar1.rx = -0.95 - q * 0.2; al1.ry = al3.ry = al3.rx = 0; F.ll.x = 0.14 * L; F.lr.x = -0.14 * L; }
    if (s === 'talk') { ar1.rx = -0.7 + S(t * 3) * 0.15; ar2.rx = -0.9; }
  },
};

/* ---------- rooted ---------- */
// A stalk with a trap for a head. o: len height of the head
RIGS.plant = {
  pose(c, s, u, t) {
    const { s1, s2, s3, head, jaw, l1, l2, l3, l4, tng } = c.B, q = c.seed, w = S(t * 1.5 + q), LF = [l1, l2, l3, l4], hot = c.hot ? 1 : 0; s1.rz = w * 0.05; s2.rz = S(t * 1.5 + q - 0.7) * 0.06; s3.rz = S(t * 1.5 + q - 1.4) * 0.07; s1.rx = S(t * 1.1 + q) * 0.04; s2.rx = S(t * 1.1 + q - 0.7) * 0.05; head.ry = whim(t * 0.5 + q, q) * (hot ? 0.12 : 0.5); head.rx = -0.42 + 0.05 * S(t * 0.9 + q); jaw.rx = 0.42 + 0.08 * S(t * 2.1 + q) + hot * 0.1; LF.forEach((l, i) => { l.rx = S(t * 1.3 + q + i * 1.7) * 0.05; }); if (tng) tng.sz = 0.7;
    const spread = (k) => LF.forEach((l) => { l.sy = 1 + k * 0.25; });
    if (s === 'windup') { const k = smooth(0, 0.65, u), sh = S(t * 42) * 0.03 * smooth(0.5, 1, u); if (c.act === 'nova' || c.act === 'slam') { s1.sy = 1 - 0.28 * k; s1.rx = 0.12 * k; s2.rx = 0.3 * k; head.rx = 0.35 * k; spread(-1.2 * k); jaw.rx = 0.1; s1.rz = sh; } else { s1.rx = -0.32 * k; s2.rx = -0.36 * k; s3.rx = -0.2 * k; head.rx = 0.5 * k; jaw.rx = 0.1 + sh; head.sx = head.sy = 1 + 0.14 * k; } }
    if (s === 'attack' || s === 'sweep') { const k = smooth(0, 0.22, u), b = 1 - smooth(0.5, 1, u); if (c.act === 'nova' || c.act === 'slam') { s1.sy = 1 + 0.16 * k * b; spread(1.6 * k * b); jaw.rx = 0.9 * b; head.rx = -0.3 * k * b; } else if (c.act === 'bite') { s1.rx = 0.55 * k * b; s2.rx = 0.5 * k * b; s3.rx = 0.1 * k * b; head.rx = -0.75 * k * b; s1.sy = 1 + 0.2 * k * b; jaw.rx = u < 0.3 ? 1 : 0.05; } else { s1.rx = 0.26 * k * b; s2.rx = 0.34 * k * b; head.rx = -0.62 * k * b; jaw.rx = 0.95 * b; if (tng) tng.sz = 1.3; } }
    if (s === 'hit') { const k = 1 - u; s1.rx = -0.3 * k; s2.rx = -0.4 * k; head.rz = 0.5 * k; jaw.rx = 0.6 * k; }
    if (s === 'stun' || s === 'down') { s1.rx = 0.4; s2.rx = 0.8; s3.rx = 0.5 + S(t * 2) * 0.06; head.rx = 0.3; head.rz = S(t * 2) * 0.2; jaw.rx = 0.5; if (tng) { tng.sz = 1.2; tng.rx = 0.4; } }
    if (s === 'die') { const k = smooth(0, 0.75, u), d = q % 2 < 1 ? 1 : -1; s1.rz = 0.55 * k * d; s2.rz = 0.75 * k * d; s3.rz = 0.6 * k * d; s1.rx = 0.3 * k; head.rz = 0.5 * k * d; jaw.rx = 0.5 * k; LF.forEach((l) => { l.rx = 0; l.sy = 1 - 0.3 * k; }); }
    if (s === 'spawn') { const k = smooth(0, 1, u), f = 0.05 + 0.95 * k; s1.sx = s1.sy = s1.sz = f; LF.forEach((l) => { l.sx = l.sy = l.sz = f; }); jaw.rx = 0.6 * (1 - k); }
    if (s === 'roar' || s === 'howl' || s === 'cast' || s === 'summon' || s === 'laugh') { const k = smooth(0, 0.2, u) * (1 - smooth(0.88, 1, u)), tr = S(t * 30) * 0.03 * k; s1.rx = -0.12 * k; s2.rx = -0.2 * k; head.rx = -0.25 * k + tr; jaw.rx = 0.95 * k + 0.1; spread(0.8 * k); if (tng) tng.sz = 1.1; }
    if (s === 'eat') { s2.rx = 0.5; s3.rx = 0.5; head.rx = 0.4; jaw.rx = 0.3 + 0.3 * S(t * 7); }
  },
};

// something that only flies
RIGS.still = { pose(c, s, u, t) { c.B.body.rz = t * (c.o.spin || 0); } };

/* ---------- a cloak with nobody in it ---------- */
RIGS.cloak = {
  pose(c, s, u, t) {
    const { body, chest, hood, al1, al2, ar1, ar2 } = c.B, o = c.o, L = o.len || 1.2, q = c.seed, sp = hypot(c.vf, c.vs), root = c.root, T = [1, 2, 3, 4, 5, 6].map((i) => c.B['c' + i]); body.ty = S(t * 2 + q) * 0.07 * L; root.ty = 0.12 * L; hood.ry = whim(t * 0.5 + q, q) * 0.3; hood.rx = 0.08; chest.rx = 0.06 + min(0.35, sp * 0.09); al1.rx = ar1.rx = -0.35 + S(t * 1.7) * 0.06; al2.rx = ar2.rx = -0.75; al1.rz = 0.2; ar1.rz = -0.2; T.forEach((b, i) => { b.rx = 0.1 + min(0.6, sp * 0.16) + S(t * 3 + i * 1.3 + q) * 0.12; b.rz = C(t * 2.3 + i * 2.1) * 0.09; });
    if (s === 'windup' || s === 'sweepup') { const k = smooth(0, 0.65, u), sh = S(t * 44) * 0.02 * k; body.tx = sh; if (c.act === 'spikes' || c.act === 'cast' || c.act === 'lob' || c.act === 'shoot') { al1.rx = ar1.rx = -2.5 * k; al1.rz = 0.5 * k; ar1.rz = -0.5 * k; al2.rx = ar2.rx = -0.35; chest.rx = -0.22 * k; hood.rx = -0.25 * k; } else { ar1.rx = -2.4 * k; ar1.rz = -0.45 * k; ar2.rx = -0.9 * k; chest.ry = -0.55 * k; chest.rx = -0.14 * k; al1.rx = -0.7 * k; } }
    if (s === 'attack' || s === 'sweep') { const k = smooth(0, 0.24, u), b = 1 - smooth(0.6, 1, u); if (c.act === 'spikes' || c.act === 'cast' || c.act === 'lob' || c.act === 'shoot') { al1.rx = ar1.rx = lerp(-2.5, -0.9, k) * b; al2.rx = ar2.rx = -0.1; chest.rx = 0.45 * k * b; body.ty = -0.1 * L * k * b; } else { ar1.rx = lerp(-2.4, -0.7, k) * b; ar2.rx = lerp(-0.9, -0.05, k) * b; chest.ry = lerp(-0.55, 0.7, k) * b; chest.rx = 0.4 * k * b; body.tz = 0.25 * L * k * b; al1.rx = 0.4 * b; } }
    if (s === 'hit') { const k = 1 - u; chest.rx = -0.5 * k; hood.rx = -0.4 * k; hood.ry = 0.5 * k; al1.rz = 0.9 * k; ar1.rz = -0.9 * k; }
    if (s === 'stun') { root.ty = -0.1 * L; chest.rx = 0.55; hood.rx = 0.45; hood.rz = S(t * 2.2) * 0.25; al1.rx = ar1.rx = -0.2; al2.rx = ar2.rx = -0.1; }
    if (s === 'die') { const k = smooth(0, 0.9, u); body.sy = lerp(1, 0.12, k); body.sx = body.sz = 1 + 0.35 * k; hood.rx = 0.8 * k; root.ty = 0.1 * L * (1 - k); }
    if (s === 'spawn') { const k = smooth(0, 1, u); root.ty = -1.8 * L * (1 - k); al1.rx = ar1.rx = -2.4 * (1 - k); }
    if (s === 'roar' || s === 'cast' || s === 'summon') { const k = smooth(0, 0.25, u); al1.rz = 1 * k; ar1.rz = -1 * k; al1.rx = ar1.rx = -0.8 * k; chest.rx = -0.3 * k; hood.rx = -0.3 * k + S(t * 30) * 0.03; }
  },
};

/* ---------- eight legs ---------- */
// o: len height of the body, side: walks sideways, flip: dies on its back
const EIGHT = ['l1', 'r1', 'l2', 'r2', 'l3', 'r3', 'l4', 'r4'], OFF = { l1: 0, r2: 0.04, l3: 0.08, r4: 0.12, r1: 0.5, l2: 0.54, r3: 0.58, l4: 0.62 };
RIGS.many = {
  legs: EIGHT.map((n) => [n, n + 'a', n + 'b', n + 'c', [0, 1, 0]]),
  pose(c, s, u, t, dt) {
    const B = c.B, { body, ab, fl, fr, t1, t2, t3, cl1, cl2, cr1, cr2 } = B, F = c.F, o = c.o, L = o.len || 0.6, e = c.seed, root = c.root, act = c.act, hot = c.hot ? 1 : 0, sp = hypot(c.vf, c.vs), Z = {}; const E = EIGHT.map((n) => F[n]), sd = (n) => (n[0] === 'l' ? 1 : -1); body.ty = S(t * 1.8 + e) * 0.02 * L; if (ab) { ab.rx = S(t * 1.8 + e) * 0.03; ab.sx = ab.sy = 1 + S(t * 2.4 + e) * 0.012; }
    if (fl) { fl.rx = fr.rx = 0.1 * S(t * 3 + e); } if (t1) { t1.rx = S(t * 1.3 + e) * 0.05 - 0.05 * hot; t2.rx = S(t * 1.3 + e - 0.8) * 0.06; t3.rx = S(t * 1.3 + e - 1.6) * 0.08; } const cl = cl1 || Z, cr = cr1 || Z, k1 = cl2 || Z, k2 = cr2 || Z; cl.ry = -0.06 + S(t * 1.1 + e) * 0.05; cr.ry = 0.06 - S(t * 1.1 + e + 1) * 0.05; k1.rx = k2.rx = -max(0, S(t * 2.1 + e) - 0.6) * 0.5; if (hot) { cl.rx = cr.rx = -0.25; }
    if (s === 'idle' || s === 'guard') { const i = (((t * 0.55 + e) % 8) + 8) % 8 | 0, k = bump(frac(t * 0.55 + e), 0.3, 0.7); E[i].y = 0.16 * L * k; E[i].z = 0.1 * L * k; }
    if (s === 'move' && sp > 0.05) { const w = o.side ? 1 : 0, f = min(3.4, sp / (L * 1.5)), D = 0.58, tr = min(1.15 * L, (sp * D) / f), ang = Math.atan2(c.vs, c.vf), d = w ? (S(ang) + 0.001 >= 0 || abs(ang) < 1.6 ? 1 : -1) : 0; if (w) root.ry = (-PI / 2) * d; const vx = w ? d * tr : (c.vs / sp) * tr, vz = w ? 0 : (c.vf / sp) * tr; c.ph = frac(c.ph + f * dt); c.quick = 60; for (const n of EIGHT) step(F[n], frac(c.ph + OFF[n]), D, vx, vz, 0.32 * L, 0); body.ty += abs(S(c.ph * TAU * 2)) * 0.03 * L; body.rz = S(c.ph * TAU) * 0.02; }
    if (s === 'windup' || s === 'sweepup') { const k = smooth(0, 0.65, u), sh = S(t * 46) * 0.02 * L * smooth(0.5, 1, u); body.tx = sh;
      if (act === 'pounce' || act === 'leap' || act === 'hop') { body.ty = -0.36 * L * k; body.tz = -0.16 * L * k; body.rx = -0.16 * k; } else if (act === 'slam' && t1) { t1.rx = -0.4 * k; t2.rx = -0.35 * k; t3.rx = -0.3 * k; body.rx = -0.1 * k; } else if (act === 'shoot' || act === 'lob' || act === 'nova') { body.rx = -0.3 * k; if (ab) ab.rx = 0.95 * k; body.ty = 0.2 * L * k; F.l1.y = F.r1.y = 0.6 * L * k; F.l1.k = F.r1.k = k; }
      else if (act === 'sweep' || act === 'thrust') { cl.ry = 0.55 * k; cr.ry = -0.55 * k; cl.rx = cr.rx = -0.4 * k; k1.rx = k2.rx = -0.6 * k; body.rx = -0.12 * k; body.tz = -0.14 * L * k; } else { body.rx = -0.34 * k; body.tz = -0.18 * L * k; body.ty = 0.14 * L * k; for (const [n, q] of [['l1', 1], ['r1', 1], ['l2', 0.5], ['r2', 0.5]]) { F[n].k = k; F[n].y = 0.95 * L * k * q; F[n].z = 0.25 * L * k * q; F[n].x = -sd(n) * 0.15 * L * k; } if (fl) fl.rx = fr.rx = -0.6 * k; } }
    if (s === 'attack' || s === 'sweep') { const k = smooth(0, 0.2, u), b = 1 - smooth(0.5, 1, u);
      if (act === 'slam' && t1) { t1.rx = lerp(-0.4, 1.02, k) * b; t2.rx = lerp(-0.35, 0.86, k) * b; t3.rx = lerp(-0.3, 0.1, k) * b; body.rx = 0.12 * k * b; body.ty = -0.1 * L * k * b; } else if (act === 'shoot' || act === 'lob' || act === 'nova') { body.rx = lerp(-0.3, 0.1, k) * b; if (ab) { ab.rx = lerp(0.95, 0.5, k) * b; ab.sz = 1 - 0.12 * k * b; } }
      else if (act === 'sweep' || act === 'thrust' || s === 'sweep') { cl.ry = lerp(0.55, -0.6, k) * b; cr.ry = lerp(-0.55, 0.6, k) * b; k1.rx = k2.rx = u < 0.24 ? -0.6 : 0; body.tz = 0.3 * L * k * b; body.rx = 0.1 * b; } else { body.rx = lerp(-0.34, 0.2, k) * b; body.tz = 0.42 * L * k * b; body.ty = -0.08 * L * k * b; for (const [n, q] of [['l1', 1], ['r1', 1]]) { F[n].z = 0.5 * L * k * b * q; F[n].x = -sd(n) * 0.2 * L * k * b; } if (fl) fl.rx = fr.rx = lerp(-0.6, 0.4, smooth(0.1, 0.35, u)) * b; } }
    if (s === 'air') { E.forEach((f, i) => { const n = EIGHT[i]; f.k = 1; f.y = 0.42 * L; f.x = -sd(n) * 0.35 * L; f.z = i < 4 ? 0.5 * L * (0.4 + u) : -0.2 * L; }); body.rx = lerp(-0.35, 0.25, u); if (fl) fl.rx = fr.rx = -0.6; }
    if (s === 'hit') { const k = 1 - u; body.rx = -0.2 * k; body.tz = -0.2 * L * k; body.ty = -0.16 * L * k; body.rz = 0.14 * k * (e % 2 < 1 ? 1 : -1); F.l1.y = 0.5 * L * k; F.l1.k = k; }
    if (s === 'stun' || s === 'down') { if (o.flip) { root.rz = PI; root.ty = 1.5 * L; E.forEach((f, i) => { f.k = 1; f.x = -sd(EIGHT[i]) * 0.5 * L; f.y = -0.1 * L + S(t * 9 + i * 1.9) * 0.22 * L; f.z = C(t * 8 + i * 2.3) * 0.2 * L; }); cl.ry = 0.3; cr.ry = -0.3; } else { body.ty = -0.55 * L; body.rz = S(t * 3) * 0.06; E.forEach((f, i) => { f.x = sd(EIGHT[i]) * 0.16 * L; }); if (t1) { t1.rx = 0.4; t2.rx = -0.8; t3.rx = -0.6; } } }
    if (s === 'die') { const k = smooth(0, 0.55, u), q = smooth(0.35, 1, u), d = e % 2 < 1 ? 1 : -1; root.rz = PI * k * d; root.ty = 1.35 * L * k + bump(u, 0, 0.55) * 0.6 * L; E.forEach((f, i) => { const n = EIGHT[i], r = c.legs.find((l) => l.n === n); f.k = k; f.x = -r.C[0] * 0.62 * q; f.z = -r.C[2] * 0.55 * q; f.y = 0.3 * L * k - 0.5 * L * q; }); if (t1) { t1.rx = -0.5 * k; t2.rx = -0.7 * k; } cl.ry = -0.4 * k; cr.ry = 0.4 * k; }
    if (s === 'spawn') { const k = smooth(0, 1, u); root.ty = -2.2 * L * (1 - k); body.rx = -0.3 * (1 - k); }
    if (s === 'roar' || s === 'howl' || s === 'cast' || s === 'summon' || s === 'laugh') { const k = smooth(0, 0.2, u) * (1 - smooth(0.88, 1, u)), tr = S(t * 30) * 0.04 * k; body.rx = -0.4 * k; body.ty = 0.3 * L * k; for (const n of ['l1', 'r1']) { F[n].k = k; F[n].y = 1.5 * L * k + tr * 3; F[n].z = 0.2 * L * k; F[n].x = sd(n) * 0.1 * L * k; } if (fl) fl.rx = fr.rx = -0.7 * k + tr; cl.rx = cr.rx = -0.8 * k; k1.rx = k2.rx = -0.6 * abs(S(t * 8)) * k; cl.ry = 0.5 * k; cr.ry = -0.5 * k; if (t1) { t1.rx = -0.2 * k; t3.rx = tr * 3; } }
  },
};

/* ---------- no legs ---------- */
// The body is a row of bones b0 (behind the neck) to bn (tail), the neck n1 n2 n3 rises in front. o: len thickness of a joint, n: joints behind the first, up: how high it lifts its head
// Bends one joint of a row by a while it lies at the slope q0 before and q1 behind (minus: down towards the tail).
function turnIn(b, a, q0, q1) { const c = C(a), s = S(a), S0 = S(q0), C0 = C(q0), S1 = S(q1), C1 = C(q1); b.rx = Math.asin(clamp(C0 * S1 - S0 * c * C1, -1, 1)); b.ry = Math.atan2(s * C1, S0 * S1 + C0 * c * C1); b.rz = Math.atan2(-s * S0, C0 * C1 + S0 * c * S1); }
RIGS.snake = {
  pose(c, s, u, t, dt) {
    const B = c.B, { n1, n2, n3, head, jaw } = B, o = c.o, N = o.n || 11, sp = hypot(c.vf, c.vs), e = c.seed, root = c.root, hot = c.hot ? 1 : 0, up = o.up ?? 1, T = []; for (let i = 0; i < N; i++) T.push(B['b' + i]); const J = o.len || 0.3;
    c.ph = frac(c.ph + ((sp / (J * 6.5)) + (sp < 0.05 ? 0.04 : 0)) * dt); const A = s === 'move' ? 0.5 : 0.42, lift = (k) => { n1.rx = -0.95 * k * up; n2.rx = -0.35 * k * up; n3.rx = 0.62 * k * up; head.rx = 0.66 * k * up; };
    // the wave runs back over the body as fast as the body moves on
    T.forEach((b, i) => { const w = min(1, 0.35 + i * 0.16); b.ry = S(c.ph * TAU + i * 0.98) * A * w; }); const lead = S(c.ph * TAU - 0.98) * A * 0.35; n1.ry = -lead; lift(s === 'move' ? 0.42 : 0.55 + hot * 0.4); n2.ry = S(t * 1.2 + e) * 0.12; n3.ry = -S(t * 1.2 + e) * 0.1; head.ry = whim(t * 0.5 + e, e) * 0.2; if (B.tng) { const q = frac(t * 0.7 + e); B.tng.sz = q < 0.16 ? S((q / 0.16) * PI) * 1.4 + 0.02 : 0.02; B.tng.rx = S(t * 40) * 0.2; }
    const coil = (k) => T.forEach((b, i) => { b.ry = lerp(b.ry, 0.62 + i * 0.012, k); b.rx = lerp(0, -0.018, k); });
    if (s === 'idle' && !o.long) coil(0.85); if (s === 'guard') coil(1);
    if (s === 'windup' || s === 'sweepup') { const k = smooth(0, 0.65, u), sh = S(t * 42) * 0.03 * smooth(0.5, 1, u); if (!o.long) coil(k); n1.rx = -1.25 * k * up; n2.rx = -0.75 * k * up; n3.rx = 1.15 * k * up; head.rx = 0.8 * k * up; n1.tz = -0.6 * J * k; head.ry = sh; jaw.rx = 0.35 * k; if (c.act === 'sweep') T.forEach((b, i) => { b.ry = -0.22 * k; void i; }); }
    if (s === 'attack' || s === 'sweep') { const k = smooth(0, 0.18, u), b = 1 - smooth(0.5, 1, u); if (s === 'sweep' || c.act === 'sweep') { const q = lerp(-0.22, 0.34, smooth(0, 0.5, u)) * b; T.forEach((x) => { x.ry = q; }); } if (c.act === 'shoot' || c.act === 'lob') { n1.rx = -0.9 * b; n3.rx = lerp(1.1, 0.4, k) * b; head.rx = lerp(0.8, 0.1, k) * b; jaw.rx = 0.95 * b; } else { n1.rx = lerp(-1.25, -0.3, k) * b * up; n2.rx = lerp(-0.75, 0.05, k) * b * up; n3.rx = lerp(1.15, 0.12, k) * b * up; head.rx = lerp(0.8, 0.05, k) * b * up; for (const q of [n1, n2, n3]) q.sz = 1 + 0.16 * k * b; head.sz = 1 / (1 + 0.16 * k * b) ** 3; n1.tz = 0.9 * J * k * b; jaw.rx = u < 0.26 ? 1.05 : 0.15 * b; } }
    if (s === 'coil') { const w = 0.125, N1 = 8; T.forEach((b, i) => { turnIn(b, i < N1 ? 0.76 : 0.52, i ? (i <= N1 ? -w : 0) : 0, i < N1 ? -w : 0); }); root.ty = N1 * J * w * 0.98; root.tx = 1.25 * J; root.tz = -0.6 * J; n1.rx = -1.3 * up; n2.rx = -0.4 * up; n3.rx = 0.85 * up; head.rx = 0.62; n1.ry = n2.ry = n3.ry = head.ry = 0; jaw.rx = 0.9; } // round itself, head up: on its pedestal
    if (s === 'hit') { const k = 1 - u; n1.rx -= 0.4 * k; head.rx = -0.5 * k; head.rz = 0.4 * k; jaw.rx = 0.5 * k; n2.ry = 0.5 * k; }
    if (s === 'stun' || s === 'down') { n1.rx = n2.rx = 0; n3.rx = 0.05; head.rx = -0.02; n2.ry = S(t * 1.8) * 0.3; head.rz = S(t * 2.3) * 0.2; jaw.rx = 0.4; if (B.tng) B.tng.sz = 1; }
    if (s === 'die') { const k = smooth(0, 0.7, u); lift(0.4 * (1 - k)); T.forEach((b, i) => { b.ry += S(i * 1.7 + e) * 0.4 * bump(u, 0, 1); b.rz = 0.24 * k; }); head.rz = 1.2 * k; n3.rz = 0.6 * k; n2.ry = 0.4 * k; jaw.rx = 0.6 * k; }
    if (s === 'air') { lift(0.2); jaw.rx = 0.8; root.rx = lerp(-0.3, 0.3, u); T.forEach((b, i) => { b.ry = S(i * 0.7) * 0.2; }); }
    if (s === 'spawn') { const k = smooth(0, 1, u); root.ty = -2.6 * J * (1 - k); lift(k); }
    if (s === 'roar' || s === 'howl' || s === 'cast' || s === 'summon' || s === 'laugh') { const k = smooth(0, 0.2, u) * (1 - smooth(0.88, 1, u)), tr = S(t * 30) * 0.04 * k; n1.rx = -1.2 * k * up; n2.rx = -0.5 * k * up; n3.rx = 0.8 * k * up; head.rx = 0.55 * k + tr; jaw.rx = 0.95 * k; }
  },
};

/* ---------- a chest that bites ---------- */
RIGS.chest = {
  pose(c, s, u, t, dt) {
    const { body, lid, tng } = c.B, o = c.o, L = o.len || 0.7, sp = hypot(c.vf, c.vs), root = c.root; lid.rx = 0; tng.sz = 0.25;
    if (s === 'idle') { const q = frac(t * 0.21 + c.seed); lid.rx = c.hot ? -0.42 - 0.1 * S(t * 5) : q > 0.9 ? -0.1 * S(((q - 0.9) / 0.1) * PI) : 0; if (c.hot) tng.sz = 0.8 + 0.15 * S(t * 4); }
    if (s === 'move') { c.ph = frac(c.ph + dt * (1.3 + sp * 0.3)); const p = c.ph; if (p < 0.35) { const k = S((p / 0.35) * PI); body.sy = 1 - 0.14 * k; lid.rx = -0.2; } else { const k = (p - 0.35) / 0.65; root.ty = S(k * PI) * 0.6 * L; body.rx = lerp(-0.25, 0.25, k); lid.rx = -0.75 * S(k * PI); body.rz = S(c.seed + t) * 0.06; } tng.sz = 0.7; }
    if (s === 'windup') { const k = smooth(0, 0.65, u); lid.rx = -1.15 * k; body.rx = -0.32 * k; body.tx = S(t * 40) * 0.02 * k; body.tz = -0.1 * k; tng.sz = 0.7 * k + 0.2; }
    if (s === 'attack' || s === 'sweep') { const b = 1 - smooth(0.6, 1, u); lid.rx = -1.25 * (1 - smooth(0.12, 0.26, u)); body.rx = 0.4 * smooth(0, 0.2, u) * b; body.tz = 0.4 * smooth(0, 0.2, u) * b; if (c.act === 'shoot' || c.act === 'lob') { lid.rx = -1.2 * b; body.rx = -0.2 * b; tng.sz = 1.8 * b; } }
    if (s === 'air') { lid.rx = -1; body.rx = lerp(-0.4, 0.4, u); tng.sz = 1.2; }
    if (s === 'hit') { const k = 1 - u; body.rx = -0.35 * k; body.rz = 0.2 * k; lid.rx = -0.7 * k; }
    if (s === 'stun' || s === 'down') { lid.rx = -0.9 + S(t * 3) * 0.1; tng.sz = 1.7; tng.rx = 0.5; body.rz = S(t * 3) * 0.06; }
    if (s === 'die') { const k = smooth(0, 0.6, u); root.rx = -1.5 * k; root.ty = 0.5 * L * k; lid.rx = -1.9 * k; tng.sz = 1.3; }
    if (s === 'spawn') { const k = smooth(0, 1, u); root.ty = -1.5 * L * (1 - k); }
    if (s === 'roar') { lid.rx = -1.2 - S(t * 30) * 0.05; tng.sz = 1.2; }
  },
};
void lerp; void rnd;
