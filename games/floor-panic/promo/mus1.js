// the sound of video 1: own music at 150 beats a minute over the sounds that were filmed with the game
const { S, SR, I, bass, stab, braam, boom, slam, whoosh, riser, pluck, epiano, flute, saws, st, mt, Desk } = require('./syn.js');
const T = .4, D = new Desk(72 * T + .25), at = b => b * T, M = {}; const memo = (k, f) => M[k] || (M[k] = f());
const BA = (n, d = .19, o) => memo('b' + n + d + JSON.stringify(o || 0), () => bass(n, d, o)), PL = n => memo('p' + n, () => pluck(n)), SB = (N, d) => memo('s' + N + d, () => stab(N, d));
const SL = slam(), BO = boom(), stamp = (b, g = .3, n = 0) => { D.put('fx', SL, at(b), g, 0, 1.7); if (n) D.put('fx', ZAP, at(b), .3) };
const ZAP = st(S.amp(S.add(S.bp(S.noise(.3), 3800, 1.2), S.osc(.3, 120, 2), 0, .5), t => (Math.floor(t * 34) % 3 ? 1 : .15) * Math.exp(-t * 9)));
const drone = (b, n, g) => { const d = n * T + .2; D.put('low', st(S.amp(S.lp(saws([26, 33, 38, 38.12], d), t => 210 + 90 * Math.sin(t * 2), 1), t => Math.min(1, t / .25) * Math.min(1, (d - t) / .2))), at(b), g) };
const drop = (b, g = .75) => { D.put('fx', whoosh(.36, 300, 2600, 900, .72), at(b) - .27, .42); D.put('fx', SL, at(b), g) };
// four to the floor, clap on two and four, a galloping bass
const groove = (b0, n, N, o = {}) => { for (let i = 0; i < n; i++) { const b = b0 + i; if (!o.nokick) D.kick(at(b), o.k || .95); if (i % 2) D.put('drum', I.clap, at(b), .62); D.put('drum', I.open, at(b + .5), .2, .15); for (const q of [.25, .75]) D.put('drum', I.hat, at(b + q), .15, -.2); for (const q of o.full ? [0, .25, .5, .75] : [0, .5, .75]) D.put('bass', BA(N[i % N.length], q ? .13 : .2), at(b + q), q ? .72 : .9) } };
const hook = (b0, L, g = .34, tr = 0) => L.forEach((n, i) => n && D.put('syn', PL(n + tr), at(b0 + i / 2), g, i % 2 ? .3 : -.3));

// ---- 0: up here
D.put('fx', braam(26, 1.9), 0, .85); D.put('fx', I.crash, 0, .12); drone(0, 4, .3); for (const b of [1, 3]) D.put('low', I.hbeat, at(b), .8); for (let b = .5; b < 4; b += .5) D.put('drum', I.tick, at(b), b % 1 ? .13 : .22, .4); D.put('fx', riser(2 * T, 50, 74), at(2), .3);
// ---- 4: all the way down, storey after storey
{ const d = 1.5 * T + .02, w = S.osc(d, S.glide(1500, 85, d), 3); D.put('fx', st(S.amp(S.add(w, S.osc(d, S.glide(1490, 84, d), 1), 0, .25), t => Math.min(1, t / .05) * (.5 + .5 * t / d))), at(4), .34); D.put('fx', whoosh(d + .1, 250, 5200, 2600, .93), at(4), .75); for (let k = 0; k < 7; k++) D.put('fx', I.tom, at(4 + 1.5 * Math.pow((k + .55) / 7, 1 / 2.3)), .28 + .04 * k, k % 2 ? .5 : -.5, 1 + k * .09) }
D.put('fx', BO, at(5.5), 1.05); D.put('fx', I.crash, at(5.5), .4); D.put('fx', SL, at(5.5), .7); drone(5.6, 3.2, .3); for (let b = 6.5; b < 8.6; b += .5) D.put('drum', I.tick, at(b), b % 1 ? .15 : .24, .4); D.put('low', I.hbeat, at(7), .8);
// ---- 8.5: and up again
D.put('fx', whoosh(1.6 * T, 400, 6000, 1500, .55), at(8.45), .6); D.put('fx', riser(1.5 * T, 38, 62), at(8.5), .26); stamp(9.1); D.put('fx', SL, at(10), .5);
for (let i = 0; i < 12; i++) D.put('drum', i % 2 ? I.hat : I.clap, at(10 + i / 8 * 1.0), i % 2 ? .1 : .16 + i * .034, 0, 1 + i * .02); D.put('fx', riser(1.6 * T, 50, 86), at(10.05), .34); D.put('low', I.hbeat, at(10.5), .7);
// ---- 12: shoot, break in
D.put('fx', BO, at(12), .7); D.put('fx', I.crash, at(12), .34); groove(12, 7, [38, 38, 38, 41, 38, 38, 34, 36]); D.kick(at(19)); D.put('drum', I.clap, at(19), .6); for (const b of [12, 13.5, 15, 16, 17.5]) D.put('syn', SB([62, 65, 69], .3), at(b), .34); hook(12, [74, 0, 74, 77, 0, 76, 0, 72, 74, 0, 69, 72, 0, 74]); stamp(12, .35); drop(16); stamp(16.2, .25);
D.put('fx', whoosh(.5, 300, 4800, 6000, .9), at(18.9), .6);
// ---- 20: they dance to the tune of the game, a few drums more
for (let b = 20; b < 24; b++) { D.put('drum', I.kick, at(b), .55); if (b % 2) D.put('drum', I.clap, at(b), .42); D.put('drum', I.open, at(b + .5), .17) }
// ---- 24: the needle jumps
{ const d = .34, s = S.bp(S.noise(d), S.path(0, 700, .07, 3600, .13, 900, .19, 4200, .34, 380), 2.6); D.put('fx', st(S.amp(s, t => Math.exp(-t * 4))), at(24) - .02, .85) } D.put('fx', SL, at(24), .5); stamp(24.35, .3, 1); drone(24.3, 3.6, .2);
D.put('low', I.hbeat, at(25), .9); for (let i = 0; i < 4; i++) D.put('low', I.hbeat, at(26 + i / 2), .7 + i * .1, 0, 1 + i * .06); D.put('fx', riser(2 * T, 50, 81), at(26), .4); D.put('fx', stab([74, 75, 80], .7, 4200), at(24) + .02, .2);
// ---- 28: run
drop(28, .9); D.put('fx', I.crash, at(28), .34); D.put('fx', BO, at(28), .5); groove(28, 4, [38, 38, 41, 43], { full: 1 }); for (let i = 0; i < 16; i++) { D.put('syn', PL([62, 65, 69, 74][i % 4] + (i > 11 ? 5 : i > 7 ? 3 : 0)), at(28 + i / 4), .24, i % 2 ? .4 : -.4); D.put('drum', I.hat, at(28 + i / 4 + .125), .07) } stamp(28.1, .3, 1);
// ---- 32: a friend
drop(32, .5); stamp(32.15, .2); const KEY = S.make('key', 0), key = (n, b, g) => D.put('syn', KEY, at(b), g, 0, Math.pow(2, (n - 64) / 12));
for (const [b, N] of [[32, [53, 57, 60, 64]], [34, [58, 62, 65]], [35, [60, 64, 67]]]) N.forEach((n, i) => key(n, b + i * .03, .26)); [[32, 41], [33.5, 41], [34, 34], [35, 36]].forEach(([b, n]) => D.put('bass', BA(n, .5, { c: 500, k: 5 }), at(b), .6)); [[32, 81], [32.5, 79], [33, 77], [33.5, 79], [34, 81], [34.5, 82], [35, 84]].forEach(([b, n]) => D.put('syn', PL(n), at(b), .24, .2)); for (let i = 0; i < 8; i++) D.put('drum', I.shk, at(32 + i / 2), i % 2 ? .1 : .17, .3); D.put('drum', I.kick, at(32), .5); D.put('drum', I.rim, at(33), .3); D.put('drum', I.kick, at(34), .5); D.put('drum', I.rim, at(35), .3);
// ---- 36: hush. Then the tune is over
drop(36, .3); stamp(36.15, .16); D.put('fx', braam(26, 1.3), at(39), .8); D.put('fx', stab([74, 75, 80, 81], .8, 4600), at(39), .4); for (let i = 0; i < 6; i++) D.kick(at(39.5 + i * .5), .5 + i * .07); for (let i = 0; i < 10; i++) D.put('drum', I.clap, at(40.5 + i * .125), .1 + i * .035, 0, 1 + i * .02); D.put('fx', riser(2.6 * T, 50, 86), at(39.2), .34);
// ---- 42: the dark
D.put('fx', whoosh(.3, 300, 2000, 500, .7), at(42) - .2, .3); D.put('fx', SL, at(42), .4); drone(42, 6, .34); stamp(42.15, .14); for (const b of [42.6, 43.6]) D.put('low', I.hbeat, at(b), .9);
D.put('fx', braam(25, 1.1), at(44.6), .6); D.put('fx', stab([73, 74, 79, 80], 1.1, 3800), at(44.6), .42); stamp(45.4, .3, 1); for (let i = 0; i < 4; i++) D.put('low', I.hbeat, at(45.1 + i * .48), .8, 0, 1 + i * .07); D.put('fx', st(S.amp(S.osc(.3, S.glide(420, 40, .28), 1), t => Math.exp(-t * 5))), at(47), .3); D.put('fx', riser(.9 * T, 62, 86), at(47.1), .3);
// ---- 48: heavy
drop(48, .9); D.put('fx', BO, at(48), .6); D.put('fx', I.crash, at(48), .36); stamp(48.15, .25);
{ const wob = (n, d, r) => { const f = mt(n), o = S.osc(d, f, 1); S.add(o, S.osc(d, f * 1.008, 1, .5), 0, 1); S.add(o, S.osc(d, f, 2, .2), 0, .8); S.lp(o, t => 170 + 2100 * Math.pow(.5 + .5 * Math.sin(6.283 * (t / T * r) - 1.57), 2), 2.2); return st(S.hp(S.env(S.drv(o, 3), .004, d * .9, d * .5), 42)) }; [[48, 38, 1, 2], [49, 38, 1, 3], [50, 41, 1, 2], [51, 36, .95, 4]].forEach(([b, n, l, r]) => D.put('bass', wob(n, l * T, r), at(b), 1)); for (const b of [48, 48.75, 49.5, 51, 51.5]) D.kick(at(b)); D.put('drum', I.clap, at(50), .85); D.put('drum', I.clap, at(50), .5, 0, .8); for (let i = 0; i < 8; i++) D.put('drum', I.hat, at(48 + i / 2), .16) }
// ---- 52: one after the other
drop(52, .8); stamp(52.15, .25); [[52, 26, .8], [54, 27, .8], [55, 28, .85], [56, 29, .85], [57, 31, 1.1]].forEach(([b, n, g]) => { D.put('fx', braam(n, b === 57 ? 1.7 : .9), at(b), g); D.put('fx', I.crash, at(b), .2); if (b > 52) D.put('fx', whoosh(.3, 500, 3800, 1200, .7), at(b) - .2, .4, b % 2 ? .5 : -.5) }); groove(52, 5, [38, 38, 39, 40, 41]); groove(57, 2, [43, 43], { full: 1 }); for (let i = 0; i < 8; i++) D.put('drum', I.clap, at(59 + i * .1), .18 + i * .06, 0, 1 + i * .025); for (const b of [54.02, 55.02, 56.02]) stamp(b, .25); stamp(57.1, .3, 1); D.put('fx', whoosh(.3, 500, 3800, 1200, .7), at(60) - .2, .4);
// ---- 60: the music of the lift
D.put('syn', st(S.verb(S.modes(1.4, [[1318.5, 1.2, 1], [2637, .6, .3], [1046.5, 1, .5]], 0), .3, 1.2)), at(60), .4); { const E = (N, b, g, d = .7) => N.forEach(n => D.put('syn', memo('e' + n + d, () => epiano(n, d)), at(b), g, -.15)); for (const [b, N] of [[60.5, [57, 60, 64, 65]], [61.25, [57, 60, 64, 65]], [62, [58, 62, 65, 69]], [62.75, [58, 62, 64, 67]], [63.25, [58, 62, 64, 67]]]) E(N, b, .13); [[60, 41], [61, 36], [62, 43], [63, 36]].forEach(([b, n]) => D.put('bass', BA(n + 12, .34, { c: 420, k: 6 }), at(b), .42)); [[60.5, 81, .5], [61, 84, .7], [61.75, 82, .24], [62, 81, .24], [62.25, 79, .24], [62.5, 77, .6], [63.25, 79, .5]].forEach(([b, n, d]) => D.put('syn', flute(n, d * T + .08), at(b), .26, .2)); for (let i = 0; i < 16; i++) D.put('drum', I.shk, at(60 + i / 4), i % 2 ? .07 : .13, .35); for (const b of [60, 60.75, 61.5, 62.25, 63]) D.put('drum', I.rim, at(b), .26, -.3) } stamp(60.4, .16);
// ---- 64: the whole house, and its name
D.put('fx', whoosh(1.5 * T, 200, 3800, 7000, .92), at(64), .7); D.put('fx', riser(1.5 * T, 45, 81), at(64), .4); D.put('fx', BO, at(65.5), 1.1); D.put('fx', I.crash, at(65.5), .5); D.put('fx', SL, at(65.5), .7); for (const t of [0, .15, .32]) D.put('fx', ZAP, at(65.5) + .06 + t, .3);
{ const d = 2.5, o = saws([26, 38, 45, 50, 57, 62], d, 1.007); S.lp(o, t => 500 + 3800 * Math.exp(-t * 1.6), .9); S.env(o, .004, 1.9, .3); D.put('syn', st(S.verb(S.drv(o, 2.2), .3, 1.9, 1.7, 4200)), at(65.5), .62) }
for (let b = 66.5; b < 71; b++) { D.kick(at(b), .9); if (Math.round(b - 66.5) % 2) D.put('drum', I.clap, at(b), .55); D.put('drum', I.open, at(b + .5), .2); for (const q of [0, .5, .75]) D.put('bass', BA([38, 38, 41, 36, 38][Math.round(b - 66.5)], q ? .13 : .2), at(b + q), q ? .6 : .78) } hook(66.5, [74, 0, 74, 77, 0, 76, 0, 72, 74], .3); stamp(67, .55); D.put('fx', stab([62, 69, 74], .5), at(67), .4); D.put('fx', BO, at(70.5) + .2 - .2, .55); D.put('syn', stab([50, 57, 62], .9), at(70.5), .4);

// ---- what was filmed
const C = (n, b0, b1, cut, g = 1, fi, fo) => D.clip('game', n, at(b0), at(b1), (b0 - cut) * T + .5, g, fi, fo);
D.clip('game', 'a8', 0, at(4.3), 0, .8, .02, .3); D.clip('game', 'a8', at(9.6), at(16.1), at(9.6), 1.05, .2); C('a1', 5.4, 9, 5.5, .8); C('a7', 15.8, 20, 16, 1.15); C('a6', 19.9, 28, 20, 1.25, .1); C('a5', 27.8, 32, 28, 1); C('a4', 31.8, 36, 32, 1.35); C('a3', 35.8, 42, 36, 1.5); C('a9', 41.8, 48, 42, 1.3); C('a2', 47.8, 52, 48, 1.2); C('b0', 51.8, 54, 52, .9); C('b1', 53.8, 55, 54); C('b2', 54.8, 56, 55); C('b3', 55.8, 57, 56); C('b4', 56.8, 60, 57, 1.1); C('x1', 59.8, 64.4, 60, .8);
D.pump('bass', .55, .1); D.pump('syn', .4, .12); D.duck('syn', 'game', .16, .35); D.duck('low', 'game', .2, .3);
if (process.env.STEMS) for (const n in D.b) { let s = 0; const [l, r] = D.b[n]; for (let i = 0; i < l.length; i++) s += l[i] * l[i] + r[i] * r[i]; console.log(n, (10 * Math.log10(s / l.length)).toFixed(1), 'dB') }
D.mix({ drum: .5, bass: .34, syn: .55, fx: .55, low: .6, game: .95 }, __dirname + '/mus1.wav', -13.5);
