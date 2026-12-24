// the three pictures for Poki's form (PNG, 1920x1080, below 5 MB each): the menu, a grenade in a crowd, the last boss.  node test/poki_shots.js <folder> [menu|blast|boss]
// The scenes are put together in the running game and played on for a moment, so each run gives other pictures: take a few and choose
const { open, sleep } = require('./lib.js'), path = require('path'), [, , dir = '.', only] = process.argv;
const HELP = `window.sim=(n,f)=>{for(let i=0;i<n*120;i++){if(f)f();step(1/120)}};
window.begin=(s,f,ty)=>{ts=0;slowT=0;newRun(s);if(ty){run.plan[f]=ty;FLR.delete(f)}ST=null;P.y=FY;setState('play');enterFloor(f);P.hp=P.mhp;hush();snapCam();ts=0};
window.hush=()=>{BN=null;SUBS.length=0;subCur=null;hurtFx=0};
window.aim=(x,y)=>{mouse.in=useMouse=true;for(let i=0;i<4;i++){mouse.x=((x-cam.x-VW/2)*RS-GX.fx)/RS*WS*GX.zoom/US+DW/US/2;mouse.y=(STY+GX.py+(y-SH/2)*WS*GX.zoom)/US;snapCam()}P.face=x>P.x?1:-1;P.tn=0};
window.mob=L=>{for(const [k,x] of L){const z=mkZ(k,P.x+x,false);z.st='chase'}};window.keep=()=>{P.hp=P.mhp*.82;P.inv=1};`;
const S = {
  menu: () => { Object.assign(SV, { runs: 9, un: 5, sm: 64, tut: 1, day: null, lab: { dmg: 2, imm: 1 } }); SV.st[0] = { best: 1, win: 1, fast: 412, star: 7 }; SV.st[1] = { best: 1, win: 1, fast: 598, star: 5 }; SV.st[2] = { best: 1, win: 1, fast: 655, star: 3 }; SV.st[3] = { best: 3, m: 2 }; newMis(); SV.ms[0].p = 3; showTitle(0); mouse.in = false; sim(16.5) },
  blast: () => { let n = 0; do begin(0, 6, 'normal'); while (n++ < 20 && !cur.wins.some(w => w.hole)); Z.length = 0; cur.res = 0; cur.sur.forEach(s => s.done = 1); const h = cur.wins.find(w => w.hole); P.x = (h ? h.x + 29 : 440) - 60; giveGun('launcher', 1); P.g = 'launcher'; run.cash = 122; snapCam(); mob([['walk', 70], ['run', 96], ['walk', 112], ['brute', 134], ['walk', 88], ['crawl', 60], ['run', -70]]); sim(.2, keep); aim(P.x + 100, 78); mouse.down = true; sim(.05); mouse.down = false; sim(.29, keep); hush() },
  boss: () => { begin(4, 1, 'boss'); giveGun('lmg', 1); P.g = 'lmg'; run.cash = 308; sim(2.2, keep); const q = Z.find(z => z.t.boss), stay = () => { keep(); P.x = q.x + 128; P.vx = 0; q.st = 'open'; q.tm = 5 }; for (const z of [...Z]) if (z !== q) Z.splice(Z.indexOf(z), 1); q.hp = q.mhp * .62; stay(); snapCam(); tentAt(P.x - 40); tentAt(P.x + 36); sim(1.15, stay); mob([['run', 72], ['walkB', 98]]); sim(.22, stay); aim(q.x + 10, 62); mouse.down = true; sim(.12, stay); mouse.down = false; hush() },
};
(async () => { const { p, ev, end } = await open({ w: 1920, h: 1080 }); await ev(HELP); for (const n in S) { if (only && only !== n) continue; await ev(S[n]); await sleep(110); await p.screenshot({ path: path.join(dir, 'floor-panic-' + (Object.keys(S).indexOf(n) + 1) + '-' + n + '.png') }) } await end() })();
