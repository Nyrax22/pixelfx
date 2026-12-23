// ================= pressure: a wave on every calm floor, the horde on your heels, the last stand, and floors that do not wait for you =================
const RSF=new Set(['start','normal','perk','sup','elite','hunt','nest','statue','hatch']);// floors without a set piece get a wave
const NOOBJ=new Set(['fall','lift','boil','stamp']);// the four floors that are nothing but a race: no homes, nothing to look after
const HOTF=new Set(['wave','lock','chase','fire','surv','elite','hunt','arm','statue','hatch','nest',...NOOBJ]);
const rushOn=()=>!!(cur&&cur.rs&&(cur.rs.st===1||cur.rs.st===2)),breached=()=>!!(cur&&cur.pu&&cur.pu.st===1),coreOn=()=>!!(cur&&cur.hts&&cur.hts.length&&!cur.htD);
const tick7=()=>snd('tick',null,{v:7});// S.tick itself is only a typewriter whisper
const setOn=()=>{const e=cur.ev;return cur.type==='fall'?!e.dn:cur.type==='lift'?e.st==='on'||e.st==='here':cur.type==='boil'?e.st==='on':cur.type==='stamp'?!!e.go&&!e.dn:false};
// how close it is, for the music: 0 calm, 1 everything at once
const thrill=()=>{const p=cur.pu,low=p&&!p.st&&p.on&&p.t<10;if(room)return room.shut?.6:low||p&&p.t<=0&&!p.st?.7:0;
 if(cur.ev.ls>0||breached()||cur.rs&&cur.rs.st===2||cur.type==='chase'&&cur.ev.st==='on'||setOn())return .85;return rushOn()?.6:low?.7:evBusy()?.5:0};
// ---- the wave of a calm floor: five kinds, each with its own warning ----
const RUSHT={knock:['KNOCK KNOCK','THEY ARE BEHIND EVERY DOOR'],dark:['LIGHTS OUT','SOMETHING IS RUNNING THIS WAY'],vents:['ABOVE YOU','WATCH THE SHADOWS ON THE FLOOR'],siren:['THE SIREN','IT DRIVES THEM WILD'],pack:['LISTEN...','HUNDREDS OF LITTLE FEET']};
function rushGen(fl,Rr){if(!RSF.has(fl.type))return;const f1=fl.type==='start'&&SGI===0;
 fl.rs={k:f1?'knock':bagPick(run.rbag||(run.rbag=[]),()=>Object.keys(RUSHT).filter(k=>k!=='dark'||SGI!==1),Rr),at:f1?250:290+(Rr()*140|0),st:0,w:0,left:0}}
// one push on the very first floor, then two, three far down
const rushN=(d,f1)=>f1?1:d<12?2:3,NEXTW=['HERE COME THE OTHERS','THAT WAS ONLY THE FIRST','THEY ARE NOT DONE'];
function rushQ(r,d,f1){
 const n=f1?Math.round(9*kpN()):Math.round(kpN()*(6+d*.45)*(r.k==='pack'?2:r.k==='vents'?1.25:1.6)*(r.wn>2||SGI===4?[.45,.5,.6]:[.62,.8])[r.wv-1]),q=[];
 for(let i=0;i<n;i++)q.push([r.k==='pack'?(SGI===3&&i%3===2?'doll':i%5===4?'crawl':'rat'):f1?(i>6?'run':'walk'):r.k==='dark'?(SGI===3?'doll':i%3?'run':'walk'):hType(),r.k==='pack'?(i<n/2?1:-1):Math.random()<.5?1:-1]);
 return q}
// a door flies out of its frame
const burstDoor=q=>{const x=q.x+11;q.brk=1;q.ot=0;q.op=0;S.smash(x);shake(6);dust(x,FY,12);chips(x,FY-20,14,sgn(P.x-x))};
const shutDoors=()=>cur.doors.filter(q=>!q.bd&&!q.rm&&!q.brk&&q.ot<=0&&!q.pend);
function rushSpawn(r,ty,side){
 const o={ru:1,hs:.6,cm:r.wn>1?.36:.45};// a crowd: many, but each of them falls fast
 if(r.k==='knock'){const ds=shutDoors().filter(q=>Math.abs(q.x+11-P.x)>16&&Math.abs(q.x+11-P.x)<VW*.8);
  if(ds.length&&DOORT.has(ty)){const q=pick(ds);if((r.bk|0)<2&&Math.random()<.5){r.bk=(r.bk|0)+1;burstDoor(q);const z=mkZ(ty,q.x+11,true,o);z.kv=sgn(P.x-z.x)*80;z.cool=.5}else{q.ot=1.5;q.pend=ty;q.po=o;S.door(q)}return}}
 if(r.k==='vents'){(cur.vn||(cur.vn=[])).push({x:clamp(P.x+P.vx*.5+rnd(-1,1)*(Math.random()<.4?12:80),CX0+14,CX1-14),t:.95,ty,o});return}
 sideSpawn(ty,side,o)}
// a shadow grows on the floor, then somebody comes through the ceiling
function updVn(dt){const L=cur.vn;if(!L)return;for(let i=L.length-1;i>=0;i--){const v=L[i];v.t-=dt;if(Math.random()<dt*22)PT.push({x:v.x+rnd(-7,7),y:CEIL+3,vx:rnd(-6,6),vy:rnd(0,30),life:rnd(.5,.9),c:pick(['#b8a890','#8a7c68']),s:ri(1,3),g:260});
  if(v.t<=0){L.splice(i,1);const z=mkZ(v.ty,v.x,true,v.o);z.y=CEIL+Math.min(34,z.h+6);z.vy=30;z.fh=1;S.crack(v);dust(v.x,CEIL+6,6)}}}
function updRush(dt){
 const fl=cur,r=fl.rs;if(!r||r.st>2||P.dead)return;const d=depth(fl.f),f1=fl.type==='start'&&SGI===0;
 if(!r.st){// not yet: some way down the corridor, or when you take too long
  if(fl.hd||evBusy()||tutOn()&&TUT.s<2||fl.lul>6)return;r.w+=dt;if(!past(r.at)&&r.w<50)return;
  r.st=1;r.tm=2.4;r.t=0;r.wv=1;r.wn=rushN(d,f1);r.br=0;r.q=rushQ(r,d,f1);r.left=r.q.length;S.rsr();shake(4);banner(...RUSHT[r.k],'#ff6a4a',1);r.ds=fl.doors.filter(q=>!q.bd&&!q.rm&&!q.brk);r.ls=fl.lamps.filter(l=>l.on&&!l.dz).sort((a,b)=>Math.abs(b.x-P.x)-Math.abs(a.x-P.x));r.gap=2/(r.ls.length||1);
  if(r.k==='siren'){alarmT=0;for(const z of Z)if(!z.dead&&!z.qs&&!z.slp&&z.st==='idle')wake(z)}return}
 if(r.st===1){r.tm-=dt;r.kt=(r.kt||0)-dt;
  if(r.kt<=0){if(r.k==='knock'&&r.ds.length){r.kt=.27;const q=pick(r.ds);q.kn=.3;S.knock(q);shake(1.2)}else if(r.k==='dark'&&r.ls.length){r.kt=r.gap;const l=r.ls.shift();l.rx=1;S.zap(l)}else if(r.k==='vents'){r.kt=.42;S.bar(P.x);dust(P.x+rnd(-90,90),CEIL+6,4);shake(1.5)}else if(r.k==='pack'){r.kt=.2;S.squeak(P.x+r.q[0][1]*150)}else if(r.k==='siren'){r.kt=1.1;S.alarm(null,{v:.6})}else r.kt=9}
  if(r.tm<=0){r.st=2;r.et=0;if(r.k==='dark')fl.rdk=1;S.horde();shake(8)}return}
 if(r.br>0){r.br-=dt;if(r.br<=0){S.horde();shake(9);r.et=0}return}// a breath between two pushes
 r.t+=dt;
 if(r.k==='siren'){alarmT-=dt;if(alarmT<=0){alarmT=2.6;S.alarm(null,{v:.5})}for(const z of Z)if(!z.dead&&!z.sr&&!z.t.boss){z.sr=1;if(r.t<12)z.sp*=1.32}}
 r.et-=dt;if(r.q.length&&r.et<=0&&(r.et<-6||actN()<(f1?6:r.k==='pack'?12:9+d*.3))){r.et=r.k==='pack'?rnd(.1,.3):f1?rnd(.35,.8):rnd(.18,.5);const q=r.q.shift();rushSpawn(r,q[0],q[1])}
 r.left=r.q.length+Z.filter(z=>!z.dead&&z.ru).length+fl.doors.filter(q=>q.pend).length+(fl.vn?fl.vn.length:0);
 if(r.left&&!(r.t>40&&r.left<=2))return;if(r.wv>=r.wn)return rushEnd(r,d);
 r.wv++;r.t=0;r.bk=0;r.br=1.9;r.q=rushQ(r,d,f1);r.left=r.q.length;for(const z of Z)z.ru=0;S.rsr();S.hbeat();shake(4);banner('WAVE '+r.wv+' / '+r.wn,pick(NEXTW),'#ff6a4a',1);if(Math.random()<.6)supply(P.x+rnd(-20,20),['ammo'])}
function rushEnd(r,d){r.st=3;cur.rdk=0;for(const l of cur.lamps)l.rx=0;if(r.k==='dark')S.power();cur.vn=null;for(const z of Z)z.ru=0;
 const p=cur.pu&&cur.pu.on&&!cur.pu.st?cur.pu:null;if(p)p.t+=12;mis('horde');S.win();banner('YOU HELD THEM OFF',p?'+12 SECONDS':'','#7ae08a',1);reward(P.x,12+Math.round(d*1.6),true,Math.random()<.5)}
// ---- the pursuit: the horde comes down the stairs behind you. Leave in time, or fight all of them ----
const PUEV={wave:e=>e.st==='done',lock:e=>e.done,arm:e=>e.done,surv:e=>e.st==='done'||e.st==='fail'};
function puInit(fl){if(SGI===2||!RSF.has(fl.type)&&!PUEV[fl.type])return;// building 3 already has its gas
 const d=depth(fl.f),t=RSF.has(fl.type)?(fl.type==='start'&&SGI===0?80:Math.max(52,70-d*.9))+(SGI===4?15:0):32;fl.pu={t,t0:t,st:0,on:0,tk:99}}
function updPu(dt){
 const fl=cur,p=fl.pu;if(!p||p.st>1||P.dead||TRN)return;const d=depth(fl.f),x=fl.er?CX0+10:CX1-10,dir=fl.er?1:-1;
 if(!p.st){const w=PUEV[fl.type];
  if(fl.hd||evBusy()||rushOn()||w&&!w(fl.ev)||fl.type==='start'&&SGI===0&&fl.rs&&fl.rs.st<3||fl.lul>0)return;// the lullaby holds them back, too. The very first floor: one thing after the other
  p.on=1;p.t=Math.max(0,p.t-dt*(room?.5:1));const s=Math.ceil(p.t);
  if(s!==p.tk){p.tk=s;if(s<=10&&s>0){tick7();if(s%2===0)S.hbeat();if(!room){shake(1.6);if(s<=5)fl.boT=.1}}if(s<=Math.round(p.t0)-3&&!run.puH){run.puH=1;say('THEY ARE COMING DOWN THE STAIRS BEHIND ME.')}}
  if(p.t>0)return;
  if(room){// they find you at home, too
   if(room.shut)return;if(!p.rn){p.rn=1;p.rt=1.2;S.horde();shake(8);say('THEY FOUND ME! OUT OF HERE!')}p.rt-=dt;if(p.rt<=0&&actN()<4+d*.1){p.rt=rnd(1.3,2.1);S.bar(room.dc);const z=roomSpawn(hType(),room.dc);z.cm=.25}return}
  p.st=1;p.n=Math.round(((fl.type==='start'&&SGI===0?11:18)+d*.9)*kpN());p.et=.2;S.smash(x);S.horde();shake(11);smoke(x,FY-24,16,'#6e665c',.6);chips(x,FY-20,20,dir);banner('THEY BROKE THROUGH',coreOn()?'SMASH THE CORE AND RUN!':'RUN FOR THE STAIRS!','#ff4a3a',1);return}
 if(room)return;p.et-=dt;
 if(p.n>0&&p.et<=0&&(p.et<-6||actN()<9+d*.3)){p.et=rnd(.2,.55);p.n--;const z=mkZ(hType(),x,true,{hs:.6,cm:.18,cool:.8,fi:.4,fi0:.4});z.sp*=1.1;z.puz=1}
 if(p.n<=0&&!Z.some(z=>z.puz&&!z.dead)){p.st=2;mis('horde');S.win();banner('NOBODY LEFT BEHIND YOU','','#7ae08a',1);reward(P.x,18+d*2,true,true)}}
// ---- the last stand: the boss is down, but the gate takes its time ----
function lastStand(){const ev=cur.ev;ev.ls=ev.l0=[12,15,16,17,18][SGI];ev.lt=1.4;ev.tk=99;alarmT=0;supply(P.x,['med','ammo','ammo'])}
function updLast(dt){
 const ev=cur.ev;if(!(ev.ls>0)||P.dead)return;const d=depth(1);ev.ls-=dt;ev.lt-=dt;alarmT-=dt;if(alarmT<=0){alarmT=2.8;S.alarm(null,{v:.4})}
 if(ev.lt<=0&&aliveN()<7+d*.18&&ev.ls>1.2){ev.lt=rnd(.3,.7);sideSpawn(hType(),Math.random()<.75?1:-1,{hs:.6,cm:.2})}
 const s=Math.ceil(ev.ls);if(s!==ev.tk){ev.tk=s;if(s<=5&&s>0)tick7()}
 if(ev.ls<=0){ev.ls=0;ev.done=true;S.power();S.win();shake(6);banner('GO! GO! GO!','THE GATE IS OPEN','#7ae08a')}}
// ---- the floor that falls apart: keep ahead of the edge, jump the gaps. Falling hurts, but you land one storey further down ----
const pitAt=(x,m=0)=>{if(room||!cur||cur.type!=='fall')return false;const e=cur.ev;if(e.go&&(cur.er?x<e.x-m:x>e.x+m))return true;for(const q of e.ps)if(x>q.x+m&&x<q.x+q.w-m)return true;return false};
const infect=(d,keep)=>{if(P.dead)return;P.hp=keep?Math.max(1,P.hp-d):P.hp-d;P.hurtT=0;P.hf=.12;hurtFx=Math.max(hurtFx,.6);GX.hot=0;S.hurt();vib(25);if(P.hp<=0)die()};
function fallDown(){
 const f=cur.f,x=P.x;if(TRN||f<2)return;cur.ev.dn=1;S.crunch(x);
 trans(()=>{enterFloor(f-1,'fall');P.x=clamp(x+rnd(-20,20),f===2?MID+70:CX0+70,CX1-70);P.y=CEIL+32;P.vy=60;P.vx=P.kx=0;P.onG=false;P.fd=12+Math.round(depth(cur.f)*.3);P.inv=1;snapCam();
  S.smash(P.x);shake(10);dust(P.x,CEIL+6,14);for(let i=0;i<22;i++)PT.push({x:P.x+rnd(-16,16),y:CEIL+rnd(0,10),vx:rnd(-60,60),vy:rnd(-10,70),life:rnd(.8,1.5),c:pick(['#6e4a30','#8a7c68','#4a3020','#b8a890']),s:ri(2,5),g:460,bnc:1});
  for(const z of Z)if(!z.dead&&!z.t.boss&&Math.abs(z.x-P.x)<70){z.stun=Math.max(z.stun,1.4);z.kv+=sgn(z.x-P.x||1)*120/z.t.m}})}
function landFall(){const d=P.fd;P.fd=0;P.inv=0;infect(d,1);P.inv=1.2;P.ld=.3;shake(9);S.thud(P.x);dust(P.x,FY,14);pop(P.x,P.y-40,'OUCH','#ff8a6a');if(cur.type!=='shop')alertZ(P.x,170);if(!run.flH){run.flH=1;say('WELL. THAT WAS FASTER THAN THE STAIRS.')}}
function fallZ(z,dt){z.vy+=640*dt;z.y+=z.vy*dt;z.x+=z.vx*dt*.4;if(z.y<FY+36)return;z.dead=true;run.kills++;mis('kill');cur.zk=(cur.zk||0)+1;if(Math.abs(z.x-P.x)<VW*.7)pop(z.x,FY-12,'FELL','#ffd27a')}
// ---- what each of the four floors does ----
const edgeG=()=>clamp(VW*.26,44,76);// how far behind you the floor breaks while you run
const RACE={
 fall(dt,fl,ev,d){
  const s=fl.er?1:-1;ev.t+=dt;ev.ct=(ev.ct||0)-dt;
  if(!ev.go){if(ev.ct<=0){ev.ct=.4;S.crack(P.x-s*40);shake(1.5+ev.t);dust(P.x+rnd(-60,60),CEIL+6,3)}if(ev.t>2.2){ev.go=1;const x0=P.x-s*(edgeG()+22);if((x0-ev.x)*s>0)ev.x=x0;S.smash(ev.x);S.boom(ev.x);shake(11);banner('RUN!','THE FLOOR IS FALLING','#ff4a3a',1)}return}
  // the edge keeps pace with you, always just inside the picture; stop, and it creeps closer
  const stop=fl.er?CX1-15:CX0+15,gap=(P.x-ev.x)*s,v=clamp(24+Math.min(8,d*.35)+Math.max(0,P.vx*s)*.62+(gap-edgeG())*.9,20,135);ev.x+=s*v*dt;if((ev.x-stop)*s>0)ev.x=stop;const mvg=(ev.x-stop)*s<0;
  if(mvg){if(ev.ct<=0){ev.ct=rnd(.18,.34);S.crunch(ev.x);if(Math.random()<.22)S.smash(ev.x);shake(gap<90?2.6:1.2)}
   for(let k=dt*95;Math.random()<k;k--){const y=rnd(CEIL+2,FY+6),w=y>FY-34;PT.push({x:ev.x-s*rnd(0,10),y,vx:rnd(-34,26)*s,vy:rnd(-60,30),life:rnd(.5,1.1),c:pick(w?['#6e4a30','#8a6040','#4a3020','#a87c54']:['#b9aa90','#8a7c68','#9a5a42','#6a5e50']),s:Math.random()<.12?ri(6,9):ri(2,5),g:480})}
   if(Math.random()<dt*20)smoke(ev.x-s*rnd(-6,26),rnd(CEIL+14,FY),1,'#7a6c5c',.34)}
  for(const l of fl.lamps)if(l.on&&(l.x-ev.x)*s<6){l.on=false;S.zap(l);for(let i=0;i<9;i++)PT.push({x:l.x+rnd(-4,4),y:CEIL+8,vx:rnd(-50,50),vy:rnd(-10,60),life:rnd(.3,.6),c:'#ffe08a',s:2,add:1,g:260})}
  for(let i=PK.length-1;i>=0;i--)if(PK[i].y>=FY-1&&pitAt(PK[i].x))PK.splice(i,1);
  for(let i=CP.length-1;i>=0;i--)if(pitAt(CP[i].x)&&CP[i].t>.3)CP.splice(i,1);
  for(let i=FLA.length-1;i>=0;i--)if(FLA[i].land&&pitAt(FLA[i].x))FLA.splice(i,1)},
 lift(dt,fl,ev,d){
  if(ev.st!=='on'&&ev.st!=='here')return;alarmT-=dt;if(alarmT<=0){alarmT=3;S.alarm(null,{v:.4})}
  if(ev.st==='on'){const a=Math.ceil(ev.t);ev.t-=dt;const b=Math.ceil(ev.t);if(a!==b&&b<=5&&b>0)tick7();
   if(!ev.sp&&ev.t<ev.t0*.5){ev.sp=1;supply(fl.elx+(fl.er?40:-40),['ammo','med'])}
   if(ev.t<=0){ev.st='here';S.ding(fl.elx);S.win();shake(4);banner('THE LIFT IS HERE','GET IN!','#7ae08a',1)}}
  const k=ev.st==='here'?1:1-ev.t/ev.t0;ev.et-=dt;
  if(ev.et<=0&&aliveN()<4+k*3+d*.24){ev.et=rnd(.6,1.2)*(1.3-k*.5);sideSpawn(waveType(1+Math.min(3,Math.floor(k*3.4))),Math.random()<.6?(fl.er?1:-1):(fl.er?-1:1),{cm:.5})}},
 boil(dt,fl,ev,d){
  if(ev.st==='wait'){if(!past(70))return;ev.st='on';ev.t=ev.t0=46+Math.min(8,d*.3);ev.et=1.6;ev.k=99;alarmT=0;S.hiss(MID);shake(7);banner('BOILER ALARM','SHUT 3 VALVES BEFORE IT BLOWS','#ff4a3a',1);return}
  if(ev.st!=='on')return;
  const h=1-ev.t/ev.t0;ev.t-=dt;alarmT-=dt;if(alarmT<=0){alarmT=lerp(3,1.3,h);S.alarm(null,{v:.45})}
  const s=Math.ceil(ev.t);if(s!==ev.k){ev.k=s;if(s<=10&&s>0){tick7();shake(2+(10-s)*.35)}}
  if(Math.random()<dt*(6+h*26)){const x=MID+rnd(-22,22);PT.push({x,y:FY-rnd(20,46),vx:rnd(-30,30),vy:rnd(-70,-30),life:rnd(.5,1.1),c:'#cfd4d6',a:.3,s:ri(3,6),g:-30})}
  if(Math.random()<dt*h*2.4)S.hiss(MID);
  ev.et-=dt;if(ev.et<=0&&aliveN()<4+d*.22){ev.et=rnd(1,1.7)*(1.1-h*.4);sideSpawn(hType(),Math.random()<.5?1:-1,{cm:.5})}
  if(ev.n>=3){ev.st='ok';S.power();S.win();shake(5);smoke(MID,FY-40,14,'#c8ccce',.4);banner('PRESSURE DROPPING','THE EXIT IS OPEN','#7ae08a',1);big(MID);reward(P.x,24+d*2,true,true)}
  else if(ev.t<=0)blowUp(fl,ev,d)},
 stamp(dt,fl,ev,d){
  const s=fl.er?1:-1;if(ev.dn)return;if(!ev.go){if(!past(56))return;ev.go=1;ev.t=.3;ev.n=0;ev.w=0;ev.q=0}
  ev.t-=dt;
  if(!ev.w){if(ev.t<=0){ev.w=1;ev.hn=0;ev.t=ev.n?1.9:2.5;ev.n++;ev.s=ev.n%3===0?-s:s;const room2=ev.s>0?CX1-P.x:P.x-CX0;if(room2<70)ev.s=-ev.s;S.rsr();if(ev.n===1)banner('STAMPEDE','HIDE IN A DOORWAY!','#ff4a3a',1)}}
  else if(ev.w===1){ev.kt=(ev.kt||0)-dt;shakeA=Math.max(shakeA,Math.min(4,(2.4-ev.t)*1.7));if(ev.kt<=0){ev.kt=clamp(ev.t*.16,.07,.3);S.thud(P.x+ev.s*rnd(90,150));dust(P.x+rnd(-90,90),CEIL+6,2)}if(ev.t<=0){ev.w=2;ev.q=ev.q0=Math.round(8+d*.16);ev.kt=0;ev.x0=clamp(P.x+ev.s*(VW/2+50),CX0+9,CX1-9);S.horde()}}
  else{ev.kt-=dt;if(ev.q>0){if(ev.kt<=0){ev.kt=rnd(.05,.085);ev.q--;const t=SGI===3?(ev.q%4?'doll':'teddy'):ev.q%5===4?'walk':'run',z=mkZ(t,ev.x0,true,{br:'herd',hrd:-ev.s,cm:.3,fi:.2,fi0:.2});z.st='chase';z.sp=rnd(146,158);z.oy=rnd(-3,3)}}
   else if(!Z.some(z=>!z.dead&&z.hrd)){ev.w=0;ev.t=rnd(2.6,3.6)}
   if(Math.random()<dt*30)dust(P.x+rnd(-70,70),FY,1)}}
};
function blowUp(fl,ev,d){
 ev.st='blown';S.boom(MID);S.boom(P.x);shake(16);vib(120);flash=1;for(const x of [MID,MID-60,MID+60]){BM.push({x,y:FY-24,t:0,d:.8,r:40,s:Math.random()*99});LX.push({x,y:FY-24,r:260,t:0,d:.7})}
 for(let i=0;i<60;i++)PT.push({x:MID+rnd(-24,24),y:FY-rnd(4,50),vx:rnd(-260,260),vy:rnd(-220,-20),life:rnd(.6,1.6),c:pick(['#ffe08a','#ff8a30','#5a6066','#33363a']),s:ri(2,5),g:420,bnc:1});
 for(const z of Z)if(!z.dead){z.cm=0;z.burn=3;z.hp=Math.min(z.hp,6);z.stun=2;z.kv=sgn(z.x-MID||1)*200/z.t.m}
 fl.lamps.forEach((l,i)=>{if(i%3)l.on=false});P.kx=sgn(P.x-MID||1)*200;infect(Math.round(P.mhp*.34),1);P.inv=1.5;banner('BOOM!','THE BLAST TORE THE EXIT OPEN','#ff8a3a',1);say('MY EARS... I AM STILL ALIVE?')}
BR.herd=(z,dt,dx,adx)=>{
 if(z.stun>.05){halt(z,dt);return true}z.face=z.hrd;const v=z.sp;z.vx=z.hrd*v;z.x+=z.vx*dt;z.ph+=v*dt/z.t.sd*.8;z.mv=1;if(Math.random()<dt*6)PT.push({x:z.x-z.face*6,y:FY-1,vx:-z.face*rnd(10,50),vy:rnd(-40,-8),life:.5,c:'#8a7f72',a:.6,s:3,g:80});
 if(adx<11&&P.y>FY-23&&!P.hid&&!P.dead&&P.inv<=0){const n=cur.ev.hn=(cur.ev.hn|0)+1;hurtP(z.dm*1.6,z.hrd);P.inv=Math.max(P.inv,.4+.3*n);P.kx=z.hrd*150}
 if(z.hrd>0?z.x>W1-10:z.x<W0+10)z.dead=true;
 return true};
// ---- the switch, the lift that comes once, and the valves of the boiler ----
function pullSwitch(it){const ev=cur.ev,d=depth(cur.f);it.used=1;cur.pw=1;ev.st='on';ev.t=ev.t0=30+Math.min(8,d*.35);ev.et=1.4;ev.sp=0;alarmT=.6;S.power();S.elev();S.horde();shake(8);banner('THE LIFT IS COMING','GET BACK AND HOLD OUT '+Math.round(ev.t)+' SECONDS','#ffab3a',1);pay(it.x,10+d,{l:['ammo']});for(const z of Z)if(!z.dead&&z.st==='idle')wake(z)}
function liftUse(){
 const ev=cur.ev,to=cur.f-1;if(ev.st==='done')return openElev();
 if(ev.st==='wait'){S.deny();pop(cur.elx,FY-62,'NO POWER','#ff6a5a');say('THE LIFT HAS NO POWER. THERE MUST BE A SWITCH.');return}
 if(ev.st==='on'){S.deny();pop(cur.elx,FY-62,'NOT HERE YET','#ffab3a');return}
 ev.st='done';addSm(3);const c=20+depth(cur.f)*2;run.cash+=c;run.earned+=c;RIDE={from:cur.f,to,si:SGI,s:Math.random()*9,bump:Math.random()<.6?rnd(.35,.65):0};setState('ride');P.tn=P.mv=P.vx=0;P.a=P.face>0?.42:Math.PI-.42;S.elev();
 trans(()=>{enterFloor(to,'lift');setState('ride')},1.75,()=>{RIDE=null;if(BN)BN.t=0;S.ding();pop(P.x,P.y-42,'MADE IT! +$'+c,'#7ae08a');setState('play')})}
function shutValve(it){const ev=cur.ev;it.used=1;ev.n++;S.power();S.hiss(it);shake(3);pay(it.x,8+depth(cur.f),{l:ev.n===2?['ammo','med']:['ammo']});if(ev.n<3)banner('VALVE '+ev.n+' / 3',Math.ceil(ev.t)+' SECONDS LEFT','#ffe9a0',1)}
const shutTry=(it,dt)=>{if(Math.abs(P.x-it.x)>26){it.trn=0;return}it.trn-=dt;if(Math.random()<dt*2.4)S.valve(it);if(it.trn<=0)shutValve(it)};
// where these floors put their holes, switch, valves and doorways
function setPiece(fl,ty,Rr,spot,d){
 const er=fl.er,at=k=>er?CX0+k:CX1-k,ev=fl.ev;
 const put=(k,m)=>{let x=spot(m,130);if(x==null){x=m;fl.doors=fl.doors.filter(q=>Math.abs(q.x+11-x)>30);fl.wins=fl.wins.filter(w=>Math.abs(w.x+w.w/2-x)>w.w/2+18);fl.art=fl.art.filter(a=>Math.abs(a.x-x)>34)}fl.props=fl.props.filter(p=>Math.abs(p.x-x)>28);fl.inter.push({x,k})};
 if(ty==='fall'){// the holes sit between the doors, so nobody steps out of one into the air
  ev.ps=(d>6?[215,375,535]:[250,470]).map(k=>{const m=at(k+(Rr()*24-12|0)),w=22+Math.round(Math.min(6,d*.4))+(Rr()*4|0);let b=m,bd=1e9;for(let x=m-36;x<=m+36;x+=6){const e=Math.abs(x-m)*.5+(fl.doors.some(q=>Math.abs(q.x+11-x)<w/2+12)?40:0);if(e<bd){bd=e;b=x}}return{x:Math.round(b-w/2),w}});ev.x=er?CX0-30:CX1+30;ev.t=0}
 else if(ty==='lift'){ev.st='wait';put('sw',at(620))}
 else if(ty==='boil'){ev.st='wait';ev.n=0;for(const k of [190,500,630])put('bv',at(k))}
 else for(const q of fl.doors){q.bd=false;q.nk=1;fl.inter.push({x:q.x+11,k:'nook',d:q})}}
// is the lift no way out right now?
const noLift=()=>{const e=cur.ev,t=cur.type;return rushOn()||t==='fall'||t==='lift'&&e.st!=='done'||t==='boil'&&(e.st==='wait'||e.st==='on')||t==='stamp'&&!!e.go&&!e.dn};
const rushLab=()=>near.k==='elev'&&cur.type==='lift'&&cur.ev.st!=='done'?{wait:'NO POWER',on:'WAIT...',here:'GET IN!'}[cur.ev.st]:near.k==='nook'&&P.hid?'COME OUT':'';
// a storey that fell apart is skipped the next time you come down the stairs
const belowF=f=>{let t=f-1;while(t>1){const F=FLR.get(t);if(F&&F.vis&&F.type==='fall')t--;else break}return t};
// a little extra for being quick
function leaveBonus(){
 const p=cur.pu,d=depth(cur.f),t=cur.type;let c=0,s='';
 if((t==='fall'||t==='stamp')&&!cur.lb){cur.lb=1;c=18+Math.round(d*2);s='MADE IT! +$';addSm(2)}
 else if(p&&p.on&&!p.st&&!p.pd){p.pd=1;c=Math.round(p.t/p.t0*(6+d));s='AHEAD OF THEM +$'}
 if(c>0){run.cash+=c;run.earned+=c;pop(P.x,P.y-42,s+c,'#7ae08a')}}
// ---- hiding in a doorway, and hands that come through a door ----
function hideIn(it){if(P.hid){P.hid=0;return}P.hid=1;P.hr=0;P.hx=it.x;P.vx=P.kx=0;P.jb=0;S.door(it)}
SUR2.armz=(s,x)=>{
 const q=s.d;if(q.brk||q.pend||q.ot>0){s.done=1;return}burstDoor(q);S.ambush(x);hurtFx=Math.max(hurtFx,.5);hitstop=.06;
 const z=mkZ(SGI===3?'doll':SGI===4?'run':'walk',x,true,{br:'grab',cm:.6});z.st='grab';z.oy=-3;z.face=sgn(P.x-x||P.face);z.burn=0;P.gb={z,x:x+z.face*7,t:0,n:0,m:0,bt:.7};P.vx=P.kx=0;P.hid=0;
};
BR.grab=z=>{if(P.gb&&P.gb.z===z&&!P.dead)return true;z.br=z.t.br||'mel';z.st='chase';z.oy=1;z.cool=.8;return true};
function freeP(g,s){P.gb=null;P.inv=.8;const z=g.z,d=z.face||1;if(!z.dead){z.stun=1.6;z.kv=-d*30;z.cool=1}P.kx=d*110;shake(4);S.thk(g.x,{v:1.4});dust(P.x,FY,5);if(s)pop(P.x,P.y-40,'FREE!','#7ae08a')}
// called first in updP: what is left of your steering while something holds you
function heldP(dt,mv){
 if(P.ad>0){P.ad-=dt;if(P.mv&&Math.random()<dt*30)PT.push({x:P.x-P.face*rnd(2,8),y:P.y-rnd(2,26),vx:-P.vx*.2,vy:rnd(-12,4),life:.35,c:'#ffd24a',s:2,add:1})}
 const g=P.gb;if(g){P.cp=P.ar=null;
  g.t+=dt;P.x+=(g.x-P.x)*Math.min(1,dt*12);P.vx=0;const j=P.jb>0,f=!!(ctrl.F||tap.on||keys.KeyJ||keys.KeyX||mouse.down&&mouse.in);P.jb=0;
  if(mv&&mv!==g.m||j||f&&!g.f){g.n++;shake(2.4);S.thk(g.x,{v:.7});P.x+=(mv||rnd(-1,1))*2.4;vib(10)}g.m=mv;g.f=f;
  g.bt-=dt;if(g.bt<=0){g.bt=.62;infect(2.2)}if(P.dead){P.gb=null;return 0}
  if(g.z.dead||g.n>=7)freeP(g,1);else if(g.t>3.2)freeP(g,0);return 0}
 if(P.cp)return updChop(dt,mv);if(P.ar)return arcTick(dt,mv);
 if(P.hid){if(!mv)P.hr=1;if(!P.onG||P.hr&&(mv||P.jb>0))P.hid=0;else{P.vx=0;P.jb=0;P.x+=(P.hx-P.x)*Math.min(1,dt*14);return 0}}
 return mv}
// six in a row and your blood is up: faster feet, faster gun, faster hands
function rushKill(){if(run.cb<6||P.dead)return;if(!(P.ad>0)){S.perk();shake(3);pop(P.x,P.y-(P.nm>0?66:52),'ADRENALINE!','#ffd24a')}P.ad=5}
// ---- the line under the storey number ----
function objRush(){
 const ev=cur.ev,r=cur.rs,q=Math.sin(T*10)>0,ty=cur.type;
 if(P.gb)return[touchUI?'TAP LEFT AND RIGHT':'PRESS LEFT AND RIGHT',q?'#fff':RED];
 if(ev.ls>0)return['THE GATE OPENS IN '+Math.ceil(ev.ls),q?'#ffe9a0':'#ffab3a'];
 if(r&&r.st===1)return['THEY ARE COMING',q?'#ffab3a':RED];
 if(r&&r.st===2)return[(r.wn>1?'WAVE '+r.wv+' / '+r.wn:'HOLD THEM OFF')+'   '+r.left+' LEFT',r.br>0&&q?'#ffab3a':RED];
 if(breached())return[coreOn()?'SMASH THE CORE! THEY ARE BEHIND YOU':'RUN! THEY ARE BEHIND YOU',q?'#ff6a5a':RED];
 if(ty==='fall'&&!ev.dn)return[ev.go?'RUN! JUMP THE GAPS':'THE FLOOR IS CRACKING',q?'#ffab3a':RED];
 if(ty==='lift')return ev.st==='wait'?['FIND THE SWITCH FOR THE LIFT','#ffe9a0']:ev.st==='on'?['THE LIFT COMES IN '+Math.ceil(ev.t),'#ffab3a']:ev.st==='here'?['GET IN THE LIFT!',q?'#fff':GRNC]:['THE STAIRS ARE BURIED',GRY];
 if(ty==='boil'&&ev.st==='on')return['VALVES '+ev.n+' / 3   '+Math.ceil(ev.t)+' SECONDS',ev.t<10?(q?'#fff':RED):'#ffab3a'];
 if(ty==='stamp'&&ev.go&&!ev.dn)return ev.w===1?['HIDE IN A DOORWAY!',q?'#fff':RED]:ev.w===2?['HERE THEY COME',RED]:['GET TO THE STAIRS','#ffe9a0'];
 return null}
