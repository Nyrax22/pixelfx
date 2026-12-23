// ================= noise, hordes, the newer dead and the nastier surprises =================
// ---- how loud you are: single aimed shots are next to nothing, a trigger that stays down gets louder and louder and brings everybody ----
const HEAVY=[['brute'],['brute','bloat'],['brute','spit','bloat'],['teddy','spit'],['brute','spit','shld']],HDS=[.92,1,1,1,1];
const LOCKT=new Set(['lock','arm']),STILL=new Set(['heart','egg','tent','stalk','gold']);
const locked=()=>!!cur.ev.on&&LOCKT.has(cur.type);
const evBusy=()=>{const e=cur.ev;return!room&&(locked()||cur.type==='wave'&&e.st==='on'||cur.type==='boss'||cur.type==='surv'&&e.st==='on'||cur.type==='chase'||cur.type==='fire'&&!e.out||setOn()||rushOn())||!!(room&&room.shut)};
const hType=()=>{const q=Math.random();return SGI===3?(q<.5?'doll':q<.75?'walk':'rat'):SGI===4?(q<.45?'run':q<.75?'walk':'rat'):SGI===1?(q<.4?'shade':q<.75?'run':'walk'):q<.5?'run':q<.85?'walk':'crawl'};
function loud(n,ec=1){
 if(!run||!cur||state!=='play')return;const qt=cur.type==='quiet'&&!cur.ev.up&&!room;
 run.nz=Math.min(1,run.nz+n*shotK()*(qt?2.2:1));run.nzT=Math.max(run.nzT,ec);if(cur.lul>0&&!room)cur.lul=Math.max(.05,cur.lul-n*13);
 if(run.nz>.68&&!run.nzW){run.nzW=1;pop(P.x,P.y-44,'TOO LOUD!','#ff8a3a');if(!run.nzH){run.nzH=1;say('TOO MUCH NOISE. THEY WILL ALL COME.','SHORT BURSTS. GO FOR THE HEAD.')}}}
// the price of a strong gun: the bar jumps, the echo keeps it up there for longer, they wake up far away, and every few shots one more of them comes to look
const shotK=()=>(.7+.4*Math.min(2.5,P.ht))*(P.sil?.65:1);// a trigger that stays down gets louder, a silencer helps
function bang(gd){const k=P.sil?.65:1;loud(gd.nz,.8+gd.lv*.3);alertZ(P.x,gd.hr*k);if(gd.dr&&!tdIs('gun'))run.dr=Math.min(1.8,(run.dr||0)+gd.dr*k)}
function updGuest(dt){
 if(!(run.dr>=1)){run.drT=.5;return}if(P.dead||room||cur.type==='shop'||cur.type==='quiet'&&!cur.ev.up||cur.hd||evBusy()||breached()||actN()>=6+depth(cur.f)*.4)return;
 if((run.drT-=dt)>0)return;run.drT=.9;run.dr-=1;const t=doorType(),o={cm:.4,gst:1},ds=cur.doors.filter(d=>!d.bd&&!d.rm&&!d.brk&&d.ot<=0&&!d.pend&&Math.abs(d.x+11-P.x)>44&&Math.abs(d.x+11-P.x)<VW/2-12);let x;
 if(ds.length&&Math.random()<.7){const d=pick(ds);d.ot=1.5;d.pend=t;d.po=o;S.door(d);x=d.x+11}else{const z=sideSpawn(t,Math.random()<.6?P.face:-P.face,o);x=P.x+sgn((z?z.x:P.x+P.face)-P.x)*(VW/2-26)}
 pop(x,FY-54,'HEARD THAT!','#ffab5a');if(!run.drN){run.drN=1;say('THAT GUN IS LOUD. THEY COME TO LOOK.','THE PISTOL DOES NOT CARRY THAT FAR.')}}
function updNoise(dt){
 updGuest(dt);
 const full=run.nz>=.995;run.nzT-=dt;run.hdC-=dt;run.nz=Math.max(0,run.nz-dt*(run.nzT>0?.045:cur.type==='shop'&&!room?.22:.15));if(run.nz<.45)run.nzW=0;
 // full: a horde. In the middle of something else more of them join in; while you run for your life they wait for you one storey further down
 if(full&&!P.dead&&(room||cur.type!=='shop')){if(cur.type==='quiet'&&!cur.ev.up&&!room)wakeAll();else if(run.hdC<=0&&!cur.hd&&!(cur.hn&&cur.f===TOP&&SGI===0)&&(room||!(setOn()||cur.type==='chase'||cur.type==='fire'&&!cur.ev.out)))(!room&&(evBusy()||breached())?moreZ:horde)()}
 if(run.hq.length){run.hqT-=dt;if(run.hqT<=0&&(run.hqT<-6||actN()<(11+depth(cur.f)*.35)*(.5+.5*tdHd()))){run.hqT=rnd(.2,.5);const q=run.hq.shift();sideSpawn(q[0],q[1],{hd:1,cm:.35/(1+.4*Math.max(0,(run.hN|0)-1)),hq:1+.055*Math.min(8,run.hN|0)})}}
 if(cur.hd&&!room&&!run.hq.length&&!Z.some(z=>!z.dead&&z.hd)&&!cur.doors.some(d=>d.pend)){cur.hd=0;run.nz=Math.min(run.nz,.5);run.hdC=Math.max(run.hdC,7);mis('horde');banner('THEY ARE GONE','KEEP IT QUIET','#7ae08a',1)}}
const callH=n=>{const h=run.hN|0;for(let i=0;i<n;i++)run.hq.push([Math.random()<Math.min(.5,h*.08)?pick(HEAVY[SGI]):hType(),Math.random()<.55?P.face:-P.face])};
// every horde you call in a run is bigger and heavier than the one before; storeys without one make them forget
function horde(k=1){const d=depth(cur.f),h=run.hN|0,n=Math.min(22*tdHd()*kpN(),Math.round((5.5+d*.6)*k*kpN()*HDS[SGI]*tdHd()*(room?.6:1)*(1+.34*Math.min(7,h))));run.nz=.45;run.hdC=12;cur.hn=(cur.hn||0)+1;if(!room)cur.hd=1;callH(n);if(k===1)run.hN=h+1;run.hqT=.9;S.horde();shake(9);banner('THEY HEARD YOU','A HORDE IS COMING. THE EXIT IS BLOCKED.','#ff4a3a',1)}
function moreZ(){const n=Math.min(9*tdHd(),Math.round((2+depth(cur.f)*.25+(run.hN|0)*.8)*HDS[SGI]*tdHd()));run.nz=.45;run.hdC=14;run.hN=(run.hN|0)+1;cur.hn=(cur.hn||0)+1;callH(n);run.hqT=.5;S.rsr();shake(6);banner('THEY HEARD YOU','THE NOISE BRINGS EVEN MORE','#ff6a3a',1)}
// comes running in from just outside the picture, or through a door on that side
function sideSpawn(type,side,o){
 if(room){const z=roomSpawn(type,side>0?room.x1-12:room.x0+12);if(o)Object.assign(z,o);return z}
 const x=P.x+side*(VW/2+14),e=side>0?CX1-8:CX0+8;if((e-x)*side>0){return mkZ(type,x,true,o)}
 const ds=cur.doors.filter(d=>!d.bd&&!d.rm&&!d.brk&&d.ot<=0&&!d.pend&&(d.x+11-P.x)*side>40);if(ds.length&&DOORT.has(type)){const d=pick(ds);d.ot=1.5;d.pend=type;d.po=o;S.door(d);return}
 if((e-P.x)*side>46)return mkZ(type,e,true,{fi:.5,fi0:.5,...o});if(!(o&&o.tr))return sideSpawn(type,-side,{...o,tr:1});mkZ(type,e,true,{fi:.5,fi0:.5,...o})}
// ---- the door carrier ----
let xpl=0;// set while an explosion is dealing its damage
const chips=(x,y,n,dir)=>{for(let i=0;i<n;i++)PT.push({x:x+rnd(-2,2),y:y+rnd(-6,6),vx:dir*rnd(10,90)+rnd(-30,30),vy:rnd(-110,-10),life:rnd(.5,1.1),c:pick(['#6e4a30','#8a6040','#4a3020']),s:ri(2,4),g:460,bnc:1})};
function breakDoor(z){z.dr=0;z.g=SG.gm&&SG.gm.walk||'walk';z.v=Math.random()*12|0;z.stun=Math.max(z.stun,1);z.st='chase';S.smash(z);shake(3);chips(z.x+z.face*7,z.y-12,16,-z.face);pop(z.x,z.y-z.h-6,'DOOR BROKEN','#f0c890')}
HITX.shld=(z,d,head,kb,hx,hy,q)=>{
 if(!(z.dr>0)||q)return null;if(xpl){breakDoor(z);return null}
 if(head||sgn(kb||1)!==-z.face||z.st==='wind'||z.atk>0||z.stun>.3)return null;
 z.dr-=d*(G().hv||1);z.kv+=kb/z.t.m*.4;S.wood(z);chips(hx,hy,2,-z.face);if(z.st==='idle')wake(z);
 if(z.dr<=0)breakDoor(z);else if(!run.drH){run.drH=1;say('THE DOOR STOPS MY BULLETS.',touchUI||!useMouse?'JUMP AND SHOOT THE HEAD.':'AIM FOR THE HEAD.')}
 return true};
HITX.ghost=(z,d)=>(z.sol||0)<.45?true:null;
HITX.stalk=(z,d,head,kb,hx,hy,q)=>{z.sl=Math.min(.72,(z.sl||0)+d*.035);z.flash=.05;z.kv+=kb/z.t.m*.6;if(!q){puff(hx,hy,2,sgn(kb||1),spoOf(z));S.hit(z)}return true};
HITX.heart=(z,d,head,kb,hx,hy,q)=>{const o=z.st==='open';if(!o&&!q){sparksG(hx,hy);if(Math.random()<.3)pop(z.x,z.y-z.h-4,'CLOSED','#b8a8d0')}z.kv=0;return o?d*1.15:d*.3};
HITX.egg=(z,d)=>{z.kv=0;return d};HITX.tent=(z,d)=>{z.kv=0;return d};
HITX.gold=(z,d,head,kb,hx,hy)=>{drop('cash',hx,hy,{v:3});return null};
const sparksG=(x,y)=>{for(let i=0;i<3;i++)PT.push({x,y,vx:rnd(-50,50),vy:rnd(-70,0),life:.4,c:'#a88ac8',s:2,g:300})};
// bosses only take real damage in the moment their trick is beaten
const bossPop=(z,s,c)=>{if(T-(z.imT||-9)>.55){z.imT=T;pop(z.x,z.y-z.h-6,s,c)}};
HITX.boss=(z,d,head,kb,hx,hy,q)=>{if(z.st==='tired')return d*1.5;if(q)return d*.7;sparks(hx,hy,2);bossPop(z,'TOUGH','#c8c0b0');if(!z.hn){z.hn=1;say('HIS HIDE IS THICK. MAKE HIM RUN INTO THE WALL.','THEN SHOOT HIM WHILE HE IS DAZED.')}return d*(head?.6:.4)};
HITX.bteddy=(z,d,head,kb,hx,hy,q)=>{z.kv*=.3;if(z.st==='zzz')return d*1.4;if(z.st==='tired')return d*.8;for(let i=0;i<2;i++)PT.push({x:hx,y:hy,vx:rnd(-50,50),vy:rnd(-60,0),life:.6,c:pick(STUFF),s:2,g:160});bossPop(z,'STUFFING','#d8d0bd');return d*.14};
HITX.queen=(z,d)=>{z.kv=0;if(z.st==='open'||z.st==='spit')return d;bossPop(z,'CLOSED','#c8b0e0');return d*.14};
// ---- brains ----
Object.assign(BR,{
 ghost(z,dt,dx,adx,reach,vOK){
  z.oy=Math.sin(z.it*2.3)*1.6-3.2;
  if(z.st==='roar'){z.tm-=dt;z.al=Math.min(.95,z.al+dt*2.6);z.sol=0;if(z.tm<=0)z.st='chase';return true}
  if(z.st==='idle'){if(!P.dead&&adx<130&&state==='play'){z.st='roar';z.tm=.8;S.wail(z)}z.al=.14;return true}
  const L=lightOn(z)||z.burn>0;z.sol=clamp((z.sol||0)+(L?1.9:-.9)*dt,0,1);z.al=.2+.8*z.sol;
  if(!run.ghH){run.ghH=1;say('BULLETS GO RIGHT THROUGH IT!','KEEP MY LIGHT ON IT UNTIL IT IS SOLID.')}
  if(z.stun>0||z.atk>0){halt(z,dt);return true}
  if(z.st==='wind'){halt(z,dt);z.tm-=dt;if(z.tm<=0){z.st='chase';strike(z,1,dx,adx,reach+4)}return true}
  z.face=sgn(dx);if(adx>reach-3)go(z,z.face,P.dead?.3:L?.45:1.45,dt);else{halt(z,dt);if(z.cool<=0&&vOK){z.st='wind';z.tm=z.tw=z.t.wind;S.shade(z)}}
  if(adx<130&&Math.random()<dt*.22){if(room)room.dip=1,room.lt=.7;else if(cur.boT<=0||!cur.boT)cur.boT=.9}
  if(Math.random()<dt*9)PT.push({x:z.x+rnd(-5,5),y:z.y-rnd(2,z.h),vx:-z.face*rnd(4,16),vy:rnd(-14,4),life:.7,c:'#aebcd0',a:.22,s:3});
  return true},
 tent(z,dt,dx,adx,reach,vOK){
  if(z.st==='sink'){z.tm-=dt;if(z.tm<=0)z.dead=true;return true}
  z.life-=dt;if(z.life<=0&&z.atk<=0&&z.st!=='wind'){z.st='sink';z.tm=z.tw=.4;S.squish(z);return true}
  if(z.atk>0||z.stun>0)return true;z.face=sgn(dx);
  if(z.st==='wind'){z.tm-=dt;if(z.tm<=0){z.st='chase';z.atk=z.atm=.26;z.cool=z.t.cool;S.squish(z);if(adx<reach+3&&P.y>z.y-z.h&&!P.dead)hurtP(z.dm,sgn(dx))}return true}
  z.st='chase';if(adx<reach&&z.cool<=0&&vOK){z.st='wind';z.tm=z.tw=z.t.wind}
  return true},
 egg(z,dt,dx,adx){
  if(z.st==='wind'){z.tm-=dt;if(Math.random()<dt*8)S.squish(z);if(z.tm<=0)hatch(z);return true}
  z.st='idle';if(!P.dead&&state==='play'&&(adx<(z.wr||34)&&P.y>FY-20||run.nz>.85)){z.st='wind';z.tm=z.tw=rnd(1,1.5);z.it=0}
  return true},
 heart(z,dt,dx,adx){
  z.oy=-2.5;z.x=z.hx0;z.bt=(z.bt||0)-dt;
  if(z.bt<=0){z.bt=clamp(.5+.9*z.hp/z.mhp,.5,1.4);if(adx<230)S.hbeat(z);z.pu=.18}z.pu=Math.max(0,(z.pu||0)-dt);
  if(z.st==='idle'){z.ot=(z.ot==null?1.2:z.ot)-dt;if(z.ot<=0&&adx<210&&!P.dead){z.st='open';z.tm=z.tw=2.6;S.squish(z);if(!run.htH){run.htH=1;say('THAT IS WHAT KEEPS THE EXIT SHUT.','SHOOT IT WHILE IT IS OPEN.')}
    if(Z.filter(q=>!q.dead&&q.ch===z).length<2){const n=1+(Math.random()<deepU(cur.f)*.6?1:0);for(let i=0;i<n;i++){const q=mkZ('rat',z.x+rnd(-8,8),true,{ch:z,cm:.4});q.y=FY-24;q.vy=-60;q.kv=sgn(dx)*rnd(30,80)}}}}
  else{z.st='open';z.tm-=dt;if(z.tm<=0){z.st='idle';z.ot=rnd(1.3,2)}}
  return true},
 gold(z,dt,dx,adx){
  if(z.st==='idle'){if(adx<150&&state==='play')z.st='chase';return true}
  z.life=(z.life==null?8:z.life)-dt;if(z.stun>0)return true;
  const e=z.gx<z.x?-1:1;z.face=e;go(z,e,adx<60?1.15:.92,dt);if(Math.random()<dt*2.4)drop('cash',z.x,z.y-10,{v:2,vx:-e*20,vy:-60});
  if(Math.abs(z.x-z.gx)<8||z.life<=0){z.dead=true;S.door(z);dust(z.x,FY,8);say('IT GOT AWAY...')}
  return true},
 stalk(z,dt,dx,adx,reach,vOK){
  if(z.st==='roar'){z.tm-=dt;z.al=1;if(z.tm<=0)z.st='chase';return true}
  z.sl=Math.max(0,(z.sl||0)-dt*.2);if(z.atk>0){halt(z,dt);return true}
  if(z.st==='wind'){halt(z,dt);z.tm-=dt;if(z.tm<=0){z.st='chase';slam(z,dx,adx,4)}return true}
  z.face=sgn(dx);const q=z.ph;if(adx>reach-4)go(z,z.face,(1-z.sl)*(adx>VW*.8?2.5:adx>VW*.42?1.4:1),dt);else{halt(z,dt);if(z.cool<=0&&vOK){z.st='wind';z.tm=z.tw=z.t.wind}}
  if(Math.floor(q*2)!==Math.floor(z.ph*2)){shake(Math.max(1,5-adx/40));S.thud(z)}
  return true},
 bteddy(z,dt,dx,adx){return updButtons(z,dt,dx,adx)},queen(z,dt,dx,adx){return updQueen(z,dt,dx,adx)},
});
function hatch(z){z.dead=true;z.hat=1;S.squish(z);S.squeak(z);puff(z.x,FY-6,7,1,NST,1);puff(z.x,FY-6,6,-1,NST);CP.push({at:zAt(z.g,z.v),g:z.g,an:'die',t:0,d:.4,x:z.x,y:z.y,oy:z.oy,fl:z.face<0,vx:0,cs:NST,w:9,z:.7});const n=2+(Math.random()<.2?1:0);for(let i=0;i<n;i++){const q=mkZ('rat',z.x+rnd(-5,5),true,{cm:.5});q.vy=-90;q.y=FY-5;q.kv=rnd(-50,50)}if(z.cl)cur.egF=(cur.egF||0)+1}
// ---- tentacles announce themselves for a moment ----
const WRN=[];FXA.push(WRN);
const tentAt=(x,o)=>WRN.push({x:clamp(x,W0+12,W1-12),t:.75,o});
function updWRN(dt){for(let i=WRN.length-1;i>=0;i--){const w=WRN[i];w.t-=dt;if(Math.random()<dt*26)PT.push({x:w.x+rnd(-7,7),y:FY-1,vx:rnd(-14,14),vy:rnd(-60,-20),life:rnd(.3,.6),c:pick(['#6a4a8c','#4a3468','#8a7f72']),s:ri(1,3),g:220});
  if(w.t<=0){WRN.splice(i,1);mkZ('tent',w.x,true,w.o);S.squish(w);S.smash(w);shake(4);dust(w.x,FY,8);if(Math.abs(P.x-w.x)<10&&P.y>FY-20)hurtP(9,sgn(P.x-w.x))}}}
// ---- building 4: the toys sleep while the music plays ----
const TOYS=new Set(['mann','doll','teddy','pupp']),LULL=[659,784,1047,988,784,880,659,0,587,698,880,784,659,698,523,0];
let lulT=0,lulI=0;
const canSleep=z=>!z.dead&&TOYS.has(z.g)&&!z.t.boss&&z.type!=='stalk';
function sleepAll(){for(const z of Z)if(canSleep(z)){if(z.st==='drop')continue;z.slp=1;z.vx=0;z.atk=0;if(z.st!=='ceil')z.st='idle'}}
function updLull(dt){
 const fl=cur;if(!(fl.lul>0))return;if(!room||fl.lul>3)fl.lul-=dt*(room?.35:1);
 lulT-=dt;if(lulT<=0){const k=fl.lul<6?1+(6-fl.lul)*.17:1,n=LULL[lulI++%16];lulT=.36*k;if(n)S.note(n*(1-(k-1)*.05),room?.4:1)}
 if(fl.lul<=0&&!room){fl.lul=0;S.creak();shake(4);banner('THE MUSIC STOPPED','THEY ARE AWAKE','#ff6a9a',1);S.giggle();let i=0;for(const z of Z)if(z.slp){z.slp=0;if(z.fk)continue;wake(z);z.stun=.15+.12*(i++%5)}if(!run.luH){run.luH=1;say('THE TOYS! FIND A MUSIC BOX!')}}}
function windBox(it){it.n=(it.n||0)+1;const g=[17,11,8,6][Math.min(3,it.n-1)];cur.lul=Math.min(26,Math.max(0,cur.lul||0)+g);sleepAll();S.win();lulI=0;lulT=.3;
 if(it.n===1){run.obj++;pay(it.x,14+depth(cur.f),{l:['ammo']});banner('MUSIC BOX WOUND UP','THE TOYS ARE FALLING ASLEEP','#ffb0dc',1)}else pop(it.x,FY-40,'+'+g+' S','#ffb0dc');
 if(it.n>3){it.used=1;S.crack(it);say('THE SPRING SNAPPED. THAT WAS THE LAST TIME.')}}
// MR. BUTTONS: a patchwork bear. Wind a music box and he nods off with his belly open
function updButtons(z,dt,dx,adx){
 const t=z.t,en=z.hp<z.mhp*.5;if(z.st==='idle')return false;
 if(en&&!z.enr){z.enr=1;S.roar(z);shake(9);pop(z.x,z.y-z.h-8,'HE IS FURIOUS!','#ff6a9a');for(let i=0;i<3;i++)sideSpawn('doll',i%2?1:-1,{cm:.5})}
 z.dT=(z.dT==null?8:z.dT)-dt;if(z.dT<=0&&z.st==='chase'){z.dT=en?7:10;if(aliveN()<7){S.giggle(z);for(let i=0;i<(en?3:2);i++)sideSpawn(Math.random()<.7?'doll':'rat',i%2?1:-1,{cm:.5})}}
 if(z.st==='zzz'){z.tm-=dt;if(Math.random()<dt*1.6)pop(z.x+rnd(-6,6),z.y-z.h,'Z','#ffd0ea');lulT-=dt;if(lulT<=0){lulT=.34;const n=LULL[lulI++%16];if(n)S.note(n)}if(z.tm<=0){z.st='roar';z.tm=.9;S.roar(z);shake(8);z.ct=en?1.2:2}return true}
 if(z.atk>0){halt(z,dt);return true}
 switch(z.st){
  case 'roar':z.tm-=dt;if(z.tm<=0){z.st='chase';z.ct=rnd(2,3.4)}return true;
  case 'prep':z.tm-=dt;if(z.tm<=0){z.st='charge';z.tm=1.25;z.hitP=0;S.roar(z);shake(4)}return true;
  case 'charge':charge(z,dt,en?158:132,'#b9ae98');if(z.st==='tired')z.tm=1.9;return true;
  case 'tired':z.tm-=dt;if(z.tm<=0)z.st='chase';return true;
  case 'wind':z.tm-=dt;if(z.tm<=0){z.st='chase';slam(z,dx,adx,10)}return true;
 }
 z.face=sgn(dx);z.ct-=dt;
 if(z.ct<=0&&adx>64){z.st='prep';z.tm=.85;z.ct=en?rnd(2.6,3.8):rnd(3.8,5.6);S.giggle(z);return true}
 if(adx>t.reach+t.w/2)go(z,z.face,en?1.35:1,dt);else{halt(z,dt);if(z.cool<=0){z.st='wind';z.tm=z.tw=t.wind}}
 return true}
function bossBox(it){const b=cur.ev.boss;it.cd=11;S.crank(it);if(b&&!b.dead&&b.st!=='idle'){b.st='zzz';b.tm=4.2;b.vx=0;b.atk=0;b.stun=0;lulI=0;lulT=0;S.win();pop(b.x,b.y-b.h-8,'HE IS ASLEEP! SHOOT THE BELLY!','#ffd76a');for(const z of Z)if(canSleep(z)){z.slp=1;z.wkT=4.6}}else S.note(784)}
// THE MOTHER: grown into the lobby wall. She can only be hurt while she is open
function updQueen(z,dt,dx,adx){
 const en=z.hp<z.mhp*.5;z.x=z.hx0;z.oy=-3;if(z.st==='idle')return false;
 if(en&&!z.enr){z.enr=1;z.st='roar';z.tm=1.3;S.roar(z);S.scream(z);shake(11);pop(z.x,z.y-z.h-8,'SHE IS SCREAMING!','#ff8a6a');for(let i=0;i<4;i++)sideSpawn(i%2?'run':'walk',1,{cm:.5})}
 z.face=1;if(z.atk>0)return true;
 if(z.st==='roar'){z.tm-=dt;if(z.tm<=0){z.st='chase';z.ct=1}return true}
 if(z.st==='wind'){z.tm-=dt;if(z.tm<=0){z.st='chase';z.atk=z.atm=.34;z.cool=1.6;shake(7);S.thud(z);if(adx<46)hurtP(z.dm,1),P.kx=240}return true}
 if(z.st==='open'){z.tm-=dt;if(z.tm<=0){z.st='chase';z.ct=en?1.1:1.8;S.squish(z)}return true}
 if(z.st==='spit'){z.tm-=dt;if(z.tm<z.tw*.5&&!z.sp1){z.sp1=1;const n=en?5:3;for(let i=0;i<n;i++)acid(z.x+18,z.y-34,P.x+(i-(n-1)/2)*40+P.vx*.3,P.y-(i%2?2:12),z.dm*.42);S.spit(z)}if(z.tm<=0){z.sp1=0;z.st='open';z.tm=en?2.6:3.4}return true}
 z.st='chase';if(adx<44&&z.cool<=0&&!P.dead){z.st='wind';z.tm=z.tw=.55;return true}
 z.ct-=dt;if(z.ct<=0){z.mvI=(z.mvI==null?-1:z.mvI)+1;const m=z.mvI%4;
  if(m===0||m===2){z.st='spit';z.tm=z.tw=1.1;z.sp1=0;S.groan(z)}
  else if(m===1){const n=en?3:2;for(let i=0;i<n;i++)tentAt(P.x+(i-(n-1)/2)*38+P.vx*.4+rnd(-6,6));S.roar(z);shake(4);z.st='open';z.tm=en?2.4:3}
  else{const n=en?3:2;for(let i=0;i<n;i++){const x=clamp(z.x+80+i*66+rnd(-14,14),CX0+90,CX1-30),q=mkZ('egg',x,false,{wr:70});q.y=CEIL+14;q.vy=0;}S.squish(z);sideSpawn(en?'run':'walk',1,{cm:.5});z.ct=en?2:2.8}}
 return true}
// ---- a building that falls asleep only for a while: boss music box ----
function updSlp(dt){for(const z of Z)if(z.slp&&z.wkT>0){z.wkT-=dt;if(z.wkT<=0){z.slp=0;wake(z)}}}
// ---- floors with a set piece ----
const WAVET=[['walk','run','walk','crawl'],['run','shld','rat','rat','walk'],['brute','run','run','shld','walk'],['run','brute','run','shld','rat']];
const waveType=w=>{if(Math.random()<.45){for(let i=0;i<6;i++){const t=ztype();if(DOORT.has(t)||t==='shade')return t}}let t=pick(WAVET[Math.min(3,w-1)]);if(SGI===3)t={run:'doll',crawl:'doll',brute:'teddy'}[t]||t;return t};
function wakeAll(){const ev=cur.ev;ev.up=1;run.nz=.4;run.hdC=6;S.horde();shake(9);banner('THEY WOKE UP','RUN OR FIGHT','#ff4a3a',1);let i=0;for(const z of Z)if(!z.dead&&z.qs){z.qs=0;z.wk=1;wake(z);z.tm=z.tw=.6+(i++%6)*.16}}
function stepOn(z){z.qs=0;wake(z);S.crunch(z);shake(2);pop(z.x,z.y-14,'CRUNCH','#ffab5a');cur.ev.wk=(cur.ev.wk||0)+1;run.nz=Math.min(1,run.nz+.3);run.nzT=.7}
const past=k=>cur.er?P.x>CX0+k:P.x<CX1-k;
function supply(x,l){for(const k of l)drop(k,clamp(x+rnd(-16,16),W0+14,W1-14),CEIL+4,{vx:rnd(-14,14),vy:0,v:12+depth(cur.f)});S.open(x);dust(x,CEIL+6,4)}
function updEvt(dt,fl,ev,ty,d,u){
 if(ty==='wave'){
  if(ev.st==='wait'&&past(190)){ev.st='on';ev.w=0;ev.n=u>.6?4:3;ev.br=2.4;ev.q=[];S.alarm();S.horde();shake(6);banner('THE HORDE',ev.n+' WAVES. NO WAY OUT.','#ff4a3a',1);for(const z of Z)if(z.st==='idle'||z.st==='down')wake(z)}
  if(ev.st==='on'){
   if(ev.br>0){if(ev.br>2.2&&ev.br-dt<=2.2)S.rsr();ev.br-=dt;if(ev.br<=0){ev.w++;const n=Math.round((3.5+d*.3+ev.w*(1.2+d*.08))*1.45*kpN());ev.q=[];for(let i=0;i<n;i++)ev.q.push([waveType(ev.w),Math.random()<.5?1:-1]);ev.t=.3;S.horde();banner('WAVE '+ev.w+' / '+ev.n,ev.w===ev.n?'THE LAST ONE':'','#ff6a4a',1)}}
   else{ev.t-=dt;if(ev.q.length&&ev.t<=0&&(ev.t<-6||actN()<8+d*.3)){ev.t=rnd(.2,.6);const q=ev.q.shift();sideSpawn(q[0],q[1],{hs:.65,cm:.48})}
    if(!ev.q.length&&!aliveN()&&!fl.doors.some(q=>q.pend)){if(ev.w>=ev.n){ev.st='done';mis('horde');S.win();banner('HORDE BEATEN','THE EXIT IS OPEN','#7ae08a',1);big(P.x);reward(P.x,26+d*2,true,true)}else{ev.br=4.2;S.pick();banner('WAVE CLEARED','GRAB THE SUPPLIES','#7ae08a',1);supply(P.x+P.face*24,['ammo',ev.w%2?'cash':'med',Math.random()<.5?'flare':'ammo'])}}}}
 }else if(ty==='chase'){
  if(!ev.st&&past(150)){ev.st='on';ev.on2=1;const x=fl.er?CX0+10:CX1-10,z=mkZ('stalk',x,false);z.st='roar';z.tm=1.1;z.face=fl.er?1:-1;ev.bz=z;z.sp=55+Math.min(12,d*.5);S.smash(z);S.roar(z);shake(13);smoke(x,FY-24,18,'#6e665c',.6);chips(x,FY-20,22,z.face);banner('RUN!','IT CANNOT BE KILLED','#ff4a3a',1);say('SHOOTING ONLY SLOWS IT DOWN. RUN FOR THE STAIRS!')}
 }else if(ty==='quiet'){if(!ev.said&&past(60)){ev.said=1;say('THEY ARE ALL ASLEEP. DON\'T STEP ON THEM.','NO SHOOTING. JUMP OVER THEM.')}}
 else if(NOOBJ.has(ty))RACE[ty](dt,fl,ev,d);
 else if(ty==='arm'&&ev.on)return;
 // the nest: the core holds the exit shut
 if(fl.hts&&fl.hts.length&&!fl.htD&&!Z.some(z=>!z.dead&&z.type==='heart')&&!room){fl.htD=1;S.smash();S.win();shake(7);banner('THE CORE WENT DARK','THE EXIT IS OPENING','#7ae08a',1)}
 if(fl.egx!=null&&!fl.egD&&!room){const e=Z.filter(z=>!z.dead&&z.cl).length;if(!e){fl.egD=1;if(!fl.egF){run.obj++;pay(fl.egx,16+d,{l:['ammo']});S.power();banner('EGG CLUTCH DESTROYED','NOT ONE OF THEM HATCHED','#7ae08a',1)}}}
}
// ---- more things that jump out ----
const inter=(k,x)=>cur.inter.find(i=>i.k===k&&Math.abs(i.x-x)<4);
const SUR2={
 phone(s,x){const it=inter('phone',x);if(!it)return;it.rg=1;it.rt=8;it.pt=0;if(!run.phH){run.phH=1;say('A PHONE IS RINGING. THEY CAN HEAR IT TOO.')}},
 jackz(s,x,d,u,dir,later){const it=inter('jack',x);S.crank(x);lulI=0;for(let i=0;i<7;i++)S.note(LULL[i]||523,.8,i*.135);later(1.05,()=>{if(it)it.used=1;S.boing(x);S.ambush(x);shake(7);hurtFx=Math.max(hurtFx,.5);pop(x,40,'BOO!','#ff4a3a');if(Math.random()<.35){pay(x,16+d*2,{l:['ammo','flare']});say('HA. VERY FUNNY.')}else{P.kx=dir*170;const n=2+(u>.5?1:0);for(let i=0;i<n;i++){const z=mkZ('doll',x+rnd(-6,6),true);z.kv=dir*rnd(40,90);z.cool=.5}S.giggle(x)}})},
 lampz(s,x,d,u,dir,later){S.creak(x);S.zap(x);s.sp=1;later(.75,()=>{s.l.on=false;s.l.a=0;s.sp=0;s.fall=1;s.y=6;s.vy=0;S.open(x);later(.52,()=>{s.fall=0;S.glass(x);S.thud(x);shake(6);for(let i=0;i<18;i++)PT.push({x:x+rnd(-9,9),y:FY-3,vx:rnd(-90,90),vy:rnd(-130,-20),life:rnd(.5,1.1),c:pick(['#e8e0c8','#4a525a','#ffd27a']),s:ri(1,3),g:480,bnc:1});if(Math.abs(P.x-x)<13)hurtP(12,dir);alertZ(x,200)})})},
 ratz(s,x,d,u,dir){S.squeak(x);S.crack(x);dust(x,FY,10);pop(x,44,'!!','#ff4a3a');const n=4+Math.round(u*3);for(let i=0;i<n;i++){const z=mkZ('rat',x+rnd(-10,10),true);z.y=i%2?FY:CEIL+18;z.kv=rnd(-60,60);z.cool=.4+i*.1}},
 ghostz(s,x,d,u,dir,later){cur.boT=2.4;S.pdown();later(.5,()=>{const z=mkZ('ghost',P.x-dir*rnd(66,84),false);z.st='roar';z.tm=1;z.face=sgn(P.x-z.x);S.wail(z);shake(5);hurtFx=Math.max(hurtFx,.4)})},
 gold(s,x){const e=cur.er?1:-1,ds=cur.doors.map(q=>q.x+11).filter(q=>(q-x)*e>150),g=ds.length?ds[ds.length-1]:e>0?CX1-14:CX0+14,z=mkZ('gold',clamp(x+e*70,CX0+20,CX1-20),true);z.gx=e>0?Math.max(...ds,CX0)||g:Math.min(...ds,CX1)||g;z.st='chase';S.cash();S.groan(z);pop(z.x,z.y-z.h-8,'$$$','#ffd76a');if(!run.gdH){run.gdH=1;say('THAT ONE IS STUFFED WITH CASH. GET IT!')}},
 floorz(s,x,d,u,dir){S.smash(x);shake(5);const n=2+(u>.5?1:0);for(let i=0;i<n;i++){const q=clamp(P.x+(i%2?1:-1)*rnd(24,58),CX0+14,CX1-14),z=mkZ('crawl',q,false);z.st='rise';z.tm=z.tw=.8+i*.2;z.face=sgn(P.x-q);chips(q,FY-2,9,rnd(-1,1));dust(q,FY,8)}S.rise(x);pop(P.x,40,'!!','#ff4a3a')},
 tentz(s,x,d,u){S.creak(x);shake(3);const n=2+(u>.5?1:0);for(let i=0;i<n;i++)tentAt(P.x+(i-(n-1)/2)*42+P.vx*.35);say('THE FLOOR IS MOVING!')},
};
function answer(it){it.used=1;it.rg=0;S.click();const q=Math.random(),d=depth(cur.f);
 if(q<.38){say('"...HE IS RIGHT BEHIND YOU."');it.cb=.9;it.cf=()=>{S.wail();if(SGI===1||SGI===3){const z=mkZ('ghost',P.x-P.face*62,false);z.st='roar';z.tm=.8}else{sideSpawn('run',-P.face);sideSpawn('run',-P.face)}}}
 else if(q<.72){say('"LOOK UP. I LEFT IT FOR YOU."');it.cb=.9;it.cf=()=>{supply(it.x,['ammo','med','flare','cash']);pay(it.x,18+d*2)}}
 else{say('"DON\'T GO DOWN. SHE IS WAITING."');it.cb=.7;it.cf=()=>{pay(it.x,14+d*1.5)}}}
function updPhones(dt){for(const it of cur.inter){if(it.cb>0&&(it.cb-=dt)<=0)it.cf();if(it.k!=='phone'||!it.rg)continue;it.rt-=dt;it.pt-=dt;if(it.pt<=0){it.pt=1.7;S.phone(it);alertZ(it.x,170)}
  if(it.rt<=0){it.rg=0;it.used=1;say('IT STOPPED RINGING. THEY ARE COMING.');for(let i=0;i<3;i++)sideSpawn(hType(),i%2?1:-1)}}}
// ---- rooms ----
const shutRoom=(rm,s)=>{rm.shut=1;S.smash();shake(8);if(s)say(s);pop(rm.dc,FY-52,'LOCKED','#ff4a3a')};
const openRoom=rm=>{rm.shut=0;rm.lamp.on=true;rm.red=0;S.win();say('THE DOOR IS OPEN AGAIN.')};
function ghostOut(rm,x,o){const z=mkZ('ghost',x,false,o);z.st='roar';z.tm=1.1;z.face=sgn(P.x-x);z.al=.1;S.wail(z);S.ambush(z);shake(10);hurtFx=Math.max(hurtFx,.6);return z}
function updRoom2(dt){const rm=room,ev=rm.ev,d=depth(cur.f),lg=touchUI?.8:1;
 // three rounds behind a locked door
 if(ev.k==='rw'){
  if(!ev.st&&!P.dead&&(Math.abs(P.x-rm.dc)>42||rm.t>5)){ev.st=1;ev.w=0;ev.n=d>12?3:2+(Math.random()<.5?1:0);ev.br=1.5;ev.q=[];rm.red=1;shutRoom(rm,'ITS AN AMBUSH!');S.alarm()}
  if(ev.st===1){if(ev.br>0){if(ev.br>2.2&&ev.br-dt<=2.2)S.rsr();ev.br-=dt;if(ev.br<=0){ev.w++;const n=Math.round(2+d*.16+ev.w);for(let i=0;i<n;i++)ev.q.push(waveType(ev.w));ev.t=.2;S.horde();banner('WAVE '+ev.w+' / '+ev.n,'','#ff6a4a',1)}}
   else{ev.t-=dt;if(ev.q.length&&ev.t<=0&&aliveN()<4+d*.14){ev.t=rnd(.4,.9)/lg;const w=rm.wins.length&&Math.random()<.35?rm.wins[0]:null,ty=ev.q.shift();if(w){const x=w.x+w.w/2,z=mkZ(ty,x,true,{cm:.7});if(!w.brk){w.brk=1;w.pn=null;w.hole?S.crunch(x):S.glass(x)}z.y=TPM+w.y+w.h;z.vy=-50;z.kv=sgn(P.x-x)*50}else{const z=roomSpawn(ty==='shade'?'run':ty);z.cm=.7}}
    if(!ev.q.length&&!aliveN()){if(ev.w>=ev.n){ev.st=2;ev.k='done';openRoom(rm);big(P.x);const c=rm.inter.find(i=>i.k==='chest');if(c)c.lk=0;else big(P.x)}else{ev.br=2.4;S.pick();supply(P.x,['ammo'])}}}}
 }
 // the bear moves whenever you are not looking
 const b=rm.bear;if(b&&!b.done&&!P.dead){const see=(b.x-P.x)*P.face>0&&rm.la>.45||Math.abs(b.x-P.x)<4,ad=Math.abs(b.x-P.x);b.t+=dt;b.nl=see?0:b.nl+dt;
  if(b.nl>.5&&ad>40){b.nl=-.7;b.p++;const s=sgn(P.x-b.x);b.x+=s*Math.min(ad-26,rnd(30,48));b.k=Math.min(3,b.p+1);S.giggle(b);if(b.p===1)say('DID THAT BEAR JUST MOVE?');else if(b.p===2)say('OK. NO. NO NO NO.')}
  if(b.t>4&&b.p===0&&Math.random()<dt*.5){rm.dip=1;rm.lt=.6;b.nl=.6}
  if(b.p>=3||ad<30&&b.p>0||ad<17||b.t>17){b.done=1;b.go=1;rm.lamp.on=false;S.pdown();if(!rm.shut)shutRoom(rm)}}
 if(b&&b.go>0){b.go-=dt;if(b.go<=0){b.out=1;LX.push({x:b.x,y:FY-16,r:90,t:0,d:.35,c:[.6,.75,1],i:4});for(let i=0;i<34;i++)PT.push({x:b.x+rnd(-4,4),y:FY-rnd(4,22),vx:rnd(-110,110),vy:rnd(-160,-20),life:rnd(.6,1.4),c:pick(STUFF),s:ri(2,4),g:180});
   const z=ghostOut(rm,b.x);if(d>9)z.mhp=z.hp*=1.3;z.onK=()=>{rm.gK=(rm.gK||0)+1};b.gh=1;say('IT CAME OUT OF THE BEAR!');b.lt=2.2}}
 if(b&&b.lt>0&&(b.lt-=dt)<=0){rm.lamp.on=true}
 if(b&&b.gh&&rm.gK){b.gh=0;openRoom(rm);big(b.x)}
 // something climbs out of the television
 const g=rm.tvG;if(g){g.t+=dt;if(!g.s&&g.t>1.1){g.s=1;S.ring(g);for(const q of rm.glow)if(q.k==='tv')q.on=1;say('THE TV TURNED ITSELF ON.')}if(g.s===1&&(g.t>3.4||g.t>2&&Math.abs(P.x-g.x)<40)){g.s=2;rm.lamp.on=false;S.pdown();shutRoom(rm);const n=d>13?2:1;for(let i=0;i<n;i++)ghostOut(rm,g.x+i*20).onK=()=>{g.k=(g.k||0)+1};g.n=n;g.l=2.6}
  if(g.l>0&&(g.l-=dt)<=0)rm.lamp.on=true;if(g.s===2&&g.k>=g.n){g.s=3;openRoom(rm);big(g.x)}}
 // a music box plays inside the crib
 const c=rm.crib;if(c){c.ct=(c.ct||0)-dt;if(!c.dn&&c.ct<=0){c.ct=1.7;c.n=(c.n|0)+1;for(let i=0;i<3;i++)S.note((LULL[(c.n*3+i)%16]||523)*.5,.5,i*.2);if(c.n%2)snd('giggle',c,{v:.5,r:1.1})}if(!c.dn&&Math.abs(P.x-c.x)<30&&!P.dead){c.dn=1;S.giggle(c);S.ambush(c);shake(6);pop(c.x,FY-34,'!!','#ff4a3a');const n=3+(d>16?1:0);for(let i=0;i<n;i++){const z=mkZ('doll',c.x+rnd(-8,8),true);z.y=FY-14;z.vy=-120;z.kv=sgn(P.x-c.x)*rnd(20,90);z.cool=.4+i*.2}}}
 if(rm.ratT>0&&(rm.ratT-=dt)<=0){S.squeak();S.crack();for(let i=0;i<6+(d/4|0);i++){const z=mkZ('rat',i%2?rm.x0+10:rm.x1-10,true);z.cool=.3+i*.1;z.y=FY-rnd(0,40)}say('RATS! SO MANY RATS!')}
}
