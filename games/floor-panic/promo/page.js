// opens the game for filming: no frames of its own, a fixed roll of the dice, a frame of any size filled by the corridor
const { chromium } = require('playwright');
const GAME = 'file://' + __dirname + '/game.html';
const INIT = seed => {
  let s = seed >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  window.reseed = v => { s = v >>> 0 };
  class RecCtx extends OfflineAudioContext { get state() { return 'running' } }
  window.__Rec = RecCtx; window.__ac = null; window.AudioContext = window.webkitAudioContext = function () { if (!window.__ac) throw new Error('no context yet'); return window.__ac };
};
const HELP = `
window.requestAnimationFrame=()=>0;chkSize=()=>{};perf=()=>{};
window.fit=(w,h,ws,us)=>{resize=()=>{};DPR=1;DW=w;DH=h;PORT=false;touchUI=false;PADM=0;US=us||5;UW=Math.ceil(DW/US);UH=Math.ceil(DH/US);WS=ws;STY=DH/2;HR=0;hudRes();VW=DW/WS;GW=Math.ceil(VW*RS)+4;Q=1;glc.width=DW;glc.height=DH;glSize()};
window.HUD={pops:1};
window.origOverlay=drawOverlay;
drawOverlay=()=>{if(HUD.all)return origOverlay();btns=[];bx.clearRect(0,0,UW,UH);sT=(STY-SH/2*WS)/US;sB=(STY+SH/2*WS)/US;if(state==='title')return;if(HUD.pops)drawPops();if(HUD.labels)drawLabels();if(HUD.dog)drawDogUI();if(HUD.arc)drawArc();if(HUD.rush)drawRushHud();if(HUD.aim)drawAim();if(HUD.cross)drawCross()};
window.sim=(n,f)=>{for(let i=0;i<n*120;i++){if(f)f(i/120);step(1/120)}};
window.hush=()=>{BN=null;SUBS.length=0;subCur=null;hurtFx=0;newG=null};
window.begin=(s,f,ty)=>{ts=0;slowT=0;newRun(s);if(ty){run.plan[f]=ty;FLR.delete(f)}ST=null;TRN=null;P.y=FY;setState('play');enterFloor(f);ST=null;TRN=null;setState('play');P.hp=P.mhp;P.x=cur.er?CX0+40:CX1-40;P.vx=0;P.face=cur.er?1:-1;hush();snapCam();ts=1};
window.calm=()=>{Z.length=0;cur.res=0;cur.zk=0;cur.sur.forEach(s=>s.done=1);cur.rs=null};
window.aim=(x,y)=>{mouse.in=useMouse=true;for(let i=0;i<4;i++){mouse.x=((x-cam.x-VW/2)*RS-GX.fx)/RS*WS*GX.zoom/US+DW/US/2;mouse.y=(STY+GX.py+(y-SH/2)*WS*GX.zoom)/US}P.face=x>P.x?1:-1;P.tn=0};
window.mob=(L,st)=>L.map(([k,x,o])=>{const z=mkZ(k,P.x+x,true,o);z.st=st||'chase';return z});
window.keep=()=>{P.hp=P.mhp*.9;P.inv=1};
window.inRoom=k=>{const d=cur.inter.find(i=>i.k==='room');const rm=d.d.rm;run.hbag=[k];if(SGI!==0||k!=='nb')rm.nb=0;run.r1=1;near=d;enterRoom(d);sim(.7);hush();return rm};
window.home=k=>{let d=cur.doors.find(d=>lockD(d)&&!d.brk);if(!d){d=cur.doors.find(d=>!d.nk&&!d.brk)||cur.doors[0];cur.inter=cur.inter.filter(i=>i.d!==d);Object.assign(d,{rm:null,nk:0,brk:0,axd:0})}d.sx=k;d.dmg=0;d.bd=0;P.ax=3;P.x=d.x+11;return d};
// a bit more light than in the game: these are watched on phones, outdoors
window.__lum=1.1;{const g0=glDraw;glDraw=()=>{const e=GX.exp;GX.exp=e*__lum;g0();GX.exp=e}}
// the best lit place of this storey: under a lamp that works, far from the dark stretch; hole: a hole in the wall instead
window.spot=(o={})=>{const lo=CX0+90,hi=CX1-90,bad=x=>x<lo||x>hi||cur.dz&&x>cur.dz.x0-(o.dz||60)&&x<cur.dz.x1+(o.dz||60);let L=o.hole?cur.wins.filter(w=>w.hole).map(w=>w.x+w.w/2):o.win?cur.wins.map(w=>w.x+w.w/2):cur.lamps.filter(l=>l.on&&!l.br&&!l.bk).map(l=>l.x);L=L.filter(x=>!bad(x));if(o.n)L=L.filter(x=>o.n(x));return L.length?L[Math.min(L.length-1,o.i||0)]:null};
// throws the dice until a storey has what the scene needs
window.seek=(mk,ok,n=60)=>{for(let i=0;i<n;i++){mk();const r=ok();if(r!=null&&r!==false)return r}return null};
window.camAt=f=>{const g=typeof f==='function'?f:()=>f;camT=g;snapCam()};window.settle=(n=600)=>{while((TRN||state!=='play')&&n-->0)step(1/60)};
`;
async function openGame(o = {}) {
  const b = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] });
  const p = await (await b.newContext({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 1 })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(String(e.stack || e).slice(0, 600)); console.log('PAGE ERROR', errs[errs.length - 1]) });
  await p.addInitScript(INIT, o.seed || 1);
  await p.goto(GAME);
  await p.waitForFunction(() => { try { return state === 'title' && AU.left === 0 } catch (e) { return false } }, null, { timeout: 90000 });
  await p.evaluate(HELP); await p.evaluate(([w, h, ws, us, seed]) => { SV.un = 5; SV.tut = 1; SV.runs = 9; SV.vm = 0; reseed(seed); fit(w, h, ws, us) }, [o.w || 1080, o.h || 990, o.ws || 9, o.us || 5, o.seed || 1]);
  return { b, p, errs };
}
module.exports = { openGame };
