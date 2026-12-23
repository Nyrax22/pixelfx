// ================= loop =================
const STEP=1/120;let last=performance.now(),acc=0,ZM=1,FXc=0,PYc=0;
function frameKeys(){
 if(state==='play'&&P&&!P.dead&&!TRN){
  if(kp.KeyW||kp.ArrowUp||kp.Space||jPress)P.jb=.13;
  if((kp.KeyJ||kp.KeyX)&&!touchUI)useMouse=false;
  if(kp.KeyR)askReload();if(kp.KeyQ)swapGun(1);if(kp.KeyF)throwFlare();if(kp.KeyC)useMed();if(kp.KeyB||kp.Tab){openBag();delete kp.KeyB;delete kp.Tab}
  for(let i=0;i<9;i++)if(kp['Digit'+(i+1)])setGun(GO[i]);
  if(kp.KeyE){doInteract();delete kp.KeyE}
 }
 if((state==='play'||state==='stairs')&&(kp.Escape||kp.KeyP)){pause();delete kp.Escape;delete kp.KeyP}
 if(kp.KeyM)toggleMute();
 jPress=false}
const onT=()=>!P||!!P.ttl;// the title, or a menu opened from it
function camT(){
 let tx;if(onT()){if(!P)return cam.x;tx=P.x+P.ttl.d*VW*.09-VW/2}
 else tx=P.x+(useMouse&&!touchUI?clamp((mouse.x*US-DW/2)/DW,-.5,.5)*(mouse.in?86:0):P.face*((cur.type==='fall'||cur.type==='chase'&&cur.ev.st==='on')&&!room?Math.min(30,VW*.06):30))-VW/2;// with something at your heels you want to see it
 const lo=room?room.x0-10:-4,hi=room?room.x1+10-VW:BW+4-VW;return hi<lo?(room?(room.x0+room.x1-VW)/2:(BW-VW)/2):clamp(tx,lo,hi)}
function snapCam(){cam.x=camT()}
function updCam(dt){
 cam.x+=(camT()-cam.x)*Math.min(1,dt*(onT()?1.6:5.5));
 // small camera moves: closer indoors, closer still when something big wakes up or you go down
 const b=cur&&!room&&cur.ev.boss,rb=b&&!b.dead&&b.st==='roar'&&b.t.boss&&!b.zz,zt=onT()?1:P.dead?1.3:rb?1.22:room&&!touchUI?1.1:1;
 if(b&&b.t.boss&&b.st!=='idle'&&b.st!=='roar')b.zz=1;
 ZM+=(zt-ZM)*Math.min(1,dt*(P.dead?1.6:3.4));const m=VW/2*(1-1/ZM),c=cam.x+VW/2,fx=clamp((rb?b.x:P.x)-c,-m,m)*RS;FXc+=(fx-FXc)*Math.min(1,dt*6)}
function step(dt){
 T+=dt;if(state!=='pause'){updWeather(dt);updFar(dt);updText(dt);if(state==='play')updToast(dt)}
 if(!cur)return;
 if(state==='title'||onT()&&state!=='busy'){updDemo(dt);updZ(dt);updDog(dt);updLamps(dt);updFX(dt);updCam(dt);return}
 if(TRN){if(state!=='pause')updTrans(dt);muzzle-=dt;if(rideOn()){P.it+=dt;updFX(dt)}if(room)updRoomLamp(dt);return}
 if(state==='play'){
  if(hitstop>0){hitstop-=dt;return}
  run.t+=dt;updP(dt);if(!(P.x>-1e5&&P.x<1e5)){P.x=clamp(P.lx||W0+20,W0+6,W1-6);P.vx=P.kx=0}else P.lx=P.x;
  if(state==='play'){updTut(dt);updZ(dt);updNoise(dt);updLull(dt);updSlp(dt);updWRN(dt);if(room){updRoom(dt);updRoom2(dt)}else{updPhones(dt);updDoors(dt);updEvent(dt);updElevDoor(dt);updInter(dt);updSur(dt);updTanks(dt)}updPu(dt);updPK(dt);updFLA(dt);updGRN(dt);updFM(dt);updACD(dt);updSec(dt);updDog(dt);updTied(dt);findNear()}
  updFX(dt);if(!room)updLamps(dt);
  if(P.nm>0)P.nm-=dt;if(newG&&(newG.t+=dt)>4.2)newG=null;
  if(P.hp<P.mhp*.3&&!P.dead){beatT-=dt;if(beatT<=0){beatT=.85;S.beat()}}
 }else if(state==='stairs'){updStairs(dt);dogStairs(dt);updFX(dt);updLamps(dt)}
 if(state==='shop')shopT+=dt;
 muzzle-=dt;hurtFx=Math.max(0,hurtFx-dt*2.2);
 updCam(dt)}
function updRoomLamp(dt){room.la+=((room.lamp&&room.lamp.on&&!tdIs('dark')?1:0)-room.la)*Math.min(1,dt*12)}
function render(){
 if((touchUI&&(state==='pad'||!onT())?1:0)!==PADM)resize();else hudRes();
 GX.zoom=ZM;GX.fx=FXc;GX.py=0;
 if(onT())GX.py=titleY()*US+SH/2*WS-STY;
 if(shakeA>0){GX.fx+=rnd(-shakeA,shakeA)*.8;GX.py+=rnd(-shakeA,shakeA)*.5*WS/2}
 GX.fade=Math.max(transA(),ST?ST.fade:0);
 drawWorld();drawOverlay()}
// drop the render scale when the machine cannot keep up
let pfN=0,pfS=0,skipD=0;
function perf(rdt){if(document.hidden||rdt>.09)return;pfS+=rdt;if(++pfN<100)return;const a=pfS/pfN;pfN=pfS=0;if(a>.024&&QF>.45){QF*=.8;resize()}}
// a browser's own bars come and go, and some phones tell the new size too late: look again twice a second
let szN=0;function chkSize(){const d=Math.min(window.devicePixelRatio||1,3);if(d!==DPR||Math.max(2,Math.round(innerWidth*d))!==DW||Math.max(2,Math.round(innerHeight*d))!==DH)resize()}
function loop(now){
 requestAnimationFrame(loop);if(!(++szN&31))chkSize();
 const rdt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
 if(slowT>0){slowT-=rdt;if(slowT<=0)ts=1}
 if(P&&P.dead&&state==='play'){deadT-=rdt;if(deadT<2&&(kp.Enter||kp.Space||skipD))deadT=0;if(deadT<=0){ts=1;endRun(0);setState('dead')}}
 frameKeys();
 acc+=rdt*ts;let n=0;
 while(acc>=STEP&&n<24){step(STEP);acc-=STEP;n++}
 if(n>=24)acc=0;
 shakeA=Math.max(0,shakeA-rdt*20);perf(rdt);sndTick(rdt);
 render();
 skipD=0;for(const k in kp)delete kp[k]}
if(matchMedia('(pointer:coarse)').matches)touchUI=true;// phones and tablets, also those with a pen; a real mouse switches back
propAtlas();glInit();
addEventListener('resize',resize);resize();showTitle();snapCam();
requestAnimationFrame(loop);setTimeout(sndMake,80);booted=1;sdkGo();
