// ================= perks you can see working: fire, lightning, ice, blasts, splinters, shock waves =================
// Two of them that fit together make a combo with a name of its own. fx: one of these, tr: the colours of its tray, d2: what the second level does
PERKS.push(
 {id:'fire',n:'HOT LEAD',d:'EVERY 4TH BULLET SETS THEM ON FIRE',d2:'EVERY 2ND BULLET SETS THEM ON FIRE',ic:'k_fire',max:2,fx:1,c:'#ff9a3a',tr:['#7a3c1c','#30140a']},
 {id:'bolt',n:'LIVE WIRE',d:'LIGHTNING JUMPS FROM A HIT TO 2 MORE',d2:'LIGHTNING JUMPS TO 3 MORE, MORE OFTEN',ic:'k_bolt',max:2,fx:1,c:'#8ad0ff',tr:['#3e4680','#121630']},
 {id:'ice',n:'COLD SNAP',d:'HITS SLOW THEM DOWN, THEN FREEZE THEM',d2:'THEY FREEZE TWICE AS FAST',ic:'k_ice',max:2,fx:1,c:'#bfe8ff',tr:['#5a6690','#1c2238']},
 {id:'boom',n:'CHAIN REACTION',d:'1 IN 4 KILLS BLOWS UP',d2:'1 IN 2 KILLS BLOWS UP',ic:'k_boom',max:2,fx:1,c:'#ff7a4a',tr:['#74301e','#2a0e0a']},
 {id:'split',n:'SPLINTERS',d:'A BULLET THAT HITS BURSTS INTO 3',d2:'A BULLET THAT HITS BURSTS INTO 5',ic:'k_split',max:2,fx:1,c:'#ffd08a',tr:['#6a5424','#28200e']},
 {id:'last',n:'LAST WORD',d:'THE LAST BULLET OF A MAGAZINE EXPLODES',d2:'THE LAST 2 BULLETS EXPLODE',ic:'k_last',max:2,fx:1,c:'#ff8a6a',tr:['#6a2c2a','#28100e']},
 {id:'push',n:'BACK OFF!',d:'RELOADING KNOCKS THEM BACK',d2:'RELOADING KNOCKS THEM FARTHER BACK',ic:'k_push',max:2,fx:1,c:'#ffd98a',tr:['#525a70','#1c2028']},
 {id:'quake',n:'HEAVY LANDING',d:'LANDING FROM A JUMP KNOCKS THEM OVER',d2:'LANDING KNOCKS THEM OVER FARTHER AWAY',ic:'k_quake',max:2,fx:1,c:'#e0b878',tr:['#5e4a32','#241a10']},
);
const COMBOS=[
 {a:'fire',b:'boom',n:'WILDFIRE',d:'THE BURNING ONES ALWAYS BLOW UP',c:'#ff8a3a'},
 {a:'fire',b:'last',n:'GRAND FINALE',d:'THE LAST BULLET LEAVES A FIRE BEHIND',c:'#ffb04a'},
 {a:'bolt',b:'push',n:'THUNDERCLAP',d:'RELOADING CALLS THE LIGHTNING',c:'#9ad8ff'},
 {a:'bolt',b:'ice',n:'SUPERCONDUCTOR',d:'LIGHTNING JUMPS TWICE AS FAR AND FREEZES',c:'#a8f0ff'},
 {a:'ice',b:'split',n:'HAILSTORM',d:'THE FROZEN ONES BURST INTO ICE SPLINTERS',c:'#d0f0ff'},
 {a:'ice',b:'quake',n:'BLACK ICE',d:'LANDING FREEZES EVERYTHING CLOSE BY',c:'#b0d8ff'},
 {a:'boom',b:'split',n:'SHRAPNEL',d:'EVERY BLAST THROWS SPLINTERS',c:'#ffc07a'},
 {a:'push',b:'quake',n:'SHOCKWAVE',d:'BOTH REACH MUCH FARTHER',c:'#ffe0a0'},
];
const pkOf=id=>PERKS.find(p=>p.id===id),pkD=p=>P.pk[p.id]>0&&p.d2||p.d,duo=(a,b)=>P.pk[a]>0&&P.pk[b]>0,myCombos=()=>COMBOS.filter(c=>duo(c.a,c.b)),fxLv=()=>PERKS.reduce((n,p)=>n+(p.fx?P.pk[p.id]:0),0);
// the combo that taking this one would finish
const makes=p=>P.pk[p.id]?null:COMBOS.find(c=>c.a===p.id&&P.pk[c.b]||c.b===p.id&&P.pk[c.a]);
// three cards: one or two of the visible kind, the first time two. A missing half of a combo turns up more often than the rest
function perkOffer(){
 const av=shuffle(PERKS.filter(p=>P.pk[p.id]<p.max&&(!p.nd||run.dog))),fx=av.filter(p=>p.fx),pl=av.filter(p=>!p.fx),half=fx.filter(makes),n=Math.min(fx.length,Math.max(3-pl.length,!fxLv()||Math.random()<.45?2:1)),L=[];
 if(half.length&&Math.random()<.55)L.push(half[0]);for(const p of fx)if(L.length<n&&!L.includes(p))L.push(p);return shuffle([...L,...pl.slice(0,3-L.length)])}

const ARCS=[],RINGS=[],GFI=[],BLQ=[];FXA.push(ARCS,RINGS,GFI,BLQ);
// effects grow with your guns and with the building, like everything else that bites
const fxK=()=>{const d=depth(cur.f);return dmgMul()*(1+Math.min(d,8)*.06+Math.max(0,d-8)*.04)};
const NOFX={};let splN=0;// splN: how many bullets of this shot may still burst
// what is special about the shot that is leaving the barrel
function shotFx(o){const k=P.pk;splN=2;if(!(k.fire||k.ice||k.last))return NOFX;let hot=0,lst=0;
 if(k.fire&&(P.hot=(P.hot|0)+1)>=(k.fire>1?2:4)){P.hot=0;hot=1}if(o.m<k.last)lst=1;
 return{hot,lst,c:lst?'#ffe0b0':hot?'#ff9430':k.ice?'#bfe6ff':0,w:lst?3:hot?2:0}}
// hurts only while it is there to be hurt: sleepers are left alone
const pkOK=z=>!z.dead&&z.al>=.12&&!z.qs&&!z.slp&&!(z.fk&&z.st==='idle')&&z.st!=='grab'&&z.type!=='stalk';
// ---- a bullet has hurt somebody ----
function hitFx(z,x,y,a,dm,q){const k=P.pk;
 if(k.split&&!q.sp&&splN>0){splN--;splinters(z,x,y,a,dm*.42,k.split>1?5:3,q)}
 if(k.bolt&&!(P.bz>0)&&jump(x,y,z,k.bolt>1?3:2)){P.bz=k.bolt>1?.75:1.05}
 if(z.dead)return;
 if(q.hot)ignite(z,k.fire>1?1.9:1.4);
 if(q.cold)chill(z,q.cold);else if(k.ice&&!q.sp){const g=G();chill(z,(k.ice>1?.92:.5)/Math.sqrt(g.rate*(g.pel>1?3:1))*(g.ty==='flame'?.34:1))}}
const ignite=(z,t)=>{if(z.t.br!=='stalk'){z.burn=Math.max(z.burn,z.t.boss?t*.4:t);z.cold=0}};
function splinters(z,x,y,a,dm,n,q){for(let i=0;i<n;i++)ray(x,y,a+(i-(n-1)/2)*.4+rnd(-.05,.05),rnd(56,74),dm,0,8,0,{ex:z,sp:1,c:q&&q.c||'#ffd08a',hot:q&&q.hot});HFX.push({x,y,t:0,d:.12,k:.7,a:Math.random(),c:'#ffe0a0'})}
// ---- lightning: from one to the next, the nearest first. It finds the hidden ones, too ----
function jump(x,y,z0,n,dm=3.4*fxK()){const far=duo('bolt','ice'),seen=[z0];let ax2=x,ay2=y,r=far?150:78;if(far)n++;
 for(let i=0;i<n;i++){let b=null,bd=r;for(const z of Z){if(seen.includes(z)||!pkOK(z))continue;const d=Math.hypot(z.x-ax2,(z.y-zh(z)*.55-ay2)*.8);if(d<bd){bd=d;b=z}}
  if(!b)break;seen.push(b);const bx2=b.x,by2=b.y-zh(b)*.55;ARCS.push({x1:ax2,y1:ay2,x2:bx2,y2:by2,t:-i*.045,d:.24,s:Math.random()*99});
  hitZ(b,dm,false,0,bx2,by2,1);for(let j=0;j<4;j++)PT.push({x:bx2,y:by2,vx:rnd(-90,90),vy:rnd(-100,30),life:rnd(.15,.35),c:'#bfe8ff',s:1,g:220,add:1});
  if(!b.dead){if(!b.t.boss)b.stun=Math.max(b.stun,.4);if(far)chill(b,.7)}ax2=bx2;ay2=by2}
 if(seen.length<2)return 0;S.arc(x);return seen.length-1}
// ---- cold: slower and slower, then a block of ice. Big ones take longer, bosses only slow down ----
const FRZ=new Set(['chase','wind','kite','scream','spit','idle']),COLDNO=new Set(['egg','heart','queen','stalk','tent']);
function chill(z,a){if(z.dead||z.frz>0||COLDNO.has(z.type))return;z.cold=Math.min(1,(z.cold||0)+a/(z.t.boss?5:z.t.m>2?1.8:1));z.coT=1.3;if(z.cold>=1)freeze(z,1.7)}
function freeze(z,t){if(z.dead||z.frz>0||z.t.boss||!FRZ.has(z.st)||z.y<FY-1||COLDNO.has(z.type))return;
 z.stun=0;z.atk=0;z.flash=0;z.ff=zFrame(z);z.frz=t;z.cold=0;z.burn=0;z.vx=0;z.kv*=.25;z.st='chase';z.cool=Math.max(z.cool,.5);S.freeze(z);for(let i=0;i<9;i++)frost(z.x+rnd(-6,6),z.y-rnd(2,z.h))}
const frost=(x,y)=>PT.push({x,y,vx:rnd(-12,12),vy:rnd(-22,4),life:rnd(.4,1),c:pick(['#e8f8ff','#a8dcff','#ffffff']),s:Math.random()<.3?2:1,g:16,add:1});
// the ice goes to pieces and takes the body with it
function shatter(z){S.shat(z);HFX.push({x:z.x,y:z.y-z.h*.5,t:0,d:.22,k:1.2,a:0,c:'#c8ecff'});for(let i=0;i<20;i++)PT.push({x:z.x+rnd(-z.t.w,z.t.w)*.5,y:z.y-rnd(1,z.h),vx:rnd(-110,110),vy:rnd(-150,-10),life:rnd(.7,1.5),c:pick(['#8fc4e6','#c9ebfa','#5c93bd','#ffffff']),s:ri(2,4),g:430,bnc:1});for(let i=0;i<8;i++)frost(z.x+rnd(-8,8),z.y-rnd(0,z.h));
 if(duo('ice','split'))for(let i=0;i<7;i++)ray(z.x,z.y-z.h*.5,-2.9+i*.44+(i>3?.62:0),66,3.2*fxK(),0,30,0,{ex:z,sp:1,cold:.6,c:'#d6f2ff',w:2})}
// ---- small blasts: they never hurt you, wake no sleepers and leave the red tanks alone ----
function blast(x,y,dm,r,o={}){snd('boom',x,{v:.42,r:1.4-r*.004});shake(r>40?5:3);BM.push({x,y,t:0,d:.44,r:r*.46,s:Math.random()*99,L:r*2.6});
 for(const z of Z){if(!pkOK(z)||z===o.ex)continue;const d=Math.hypot(z.x-x,(z.y-z.h/2-y)*.6)-z.t.w/2;if(d>=r)continue;hitZ(z,dm*(1-.5*Math.max(0,d)/r),false,sgn(z.x-x)*95,z.x,z.y-z.h/2,1);if(!z.dead){if(!z.t.boss)z.stun=Math.max(z.stun,.35);if(o.hot)ignite(z,1.8)}}
 for(let i=0;i<12;i++){const a=rnd(0,6.28),v=rnd(40,170);PT.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:rnd(.2,.5),c:pick(['#ffe08a','#ffb040','#ff6a1a']),s:ri(1,3),add:1,g:200})}smoke(x,y,4,'#2e2a2c',.4);
 if(duo('boom','split')&&!o.sp)for(let i=0;i<6;i++){const a=-2.85+i*.51+(i>2?.3:0);ray(x+Math.cos(a)*9,y+Math.sin(a)*7,a,62,2.4*fxK(),0,14,0,{ex:o.ex,sp:1,c:'#ffc07a'})}}
// somebody died. True: there is nothing left to lie down
function killFx(z){const k=P.pk,ice=z.frz>0;if(ice)shatter(z);
 if(k.boom&&!z.t.boss&&z.type!=='egg'){const wild=z.burn>0&&k.fire>0;P.bk=(P.bk|0)+(z.type==='rat'?0:1);if(wild||z.type!=='rat'&&(Math.random()<.25*k.boom||P.bk>=7-k.boom*2)){P.bk=0;BLQ.push({x:z.x,y:Math.min(FY-6,z.y-z.h*.45),t:.1,r:wild?38:33,dm:7.5*fxK(),hot:wild,ex:z})}}
 return ice}
// the last bullet of a magazine: a big magazine has to work longer for it, so it goes off harder
function lastBang(x,y){const g=G(),f=duo('fire','last'),b=clamp(Math.sqrt(magOf(P.g)/12),.8,2.6);blast(x,Math.min(y,FY-5),6.5*b*fxK(),f?48:36,{hot:f});if(f)GFI.push({x:clamp(x,W0+12,W1-12),w:24,t:0,l:3.4})}
// the flamer has no last bullet, it has a last breath
function lastBreath(){const a0=P.a;for(let i=0;i<34;i++){const a=a0+rnd(-.55,.55),v=rnd(90,290);FM.push({x:P.mx,y:P.my,vx:Math.cos(a)*v,vy:Math.sin(a)*v-10,life:rnd(.4,.75),ml:.75,hit:[],dm:1.6*dmgMul()})}shake(5);S.flare();if(duo('fire','last'))GFI.push({x:clamp(P.x+P.face*52,W0+12,W1-12),w:26,t:0,l:3.4})}
// ---- waves of air and of stone ----
const near3=(r,f)=>{for(const z of Z)if(pkOK(z)&&z.t.m<99&&z.st!=='lurk'&&Math.abs(z.x-P.x)-z.t.w/2<r&&Math.abs(z.y-P.y)<44)f(z,sgn(z.x-P.x||-P.face))};
function pushOff(){const k=P.pk.push;if(!k||P.pz>0)return;P.pz=2.4;const r=(k>1?62:46)*(duo('push','quake')?1.6:1);RINGS.push({x:P.x,y:P.y-14,r,t:0,d:.34,c:'#ffe2a8'});S.gust();shake(3);
 near3(r,(z,s)=>{hitZ(z,1.2*fxK(),false,s*205*Math.pow(z.t.m,.35),z.x,z.y-z.h/2,1);if(!z.dead&&!z.t.boss){z.stun=Math.max(z.stun,.7);if(z.st==='wind')z.st='chase'}});
 if(duo('bolt','push'))jump(P.x,P.y-18,null,4,4*fxK())}
function quake(){const k=P.pk.quake;if(!k||P.qz>0)return;P.qz=1.9;const r=(k>1?52:38)*(duo('push','quake')?1.6:1),ice=duo('ice','quake');RINGS.push({x:P.x,y:FY,r,t:0,d:.36,c:ice?'#c0e8ff':'#ffd9a0',f:1});S.quak();shake(5);
 for(const s of [-1,1])for(let i=0;i<9;i++)PT.push({x:P.x+s*rnd(4,r),y:FY-1,vx:s*rnd(4,40),vy:rnd(-120,-30),life:rnd(.35,.8),c:pick(['#8a7f72','#6b6257','#a89c88']),a:.8,s:ri(1,3),g:330});
 near3(r,z=>{if(z.y<FY-3)return;hitZ(z,2.4*fxK(),false,0,z.x,z.y-4,1);if(z.dead||z.t.boss)return;if(ice){freeze(z,1.5);if(z.frz>0)return}z.stun=Math.max(z.stun,.95);if(z.st==='wind')z.st='chase';if(z.t.m<4){z.y=FY-1.5;z.vy=-95}})}
// ---- every step ----
function updPF(dt){
 if(P.bz>0)P.bz-=dt;if(P.pz>0)P.pz-=dt;if(P.qz>0)P.qz-=dt;
 for(let i=ARCS.length-1;i>=0;i--)if((ARCS[i].t+=dt)>ARCS[i].d)ARCS.splice(i,1);
 for(let i=RINGS.length-1;i>=0;i--)if((RINGS[i].t+=dt)>RINGS[i].d)RINGS.splice(i,1);
 if(state!=='play')return;
 for(let i=BLQ.length-1;i>=0;i--){const b=BLQ[i];if((b.t-=dt)<=0){BLQ.splice(i,1);blast(b.x,b.y,b.dm,b.r,b)}}
 for(let i=GFI.length-1;i>=0;i--){const g=GFI[i];if((g.t+=dt)>g.l){GFI.splice(i,1);continue}for(const z of Z)if(pkOK(z)&&z.y>FY-10&&z.st!=='lurk'&&Math.abs(z.x-g.x)<g.w+z.t.w/2)ignite(z,.9);if(Math.random()<dt*26)PT.push({x:g.x+rnd(-g.w,g.w),y:FY-rnd(1,8),vx:rnd(-8,8),vy:rnd(-58,-24),life:rnd(.3,.7),c:pick(['#ff7a2a','#ffb040','#ffe08a']),s:ri(1,2),add:1,g:-30})}}
// how cold somebody is, once a step. True while he is a block of ice
function coldZ(z,dt){if(z.cold>0&&(z.coT-=dt)<=0)z.cold=Math.max(0,z.cold-dt*.8);if(!(z.frz>0))return false;z.frz-=dt;z.vx=0;if(z.frz<=0){z.stun=.3;S.crack(z);for(let i=0;i<8;i++)PT.push({x:z.x+rnd(-6,6),y:z.y-rnd(1,z.h),vx:rnd(-50,50),vy:rnd(-60,0),life:.7,c:'#a8d4ec',s:2,g:420})}return true}
// ---- pictures ----
const iceWarm=()=>{for(const g of ['walk','walkB','run'])try{zAt(g,0,'ice')}catch(e){}};
function zigzag(a,w,c,al,amp){const X1=sX(a.x1),Y1=sY(a.y1),X2=sX(a.x2),Y2=sY(a.y2),L=Math.hypot(X2-X1,Y2-Y1)||1,n=Math.max(2,Math.ceil(L/15)),nx2=-(Y2-Y1)/L,ny2=(X2-X1)/L,sd=a.s+Math.floor(T*34)*7.3;ex.globalAlpha=al;ex.fillStyle=c;let x=X1,y=Y1;
 for(let i=1;i<=n;i++){const q=i/n,j=i===n?0:(hsh(sd+i*3.7)-.5)*2*amp,x2=X1+(X2-X1)*q+nx2*j,y2=Y1+(Y2-Y1)*q+ny2*j;line2(ex,x-(w>>1),y-(w>>1),x2-(w>>1),y2-(w>>1),w);x=x2;y=y2}ex.globalAlpha=1}
function drawPF(){
 for(const g of GFI){const k=Math.min(1,g.t*5,(g.l-g.t)*2),X=sX(g.x),Y=sY(FY)+4,W=g.w*RS;light(g.x,FY-8,13,96*k,[1,.52,.18],2.6*k*(1+Math.sin(T*23)*.08),{k:.4,sh:.6,dk:0,wr:.15});glowOn();for(let i=0;i<19;i++){const u=i/18*2-1,h=(26+16*hsh(i*5.1+g.x))*(1-u*u*.7)*(.7+.3*Math.sin(T*15+i*2.3)+.18*Math.sin(T*29+i*4.7))*k;if(h<2)continue;eR(X+u*W-2,Y-h,4,h,'#ff5212',.5);eR(X+u*W-2,Y-h*.62,4,h*.62,'#ffa030',.55);if(i&1)eR(X+u*W-1,Y-h*.36,2,h*.36,'#fff0b0',.75)}glowOff()}
 for(const b of BM)if(b.L){const k=1-b.t/b.d;light(b.x,b.y,16,b.L,[1,.6,.25],5*k*k,{k:.6,sh:.6,dk:0,wr:.2})}
 glowOn();
 for(const a of ARCS){if(a.t<0)continue;const k=1-a.t/a.d;zigzag(a,5,'#2f6cff',.34*k,9);zigzag(a,3,'#7ac4ff',.7*k,9);zigzag(a,1,'#ffffff',k,9);if(a.t<.12){zigzag({...a,s:a.s+31},1,'#a8dcff',.7*k,15)}eR(sX(a.x2)-3,sY(a.y2)-3,7,7,'#dff4ff',k*.8)}
 // a wall of air that runs away to both sides, or the floor boards that jump up one after the other
 for(const r of RINGS){const k=r.t/r.d,e=1-Math.pow(1-k,2),R0=r.r*RS*e,X=sX(r.x),Y=sY(r.y),q=(1-k)*(1-k*.4);
  if(r.f){const n=Math.ceil(r.r*RS/3);for(let i=-n;i<=n;i++){const u=Math.abs(i*3),d=(R0-u)/(12+R0*.24);if(d<0||d>1)continue;const h=(4+15*hsh(i*3.1+r.x))*Math.sin(d*Math.PI)*(.5+.5*q);eR(X+i*3-1,Y+5-h,2,h,r.c,q*.75);eR(X+i*3-1,Y+5-h,2,2,'#ffffff',q*.7)}}
  else for(const s of [-1,1])for(const [m,w,a] of [[1,3,.8],[.84,2,.45],[.68,1,.3]]){let x0=null,y0=0;for(let i=-7;i<=7;i++){const g=i/7,x=X+s*(R0*m)*(.55+.45*Math.cos(g*1.25)),y=Y+g*Math.min(40,16+R0*.5)*m;if(x0!=null){const b=w*(1-Math.abs(g)*.55);ex.globalAlpha=q*a*(1-Math.abs(g)*.5);ex.fillStyle=r.c;line2(ex,x0,y0,x,y,Math.max(1,Math.round(b)))}x0=x;y0=y}}ex.globalAlpha=1}
 glowOff();for(const r of RINGS)light(r.x,r.y-6,13,r.r*2.1,[1,.86,.6],2.2*(1-r.t/r.d),{dk:0,wr:.2,k:.4,sh:.6});
 for(const a of ARCS){if(a.t<0)continue;const k=1-a.t/a.d;light((a.x1+a.x2)/2,(a.y1+a.y2)/2,15,92,[.5,.78,1],3.6*k,{dk:0,wr:.2,k:.4,sh:.6})}
 // the barrel shows what is ready: a spark when the lightning is charged, a glow when the last bullet is up
 if(state!=='play'||P.dead||P.rl>0||P.cp||P.hid)return;const q=G().mz+1,X=sX(P.x+Math.cos(P.a)*q),Y=sY(P.y-16+Math.sin(P.a)*q),m=P.own[P.g].m;
 if(P.pk.bolt&&!(P.bz>0)&&Math.sin(T*31)>.2){glowOn();eR(X+rnd(-4,4),Y+rnd(-4,4),2,1,'#cfeeff',.9);eR(X+rnd(-4,4),Y+rnd(-4,4),1,2,'#7ac4ff',.9);glowOff()}
 if(P.pk.last&&m>0&&m<=P.pk.last){glowOn();disc(ex,X,Y,3+Math.sin(T*22),'#ff6a2a',.55);eR(X-1,Y-1,2,2,'#ffe0a0');glowOff();light(P.x+Math.cos(P.a)*q,P.y-16+Math.sin(P.a)*q,12,30,[1,.5,.2],1.2,{dk:0})}}
// frost creeps over them the colder they are; frozen through they stand in a little heap of ice
function drawIce(z,k,X,Y,fl,o){const a=z.frz>0?1:clamp((z.cold||0)*.75,0,.7);if(a<.08||!z.ic&&!(z.ic=zAt(z.g,z.v,'ice')))return;put(z.ic[0],'ice',k,X,Y,fl,{...o,hit:0,al:a});if(z.frz>0){const j=z.frz<.4?Math.sin(T*70)*.6:0;light(z.x,z.y-z.h*.5,14,42,[.5,.8,1],.9,{dk:0,wr:.3});putProp('frost',z.x+j,z.y+z.oy+1.5,z.v&1)}else if(Math.random()<a*.12)frost(z.x+rnd(-5,5),z.y-rnd(3,z.h))}
// ---- a perk was taken ----
function tookPerk(p,c){if(p.id==='ice'||duo('ice','quake'))setTimeout(iceWarm,60);if(c){banner(c.n,c.d,c.c,1);S.win();vib(60);shake(4)}}
