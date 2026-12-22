// node sc.js <prefix> <scene,scene,...> [w h dsf touch]
const { open, sleep } = require('./lib.js');
const [, , pre, list, W, H, D, TO] = process.argv;
const HELP = `
window.sim=(n,f)=>{for(let i=0;i<n*120;i++){if(f)f(i/120);step(1/120)}};
window.begin=(s,f,ty)=>{ts=0;slowT=0;newRun(s);if(ty){run.plan[f]=ty;FLR.delete(f)}ST=null;P.y=FY;setState('play');P.x=cur.er?CX0+30:CX1-30;P.face=cur.er?1:-1;if(f){enterFloor(f);P.x=cur.er?CX0+30:CX1-30;P.face=cur.er?1:-1}BN=null;SUBS.length=0;subCur=null;P.hp=P.mhp;snapCam();ts=0};
window.calm=()=>{Z.length=0;cur.res=0;cur.sur.forEach(s=>s.done=1)};
window.aim=(x,y)=>{mouse.in=true;useMouse=true;for(let i=0;i<4;i++){mouse.x=((x-cam.x-VW/2)*RS-GX.fx)/RS*WS*GX.zoom/US+DW/US/2;mouse.y=(STY+GX.py+(y-SH/2)*WS*GX.zoom)/US;snapCam()}P.face=x>P.x?1:-1;P.tn=0;BN=null};
window.inRoom=k=>{const d=cur.inter.find(i=>i.k==='room');const rm=d.d.rm;run.hbag=[k];if(SGI!==0||k!=='nb')rm.nb=0;run.r1=1;near=d;enterRoom(d);sim(.7);BN=null;return rm};
`;
const S = {
  a_walk: () => { begin(0, 7); calm(); P.x = MID - 40; for (const [t, x] of [['walk', 80], ['walkB', 112], ['run', 150], ['brute', -110], ['crawl', 60]]) mkZ(t, P.x + x, true); snapCam(); sim(.5); aim(P.x + 80, 80); sim(.05); mouse.down = true; sim(.03); mouse.down = false; },
  a_home: () => { begin(0, 6); calm(); inRoom('nb'); },
  a_lurk: () => { begin(0, 6); calm(); inRoom('lurk'); FLA.push({ x: room.x0 + room.w * .6, y: FY - 1, vx: 0, vy: 0, t: 1, life: 16, land: 1, rest: 1 }); sim(.4); aim(room.x0 + room.w * .7, 84); },
  a_doorz: () => { begin(0, 4); calm(); const d = cur.doors.find(d => !d.bd && !d.rm); P.x = d.x - 30; cur.sur.push({ k: 'doorz', d, x: d.x + 11, t: 0, on: 1 }); surStart(cur.sur[cur.sur.length-1]); snapCam(); sim(.35); aim(d.x + 20, 80); },
  a_winz: () => { begin(0, 7); calm(); const w = cur.wins[0]; if (!w) return 'no win'; P.x = w.x + w.w / 2 - 44; cur.sur.push({ k: 'winz', w, x: w.x + w.w / 2, t: 0, on: 1 }); surStart(cur.sur[cur.sur.length-1]); snapCam(); sim(.3); aim(w.x + 20, 60); },
  a_shop: () => { begin(0, 5); P.x = cur.inter.find(i => i.k === 'shop').x - 40; cur.ev.auto = 1; snapCam(); sim(.4); aim(P.x + 60, 70); },
  a_shopui: () => { begin(0, 5); run.cash = 300; P.x = cur.inter.find(i => i.k === 'shop').x; sim(.2); },
  a_boss: () => { begin(0, 1); run.nb = ['ANNA', 'JOE']; run.obj = 2; P.x = MID; P.inv = 0; const b = cur.ev.boss; wake(b); P.x=b.x+120; sim(1.5, () => { P.hp = P.mhp }); P.x=b.x+70; snapCam(); b.st='chase'; b.ct=5; sim(.35, () => { P.hp = P.mhp }); aim(b.x, 70); giveGun('shotgun', 1); P.g = 'shotgun'; mouse.down = true; sim(.04); mouse.down = false },
  b_start: () => { begin(1); P.x = CX0 + 130; snapCam(); mkZ('shade', P.x + 70, true); mkZ('shade', P.x - 60, true); aim(P.x + 80, 82); sim(.25); },
  b_dark: () => { begin(1, 8); calm(); P.x = MID; snapCam(); mkZ('shade', P.x + 60, true); mkZ('cling', P.x + 110, false); FLA.push({ x: P.x + 70, y: FY - 1, vx: 0, vy: 0, t: 1, life: 16, land: 1, rest: 1 }); aim(P.x + 90, 60); sim(.3); },
  b_power: () => { begin(1, 9); calm(); P.x = MID - 60; snapCam(); cur.pw = 1; sim(1); mkZ('shade', P.x + 90, true); mkZ('shade', P.x + 130, true); aim(P.x + 80, 82); sim(.2) },
  b_home: () => { begin(1, 9); calm(); inRoom('altar'); aim(P.x + 40, 80); sim(.1) },
  b_shop: () => { begin(1, 7); P.x = cur.inter.find(i => i.k === 'shop').x - 40; cur.ev.auto = 1; snapCam(); sim(.4); aim(P.x + 60, 70); },
  b_king: () => { begin(1, 1); const br = cur.inter.filter(i => i.k === 'brk'); const b = cur.ev.boss; P.x = MID + 40; wake(b); sim(1.4); const q = br.reduce((m, i) => Math.abs(i.x - MID) < Math.abs(m.x - MID) ? i : m); q.t = 6; b.x = q.x + 10; P.x = q.x + 95; snapCam(); aim(b.x, 60); sim(.25, () => { P.hp = P.mhp }); mouse.down = true; sim(.04); mouse.down = false },
  c_start: () => { begin(2); P.x = CX0 + 150; snapCam(); mkZ('haz', P.x + 80, true); mkZ('spit', P.x + 130, true); aim(P.x + 80, 74); sim(.5); },
  c_gas: () => { begin(2, 10, 'normal'); calm(); P.x = cur.er ? CX0 + 240 : CX1 - 240; const s = cur.er ? 1 : -1; cur.gas.on = 1; cur.gas.k = 1; cur.gas.x = P.x - s * 60; snapCam(); mkZ('bloat', P.x + s * 90, true); mkZ('haz', P.x + s * 120, true); aim(P.x + s * 100, 80); sim(.4) },
  c_boom: () => { begin(2, 11); calm(); P.x = MID; const t = { x: MID + 100, t: 0 }; cur.tanks = [t]; for (let i = 0; i < 4; i++)mkZ(i % 2 ? 'walk' : 'haz', MID + 80 + i * 14, true); snapCam(); aim(MID + 100, 85); hitTank(t); sim(.2) },
  c_blast: () => { begin(2, 11); calm(); P.x = MID - 30; const t = { x: MID + 66, t: 0 }; cur.tanks = [t]; for (const [k, d] of [['haz', 48], ['spit', 78], ['haz', 98], ['bloat', 128]]) mkZ(k, P.x + d + 16, true); snapCam(); sim(.3); aim(MID + 66, 88); hitTank(t); sim(.36) },
  b_hall: () => { begin(1, 9); calm(); P.x = MID - 40; for (const [k, d] of [['shade', 62], ['shade', 108], ['shade', -84], ['cling', 88], ['shade', 140]]) mkZ(k, P.x + d, true); snapCam(); sim(.35); aim(P.x + 90, 82); mouse.down = true; sim(.05); mouse.down = false },
  c_boom2: () => { sim(.16) },
  c_boom3: () => { sim(.22) },
  c_acid: () => { begin(2, 9); calm(); P.x = MID; snapCam(); mkZ('spit', P.x + 110, true); mkZ('spit', P.x + 135, true); aim(P.x + 90, 74); sim(1.4); puddle(P.x + 45, 14, 5); sim(.1) },
  c_shop: () => { begin(2, 9); const f = [...Array(12)].map((_, i) => i + 1).reverse().find(f => run.plan[f] === 'shop'); enterFloor(f); P.x = cur.inter.find(i => i.k === 'shop').x - 40; cur.ev.auto = 1; snapCam(); sim(.4); aim(P.x + 60, 70); BN = null },
  c_home: () => { begin(2, 10); calm(); inRoom('gas'); aim(P.x + 40, 80); sim(.1) },
  c_zero: () => { begin(2, 1); const b = cur.ev.boss; P.x = b.x + 150; snapCam(); wake(b); sim(3, () => { P.hp = P.mhp }); aim(b.x, 66); sim(.05); mouse.down = true; sim(.04); mouse.down = false },

  r_loot: () => { begin(0, 7); calm(); inRoom('loot'); aim(P.x + 50, 80); sim(.3) },
  r_trap: () => { begin(0, 7); calm(); inRoom('trap'); const c = room.inter.find(i => i.k === 'chest'); P.x = c.x; openChest(c); sim(1.6, () => { P.hp = P.mhp }); const z = Z[0]; if (z) aim(z.x, 80); sim(.05) },
  r_dealer: () => { begin(0, 7); calm(); inRoom('dealer'); const c = room.inter.find(i => i.k === 'dealer'); P.x = c.x - 26; snapCam(); aim(c.x, 80); sim(.4) },
  r_safe: () => { begin(0, 7); calm(); inRoom('safe'); const c = room.inter.find(i => i.k === 'safe'); P.x = c.x - 14; snapCam(); sim(.1); doInteract(); sim(2.5, () => { P.hp = P.mhp }); const z = Z[0]; if (z) aim(z.x, 80); sim(.05) },
  r_scare: () => { begin(0, 7); calm(); inRoom('scare'); const c = room.inter.find(i => i.sc); if (!c) return 'no sc'; P.x = c.x; search(c); sim(1.7, () => { P.hp = P.mhp }); aim(P.x + 50, 80); sim(.05) },
  r_down: () => { begin(0, 7); calm(); inRoom('down'); aim(P.x + 50, 90); sim(.3) },
  r_mimic: () => { begin(0, 7); calm(); inRoom('mimic'); const c = room.inter.find(i => i.mim); P.x = c.x - 20; search(c); snapCam(); aim(c.x, 80); sim(.1) },
  r_nb: () => { begin(0, 7); calm(); inRoom('nb'); const c = room.inter.find(i => i.k === 'nb'); P.x = c.x - 20; snapCam(); aim(c.x, 80); sim(.2); doInteract(); sim(.6); BN = null },
  s_shades: () => { begin(1, 9); calm(); inRoom('shades'); aim(P.x + 60, 80); sim(1.2) },
  s_ceil: () => { begin(1, 9); calm(); inRoom('ceil'); aim(P.x + 60, 40); sim(.4) },
  s_hunt: () => { begin(1, 8); P.x = MID - 100; snapCam(); aim(P.x + 80, 80); sim(1.2, () => { P.hp = P.mhp }) },
  s_blink: () => { begin(1, 9); calm(); P.x = MID; snapCam(); surStart({ k: 'blink', x: MID, t: 0 }); cur.pw = 1; sim(.3) },
  s_elite: () => { begin(1, 9); calm(); cur.type = 'elite'; cur.pw = 1; sim(.8); P.x = MID; const z = mkZ('scream', MID + 90, true); cur.ev.boss = z; snapCam(); z.sc = 0; aim(MID + 80, 70); sim(.4) },
  t_bloat: () => { begin(2, 10); calm(); inRoom('bloat'); aim(P.x + 50, 80); sim(.4) },
  t_nest: () => { begin(2, 11); calm(); P.x = MID - 90; for (let i = 0; i < 4; i++)mkZ('bloat', MID + 10 + i * 36, false).wan = 0; mkZ('spit', MID + 150, true); snapCam(); aim(MID + 40, 80); sim(.2) },
  t_burst: () => { begin(2, 11); calm(); P.x = MID - 70; snapCam(); const z = mkZ('bloat', MID, true); mkZ('haz', MID + 20, true); mkZ('haz', MID - 20, true); aim(MID, 80); killZ(z, false, 40); sim(.12) },
  t_wall: () => { begin(2, 11); calm(); P.x = MID - 60; snapCam(); cur.sur.push({ k: 'wall', x: MID + 10, t: 0, on: 1 }); const s = cur.sur[cur.sur.length - 1]; surStart(s); sim(1.35); aim(MID + 20, 80); sim(.02) },
  t_fire: () => { begin(2, 11); calm(); cur.type = 'fire'; cur.ev = { x: cur.er ? CX0 : CX1, t: 3 }; const s = cur.er ? 1 : -1; P.x = (cur.er ? CX0 : CX1) + s * 190; cur.ev.x = P.x - s * 70; snapCam(); mkZ('haz', P.x + s * 70, true); aim(P.x + s * 60, 80); sim(.6, () => { P.hp = P.mhp }) },
  t_lock: () => { begin(0, 7); calm(); cur.type = 'lock'; cur.ev = { on: false, done: false, sh: 0 }; P.x = MID; snapCam(); sim(3.6, () => { P.hp = P.mhp }); P.x = cur.er ? CX1 - 60 : CX0 + 60; snapCam(); const z = Z[0]; if (z) aim(z.x, 80); BN = null; sim(.05) },
  x_perk: () => { begin(0, 7); openPerk() },
  x_dead: () => { begin(1, 6); P.x = MID; die(); setState('dead') },
  x_win: () => { begin(0, 1); run.obj = 4; run.t = 320; run.kills = 88; run.heads = 30; win() },
  x_pause: () => { begin(2, 6); pause() },
  x_elev: () => { begin(0, 7); enterFloor(6); enterFloor(5); enterFloor(4); setState('elev') },
  x_gamble: () => { begin(1, 6); openGamble({ k: 'box', n: 0, free: 1, x: MID }); run.cash = 100 },
};
(async () => {
  const { b, p, errs, shot, ev } = await open({ w: +W || 1280, h: +H || 720, dsf: +D || 1, touch: TO === '1' });
  await ev(HELP);
  for (const n of list === 'all' ? Object.keys(S) : Object.keys(S).filter(k => list.split(',').some(q => k.startsWith(q)))) {
    const r = await ev(S[n]); if (r) console.log(n, r); await sleep(90); await shot(pre + n);
    const e = await ev(() => ({ st: state, z: Z.length, hp: Math.round(P.hp) })); if (!e) console.log(n, 'ERR');
  }
  if (errs.length) console.log(pre, list, errs.length, 'errors\n' + [...new Set(errs)].slice(0, 6).join('\n')); await b.close();
})();
