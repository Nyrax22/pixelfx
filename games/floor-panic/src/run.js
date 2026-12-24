// ================= flow & events =================
let BN=null,SUBS=[],subCur=null,near=null,ST=null,uiP=null,SUPD=null,pState='play',deadT=0,slowT=0,lightT=8,thunderT=0,beatT=0,alarmT=0,fireT=0,shopT=0,shopK='shop',shopTab=0,selS=0;
function say(...l){if(P&&P.dead||onT())return;for(const s of l)if(SUBS.length<5)SUBS.push(s)}
function banner(big,sub='',col='#e8e6df',small=0){if(onT())return;BN={t:0,big,sub,col,small};S.banner()}
function setState(s){if(s!==state)stAt=performance.now();state=s;gp(s==='play'||s==='stairs')}
function setStage(i){SGI=i;SG=STG[i];TOP=SG.fl}
const PERKS=[
 {id:'dmg',n:'HOLLOW POINTS',d:'+25% DAMAGE',ic:'k_dmg',max:4},
 {id:'rof',n:'TRIGGER HAPPY',d:'+20% FIRE RATE',ic:'k_rof',max:3},
 {id:'rel',n:'SPEED LOADER',d:'RELOAD 30% FASTER',ic:'k_rel',max:2},
 {id:'mag',n:'BIG MAGS',d:'+40% MAGAZINE SIZE',ic:'k_mag',max:2},
 {id:'hp',n:'TOUGH BODY',d:'INFECTION SPREADS 25% SLOWER',ic:'b_mask',max:3},
 {id:'spd',n:'LIGHT FEET',d:'MOVE 15% FASTER',ic:'k_spd',max:2},
 {id:'dj',n:'DOUBLE JUMP',d:'JUMP AGAIN IN MIDAIR',ic:'k_dj',max:1},
 {id:'ls',n:'CLEAN KILLS',d:'HEADSHOT KILLS CURE 5%',ic:'k_ls',max:1},
 {id:'greed',n:'GREED',d:'+50% CASH DROPS',ic:'k_greed',max:2},
 {id:'crit',n:'MARKSMAN',d:'HEADSHOTS DEAL X3',ic:'k_crit',max:1},
 {id:'pierce',n:'PIERCING',d:'BULLETS PIERCE +1 ZOMBIE',ic:'k_pierce',max:2},
 {id:'regen',n:'ANTIBODIES',d:'INFECTION FADES OUT OF COMBAT',ic:'k_regen',max:2},
];
const objFloor=f=>{const t=run.plan[f];return f>1&&t!=='shop'&&t!=='boss'&&!NOOBJ.has(t)&&(t!=='fire'||SGI===1)&&(t!=='chase'||SGI!==0&&SGI!==4)};// storeys with something to look after
function mkRun(si,td){setStage(si);const r=run={seed:(Math.random()*1e9)>>>0,si,f:TOP,deep:TOP,t:0,kills:0,heads:0,cash:0,earned:0,revived:false,spT:5,sbag:[],hbag:[],rbag:[],obj:0,objT:0,nb:[],cb:0,cbT:0,cg:0,cgT:0,rooms:0,nz:0,nzT:0,nzW:0,hdC:0,hq:[],hqT:0};if(td!=null)tdSeed(r,td);r.plan=makePlan(td!=null?rng(r.seed):Math.random);for(let f=2;f<=TOP;f++)if(objFloor(f))r.objT++;
 FLR.clear();FLU=[];ST=null;uiP=null;SUPD=null;ts=1;slowT=0;TRN=null;RIDE=null;room=null;cur=null;shopTab=0;BN=null;SUBS.length=0;subCur=null}
// A run starts with one pistol and the same few dollars every time; everything else is bought or found on the way down.
// keep: straight on from a building you just cleared. The guns come along, the money does not
function newRun(si,keep,td){
 const o=keep&&P&&run?{own:P.own,pk:P.pk,vest:P.vest,sil:P.sil,dmgUp:P.dmgUp,mhp:P.mhp,fl:Math.max(3,P.fl),med:Math.max(1,P.med),ax:Math.max(3,P.ax),g:P.g}:null;
 {const dg=o&&run.dog;mkRun(si,td);P=mkP();if(dg)run.dog=Object.assign(dg,{fl:null,m:'',z:null,p:null})}run.cash=SG.cash;run.mz=SV.st[si].m|0;
 if(o){Object.assign(P,o);P.hp=P.mhp;refill(.5);for(const g in P.own)P.own[g].m=magOf(g)}
 else{P.fl=[2,5,3,3,3][si];P.med=(si?2:1)+(run.mz>1?1:0)}
 if(td!=null)tdKit();P.fl=Math.min(8,P.fl+lab('fire'));if(tutOn())startTut();
 run.kit=!!o;run.kp=o?kitPow():0;enterFloor(TOP);if(run.kp)TOA.push({t:-2,h:'THREAT '+kpI()+' / 5',b:'THEY ARE READY FOR YOUR GEAR',c:'#ff8a5a',r:kpS()+'%'});
 ST={ph:1,s:80,fade:1};updStairs(0);snapCam();setState('stairs');
}
// ---- what you bring along makes you strong, so the next building is ready for it: more of them, tougher, the strange ones sooner. And it pays better ----
// a gun counts by its price, the second best half as much and so on; then perks, mods, vests, the dog. A fresh start is 0, a pistol and a rifle about .9, a bag full of everything 2.6
function kitPow(){let s=0,k=.5;for(const p of GO.map(g=>P.own[g]&&GUNS[g].price||0).sort((a,b)=>b-a)){s+=p/360*k;k*=.5}return Math.min(2.6,.45+.75*(s+Object.values(P.pk).reduce((a,b)=>a+b,0)*.1+P.dmgUp*.1+P.vest*.08+(P.sil?.1:0)+(run.dog?.1:0)))}
const kpHp=()=>1+KPH*(run.kp||0),kpN=()=>1+KPN*(run.kp||0),kpI=(k=run.kp)=>clamp(Math.round(k*2),1,5),kpS=(k=run.kp)=>kpI(k)*20;// how tough, how many, the number the player sees, how many per cent more samples
const KPH=.27,KPN=.25;
// floors remember their zombies, loot and events, so the elevator can bring you back
function enterFloor(f,how){
 if(cur&&FLR.get(cur.f)===cur&&cur.vis){
  for(let i=Z.length-1;i>=0;i--)if(Z[i].type==='stalk'||Z[i].hd||Z[i].hrd||Z[i].pf)Z.splice(i,1);if(cur.type==='chase'&&cur.ev.st)cur.ev.st='done';cur.hd=0;
  if(cur.type==='fall'||cur.type==='stamp')cur.ev.dn=1;if(cur.pu)cur.pu.st=2;if(cur.rs&&cur.rs.st)cur.rs.st=3;cur.rdk=0;cur.vn=null;for(const l of cur.lamps)l.rx=0;
  if(room){room.st={};stash(room.st);room=null;setBounds();unstash(cur.st)}
  if(cur.type==='fire'&&cur.ev.t>0)cur.ev.out=1;
  for(const d of cur.doors){d.ot=0;d.op=0;d.pend=null}
  cur.st={};stash(cur.st);
 }
 if(cur&&cur.vis&&!cur.hn&&run.hN)run.hN--;
 cur=getFloor(f);run.f=f;room=null;setBounds();
 Z.length=PK.length=CP.length=FLA.length=0;clearFx();
 run.hq.length=0;run.nz=(run.nz||0)*.7;run.hdC=0;run.spT=4;P.gb=null;P.hid=P.fd=0;near=null;SUBS.length=0;subCur=null;cur.boT=0;cur.bo=0;P.mv=0;
 if(cur.gas&&!cur.gas.off&&cur.vis){Object.assign(cur.gas,{x:cur.er?CX0-60:CX1+60,t:0,wait:9,on:0,k:0})}
 for(let i=0;i<24;i++)updLamps(.05);
 if(cur.vis){unstash(cur.st);cur.st=null;floorIntro(cur,1)}else{cur.vis=1;spawnFloor(cur);if(run.tk)tdFloor(cur);floorIntro(cur);
  // the noise comes down the stairs with you
  if(run.nz>.5&&!['shop','quiet','boss','statue'].includes(cur.type)){let n=0;for(const z of Z)if(z.st==='idle'&&!z.qs&&!z.slp&&!CALM[z.br]&&!z.fk){wake(z);n++}if(n>2&&!run.nzD){run.nzD=1;say('THEY HEARD ME COMING.')}}}
 if(f<run.deep){run.deep=f;addSm(1);mis('floor');tdDeep()}
 const sv=SV.st[SGI];if(!sv.best||f<sv.best){sv.best=f;save()}
 if(how!=='elev')bankSm();
 if(how==='elev'||how==='lift'){P.x=cur.elx;P.y=FY;P.vx=P.vy=P.kx=0;P.onG=true;P.face=cur.er?1:-1;cur.elT=1.1;cur.eo=1;snapCam()}
}
function spawnFloor(fl){
 const d=depth(fl.f),u=deepU(fl.f),ty=fl.type;fl.zk=0;fl.res=0;if(ty==='shop')return;
 const mul={start:SGI>1?.6:.8,normal:1.05,perk:.9,lock:.4,surv:.5,fire:.7,sup:.6,elite:.6,hunt:.35,nest:.45,wave:.25,quiet:0,chase:.5,arm:.45,statue:0,hatch:.35,boss:SGI===1||SGI===4?0:.3,fall:.55,lift:.5,boil:.35,stamp:0}[ty];
 const n=Math.round((5+d*.55)*(mul==null?1:mul)*kpN()),eIn=fl.er?CX0:CX1,dir=fl.er?1:-1,span=CX1-CX0,at=()=>eIn+dir*(150+Math.random()*(span-190));
 if(ty==='start'&&SGI===0&&tutOn()){const z=mkZ('walk',eIn+dir*118,false);z.wan=0;z.face=dir}// the first one stands in plain sight with its back to you
 for(let i=0;i<n;i++){const t=ty==='start'&&SGI===0?'walk':ty==='boss'&&SGI===3?'doll':ztype(),z=mkZ(t,at(),false);if(SGI!==1&&(t==='walk'||t==='run')&&Math.random()<.1+u*.2&&ty!=='start'&&!(fl.lul>0)){z.st='down';z.wan=0;z.oy=rnd(0,4)}}
 const R2=rng(fl.sd+7),nc=ty==='fire'?7:ty==='chase'||ty==='fall'||ty==='stamp'?6:ty==='quiet'?5:2,L=(k,x,o)=>PK.push({k,x,y:FY,vx:0,vy:0,t:1,oy:R2()*3-1,...o});
 for(let i=0;i<nc;i++)L('cash',CX0+80+R2()*(span-160),{v:(6+(R2()*7|0))*(nc>4?2:1)});
 if(R2()<.4)L('ammo',CX0+100+R2()*(span-200));if(R2()<.2)L('med',CX0+100+R2()*(span-200));if(R2()<(SGI===1?.6:.25))L('flare',CX0+100+R2()*(span-200));
 if(ty==='elite')fl.ev.boss=mkZ('scream',eIn+dir*span*.72,false);
 if(ty==='hunt'){const m=Math.round((5+u*4)*kpN());for(let i=0;i<m;i++)mkZ('shade',eIn+dir*(190+i*(span-260)/m),false)}
 if(ty==='nest'){for(let i=0;i<4;i++){const z=mkZ('bloat',MID+(i-1.5)*62+rnd(-10,10),false);z.wan=0}for(let i=0;i<2;i++)mkZ('spit',at(),false)}
 // sleepers all over the floor: step over them, do not wake them
 if(ty==='quiet'){const m=11+Math.round(u*5);for(let i=0;i<m;i++){const x=eIn+dir*(96+(i+.2+Math.random()*.6)*(span-170)/m);if(Math.abs(x-MID)<16)continue;mkZ(Math.random()<.4?'run':'walk',x,false,{st:'down',qs:1,wr:7,wan:0,oy:rnd(0,3)})}}
 // shop-window dummies: they only move once you have walked past
 if(ty==='statue'){const m=Math.round((9+u*4)*kpN());for(let i=0;i<m;i++)mkZ('walk',eIn+dir*(140+(i+Math.random()*.5)*(span-200)/m),false,{fk:1,wan:0,al:1})}
 if(ty==='hatch'){const m=6+Math.round(u*5);for(let i=0;i<m;i++)mkZ('egg',eIn+dir*(130+(i+Math.random()*.7)*(span-210)/m),false)}
 if(ty==='boss'){const z=mkZ(SG.boss,CX0+(SGI===4?46:74),false);z.face=1;z.hx0=z.x;fl.ev.boss=z;fl.ev.done=false;if(SGI===2){dropTank(MID+90);dropTank(MID-90)}}
 if(fl.hts)for(const x of fl.hts){const z=mkZ('heart',x,false);z.hx0=x;z.hp=z.mhp=(34+d*1.6)*(1+P.dmgUp*.1)}
 if(fl.egx!=null)for(let i=0;i<3;i++)mkZ('egg',fl.egx+(i-1)*19,false,{cl:1,wr:58});
 if(fl.lul>0){if(ty==='wave'||ty==='arm')fl.lul=0;else sleepAll()}
 const R3=rng(fl.sd+11);
 if(fl.dz){const w=fl.dz.x1-fl.dz.x0,m=1+(R3()<.55?1:0)+(u>.5?1:0);for(let i=0;i<m;i++)lurker(fl.dz.x0+14+((i+.1+R3()*.8)/m)*(w-28),R3,d)}
 fl.res=NOOBJ.has(ty)||['boss','lock','surv','wave','quiet','chase','arm'].includes(ty)?0:Math.round((ty==='start'&&SGI===0?3:5+d*.6)*(ty==='fire'||ty==='start'&&SGI>1?.6:1)*kpN());
 puInit(fl);
}
const LINES=[
 {start:['THE CITY HAS FALLEN. EIGHT FLOORS TO THE STREET.','SOME DOORS ARE OPEN. PEOPLE MAY STILL BE ALIVE.'],shop:['A SAFE ROOM. SOMEBODY IS STILL SELLING THINGS.'],boss:['THE LOBBY. THE EXIT IS RIGHT THERE...']},
 {start:['THE LAST POWER PLANT WENT DARK LAST NIGHT.','THOSE SHADOWS... THEY STOP WHEN I LIGHT THEM UP.'],shop:['CANDLES AND A CASH REGISTER. A TRADER.'],boss:['IT IS TOO DARK IN HERE. FIND THE BREAKERS.']},
 {start:['BLOCK 13. THEY SEALED IT FROM THE OUTSIDE.','GREEN GAS IS SINKING FROM THE ROOF. KEEP MOVING.'],shop:['CLEAN AIR. AND A TRADER IN A MASK.'],boss:['THIS IS WHERE IT STARTED.']},
 {start:['EVERY RADIO IN TOWN PLAYS THE SAME MUSIC BOX.','THE TOYS SLEEP AS LONG AS IT PLAYS. TIPTOE.'],shop:['NO TOYS IN HERE. GOOD.'],boss:['THE BIGGEST BEAR I HAVE EVER SEEN.']},
 {start:['THIS IS WHERE IT GREW FROM. THE WALLS ARE WARM.','ITS CORE KEEPS THE EXIT SHUT. FIND IT.'],shop:['THE TRADER BURNED THIS ROOM CLEAN.'],boss:['THE WHOLE WALL IS LOOKING AT ME.']},
];
function floorIntro(fl,re){
 const ty=fl.type,nm=fl.f===TOP?'DAY '+(21+SGI)+'   '+SG.n:ty==='shop'?'SAFE ROOM':EVN[ty]||'';
 if(run.td!=null&&fl.f===TOP&&!re)banner(TDR[run.td].n,tdSay(),TDR[run.td].c,1);else banner(fl.f+'F',re?'YOU HAVE BEEN HERE':nm,ty==='shop'?'#7ae08a':'#e8e6df');if(re)return;
 const Lm=LINES[SGI][ty]||{perk:['A MILITARY SUPPLY CACHE. OPEN IT.'],lock:['A SECURITY PANEL IS BLINKING RED...'],surv:['SOMEONE IS SCREAMING FOR HELP.'],fire:['THIS FLOOR IS ON FIRE! RUN FOR THE STAIRS!'],sup:['SOMETHING CRASHED THROUGH THE CEILING.','A SUPPLY DROP! ITS BEACON IS STILL RUNNING.'],elite:['SOMETHING SCREAMS. IT CALLS THE OTHERS.','KILL IT FAST.'],hunt:['THEY ARE EVERYWHERE. DON\'T LOOK AWAY.','THE FUSE BOX WILL BURN THEM.'],nest:['FAT ONES. SLEEPING. DON\'T LET THEM GET CLOSE.'],wave:['TOO QUIET. I DON\'T LIKE THIS.'],arm:['A GUN RACK. TAKING ONE WILL SET OFF THE ALARM.'],statue:['SHOP DUMMIES. WHY ARE THEY ALL FACING ME?'],hatch:['EGGS EVERYWHERE. SHOOT THEM FROM FAR AWAY.'],fall:['THE FLOOR IS CRACKING. RUN! JUMP THE GAPS!'],lift:['THE STAIRS ARE BURIED. THE LIFT IS THE ONLY WAY.','THE SWITCH MUST BE AT THE OTHER END.'],boil:['THE BOILER IS ABOUT TO BLOW! SHUT THE THREE VALVES!'],stamp:['THE GROUND IS SHAKING...','HIDE IN A DOORWAY WHEN THEY COME.']}[ty];
 if(Lm)say(...Lm);
 if(ty==='normal'&&SGI===0&&fl.f===TOP-1)say('SOME OF THEM ARE ONLY LYING DOWN.');
}
function reward(x,cash,ammo,med){pay(x,cash,{l:[ammo&&'ammo',med&&'med'].filter(Boolean)})}
function canExit(){
 const ev=cur.ev,ty=cur.type;if(cur.hd||rushOn()||locked()||ty==='wave'&&ev.st==='on'||ty==='lift'||ty==='boil'&&(ev.st==='wait'||ev.st==='on')||cur.hts&&cur.hts.length&&!cur.htD)return false;return ty!=='boss'||!!ev.done}
function updEvent(dt){
 const fl=cur,ev=fl.ev,ty=fl.type,d=depth(fl.f),u=deepU(fl.f);
 const pace={start:2,normal:1,perk:1.3,sup:2.3,elite:1.6,fire:3,hunt:1.5,nest:1.6,statue:1.8,hatch:1.6}[ty];
 if(fl.dz&&!run.dzHint&&P.x>fl.dz.x0-120&&P.x<fl.dz.x1+120){run.dzHint=1;say('PITCH BLACK AHEAD. SOMETHING IS IN THERE...',flareHint())}
 {const sh=locked()||fl.hd||rushOn()||ty==='wave'&&ev.st==='on'||ty==='boil'&&ev.st==='on'?1:0;fl.sh=clamp((fl.sh||0)+(sh?dt*2.5:-dt*1.1),0,1);if(fl.mem==null)fl.mem=1;if(fl.htD)fl.mem=Math.max(0,fl.mem-dt*.9)}
 if(ev.al>0&&(ev.al-=dt)<=0){S.alarm();horde(.6)}
 // a limited number of latecomers; once they are gone the floor is clear
 updEvt(dt,fl,ev,ty,d,u);updRush(dt);updVn(dt);if(ty==='boss')updLast(dt);
 if(pace&&fl.res>0&&!P.dead&&!fl.hd&&!rushOn()&&!breached()&&!(fl.lul>0)){run.spT-=dt;if(run.spT<=0){run.spT=Math.max(1.5,4.8-d*.17)*pace*rnd(.7,1.2)/kpN();if(actN()<4+d*.35+(run.kp||0)){fl.res--;doorSpawn();if(fl.res>0&&Math.random()<.2+u*.25){fl.res--;doorSpawn()}}}}
 if(!fl.clr&&ty!=='boss'&&ty!=='shop'&&ty!=='wave'&&!NOOBJ.has(ty)&&!fl.hd&&!(fl.rs&&fl.rs.st<3)&&!breached()&&fl.zk>=4&&fl.res<=0&&!ev.on&&ev.st!=='on'&&!aliveN()){fl.clr=1;const c=8+Math.round(d*1.5);run.cash+=c;run.earned+=c;const p=fl.pu&&fl.pu.on&&!fl.pu.st?fl.pu:null;if(p)p.t+=20;S.win();banner('FLOOR CLEAR','+$'+c+(p?'   +20 SECONDS':''),'#7ae08a',1)}
 if(ty==='lock'||ty==='arm'){
  if(ty==='lock'&&!ev.on&&!ev.done&&(fl.er?P.x>MID-20:P.x<MID+20)){ev.on=true;ev.n=Math.round((12+d*.7)*(SGI===2?.75:1)*kpN());ev.k0=run.kills;ev.k=0;ev.sp=0;ev.t=.8;S.alarm();shake(6);banner('LOCKDOWN','KILL '+ev.n+' TO LIFT THE SHUTTERS','#ff4a3a',1)}
  if(ev.on){ev.sh=Math.min(1,(ev.sh||0)+dt*2.5);ev.k=run.kills-ev.k0;if(!cur.lul)cur.lul=0;ev.t-=dt;alarmT-=dt;if(alarmT<=0){alarmT=2.7;S.alarm(null,{v:.5})}
   if(ev.t<=0&&ev.sp<ev.n+4&&(ev.t<-6||actN()<(SGI===2?5+d*.2:6+d*.3))){ev.t=SGI===2?rnd(.65,1.2):rnd(.45,.95);ev.sp++;doorSpawn(null,30,320)}
   if(ev.k>=ev.n){ev.on=false;ev.done=true;S.win();banner('SHUTTERS UP','','#7ae08a',1);reward(P.x,30+d*3,true,true)}}
  else if(ev.done)ev.sh=Math.max(0,(ev.sh||0)-dt*.8);
 }else if(ty==='surv'){
  if(ev.st==='wait'&&Math.abs(P.x-MID)<230){ev.st='on';ev.n=Math.round(8+d*.5);ev.sp=0;ev.t=.6;say('"PLEASE! THEY\'RE BREAKING IN! HELP ME!"')}
  if(ev.st==='on'){
   ev.t-=dt;
   if(ev.t<=0&&ev.sp<ev.n){ev.t=rnd(.8,1.3);ev.sp++;const z=mkZ(doorType(),MID+(ev.sp%2?1:-1)*rnd(150,240),true);z.tg='bar'}
   if(ev.bhp<=0){ev.st='fail';ev.tt=0;S.zdie();say('TOO LATE...');mkZ('run',MID,true)}
   else if(ev.sp>=ev.n&&!Z.some(z=>!z.dead&&z.tg==='bar')){ev.st='done';ev.tt=0;S.perk();say('"THANK YOU! TAKE THIS. I CAN\'T SHOOT ANYWAY."');const g=newGun();if(g)drop('gun',MID,FY-14,{g,vx:-30,vy:-140});else reward(MID,60,true,false);drop('med',MID+8,FY-14,{vx:30,vy:-140})}
  }
  if(ev.st==='done'||ev.st==='fail')ev.tt+=dt;
 }else if(ty==='fire'&&!ev.out){
  ev.t+=dt;const dir=fl.er?1:-1,v=24+d*.5,stop=fl.er?CX1-26:CX0+26;
  if(ev.t>2.2){const px=ev.x;ev.x+=dir*v*dt;if(fl.er?ev.x>stop:ev.x<stop)ev.x=stop;const a=Math.floor(px/8),b=Math.floor(ev.x/8);if(a!==b)scorch(a*8,a*8+8)}
  const inF=fl.er?P.x<ev.x:P.x>ev.x;
  if(inF&&!P.dead&&ev.t>2.2){P.burnT-=dt;if(P.burnT<=0){P.burnT=.22;burnP(4);shake(1.5)}}
  for(const z of Z)if(!z.dead&&ev.t>2.2&&(fl.er?z.x<ev.x:z.x>ev.x))z.burn=1;
  if(ev.t>2.2)for(const t of fl.tanks)if(!t.gone&&(fl.er?t.x<ev.x:t.x>ev.x))hitTank(t,.3);
  if(ev.t>2.2&&Math.random()<dt*16)smoke(ev.x-dir*rnd(0,60),FY-rnd(40,84),1,'#262226',.5);
  if(ev.t>2.2&&Math.random()<dt*30)PT.push({x:ev.x-dir*rnd(0,30),y:FY-rnd(0,40),vx:rnd(-20,20)+dir*20,vy:rnd(-90,-40),life:rnd(.4,1),c:pick(['#ffb040','#ff7a20','#ffe08a']),s:2,add:1});
  fireT-=dt;if(fireT<=0&&ev.t>2.2){fireT=.45;S.fire()}
 }else if(ty==='elite'||ty==='boss'){
  const b=ev.boss;if(b&&!b.dead&&b.st==='idle'&&Math.abs(P.x-b.x)<(ty==='boss'?250:230))wake(b);
  if(ty==='boss'&&b&&b.st!=='idle'){if(!ev.said){ev.said=1;say(...[['THE BUILDING SUPER. HE GOT BITTEN TOO.'],['BULLETS GO RIGHT THROUGH IT!','PULL A BREAKER AND LURE IT INTO THE LIGHT.'],['PATIENT ZERO...','THE RED TANKS! SHOOT THEM NEXT TO IT.'],['BULLETS JUST HIT STUFFING.','WIND UP A MUSIC BOX! MAKE HIM SLEEP!'],['BULLETS BOUNCE OFF. WAIT UNTIL HER FLOWER OPENS.','WATCH THE FLOOR!']][SGI])}
   if(!ev.done&&!b.dead)bossHelp(dt,ev,d)}
 }
 if((ty==='shop'||fl.tx)&&!ev.auto&&near&&near.k==='shop'&&P.onG){ev.auto=1;openShop('shop')}
 // building 3: the gas follows you down
 const g=fl.gas;if(g&&!g.off){g.t+=dt;const dir=fl.er?1:-1;if(!g.on&&g.t>g.wait){g.on=1;S.hiss();say('THE GAS IS HERE. MOVE!')}
  if(g.on){g.k=Math.min(1,g.k+dt*.6);const lim=fl.er?CX1-70:CX0+70;g.x+=dir*(9+u*5+(Math.abs(g.x-P.x)>300?16:0))*dt;if(fl.er?g.x>lim:g.x<lim)g.x=lim;
   if(!P.dead&&(fl.er?P.x<g.x-8:P.x>g.x+8)){g.tk=(g.tk||0)-dt;if(g.tk<=0){g.tk=.45;burnP(3+u*2);if(!run.gsHint){run.gsHint=1;say('MY LUNGS! GET OUT OF THE GAS!')}}}}}
 else if(g&&g.k>0)g.k=Math.max(0,g.k-dt*.5);
}
// each building fights its boss differently
function bossHelp(dt,ev,d){
 if(SGI===0){ev.hT=(ev.hT==null?6:ev.hT)-dt;if(ev.hT<=0&&run.nb.length){ev.hT=Math.max(6,13-run.nb.length);const nm=run.nb[(ev.hi=(ev.hi||0)+1)%run.nb.length];say(nm+': "CATCH!"');const x=clamp(P.x+rnd(-40,40),CX0+20,CX1-20);for(const k of [pick(['ammo','med']),pick(['flare','cash'])])drop(k,x,CEIL+4,{vx:rnd(-20,20),vy:0,v:14});S.open(x)}}
 else if(SGI===2){ev.hT=(ev.hT==null?7:ev.hT)-dt;if(ev.hT<=0){ev.hT=7.5;if(cur.tanks.filter(t=>!t.gone).length<4)dropTank(clamp(P.x+pick([-1,1])*rnd(70,170),CX0+40,CX1-40))}}
 else if(SGI>2){ev.hT=(ev.hT==null?10:ev.hT)-dt;if(ev.hT<=0){ev.hT=13;supply(P.x,[Math.random()<.65?'med':'ammo','ammo'])}}
 else{ev.hT=(ev.hT==null?14:ev.hT)-dt;if(ev.hT<=0){ev.hT=18;if(P.fl<3)drop('flare',clamp(P.x+rnd(-60,60),CX0+20,CX1-20),CEIL+4,{vx:0,vy:0})}}}
function updInter(dt){for(const it of cur.inter){
 if(it.bl>0)it.bl-=dt;
 if(it.k==='brk'){if(it.t>0)it.t-=dt;else if(it.cd>0)it.cd-=dt}
 if(it.k==='mbox'){if(it.cd>0)it.cd-=dt;if(it.trn>0){if(Math.abs(P.x-it.x)>24){it.trn=0;continue}it.trn-=dt;if(Math.random()<dt*7)S.crank(it);if(it.trn<=0){if(cur.type==='boss')bossBox(it);else windBox(it)}}}
 if(it.k==='bv'&&it.trn>0){shutTry(it,dt);continue}
 if(it.k==='valve'&&it.trn>0){if(Math.abs(P.x-it.x)>26){it.trn=0;continue}it.trn-=dt;if(Math.random()<dt*2.4)S.valve(it);if(it.trn<=0){it.used=1;cur.gas.off=1;run.obj++;const c=14+depth(cur.f);pay(it.x,c,{l:['ammo']});S.power();banner('VALVE SHUT','THE AIR IS CLEARING','#7ae08a',1)}}}}
function useFuse(it){it.used=1;S.power();shake(3);const d=depth(cur.f);pay(it.x,12+d,{l:SGI===1?['ammo']:[]});
 if(SGI===1){cur.pw=1;run.obj++;banner('POWER RESTORED','THE LIGHT BURNS THEM','#ffe9a0',1)}
 else{cur.dz.off=1;banner('LIGHTS ON','NOWHERE LEFT TO HIDE','#ffe9a0',1);for(const z of Z)if(!z.dead&&z.st==='lurk')reveal(z)}}
function vendBuy(it){const p=vendP();if(run.cash<p){S.deny();pop(it.x,FY-40,'NOT ENOUGH CASH','#ff6a5a');return}run.cash-=p;it.left--;S.buy();if(it.left<=0)it.used=1;drop(it.left%2?'med':pick(['ammo','flare']),it.x,FY-10,{vx:P.x>it.x?24:-24,vy:-60})}
const vendP=()=>14+Math.round(depth(cur.f)*1.2);
function bossDown(z){mis('boss');addSm(10,z.x,z.y-z.h-14);ts=.25;slowT=1.3;shake(12);S.roar();banner('HOLD ON!',SG.bn+' IS DEAD. THE GATE IS OPENING.','#ffab3a');say('THE GATE IS SLOW. AND THEY ALL HEARD THAT.');for(const q of Z)if(q!==z&&!q.dead){q.stun=9;q.burn=3}if(SGI===1)cur.pw=1;lastStand()}
// 100% infected: you fall, twitch, and get up again as one of them
function die(){if(P.dead)return;if(lab('life')&&!run.lifeU){run.lifeU=1;P.hp=Math.round(P.mhp*.4);P.fv=0;P.inv=2.5;S.heal();shake(6);banner('SECOND CHANCE','YOU FIGHT IT OFF. ONCE.','#7ae08a',1);for(const z of Z)if(!z.dead&&!z.t.boss&&Math.abs(z.x-P.x)<90){z.kv+=sgn(z.x-P.x)*150/z.t.m;z.stun=1.2}return}P.dead=true;P.gb=null;P.hid=0;SUBS.length=0;subCur=null;P.dt=0;P.hp=0;P.fv=0;P.rl=0;P.gr=0;ts=.5;slowT=.9;deadT=3.4;shake(8);S.turn();SUBS.length=0;subCur=null}
async function revive(){if(run.revived)return;state='busy';const ok=await rewarded();if(ok){run.revived=true;P.dead=false;P.hp=Math.round(P.mhp*.7);P.fv=0;P.inv=2.5;P.vy=0;P.y=FY;if(cur.gas&&!cur.gas.off&&!room)cur.gas.x+=(cur.er?-1:1)*160;for(const z of Z)if(!z.dead&&Math.abs(z.x-P.x)<110){z.kv+=sgn(z.x-P.x)*170/z.t.m;z.stun=1.3}S.heal();ts=1;setState('play')}else setState('dead')}
async function retry(){state='busy';const s=SGI,td=run.td!=null;await commercial();if(td)return playToday();newMis();newRun(s)}
async function nextStage(){state='busy';const s=SGI+1;await commercial();newMis();SV.last=s;newRun(s,1)}
const STARN=()=>['ESCAPED','ALL '+SG.ob+' '+run.obj+'/'+run.objT,'NO DEATH UNDER '+Math.floor(SG.par/60)+':'+String(SG.par%60).padStart(2,'0')];
function win(){run.won=true;for(const z of Z)z.dead=true;const sv=SV.st[SGI],a=[1,run.obj>=run.objT?1:0,!run.revived&&run.t<SG.par?1:0];run.stars=a;run.first=!sv.win;
 sv.win=(sv.win||0)+1;sv.best=1;if(!sv.fast||run.t<sv.fast)sv.fast=Math.round(run.t);sv.star=(sv.star|0)|a[0]|a[1]<<1|a[2]<<2;SV.un=Math.max(SV.un,Math.min(NBLD,SGI+2));endRun(1);S.fan();setState('win')}
// ---- stairs: run down out of the strip, fade, come down into the next one ----
function startStairs(){
 if(cur.f===1){win();return}
 leaveBonus();
 if(cur.type==='quiet'&&!cur.ev.up&&!cur.qb){cur.qb=1;const c=20+depth(cur.f)*2;run.cash+=c;run.earned+=c;addSm(3);S.win();pop(P.x,P.y-42,'NOT A SOUND! +$'+c,'#9ac0ff')}
 if(!cur.bit&&cur.zk>0&&!cur.cln){cur.cln=1;mis('clean')}
 ST={ph:0,s:P.x>MID?P.x-CX1:CX0-P.x,o:cur.er?1:-1,fade:0,from:cur.f,to:belowF(cur.f)};P.rl=0;
 setState('stairs');
}
function updStairs(dt){
 const v=(ST.ph?86:80)*dt;P.onG=true;P.vy=P.kx=0;P.tn=0;P.mv=1;P.it+=dt;const q=P.leg;P.leg+=v/33;if(Math.floor(q*2)!==Math.floor(P.leg*2))S.step();P.lean=-.03;P.fo=1;P.tk=null;
 if(!ST.ph){ST.s+=v;P.face=ST.o;P.x=(ST.o>0?CX1:CX0)+ST.o*ST.s;P.y=FY+Math.max(0,ST.s-4)*.7;ST.fade=clamp((ST.s-24)/30,0,1);
  if(ST.s>=60){enterFloor(ST.to);ST.ph=1;ST.s=80;updStairs(0);snapCam();return}}
 else{const e=cur.er?-1:1;ST.s-=v;P.face=-e;P.x=(e>0?CX1:CX0)+e*ST.s;P.y=FY-clamp((ST.s-4)*.6,0,42);ST.fade=clamp((ST.s-50)/28,0,1);
  if(ST.s<=-14){P.y=FY;P.vx=P.face*78;ST=null;setState('play');return}}
 P.a=P.face>0?.12:Math.PI-.12}
const NEARR={mbox:18,rack:26,phone:16,room:12,exit:14,elev:16,search:16,chest:18,safe:18,altar:18,nb:22,dealer:24,fuse:16,valve:18,brk:18,vend:17,sw:18,bv:18,nook:15};
const elevN=()=>{let n=0;for(const F of FLR.values())if(F.vis&&F.type!=='fall')n++;return n>1};// is there another floor to ride to
function findNear(){near=null;if(state!=='play'||P.dead||TRN||!P.onG||P.gb||P.cp||P.ar)return;let bd=1e9;
 for(const it of room?room.inter:cur.inter){if(it.used||it.gone)continue;if(it.k==='elev'&&!elevN()&&cur.type!=='lift')continue;if(it.k==='brk'&&(it.t>0||it.cd>0))continue;if(it.k==='safe'&&it.on)continue;if((it.k==='valve'||it.k==='mbox'||it.k==='bv')&&it.trn>0||it.k==='bv'&&cur.ev.st!=='on'||it.k==='mbox'&&it.cd>0||it.k==='phone'&&!it.rg||it.k==='jack')continue;
  const d=Math.abs(P.x-it.x);if(d<(it.nr||NEARR[it.k]||22)&&d<bd){bd=d;near=it}}
 if(!near&&!room)near=nearLock();if(!near)near=nearDog()}
function doInteract(){if(!near||state!=='play'||TRN)return;const it=near;
 switch(it.k){case 'shop':openShop('shop');break;case 'dealer':openShop('dealer');break;case 'crate':it.used=1;S.open(it);openPerk();break;case 'box':openSup(it);break;
  case 'elev':cur.type==='lift'?liftUse():openElev();break;case 'sw':pullSwitch(it);break;case 'bv':it.trn=1.2;S.valve();break;case 'nook':hideIn(it);break;case 'room':enterRoom(it);break;case 'exit':exitRoom();break;case 'search':search(it);break;case 'chest':openChest(it);break;
  case 'safe':it.on=1;it.sT=1.2;S.click();say('STAY CLOSE TO THE SAFE.');break;case 'altar':useAltar(it);break;case 'nb':if(!it.bt)talkNb(it);break;
  case 'mbox':it.trn=cur.type==='boss'?.7:1;S.crank();break;case 'rack':openRack(it);break;case 'phone':answer(it);break;
  case 'fuse':useFuse(it);break;case 'valve':it.trn=1.3;S.valve();break;case 'vend':vendBuy(it);break;
  case 'brk':it.t=6.5;it.cd=9;S.power();pop(it.x,FY-44,'LIGHT!','#ffe9a0');break;
  case 'lock':useLock(it);break;case 'axec':takeAxe(it);break;default:if(it.fn)it.fn(it)}
 near=null}
const TABS=['WEAPONS','AMMO','SUPPLIES'];
// a finger that slides over the trader's page turns it, like scrolling on: up or left for the next one
function shopPg(d){const n=shopK==='dealer'?shopTab:clamp(shopTab+d,0,2);if(n!==shopTab){shopTab=n;S.click()}}
// one box of bullets for one gun. lk: you do not have that gun yet
const ammoI=g=>{const q=GUNS[g],o=P.own[g],pk=Math.ceil(q.max*.5);return{id:'am',g,am:g,pk:o?Math.min(pk,Math.max(1,q.max-o.r)):pk,n:q.n,p:q.ap,lk:!o,dis:!!o&&(infG(g)||o.r>=q.max)}};
let hiG='',hiT=-9;// the gun that blinks in the shop after a tap on its bullets
function shopItems(){
 if(shopK==='dealer'){const L=[],un=GO.slice(1).filter(g=>!P.own[g]);near2.g=near2.g&&!P.own[near2.g]?near2.g:un[un.length*.7|0]||null;
  if(near2.g)L.push({id:near2.g,gun:near2.g,n:GUNS[near2.g].n,d:'35% OFF',p:Math.round(GUNS[near2.g].price*.65)});
  L.push({id:'mod',n:'GUN MOD',d:'+15% DAMAGE',ic:'b_mod',p:Math.round((80+P.dmgUp*55)*.8)},{id:'perk',n:'A PERK',d:'PICK ONE OF 3',ic:'b_perk',p:130,dis:near2.pk},{id:'all',n:'ALL AMMO',d:'+50% FOR EVERY GUN',ic:'b_ammo',p:45,dis:!GO.some(g=>P.own[g]&&!infG(g))});return L}
 if(shopTab===0)return GO.slice(1).map(g=>({id:g,gun:g,n:GUNS[g].n,d:GUNS[g].ds,p:GUNS[g].price,...(P.own[g]?{own:true,...ammoI(g)}:{})}));// a gun you have sells its own bullets here, too
 if(shopTab===1)return GO.slice(1).map(ammoI);
 return[
  {id:'med',n:'CURE KIT',d:'INFECTION -45%',ic:'b_med',cnt:P.med+' / '+MEDX,p:40,dis:P.med>=MEDX},
  {id:'flare',n:'TORCH X2',d:'LIGHTS AND BURNS',ic:'b_torch',cnt:P.fl+' / 6',p:30,dis:P.fl>=6},
  {id:'vest',n:'VEST',d:'BITES HURT LESS',ic:'b_vest',cnt:'LV '+P.vest,p:90+P.vest*45},
  {id:'mod',n:'GUN MOD',d:'+15% DAMAGE',ic:'b_mod',cnt:'LV '+P.dmgUp,p:80+P.dmgUp*55},
  {id:'axe',n:'FIRE AXE X2',sn:'AXE X2',d:'OPENS LOCKED HOMES',sd:'BREAKS DOORS',ic:'b_axe',cnt:P.ax+' / '+AXMAX,p:35,dis:P.ax>=AXMAX},
  {id:'sil',n:'SILENCER',d:'SHOTS 35% QUIETER',ic:'b_sil',p:110,dis:P.sil>0}];
}
let near2={};
function buy(it){if(it.lk){shopTab=0;hiG=it.g;hiT=T;S.click();return}if(it.own&&!it.am||it.dis||run.cash<it.p){S.deny();return}run.cash-=it.p;S.buy(GUNS[it.id]?1:0);
 if(it.id==='med'){P.med++}
 else if(it.id==='axe')P.ax=Math.min(AXMAX,P.ax+2);
 else if(it.id==='flare')P.fl=Math.min(6,P.fl+2);
 else if(it.id==='am'){const o=P.own[it.g];o.r=Math.min(GUNS[it.g].max,o.r+it.pk)}
 else if(it.id==='all')refill(.5);
 else if(it.id==='perk'){near2.pk=1;openPerk()}
 else if(it.id==='vest'){P.vest++;P.mhp+=25;P.hp+=25}
 else if(it.id==='mod')P.dmgUp++;else if(it.id==='sil')P.sil=1;
 else{giveGun(it.id);mis('gun')}}
function openShop(k){shopK=k||'shop';near2=near||{};shopTab=0;shopT=1;setState('shop');S.pick()}
function closeUI(){shopT=0;setState('play')}
// closing the trader's window is the calm moment of the game, so a break may come here: once for every trader, never in the middle of a floor
async function closeShop(){if(shopK!=='shop'||cur.adc)return closeUI();cur.adc=1;state='busy';await commercial();closeUI()}
// ---- the gun bag: what you own, what it does, what is still missing ----
let bagS='pistol',rackL=null,rackI=null;
function openBag(){if(state!=='play'||P.dead||TRN)return;bagS=P.g;newG=null;setState('bag');S.swap()}
function bagPickG(id){if(bagS===id&&P.own[id]){if(!hasB(id)){S.deny();return}setGunNow(id);closeUI();return}bagS=id;S.click()}
function setGunNow(id){if(!P.own[id])return;if(P.g!==id){P.g=id;P.rl=0;P.cd=.15;S.swap();nameG()}}
// ---- armory: one gun for free, and then the alarm ----
function openRack(it){rackI=it;const un=GO.slice(1).filter(g=>!P.own[g]),cap=140+depth(cur.f)*16,ok=un.filter(g=>GUNS[g].price<=cap);it.g=it.g||shuffle((ok.length>=3?ok:un).slice()).slice(0,3).sort((a,b)=>GO.indexOf(a)-GO.indexOf(b));rackL=it.g.filter(g=>!P.own[g]);if(!rackL.length){it.used=1;reward(it.x,80,true,true);armAlarm();return}setState('rack');S.pick()}
function takeRack(g){rackI.used=1;setState('play');giveGun(g);armAlarm()}
function armAlarm(){const ev=cur.ev,d=depth(cur.f);ev.on=true;ev.n=Math.round((9+d*.6)*(SGI===2?.75:1));ev.k0=run.kills;ev.k=0;ev.sp=0;ev.t=1;ev.sh=0;S.alarm();shake(6);banner('ALARM!','KILL '+ev.n+' TO LIFT THE SHUTTERS','#ff4a3a',1)}
function openPerk(){uiP=perkOffer();if(!uiP.length){reward(P.x,50,true,false);return}setState('perk');S.perk()}
function choosePerk(p){const c=makes(p);P.pk[p.id]++;if(p.id==='hp'){P.mhp+=30;P.hp+=30}S.perk();pop(P.x,P.y-34,p.n,'#f0c848');uiP=null;shopT=0;setState('play');tookPerk(p,c)}
// ---- the supply drop: three things, take one. Its beacon is loud: whatever you take, they come for it ----
function supList(){const d=depth(cur.f),un=GO.slice(1).filter(g=>!P.own[g]&&GUNS[g].price<=150+d*18),c=30+Math.round(d*2.5),
  A=[{k:'mod',n:'GUN MOD',d:'+15% DAMAGE FOR EVERY GUN',ic:'b_mod'},{k:'perk',n:'A PERK',d:'PICK ONE OF 3',ic:'b_perk'},{k:'vest',n:'VEST',d:'BITES HURT LESS',ic:'b_vest'}],
  B=[{k:'cash',n:'$ '+c,d:'CASH FOR THE TRADER',v:c,ic:'b_cash'}];
 if(P.med<MEDX)B.push({k:'med',n:MEDX-P.med>1?'2 CURES':'1 CURE',d:'INFECTION -45% EACH',ic:'b_med'});if(P.fl<5)B.push({k:'fl',n:'3 TORCHES',d:'LIGHT AND FIRE',ic:'b_torch'});if(GO.some(g=>P.own[g]&&!infG(g)))B.push({k:'ammo',n:'AMMO',d:'+50% FOR EVERY GUN',ic:'b_ammo'});
 const a=un.length&&Math.random()<.6?{k:'gun',gun:pick(un.slice(-3))}:pick(A),b=shuffle(B).slice(0,2);if(a.gun)a.n=GUNS[a.gun].n;while(b.length<2)b.push(pick(A.filter(q=>q!==a&&!b.includes(q))));return[a,...b]}
function openSup(it){it.L=it.L||supList();SUPD={it,L:it.L,n:it.ad?2:1};setState('sup');S.pick()}
function takeSup(q){if(q.got||SUPD.n<1)return;q.got=1;SUPD.n--;
 if(q.k==='gun')giveGun(q.gun);else if(q.k==='mod')P.dmgUp++;else if(q.k==='perk')SUPD.pk=1;else if(q.k==='vest'){P.vest++;P.mhp+=25;P.hp+=25}else if(q.k==='cash'){run.cash+=q.v;run.earned+=q.v}else if(q.k==='med')P.med=Math.min(MEDX,P.med+2);else if(q.k==='fl')P.fl=Math.min(6,P.fl+3);else refill(.5);
 S.buy(q.k==='gun'?1:0);if(SUPD.n<1){const s=SUPD;s.it.used=1;s.it.bl=9;cur.ev.al=1.5;setState('play');if(s.pk)openPerk()}}
async function supAd(){if(SUPD.it.ad)return;state='busy';const ok=await rewarded();setState('sup');if(ok){SUPD.it.ad=1;SUPD.n=2}}
function updText(dt){
 if(BN){BN.t+=dt;if(BN.t>(BN.small?2.2:2.5))BN=null}
 if(run){run.cbT-=dt;run.cgT-=dt}
 if(!subCur&&SUBS.length&&!(BN&&!BN.small&&BN.t<2.3))subCur={s:SUBS.shift(),t:0,n:0};
 if(subCur){subCur.t+=dt;const n=Math.min(subCur.s.length,Math.floor(subCur.t*34));if(n>subCur.n){subCur.n=n;if(n%2)S.tick()}if(subCur.t>subCur.s.length/34+(SUBS.length?1.7:2.3))subCur=null}
}
function updLamps(dt){
 const fl=cur,dead=(SGI===1||tdIs('dark'))&&fl.type!=='shop';if(fl.boT>0)fl.boT-=dt;
 const bo=fl.rdk?1:fl.boT>0?(fl.boT<.5?(Math.sin(T*60)>0?1:.3):1):0;fl.bo+=(bo-fl.bo)*Math.min(1,dt*18);
 fl.pwA=fl.pwA||0;const pt=fl.pw?1:0;fl.pwA+=clamp(pt-fl.pwA,-dt*1.4,dt*1.4);
 if(fl.dz&&fl.dz.off)fl.dz.k=Math.max(0,fl.dz.k-dt*1.6);
 fl.lamps.forEach((l,i)=>{l.t-=dt;if(l.t<=0){l.lit=!l.lit;l.t=l.lit?rnd(.08,l.fl?2.2:9):rnd(.03,l.fl?.22:.07)}
  const on=l.on&&(!l.dz||fl.dz.k<.3)&&l.lit&&!l.rx&&(!dead||fl.pwA>.12+i*.1),tg=on?1-fl.bo:0;l.a+=(tg-l.a)*Math.min(1,dt*(tg>l.a?26:34))})}
function updWeather(dt){
 if(CITY[SGI].rain)lightT-=dt;if(lightT<=0){lightT=SGI===1?rnd(7,15):rnd(12,28);flash=1;thunderT=rnd(.3,1.2)}
 if(thunderT>0){thunderT-=dt;if(thunderT<=0)S.thunder()}
 flash=Math.max(0,flash-dt*(flash>.5?2:3.4));
}
function pause(){if(state==='play'||state==='stairs'){pState=state;setState('pause')}}
function resume(){setState(pState||'play')}
// ---- the title plays by itself: he walks the corridor and holds it, so the very first picture shows what the game is ----
const DEMOZ=[['walk','run','walk','crawl','brute'],['walk','shade','run','walk'],['haz','walk','haz','bloat'],['doll','teddy','walk','doll'],['walk','run','walk','brute']],DEMOG=['shotgun','ar','magnum','smg','rifle'];
function demoGun(){const d=P.ttl;P.g=DEMOG[d.g++%DEMOG.length];P.own[P.g]={m:magOf(P.g),r:99};P.rl=0;d.k=run.kills+ri(5,8)}
function demoZ(x){const L=DEMOZ[SGI],z=mkZ(L[Math.random()*L.length|0],x,true);z.st='chase';z.slp=0;z.fk=0;return z}
function demoOn(){const d=P.ttl={d:1,n:1.6,r:.35,b:3,g:SV.runs|0,k:0,z:null,s:0};P.x=(CX0+CX1)/2-60;P.face=1;P.fo=1;demoGun();for(const x of [52,78,112,160])demoZ(P.x+x)}
function updDemo(dt){
 const d=P.ttl,lim=Math.min(330,VW*.62);P.it+=dt;P.tn-=dt;P.cd-=dt;P.rec=Math.max(0,P.rec-dt*9);P.bl=Math.max(0,P.bl-dt*2.6);muzzle-=dt;d.r-=dt;d.s-=dt;PK.length=0;
 if(P.rl>0&&(P.rl-=dt)<=0){P.rl=0;P.own[P.g].r=99;finishReload()}
 const L=Z.filter(z=>!z.dead&&z.al>.4),far=z=>Math.abs(z.x-P.x);if(!d.z||d.z.dead||d.z.al<=.4||far(d.z)>190)d.z=L.filter(z=>far(z)<Math.min(150,VW*.46)).sort((a,b)=>far(a)-far(b)-(sgn(a.x-P.x)===P.face?30:0)+(sgn(b.x-P.x)===P.face?30:0))[0]||null;const t=d.z;let mv=0,el=Math.sin(T*.9)*.09;
 if(t){const q=Math.abs(t.x-P.x);setFace(sgn(t.x-P.x));el=Math.atan2(t.y-zh(t)+(t.t.hh||7)*.5-(P.y-16),Math.max(q,8));if(q<44)mv=-P.face*.62;
  if(d.s<=0){const n=L.filter(z=>far(z)<17);if(n.length){d.s=.7;for(const z of n){z.kv+=sgn(z.x-P.x||P.face)*230/z.t.m;z.stun=.55;z.atk=0}dust(P.x,P.y,5)}}}
 else{if(run.kills>=d.k&&P.rl<=0){demoGun();P.cd=.4}if(P.x>CX1-lim)d.d=-1;else if(P.x<CX0+lim)d.d=1;mv=d.d;setFace(d.d)}
 P.vx+=(mv*62-P.vx)*Math.min(1,dt*9);P.x=clamp(P.x+P.vx*dt,CX0+30,CX1-30);if(Math.abs(P.vx)>9){P.mv=sgn(P.vx)===P.face?1:-1;P.leg+=Math.abs(P.vx)*dt/(P.mv>0?35:21)}else P.mv=0;
 P.tl+=(clamp(el,-1.1,1.1)-P.tl)*Math.min(1,dt*13);P.a=P.face>0?P.tl:Math.PI-P.tl;
 if(t&&d.r<=0&&P.tn<=0&&P.cd<=0&&P.rl<=0&&Math.abs(P.tl-el)<.09){shoot();if(P.own[P.g].m<=0)reload();if(G().rate<4||--d.b<=0){d.b=ri(3,6);d.r=rnd(.18,.5)}}
 if((d.n-=dt)<=0&&L.length<6){d.n=rnd(.7,1.7);let s=Math.random()<.68?d.d:-d.d;const at=s=>s>0?cam.x+VW+12:cam.x-12;if(at(s)>CX1-10||at(s)<CX0+10)s=-s;if(at(s)<CX1-10&&at(s)>CX0+10)demoZ(at(s))}}
function showTitle(si){
 selS=si==null?clamp(SV.last|0,0,NBLD-1):si;mkRun(selS);run.plan[TOP]='normal';P=mkP();setBounds();
 cur=getFloor(TOP);Z.length=PK.length=CP.length=FLA.length=0;clearFx();cur.sur=[];cur.pw=SGI===1?0:1;
 hurtFx=0;TOA.length=0;if(SV.runs)newMis();cur.lul=0;demoOn();
 // the house without power: torches on the floor, or the first thing you see is a black screen
 if(SGI===1)for(let i=0;i<5;i++)FLA.push({x:CX0+60+i*142+rnd(-14,14),y:FY-1,vx:0,vy:0,t:1+i,life:1e9,land:1,rest:1});
 for(let i=0;i<24;i++)updLamps(.05);
 if(SV.dg){const n=pick(DNAM);getDog(P.x-26,n[0],n[1])}setState('title');
}
