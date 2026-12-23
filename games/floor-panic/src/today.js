// ================= today's run: one building, one strange rule, and tomorrow another one =================
// The day decides: the weekday picks the rule, the date picks the building and its storeys, so the building stays the same all day and can be learned.
// SV.td {d: day, b: deepest storey of that day, n: tries, r: reward taken}, SV.tc the stamps on the card (one bit for every rule), SV.tn how many cards are full
// run.td which rule this run has (undefined: an ordinary run), run.tk its key
const TDR=[// Sunday first
 {k:'rub',n:'RUBBER BULLETS',d:'BULLETS BOUNCE. HOLD THE TRIGGER AND THEY COME BACK.',ic:'k_ball',c:'#ff8a7a',tr:['#74342e','#2a1210']},
 {k:'moon',n:'MOON DAY',d:'LOW GRAVITY. JUMP TO THE CEILING AND FLOAT DOWN.',ic:'k_moon',c:'#cfd8ff',tr:['#4a5488','#141830']},
 {k:'gun',n:'BORROWED GUN',d:'A BIG GUN WITH ENDLESS AMMO FROM THE START.',ic:'k_rof',c:'#ffb84a',tr:['#6a5424','#28200e']},
 {k:'dark',n:'BLACKOUT',d:'NO LAMP WORKS IN THE WHOLE BUILDING. BRING FIRE.',ic:'b_torch',c:'#ff9a4a',tr:['#3a3032','#0e0c10']},
 {k:'fuse',n:'SHORT FUSE',d:'EVERY ZOMBIE YOU DROP BLOWS UP. KEEP AWAY.',ic:'k_boom',c:'#ff7a4a',tr:['#74301e','#2a0e0a']},
 {k:'perk',n:'PERK PARTY',d:'A NEW PERK ON EVERY FLOOR. BUT THEY ARE TOUGHER.',ic:'b_perk',c:'#d8a0ff',tr:['#5a3c74','#1c1028']},
 {k:'gold',n:'GOLD RUSH',d:'DOUBLE CASH. A GOLDEN RUNNER ON EVERY FLOOR.',ic:'k_greed',c:'#ffd76a',tr:['#74602a','#2a220e']},
];
const TDG=['shotgun','smg','launcher','magnum','ar','flamer','rifle','lmg'];// the borrowed gun changes every week
const STAMPF=4,STAMPR=15,CARDR=100;// so many storeys down for the stamp, samples for it, samples for a full card
const tdDay=(o=0)=>{const q=new Date();return new Date(q.getFullYear(),q.getMonth(),q.getDate()+o)},tdI=o=>tdDay(o).getDay(),tdWk=()=>Math.floor((tdDay().getTime()/864e5+3)/7);
const tdGun=()=>TDG[tdWk()%TDG.length],tdB=()=>{const b=SV.un>1?hotB():0;return b===1&&tdI()===3?0:b},tdIs=k=>!!run&&run.tk===k,GV=()=>run&&run.tk==='moon'?.4:1;
const tdS=()=>{const d=today();if(!SV.td||SV.td.d!==d)SV.td={d,b:0,n:0,r:0};return SV.td},tdOpen=()=>!tdS().r;// tdOpen: there is still a stamp to get today
const infG=id=>!!GUNS[id].inf||!!run&&run.bg===id;// a gun that never runs dry: the pistol, or the borrowed one
function playToday(){initAudio();newMis();tdS().n++;save();newRun(tdB(),0,tdI())}
// before the storeys are built: everybody gets the same ones today
function tdSeed(r,i){r.td=i;r.tk=TDR[i].k;r.dd=today();r.seed=(r.dd*31+SGI*977)>>>0}
const tdSay=()=>{const q=TDR[run.td];return q.k==='gun'?GUNS[run.bg].n+' WITH ENDLESS AMMO.':q.d};
// after the kit is packed
function tdKit(){const q=TDR[run.td];
 if(q.k==='gun'){run.bg=tdGun();giveGun(run.bg,1);P.g=run.bg;P.own[run.bg].r=0}
 if(q.k==='dark')P.fl=8;
 if(q.k==='gold')run.cash*=2;}
// the first look at a storey. Its zombies and loot are already there
function tdFloor(fl){const k=run.tk,e=fl.er?1:-1,x0=fl.er?CX0:CX1;if(!k||fl.type==='shop')return;
 if(k==='perk')drop('perk',x0+e*(fl.f===TOP?64:46),FY-10,{vx:0});
 if(k==='dark')for(const q of [.35,.7])drop('flare',x0+e*(CX1-CX0)*q,FY-6,{vx:0});
 if(k==='gold'){for(let i=0;i<14;i++)PK.push({k:'cash',x:CX0+90+(i+Math.random())*(CX1-CX0-180)/14,y:FY,vx:0,vy:0,t:1,oy:rnd(-1,2),v:ri(3,7)});
  if(fl.type!=='boss'&&fl.type!=='quiet'&&!fl.sur.some(s=>s.k==='gold')){const x=x0+e*rnd(230,380);fl.sur=fl.sur.filter(s=>Math.abs(s.x-x)>50);fl.sur.push({k:'gold',x})}}}
// how much more one of them can take today
const tdHp=()=>tdIs('perk')?1.3:1;
// rules that kill whole crowds call bigger crowds when you make noise: who shoots with care hardly ever meets them
const TDH={rub:1.7,fuse:1.8,perk:1.4,gun:1.2},tdHd=()=>run&&TDH[run.tk]||1;
// ---- short fuse: whoever falls fizzes for a moment and then goes off. Close to it is no good place to be ----
const FUZ=[];FXA.push(FUZ);
function fuseOn(z){if(z.t.boss||STILL.has(z.type)&&z.type!=='gold'||onT())return;const c=CP[CP.length-1];FUZ.push({x:z.x,y:FY-4,t:z.type==='rat'?.25:.5,r:z.type==='rat'?24:z.t.m>2.5?46:36,dm:5.5*fxK()*(z.hd?.4:1),c:c&&Math.abs(c.x-z.x)<2?c:null,ex:z});S.fuse(z)}
function updFuse(dt){for(let i=FUZ.length-1;i>=0;i--){const f=FUZ[i];if(f.c)f.x=f.c.x;f.t-=dt;if(Math.random()<dt*60)PT.push({x:f.x+rnd(-3,3),y:f.y-rnd(0,5),vx:rnd(-50,50),vy:rnd(-110,-30),life:rnd(.12,.3),c:pick(['#ffe08a','#ffb040','#ffffff']),s:1,g:240,add:1});
  if(f.t>0)continue;FUZ.splice(i,1);const j=f.c?CP.indexOf(f.c):-1;if(j>=0)CP.splice(j,1);blast(f.x,f.y-4,f.dm,f.r,f);ash(f.x,8,SPO);
  if(!P.dead&&Math.abs(f.x-P.x)<f.r*.8&&P.y>FY-26)hurtP(7,sgn(P.x-f.x)||1,['#ffe08a','#ffb040','#ff6a1a'])}}
function drawFuse(){for(const f of FUZ){const k=.6+.4*Math.sin(T*50+f.x);light(f.x,FY-8,13,44,[1,.62,.25],1.7*k,{dk:0,wr:.2,k:.4});glowOn();disc(ex,sX(f.x),sY(f.y-2),4+k*3+(f.t<.12?5:0),'#ff8a2a',.6);disc(ex,sX(f.x),sY(f.y-2),2+k,'#fff0c0',.9);glowOff()}}
// ---- rubber bullets: up to three times off a wall, the floor, the ceiling, or somebody. A kill round the corner pays ----
const BNC=3;
function bounce(x,y,a,zed,len,dm,pr,kb,q){const n=(q.bn|0)+1;if(n>BNC||q.sp)return;let b;
 if(zed)b=Math.cos(a)>0?-rnd(.5,1.15):Math.PI+rnd(.5,1.15);// up and on, over the heads of the first ones
 else if(y>=FY+5||y<=CEIL+1)b=-a;else b=Math.PI-a;
 // keep the trigger down and some of them come straight back at you
 const bk=zed&&P.ht>.9&&Math.random()<Math.min(.34,(P.ht-.9)*.2);if(bk)b=Math.atan2(P.y-11-y,P.x-x)+rnd(-.15,.15);
 S.ping(x,{r:1+n*.09});HFX.push({x,y:Math.min(y,FY),t:0,d:.1,k:.45,a:Math.random(),c:'#ffd0c0'});
 ray(x+Math.cos(b)*1.5,clamp(y,CEIL+.6,FY+5.4)+Math.sin(b)*1.5,b,Math.max(120,len),dm*(zed?.7:1),pr,kb,0,{...q,bn:n,c:bk?'#ff3a2a':'#ff9a8a',w:2,lst:0,bk})}
function ownGoal(d){hurtP(3,d,['#ffd0c0','#ff8a7a','#ff5a4a']);if(!run.rcN){run.rcN=1;say('YOUR OWN BULLETS COME BACK. SHORT BURSTS.')}}
function trick(z){const v=3+Math.round(depth(cur.f)*.4);run.cash+=v;run.earned+=v;pop(z.x,z.y-z.h-12,'TRICK SHOT +$'+v,'#ffb0a0')}
// ---- how the day is going ----
function tdDeep(){const s=SV.td;if(run.td==null||!s||s.d!==run.dd)return;const n=TOP-cur.f;if(n>s.b){s.b=n;save()}if(n>=STAMPF&&!s.r)stamp()}
function stamp(){SV.td.r=1;SV.sm=(SV.sm|0)+STAMPR;run.smM=(run.smM|0)+STAMPR;SV.tc=(SV.tc|0)|1<<run.td;TOA.push({t:0,h:'STAMP OF THE DAY',b:TDR[run.td].n,r:STAMPR,c:TDR[run.td].c});
 if(SV.tc===127){SV.tc=0;SV.tn=(SV.tn|0)+1;SV.sm+=CARDR;run.smM+=CARDR;TOA.push({t:0,h:'THE CARD IS FULL!',b:'ALL SEVEN RULES',r:CARDR,c:GLD})}S.toast();save()}
const stampN=()=>{let n=0;for(let i=0;i<7;i++)n+=(SV.tc|0)>>i&1;return n};
// ---- the title: today's rule on a card of its own ----
function drawTodayBtn(){const q=TDR[tdI()],s=tdS(),op=tdOpen(),w=PORT?UW-10:Math.max(94,tw(q.n)+36),h=PORT?25:30,x=PORT?5:UW-w-5,y=PORT?shortT()?72:Math.round(sB+12)-h-4:(bigT()?36:27)+5,hov=!touchUI&&inR(mouse,{x,y,w,h});
 btns.push({x,y,w,h,fn:()=>openMeta('tdy'),dis:false});slabP(x,y,w,h,hov?'#4c5563':'#343b46',0);if(op)rimF(x,y,w,h,q.c,.4+.35*Math.sin(T*4));tray(x+3,y+3,h-4,h-6,...q.tr);picIn(q.ic,x+3,y+3,h-4,h-6,1);
 const tx=x+h+4;if(PORT){T7('TODAY',tx,y+4,GLD);T7(q.n,tx,y+14,q.c);{const L=op?'STAMPS '+stampN()+'/7':'BEST: '+s.b+' DOWN';text(bx,L,x+w-(op?11:6),y+5,op?'#c8ccd4':GRNC,1,2)}text(bx,op?'NEW RULE EVERY DAY':'PLAY AGAIN',x+w-(op?11:6),y+15,'#9aa0aa',1,2)}
 else{T7('TODAY',tx,y+5,GLD);text(bx,op?stampN()+'/7':'DONE',x+w-(op?10:5),y+6,op?'#c8ccd4':GRNC,1,2);text(bx,q.n,tx,y+18,q.c,1)}if(op)dotR(x+w-2,y+3)}
// ---- its page: what is different today, the card with the seven stamps, and what comes tomorrow ----
function drawStamps(x,y,w,h){const cw=Math.floor((w+3)/7)-3,x0=Math.round(x+(w-(cw+3)*7+3)/2),i0=tdI();TDR.forEach((q,i)=>{const X=x0+i*(cw+3),on=(SV.tc|0)>>i&1,now=i===i0;tray(X,y,cw,h,on?q.tr[0]:now?'#4a4430':'#2a2d34',on?q.tr[1]:'#15171b');picIn(q.ic,X,y,cw,h,2,0,on?1:now?.75:.36);
  if(now&&HR>1)rimF(X,y,cw,h,GLD,.6+.3*Math.sin(T*5));else if(now){const c=Math.sin(T*5)>0?GLD:'#fff';R(X,y,cw,1,c);R(X,y+h-1,cw,1,c);R(X,y,1,h,c);R(X+cw-1,y,1,h,c)}if(on&&HR>1)lampF(X+cw-5,y+h-5,2);else if(on){R(X+cw-7,y+h-7,6,6,'#000');R(X+cw-6,y+h-4,1,2,GRNC);R(X+cw-5,y+h-3,1,2,GRNC);R(X+cw-4,y+h-5,1,3,GRNC);R(X+cw-3,y+h-6,1,3,GRNC)}})}
function drawTodayUI(){
 dim(.88);const q=TDR[tdI()],b=STG[tdB()],s=tdS(),sm=UH<200,w=Math.min(UW-8,PORT?200:330),bb=Math.max(mH(21),25),x=Math.round((UW-w)/2),in2=w-16,L=wrap7(q.d,in2),ph=sm?38:62,sh=sm?20:25,h=25+ph+5+11+L.length*10+2+9+sh+4+9+bb+7,y=Math.max(1,Math.round((UH-h)/2));
 panel(x,y,w,h);T7('TODAY',x+9,y+7,GLD,0,2);text(bx,b.n,x+w-9,y+6,b.col,1,2);text(bx,b.fl+' FLOORS, THE SAME ALL DAY',x+w-9,y+14,'#9aa0aa',1,2);let Y=y+25;
 // a picture from the game, or a tray with the sign of the rule while it is loading
 if(!photo({id:'t_'+q.k,ic:q.ic},x+8,Y,in2,ph,false)){tray(x+8,Y,in2,ph,...q.tr);picIn(q.ic,x+8,Y,in2,ph,4)}
 Y+=ph+5;T7(q.k==='gun'?q.n+': '+GUNS[tdGun()].n:q.n,UW/2,Y,q.c,1);Y+=11;L.forEach((l,i)=>T7(l,UW/2,Y+i*10,'#d8d5cc',1));Y+=L.length*10+2;
 text(bx,s.r?'STAMP DONE. BEST TODAY: '+s.b+' FLOORS DOWN':STAMPF+' FLOORS DOWN: A STAMP AND '+STAMPR+' SAMPLES',UW/2,Y,s.r?GRNC:'#c8ccd4',1,1);Y+=9;drawStamps(x+8,Y,in2,sh);Y+=sh+4;
 text(bx,(PORT?'':'ALL SEVEN STAMPS: +'+CARDR+' SAMPLES     ')+'TOMORROW: '+TDR[tdI(1)].n,UW/2,Y,'#9aa0aa',1,1);Y+=9;
 const bw=Math.floor((in2-4)/3);btn(x+8,Y,bw,bb,'BACK',closeMeta);btn(x+12+bw,Y,in2-bw-4,bb,'PLAY',playToday,{pri:1,k:2});if(kp.Escape)closeMeta();else if(kp.Enter||kp.Space)playToday()}
// one line for the pause and the end screens
const tdLine=()=>run.td==null?'':'TODAY: '+TDR[run.td].n;
