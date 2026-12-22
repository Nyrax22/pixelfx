'use strict';
const H=require('./human.js'),{M,V,add,sub,RX,RY,RZ,Fr,Model,noise3,clamp}=H;
const {zed,ground,shift}=require('./zed.js');
const {sin,cos,PI,max,min,abs}=Math,S=x=>sin(x*2*PI),C=x=>cos(x*2*PI),pos=x=>max(0,x),lerp=(a,b,t)=>a+(b-a)*t;
// blend two poses
function mix(a,b,t){const r={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k],y=b[k];if(x==null){r[k]=y;continue}if(y==null){r[k]=x;continue}r[k]=Array.isArray(x)?x.map((v,i)=>lerp(v||0,y[i]||0,t)).concat(y.slice(x.length)):lerp(x,y,t)}return r}
function keys(ks,t){for(let i=0;i<ks.length-1;i++){const [t0,a]=ks[i],[t1,b]=ks[i+1];if(t<=t1){let u=clamp((t-t0)/(t1-t0),0,1);if(ks[i+1][2]!=='lin')u=ks[i+1][2]==='in'?u*u:u*u*(3-2*u);return mix(a,b,u)}}return ks[ks.length-1][1]}
// shambling walk: one good leg, one dragged leg
const sham=(t,a=20,b=12,o={})=>{const q=(t,A,K,dr)=>{const h=A*S(t)+3,k=8+K*pos(C(t+.1)),st=pos(-C(t));return[h,4,k,clamp((k-h)*min(1,st*1.7+.15)-(dr?18*pos(C(t+.1)):0),-32,30)]};return{n:q(t,a,34,0),f:q(t+.5,b,16,1),...o}};
const back={// falling over backwards, shared by most of the undead
 die(st,o={}){const L=o.lie||{},K=[[0,mix(st,{sp:[-8,0,0],ch:-6,nk:-14,hd:[-18,0,0],an:[70,30,20],af:[95,25,25],jaw:30},1)],[.28,{...st,n:[24,6,44,20],f:[-4,6,38,10],sp:[-14,0,4],ch:-10,nk:-10,hd:[-22,0,6],an:[88,40,24],af:[110,34,30],jaw:34,body:14}],[.62,{...st,n:[52,8,58,0],f:[30,8,48,0],sp:[-8,0,4],ch:-8,nk:-4,hd:[-10,0,8],an:[104,46,18],af:[118,40,20],jaw:30,body:56}],[1,{...st,n:[12,10,16,-24],f:[4,12,26,-20],sp:[-2,0,3],ch:-2,nk:-6,hd:[-12,18,8],an:[-4,58,10],af:[172,34,8],jaw:26,body:91,tilt:0,hk:.3,hs:-2.6,...L},'in']];return t=>keys(K,t)}};
const fwd=st=>{const K=[[0,mix(st,{sp:[22,0,0],nk:24,hd:[14,0,0],an:[20,14,10],af:[14,14,10]},1)],[.35,{...st,n:[42,6,86,0],f:[10,6,72,-20],sp:[30,0,4],nk:26,hd:[18,0,6],an:[24,20,14],af:[10,24,10],body:-10}],[.7,{...st,n:[14,8,88,-30],f:[2,8,74,-30],sp:[20,0,6],nk:10,hd:[4,0,10],an:[60,26,20],af:[40,30,20],body:-50}],[1,{...st,n:[4,10,12,-46],f:[0,12,20,-46],sp:[2,0,2],ch:0,nk:-4,hd:[-4,40,8],an:[174,26,6],af:[-6,40,10],body:-89,tilt:0,hk:.3,hs:2.4},'in']];return t=>keys(K,t)};
const T={};
// ---- the everyday dead ----
const wA={sp:[13,0,0],ch:10,nk:16,hd:[2,-8,8],an:[62,6,14,-28],af:[82,8,4,-34],jaw:16};
T.walk={o:{seed:2,hair:'short',slN:1.6,slF:.65,coverN:1.55,shoeF:false,blood:.6,front:1},
 an:{idle:[6,t=>({...wA,n:[4,4,8,4],f:[-8,4,6,10],sp:[15+2*S(t),0,1.5*S(t)],an:[24+4*S(t+.1),8,18,-20],af:[34+4*S(t+.3),10,14,-26],hd:[8+2*S(t),-6,10],jaw:12+4*S(t)})],
  walk:[12,t=>({...wA,...sham(t),sp:[14+3*C(t*2),5*S(t),3*C(t)],hd:[3*C(t*2),-8,8+3*S(t)],an:[62+7*S(t+.2),6,14,-28],af:[80+7*S(t+.65),8,6,-34],jaw:14+6*S(t)})],
  wind:[3,t=>({...wA,n:[16,4,14,-2],f:[-16,4,10,6],sp:[lerp(8,-4,t),0,0],an:[lerp(90,135,t),14,lerp(14,30,t),-20],af:[lerp(96,140,t),14,lerp(14,30,t),-20],hd:[-8,0,4],jaw:30})],
  atk:[4,t=>({...wA,n:[26,4,22,-4],f:[-22,4,8,14],sp:[lerp(12,30,t),0,0],an:[lerp(118,48,t),6,8,-10],af:[lerp(122,40,t),6,8,-10],hd:[2,0,0],jaw:lerp(34,18,t)})],
  hurt:[1,t=>({...wA,n:[10,4,16,2],f:[-14,4,12,8],sp:[-8,0,4],nk:-4,hd:[-20,0,10],an:[40,24,30],af:[54,24,34],jaw:28})],
  blind:[2,t=>({...wA,n:[10,4,12,2],f:[-16,4,10,8],sp:[-6-3*t,0,0],nk:6,hd:[4,0,0],an:[118+4*t,-10,96,0],af:[66,10,40],jaw:26})],
  die:[8,back.die(wA)],dieF:[8,fwd(wA)]}};
const wB={...wA,sp:[10,0,0],ch:14,nk:20,hd:[4,6,-12],an:[16,6,10,-10],af:[74,8,22,-40],jaw:20};
T.walkB={o:{seed:9,hair:'long',hairL:4.6,slN:1.95,slF:1.8,coverN:.02,coverF:.02,skirt:4.6,skirtM:M.pants,blood:.55,front:0,d:{chest:[1.95,2.4,2.45],belly:[1.75,2.1,2.2],shW:2.5,armR:.98,legR:1.28}},
 an:{idle:[6,t=>({...wB,n:[2,4,6,4],f:[-8,4,6,10],sp:[13+2*S(t),0,2*S(t)],hd:[10+2*S(t+.2),6,-14],af:[36+4*S(t),8,20,-30],jaw:14})],
  walk:[12,t=>({...wB,...sham(t,17,15),sp:[11+2*C(t*2),6*S(t),4*C(t)],hd:[4+3*C(t*2),6,-12+3*S(t)],an:[14+10*S(t+.5),6,12,-10],af:[72+7*S(t),8,20,-40],skR:4*S(t),hs:-.6-.5*S(t),jaw:18+6*S(t)})],
  wind:[3,t=>({...wB,n:[16,4,14,-2],f:[-16,4,10,6],sp:[lerp(6,-6,t),0,0],an:[lerp(80,130,t),14,lerp(14,34,t),-20],af:[lerp(90,140,t),14,lerp(14,30,t),-20],hd:[-10,0,-4],jaw:34})],
  atk:[4,t=>({...wB,n:[26,4,22,-4],f:[-22,4,8,14],sp:[lerp(12,30,t),0,0],an:[lerp(118,48,t),6,8,-10],af:[lerp(122,40,t),6,8,-10],hd:[2,0,0],hs:-1.6,jaw:lerp(36,18,t)})],
  hurt:[1,t=>({...wB,n:[10,4,16,2],f:[-14,4,12,8],sp:[-8,0,4],nk:-4,hd:[-20,0,-10],an:[40,24,30],af:[54,24,34],hs:.8,jaw:30})],
  blind:[2,t=>({...wB,n:[10,4,12,2],f:[-16,4,10,8],sp:[-6-3*t,0,0],nk:6,hd:[4,0,0],an:[118+4*t,-10,96,0],af:[66,10,40],jaw:26})],
  die:[8,back.die(wB)],dieF:[8,fwd(wB)]}};
// ---- sprinter in a hoodie ----
const rA={yaw:22,sp:[34,0,0],ch:8,nk:-6,hd:[-16,0,0],an:[-28,10,24,-10],af:[-16,12,30,-10],jaw:26};
T.run={o:{seed:5,hair:'hood',slN:2.2,slF:1.4,blood:.45,front:0,claw:1.5,d:{chest:[1.95,2.5,2.45],belly:[1.65,2,2.05],armR:.95,legR:1.32,shW:2.45,thigh:4.9,shin:5}},
 an:{idle:[4,t=>({...rA,n:[20,6,34,14],f:[-6,6,30,18],sp:[32+3*S(t),4*S(t),0],hd:[-12+3*S(t),8*S(t*1),6*S(t)],an:[20+4*S(t),14,24,-10],af:[30+4*S(t+.4),14,26,-10]})],
  walk:[10,t=>{const q=t=>{const h=44*S(t)+20,k=18+92*Math.pow(pos(C(t+.09)),1.2),st=pos(-C(t));return[h,3,k,clamp((k-h)*min(1,st*1.6)*.85-30*pos(S(t+.58))*pos(C(t+.2)),-46,34)]};return{...rA,n:q(t),f:q(t+.5),sp:[36+3*C(t*2),8*S(t),0],an:[-20+34*S(t+.5),10,34,-10],af:[-10+34*S(t),12,38,-10],hd:[-18+3*C(t*2),0,4*S(t)],lift:.7*pos(-C(t*2+.06))}}],
  wind:[2,t=>({...rA,n:[34,6,62,20],f:[-10,6,48,10],sp:[42,0,0],an:[-46,12,30],af:[-40,12,30]})],
  atk:[3,t=>({...rA,n:[46,4,30,-6],f:[-38,4,16,-12],sp:[lerp(24,44,t),0,0],an:[lerp(130,60,t),6,10,-20],af:[lerp(120,46,t),8,10,-20],jaw:36,lift:.8*(1-t)})],
  hurt:[1,t=>({...rA,n:[16,4,30,4],f:[-14,4,26,8],sp:[4,0,0],nk:-10,hd:[-26,0,8],an:[50,26,40],af:[60,24,34]})],
  die:[8,back.die(rA)],dieF:[8,fwd({...rA,sp:[30,0,0]})]}};
// ---- brute ----
const bA={yaw:28,sp:[20,0,0],ch:18,nk:8,hd:[-14,0,0],an:[24,20,26,-6],af:[34,20,24,-6],jaw:18};
T.brute={o:{seed:14,hair:'bald',bare:1,belt:1,slN:0,slF:0,coverN:1.35,coverF:1.7,shoeN:false,blood:.45,hump:1.5,hand:1.5,claw:1.7,neckR:1.6,skinf:(x,y,z)=>noise3(x*.5+3,y*.5,z*.5)>.74?M.skin2:M.skin,
  d:{hipW:2.1,thigh:5,shin:4.9,ua:6.0,fa:6.2,shW:5.1,legR:2.35,armR:2.3,foot:1.3,chest:[3.6,3.9,4.9],belly:[3.1,3,3.7],tor:4.1,neck:4.5,hs:1.02},
  torso(m,{ch,sp}){m.group(.15);for(const s of [1,-1])m.cap(ch.at(3.0,2.2,s*2.3),sp.at(2.7,-.4,s*2.0),.5,.5,M.shirt)}},
 an:{idle:[4,t=>({...bA,n:[8,8,12,4],f:[-8,8,10,8],sp:[20+1.5*S(t),0,0],an:[22+3*S(t),20,24],af:[30+3*S(t+.2),20,24],jaw:14+6*S(t)})],
  walk:[12,t=>({...bA,...sham(t,20,18),sp:[20+2*C(t*2),9*S(t),4*C(t)],an:[22+18*S(t+.5),20,26],af:[32+18*S(t),20,24],hd:[-14+3*C(t*2),0,0]})],
  wind:[3,t=>({...bA,n:[18,8,20,0],f:[-18,8,14,8],sp:[lerp(10,-10,t),lerp(0,-20,t),0],an:[lerp(90,168,t),22,lerp(30,40,t)],af:[lerp(80,150,t),22,lerp(30,40,t)],hd:[-20,0,0],jaw:36})],
  atk:[3,t=>({...bA,n:[34,8,34,0],f:[-24,8,16,10],sp:[lerp(18,44,t),lerp(-10,14,t),0],an:[lerp(130,34,t),12,6],af:[lerp(116,28,t),12,8],hd:[-20,0,0],jaw:lerp(40,22,t)})],
  hurt:[1,t=>({...bA,n:[10,8,18,2],f:[-14,8,14,8],sp:[4,0,4],nk:0,hd:[-26,0,8],an:[36,30,30],af:[46,30,34],jaw:32})],
  blind:[1,t=>({...bA,n:[10,8,18,2],f:[-14,8,14,8],sp:[2,0,0],an:[128,-6,92],af:[60,20,40],jaw:30})],
  die:[8,back.die(bA)]}};
// ---- mutants ----
// crawler: lost its legs, drags itself along the floor
const cA={yaw:18,body:-66,sp:[0,0,0],ch:-16,nk:-26,hd:[-26,0,0],jaw:26};
T.crawl={o:{seed:21,hair:'short',noLegs:1,slN:1.2,slF:.6,blood:.95,tear:.22,claw:1.5,d:{ua:4.4,fa:4.6,armR:1.1},
  extra(m,{pf}){m.group(.5);m.ell(pf,[0,-1.2,0],[1.7,1.3,2.0],M.blood,{dn:.4,df:[1.2,1.2,1.2]});m.cap(pf.at(0,-1.4,.8),pf.at(-.6,-4.4,1.4),.75,.4,M.blood,{dn:.3,df:[1.5,1,1.5]});m.cap(pf.at(0,-1.4,-.8),pf.at(-.2,-5.4,-.9),.8,.35,M.pants,{dn:.35,df:[1.5,1,1.5]});m.group(0);m.cap(pf.at(.1,-1.4,-.1),pf.at(-.3,-3.2,.1),.4,.36,M.bone)}},
 an:{idle:[4,t=>({...cA,an:[92+4*S(t),14,30,-40],af:[70+4*S(t+.4),18,46,-50],hd:[-26+4*S(t),8*S(t),0]})],
  walk:[10,t=>({...cA,body:-68+4*C(t*2),sp:[0,10*S(t),0],an:[96+44*S(t),14,34-26*S(t),-30],af:[96+44*S(t+.5),16,34-26*S(t+.5),-30],hd:[-28+4*C(t*2),0,6*S(t)],jaw:22+8*S(t)})],
  wind:[2,t=>({...cA,body:-50,sp:[-10,0,0],an:[150,16,30],af:[60,18,40],hd:[-34,0,0],jaw:38})],
  atk:[3,t=>({...cA,body:lerp(-56,-74,t),sp:[-6,0,0],an:[lerp(150,100,t),10,6],af:[lerp(140,92,t),12,8],hd:[-26,0,0],jaw:40-16*t})],
  hurt:[1,t=>({...cA,body:-58,an:[70,30,40],af:[60,30,40],hd:[-44,0,12]})],
  die:[5,t=>keys([[0,{...cA,body:-50,an:[80,40,40],af:[60,30,40],hd:[-50,0,10]}],[1,{...cA,body:-89,sp:[2,0,0],ch:0,nk:0,hd:[6,30,0],an:[172,24,6],af:[-8,44,8],jaw:18},'in']],t)]}};
// spitter: swollen, glowing throat
const sA={yaw:26,sp:[20,0,0],ch:14,nk:22,hd:[-26,0,0],an:[18,8,34,-30],af:[30,8,40,-30],jaw:20};
T.spit={o:{seed:31,hair:'bald',bare:1,belt:0,slN:0,slF:0,coverN:1.5,coverF:1.2,shoeN:false,shoeF:false,blood:.2,claw:1.5,nose:0,hump:.95,d:{armR:.88,legR:1.25,ua:4.4,fa:4.6,chest:[2.0,2.5,2.45],belly:[1.6,2.0,2.0]},
  extra(m,{nk,hd,ch,ps}){const q=ps.sac||1;m.group(.5);m.ell(nk,[1.75*q,.35,0],[1.75*q,1.95*q,1.85*q],(x,y,z)=>noise3(x*1.5,y*1.5,z*1.5)>.6?M.skin2:M.slime);m.ell(ch,[-1.9,2.6,1.2],[.9,.9,.9],M.slime);m.ell(ch,[-2.0,1.0,-.6],[.75,.75,.75],M.slime);m.ell(ch,[-1.6,.2,1.7],[.6,.6,.6],M.slime)}},
 an:{idle:[4,t=>({...sA,n:[6,4,16,6],f:[-8,4,14,10],sp:[20+2*S(t),0,0],sac:1+.06*S(t),an:[16+3*S(t),8,34,-30]})],
  walk:[12,t=>({...sA,...sham(t,20,18),sp:[20+3*C(t*2),5*S(t),3*C(t)],sac:1+.05*S(t*2),an:[18+12*S(t+.5),8,34,-30],af:[30+12*S(t),8,40,-30]})],
  wind:[4,t=>({...sA,n:[12,6,18,4],f:[-14,6,14,8],sp:[lerp(16,-10,t),0,0],nk:lerp(16,-16,t),hd:[lerp(-20,-36,t),0,0],sac:lerp(1.05,1.42,t),an:[lerp(20,-30,t),22,40],af:[lerp(20,-24,t),22,40],jaw:lerp(16,8,t)})],
  atk:[4,t=>({...sA,n:[22,6,22,-2],f:[-20,6,12,10],sp:[lerp(26,34,t),0,0],nk:lerp(40,30,t),hd:[lerp(-46,-34,t),0,0],sac:lerp(.85,.95,t),an:[lerp(-46,0,t),22,30],af:[lerp(-40,0,t),22,30],jaw:lerp(46,26,t)})],
  hurt:[1,t=>({...sA,n:[10,4,16,2],f:[-14,4,12,8],sp:[-4,0,4],nk:4,hd:[-34,0,8],an:[40,24,50],af:[50,24,50],jaw:30})],
  die:[8,back.die(sA)]}};
// bloater: a walking bomb
const oA={yaw:30,sp:[4,0,0],ch:6,nk:10,hd:[-6,0,0],an:[6,46,26,-6],af:[10,46,26,-6],jaw:18};
const pus=(x,y,z)=>{const n=noise3(x*.62+4,y*.62,z*.62+2);return n>.7?M.slime:n>.6?M.skin2:M.skin};
T.bloat={o:{seed:42,hair:'bald',bare:1,skinf:pus,slN:0,slF:0,coverN:1.3,coverF:1.3,shoeN:false,shoeF:false,blood:.2,neckR:1.5,bellyX:1.0,d:{hipW:2.2,thigh:3.7,shin:3.6,ua:4,fa:4,shW:4.2,legR:2.1,armR:1.5,foot:1.15,chest:[3.2,3.1,4.0],belly:[5.6,5.6,5.9],tor:5.2,neck:3.6,hs:.92},
  extra(m,{sp,ps}){const q=ps.puff||1;m.group(.3);for(const [x,y,z,r] of [[5.4,2.6,2.6,1.1],[6.0,-.6,1.6,.9],[4.2,-2,3.6,1.2],[4.6,3.8,-.6,.85],[2.6,1.4,5.1,1.3],[1,-2.4,4.6,.8]])m.ell(sp,[x*q,y,z*q],[r*q,r*q,r*q],M.slime)}},
 an:{idle:[4,t=>({...oA,n:[6,10,8,4],f:[-6,10,8,6],sp:[4+1.5*S(t),0,0],puff:1+.03*S(t),an:[6+4*S(t),46,26]})],
  walk:[12,t=>({...oA,...sham(t,18,17),sp:[4+2*C(t*2),7*S(t),7*C(t)],roll:4*C(t),an:[6+14*S(t+.5),46,26],af:[10+14*S(t),46,26],puff:1+.02*S(t*2)})],
  wind:[4,t=>({...oA,n:[8,12,14,4],f:[-8,12,14,6],sp:[lerp(2,-10,t),0,0],puff:lerp(1.02,1.2,t),an:[lerp(20,90,t),60,40],af:[lerp(20,90,t),60,40],hd:[lerp(-10,-30,t),0,0],jaw:lerp(20,44,t)})],
  hurt:[1,t=>({...oA,n:[10,10,14,2],f:[-12,10,12,8],sp:[-6,0,4],hd:[-22,0,8],an:[30,60,40],af:[36,60,40],jaw:32})]}};
// clinger: lives on the ceiling, drops on whoever walks below
const qA={yaw:20,tilt:78,sp:[-4,0,0],ch:-14,nk:-30,hd:[-34,0,0],jaw:30};
const cling=(t,a=1)=>({n:[96+22*S(t)*a,34,104-20*S(t)*a,10],f:[96+22*S(t+.5)*a,34,104-20*S(t+.5)*a,10],an:[88+26*S(t+.5)*a,34,-46+10*S(t)*a,30],af:[88+26*S(t)*a,34,-46+10*S(t+.5)*a,30]});
T.cling={o:{seed:55,hair:'none',eyes:0,nose:0,bare:1,slN:0,slF:0,coverN:.45,coverF:.6,shoeN:false,shoeF:false,blood:.25,claw:2.3,hand:1.15,clawM:M.bone,jawM:M.skin,d:{hipW:1.6,thigh:5.6,shin:6,ua:5.4,fa:6,shW:2.7,legR:1.05,armR:.95,chest:[1.85,2.9,2.35],belly:[1.35,2.3,1.75],tor:3.6,hs:.98},
  extra(m,{ch,sp,pf,hd}){m.group(.25);for(let i=0;i<5;i++)m.ell(ch,[-1.75,2.6-i*1.15,0],[.55,.42,.42],M.bone);for(let i=0;i<3;i++)m.ell(sp,[-1.25,1.2-i*1.1,0],[.5,.4,.4],M.bone);m.group(.4);m.ell(hd,[1.1,.9,0],[1.8,1.5,1.7],M.skin)}},
 an:{idle:[4,t=>({...qA,...cling(t,.12),hd:[-34+5*S(t),14*S(t),0]})],
  walk:[8,t=>({...qA,...cling(t),lift:.4*pos(S(t*2))})],
  ceil:[4,t=>({...qA,...cling(t,.1),roll:180,hd:[-60+6*S(t),20*S(t),0],nk:-40,ceil:1})],
  wind:[2,t=>({...qA,...cling(.1,.4),tilt:66,sp:[-12,0,0],hd:[-40,0,0],jaw:44})],
  atk:[3,t=>({...qA,tilt:62,n:[10,14,20,-20],f:[-6,14,26,-20],an:[lerp(150,110,t),14,10],af:[lerp(146,100,t),16,12],hd:[-34,0,0],jaw:46,lift:2-2*t})],
  fall:[2,t=>({...qA,tilt:60,n:[60,40,70,0],f:[50,40,80,0],an:[120+20*t,50,-10],af:[110+20*t,50,-10],hd:[-30,0,0],jaw:46})],
  hurt:[1,t=>({...qA,...cling(.3,.5),tilt:60,hd:[-56,0,12],jaw:40})],
  die:[6,t=>keys([[0,{...qA,...cling(0,.3),hd:[-50,0,10]}],[.5,{...qA,tilt:40,n:[60,40,80],f:[50,40,90],an:[130,50,20],af:[120,50,20],body:60}],[1,{...qA,tilt:0,body:92,n:[70,46,104,0],f:[56,50,96,0],an:[60,70,70],af:[80,60,80],nk:0,hd:[-6,20,0],jaw:30},'in']],t)]}};
// shade: only moves while no light is on it
const dA={yaw:24,sp:[8,0,0],ch:8,nk:10,hd:[2,0,0],an:[8,10,8,-4],af:[4,12,8,-4],jaw:4};
T.shade={o:{seed:63,hair:'none',bare:1,slN:0,slF:0,coverN:0,coverF:0,shoeN:false,shoeF:false,blood:0,claw:3.0,hand:1.1,nose:0,jawM:M.skin,d:{hipW:1.3,thigh:6.2,shin:6.4,ua:6.0,fa:6.6,shW:2.7,legR:1.0,armR:.8,chest:[1.7,3.2,2.45],belly:[1.15,2.6,1.6],tor:4.4,neck:4.3,hs:1.0},
  extra(m,{hd,ch}){m.group(.6);m.cap(hd.at(-.6,2,0),hd.at(-2.2,3.6,0),1.6,.5,M.skin,{dn:.3,df:[1.3,1.3,1.3]});for(const s of [1,-1])m.cap(ch.at(-1,2.6,s*2.2),ch.at(-2.6,3.8,s*3.2),.8,.2,M.skin)}},
 an:{f0:[1,t=>({...dA})],f1:[1,t=>({...dA,n:[26,4,18,0],f:[-24,4,14,16],sp:[16,0,0],an:[80,6,16,-20],af:[40,8,30,-20],hd:[-4,0,12]})],f2:[1,t=>({...dA,n:[14,4,28,10],f:[-14,4,26,16],sp:[30,0,0],nk:-14,hd:[-18,0,-14],an:[104,16,-6,-30],af:[96,18,4,-30],jaw:40})],f3:[1,t=>({...dA,n:[4,4,6,2],f:[-6,4,6,6],sp:[2,0,0],an:[150,16,30,-10],af:[146,18,34,-10],hd:[10,0,16],jaw:44})],
  walk:[8,t=>{const q=t=>{const h=40*S(t)+16,k=14+74*Math.pow(pos(C(t+.09)),1.2),st=pos(-C(t));return[h,3,k,clamp((k-h)*min(1,st*1.6)*.85,-46,34)]};return{...dA,n:q(t),f:q(t+.5),sp:[30+2*C(t*2),0,0],nk:-10,hd:[-16,0,0],an:[96+8*S(t),10,4,-20],af:[84+8*S(t+.5),12,10,-20],jaw:36}}],
  atk:[3,t=>({...dA,n:[30,4,24,-6],f:[-28,4,10,14],sp:[lerp(14,34,t),0,0],an:[lerp(150,40,t),8,8],af:[lerp(140,30,t),8,8],hd:[-10,0,0],jaw:46})],
  hurt:[1,t=>({...dA,sp:[-14,0,6],nk:-10,hd:[-30,0,14],an:[60,40,40],af:[70,40,40],n:[12,4,20,0],f:[-16,4,14,8],jaw:40})],
  die:[8,back.die(dA)]}};
// ---- screamer ----
const eA={yaw:24,sp:[8,0,0],ch:12,nk:14,hd:[10,0,-8],an:[10,6,10,-10],af:[14,6,12,-10],jaw:20};
T.scream={o:{seed:77,hair:'long',hairL:9,hairFace:1,slN:1.9,slF:1.9,coverN:.02,coverF:.02,shoeN:false,shoeF:false,skirt:8.4,skirtW:1.35,blood:.5,claw:2.3,d:{thigh:5.6,shin:5.6,ua:4.9,fa:5.4,shW:2.45,armR:.85,legR:1.02,chest:[1.8,2.7,2.35],belly:[1.55,2.4,2.0],tor:3.9,neck:3.9,hs:1.02}},
 an:{idle:[4,t=>({...eA,n:[2,3,4,2],f:[-4,3,4,4],sp:[8+1.5*S(t),0,2*S(t)],hs:-.4+.3*S(t)})],
  walk:[10,t=>({...eA,...sham(t,17,17),sp:[9+2*C(t*2),4*S(t),3*C(t)],skR:5*S(t),hs:-.8-.5*S(t),an:[12+8*S(t+.5),8,12],af:[14+8*S(t),8,12]})],
  scream:[4,t=>({...eA,n:[8,6,12,4],f:[-10,6,10,8],sp:[-8+1.5*S(t),0,1.5*C(t)],ch:-6,nk:-14,hd:[-20+2*S(t),0,0],an:[36,48,24,-20],af:[40,48,24,-20],hs:-2.2+.6*S(t),jaw:52+4*S(t)})],
  wind:[2,t=>({...eA,n:[14,4,14,0],f:[-14,4,10,8],sp:[-4,0,0],an:[lerp(100,140,t),12,20],af:[lerp(100,140,t),12,20],hs:-1,jaw:40})],
  atk:[3,t=>({...eA,n:[24,4,20,-4],f:[-20,4,8,12],sp:[lerp(14,30,t),0,0],an:[lerp(120,44,t),6,8],af:[lerp(116,36,t),6,8],hs:-2,jaw:44})],
  hurt:[1,t=>({...eA,sp:[-10,0,4],nk:-8,hd:[-24,0,10],an:[40,30,30],af:[50,30,34],hs:1,jaw:36})],
  die:[8,back.die({...eA,hs:.6})]}};
// ---- boss: the building super ----
const zA={yaw:30,sp:[16,0,0],ch:14,nk:4,hd:[-8,0,0],an:[20,18,34,0],af:[30,20,26,-6],jaw:16};
T.boss={o:{seed:88,hair:'hat',slN:.75,slF:1.1,coverN:2.2,coverF:2.2,blood:.5,hump:1.7,hand:1.8,claw:1.6,neckR:1.9,belt:1,
  d:{hipW:2.9,thigh:6.4,shin:6.4,ua:7.6,fa:7.6,shW:6.4,legR:3.0,armR:2.75,foot:1.75,chest:[4.5,4.9,6.2],belly:[4.6,4.3,5.0],tor:5.4,neck:5.7,hs:1.32},
  torso(m,{ch,sp,d}){m.group(.2);for(const s of [1,-1]){m.cap(ch.at(3.3,4.6,s*3.3),sp.at(4.2,1.2,s*2.6),.75,.75,M.pants);m.cap(ch.at(-3.2,4.6,s*3.1),ch.at(3.3,4.6,s*3.3),.75,.75,M.pants)}m.box(sp,[3.6,1.6,0],[1.15,3.0,2.9],.8,M.pants);m.group(0);m.box(sp,[4.75,2.6,0],[.3,1.0,1.5],.2,M.shirt2);for(const s of [1,-1])m.ell(ch,[4.0,1.4,s*2.7],[.5,.5,.5],M.metal);
   m.box(sp,[1.4,-.7,4.6],[1.3,1.5,.7],.3,M.leather);m.box(sp,[2.6,-1.2,4.3],[.4,1.7,.4],.2,M.metal)},
  armX(m,side,{w}){if(side!==1)return;m.group(0);const f=w.sub(.4,-1.6,0,RZ(8));m.cap(f.at(-4.6,0,0),f.at(9.0,0,0),.78,.72,M.red);m.box(f,[10.4,.9,0],[1.7,.72,.75],.25,M.metal);m.box(f,[10.0,-1.0,0],[1.4,.6,.75],.25,M.metal);m.box(f,[9.2,0,0],[1.1,1.5,.85],.3,M.gun);m.cyl(f,[7.6,0,0],1.15,.5,.1,M.metal,{rot:RZ(90)})}},
 an:{idle:[4,t=>({...zA,n:[8,9,12,4],f:[-8,9,10,8],sp:[16+1.5*S(t),0,0],an:[18+2*S(t),18,34],jaw:12+5*S(t)})],
  walk:[12,t=>({...zA,...sham(t,19,17),sp:[16+2*C(t*2),8*S(t),4*C(t)],an:[20+13*S(t+.5),18,34],af:[28+16*S(t),20,26],hd:[-8+2*C(t*2),0,0]})],
  roar:[4,t=>({...zA,n:[14,12,18,4],f:[-14,12,16,8],sp:[-6+2*S(t),0,1.5*C(t)],ch:-4,nk:-12,hd:[-24+2*S(t),0,0],an:[60,44,60],af:[64,44,60],jaw:46+5*S(t)})],
  prep:[2,t=>({...zA,n:[34,9,58,18],f:[-14,9,50,14],sp:[38+3*t,0,0],hd:[-26,0,0],an:[-30,22,40],af:[-24,22,40],jaw:30})],
  charge:[8,t=>{const q=t=>{const h=36*S(t)+20,k=20+64*Math.pow(pos(C(t+.09)),1.2),st=pos(-C(t));return[h,8,k,clamp((k-h)*min(1,st*1.6)*.85,-46,34)]};return{...zA,n:q(t),f:q(t+.5),sp:[40+2*C(t*2),6*S(t),0],hd:[-30,0,0],an:[-20+18*S(t+.5),20,46],af:[70+14*S(t),20,50],jaw:34}}],
  tired:[3,t=>({...zA,n:[20,9,34,12],f:[-10,9,30,14],sp:[40+3*S(t),0,3],nk:18,hd:[14,0,8],an:[14,14,10],af:[20,14,12],jaw:26+6*S(t)})],
  wind:[4,t=>({...zA,n:[18,9,20,0],f:[-20,9,14,8],sp:[lerp(8,-12,t),lerp(0,-24,t),0],an:[lerp(90,176,t),20,lerp(30,46,t)],af:[lerp(50,70,t),24,40],hd:[-20,0,0],jaw:40})],
  atk:[4,t=>({...zA,n:[34,9,36,0],f:[-26,9,16,12],sp:[lerp(14,44,t),lerp(-14,18,t),0],an:[lerp(140,30,t),12,6],af:[lerp(40,0,t),22,30],hd:[-18,0,0],jaw:lerp(44,24,t)})],
  hurt:[1,t=>({...zA,n:[10,9,18,2],f:[-14,9,14,8],sp:[4,0,3],hd:[-22,0,6],an:[34,26,40],af:[44,26,40],jaw:34})],
  die:[10,back.die(zA,{lie:{an:[20,60,30]}})]}};
// ---- hazmat crew: sealed suits soak up bullets, a head shot cracks the visor ----
const hA={sp:[12,0,0],ch:12,nk:6,hd:[-10,0,-4],an:[46,12,18,-16],af:[66,12,12,-22],jaw:4};
T.haz={o:{seed:101,hair:'haz',eyes:0,nose:0,slN:2.3,slF:2.3,coverN:2.3,coverF:2.3,blood:.42,hand:1.12,claw:1.2,d:{chest:[2.5,2.8,3.05],belly:[2.45,2.3,2.75],armR:1.4,legR:1.8,shW:3.0,foot:1.12},
  extra(m,{ch,sp}){m.group(.2);for(const s of [1,-1])m.cap(ch.at(-3.3,2.6,s*1.15),ch.at(-3.2,-1.9,s*1.15),1.05,1.05,M.pack2);m.group(0);m.box(ch,[-2.7,.4,0],[.5,2.2,1.9],.2,M.leather);m.cyl(sp,[0,-.9,0],2.75,.45,.2,M.leather);m.cap(ch.at(-2.6,3.4,1.4),ch.at(1.6,2.9,2.5),.32,.32,M.pack2)}},
 an:{idle:[4,t=>({...hA,n:[4,5,8,4],f:[-8,5,6,10],sp:[13+2*S(t),0,1.5*S(t)],an:[20+4*S(t),12,18],af:[28+4*S(t+.3),12,14]})],
  walk:[12,t=>({...hA,...sham(t,19,16),sp:[12+2*C(t*2),6*S(t),4*C(t)],an:[44+9*S(t+.2),12,18,-16],af:[64+9*S(t+.65),12,12,-22],hd:[-10+3*C(t*2),0,-4+3*S(t)]})],
  wind:[3,t=>({...hA,n:[16,5,14,-2],f:[-16,5,10,6],sp:[lerp(6,-6,t),0,0],an:[lerp(90,140,t),14,lerp(14,30,t)],af:[lerp(96,146,t),14,lerp(14,30,t)],hd:[-8,0,0]})],
  atk:[4,t=>({...hA,n:[26,5,22,-4],f:[-22,5,8,14],sp:[lerp(12,30,t),0,0],an:[lerp(118,44,t),8,8],af:[lerp(122,36,t),8,8],hd:[2,0,0]})],
  hurt:[1,t=>({...hA,n:[10,5,16,2],f:[-14,5,12,8],sp:[-8,0,4],nk:-4,hd:[-18,0,10],an:[40,24,30],af:[54,24,34]})],
  die:[8,back.die({...hA,jaw:4})]}};
// ---- boss of the second building: a shadow that grew too tall for the rooms ----
const kA={yaw:26,sp:[14,0,0],ch:12,nk:10,hd:[0,0,0],an:[10,12,10,-6],af:[4,14,12,-6],jaw:10};
const run2=(t,a,k0,k1)=>{const h=a*S(t)+18,k=k0+k1*Math.pow(pos(C(t+.09)),1.2),st=pos(-C(t));return[h,4,k,clamp((k-h)*min(1,st*1.6)*.85,-46,34)]};
T.king={o:{seed:120,hair:'none',bare:1,slN:0,slF:0,coverN:0,coverF:0,shoeN:false,shoeF:false,blood:0,claw:5.2,hand:1.7,nose:0,jawM:M.skin,hump:1.3,
  skinf:(x,y,z)=>noise3(x*.35+2,y*.5,z*.35)>.7?M.skin2:M.skin,d:{hipW:2.0,thigh:8.6,shin:9.0,ua:8.6,fa:9.6,shW:4.4,legR:1.75,armR:1.4,foot:1.5,chest:[2.9,5.0,4.1],belly:[1.9,4.0,2.6],tor:6.8,neck:6.2,hs:1.5},
  extra(m,{hd,ch,sp}){m.group(.7);for(const [x,z,q,w] of [[1.7,1.6,3.0,.6],[1.7,-1.6,2.6,.6],[-.4,2.6,4.2,.8],[-.4,-2.6,3.8,.8],[-2.6,1.4,3.4,.7],[-2.6,-1.4,3.0,.7]])m.cap(hd.at(x,2.0,z),hd.at(x*1.5-.8,2.6+q,z*1.45),w,.16,M.skin2);
   m.group(.25);for(let i=0;i<4;i++)for(const s of [1,-1])m.cap(ch.at(2.75-i*.12,2.6-i*1.7,s*.5),ch.at(1.1,2.0-i*1.75,s*(3.7-i*.25)),.42,.3,M.bone);for(const s of [1,-1]){m.cap(ch.at(-1.6,4.4,s*3.8),ch.at(-5.0,7.4,s*5.4),1.1,.2,M.skin);m.cap(ch.at(-2,2.2,s*3.4),ch.at(-5.4,3.6,s*5),.9,.2,M.skin)}}},
 an:{idle:[4,t=>({...kA,n:[6,5,10,4],f:[-8,5,8,8],sp:[14+1.5*S(t),0,0],an:[12+3*S(t),14,12],af:[4+3*S(t+.3),16,14],hd:[0,0,8*S(t)]})],
  walk:[10,t=>({...kA,n:run2(t,26,10,34),f:run2(t+.5,26,10,34),sp:[20+2*C(t*2),5*S(t),0],an:[26+16*S(t+.5),14,20],af:[30+16*S(t),16,18],hd:[-8,0,4*S(t)]})],
  roar:[4,t=>({...kA,n:[14,8,20,4],f:[-14,8,18,8],sp:[-8+2*S(t),0,2*C(t)],ch:-8,nk:-14,hd:[-26+2*S(t),0,0],an:[70,50,40,-20],af:[74,50,40,-20],jaw:50+5*S(t)})],
  prep:[2,t=>({...kA,n:[40,6,70,24],f:[-10,6,62,20],sp:[46+4*t,0,0],nk:-10,hd:[-30,0,0],an:[60,20,50,-30],af:[50,22,50,-30],jaw:30})],
  charge:[6,t=>({...kA,n:run2(t,46,18,80),f:run2(t+.5,46,18,80),sp:[46+2*C(t*2),4*S(t),0],nk:-12,hd:[-32,0,0],an:[110+18*S(t+.5),14,10,-30],af:[96+18*S(t),18,14,-30],jaw:40})],
  tired:[3,t=>({...kA,n:[30,6,54,18],f:[-6,6,50,16],sp:[50+3*S(t),0,4],nk:24,hd:[20,0,10],an:[30,14,10],af:[36,16,12],jaw:24+6*S(t)})],
  wind:[4,t=>({...kA,n:[16,6,20,0],f:[-18,6,14,8],sp:[lerp(6,-14,t),lerp(0,-20,t),0],an:[lerp(100,176,t),18,lerp(20,44,t),-20],af:[lerp(90,160,t),20,lerp(20,44,t),-20],hd:[-20,0,0],jaw:42})],
  atk:[4,t=>({...kA,n:[36,6,38,0],f:[-28,6,16,12],sp:[lerp(16,50,t),lerp(-10,14,t),0],an:[lerp(150,34,t),10,6,-10],af:[lerp(140,24,t),12,8,-10],hd:[-20,0,0],jaw:46})],
  hurt:[1,t=>({...kA,n:[12,6,22,2],f:[-16,6,16,8],sp:[-12,0,4],nk:-8,hd:[-30,0,10],an:[60,34,50],af:[70,34,50],jaw:42})],
  die:[10,back.die(kA,{lie:{an:[20,60,30]}})]}};
// ---- boss of the third building: the first patient, swollen beyond recognition ----
const pA={yaw:30,sp:[4,0,0],ch:8,nk:12,hd:[-8,0,0],an:[14,34,26,-6],af:[20,40,20,-6],jaw:20};
const pus2=(x,y,z)=>{const n=noise3(x*.42+4,y*.42,z*.42+2);return n>.72?M.slime:n>.6?M.skin2:M.skin};
T.zero={o:{seed:140,hair:'bald',bare:1,skinf:pus2,slN:0,slF:0,coverN:1.0,coverF:1.2,shoeN:false,shoeF:false,blood:.3,neckR:1.9,bellyX:1.6,hand:1.9,claw:2.2,hump:2.0,
  d:{hipW:3.4,thigh:5.4,shin:5.2,ua:6.6,fa:7.0,shW:6.4,legR:3.2,armR:2.5,foot:1.7,chest:[5.0,4.9,6.2],belly:[8.0,7.8,8.2],tor:7.6,neck:5.4,hs:1.25},
  extra(m,{sp,ch,hd,ps}){const q=ps.puff||1,sac=(x,y,z)=>noise3(x*.9+7,y*.9,z*.9)>.62?M.skin2:M.slime,dn={dn:.35,df:[.8,.8,.8]};m.group(1.3);for(const [x,y,z,r] of [[7.6,2.8,3.4,2.6],[7.4,-2.2,2.6,2.3],[5.4,5.6,3.4,1.9],[3.2,.6,7.0,2.7],[7.6,1.0,-2.0,2.0],[1.0,-3.6,6.4,1.7]])m.ell(sp,[x*q,y,z*q],[r*q,r*q*1.1,r*q],sac,dn);
   for(const [x,y,z,r] of [[-3.8,5.0,2.4,2.6],[-4.4,2.4,-.6,2.3],[-2.6,6.2,-2.4,2.2],[-4.0,.2,2.8,1.8]])m.ell(ch,[x,y,z],[r*q,r*q,r*q],sac,dn);m.group(0);for(const [x,y] of [[-3.6,8.0],[-5.8,5.8]])m.cap(ch.at(x,y,.6),ch.at(x-1.6,y+3.0,.9),.3,.22,M.metal)}},
 an:{idle:[4,t=>({...pA,n:[8,12,10,4],f:[-8,12,10,6],sp:[4+1.5*S(t),0,0],puff:1+.025*S(t),an:[14+4*S(t),34,26]})],
  walk:[12,t=>({...pA,...sham(t,19,18),sp:[5+2*C(t*2),7*S(t),6*C(t)],roll:3*C(t),puff:1+.02*S(t*2),an:[14+14*S(t+.5),34,26],af:[20+14*S(t),40,20]})],
  roar:[4,t=>({...pA,n:[12,14,18,4],f:[-12,14,16,8],sp:[-10+2*S(t),0,1.5*C(t)],puff:1.08+.03*S(t),nk:-10,hd:[-24+2*S(t),0,0],an:[60,54,50],af:[64,54,50],jaw:50+5*S(t)})],
  prep:[2,t=>({...pA,n:[24,14,34,8],f:[-12,14,30,8],sp:[20+4*t,0,0],hd:[-20,0,0],an:[-20,30,30],af:[-16,34,30],puff:.96,jaw:30})],
  charge:[6,t=>({...pA,...sham(t,30,30),sp:[24+2*C(t*2),6*S(t),0],hd:[-22,0,0],an:[70+18*S(t+.5),24,20],af:[76+18*S(t),24,20],jaw:36})],
  tired:[3,t=>({...pA,n:[18,14,26,10],f:[-12,14,22,10],sp:[26+3*S(t),0,3],nk:24,hd:[14,0,8],an:[20,18,10],af:[26,18,12],puff:.94+.03*S(t),jaw:28+6*S(t)})],
  wind:[4,t=>({...pA,n:[14,14,16,0],f:[-14,14,14,8],sp:[lerp(4,-14,t),0,0],an:[lerp(90,166,t),24,lerp(20,36,t)],af:[lerp(90,160,t),24,lerp(20,36,t)],hd:[-20,0,0],jaw:40})],
  atk:[4,t=>({...pA,n:[28,14,28,0],f:[-20,14,14,10],sp:[lerp(8,32,t),0,0],an:[lerp(140,30,t),18,6],af:[lerp(136,24,t),18,8],hd:[-16,0,0],jaw:lerp(44,24,t)})],
  spit:[6,t=>{const u=t<.55?t/.55:1,v=t<.55?0:(t-.55)/.45;return{...pA,n:[12,14,16,2],f:[-14,14,14,8],sp:[lerp(lerp(4,-16,u),20,v),0,0],puff:lerp(lerp(1,1.16,u),.94,v),nk:lerp(lerp(12,-14,u),26,v),hd:[lerp(lerp(-10,-34,u),-30,v),0,0],an:[lerp(20,-30,u)+20*v,44,30],af:[lerp(20,-24,u)+20*v,44,30],jaw:lerp(14,52,v)}}],
  hurt:[1,t=>({...pA,n:[10,14,18,2],f:[-14,14,14,8],sp:[-8,0,3],hd:[-24,0,6],an:[34,50,40],af:[44,50,40],jaw:36})],
  die:[10,back.die(pA,{lie:{an:[20,60,30]}})]}};
require('./types2.js')(T,{sham,back,fwd,mix,keys});
const ONCE=['wind','atk','die','dieF','blind','fall','spit','rise'];
module.exports={T,build:(id,anim,i)=>{const t=T[id],[n,f]=t.an[anim],ps=f(ONCE.includes(anim)&&!(id==='egg'&&anim==='wind')?(n>1?i/(n-1):0):i/n);return t.mk?t.mk(t.o||{},ps):zed(t.o,ps)}};
if(require.main===module){// node types.js ids out.png cols k [pal json]
 const {render,crop,sheet,PRIO}=H,L=[],pal=JSON.parse(process.argv[6]||'{}'),B={1:'#8fa07c',2:'#6b7a5c',3:'#2c2422',4:'#8a7a62',5:'#4a3a34',6:'#3c4252',7:'#33302f',8:'#1f1e20',9:'#6a1f1c',10:'#ffd24a',11:'#2a1214',12:'#d9cfae',13:'#5d7f7a',14:'#34373a',15:'#4a5059',17:'#7a5433',18:'#a8322a',20:'#5a3a22',21:'#17181c',22:'#e6e0d2',23:'#d9a52e',24:'#a4d23c',26:'#8d949e',31:'#b9ad93'};
 let cw=60,ch=76;for(const q of process.argv[2].split(',')){const [id,as]=q.split(':');for(const a of as?as.split('+'):Object.keys(T[id].an)){const n=T[id].an[a][0];for(let i=0;i<n;i+=Math.max(1,n>>2)){const f=crop(render(module.exports.build(id,a,i),{w:240,h:230,ox:120,oy:a==='ceil'?80:185,S:3,prio:PRIO}));cw=Math.max(cw,f.w+8);ch=Math.max(ch,f.h+8);L.push({f,pal:{...B,...(pal[id]||pal)}})}}}
 sheet(L,process.argv[3],{cols:+process.argv[4]||8,cw,ch,k:+process.argv[5]||2,base:8,light:[-.4,.5,.75,[.95,.88,.75]]});console.log(L.length,cw,ch)}
