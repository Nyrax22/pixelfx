'use strict';
const H=require('./human.js'),{M,V,add,sub,len,reach,along,RX,RY,RZ,Fr,Model,noise3,clamp}=H;
const {sin,cos,PI,max,min,abs,sqrt}=Math;
// lowest visible point of a model -> used to stand every pose on the floor
function ext(p){if(p.t===0)return min(p.a[1]-p.r1,p.b[1]-p.r2);const m=p.M,e=(a,b,c)=>sqrt((m[3]*a)**2+(m[4]*b)**2+(m[5]*c)**2);
 if(p.t===1)return p.o[1]-e(p.hx,p.hy,p.hz);if(p.t===2)return p.o[1]-(abs(m[3])*p.hx+abs(m[4])*p.hy+abs(m[5])*p.hz)*.93;if(p.t===3)return p.o[1]-e(p.hx,p.hy,p.hx);return p.o[1]-p.R*.8}
function ground(m,y=0){let lo=1e9;for(const p of m.p)if(!p.sub&&!p.ng)lo=min(lo,ext(p));shift(m,0,y-lo);return y-lo}
function shift(m,dx,dy){for(const p of m.p){p.cx+=dx;p.cy+=dy;if(p.o&&p.t!==0){p.o=[p.o[0]+dx,p.o[1]+dy,p.o[2]]}if(p.a){p.a=[p.a[0]+dx,p.a[1]+dy,p.a[2]];p.b=[p.b[0]+dx,p.b[1]+dy,p.b[2]]}}if(m.marks)for(const k in m.marks){const q=m.marks[k];m.marks[k]=[q[0]+dx,q[1]+dy]}}
const DEF={hipW:1.4,thigh:4.7,shin:4.8,ua:4.1,fa:4.2,shW:2.75,legR:1.5,armR:1.12,foot:1,chest:[2.15,2.6,2.75],belly:[1.95,2.1,2.35],tor:3.2,chY:.9,neck:3.7,hs:1};
function zed(o,ps){
 const m=new Model();m.marks={};const d={...DEF,...(o.d||{})},R=n=>noise3(n*3.1+(o.seed||0),7.7,1.3);
 const root=new Fr([0,0,0],V).sub(0,0,0,RZ(ps.body||0),RY(-(ps.yaw==null?26:ps.yaw)),RX(ps.roll||0),RZ(-(ps.tilt||0)));
 const pf=root,sp=pf.sub(0,.3,0,RZ(-(ps.sp?ps.sp[0]:12)),RY(ps.sp?ps.sp[1]||0:0),RX(ps.sp?ps.sp[2]||0:0)),ch=sp.sub(0,d.tor,0,RZ(-(ps.ch||0))),nk=ch.sub(.35,d.neck,0,RZ(-(ps.nk==null?14:ps.nk))),hd=nk.sub(.35*d.hs,2.75*d.hs,0,RZ(-(ps.hd?ps.hd[0]:0)),RY(ps.hd?ps.hd[1]||0:0),RX(ps.hd?ps.hd[2]||0:0));
 const bl=o.blood==null?.5:o.blood,sd=o.seed||0;
 // cloth with dried blood and tears
 const cloth=(base,tear=0)=>(lx,ly,lz)=>{const n=noise3(lx*.75+sd,ly*.75+3,lz*.75+9);if(tear&&n<tear)return M.skin;return noise3(lx*.55+20+sd,ly*.55,lz*.6+4)>1-.42*bl?M.blood:base};
 const top=o.bare?(o.skinf?o.skinf:M.skin):cloth(M.shirt,o.tear||0),bib=(lx,ly,lz,x,y,z)=>{const b=lx>.6&&abs(lz)<1.35&&ly>-1.2+noise3(lz*1.6+sd,1,1)*2.2;return b&&bl>.25?M.blood:(o.front&&lx>.3&&abs(lz)<(o.frontW||.42))?M.shirt2:typeof top==='function'?top(lx,ly,lz,x,y,z):top};
 // torso
 m.group(1.2);
 if(!o.noPelvis)m.ell(pf,[-.1,.2,0],[d.belly[0]*1.02,1.65,d.belly[2]],o.bare&&!o.pantsHigh?M.pants:M.pants);
 m.ell(sp,[(o.bellyX||0),.95,0],d.belly,top,{dn:.12,df:[.8,1.2,.8],ds:sd});m.ell(ch,[0,d.chY,0],d.chest,bib,{dn:.12,df:[.8,1.1,.8],ds:sd+3});m.ell(ch,[-.25,d.chY+1.5,0],[d.chest[0]*.8,1.35,d.chest[2]*.98],top);
 if(o.hump)m.ell(ch,[-1.5,2.3,0],[1.9*o.hump,1.7*o.hump,2.3*o.hump],top,{dn:.15,df:[1,1,1]});
 if(!o.bare||o.belt){m.group(.2);m.cyl(sp,[0,-.75,0],d.belly[0]*1.06,.4,.2,o.belt?M.leather:M.shirt2)}
 if(o.torso)o.torso(m,{pf,sp,ch,d});
 // neck + head
 m.group(.4);m.cap(nk.at(-.2,-.6,0),hd.at(-.35*d.hs,-1.2*d.hs,0),1.02*(o.neckR||1),.95*(o.neckR||1),M.skin2);
 head(m,hd,o,ps,d);
 // legs
 const mkLeg=(side,p,cover,shoe)=>{if(!p)return;const h=pf.sub(0,-.2,side*d.hipW,RX(-side*(p[1]||0)),RZ(p[0])),k=h.sub(0,-d.thigh,0,RZ(-p[2])),a=k.sub(0,-d.shin,0,RZ(p[3]||0));
  const cv=(seg)=>(t,x,y,z)=>{const c=cover+(noise3(x*1.4+sd,y*1.4,z*1.4+side)-.5)*.5;return seg+t<c?(noise3(x*.6+sd,y*.6+side*5,z*.6)>1-.33*bl?M.blood:M.pants):M.skin};
  m.group(1);const r=d.legR;m.cap(h.at(.05,-.2,0),k.at(.12,0,0),r*1.08,r*.8,cv(0),{dn:.13,df:[.9,1.4,.9],ds:side*4+sd});m.cap(k.at(.05,0,0),a.at(-.1,.35,0),r*.82,r*.62,cv(1),{dn:.13,df:[.9,1.4,.9],ds:side*6+sd});
  const f=d.foot;m.group(.4);if(shoe){m.ell(a,[-.1*f,-.3*f,0],[1.2*f,1.0*f,.98*f],M.shoe);m.ell(a,[1.25*f,-.65*f,0],[1.6*f,.72*f,.98*f],M.shoe);m.group(0);m.box(a,[.7*f,-1.15*f,0],[2.1*f,.25*f,1.0*f],.2*f,M.sole)}
  else{m.ell(a,[-.05,-.4*f,0],[.95*f,.95*f,.8*f],M.skin);m.ell(a,[1.25*f,-.85*f,0],[1.55*f,.5*f,.85*f],M.skin)}};
 if(!o.noLegs){mkLeg(1,ps.n||[0,4,4,4],o.coverN==null?2.2:o.coverN,o.shoeN!==false);mkLeg(-1,ps.f||[-6,4,4,6],o.coverF==null?2.2:o.coverF,o.shoeF!==false)}
 if(o.skirt){m.group(.5);const sk=pf.sub(0,.2,0,RZ(ps.skR||0));m.cone(sk,[0,-o.skirt/2-.2,0],o.skirt/2,d.belly[2]*(o.skirtW||1.25),d.belly[2]*.86,.25,(lx,ly,lz,x,y,z)=>noise3(lx*.55+20+sd,ly*.55,lz*.6+4)>1-.4*bl?M.blood:o.skirtM||M.shirt,{dn:.3,df:[1.5,.35,1.5],ds:sd})}
 // arms
 const mkArm=(side,p,sl)=>{if(!p)return;const S=ch.at(o.shX||.1,d.chY+1.25,side*d.shW),a=new Fr(S,ch.m).sub(0,0,0,RX(-side*(p[1]||0)),RZ(p[0])),e=a.sub(0,-d.ua,0,RZ(p[2]||0)),w=e.sub(0,-d.fa,0,RZ(p[3]||0));
  const cv=seg=>(t,x,y,z)=>{const c=sl+(noise3(x*1.5+sd,y*1.5,z*1.5+side*3)-.5)*.4;return seg+t<c?(noise3(x*.7+sd,y*.7+side*5,z*.7)>1-.35*bl?M.blood:M.shirt):M.skin};
  const r=d.armR;m.group(.8);m.cap(S,e.o,r*1.15,r*.88,cv(0),{dn:.1,df:[1,1.4,1],ds:side*5+sd});m.cap(e.o,w.o,r*.9,r*.68,cv(1),{dn:.1,df:[1,1.4,1],ds:side*8+sd});
  const hs=o.hand||1,hm=bl>.45?M.blood:M.skin;m.group(.35);m.ell(w,[.05,-.7*hs,0],[.62*hs,1.0*hs,.85*hs],M.skin);
  const cl=o.claw||1.25;for(let i=-1;i<=1;i++){const q=w.at(.1,-1.3*hs,i*.55*hs),t=w.at(.1+(p[4]==null?.75:p[4])*cl*.6,-1.3*hs-cl,i*.7*hs);m.cap(q,t,.34*hs,.2*hs,o.clawM||hm)}m.cap(w.at(.4*hs,-.6*hs,.2*side),w.at(1.2*hs,-1.3*hs,.4*side),.32*hs,.22*hs,hm);
  if(o.armX)o.armX(m,side,{a,e,w,S});if(side===1)m.marks.hand=[w.o[0],w.o[1]]};
 mkArm(1,ps.an||[55,8,10],o.slN==null?1.7:o.slN);mkArm(-1,ps.af||[70,8,10],o.slF==null?.8:o.slF);
 if(o.extra)o.extra(m,{pf,sp,ch,nk,hd,d,ps});
 if(ps.ceil==null){ground(m,ps.lift||0)}
 return m;
}
function head(m,hd,o,ps,d){
 const s=d.hs,jaw=ps.jaw==null?14:ps.jaw,E=(c,r,mat,q)=>m.ell(hd,c.map(v=>v*s),r.map(v=>v*s),mat,q),sd=o.seed||0;
 const sk=(lx,ly,lz)=>noise3(lx*1.1+sd,ly*1.1,lz*1.1+5)>.72?M.skin2:M.skin;
 m.group(.8*s);E([-.15,.7,0],[2.55,2.5,2.3],sk);E([.85,-.65,0],[1.75,1.35,1.75],sk);
 const jf=hd.sub(.1*s,-1.0*s,0,RZ(-jaw));m.group(.35*s);m.ell(jf,[.95*s,-.85*s,0],[1.6*s,.72*s,1.45*s],o.jawM||M.skin2);
 m.group(0);m.ell(hd,[1.35*s,(-1.3-jaw*.012)*s,0],[1.15*s,(.28+jaw*.014)*s,1.15*s],M.mouth);
 if(jaw>8){m.box(hd,[2.15*s,-1.28*s,0],[.3*s,.22*s,.95*s],.05,M.bone);m.box(jf,[2.05*s,-.35*s,0],[.3*s,.22*s,.85*s],.05,M.bone)}
 if(o.eyes!==0){for(const q of [1,-1]){E([1.95,.55,q*1.02],[.72,.78,.68],M.mouth);E([2.42,.5,q*1.04],[.36,.36,.36],M.eye)}
  m.marks.eye=[hd.at(2.7*s,.5*s,1.04*s)[0],hd.at(2.7*s,.5*s,1.04*s)[1]];m.marks.eye2=[hd.at(2.7*s,.5*s,-1.04*s)[0],hd.at(2.7*s,.5*s,-1.04*s)[1]]}
 if(o.nose!==0){m.group(.2*s);E([2.5,-.35,0],[.5,.5,.4],M.skin)}
 m.group(.2*s);for(const q of [1,-1])E([-.4,.1,q*2.25],[.65,.85,.35],M.skin2);
 const hr=o.hair||'short';
 if(hr==='short'){m.group(.6*s);E([-.7,1.55,0],[2.5,2.05,2.45],(x,y,z)=>noise3(x*1.2+sd,y*1.2,z*1.2)>.66?M.skin:M.hair,{dn:.3*s,df:[1.5,1.2,1.8]});E([-1.7,.3,0],[1.45,1.8,2.1],M.hair,{dn:.2*s,df:[1.5,1.2,1.5]})}
 else if(hr==='bald'){m.group(.5*s);E([-1.9,.2,0],[1.1,1.5,1.95],M.hair,{dn:.25*s,df:[1.8,1.2,1.8]})}
 else if(hr==='long'){const L=(o.hairL||5)*(ps.hk==null?1:ps.hk);m.group(.8*s);E([-.6,1.55,0],[2.7,2.15,2.65],M.hair,{dn:.2*s,df:[1.8,.7,1.8]});for(const q of [1,-1]){m.cap(hd.at(-.8*s,1*s,q*1.7*s),add(hd.at(-.9*s,1*s,q*2.0*s),[ps.hs||-.5,-L*s,0]),1.25*s,.55*s,M.hair,{dn:.25,df:[1.8,.5,1.8],ds:q*3})}m.cap(hd.at(-1.8*s,1*s,0),add(hd.at(-1.9*s,.5*s,0),[(ps.hs||-.5)-.4,-L*1.1*s,0]),1.7*s,.7*s,M.hair,{dn:.25,df:[1.8,.5,1.8]});
  if(o.hairFace){m.cap(hd.at(1.4*s,2.2*s,.9*s),add(hd.at(2.2*s,.2*s,1.2*s),[.3,-L*.72*s,0]),.95*s,.4*s,M.hair,{dn:.2,df:[2,.5,2]})}}
 else if(hr==='hood'){m.group(.7*s);const hf=(lx,ly,lz)=>lx>1.25*s&&ly<1.9*s&&abs(lz)<1.75*s?M.black:M.shirt;E([-.55,.55,0],[3.05,3.05,2.95],hf,{dn:.12,df:[1,1,1]});E([-1.9,-.9,0],[1.7,2.0,2.4],M.shirt)}
 else if(hr==='cap'){m.group(.3*s);E([-.35,1.35,0],[2.6,2.0,2.5],M.shirt2);m.box(hd,[2.4*s,1.35*s,0],[1.4*s,.24*s,1.7*s],.2*s,M.shirt2)}
 else if(hr==='hat'){m.group(.3*s);E([-.3,1.45,0],[2.95,2.25,2.85],M.yellow);m.cyl(hd,[-.15*s,1.05*s,0],3.35*s,.28*s,.2*s,M.yellow);m.box(hd,[1.6*s,1.05*s,0],[2.4*s,.25*s,2.1*s],.2*s,M.yellow);m.group(0);m.box(hd,[-.3*s,3.45*s,0],[2.2*s,.5*s,.5*s],.3*s,M.yellow)}
 else if(hr==='haz'){// sealed suit hood: clear visor, respirator, eyes glowing behind the glass
  m.group(.5*s);E([-.45,.55,0],[3.15,3.3,3.0],M.shirt,{dn:.14,df:[.9,1.1,.9]});E([-.9,-1.9,0],[2.6,1.5,3.0],M.shirt,{dn:.14,df:[.9,1.1,.9]});m.group(.15*s);E([1.75,.35,0],[1.3,1.35,2.0],M.pack);for(const q of [1,-1])E([2.86,.42,q*.85],[.34,.36,.4],M.eye);
  m.group(0);m.cyl(hd,[2.5*s,-1.55*s,0],1.0*s,.75*s,.2*s,M.pack2,{rot:RZ(78)});m.cyl(hd,[1.7*s,-1.7*s,1.7*s],.85*s,.6*s,.2*s,M.pack2,{rot:RX(70)});
  m.marks.eye=[hd.at(3.1*s,.42*s,.85*s)[0],hd.at(3.1*s,.42*s,.85*s)[1]];m.marks.eye2=[hd.at(3.1*s,.42*s,-.85*s)[0],hd.at(3.1*s,.42*s,-.85*s)[1]]}
 else if(hr==='bun'){m.group(.6*s);E([-.65,1.45,0],[2.6,2.1,2.5],M.hair,{dn:.15*s,df:[1.8,.8,1.8]});E([-2.7,2.2,0],[1.35,1.35,1.35],M.hair,{dn:.2*s,df:[1.6,1.6,1.6]})}
}
module.exports={zed,ground,shift,ext};
