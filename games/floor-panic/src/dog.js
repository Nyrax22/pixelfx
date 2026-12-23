// ================= the dog: tied up in a corridor somewhere near the top. Untie him and he comes along =================
// run.dog: null until you find him. He follows, smells what hides, bites what comes too close, fetches what lies around and never gets hurt
const DNAM=[['SCOUT',0],['BISCUIT',0],['RADAR',1],['PICKLE',2],['WAFFLE',3],['MOSS',1],['NOODLE',2],['TURBO',3]];
const DCO=[{},{1:'#57504b',2:'#332e2d',3:'#c0915f',4:'#403a37',16:'#2e2928'},{1:'#99979a',2:'#626369',3:'#e4e0d8',4:'#75747a',16:'#54555c'},{1:'#a35f36',2:'#74401f',3:'#ecd6b4',4:'#7c4a28',16:'#613216'}],DPL=[];
PERKS.push({id:'dog',n:'GOOD DOG',d:'YOUR DOG BITES TWICE AS OFTEN',d2:'HE HOLDS THEM LONGER AND BITES HARDER',ic:'k_dog',max:2,fx:1,nd:1,c:'#ffb45a',tr:['#6a4420','#2a1a0c']});
COMBOS.push({a:'dog',b:'fire',n:'HOT DOG',d:'WHAT YOUR DOG BITES CATCHES FIRE',c:'#ffa04a'},{a:'dog',b:'ice',n:'COLD NOSE',d:'WHAT YOUR DOG BITES FREEZES',c:'#b8e8ff'},{a:'dog',b:'bolt',n:'STATIC FUR',d:'HIS BITE SENDS OUT LIGHTNING',c:'#a8d8ff'});
const DGM=[],HRT=[];FXA.push(DGM,HRT);// marks over what he smelled, hearts
const dgAt=i=>atlas('dog',DPL[i]||(DPL[i]={...GR.dog.pal,...DCO[i]}),'d'+i,FPL);
// a small lamp on the collar: in the dark you see at least where he is
function drawDogAt(co,x,y,fl,an,ph,o){shadow(x,17,y<FY-2?.45:.8,Math.max(FY,y)+.5);put(dgAt(co),'d'+co,frCy('dog',an,ph),sX(x),sY(y),fl,o);const f=fl?-1:1,b=Math.sin(T*5)>.3;light(x+f*7,y-9,9,34,[1,.72,.42],b?1.1:.55,{dk:.1});light(x-f*5,y-25,7,40,[.86,.84,.92],1.15,{dk:.12});if(b&&an!=='sniff'){glowOn();eR(sX(x+f*4.6),sY(y-8.4),1,2,'#ffe0a0',.9);glowOff()}}
function drawLeash(x,y,x2,y2){const X=sX(x),Y=sY(y),X2=sX(x2),Y2=sY(y2);let a=X,b=Y;for(let i=1;i<=9;i++){const q=i/9,c=X+(X2-X)*q,d=Y+(Y2-Y)*q+Math.sin(q*Math.PI)*9;ax.fillStyle='#8a3a2a';ax.globalAlpha=1;line2(ax,a,b,c,d,2);a=c;b=d}aR(X-3,Y-3,6,6,'#3a3e44');aR(X-2,Y-2,3,3,'#8f979e')}

// ---- where he waits ----
const DGT=new Set(['normal','perk','sup','surv','elite','nest','lock','arm','wave','hunt','statue','hatch','shop']);// not where you have to run or be quiet
// the first time ever with the trader right under the roof, where you have a moment for him; later on one of the first three storeys
const dogFloor=()=>{const L=[];for(let f=TOP-1;f>1;f--)if(DGT.has(run.plan[f]))L.push(f);if(!L.length)return 0;const s=L.find(f=>run.plan[f]==='shop');if(!SV.dg)return s>=TOP-3?s:L[0];const n=L.filter(f=>f>=TOP-3);return n.length?pick(n):L[0]};
function dogCase(fl,Rr,spot){if(run.dgF==null)run.dgF=run.dog?0:dogFloor();if(run.dgF!==fl.f||run.dog)return;
 const bz=BUSY.has(fl.type),fr=x=>!(fl.dz&&x>fl.dz.x0-26&&x<fl.dz.x1+26)&&!(bz&&Math.abs(x-MID)<64)&&Math.abs(x-fl.elx)>52&&!fl.inter.some(i=>Math.abs(i.x-x)<36)&&!(fl.hts||[]).some(h=>Math.abs(h-x)<44)&&!(fl.egx!=null&&Math.abs(fl.egx-x)<44)&&!fl.tanks.some(t=>Math.abs(t.x-x)<16);
 const sh=fl.type==='shop';let x=null;for(const m of sh?fl.er?[.72,.8,.66,.3]:[.28,.2,.34,.7]:[.42,.58,.3,.7,.5]){const q=spot(CX0+(CX1-CX0)*m+(Rr()-.5)*50,90);if(q!=null&&fr(q)){x=q;break}}
 // no gap in the wall: make one. A window or a picture less, or one door if there are enough
 for(let k=0;k<3&&x==null;k++){let bd=1e9;for(let q=CX0+70;q<=CX1-70;q+=10){if(!fr(q)||fl.doors.some(d=>Math.abs(d.x+11-q)<26)&&(k<1||!sh&&fl.doors.filter(d=>!d.bd).length<(k<2?5:4)))continue;const e=Math.abs(q-MID-(sh?fl.er?150:-150:0)+(Rr()-.5)*(sh?40:160));if(e<bd){bd=e;x=q}}}
 if(x==null){run.dgF=0;for(let f=fl.f-1;f>1;f--)if(DGT.has(run.plan[f])&&!FLR.has(f)){run.dgF=f;break}return}
 fl.doors=fl.doors.filter(d=>Math.abs(d.x+11-x)>=24);fl.wins=fl.wins.filter(w=>x<w.x-14||x>w.x+w.w+14);fl.art=fl.art.filter(a=>Math.abs(a.x-x)>=30);
 const n=SV.dg?DNAM[Rr()*DNAM.length|0]:DNAM[0],w=['PLEASE TAKE HIM','GOOD BOY. TAKE HIM','HE WAITS FOR YOU'][Rr()*3|0];fl.props=fl.props.filter(p=>Math.abs(p.x-x)>30);
 for(const k of ['scr','hz'])fl[k]=fl[k].filter(q=>q.x>x+34||q.x+tw(q.s,q.k)/RS<x-34);{const L=w.length>13?[w.slice(0,w.indexOf(' ',6)),w.slice(w.indexOf(' ',6)+1)]:[w];L.forEach((s,i)=>fl.scr.push({x:clamp(x-tw(s,2)/RS/2,CX0+6,CX1-6-tw(s,2)/RS),y:24+i*7,s,k:2}))}
 fl.inter.push({x,k:'dog',lb:()=>touchUI?'UNTIE':'UNTIE HIM',nm:n[0],co:n[1],nr:20,ht:34,bt:1,ph:0,fn:untie,dr:drawTied})}
function drawTied(it){if(it.used)return;const d=P.x-it.x,a=Math.abs(d),f=d<0,s=f?-1:1;aR(sX(it.x-s*13)-7,sY(FY)-2,14,5,'#7c2f28');aR(sX(it.x-s*13)-6,sY(FY)-3,12,2,'#c96a4a');aR(sX(it.x-s*13)-4,sY(FY)-3,8,1,'#6a4a30');
 drawLeash(it.x-s*14,FY-34,it.x+s*3.5,FY-9.5);drawDogAt(it.co,it.x,FY,f,it.bk>0?'bark':a<175?'idle':'sit',it.bk>0?1-it.bk/.32:T*(a<60?1.7:.9))}
// he hears you on the stairs long before you see him
function updTied(dt){const it=!room&&cur.inter.find(i=>i.k==='dog'&&!i.used);if(!it)return;it.bk-=dt;if((it.bt-=dt)>0||P.dead)return;const a=Math.abs(P.x-it.x);it.bt=a<90?rnd(1.6,2.6):rnd(2.4,4);if(a<34||Math.random()<.3){S.whine(it)}else{it.bk=.32;S.bark(it);if(a<230)pop(it.x+sgn(P.x-it.x)*6,FY-23,'WOOF!','#ffe0b0');if(Math.random()<.5){it.b2=1;it.bt=.42}}
 if(!it.sd&&a<420){it.sd=1;say(SV.dg?'A DOG! SOMEBODY TIED HIM UP HERE.':'IS THAT... A DOG?')}}
function untie(it){it.used=1;const n1=!SV.dg;getDog(it.x,it.nm,it.co);Object.assign(run.dog,{m:'pet',tm:1.2,pw:3,cd:2.5});setFace(sgn(it.x-P.x)||P.face);SV.dg=(SV.dg|0)+1;save();S.bark(it);S.win();vib(50);hearts(it.x,5);BN=null;banner(it.nm,'HE IS COMING WITH YOU','#ffb45a',1);SUBS.length=0;subCur=null;
 say(...(n1?['HIS TAG SAYS "'+it.nm+'". COME ON, BOY!','HE CAN SMELL THEM BEFORE I SEE THEM.']:['HIS TAG SAYS "'+it.nm+'". COME ON, BOY!']))}
// he lets you stroke him: you are down on one knee, the gun lies beside you and its lamp makes a small warm island
const petting=()=>!!(run&&run.dog&&run.dog.m==='pet'&&!P.mv&&P.onG&&!(P.rl>0)&&!P.dead);
function getDog(x,nm,co){run.dog={x,y:FY,vy:0,v:0,f:P.face,s:'idle',ph:0,t:0,st:0,m:'',z:null,p:null,tm:0,cd:1.5,bk:2,gf:rnd(8,16),pw:0,ck:0,calm:0,nm,co,fl:cur,rm:room,wn:0}}
const hearts=(x,n)=>{for(let i=0;i<n;i++)HRT.push({x:x+rnd(-8,8),y:FY-rnd(12,20),t:-i*.11,d:rnd(.8,1.2),s:rnd(0,6)})};

// ---- what he does ----
const DGNO=new Set(['ghost','stalk','egg','heart','tent','queen','shade','king']),HOTZ=new Set(['chase','wind','kite','scream','spit']);
const dogOK=z=>!z.dead&&!z.t.boss&&!DGNO.has(z.type)&&z.al>.5&&z.y>FY-4&&!z.slp&&!z.qs&&!z.hrd&&!z.pf&&!(z.frz>0)&&HOTZ.has(z.st);
const dgLv=()=>P.pk.dog|0;
// the one that is closest to you, one that is about to strike first
function dogPick(c){let b=null,bd=onT()?150:96;for(const z of Z){if(!dogOK(z))continue;const d=Math.abs(z.x-P.x)-(z.st==='wind'?26:0)-(z.type==='gold'?60:0)+Math.abs(z.x-c.x)*.25;if(d<bd&&z.x>W0+9&&z.x<W1-9){bd=d;b=z}}return b}
const dgCalm=()=>!evBusy()&&!Z.some(z=>!z.dead&&!z.qs&&!z.slp&&!STILL.has(z.type)&&(HOTZ.has(z.st)||z.st==='rise'||z.st==='grab')&&Math.abs(z.x-P.x)<185);
// one step towards a place. True: he is there
function dgGo(c,tx,v,dt,near=3){const dx=tx-c.x,a=Math.abs(dx);if(a<=near){c.v*=Math.pow(.02,dt);return true}
 c.v+=(v-c.v)*Math.min(1,dt*8);const d=Math.min(a,c.v*dt);c.x+=sgn(dx)*d;c.f=sgn(dx);const r=c.v>70;c.ph+=d/(r?32:14);c.s=r?'run':'trot';c.st=0;
 if(c.y>=FY-1&&pitAt(c.x+c.f*7)){c.y=FY-1.5;c.vy=pitAt(c.x)?-120:-175}return false}
const FEARM=new Set(['go','get','bring','dig','bark','grr','pet']);
const dgOff=(c,cd)=>{c.m='';c.z=null;c.p=null;c.cd=Math.max(c.cd,cd)};
function dogHurtZ(c,z,dm){hitZ(z,dm,false,0,z.x-sgn(z.x-c.x)*z.t.w*.35,z.y-Math.min(9,z.h*.4),1);for(let i=0;i<3;i++)PT.push({x:c.x+c.f*9,y:FY-rnd(6,12),vx:rnd(-40,40),vy:rnd(-70,-10),life:.35,c:'#cfc6b4',s:1,g:240});
 if(z.dead)return;if(duo('dog','fire'))ignite(z,1.6);if(duo('dog','ice'))chill(z,.55)}
function updDog(dt){
 const c=run&&run.dog;if(!c||!P)return;const tt=onT();c.t+=dt;c.cd-=dt;c.bk-=dt;c.pw-=dt;c.ck-=dt;c.wn-=dt;
 // a new storey, a room, or you were too fast for him: there he is again
 if(c.fl!==cur||c.rm!==room||Math.abs(c.x-P.x)>(room?1e9:VW*.85+40)){const nw=c.fl!==cur;c.fl=cur;c.rm=room;c.x=clamp(P.x-P.face*18,W0+9,W1-9);c.y=FY;c.vy=0;dgOff(c,.8);if(nw)c.dg=0}
 if(c.y<FY){c.vy+=560*GV()*dt;c.y=Math.min(FY,c.y+c.vy*dt)}else c.vy=0;
 if(c.ck<=0){c.ck=.12;c.calm=tt?0:dgCalm()?c.calm+.12:0;
  if(P.dead){if(c.m!=='sad'){c.m='sad';c.tm=.6}}
  else if(c.m==='sad')dgOff(c,1);
  else if(P.gb&&c.m!=='save'&&P.gb.t>.45)c.m='save';
  else if(P.hid){if(!c.m||c.m==='get'||c.m==='dig')c.m='hide'}
  else if(c.m==='fear'){if(run.nz<.5)dgOff(c,.4)}
  else if(!tt&&run.nz>.68&&(!c.m||FEARM.has(c.m))){dgOff(c,0);c.m='fear';c.tm=0;S.whine(c);pop(c.x,FY-23,'TOO LOUD!','#ffb08a');if(!run.dgN){run.dgN=1;say('THE NOISE SCARES '+c.nm+'. SHORT BURSTS.')}}
  else if(!c.m||c.m==='get'||c.m==='bring'||c.m==='dig'||c.m==='pet'){
   const z=c.cd<=0?dogPick(c):null;if(z){c.m='go';c.z=z;c.p=null;c.tm=1.7}
   else if(!c.m&&!tt&&!(c.bk<=0&&!(cur.lul>0)&&dogWarn(c))&&c.calm>.7)dogFind(c)}}
 switch(c.m){
  case 'go':{const z=c.z,s=sgn(z.x-c.x)||c.f,g=z.t.w/2+8;c.tm-=dt;if(!dogOK(z)||c.tm<=0){dgOff(c,.7);break}
   if(dgGo(c,z.x-s*g,172,dt,4)){c.f=s;if(z.type==='rat'||z.type==='doll'&&z.hp<3){S.bark(c,{r:1.25});dogHurtZ(c,z,z.hp+9);dgOff(c,1.1);break}
    c.m='bite';c.big=z.t.m>2;c.tm=(c.big?1:1.9)*(dgLv()>1?1.6:1);c.bt=.05;c.s='bite';if(!tt){S.growl(c);if(!run.dgB){run.dgB=1;pop(c.x,FY-25,c.nm+' HAS GOT IT!','#ffe0b0')}}}break}
  case 'bite':{const z=c.z,s=c.f;c.tm-=dt;c.ph+=dt*3.4;c.s='bite';if(z.dead||z.frz>0||c.tm<=0||z.y<FY-6||z.pf){const big=c.big&&!z.dead;dgOff(c,(big?8.5:6.5)/(dgLv()?2:1));if(!z.dead){z.stun=Math.max(z.stun,.45);if(duo('dog','bolt'))jump(z.x,z.y-z.h*.5,null,3)}
     if(big){c.m='ow';c.tm=.55;c.hx=-s*120;S.yelp(c);dust(c.x,FY,5)}else if(z.dead&&!tt&&Math.random()<.35)pop(c.x,FY-22,pick(['GOOD BOY!','GOT HIM!','WOOF!']),'#ffe0b0');break}
   z.stun=Math.max(z.stun,c.big?.05:.16);if(c.big)z.vx*=Math.pow(.02,dt);z.kv*=.9;if(z.st==='wind')z.st='chase';c.x+=(z.x-s*(z.t.w/2+8)-c.x)*Math.min(1,dt*14);c.y=FY;
   if((c.bt-=dt)<=0){c.bt=.5;dogHurtZ(c,z,(c.big?1.5:1)*(dgLv()>1?1.9:1)*fxK());if(!tt&&Math.random()<.4)S.growl(c,{v:.7})}break}
  case 'ow':c.tm-=dt;c.x=clamp(c.x+c.hx*dt,W0+8,W1-8);c.hx*=Math.pow(.02,dt);c.s='yelp';if(c.tm<=0)dgOff(c,0);break;
  case 'save':{const g=P.gb;if(!g){dgOff(c,0);break}if(dgGo(c,P.x+(g.z.x>P.x?-1:1)*9,190,dt,6)){c.f=sgn(g.z.x-c.x)||c.f;c.s='bite';c.ph+=dt*3.4;c.sv=(c.sv||0)+dt;if(c.sv>.4){c.sv=0;S.bark(c);S.growl(c);hitZ(g.z,3*fxK(),false,0,g.z.x,g.z.y-12,1);freeP(g,0);pop(P.x,P.y-40,c.nm+' PULLED YOU OUT!','#ffe0b0');dgOff(c,3)}}else c.sv=0;break}
  case 'bark':c.tm-=dt;c.f=sgn(c.bx-c.x)||c.f;c.v=0;c.s='bark';c.ph=(1-c.tm/.9)*2.999;if(c.tm<.45&&!c.b2){c.b2=1;S.bark(c)}if(c.tm<=0)dgOff(c,0);break;
  case 'grr':c.tm-=dt;c.f=sgn(c.bx-c.x)||c.f;c.v=0;c.s='bite';c.ph=.1+.04*Math.sin(T*50);if(c.tm<=0)dgOff(c,0);break;
  case 'get':{const p=c.p;c.tm-=dt;if(!PK.includes(p)||c.tm<=0||Math.abs(p.x-P.x)>190){dgOff(c,0);break}if(dgGo(c,p.x,118,dt,5)){c.s='sniff';c.ph+=dt*3;if((c.gt=(c.gt||0)+dt)>.22){c.gt=0;S.pick(c,{v:.6});if(p.k==='cash'){PK.splice(PK.indexOf(p),1);collect(p);dgOff(c,0)}else{c.m='bring';c.tm=4}}}break}
  case 'bring':{const p=c.p;c.tm-=dt;if(!PK.includes(p)||c.tm<=0){dgOff(c,0);break}const ok=dgGo(c,P.x,112,dt,8);p.x=c.x+c.f*10;p.y=c.y-9;p.vx=p.vy=0;p.t=Math.max(p.t,.3);if(ok){p.x=P.x+rnd(-2,2);p.y=FY-8;p.vy=-30;dgOff(c,0);c.st=.2;c.pw=1}break}
  case 'dig':c.tm-=dt;c.s='sniff';c.ph+=dt*4;if(Math.random()<dt*22)PT.push({x:c.x+c.f*8,y:FY-1,vx:-c.f*rnd(20,90),vy:rnd(-90,-20),life:.5,c:pick(['#8a7a62','#6b5c48']),s:2,g:300});if((c.bt-=dt)<=0){c.bt=.24;S.thk(c,{v:.35,r:1.5})}
   if(c.tm<=0){const q=Math.random();drop(q<.55?'cash':q<.75?'ammo':q<.9?'flare':'med',c.x+c.f*8,FY-4,{v:10+depth(cur.f),vx:-c.f*20,vy:-120});if(q<.55)drop('cash',c.x+c.f*8,FY-4,{v:8+depth(cur.f),vx:c.f*22,vy:-140});S.bark(c,{r:1.15});pop(c.x,FY-22,'WOOF!','#ffe0b0');if(!run.dgD){run.dgD=1;say('WHAT HAVE YOU GOT THERE, '+c.nm+'?')}dgOff(c,0)}break;
  case 'pet':{const s=sgn(c.x-P.x)||-P.face;c.tm-=dt;if(c.tm<=0||P.mv||!P.onG||muzzle>0||P.gb||Math.abs(c.x-P.x)>44){dgOff(c,0);c.pw=Math.max(c.pw,1);break}if(dgGo(c,clamp(P.x+s*14.5,W0+8,W1-8),70,dt,1)){c.s='sit';c.ph+=dt*2.2}c.f=-s;c.st=1;break}
  case 'hide':if(!P.hid){dgOff(c,0);break}if(dgGo(c,P.x+(c.x<P.x?-5:5),120,dt,2)){c.s='sit';c.ph=0}break;
  // too loud: he makes himself small behind you and is no help at all until it gets quieter
  case 'fear':{if((c.tm-=dt)<=0){c.tm=rnd(1.6,2.6);S.whine(c,{v:.6})}if(dgGo(c,clamp(P.x-P.face*17,W0+8,W1-8),130,dt,P.mv?9:5)){c.s='sit';c.ph=.6;c.v=0;c.f=P.face;c.x+=Math.sin(T*46)*.12}break}
  case 'sad':{const s=sgn(c.x-P.x)||1;if(!dgGo(c,clamp(P.x+s*30,W0+9,W1-9),80,dt,4))break;c.f=-s;c.s='sit';c.ph=.6;if((c.tm-=dt)<=0){c.tm=1.9;S.whine(c)}break}
  default:{// follow. When the floor behind you is on fire or falling down he runs in front
   const lead=!room&&(cur.type==='fall'||cur.type==='fire'&&!cur.ev.out||cur.type==='chase'&&cur.ev.st==='on'),tx=clamp(P.x+(lead?(cur.er?26:-26):-P.face*(run.cat?25:21)),W0+8,W1-8),dx=tx-c.x,a=Math.abs(dx);
   if(c.go?a>3:a>(P.mv?9:15)){c.go=1;dgGo(c,tx,a>46||lead&&a>5&&(tx-c.x)*P.vx>=0?Math.max(150,Math.abs(P.vx)*1.35):a>12?Math.max(74,Math.abs(P.vx)*1.02):52,dt)}
   else{c.go=0;c.v=0;c.st+=dt;if(c.st<.06&&!lead)c.f=P.face;c.s=c.st>5&&c.calm>2?'sit':'idle';c.ph+=dt*(c.s==='sit'?.8:1)}}}
 if(run.cat&&!c.ct&&!tt&&!room){c.ct=1;S.hiss(run.cat.x);say('THEY WILL GET USED TO EACH OTHER.')}
 for(let i=DGM.length-1;i>=0;i--){const m=DGM[i];if((m.t-=dt)<=0||m.z.dead||m.z.st!==m.s)DGM.splice(i,1)}
 for(let i=HRT.length-1;i>=0;i--)if((HRT[i].t+=dt)>HRT[i].d)HRT.splice(i,1)}
// what hides in the dark, on the ceiling or among the ones on the floor gets a mark. Doors and walls only make him growl: something is there, but you do not know what
function dogWarn(c){const s=P.face;let b=null,bd=135;for(const z of Z){if(z.dead||z.dgm||z.qs||z.slp||!(z.st==='lurk'||z.st==='ceil'||z.st==='down'))continue;const d=(z.x-P.x)*s;if(d>-34&&Math.abs(d)<bd){bd=Math.abs(d);b=z}}
 if(b){for(const z of Z)if(!z.dead&&!z.qs&&!z.slp&&(z.st==='lurk'||z.st==='ceil'||z.st==='down')&&Math.abs(z.x-b.x)<46){z.dgm=1;DGM.push({z,s:z.st,t:4.5})}c.m='bark';c.tm=.9;c.bx=b.x;c.b2=0;c.bk=3.2;S.bark(c);pop(c.x+sgn(b.x-c.x)*5,FY-23,'WOOF!','#ffe0b0');if(!run.dgH){run.dgH=1;say('HE SMELLS ONE. WATCH THE RED MARK.')}return true}
 if(room)return false;const u=cur.sur.find(q=>!q.done&&!q.on&&!q.dgm&&q.k!=='drop'&&q.k!=='gold'&&q.k!=='phone'&&(q.x-P.x)*s>-8&&Math.abs(q.x-P.x)<92);
 if(u){u.dgm=1;if(hsh(u.x*.37+cur.f)<.55){c.m='grr';c.tm=1.15;c.bx=u.x;c.bk=5;S.growl(c);pop(c.x,FY-22,'GRRRR...','#ffb08a');if(!run.dgG){run.dgG=1;say('WHAT IS IT, BOY? SOMETHING THERE?')}return true}}return false}
const GETK=new Set(['cash','ammo','med','flare','vial']);
// quiet: he brings what lies around, and once on every storey he may dig something up
function dogFind(c){let b=null,bd=140;for(const p of PK){if(!GETK.has(p.k)||p.vy||p.y<FY-1||p.t<.9||p.k==='cash'&&Math.abs(p.x-P.x)<52)continue;const d=Math.abs(p.x-P.x);if(d>13&&d<bd&&!pitAt(p.x,-6)&&!(cur.gas&&cur.gas.on&&(cur.er?p.x<cur.gas.x:p.x>cur.gas.x))){bd=d;b=p}}
 if(b){c.m='get';c.p=b;c.tm=3;c.gt=0;return}
 if(!room&&!c.dg&&cur.type!=='shop'&&!NOOBJ.has(cur.type)&&!(cur.lul>0)&&(c.gf-=.12)<=0){c.dg=1;c.gf=rnd(9,18);if(Math.random()<.65){c.m='dig';c.tm=1.25;c.bt=0}}}
// ---- a hand on his head: it does you good, too ----
const PETI={k:'pet',x:0,nr:28,ht:30,lb:()=>touchUI?'PET':'PET '+run.dog.nm,fn(){petDog()}};
const nearDog=()=>{const c=run.dog;if(!c||c.fl!==cur||c.rm!==room||c.m||P.mv||P.hid||c.st<.4||c.pw>0||Math.abs(c.x-P.x)>28||c.calm<.4)return null;PETI.x=c.x;return PETI};
function petDog(){const c=run.dog;if(!c)return;c.m='pet';c.tm=1.7;c.ph=0;c.pw=3.2;setFace(sgn(c.x-P.x)||P.face);hearts(c.x,4);S.whine(c,{r:1.12,v:.8});vib(20);mis('dog');P.tn=0;if(cur.pet!==run.dog&&P.hp<P.mhp){cur.pet=run.dog;heal(P.mhp*.03)}if(!run.dgP){run.dgP=1;say(pick(['WHO IS A GOOD BOY? YOU ARE.','EVERYTHING IS A LITTLE LESS BAD NOW.']))}}
// ---- on the stairs he is two steps behind you ----
function dogStairs(dt){const c=run&&run.dog;if(!c||!ST)return;if(c.fl!==cur){c.fl=cur;c.rm=null;dgOff(c,.5);c.dg=0;c.x=P.x-P.face*22}
 const o=ST.ph?(cur.er?-1:1):ST.o,e=o>0?CX1:CX0,tx=P.x-P.face*20;const d=clamp(tx-c.x,-230*dt,230*dt);c.x+=d;if(d)c.f=sgn(d);else c.f=P.face;c.ph+=Math.abs(d)/32;c.s='run';c.m='';c.st=0;c.go=1;c.v=90;const s=(c.x-e)*o;c.y=ST.ph?FY-clamp((s-4)*.6,0,42):FY+Math.max(0,s-4)*.7}
const dogHere=()=>{const c=run&&run.dog;return c&&c.fl===cur&&c.rm===room?c:null};
function drawDog(k){const c=dogHere();if(!c||(c.m==='bite'||c.m==='save')!==!!k)return;drawDogAt(c.co,c.x,c.y,c.f<0,c.y<FY-3&&!ST?'run':c.s,c.y<FY-3&&!ST?.12:c.ph,P.hid?{hit:0}:null)}
// ---- hearts and marks, on the pixel screen ----
const HTP=['.##.##.','#######','#######','.#####.','..###..','...#...'];
function heart(x,y,al,c){bx.globalAlpha=al;for(let j=0;j<6;j++)for(let i=0;i<7;i++)if(HTP[j][i]==='#')R(x-3+i,y-3+j,1,1,j<2&&i===1?'#ffd6d6':c);bx.globalAlpha=1}
function drawDogUI(){for(const h of HRT){if(h.t<0)continue;const k=h.t/h.d;heart(Math.round(uX(h.x)+Math.sin(h.t*5+h.s)*3),Math.round(uY(h.y)-k*17),Math.min(1,(1-k)*2.4),'#ff6a7a')}
 if(state!=='play'||P.dead)return;for(const m of DGM){const z=m.z,X=Math.round(uX(z.x)),b=Math.round(Math.sin(T*8)*1.5);if(X<4||X>UW-4)continue;const y=Math.round(z.st==='ceil'?uY(CEIL+z.h)+5:uY(FY-(z.st==='down'?13:z.h+8)))+b;bx.globalAlpha=Math.min(1,m.t*2);T7('!',X+1,y-8,'#ff5a4a',1,2);bx.globalAlpha=1}}
