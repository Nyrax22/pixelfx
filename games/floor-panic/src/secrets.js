// ================= locked homes: a fire axe opens any door you like, and no two homes behind them are alike =================
// SEC: one entry per home. gen builds it, go puts the dead in it, upd runs it, dr / md / fr draw behind the dead, behind you and in front of you
const AXMAX=6,SEC={},SXN=[];
const SX=(k,o)=>{SEC[k]=o;SXN.push(k)};
const lockD=d=>!!d.sx&&!d.rm&&!d.nk,blowsN=d=>d.bd?5:3;
const lbOf=it=>typeof it.lb==='function'?it.lb(it):it.lb;
// moments with no time for anybody's home
const noHome=()=>{const e=cur.ev,t=cur.type;return!!cur.hd||rushOn()||locked()||setOn()||(t==='wave'||t==='surv'||t==='chase')&&e.st==='on'||t==='fire'&&!e.out||t==='boss'&&!!e.aw&&(!e.done||e.ls>0)};
// the first doors of a run hide the friendlier homes; after that all of them, each once before any comes back
const EASYS=['disco','party','cat','ducks','pizza','gnome','robo','toilet','ice'];
function secGen(fl,Rr){if(fl.type==='shop')return;const b=run.xbag||(run.xbag=[...shuffle(SXN.filter(k=>!EASYS.includes(k)),Rr),...shuffle(EASYS.filter(k=>SEC[k]),Rr)]);
 for(const d of fl.doors)if(!d.rm&&!d.nk&&!d.sx)d.sx=bagPick(b,()=>[...SXN],Rr)}
// most storeys still have a fire axe behind glass
function axeCase(fl,Rr,spot){if(fl.type==='shop'||fl.f<2||fl.f===TOP||NOOBJ.has(fl.type)||fl.type==='chase')return;
 const x=spot(CX0+140+Rr()*(CX1-CX0-280),380);if(x==null)return;fl.props=fl.props.filter(p=>Math.abs(p.x-x)>24);fl.inter.push({x,k:'axec'});for(const k of ['scr','hz'])fl[k]=fl[k].filter(q=>q.x>x+14||q.x+tw(q.s,q.k)/RS<x-14)}

// ---- which locked door you are standing at ----
function nearLock(){let b=null,bd=11;for(const d of cur.doors){if(!lockD(d)||d.pend||d.ot>0)continue;const q=Math.abs(P.x-d.x-11);if(q<bd){bd=q;b=d}}
 return b?b.lk||(b.lk={k:'lock',x:b.x+11,d:b}):null}
const lockLab=it=>it.d.brk?'LOOK INSIDE':noHome()?'NO TIME!':P.ax>0?'BREAK IN':'NO AXE';
const lockBad=it=>noHome()||!it.d.brk&&P.ax<1;
function useLock(it){const d=it.d;
 if(noHome()){S.deny();say('NO TIME! THEY ARE COMING!');return}
 if(d.brk){breakIn(d,1);return}
 if(P.ax<1){S.deny();pop(P.x,P.y-34,'NO AXE','#ff6a5a');if(!run.axH){run.axH=1;say('THAT WAS MY LAST AXE.','FIRE CASES AND TRADERS HAVE NEW ONES.')}return}
 const f=P.x<it.x-2?1:P.x>it.x+2?-1:P.face;P.cp={d,t:0,n:0};P.face=f;P.tn=0;P.a=f>0?0:Math.PI;P.vx=P.kx=0;P.jb=0;P.nag=0}
// called while he swings: what is left of your steering. Walking, jumping, shooting or a bite makes him stop; the damage to the door stays
const CHT=.5,CHH=.6;
function updChop(dt,mv){const c=P.cp,d=c.d,x=d.x+11,w=!!(ctrl.F||tap.on||keys.KeyJ||keys.KeyX||mouse.down&&mouse.in);if(!mv)c.r=1;if(!w)c.w=1;
 if(!lockD(d)||d.brk||!P.onG||P.jb>0||P.hurtT<.04||c.r&&mv||c.w&&w||noHome()){P.cp=null;return mv}
 P.vx=0;P.x+=(x-P.face*7-P.x)*Math.min(1,dt*16);const o=c.t;c.t+=dt/CHT*(1+lab('axe')*.1);
 if(o%1<CHH&&(c.t%1>=CHH||Math.floor(c.t)>Math.floor(o)))chopHit(c);return 0}
const chopF=c=>{const p=c.t%1;return p<.18?(c.n?5:0):p<.36?1:p<.52?2:p<CHH?3:4};
function chopHit(c){const d=c.d,x=d.x+11,f=P.face,k=blowsN(d);c.n++;d.dmg=(d.dmg|0)+1;d.kn=.16;S.chop(x);shake(d.bd?2.4:3.2);vib(18);hitstop=.03;
 chips(x+f*4,FY-25,7+d.dmg*2,-f);dust(x+f*3,FY-24,3);sparks(x+f*4,FY-26,3);if(d.bd&&d.dmg<4){S.crack(x);chips(x,FY-12-d.dmg*9,8,-f)}
 loud(.06);alertZ(x,110);if(d.dmg>=k){breakIn(d);return}
 if(d.dmg===k-1){const q=SEC[d.sx];if(q)LX.push({x,y:FY-24,r:46,t:0,d:.5,c:q.c,i:2.4})}}
// the home gets its shape: the door sits at one end, so there is a long way in
function secShape(rm){const q=SEC[rm.sx],w=q.w||250,s=rm.dc+w-44>BW-12?-1:rm.dc-w+44<12?1:rm.sd&1?1:-1;rm.w=w;rm.x0=s>0?rm.dc-44:rm.dc-w+44;rm.x1=rm.x0+w;rm.s=s;rm.far=s>0?rm.x1-12:rm.x0+12}
function breakIn(d,free){
 const x=d.x+11,q=SEC[d.sx];P.cp=null;if(!free){P.ax--;run.axN=(run.axN|0)+1;mis('axe')}
 d.brk=1;d.axd=1;d.bd=0;d.ot=0;d.op=0;d.pend=null;d.lk=null;S.smash(x);if(!free)S.chop(x);shake(free?4:8);vib(35);hitstop=.05;chips(x,FY-24,free?6:20,-P.face);chips(x,FY-12,free?4:10,P.face);dust(x,FY,14);smoke(x,FY-20,5,'#6e665c',.35);
 LX.push({x,y:FY-24,r:90,t:0,d:.45,c:q.c,i:4});loud(free?.05:.16);alertZ(x,170);
 const rm=d.rm=mkRoom(cur,d,Math.random);rm.sx=d.sx;secShape(rm);cur.inter.push({x,k:'room',d});cur.sur=cur.sur.filter(s=>s.d!==d);if(cur.rs&&cur.rs.ds)cur.rs.ds=cur.rs.ds.filter(q=>q!==d);
 near=null;if(!SV.axd){SV.axd=1;save();say('WHAT IS THAT LIGHT? '+(touchUI?'TAP USE':'PRESS E')+' TO GO IN.')}}
function takeAxe(it){it.used=1;S.glass(it.x);sparks(it.x,FY-26,8);shake(3);loud(.1);addAxe(2)}
function addAxe(n){const o=P.ax;P.ax=Math.min(AXMAX,P.ax+n);pop(P.x,P.y-34,P.ax>o?'AXE +'+(P.ax-o):'AXES FULL','#ffb07a');S.pick();if(!run.axT){run.axT=1;say('A FIRE AXE. ANY LOCKED DOOR IS MY DOOR NOW.')}}

// ---- inside ----
const doorX=(rm,u)=>Math.round(rm.dc+rm.s*u);// u: how far in, seen from the door
function genSecret(rm){
 const q=SEC[rm.sx],d=depth(rm.fl.f),Rr=rng(rm.sd);
 Object.assign(rm,{k:'sx',gen:1,pal:q.pal||RMT.HOME[Rr()*4|0],inter:[{k:'exit',x:rm.dc}],st:{Z:[],PK:[],CP:[],FL:[]},ev:{},shut:0,gasK:0,wins:[],art:[],props:[],mk:[],lurk:[],rg:1,lamp:{x:doorX(rm,rm.w*.36),on:!q.dark},la:0,lt:1,tg:null,ob:q.ob||null});
 if(q.rug!==0&&rm.pal[1]!=='tile')rm.rug=doorX(rm,q.rug||96);
 q.gen(rm,{d,Rr,L:rm.w-58,X:u=>doorX(rm,u),p:(k,u,o)=>rm.props.push({x:doorX(rm,u),k,...o}),
  i:(k,u,o)=>{const it={k,x:doorX(rm,u),used:0,...o};rm.inter.push(it);return it},
  l:(k,u,o)=>rm.st.PK.push({k,x:doorX(rm,u),y:FY,vx:0,vy:0,oy:Rr()*3-1,t:1,...o})})}
// the first time you walk in: its name, and how many of them you have seen so far
function secFirst(rm){const q=SEC[rm.sx],L=SV.sec||(SV.sec=[]),nw=!L.includes(rm.sx);if(nw){L.push(rm.sx);save()}
 if(q.go)q.go(rm,(ty,u,o)=>{const z=mkZ(ty,doorX(rm,u),false,{wan:0,...o});return z});
 banner(q.n,(nw?'NEW SECRET HOME  ':'SECRET HOME  ')+L.length+' / '+SXN.length,q.cs,1);if(q.say)say(...q.say)}
function updSec(dt){
 updCat(dt);
 if(room){const q=room.sx&&SEC[room.sx];if(q&&q.upd)q.upd(room,dt,room.ev);return}
 // somebody is at home: you hear it through the door
 if(P.dead||evBusy())return;for(const d of cur.doors){if(!lockD(d)||d.brk||Math.abs(d.x+11-P.x)>74)continue;
  if(!SV.axs&&P.ax>0&&(!tutOn()||TUT.s>1)&&Math.abs(d.x+11-P.x)<46&&aliveN()<1){SV.axs=1;save();say('SOMETHING IS IN THERE.','MY AXE OPENS ANY LOCKED DOOR.')}
  d.ct=(d.ct==null?.3:d.ct)-dt;if(d.ct<=0){const q=SEC[d.sx];d.ct=q.nt||rnd(2.6,4.4);if(q.nb)q.nb(d.x+11)}}}

// ---- doors: a light under the locked ones, notches, a hole, and what the axe leaves ----
const AXL={},GLC={};
// what still hangs in the frame
function axedLeaf(th){if(AXL[th.n])return AXL[th.n];const L=doorLeaf(th),w=44,h=88,R2=rng(311),A2=[],B2=[],C2=[],D2=[];let a=10,b=4,c=5,e=12;
 for(let y=0;y<h;y++){if(y%3===0){a=clamp(a+(R2()*7-3.5|0),4,14);b=clamp(b+(R2()*5-2.5|0),0,6)}A2.push(a);B2.push(b)}
 for(let x=0;x<w;x++){if(x%3===0){c=clamp(c+(R2()*7-3.5|0),1,10);e=clamp(e+(R2()*9-4.5|0),2,17)}C2.push(c+(R2()<.12?4:0));D2.push(e+(R2()<.14?5:0))}
 const keep=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&(x<A2[y]||x>=w-B2[y]||y<C2[x]||y>=h-D2[x]),cv=mk(w,h),nv=mk(w,h),g=cv.getContext('2d'),g2=nv.getContext('2d');g.drawImage(L.cv,0,0);g2.drawImage(L.nv,0,0);
 const im=g.getImageData(0,0,w,h),n=g2.getImageData(0,0,w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!keep(x,y)){im.data[i+3]=n.data[i+3]=0;continue}
  if(!keep(x+1,y)||!keep(x-1,y)||!keep(x,y+1)||!keep(x,y-1)){const m=.75+R2()*.5;im.data[i]=Math.min(255,186*m);im.data[i+1]=Math.min(255,142*m);im.data[i+2]=Math.min(255,92*m)}}
 g.putImageData(im,0,0);g2.putImageData(n,0,0);return AXL[th.n]={cv,nv}}
// the colour of a home, falling out into the corridor
function glowC(cs){if(GLC[cs])return GLC[cs];const c=mk(40,86),g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,86);q.addColorStop(0,cs+'18');q.addColorStop(.55,cs+'4a');q.addColorStop(1,cs+'a0');g.fillStyle=q;g.fillRect(0,0,40,86);return GLC[cs]=c}
function drawAxed(d,th,X,Y){const L=axedLeaf(th),q=SEC[d.sx],k=d.vis?.4:.8+.2*Math.sin(T*2.6+d.x);
 ex.globalAlpha=k;ex.drawImage(glowC(q.cs),X+2,Y+2);ex.globalAlpha=1;ax.drawImage(L.cv,X,Y);nx.drawImage(L.nv,X,Y);ex.globalCompositeOperation='destination-out';ex.drawImage(L.cv,X,Y);ex.globalCompositeOperation='source-over';
 light(d.x+11,FY-16,9,d.vis?40:64,q.c,(d.vis?.7:1.6)*k,{wr:.35,dk:.1});for(let i=0;i<7;i++){const h=hsh(d.x+i*3.7);aR(X-10+h*62,WB+3+hsh(i*9+d.x)*18,4+hsh(i+d.x)*9,2,h<.5?'#7a5636':'#9a7048');aR(X-10+h*62,WB+5+hsh(i*9+d.x)*18,4+hsh(i+d.x)*9,1,'#2a1c12')}}
// notches first; before the last blow you can see in
function drawNotch(d,X,Y){const k=blowsN(d),n=d.dmg|0,q=SEC[d.sx],cx=X+22,cy=Y+37,cut=(x,y,w,h,s,g)=>{for(let j=0;j<h;j++){const u=(j+.5)/h*2-1,r=Math.round(w*Math.sqrt(1-u*u)*(.7+.5*hsh(j*3.1+s))),o=Math.round((hsh(j*1.7+s)-.5)*3+u*3);aR(x+o-r-1,y+j,r*2+2,1,'#b88a58');aR(x+o-r,y+j,r*2,1,'#0b0908');nR(x+o-r,y+j,r*2,1,0);if(g>0)eR(x+o-r,y+j,r*2,1,q.cs,g)}};
 if(n>0)cut(cx-7,cy-15,3,11,1,0);if(n>1&&k>3||n===1&&k===3)cut(cx+8,cy+6,3,10,4,0);
 if(n>=k-1){cut(cx+1,cy-7,8,24,7,.75);if(Math.sin(T*1.7+d.x)>.2){eR(cx-3,cy+3,2,2,'#ffd08a');eR(cx+3,cy+3,2,2,'#ffd08a')}light(d.x+11,FY-24,8,30,q.c,1,{dk:0,wr:.3})}
 else if(n>2)cut(cx,cy-5,5,16,11,.35)}
function drawClue(d,X,Y){const q=SEC[d.sx];if(!q||d.brk)return;const nr=P&&Math.abs(P.x-d.x-11)<60&&!onT(),a=(.34+.16*Math.sin(T*2.1+d.x))*(nr?1.6:1);eR(X+4,Y+86,36,2,q.cs,a);eR(X+7,Y+85,30,1,q.cs,a*.5);eR(X+21,Y+22,2,2,q.cs,Math.min(1,a*1.4));
 if(nr)light(d.x+11,FY-2,8,26,q.c,.9*a,{dk:0,wr:.5})}

// ---- small tools for the homes ----
const zN=(a,b,m=9)=>Math.min(m,Math.round(a+depth(cur.f)*b));
const conf=(x,y,n)=>{for(let i=0;i<n;i++)PT.push({x:x+rnd(-5,5),y,vx:rnd(-95,95),vy:rnd(-175,-30),life:rnd(.8,1.9),c:pick(['#ff5a6a','#ffd24a','#5ad0ff','#7ae07a','#ff8af0','#ffffff']),s:ri(1,3),g:170,dr:1.5})};
const nrx=(x,r)=>!P.dead&&Math.abs(P.x-x)<r;
// people who stand there until something wakes them
const CALM={still:1,dance:1,gnm:1};// busy with something else: you can squeeze past them
BR.still=(z,dt,dx)=>{if(z.st!=='idle'){z.br=z.t.br||'mel';z.fa=null;z.hy=0;if(z.wkf)z.wkf(z);return false}halt(z,dt);if(z.lk)z.face=sgn(dx);return true};
const wakeR=(k)=>{for(const z of Z)if(!z.dead&&(z.st==='idle'||z.st==='down'))wake(z)};
// a hat sits a little behind and above the eyes
const hatOn=h=>(z,X,Y,f,fl)=>{if(!f||!f.e.length||z.st==='down'||z.st==='rise')return;const k=z.k||1,d=fl?-1:1;put(PAT,0,PID[h],X+d*Math.round((f.e[0]-3)*k),Y+Math.round((f.e[1]-4)*k),fl,k!==1?{sx:k,sy:k}:null)};
// your own picture, for mirrors and screens
function drawMe(X,Y,fl,al){const is=infS(),pk2='p'+is,pl=atlas('pl',pPal(is),pk2,FPL),k=P.mv?frCy('pl',P.mv<0?'back':'run',P.leg):P.onG?GR.pl.an.idle[0]:GR.pl.an.jump[0],o={al};put(pl,pk2,k,X,Y,fl,o);const up=atlas('pu_'+P.g,gPal(is,P.g),pk2,FPL);put(up,pk2,GR['pu_'+P.g].an.aim[0]+aimI(),X,Y-Math.round(GR.pl.hip[k]),fl,o)}

// ---- a cat that decided you belong to it ----
const CATP={1:'#d88a7a',3:'#c98a42',27:'#8f5a26',22:'#ece2cc',10:'#7ae07a',11:'#8a2f2a'};
const catA=()=>atlas('cat',CATP,'c',FPL);
function drawCatAt(x,y,fl,an,ph){const at=catA(),X=sX(x),Y=sY(y);shadow(x,11,.7,y+.5);const f=put(at,'c',an==='hiss'?frIn('cat','hiss',ph):frCy('cat',an,ph),X,Y,fl);if(f&&f.e.length&&an!=='sleep'){glowOn();for(let i=0;i<f.e.length;i+=2)eR(X+(fl?-f.e[i]-1:f.e[i]),Y+f.e[i+1],1,1,'#b8ff9a',.7);glowOff()}}
function getCat(x,y){run.cat={x,y,vy:0,f:P.face,s:'sit',t:0,ph:0,cn:rnd(16,26),st:0};S.meow(x)}
function updCat(dt){const c=run&&run.cat;if(!c||!P)return;c.t+=dt;c.cn-=dt;c.hs=Math.max(0,(c.hs||0)-dt);const lim=room?1e9:VW*.75+20;
 if(c.fl!==cur||c.rm!==room||Math.abs(c.x-P.x)>lim){c.fl=cur;c.rm=room;c.x=clamp(P.x-P.face*12,W0+5,W1-5);c.y=FY}
 if(c.y<FY){c.vy+=560*dt;c.y=Math.min(FY,c.y+c.vy*dt)}else c.vy=0;
 // it knows before you do
 if(!room&&c.hs<=0&&!evBusy()){const s=cur.sur.find(s=>!s.done&&!s.on&&!s.ct&&s.k!=='drop'&&s.k!=='gold'&&s.k!=='phone'&&(s.x-P.x)*P.face>-10&&Math.abs(s.x-P.x)<84);if(s){s.ct=1;c.hs=1.5;c.f=sgn(s.x-c.x);S.hiss(c.x);S.meow(c.x,{r:.62});pop(c.x,FY-14,'HSSS!','#ffb04a');if(!run.catH){run.catH=1;say('THE CAT SMELLS SOMETHING AHEAD.')}}}
 if(c.hs>0){c.s='hiss';return}
 const tx=clamp(P.x-P.face*13,W0+5,W1-5),dx=tx-c.x,run2=Math.abs(dx)>34;if(c.go?Math.abs(dx)>3:Math.abs(dx)>14){c.go=1;const v=run2?112:62;c.x+=sgn(dx)*Math.min(Math.abs(dx),v*dt);c.f=sgn(dx);c.ph+=v*dt/17;c.s='walk';c.st=0;if(pitAt(c.x)&&c.y>=FY)c.y=FY-7}else{c.go=0;c.st+=dt;c.s=c.st>11?'sleep':'sit';if(c.st<.1)c.f=P.face}
 // and it finds things under the furniture
 if(c.cn<=0&&state==='play'&&!P.dead){c.cn=rnd(20,32);if(aliveN()<3){drop('cash',c.x,FY-6,{v:9+depth(cur.f),vx:0,vy:-120});S.meow(c.x);pop(c.x,FY-13,pick(['MEOW','MRRP','MEOW?']),'#ffe0b0')}}}
function drawCat(){const c=run&&run.cat;if(!c||c.fl!==cur||c.rm!==room||onT())return;drawCatAt(c.x,c.y,c.f<0,c.s,c.s==='hiss'?.4+.4*Math.sin(T*20):c.s==='walk'?c.ph:c.t*(c.s==='sleep'?.35:.5))}
