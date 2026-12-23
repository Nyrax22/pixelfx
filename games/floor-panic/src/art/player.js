'use strict';
// The survivor: knit cap with goggles, worn field jacket, load vest, scarf, bandaged arm, boots.
const H=require('./human.js'),{M,PRIO,V,add,sub,len,nrm,reach,along,leg,lowest,RX,RY,RZ,Fr,Model,render,crop,sheet,noise3,clamp,DEG}=H;
const {ground}=require('./zed.js');
const {sin,cos,PI,max,min,abs}=Math;
const D={hipW:1.45,thigh:5.1,shin:5.1,fs:1,ua:4.2,fa:4.0,shW:3.0};
const WAIST=11.4;// nominal hip height: upper-body sprites are anchored here
const PAL={[M.skin]:'#c99773',[M.skin2]:'#94664c',[M.hair]:'#33251d',[M.hair2]:'#4a4742',[M.shirt]:'#6b6749',[M.shirt2]:'#454331',[M.pants]:'#5b4d3b',[M.shoe]:'#463427',[M.sole]:'#26221f',[M.eye]:'#17110f',[M.brow]:'#7f8a45',[M.pack]:'#53563c',[M.pack2]:'#37392a',[M.gun]:'#565c66',[M.gun2]:'#98a0aa',[M.wood]:'#b0682c',[M.red]:'#b23326',[M.slime]:'#2f8f98',[M.glove]:'#2c2a28',[M.leather]:'#553b27',[M.black]:'#1f1f22',[M.white]:'#e2e4e6',[M.yellow]:'#e0a830',[M.under]:'#8d8a80',[M.metal]:'#9aa0a6',[M.mouth]:'#5e3029',[M.blood]:'#d9662a',[M.vest]:'#3b3c36',[M.scarf]:'#8f4634',[M.band]:'#b9ad93',[M.bone]:'#8fb6c2'};
// ---- lower body ----
function legs(m,pf,L){
 m.group(1.1);m.ell(pf,[-.1,.35,0],[2.15,1.7,2.65],M.pants);
 L.forEach((l,i)=>{const a=l.h.at(.1,-.2,0),b=l.k.at(.15,0,0),c=l.k.at(.05,0,0),d=l.a.at(-.1,1.6,0),f={dn:.17,df:[.9,1.5,.9],ds:i*7};
  m.cap(a,b,1.8,1.38,M.pants,f);m.cap(c,d,1.42,1.18,M.pants,f)});
 L.forEach((l,i)=>{const s=i?-1:1;
  m.group(.35);m.cyl(l.a,[-.05,1.05,0],1.32,1.0,.35,M.shoe);m.ell(l.a,[-.12,-.25,0],[1.4,1.15,1.1],M.shoe);m.ell(l.a,[1.35,-.62,0],[1.8,.86,1.08],M.shoe);
  m.group(.15);m.box(l.a,[.8,-1.2,0],[2.35,.34,1.18],.2,M.sole);m.group(0);m.cyl(l.a,[-.05,1.95,0],1.42,.2,.1,M.sole);m.box(l.a,[1.1,.05,0],[.6,.16,.75],.08,M.leather,{rot:RZ(-30)});
  m.group(.2);m.ell(l.k,[1.0,.05,0],[.72,1.25,1.12],M.black);// knee pad
  if(!i){m.group(.12);m.box(l.h,[.2,-2.7,1.55],[1.05,1.35,.42],.25,M.leather);m.box(l.h,[.2,-1.5,1.75],[.55,.6,.4],.15,M.black);m.cyl(l.h,[.05,-2.6,0],1.78,.2,.1,M.leather)}});
 m.group(.2);m.cyl(pf,[-.05,1.55,0],2.5,.36,.15,M.leather);m.box(pf,[2.35,1.55,0],[.25,.42,.5],.08,M.metal);m.box(pf,[-.6,1.0,2.55],[.9,.85,.5],.25,M.leather);
}
function lower(ps){
 const m=new Model(),yaw=ps.yaw==null?16:ps.yaw;
 const mk=y=>new Fr([0,0,0],V).sub(0,y,0,RY(-yaw),RZ(-(ps.tilt||0)),RX(ps.side||0));
 let pf=mk(0),L=[leg(pf,1,D,ps.n),leg(pf,-1,D,ps.f)];const y=ps.y!=null?ps.y:-lowest(L,D);
 pf=mk(y);L=[leg(pf,1,D,ps.n),leg(pf,-1,D,ps.f)];legs(m,pf,L);
 return{m,hip:y,fr:pf};
}
// ---- leg cycles (t = 0..1) ----
const S=x=>sin(x*2*PI),C=x=>cos(x*2*PI),pos=x=>max(0,x);
const CY={
 run(t){const q=t=>{const h=34*S(t)+11,k=16+86*Math.pow(pos(C(t+.09)),1.25),st=pos(-C(t)),a=st>0?(k-h)*min(1,st*1.6)*.9:-8,to=-38*pos(S(t+.58))*pos(C(t+.2));return[h,3,k,clamp(a+to,-46,34)]};return{n:q(t),f:q(t+.5),tilt:6,lift:.75*pos(-C(t*2+.06))}},
 back(t){const q=t=>{const h=21*S(t)+7,k=17+48*Math.pow(pos(-C(t-.05)),1.2),st=pos(C(t));return[h,4,k,clamp((k-h)*min(1,st*1.6+.35),-20,34)]};return{n:q(t),f:q(t+.5),tilt:-3,lift:.25*pos(C(t*2))}},
};
function cycle(kind,t,o={}){const p={...CY[kind](t),...o};const r=lower({...p,y:undefined});if(p.lift)return lower({...p,y:r.hip+p.lift});return r}
const G=require('./guns.js');
// ---- upper body: aim in degrees (up positive), yaw = how far the chest is turned to the camera ----
function upper(o,m=new Model(),base=null){
 const aim=o.aim||0,yaw=o.yaw==null?30:o.yaw,g=o.gun?G[o.gun]:null,gy=o.gyaw||0,lean=(o.lean==null?6:o.lean)-aim*.1;
 const hip=base||new Fr([0,0,0],V).sub(0,0,0,RY(-yaw*.6)),sp=hip.sub(0,.4,0,RZ(-lean),RY(-yaw*.4)),ch=sp.sub(-.05,3.4,0,RZ(aim*.12-3-(o.ch||0)));
 const nk=ch.sub(.15,4.0,0,RZ(-4+aim*.2-(o.nk||0))),hd=nk.sub(.35,3.1,0,RY(-(o.hyaw==null?-8:o.hyaw)),RZ(aim*.26+(o.nod||0)));
 const cl={dn:.12,df:[.8,1.3,.8]};
 // field jacket + load vest
 m.group(1.4);m.ell(sp,[.05,1.0,0],[2.4,2.2,2.8],M.shirt,cl);m.ell(ch,[.05,1.0,0],[2.35,2.75,3.05],M.shirt,{...cl,ds:3});m.ell(ch,[-.1,2.5,0],[1.8,1.35,3.0],M.shirt);
 m.group(.3);m.cone(sp,[0,-.9,0],.85,2.75,2.45,.2,M.shirt2,{dn:.15,df:[1.2,.6,1.2]});
 m.group(1.2);m.ell(sp,[.2,1.7,0],[2.6,1.9,2.95],M.vest);m.ell(ch,[.2,.7,0],[2.6,2.35,2.85],M.vest);
 m.group(.15);for(const z of [-1.55,0,1.55]){m.box(sp,[2.55,1.35,z],[.62,1.15,.66],.25,M.pack2);m.box(sp,[2.85,2.3,z],[.42,.22,.66],.1,M.vest)}m.box(sp,[.5,1.0,2.85],[1.05,1.1,.5],.25,M.pack2);m.box(ch,[2.35,1.7,1.35],[.42,.75,.6],.15,M.pack2);m.cap(ch.at(2.65,2.2,1.4),ch.at(2.65,3.5,1.45),.16,.12,M.black);
 for(const s of [1,-1]){m.group(.2);m.cap(ch.at(-1.35,2.9,s*1.75),ch.at(.4,3.35,s*1.8),.62,.6,M.vest);m.cap(ch.at(.4,3.35,s*1.8),ch.at(2.0,1.9,s*1.5),.6,.55,M.vest)}
 // scarf
 m.group(.45);m.tor(ch,[.05,3.75,0],1.5,.95,M.scarf,{rot:RZ(-10),dn:.22,df:[1.4,1.4,1.4]});m.ell(ch,[1.35,3.2,.3],[1.05,.95,1.35],M.scarf,{dn:.2,df:[1.4,1.4,1.4]});m.cap(ch.at(1.9,2.9,.9),ch.at(2.75,.9,1.0),.62,.46,M.scarf,{dn:.15,df:[1.4,1.4,1.4]});
 // head
 const stub=(x,y,z)=>y<-.35-abs(z)*.1&&x>-.2?M.skin2:M.skin;
 m.group(.9);m.ell(hd,[-.15,.55,0],[2.7,2.7,2.45],M.skin);m.ell(hd,[.75,-1.15,0],[1.95,1.75,1.9],stub);
 m.group(.25);m.ell(hd,[2.8,-.3,0],[.62,.68,.46],M.skin);
 m.group(.2);for(const s of [1,-1])m.ell(hd,[-.35,-.2,s*2.4],[.68,.85,.38],M.skin2);
 m.group(0);for(const s of [1,-1]){m.ell(hd,[2.5,.02,s*1.14],[.32,.42,.24],M.eye)}m.ell(hd,[2.42,-1.85,0],[.4,.16,.7],M.mouth);
 // hair below the cap, knit cap with a rolled brim, goggles pushed up
 m.group(.5);m.ell(hd,[-1.5,-.35,0],[1.5,1.7,2.3],M.hair,{dn:.25,df:[1.5,1.2,1.5]});for(const s of [1,-1])m.ell(hd,[.35,.2,s*2.25],[.75,1.25,.4],M.hair,{dn:.1,df:[1.5,1.5,1.5]});
 m.group(.6);m.ell(hd,[-.55,1.75,0],[2.95,2.35,2.75],M.hair2,{dn:.1,df:[2,.5,2]});m.ell(hd,[-1.7,2.2,0],[2.1,1.9,2.2],M.hair2,{dn:.1,df:[2,.5,2]});
 m.group(.2);m.tor(hd,[-.35,1.25,0],2.28,.62,M.hair2,{rot:RZ(8)});
 m.group(0);m.tor(hd,[-.3,2.05,0],2.42,.3,M.black,{rot:RZ(8)});for(const s of [1,-1]){m.cyl(hd,[2.25,2.25,s*1.02],.98,.42,.15,M.black,{rot:RZ(-72)});m.cyl(hd,[2.5,2.35,s*1.02],.66,.4,.15,M.bone,{rot:RZ(-72)})}
 // backpack (or fuel tanks)
 const bp=ch.sub(-3.3,.15,0,RZ(4));
 if(o.gun==='flamer'){m.group(.3);for(const s of [1,-1]){m.cap(bp.at(-.2,-2.3,s*1.35),bp.at(-.2,2.1,s*1.35),1.35,1.35,M.red);m.cyl(bp,[-.2,3.6,s*1.35],.5,.5,.2,M.metal)}m.group(0);m.box(bp,[.9,0,0],[.5,2.6,2.3],.3,M.black);m.box(bp,[-.2,-.2,0],[1.5,.35,2.9],.2,M.black)}
 else if(!o.nopack){m.group(.5);m.box(bp,[0,-.3,0],[1.6,3.2,2.45],1.0,M.pack,{dn:.14,df:[.7,.9,.7]});m.group(.3);m.box(bp,[-1.5,-1.35,0],[.75,1.4,1.7],.5,M.pack);m.group(.2);m.box(bp,[-.25,2.3,0],[1.8,.85,2.5],.6,M.pack2);
  m.group(0);m.cap(bp.at(.1,3.85,-2.6),bp.at(.1,3.85,2.6),1.12,1.12,M.band,{dn:.1,df:[2,2,.5]});for(const s of [1.3,-1.3])m.tor(bp,[.1,3.85,s],1.12,.24,M.leather,{rot:RX(90)});
  m.cyl(bp,[-.2,-1.7,2.75],.85,1.15,.3,M.shoe);m.cyl(bp,[-.2,-.35,2.75],.4,.25,.1,M.metal);m.box(bp,[-1.75,2.0,.9],[.2,1.2,.22],.08,M.leather);m.box(bp,[-1.75,2.0,-.9],[.2,1.2,.22],.08,M.leather)}
 // arms
 const S1=ch.at(.1,2.35,D.shW),S2=ch.at(.1,2.35,-D.shW);
 const arm=(S,E,T,side)=>{const f={dn:.14,df:[1,1.4,1],ds:side*5},r1=side>0?t=>t>.12?M.band:M.shirt:()=>M.shirt;
  m.group(.75);m.cap(S,E,1.5,1.22,M.shirt,f);m.cap(E,add(E,sub(T,E),.84),1.24,1.02,r1,f);m.group(0);if(side>0)for(let i=0;i<3;i++){const c=add(E,sub(T,E),.26+i*.2),fr=along(E,T,[1,0,0]);fr.o=c;m.tor(fr,[0,0,0],1.06,.14,M.under,{rot:RZ(i%2?14:-12)})}
  m.group(.2);const cf=along(E,T,[1,0,0]),L=len(sub(T,E));m.cyl(cf,[0,-L*.86,0],1.02,.32,.15,side>0?M.band:M.shirt2);
  m.group(.4);m.ell(cf,[0,-L-.2,0],[1.0,1.0,.95],M.glove);m.ell(cf,[.25,-L-.85,0],[.72,.55,.8],M.skin)};
 if(g){const gf=new Fr([o.px||0,(16-WAIST)*.99,1.1],V).sub(0,0,0,RY(-gy),RZ(aim+(o.kick||0))),gr=gf.sub(g.at-(o.back||0),-.7,g.z||0);G.draw(m,o.gun,gr);
  const kk=v=>v.map(q=>q*g.k),hN=gr.at(...kk(g.h1||[0,-.6,0])),hF=o.hf?(o.hfg?gr.at(...kk(o.hf)):hip.at(...o.hf)):gr.at(...kk(g.h2));
  const a=reach(S1,hN,D.ua,D.fa,[-.25,-1,.55]),b=reach(S2,hF,D.ua,D.fa,[.1,-1,-.5]);arm(S1,a.E,a.H,1);arm(S2,b.E,b.H,-1);
  if(o.mag)m.box(new Fr(b.H,gr.m),[.3,-1.4,0],[.5,1.1,.4],.12,M.gun2)}
 else if(o.axe){const q=o.axe,af=ch.sub(...q.p,RZ(q.r),RY(q.y||0));axe(m,af);const hN=af.at(0,q.n==null?.4:q.n,.5),hF=af.at(0,q.f==null?-3.4:q.f,-.4),a=reach(S1,hN,D.ua,D.fa,q.pn||[-.2,-1,.7]),b=reach(S2,hF,D.ua,D.fa,q.pf||[.1,-1,-.6]);arm(S1,a.E,a.H,1);arm(S2,b.E,b.H,-1)}
 else{const q=o.arms||[[12,8,22],[2,8,16]];[[S1,1],[S2,-1]].forEach(([S0,sd],i)=>{const a=new Fr(S0,ch.m).sub(0,0,0,RX(-sd*q[i][1]),RZ(q[i][0])),e=a.sub(0,-D.ua,0,RZ(q[i][2]));arm(S0,e.o,e.at(0,-D.fa,0),sd)})}
 return m;
}
// the fire axe: y runs along the handle, the blade looks forward
function axe(m,f){m.group(.15);m.cap(f.at(-.1,-5.2,0),f.at(0,5,0),.56,.5,M.wood);m.ell(f,[-.25,-5.3,0],[.78,.6,.62],M.wood);m.group(0);m.cyl(f,[-.05,-3.6,0],.68,1.15,.2,M.black);m.group(.1);m.box(f,[.35,5.2,0],[1.5,1.0,.62],.25,M.red);m.box(f,[2.2,5.2,0],[.85,1.55,.42],.3,M.red);m.box(f,[2.75,5.2,0],[.4,2.0,.34],.2,M.red);m.group(0);m.box(f,[3.4,5.2,0],[.42,2.35,.26],.15,M.gun2);m.group(.1);m.cap(f.at(-1,5.2,0),f.at(-2.9,4.9,0),.62,.2,M.gun2);m.group(0);m.box(f,[0,6.2,0],[.5,.25,.5],.1,M.gun2)}
// chopping at a door in the back wall: the body is turned away from the camera. 0 ready, 1 up, 2 far back, 3 coming down, 4 in the wood, 5 pulling it out
const CHOP=[
 [{n:[16,8,18,0],f:[-14,8,10,4]},{lean:4,nod:0,axe:{p:[3.4,2.2,.4],r:-14}}],
 [{n:[14,8,14,0],f:[-15,8,12,6]},{lean:-2,nod:4,axe:{p:[2.0,6.6,.2],r:22,n:-1.6,pn:[.8,-.4,.8],pf:[.9,-.3,-.7]}}],
 [{n:[12,8,12,0],f:[-18,8,10,8]},{lean:-9,nod:8,axe:{p:[-.6,8.6,.1],r:74,n:-2.6,f:-4.4,pn:[1,.1,.7],pf:[1,.2,-.6]}}],
 [{n:[20,8,24,0],f:[-20,8,12,10]},{lean:10,nod:-2,axe:{p:[5.0,6.4,0],r:-28,n:-1.8,pn:[.5,-.7,.8],pf:[.5,-.6,-.7]}}],
 [{n:[34,8,40,4],f:[-24,8,14,16]},{lean:22,nod:-6,axe:{p:[6.8,2.0,-.2],r:-71,n:-1.4}}],
 [{n:[28,8,32,2],f:[-20,8,12,10]},{lean:14,nod:-4,axe:{p:[5.2,2.6,0],r:-60,n:-1.2}}]];
const chop=(k,yaw=-34)=>full({...CHOP[k][0],yaw},{hyaw:-6,...CHOP[k][1]});
// down on one knee, a hand that strokes something small: 0 far, 1 half way, 2 close
const pet=k=>full({n:[84,9,92,8],f:[4,9,96,34],yaw:15,tilt:2},{lean:15-k*2,nod:-15,nk:4,hyaw:-5,arms:[[101-k*6,2,2+k*15],[40,9,74]]});
// whole body in one piece: hurt, death, title poses
function full(ps,uo){const m=new Model(),yaw=ps.yaw==null?18:ps.yaw,pf=new Fr([0,0,0],V).sub(0,0,0,RZ(ps.body||0),RY(-yaw),RZ(-(ps.tilt||0)));
 legs(m,pf,[leg(pf,1,D,ps.n),leg(pf,-1,D,ps.f)]);upper({yaw:0,...uo},m,pf);ground(m,ps.lift||0);return m}
module.exports={lower,upper,full,cycle,CY,PAL,D,WAIST,G,chop,CHOP,axe,pet};
