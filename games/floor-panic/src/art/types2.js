'use strict';
// Monsters added later: the door carrier, ghosts and vermin for every building, the toys of building 4 and the nest of building 5.
const H=require('./human.js'),{M,V,RX,RY,RZ,Fr,Model,noise3,clamp}=H;
const {zed,ground,shift}=require('./zed.js');
const {sin,cos,PI,max,min,abs}=Math,S=x=>sin(x*2*PI),C=x=>cos(x*2*PI),pos=x=>max(0,x),lerp=(a,b,t)=>a+(b-a)*t;
module.exports=(T,{sham,back,fwd,mix,keys})=>{
// ---------------- the door carrier: hides behind a door it tore off, only its head and feet show ----------------
const door=(m,{pf,ps})=>{const f=pf.sub(6.1,3.6+(ps.dy||0),.6,RZ(-3-(ps.dr||0)),RY(-16));m.group(.0);m.box(f,[0,0,0],[.7,8.6,5.0],.2,(x,y,z)=>noise3(x*1.2,y*.18+4,z*1.6)>.62?M.leather:M.wood);
 for(const y of [4.3,-3.6]){m.box(f,[.62,y,0],[.24,y>0?2.7:3.5,3.6],.1,M.leather);m.box(f,[.82,y,0],[.18,y>0?2.1:2.9,2.9],.1,M.wood)}
 m.ell(f,[1.1,.4,-4.0],[.55,.6,.6],M.yellow);for(const y of [6.4,-6.6])m.box(f,[.2,y,5.0],[.7,1.1,.4],.1,M.metal);
 m.box(f,[.9,1.2,.6],[.2,.8,5.0],.1,M.band,{rot:RX(24)});m.box(f,[.95,1.2,2.2],[.25,.35,.35],.1,M.metal,{rot:RX(24)})};
const dA={yaw:34,sp:[10,0,0],ch:6,nk:10,hd:[-6,-4,6],an:[58,-8,34,-20],af:[62,-6,30,-20],jaw:18};
T.shld={o:{seed:14,hair:'bald',slN:1.7,slF:1.2,coverN:1.7,coverF:1.4,blood:.6,front:0,d:{chest:[2.4,2.8,3.0],belly:[2.2,2.3,2.6],armR:1.3,legR:1.65,shW:2.95,neck:4.3},extra:door},
 an:{idle:[4,t=>({...dA,n:[8,5,14,4],f:[-12,5,10,10],sp:[10+1.5*S(t),0,0],dy:.25*S(t)})],
  walk:[12,t=>({...dA,...sham(t,17,15),sp:[10+2*C(t*2),4*S(t),2*C(t)],dy:.5*C(t*2),dr:1.5*S(t)})],
  wind:[3,t=>({...dA,n:[16,5,16,-2],f:[-18,5,12,8],sp:[lerp(6,-10,t),0,0],an:[lerp(80,128,t),4,30],af:[lerp(80,128,t),4,30],dy:lerp(1,7,t),dr:lerp(0,-26,t),hd:[-14,0,0],jaw:36})],
  atk:[3,t=>({...dA,n:[30,5,26,-4],f:[-26,5,10,14],sp:[lerp(14,30,t),0,0],an:[lerp(110,56,t),4,20],af:[lerp(110,56,t),4,20],dy:lerp(5,-1,t),dr:lerp(-14,16,t),jaw:lerp(36,18,t)})],
  hurt:[1,t=>({...dA,n:[12,5,18,2],f:[-16,5,12,8],sp:[-6,0,4],nk:-4,hd:[-20,0,10],dy:.5,dr:-6,jaw:28})],
  die:[8,t=>{const q=back.die(dA)(t);return{...q,dy:-t*3,dr:t*8}}]}};
// ---------------- ghost: white dress, black hair, no feet ----------------
const gA={yaw:22,sp:[10,0,0],ch:10,nk:12,hd:[10,0,-10],an:[70,10,10,-40],af:[84,12,6,-44],jaw:10,lift:3};
const wisp=(m,{pf,ps})=>{m.group(.9);for(let i=0;i<6;i++){const a=i*1.05+(ps.w||0)*6.28,x=sin(a)*1.7-1.4-(ps.dr||0),z=cos(a)*2.0;m.cap(pf.at(-.6,-6.4,z*.8),pf.at(x-1.4,-11.4-(i%3)*1.9,z*1.2),1.35,.22,i%2?M.shirt:M.shirt2,{dn:.4,df:[.8,.5,.8],ds:i})}};
T.ghost={o:{seed:201,hair:'long',hairL:10.5,hairFace:1,noLegs:1,slN:2.1,slF:2.1,skirt:8.2,skirtW:1.5,blood:0,claw:2.6,hand:1.05,nose:0,jawM:M.skin,d:{ua:4.8,fa:5.2,shW:2.35,armR:.82,chest:[1.7,2.6,2.2],belly:[1.45,2.3,1.9],tor:3.8,neck:3.8,hs:1.05},extra:wisp},
 an:{idle:[6,t=>({...gA,w:t,sp:[8+2*S(t),0,3*S(t)],lift:3+1.1*S(t),hs:-.6-.4*S(t),an:[20+5*S(t),12,14,-20],af:[26+5*S(t+.3),12,12,-20],hd:[14,0,-12+4*S(t)]})],
  walk:[8,t=>({...gA,w:t,dr:1.5,sp:[24+2*S(t),0,2*C(t)],lift:3+1.2*S(t),hs:-2.2+.5*S(t),an:[82+6*S(t),10,8,-36],af:[94+6*S(t+.4),12,4,-40],jaw:22+8*S(t)})],
  roar:[4,t=>({...gA,w:t,sp:[-6+2*S(t),0,2*C(t)],ch:-6,nk:-14,hd:[-22+2*S(t),0,0],an:[96,50,20,-30],af:[100,50,20,-30],hs:-3+.6*S(t),jaw:54+4*S(t),lift:4})],
  wind:[2,t=>({...gA,w:t,sp:[-4,0,0],nk:-6,hd:[-14,0,0],an:[lerp(110,150,t),14,16,-30],af:[lerp(110,150,t),14,16,-30],hs:-2.4,jaw:44})],
  atk:[3,t=>({...gA,w:t,dr:2.5,sp:[lerp(18,36,t),0,0],nk:-8,hd:[-14,0,0],an:[lerp(130,60,t),8,6,-20],af:[lerp(124,50,t),8,6,-20],hs:-3.4,jaw:50})],
  hurt:[1,t=>({...gA,sp:[-16,0,6],nk:-10,hd:[-28,0,12],an:[60,44,40],af:[70,44,40],hs:1.2,jaw:44})],
  die:[7,t=>({...gA,w:t*2,dr:-t*3,sp:[lerp(-10,-34,t),0,0],nk:-14,hd:[-30,0,10],an:[lerp(110,168,t),40,10],af:[lerp(110,168,t),40,10],hs:-2-4*t,jaw:56,lift:3+t*9,skR:-20*t})]}};
// ---------------- vermin ----------------
const small=fn=>(o,ps)=>{const m=new Model();m.marks={};fn(m,new Fr([0,0,0],V).sub(0,0,0,RZ(ps.body||0),RY(-(ps.yaw==null?18:ps.yaw)),RZ(-(ps.tilt||0))),ps,o);ground(m,ps.lift||0);return m};
const eyes=(m,f,x,y,z,r=.32)=>{for(const s of [1,-1])m.ell(f,[x,y,s*z],[r,r,r],M.eye);m.marks.eye=f.at(x+r,y,z).slice(0,2);m.marks.eye2=f.at(x+r,y,-z).slice(0,2)};
const legs4=(m,f,t,mat,R=.42,L=1.9,xs=[2.2,-2.2],z=1.2)=>{m.group(.3);for(const [i,x] of xs.entries())for(const s of [1,-1]){const a=t==null?0:S(t+(i?.5:0)+(s>0?0:.45))*1.5;m.cap(f.at(x,1.9,s*z),f.at(x+a,1.9-L,s*(z+.3)),R,R*.75,mat)}};
T.rat={mk:small((m,f,ps)=>{const t=ps.t;m.group(.6);m.ell(f,[-1.4,2.5,0],[2.7,1.75,1.75],M.hair,{dn:.25,df:[1.4,1.4,1.4]});m.ell(f,[1.4,2.4,0],[2.0,1.45,1.45],M.hair,{dn:.2,df:[1.4,1.4,1.4]});m.cap(f.at(2.6,2.4,0),f.at(4.9,1.8,0),1.05,.42,M.hair);m.group(0);m.ell(f,[5.2,1.8,0],[.35,.32,.35],M.skin);for(const s of [1,-1])m.ell(f,[2.3,3.8,s*.95],[.35,.7,.6],M.skin);eyes(m,f,3.6,2.75,.62);legs4(m,f,t,M.skin);m.group(.3);const w=t==null?0:S(t)*1.2;m.cap(f.at(-3.6,2.3,0),f.at(-6.2,2.0+w*.4,w),.42,.3,M.skin);m.cap(f.at(-6.2,2.0+w*.4,w),f.at(-9.0,3.0-w*.6,-w),.3,.14,M.skin);m.group(0);m.box(f,[4.5,1.15,0],[.35,.3,.3],.05,M.bone)}),
 an:{idle:[2,t=>({tilt:-4*t})],walk:[4,t=>({t,tilt:3*S(t),lift:.5*pos(S(t))})],atk:[2,t=>({t:.2,tilt:-22+20*t,lift:2.4-t})],die:[3,t=>({t:.3,body:lerp(30,178,t),lift:1.4*(1-t)})]}};
// wind-up tin mouse
T.mouse={mk:small((m,f,ps)=>{const t=ps.t;m.group(.2);m.ell(f,[-.6,2.5,0],[3.6,2.2,2.0],(x,y)=>abs(x+.2)<.28||y<-1.4?M.metal:M.shirt);m.ell(f,[2.7,2.1,0],[1.5,1.3,1.2],M.shirt);m.group(0);m.ell(f,[4.2,1.9,0],[.4,.4,.4],M.black);for(const s of [1,-1])m.cyl(f,[1.7,4.2,s*1.3],1.15,.22,.1,M.metal,{rot:RX(78)});eyes(m,f,3.4,2.8,.75,.36);for(const x of [1.7,-2.2])for(const s of [1,-1])m.cyl(f,[x,.95,s*1.6],.95,.3,.1,M.black,{rot:RX(90)});const k=f.sub(-.8,4.6,0,RY((t||0)*360));m.cyl(k,[0,.2,0],.28,.8,.1,M.metal);for(const s of [1,-1])m.cyl(k,[0,1.7,s*.95],.95,.26,.1,M.yellow,{rot:RZ(90)});m.group(.2);m.cap(f.at(-3.9,2.2,0),f.at(-7.4,3.4,S(t||0)),.24,.16,M.black)}),
 an:{idle:[1,t=>({})],walk:[4,t=>({t,tilt:2*S(t*2)})],atk:[2,t=>({t:.2,tilt:-18+18*t,lift:2-t})],die:[3,t=>({t:.3,body:lerp(20,176,t),lift:1.6*(1-t)})]}};
T.larva={mk:small((m,f,ps)=>{const t=ps.t||0;m.group(.5);for(let i=0;i<6;i++){const q=S(t+i*.17),x=3.2-i*1.5,r=[1.25,1.55,1.75,1.65,1.3,.85][i];m.ell(f,[x,r+.2+pos(q)*.9,.4*C(t+i*.17)],[1.15,r,r*1.05],i%2?M.skin2:M.skin,{dn:.12,df:[1.5,1.5,1.5]})}m.group(.2);m.ell(f,[4.3,1.4+pos(S(t))*.9,0],[.7,.85,.85],M.mouth);m.group(0);for(let i=0;i<4;i++){const a=i*PI/2+.6;m.cap(f.at(4.4,1.4+pos(S(t))*.9+sin(a)*.75,cos(a)*.75),f.at(5.5,1.4+pos(S(t))*.9+sin(a)*.3,cos(a)*.3),.24,.1,M.bone)}eyes(m,f,3.9,2.5+pos(S(t))*.9,.55,.26)}),
 an:{idle:[3,t=>({t:t*.4})],walk:[6,t=>({t})],atk:[2,t=>({t:.2,tilt:-34+24*t,lift:2.6-1.6*t})],die:[3,t=>({t:.3,body:lerp(20,170,t),lift:1.2*(1-t)})]}};
// ---------------- building 4: toys ----------------
const joints=(m,{pf,d})=>{};
const ballX=(m,side,{e,w,S})=>{m.group(0);m.ell(new Fr(e.o,e.m),[0,0,0],[1.15,1.15,1.15],M.leather);m.ell(new Fr(S,e.m),[0,0,0],[1.35,1.35,1.35],M.leather)};
const planks=(a,b)=>(x,y,z)=>noise3(x*.5+3,y*1.6,z*.5+8)>.66?b:a;
// shop-window dummy: featureless head, ball joints, jerky walk
const mA={yaw:24,sp:[4,0,0],ch:2,nk:4,hd:[2,-10,14],an:[70,10,8,-10],af:[92,10,0,-10],jaw:0};
const snap=(t,n)=>Math.floor(t*n+.0001)/n;
T.mann={o:{seed:301,hair:'none',eyes:0,nose:0,bare:1,slN:0,slF:0,coverN:0,coverF:0,shoeN:false,shoeF:false,blood:0,claw:.9,hand:.95,jawM:M.skin,skinf:planks(M.skin,M.skin2),d:{chest:[1.95,2.6,2.6],belly:[1.35,2.0,1.95],armR:.95,legR:1.25,shW:2.75,tor:3.6,neck:4.0,hs:1.0},armX:ballX,
  extra(m,{hd,ch,sp,nk}){m.group(.6);m.ell(hd,[.6,.5,0],[2.5,2.7,2.15],M.skin);m.group(0);m.cyl(nk,[0,.5,0],1.15,.5,.1,M.leather);m.cyl(sp,[0,2.0,0],1.75,.35,.1,M.leather);m.box(hd,[2.2,.9,.6],[1.2,1.9,.12],.05,M.black,{rot:RX(26)});m.box(hd,[2.7,-.5,.3],[.6,.1,.9],.05,M.black);m.group(0);m.ell(hd,[2.55,.7,-.95],[.34,.34,.34],M.eye);m.marks.eye=hd.at(2.9,.7,-.95).slice(0,2)}},
 an:{idle:[4,t=>({...mA,n:[2,4,4,2],f:[-4,4,4,4],sp:[2,8*S(t),0],an:[10,8,6],af:[70,12,40],hd:[0,-20+24*S(t),18]})],
  walk:[12,t=>{const q=snap(t,6)+.04;return{...mA,...sham(q,26,24),sp:[4,10*S(q),4*C(q)],an:[74+22*S(q+.5),10,6],af:[84+22*S(q),10,2],hd:[2,-10,16*S(q)]}}],
  wind:[2,t=>({...mA,n:[14,4,10,-2],f:[-16,4,8,6],sp:[-6,-14,0],an:[lerp(120,164,t),14,10],af:[lerp(110,150,t),14,10],hd:[-8,0,20]})],
  atk:[3,t=>({...mA,n:[26,4,18,-4],f:[-22,4,8,12],sp:[lerp(10,26,t),10,0],an:[lerp(140,50,t),6,4],af:[lerp(130,40,t),6,4],hd:[4,0,-10]})],
  hurt:[1,t=>({...mA,n:[10,4,14,2],f:[-14,4,10,8],sp:[-10,20,6],hd:[-20,40,20],an:[40,40,20],af:[60,40,20]})],
  die:[7,back.die(mA)]}};
// porcelain doll: big cracked head, frilly dress, tiny feet
const oA={yaw:26,sp:[8,0,0],ch:4,nk:6,hd:[2,0,10],an:[40,16,18,-10],af:[56,16,14,-10],jaw:3};
const crackF=(x,y,z)=>{const n=abs(noise3(x*.9+7,y*.9,z*.9)-.5);return n<.022?M.black:n<.04?M.skin2:M.skin};
T.doll={o:{seed:310,hair:'none',eyes:0,nose:0,slN:1.0,slF:1.0,coverN:.02,coverF:.02,skirt:4.0,skirtW:1.75,blood:0,claw:.7,hand:.8,jawM:M.skin,front:0,d:{hipW:1.0,thigh:2.9,shin:2.9,ua:2.7,fa:2.7,shW:1.85,legR:.95,armR:.78,foot:.85,chest:[1.5,1.7,1.9],belly:[1.5,1.5,1.8],tor:2.2,chY:.6,neck:2.3,hs:1.12},
  extra(m,{hd,ch,pf,ps}){const j=ps.jaw>12?(ps.jaw-12)*.03:0;
   m.group(.5);m.ell(hd,[.1,.9,0],[3.3,3.2,3.2],crackF);m.group(.2);m.ell(hd,[2.5,-.9-j,0],[1.2,1.0+j*.4,1.5],crackF);
   m.group(0);for(const s of [1,-1]){m.ell(hd,[2.9,1.0,s*1.35],[.62,.95,.75],M.black);m.ell(hd,[3.35,1.0,s*1.4],[.34,.5,.42],M.eye);m.ell(hd,[2.75,-.5,s*1.9],[.4,.5,.6],M.red)}
   m.marks.eye=hd.at(3.7,1.0,1.4).slice(0,2);m.marks.eye2=hd.at(3.7,1.0,-1.4).slice(0,2);
   m.ell(hd,[3.35,-1.1,0],[.4,.22+j*.9,.6+j*.5],j?M.mouth:M.red);if(j)for(const z of [-.5,0,.5])m.cap(hd.at(3.7,-.8,z),hd.at(3.75,-1.35,z),.16,.08,M.bone);
   m.group(.5);m.ell(hd,[-.8,1.9,0],[3.2,2.9,3.5],(x,y,z)=>x>1.6&&y<.3?M.skin:M.hair,{dn:.18,df:[2,.7,2]});m.ell(hd,[1.6,3.3,0],[1.9,1.0,2.6],M.hair,{dn:.15,df:[2,.7,2]});
   for(const s of [1,-1]){m.group(.5);const a=hd.at(-1.0,1.6,s*3.3),b=[a[0]+(ps.hs||-.6),a[1]-5.4*(ps.hk==null?1:ps.hk),a[2]+s*.8];m.cap(a,b,1.35,.6,M.hair,{dn:.3,df:[1.6,1.6,1.6]});m.group(0);m.ell(hd,[-1.0,2.0,s*3.5],[.7,.7,.5],M.red)}
   m.group(.2);m.tor(ch,[.1,2.0,0],1.5,.42,M.white);m.cyl(pf,[0,-3.7,0],3.35,.32,.15,M.white,{dn:.25,df:[1.6,1.6,1.6]});m.box(ch,[1.6,.9,0],[.3,.5,.7],.15,M.red)}},
 an:{idle:[4,t=>({...oA,n:[2,3,4,2],f:[-4,3,4,4],sp:[4+2*S(t),0,4*S(t)],hd:[4,8*S(t),16*S(t)],an:[18+4*S(t),14,16],af:[18+4*S(t+.4),14,16]})],
  sleep:[1,t=>({...oA,n:[84,14,8,8],f:[80,16,10,8],sp:[8,0,8],nk:16,hd:[26,0,20],an:[18,14,22],af:[20,16,22]})],
  walk:[8,t=>{const q=t=>{const h=40*S(t)+12,k=12+70*Math.pow(pos(C(t+.09)),1.2),st=pos(-C(t));return[h,4,k,clamp((k-h)*min(1,st*1.6)*.85,-46,34)]};return{...oA,n:q(t),f:q(t+.5),sp:[18+3*C(t*2),8*S(t),6*S(t)],hd:[-10,0,14*S(t)],an:[92+10*S(t),12,4],af:[84+10*S(t+.5),12,8],hs:-2,jaw:24,lift:.5*pos(-C(t*2)),skR:6*S(t)}}],
  wind:[2,t=>({...oA,n:[20,6,34,14],f:[-6,6,30,14],sp:[24,0,0],an:[-20,20,20],af:[-16,20,20],jaw:26})],
  atk:[3,t=>({...oA,n:[40,6,30,-6],f:[-30,6,16,10],sp:[lerp(10,30,t),0,0],hd:[-14,0,0],an:[lerp(150,70,t),10,6],af:[lerp(144,60,t),10,6],hs:-3,jaw:46,lift:2.4*(1-t)})],
  hurt:[1,t=>({...oA,n:[14,4,20,2],f:[-14,4,14,8],sp:[-12,0,6],hd:[-26,0,20],an:[60,40,30],af:[70,40,30],hs:1.4,jaw:30})],
  die:[7,back.die({...oA,jaw:20})]}};
// marionette in jester clothes: hangs from the ceiling on strings
const pA={yaw:22,sp:[6,0,0],ch:4,nk:6,hd:[4,0,8],an:[60,20,30,-20],af:[80,20,24,-20],jaw:10};
const hang=(t,a=1)=>({n:[10+8*S(t)*a,8,30+10*S(t+.2)*a,30],f:[-6+8*S(t+.5)*a,8,40+10*S(t)*a,30],an:[96+10*S(t)*a,26,70,-60],af:[104+10*S(t+.4)*a,30,64,-60],hd:[34+4*S(t)*a,8*S(t)*a,20],sp:[8,0,6*S(t)*a],nk:20});
T.pupp={o:{seed:330,hair:'none',eyes:0,nose:0,slN:1.05,slF:1.05,coverN:1.1,coverF:1.1,shoeN:true,shoeF:true,blood:0,claw:1.1,hand:.95,front:1,frontW:1.4,jawM:M.skin2,d:{hipW:1.2,thigh:4.6,shin:4.7,ua:4.4,fa:4.4,shW:2.4,legR:1.05,armR:.85,foot:.95,chest:[1.7,2.3,2.3],belly:[1.4,1.9,1.9],tor:3.2,neck:3.6,hs:1.0},armX:ballX,
  extra(m,{hd,ch,pf,ps}){m.group(.3);m.ell(hd,[.3,.6,0],[2.6,2.7,2.35],M.skin);m.group(0);for(const s of [1,-1]){m.ell(hd,[2.4,.95,s*1.05],[.5,.62,.6],M.black);m.ell(hd,[2.75,.95,s*1.05],[.3,.32,.32],M.eye);m.ell(hd,[2.35,-.35,s*1.35],[.35,.45,.45],M.red);m.box(hd,[2.35,-1.4,s*.95],[.4,.95,.1],.05,M.black)}m.cone(hd,[3.4,.1,0],1.1,.42,.12,.1,M.red,{rot:RZ(-90)});m.marks.eye=hd.at(3.0,.95,1.05).slice(0,2);m.marks.eye2=hd.at(3.0,.95,-1.05).slice(0,2);
   m.group(.4);for(const [s,c] of [[1,M.shirt],[-1,M.shirt2]]){m.ell(hd,[-.6,2.0,s*1.1],[2.4,1.8,1.6],c);const a=hd.at(-.8,3.0,s*1.6),b=[a[0]-3.4,a[1]-1.2+(ps.hk||0),a[2]+s*2.6];m.cap(a,b,1.2,.4,c);m.group(0);m.ell(new Fr(b,hd.m),[0,-.3,0],[.62,.62,.62],M.yellow);m.group(.4)}
   m.group(.1);for(let i=0;i<7;i++){const a=i*.9;m.cone(ch,[cos(a)*1.9,2.8,sin(a)*2.1],.8,.2,.8,.1,i%2?M.shirt2:M.yellow)}}},
 an:{ceil:[6,t=>({...pA,...hang(t),jaw:4})],idle:[4,t=>({...pA,...hang(t,.4)})],
  walk:[10,t=>({...pA,...sham(snap(t,5)+.05,38,40),sp:[10,12*S(t),8*C(t)],an:[110+26*S(t+.5),20,20,-30],af:[110+26*S(t),20,20,-30],hd:[-6,0,24*S(t)],lift:1.2*pos(S(t*2)),jaw:28})],
  fall:[2,t=>({...pA,n:[40,30,60,0],f:[30,30,70,0],an:[150+20*t,40,0],af:[150+20*t,40,0],hd:[-20,0,0],jaw:36})],
  wind:[2,t=>({...pA,n:[16,6,20,0],f:[-14,6,16,8],sp:[-8,0,0],an:[lerp(130,170,t),16,20],af:[lerp(120,160,t),16,20],hd:[-12,0,0],jaw:36})],
  atk:[3,t=>({...pA,n:[30,6,24,-6],f:[-26,6,10,12],sp:[lerp(12,30,t),0,0],an:[lerp(150,50,t),8,6],af:[lerp(140,40,t),8,6],jaw:40})],
  hurt:[1,t=>({...pA,n:[12,20,40,2],f:[-14,20,30,8],sp:[-12,0,10],hd:[-24,30,20],an:[70,60,30],af:[90,60,30],jaw:30})],
  die:[6,back.die(pA)]}};
// teddy bears: one is as tall as a man, the other fills the room
function bear(o,ps){const m=new Model();m.marks={};const k=o.k||1,sd=o.seed||0,s=a=>a.map(v=>v*k),E=(f,c,r,q,x)=>m.ell(f,s(c),s(r),q,x);
 const root=new Fr([0,0,0],V).sub(0,0,0,RZ(ps.body||0),RY(-(ps.yaw==null?32:ps.yaw)),RX(ps.roll||0),RZ(-(ps.tilt||0))),a3=ps.sp||[6],h3=ps.hd||[0],sp=root.sub(0,.6*k,0,RZ(-a3[0]),RY(a3[1]||0),RX(a3[2]||0)),hd=sp.sub(.7*k,9.0*k,0,RZ(-h3[0]),RY(h3[1]||0),RX(h3[2]||0));
 const fur=(x,y,z)=>{const n=noise3(x*.45/k+sd,y*.45/k,z*.45/k);if(o.zip&&noise3(x*.17/k+3,y*.17/k+sd,z*.17/k)>.63)return n>.5?M.pants:M.pack;return n>.72?M.shirt2:M.shirt},fz={dn:.22*k,df:[1.5/k,1.5/k,1.5/k]};
 m.group(1.1*k);E(sp,[0,2.8,0],[4.1,4.9,4.5],fur,fz);E(sp,[-.2,5.6,0],[3.3,2.6,3.9],fur,fz);
 m.group(.2*k);E(sp,[1.9,2.4,0],[2.75,3.7,3.3],M.skin,{dn:.12*k,df:[1.6/k,1.6/k,1.6/k]});
 m.group(0);// belly: a stitched seam, or a zip that opens into teeth
 const g=ps.gap||0;if(o.zip){if(g>.05){E(sp,[3.3,2.4,0],[1.6,3.2*(.6+g*.4),1.9*g],M.mouth);for(let i=0;i<7;i++){const y=-.4+i*.95,w=1.75*g*Math.sqrt(max(0,1-Math.pow((y-2.4)/3.4,2)));for(const q of [1,-1])m.cap(sp.at(4.5*k,y*k,q*w*k),sp.at(4.9*k,y*k,q*(w-.95*g)*k),.34*k,.1*k,M.bone)}E(sp,[3.7,2.4,0],[.9,1.5,.8*g],M.eye)}
   else{m.box(sp,s([4.55,2.4,0]),s([.2,3.3,.22]),.05,M.metal);for(let i=0;i<8;i++)m.box(sp,s([4.6,-.6+i*.85,0]),s([.16,.18,.6]),.03,M.metal)}m.box(sp,s([4.5,5.6,.2]),s([.3,.7,.3]),.1,M.yellow)}
 else for(let i=0;i<5;i++)m.box(sp,s([4.5,.2+i*1.15,.9]),s([.2,.18,.75]),.03,M.black);
 m.group(.3*k);E(sp,[2.2,4.6,-3.4],[1.1,1.0,1.0],M.white,{dn:.4*k,df:[1.6/k,1.6/k,1.6/k]});E(sp,[-2.8,3.6,2.8],[1.1,.9,1.1],M.white,{dn:.4*k,df:[1.6/k,1.6/k,1.6/k]});
 // head
 const j=(ps.jaw==null?6:ps.jaw);m.group(.9*k);E(hd,[0,1.2,0],[3.9,3.6,4.1],fur,fz);m.group(.2*k);for(const q of [1,-1]){E(hd,[-.6,4.5,q*3.1],[.95,1.75,1.75],fur);E(hd,[.1,4.5,q*3.1],[.6,1.1,1.1],M.skin)}
 m.group(.4*k);E(hd,[3.0,.2,0],[1.9,1.35,1.9],M.skin);const jf=hd.sub(1.2*k,-.7*k,0,RZ(-j));E(jf,[1.6,-.6,0],[1.7,.8,1.7],M.skin);
 m.group(0);E(hd,[4.7,1.0,0],[.6,.5,.75],M.black);if(j>9){m.ell(hd,s([2.6,-.6-j*.012,0]),s([1.7,.4+j*.018,1.5]),M.mouth);for(let i=0;i<5;i++){const z=-1.3+i*.65;m.cap(hd.at(4.2*k,-.6*k,z*k),hd.at(4.3*k,-1.5*k,z*k),.24*k,.08*k,M.bone);m.cap(jf.at(2.9*k,-.1*k,z*k),jf.at(3.0*k,.75*k,z*k),.22*k,.08*k,M.bone)}}
 for(const q of [1,-1]){if(q===(o.btn||1)){m.cyl(hd,s([3.3,2.2,q*1.75]),1.05*k,.3*k,.1,M.black,{rot:RZ(-84)});E(hd,[3.65,2.2,q*1.75],[.16,.2,.5],M.metal)}else{E(hd,[3.1,2.2,q*1.75],[.6,.85,.85],M.mouth);E(hd,[3.6,2.2,q*1.75],[.4,.5,.5],M.eye);m.marks.eye=hd.at(4.0*k,2.2*k,q*1.75*k).slice(0,2)}}
 for(let i=0;i<4;i++)m.box(hd,s([2.2+i*.15,3.7-i*.5,-.6+i*.5]),s([.5,.12,.4]),.03,M.black,{rot:RX(40)});
 if(o.hat){// a striped sleeping cap that flops over one ear
  const h=hd.sub(-.6*k,3.9*k,.6*k,RZ(16),RX(12)),str=(a,b,r1,r2,n)=>{for(let i=0;i<n;i++){const p=q=>a.map((v,z)=>v+(b[z]-v)*q),t0=i/n,t1=(i+1)/n;m.cap(h.at(...s(p(t0))),h.at(...s(p(t1))),(r1+(r2-r1)*t0)*k,(r1+(r2-r1)*t1)*k,(i+o.st|0)%2?M.white:M.red)}};
  m.group(.15*k);m.cyl(h,[0,-.2*k,0],2.9*k,.75*k,.5*k,M.white);str([0,.7,0],[-1.6,4.4,.4],2.5,1.8,3);str([-1.6,4.4,.4],[-5.6,4.2,1.4],1.75,.8,4);m.group(0);m.ell(h,s([-6.3,2.9,1.6]),s([1.25,1.25,1.25]),M.white,{dn:.3*k,df:[2/k,2/k,2/k]})}
 m.group(.2*k);if(o.bow!==0){for(const q of [1,-1])E(sp,[3.6,7.4,q*1.3],[.7,.95,1.3],M.red);E(sp,[4.0,7.4,0],[.6,.6,.6],M.red)}
 // limbs
 const limb=(f,L1,L2,p,r1,r2,cl)=>{const a=f.sub(0,0,0,RX(p[4]),RZ(p[0])),e=a.sub(0,-L1*k,0,RZ(p[1]));m.group(.8*k);m.cap(a.o,e.o,r1*k,r1*.95*k,fur,fz);m.cap(e.o,e.at(0,-L2*k,0),r1*.95*k,r2*k,fur,fz);const w=e.sub(0,-L2*k,0,RZ(p[2]||0));m.group(.3*k);m.ell(w,s([cl?0:.7,-.5,0]),s(cl?[1.75,1.6,1.7]:[2.4,1.35,1.75]),M.skin);if(cl){m.group(0);for(let i=-1;i<=1;i++)m.cap(w.at(.9*k,-1.3*k,i*1.0*k),w.at(2.0*k,-3.1*k,i*1.2*k),.34*k,.08*k,M.bone)}return w};
 const n=ps.n||[6,8,0],f=ps.f||[-6,8,0],an=ps.an||[30,30],af=ps.af||[36,30];
 limb(root.sub(0,.4*k,2.3*k),2.7,2.6,[n[0],-n[1],n[2]||0,0,-6],2.0,1.85,0);limb(root.sub(0,.4*k,-2.3*k),2.7,2.6,[f[0],-f[1],f[2]||0,0,6],2.0,1.85,0);
 limb(sp.sub(.2*k,6.6*k,3.8*k),3.6,3.4,[an[0],an[1],0,0,-(an[2]==null?16:an[2])],1.6,1.55,1);limb(sp.sub(.2*k,6.6*k,-3.8*k),3.6,3.4,[af[0],af[1],0,0,(af[2]==null?16:af[2])],1.6,1.55,1);
 ground(m,(ps.lift||0)*k);return m}
const toddle=(t,a=22)=>({n:[a*S(t)+4,8+22*pos(C(t+.1)),-6*S(t)],f:[a*S(t+.5)+4,8+22*pos(C(t+.6)),-6*S(t+.5)]});
const bearAn={idle:[4,t=>({sp:[6+2*S(t),0,2*S(t)],hd:[4,6*S(t),6*S(t)],an:[26+4*S(t),30],af:[30+4*S(t+.3),30]})],
  sleep:[1,t=>({n:[78,-4,0],f:[72,-4,0],sp:[-2,0,3],hd:[16,0,10],an:[20,24],af:[24,24],jaw:4})],
  walk:[12,t=>({...toddle(t),sp:[10+2*C(t*2),8*S(t),7*S(t)],hd:[-4,0,-6*S(t)],an:[52+16*S(t+.5),34],af:[56+16*S(t),34],jaw:18+8*S(t)})],
  wind:[3,t=>({n:[14,14],f:[-14,14],sp:[lerp(4,-14,t),0,0],hd:[-12,0,0],an:[lerp(90,164,t),20],af:[lerp(90,158,t),20],jaw:36})],
  atk:[3,t=>({n:[26,22],f:[-20,12],sp:[lerp(10,34,t),0,0],hd:[-14,0,0],an:[lerp(140,34,t),12],af:[lerp(130,28,t),12],jaw:lerp(44,24,t)})],
  hurt:[1,t=>({n:[10,14],f:[-14,12],sp:[-10,0,5],hd:[-20,0,14],an:[50,40,40],af:[60,40,40],jaw:30})],
  die:[8,t=>keys([[0,{n:[8,14],f:[-8,14],sp:[-12,0,0],hd:[-20,0,8],an:[80,30,30],af:[90,30,30],body:0,jaw:30}],[.5,{n:[40,30],f:[24,30],sp:[-10,0,3],hd:[-14,0,10],an:[110,30,40],af:[120,30,40],body:46,jaw:26}],[1,{n:[14,10],f:[4,14],sp:[0,0,2],hd:[-6,14,8],an:[20,20,60],af:[150,20,40],body:88,jaw:20},'in']],t)]};
T.teddy={o:{seed:5},mk:bear,an:bearAn};
T.bteddy={o:{seed:11,k:1.95,zip:1,hat:1,bow:0,st:0},mk:bear,an:{...bearAn,
  roar:[4,t=>({n:[12,14],f:[-12,14],sp:[-10+2*S(t),0,2*C(t)],hd:[-24+2*S(t),0,0],an:[96,30,40],af:[100,30,40],jaw:52+5*S(t),gap:.5+.1*S(t)})],
  prep:[2,t=>({n:[30,40],f:[-10,40],sp:[34+4*t,0,0],hd:[-26,0,0],an:[-20,40],af:[-14,40],jaw:30})],
  charge:[8,t=>({...toddle(t,38),sp:[34+3*C(t*2),6*S(t),4*S(t)],hd:[-28,0,0],an:[80+20*S(t+.5),24],af:[84+20*S(t),24],jaw:38})],
  tired:[4,t=>({n:[70,-10],f:[62,-10],sp:[2+3*S(t),0,3],hd:[22,0,10],an:[24,14],af:[30,14],jaw:26,gap:.85+.15*S(t)})],
  open:[4,t=>({n:[10,14],f:[-12,14],sp:[-8+2*S(t),0,4*S(t)],hd:[10,0,16+4*S(t)],an:[30,20,50],af:[34,20,50],jaw:22,gap:.9+.1*S(t)})]}};
// ---------------- building 5: the nest ----------------
const meat=(x,y,z)=>{const n=noise3(x*1.1+4,y*.2,z*1.1+2);return n>.57?M.skin2:M.skin};// bark: dark grooves that run along the root
const toad=(m,f,x,y,z,r,l=2,a=0)=>{const g=f.sub(x,y,z,RZ(a));m.group(0);m.cap(g.at(0,-l,0),g.at(0,0,0),r*.34,r*.26,M.bone);m.ell(g,[0,0,0],[r,r*.8,r*.9],(X,Y,Z)=>{for(const [p,q] of [[-.5,.3],[.12,.62],[.55,.2],[-.08,.12]])if(Math.hypot(X/r-p,Y/r-q)<.17)return M.bone;return M.slime});m.box(g,[0,-r,0],[r*1.3,r,r*1.3],0,M.skin2,{sub:1})};// a toadstool
const growth=(m,{ch,sp,hd,pf,ps})=>{const q=1+.06*(ps.pu||0);m.group(.7);for(const [x,y,z,r] of [[-1.2,3.0,2.4,2.0],[-1.8,1.4,1.0,1.7],[.2,3.8,1.6,1.5],[-1.4,4.6,.4,1.4],[.8,1.8,2.9,1.3]])m.ell(ch,[x,y,z],[r*q,r*q,r*q],(a,b,c)=>noise3(a*1.2+x,b*1.2,c*1.2)>.6?M.skin2:M.slime,{dn:.35,df:[1,1,1]});m.group(.3);m.ell(hd,[-.8,1.4,1.0],[2.1,1.9,1.9],M.slime,{dn:.4,df:[1.1,1.1,1.1]});m.group(0);m.ell(ch,[.6,3.4,3.0],[.6,.6,.5],M.eye);m.ell(ch,[1.5,2.0,3.6],[.42,.42,.35],M.eye)};
const blade=(m,side,{e,w})=>{if(side!==1)return;m.group(.5);m.cap(e.at(0,0,0),e.at(.6,-4.6,.2),1.5,1.0,M.slime,{dn:.35,df:[1.2,1.2,1.2]});m.group(.2);m.cap(e.at(.6,-4.4,.2),e.at(2.6,-9.4,.4),.9,.2,M.bone);m.cap(e.at(.4,-3.4,.2),e.at(-1.4,-6.6,.8),.55,.15,M.bone)};
T.husk={o:{seed:401,hair:'none',slN:0,slF:.8,coverN:1.4,coverF:1.7,shoeF:false,blood:.75,tear:.3,front:0,extra:growth,armX:blade,claw:1.2},an:(()=>{const a={};for(const k in T.walk.an){const [n,f]=T.walk.an[k];a[k]=[n,t=>({...f(t),pu:S(t),yaw:30})]}return a})()};
// shapes that grow out of the floor or the wall
const grown=fn=>(o,ps)=>{const m=new Model();m.marks={};fn(m,new Fr([0,0,0],V).sub(0,0,0,RY(-(ps.yaw||0))),ps,o);return m};
const tentF=(m,f,ps)=>{const h=ps.h==null?1:ps.h,b=ps.b||0,L=9,pts=[];let x=0,y=-1,a=90;const seg=3.3*(.35+.65*h);for(let i=0;i<=L;i++){pts.push([x,y,sin(i*.7+b*.05)*.5]);a-=(b*.12+(ps.c||0)*(i/L)*12+S((ps.t||0)+i*.12)*7*(ps.w==null?1:ps.w));x+=cos(a*PI/180)*seg;y+=sin(a*PI/180)*seg}
 m.group(.8);m.ell(f,[0,.3,0],[4.6,1.5,2.8],M.skin2,{dn:.5,df:[.8,.8,.8]});for(let i=0;i<L;i++){const r=q=>2.1*(1-q/L*.78);m.cap(f.at(...pts[i]),f.at(...pts[i+1]),r(i),r(i+1),meat,{dn:.15,df:[1,1,1],ds:i})}
 m.group(0);for(let i=1;i<L;i++){const p=pts[i],q=pts[i+1],d=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=(q[1]-p[1])/d,ny=-(q[0]-p[0])/d,r=2.1*(1-i/L*.78);m.ell(f,[p[0]+nx*r*.9,p[1]+ny*r*.9,.9],[.55*(1.1-i/L*.5),.55*(1.1-i/L*.5),.4],M.bone)}
 const p=pts[L],q=pts[L-1],d=Math.hypot(p[0]-q[0],p[1]-q[1])||1;m.cap(f.at(...p),f.at(p[0]+(p[0]-q[0])/d*2.6,p[1]+(p[1]-q[1])/d*2.6,0),.62,.08,M.bone)};
T.tent={mk:grown(tentF),an:{idle:[6,t=>({t,b:-8,c:.5})],rise:[4,t=>({t:.2,h:.1+.9*t,b:-6,w:.4})],wind:[3,t=>({t:.1,b:lerp(-10,-88,t),c:-1.2*t,w:.5})],atk:[3,t=>({t:.3,b:lerp(10,150,t),c:1.6*t,w:.2})],hurt:[1,t=>({t:.6,b:-40,c:-1.5})],die:[5,t=>({t:.2,h:1-.75*t,b:lerp(20,190,t),c:2*t,w:.3})]}};
const egg=(m,f,ps)=>{const q=1+(ps.p||0)*.07,o=ps.o||0;m.group(.6);for(let i=0;i<7;i++){const a=i*.9;m.cap(f.at(cos(a)*2.4,1.6,sin(a)*2),f.at(cos(a)*(6+(i%3)*1.4),.2,sin(a)*3.4),1.0,.35,M.skin2,{dn:.25,df:[1,1,1]})}
 m.group(.5);m.ell(f,[0,5.6*q,0],[4.3*q,5.7*q,3.9*q],(x,y,z)=>{const v=abs(noise3(x*.55+2,y*.4,z*.55)-.5);return y>3.2-noise3(x*2,1,z*2)*1.4&&o?M.mouth:v<.05?M.skin2:y<2.4&&y>-2.6&&noise3(x*.5,y*.5+9,z*.5)>.5?M.slime:M.skin},{dn:.18,df:[1,1,1]});
 if(o){m.group(0);for(let i=0;i<5;i++){const a=i*1.256+.3;m.cap(f.at(cos(a)*3.0,8.6,sin(a)*2.6),f.at(cos(a)*(5.4+o),11.6-o*1.4,sin(a)*3.6),1.0,.3,M.skin)}}m.group(0);m.ell(f,[1.1,5.4*q,3.4],[1.3,1.7,.9],M.eye)};
T.egg={mk:grown(egg),an:{idle:[4,t=>({p:S(t)})],wind:[4,t=>({p:2.2*S(t*2)+1})],die:[3,t=>({p:-1-t,o:1+t*2})]}};
// the core: a bud. Its petals fold back when it feeds, and only then can you hurt the light inside
const petals=(m,f,c,rx,ry,o,n,k,mat,tip)=>{for(let i=0;i<n;i++){const a=i*2*PI/n+PI/2,ca=cos(a),sa=sin(a),L=(u,v)=>lerp(u,v,o);m.group(.5);const p0=f.at(c[0]+ca*rx*.72,c[1]+sa*ry*.72,c[2]),p1=f.at(c[0]+ca*rx*L(.72,1.35),c[1]+sa*ry*L(.72,1.35),c[2]+k*L(1.1,1.0)),p2=f.at(c[0]+ca*rx*L(.12,1.95),c[1]+sa*ry*L(.12,1.95),c[2]+k*L(1.75,.8));m.cap(p0,p1,k*.62,k*.6,mat);m.cap(p1,p2,k*.6,k*.16,u=>u>.7?tip:mat)}};
const heart=(m,f,ps)=>{const q=1+(ps.p||0)*.07,o=clamp(ps.o||0,0,1),g=f.sub(0,17,0);m.group(.9);for(const [x,y,x2,y2,r] of [[-3,6,-9,15,1.5],[2,7,4,17,1.7],[5,3,13,9,1.3],[-5,-3,-13,-8,1.2],[3,-6,8,-15,1.3],[-1,-7,-4,-16,1.4]])m.cap(g.at(x,y,-1),g.at(x2,y2,-3),r*1.15,r*.6,M.skin2,{dn:.3,df:[.8,.8,.8]});
 m.group(0);m.ell(g,[0,0,0],[6.4*q,7.2*q,4.2*q],meat,{dn:.15,df:[.8,.8,.8]});if(o>.05)m.ell(g,[0,0,3.0*q],[4.4*q*o,5.0*q*o,2.4],M.eye);
 petals(m,g,[0,0,1.6],6.2*q,7.0*q,o,5,2.9*q,M.slime,M.bone)};
T.heart={mk:grown(heart),an:{idle:[4,t=>({p:Math.pow(pos(S(t)),2)*1.4-.3})],open:[4,t=>({p:Math.pow(pos(S(t)),2)*1.8,o:.85+.15*S(t)})],hurt:[1,t=>({p:-1.4,o:1})],die:[5,t=>({p:-1-3.4*t,o:max(.05,1-t)})]}};
// the mother: a great root with toadstools on her back, a flower over the light in her middle and a cap for a crown
const queen=(m,f,ps)=>{const q=1+(ps.p||0)*.03,o=clamp(ps.o||0,0,1),w=ps.w||0,d=ps.d||0,dn={dn:.45,df:[.5,.3,.5]};
 m.group(2.4);m.ell(f,[-3,5,0],[19,8.5,10],meat,dn);m.ell(f,[-3,17*(1-d*.5),0],[14.5*q,12.5*q*(1-d*.4),9.6],meat,dn);m.ell(f,[-1,31*(1-d*.55),0],[8.2*q,10.5*(1-d*.3),7.4],meat,dn);
 // roots that bend over the floor like the legs of a crab
 for(const [x,y,x2,y2,x3,r,z] of [[-12,14,-24,19,-32,2.7,-3],[-14,6,-24,8,-29,2.4,3],[9,6,19,10,25,2.5,-3],[8,3,16,4,20,2.0,4]]){const u=1-d*.7;m.group(1);m.cap(f.at(x,y*u,z),f.at(x2,y2*u,z),r*1.35,r,M.skin2,{dn:.35,df:[.6,.6,.6]});m.cap(f.at(x2,y2*u,z),f.at(x3,0,z),r,r*.45,M.skin2,{dn:.35,df:[.6,.6,.6]})}
 for(const [x,y,z,r,a] of [[-13.6,30,4,5.4,24],[-19.4,21,5,4.2,38],[-9.4,38.6,1,3.6,16],[-22,12.4,6,3.0,40],[17.4,13.4,3,3.4,-24]])toad(m,f,x,y*(1-d*.55),z,r,3.6,a);
 // the light and its petals
 const cy=18*(1-d*.5);m.group(0);m.ell(f,[5.5,cy,6.4],[5.6,7.4,3.2],M.mouth);if(o>.05)m.ell(f,[6.2,cy,7.0],[4.4*o,5.4*o,3.0],M.eye);petals(m,f,[6,cy,6.2],6.0,7.4,o,6,3.0,M.slime,M.bone);
 // head: two bright eyes under a wide cap
 const h=f.sub(4+w*2,42*(1-d*.6),2,RZ(-8-w*10+(ps.hr||0)));m.group(1.0);m.ell(h,[0,0,0],[6.2,5.4,5.0],meat,{dn:.25,df:[.7,.4,.7]});m.ell(h,[3.2,-1.8,0],[4.2,3.0,3.8],M.skin,{dn:.2,df:[.8,.8,.8]});const j=ps.jaw||10;m.group(0);m.ell(h,[5.4,-3.0,1.4],[2.0,.35+j*.045,2.2],M.mouth);
 for(const [x,y,z] of [[5.0,1.2,3.0],[1.6,1.4,4.4]])m.ell(h,[x,y,z],[1.15,1.35,.9],M.eye);m.marks.eye=h.at(4.0,1.4,3.2).slice(0,2);
 m.group(0);m.ell(h,[-1,3.2,0],[21,10,13],(x,y,z)=>{for(const [a,b,r] of [[-15,2.6,1.7],[-9.4,5.6,2.0],[-2.4,7.2,2.1],[5,5.6,2.3],[11.6,5.0,1.7],[16.2,2.0,1.6],[-4.6,2.4,1.5],[9.6,1.8,1.2]])if(Math.hypot((x-a)*.85,y-b)<r)return M.bone;return M.slime},{dn:.25,df:[.4,.4,.4]});m.box(h,[-1,-4,0],[26,7.8,18],0,M.skin2,{sub:1});m.ell(h,[-1,3.6,0],[14,1.6,9],(x,y,z)=>noise3(x*2.2,3,5)>.5?M.skin2:M.skin);
 // two long thorns for arms
 for(const s of [1,-1]){const a=(ps.arm||0)*(s>0?1:.7),e=f.at(9+a*4,34*(1-d*.6)+a*11,s*6),t=f.at(17+a*9-(ps.slam||0)*3,lerp(20+a*22,2,ps.slam||0)*(1-d*.7),s*6.5);m.group(.6);m.cap(f.at(0,34*(1-d*.6),s*6),e,2.0,1.6,meat,{dn:.3,df:[.8,.8,.8]});m.group(.2);m.cap(e,t,1.5,.25,M.bone)}};
T.queen={mk:grown(queen),an:{idle:[6,t=>({p:S(t),w:.3*S(t),jaw:12+4*S(t),arm:.1+.08*S(t)})],open:[6,t=>({p:1.4*S(t*2),o:.9+.1*S(t*2),w:-.5+.2*S(t),jaw:34+6*S(t),arm:.3+.1*S(t),hr:16})],roar:[4,t=>({p:2,w:-.8+.2*S(t),jaw:46+5*S(t),arm:.8+.08*S(t),hr:22})],
  wind:[3,t=>({p:1,w:-.4*t,jaw:26,arm:lerp(.2,1.05,t)})],atk:[3,t=>({p:0,w:lerp(.2,.9,t),jaw:36,arm:lerp(.8,.2,t),slam:t})],spit:[4,t=>({p:t<.5?2.4:-.6,w:t<.5?-.8:.8,jaw:t<.5?12:50,arm:.2,hr:t<.5?14:-8})],
  hurt:[1,t=>({p:-1,o:.5,w:-.8,jaw:44,arm:.6,hr:20})],die:[9,t=>({p:-t*2,o:max(0,.9-t),w:t,d:t*.86,jaw:40-20*t,arm:.6*(1-t),slam:t*.8,hr:-30*t})]}};
// ---------------- the one thing in these buildings that is happy to see you ----------------
T.cat={sc:2.5,mk:small((m,f,ps)=>{const t=ps.t,F=M.hair,st=(x,y,z)=>{const q=((x*.8+Math.abs(z)*.25+noise3(x,y,z)*.5)%1.75+1.75)%1.75;return q<.62&&y>-.5?M.hair2:F},p=ps.p||'walk';
 const head=(x,y,r=0)=>{const h=f.sub(x,y,0,RY(-16),RZ(r));m.group(.25);m.ell(h,[0,0,0],[1.8,1.55,1.75],(X,Y,Z)=>Y>.7&&abs(Z)<.5?M.hair2:F);m.group(.15);m.ell(h,[1.35,-.5,0],[.72,.6,.85],M.white);m.group(0);for(const s of [1,-1]){m.cone(h,[-.15,1.75,s*1.05],.95,.85,.06,.05,F,{rot:RX(s*(ps.flat?52:14))});if(!ps.flat)m.cone(h,[.18,1.6,s*1.05],.62,.42,.04,.03,M.skin,{rot:RX(s*14)})}m.ell(h,[2.05,-.25,0],[.24,.2,.28],M.skin);if(ps.open)m.ell(h,[1.75,-1.0,0],[.4,.5,.55],M.mouth);
  if(!ps.shut)eyes(m,h,1.42,.35,.7,.36)};
 const tail=(a,r=.55)=>{m.group(.25);for(let i=0;i<a.length-1;i++)m.cap(f.at(...a[i]),f.at(...a[i+1]),r*(1-i*.08),r*(.94-i*.08),i%2?M.hair2:F)};
 if(p==='sit'){m.group(.6);m.ell(f,[-1.0,2.4,0],[2.2,2.4,2.0],st);m.ell(f,[.3,4.6,0],[1.55,2.3,1.5],st);m.group(.3);m.ell(f,[1.15,4.3,0],[.95,1.7,1.0],M.white);m.group(.2);for(const s of [1,-1]){m.cap(f.at(1.2,3.4,s*.75),f.at(1.6,.5,s*.8),.55,.5,F);m.ell(f,[1.9,.4,s*.85],[.7,.42,.5],M.white)}tail([[-2.6,1.2,.4],[-2.4,.7,2.0],[.2,.55,2.5],[1.6+.3*(ps.w||0),.7+.5*(ps.w||0),2.5]]);head(1.0,7.6+(ps.w||0)*.15,ps.hd||0)}
 else if(p==='sleep'){m.group(.7);m.ell(f,[-.4,1.7+.1*(ps.w||0),0],[3.7,1.75+.12*(ps.w||0),2.4],st);tail([[-3.4,1.2,.8],[-2.2,.7,2.4],[.6,.6,2.8],[2.4,.6,2.6]],.6);head(2.6,2.2,-16)}
 else if(p==='hiss'){m.group(.8);m.ell(f,[-2.0,4.6,0],[1.9,1.9,1.5],st);m.ell(f,[-.2,5.7,0],[2.2,1.7,1.45],st);m.ell(f,[1.7,4.6,0],[1.7,1.8,1.35],st);m.group(.2);for(const [x,q] of [[2.4,.9],[-2.4,-.7]])for(const s of [1,-1])m.cap(f.at(x,3.8,s*.8),f.at(x+q,.35,s*.95),.55,.46,F);tail([[-3.4,5.2,0],[-4.4,7.4,0],[-4.1,9.8,.3+(ps.w||0)]],.95);head(3.7,5.6,-6)}
 else{m.group(.6);m.ell(f,[-1.5,3.3,0],[2.3,1.5,1.45],st);m.ell(f,[1.2,3.4,0],[2.0,1.45,1.35],st);m.group(.25);m.ell(f,[2.4,2.9,0],[.85,1.0,.95],M.white);legs4(m,f,t,F,.5,1.9,[2.1,-2.5],.8);const w=t==null?0:S(t)*.7;tail([[-3.5,3.7,0],[-4.7,5.4,w*.3],[-4.7,7.4,w*.8],[-4.0,8.8,w]]);head(3.4,5.4)}}),
 an:{sit:[4,t=>({p:'sit',w:S(t),hd:3*S(t)})],walk:[6,t=>({t,tilt:2*S(t*2),lift:.35*pos(S(t*2))})],sleep:[4,t=>({p:'sleep',w:S(t),shut:1})],hiss:[2,t=>({p:'hiss',w:t*.6,flat:1,open:1,yaw:24})]}};
};
