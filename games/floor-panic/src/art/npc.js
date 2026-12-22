'use strict';
// Living people you meet on the way down: the trader, a hidden dealer and other survivors.
const H=require('./human.js'),{M,V,add,sub,leg,RX,RY,RZ,Fr,Model,noise3}=H,{ground}=require('./zed.js');
const {abs,sin,PI}=Math,S=x=>sin(x*2*PI);
const D={hipW:1.45,thigh:5.1,shin:5.1,fs:1,ua:4.2,fa:4.0,shW:3.0};
function body(m,o,ps){
 const pf=new Fr([0,0,0],V).sub(0,0,0,RY(-(ps.yaw==null?38:ps.yaw))),L=[leg(pf,1,D,ps.n||[4,5,6,2]),leg(pf,-1,D,ps.f||[-6,5,6,4])];
 m.group(1.1);m.ell(pf,[-.1,.35,0],[2.15,1.7,2.65],M.pants);
 L.forEach((l,i)=>{const f={dn:.15,df:[.9,1.5,.9],ds:i*7};m.cap(l.h.at(.1,-.2,0),l.k.at(.15,0,0),1.75,1.35,M.pants,f);m.cap(l.k.at(.05,0,0),l.a.at(-.1,1.2,0),1.4,1.15,M.pants,f)});
 for(const l of L){m.group(.35);m.ell(l.a,[-.12,-.2,0],[1.35,1.2,1.05],M.shoe);m.ell(l.a,[1.3,-.6,0],[1.7,.84,1.05],M.shoe);m.group(0);m.box(l.a,[.75,-1.2,0],[2.25,.3,1.1],.2,M.sole)}
 const lean=ps.lean==null?4:ps.lean,sp=pf.sub(0,.4,0,RZ(-lean)),ch=sp.sub(-.05,3.4,0,RZ(-3)),nk=ch.sub(.15,4,0,RZ(-4)),hd=nk.sub(.35,3.1,0,RY(-(ps.hy||0)),RZ(ps.nod||0));
 const cl={dn:.12,df:[.8,1.3,.8]};
 m.group(1.4);m.ell(sp,[.05,1,0],[2.4,2.2,2.8],M.shirt,cl);m.ell(ch,[.05,1,0],[2.35,2.75,3.05],o.front?(x,y,z)=>x>.7&&abs(z)<1.1?M.shirt2:M.shirt:M.shirt,{...cl,ds:3});m.ell(ch,[-.1,2.5,0],[1.8,1.35,3],M.shirt);
 if(o.coat){m.group(.4);m.cone(pf,[0,-1.6,0],2.6,3.25,2.5,.25,(x,y,z)=>x>1.6&&abs(z)<.55?M.black:M.shirt,{dn:.2,df:[1.1,.4,1.1]});m.group(.2);m.cyl(sp,[0,-.3,0],2.6,.4,.15,M.leather)}
 m.group(.4);m.cap(nk.at(-.2,-.6,0),hd.at(-.3,-1.2,0),1.05,1,M.skin2);
 m.group(.9);m.ell(hd,[-.15,.55,0],[2.6,2.65,2.4],M.skin);m.ell(hd,[.75,-1.1,0],[1.85,1.65,1.8],o.beard?M.hair:M.skin);
 if(o.beard){m.group(.4);m.ell(hd,[1.2,-1.8,0],[1.5,1.5,1.7],M.hair,{dn:.25,df:[1.6,1.2,1.6]})}
 if(!o.mask){m.group(.25);m.ell(hd,[2.7,-.3,0],[.55,.65,.45],M.skin);m.group(0);for(const s of [1,-1])m.ell(hd,[2.42,.15,s*1.08],[.32,.42,.26],M.eye);if(ps.talk)m.ell(hd,[2.5,-1.6,0],[.35,.42,.6],M.mouth)}
 m.group(.2);for(const s of [1,-1])m.ell(hd,[-.35,-.2,s*2.35],[.65,.85,.35],M.skin2);
 o.head(m,hd,ch,nk);if(o.extra)o.extra(m,{pf,sp,ch,hd});
 for(const [s,a] of [[1,ps.an||[14,10,40]],[-1,ps.af||[18,10,44]]]){const S0=ch.at(.1,2.35,s*D.shW),u=new Fr(S0,ch.m).sub(0,0,0,RX(-s*a[1]),RZ(a[0])),e=u.sub(0,-D.ua,0,RZ(a[2]));m.group(.75);m.cap(S0,e.o,1.5,1.2,M.shirt,{dn:.13,df:[1,1.4,1],ds:s*5});m.cap(e.o,e.at(0,-3.3,0),1.2,1.0,M.shirt,{dn:.13,df:[1,1.4,1],ds:s*8});m.group(.3);m.ell(e,[0,-4.1,0],[.85,1.0,.9],o.glove?M.glove:M.skin)}
 ground(m,0);return m}
const NPC={
 trader:{pal:{[M.skin]:'#b98a68',[M.skin2]:'#8a604a',[M.hair]:'#8f8778',[M.shirt]:'#4d4438',[M.shirt2]:'#7a3a30',[M.pants]:'#36322e',[M.shoe]:'#2c241e',[M.sole]:'#1a1818',[M.eye]:'#17110f',[M.mouth]:'#5e3029',[M.leather]:'#5b3f28',[M.black]:'#1f1f22',[M.pack]:'#5a4c34',[M.yellow]:'#b98f3a',[M.glove]:'#2c2a28',[M.metal]:'#8d949e',[M.band]:'#a99a7c'},
  o:{coat:1,beard:1,front:1,glove:1,head(m,hd){m.group(.35);m.ell(hd,[-.3,1.9,0],[2.6,1.7,2.5],M.leather);m.cyl(hd,[-.2,1.35,0],4.1,.24,.2,M.leather,{dn:.12,df:[.6,.6,.6]});m.group(0);m.cyl(hd,[-.3,1.75,0],2.72,.3,.1,M.black)},
   extra(m,{ch}){const b=ch.sub(-3.6,.4,0);m.group(.6);m.box(b,[0,0,0],[2.0,4.4,3.2],1.2,M.pack,{dn:.2,df:[.6,.8,.6]});m.group(.2);m.cap(b.at(.1,5,-3.6),b.at(.1,5,3.6),1.2,1.2,M.band);m.cyl(b,[-.3,-1,3.6],.9,1.3,.3,M.metal);m.cap(b.at(-.5,2,-3.4),b.at(-.2,6.4,-4),.35,.3,M.yellow)}},
  an:{idle:[4,t=>({nod:2*S(t),lean:4+S(t),an:[22+2*S(t),12,52],af:[26,12,56]})],talk:[2,t=>({nod:-4*S(t+.25),talk:t<.5?1:0,an:[t<.5?46:36,14,64],af:[26,12,56]})]}},
 dealer:{pal:{[M.skin]:'#8f8a7c',[M.skin2]:'#5e5a50',[M.hair]:'#1e1e22',[M.shirt]:'#33373b',[M.shirt2]:'#26292d',[M.pants]:'#292b30',[M.shoe]:'#1e1c1c',[M.sole]:'#141416',[M.eye]:'#17110f',[M.black]:'#17181b',[M.metal]:'#767d86',[M.leather]:'#4a3626',[M.glove]:'#1c1c1e',[M.slime]:'#d8a24a',[M.yellow]:'#b98f3a',[M.pack]:'#3a3d33'},
  o:{mask:1,coat:1,glove:1,head(m,hd){m.group(.7);m.ell(hd,[-.5,.7,0],[3.05,3.1,2.95],(x,y,z)=>x>1.3&&y<1.9&&abs(z)<1.9?M.black:M.shirt,{dn:.12,df:[1,1,1]});m.ell(hd,[-1.9,-.9,0],[1.7,2,2.5],M.shirt);m.group(.25);m.ell(hd,[1.5,-.4,0],[1.5,2.0,1.75],M.black);m.cyl(hd,[2.7,-1.6,.9],.85,.85,.2,M.metal,{rot:RZ(-70)});m.group(0);for(const s of [1,-1])m.cyl(hd,[2.55,.45,s*1.0],.82,.3,.1,M.slime,{rot:RZ(-80)})},
   extra(m,{ch,sp}){m.group(.2);for(const s of [1,-1])m.cap(ch.at(1.7,2.8,s*1.9),sp.at(2.4,.2,s*-1.6),.4,.4,M.leather);for(let i=0;i<5;i++)m.cyl(ch,[2.5-.1*i,2.2-i*.9,1.4-i*.7],.26,.55,.1,M.yellow)}},
  an:{idle:[4,t=>({nod:2*S(t),lean:8+S(t),an:[30+2*S(t),16,62],af:[34,16,66]})],talk:[2,t=>({nod:-5*S(t+.25),lean:8,an:[t<.5?58:46,18,50],af:[34,16,66]})]}},
 surv:{pal:{[M.skin]:'#d2a27e',[M.skin2]:'#a27356',[M.hair]:'#6a4630',[M.shirt]:'#55707a',[M.shirt2]:'#b9b09a',[M.pants]:'#4a463e',[M.shoe]:'#6a655a',[M.sole]:'#26262a',[M.eye]:'#17110f',[M.mouth]:'#6a342c',[M.black]:'#1f1f22',[M.blood]:'#6a1c18',[M.white]:'#d8d2c2',[M.red]:'#9a3226',[M.band]:'#b9ad93'},
  o:{front:1,head(m,hd){m.group(.6);m.ell(hd,[-.6,1.4,0],[2.6,2.1,2.5],M.hair,{dn:.15,df:[1.8,.8,1.8]});m.ell(hd,[1.1,2.1,.7],[1.5,.9,1.6],M.hair,{dn:.15,df:[1.8,1.2,1.8]});m.cap(hd.at(-2.4,1.4,0),hd.at(-4,-2.6,0),1.1,.45,M.hair,{dn:.2,df:[1.8,.6,1.8]});m.group(0);m.ell(hd,[-2.5,1.3,0],[.6,.6,.8],M.red)},
   extra(m,{ch}){m.group(.2);m.tor(ch,[.05,3.5,0],1.6,.6,M.shirt,{rot:RZ(-8)})}},
  an:{idle:[4,t=>({nod:3*S(t),lean:6+S(t),an:[16+3*S(t),6,70],af:[20,6,74]})],talk:[2,t=>({nod:-4*S(t+.25),talk:t<.5?1:0,an:[t<.5?60:48,10,60],af:[20,6,74]})],
   cower:[2,t=>({lean:26+3*S(t),nod:10,n:[62,8,104,20],f:[48,8,108,20],an:[86,16,70],af:[92,16,74]})]}},
};
module.exports={NPC,build:(id,a,i)=>{const n=NPC[id],[c,f]=n.an[a];return body(new Model(),n.o,f(i/c))}};
if(require.main===module){const {render,crop,sheet,PRIO}=H,L=[];for(const id in NPC)for(const a in NPC[id].an)for(let i=0;i<NPC[id].an[a][0];i++)L.push({f:crop(render(module.exports.build(id,a,i),{w:120,h:100,ox:60,oy:86,S:3,prio:PRIO})),pal:NPC[id].pal});sheet(L,'npc.png',{cols:6,cw:70,ch:72,k:4,base:8,light:[.55,.35,.75,[.95,.88,.75]]});console.log(L.length)}
