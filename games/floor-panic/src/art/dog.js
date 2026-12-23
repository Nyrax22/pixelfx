'use strict';
// SCOUT, the rescue dog: a scruffy mutt in an orange search vest. One ear stands up, the other never does.
const H=require('./human.js'),{V,reach,RX,RY,RZ,Fr,Model,noise3}=H,{ground}=require('./zed.js');
const {abs,sin,PI,max}=Math,S=x=>sin(x*2*PI),lerp=(a,b,t)=>a+(b-a)*t,pos=v=>v>0?v:0;
const C={fur:1,back:2,cream:3,far:4,vest:5,vest2:6,stripe:7,black:8,eye:9,tongue:10,collar:11,tag:12,patch:13,strap:14,shine:15,ear:16};
const PAL={1:'#bd8f5e',2:'#8a5f3c',3:'#e9dabb',4:'#96704a',5:'#e0692a',6:'#a2461f',7:'#e6ece8',8:'#211d1d',9:'#17110f',10:'#dc7a72',11:'#7d2420',12:'#e8b848',13:'#f4eedd',14:'#3a2c24',15:'#ffffff',16:'#6e4a30'};
const PRI={[C.eye]:3.4,[C.shine]:5,[C.black]:2.2,[C.tag]:2.4,[C.patch]:2.6,[C.stripe]:1.7,[C.tongue]:1.6};
const fur={dn:.22,df:[1.5,1.2,1.5]};
// ps: dy height of the spine, p pitch of the body, fl fr rl rr where each paw stands [forward, up], nk neck, nod head, hy head to the side, jaw, tw tail to the side, tu tail up, er ears back
function dog(ps){
 const m=new Model(),f=new Fr([0,0,0],V).sub(0,0,0,RY(-(ps.yaw==null?20:ps.yaw))),b=f.sub(ps.dx||0,9+(ps.dy||0),0,RZ(ps.p||0)),far=ps.far==null?1:0;
 // legs first: the ones on the far side are darker
 const paw=(P,s,mat)=>{m.group(.2);m.ell(f,[P[0]+.45,P[1]-.12,s],[1.15,.68,.82],mat===C.far?C.fur:C.cream)};
 for(const s of [-1,1]){const mat=s<0?C.far:C.fur,a=s<0?ps.fl:ps.fr,r=s<0?ps.rl:ps.rr,z=1.55*s;
  {const h=b.at(3.5,-1.1,z),P=[3.4+a[0],.75+a[1],z],e=reach(h,f.at(...P),3.9,4.2,f.sub(0,0,0).at(-1,0,0).map((v,i)=>v-f.o[i]));m.group(.8);m.cap(h,e.E,1.35,1.0,mat,fur);m.cap(e.E,e.H,.98,.74,mat,fur);paw(P,z,mat)}
  {const h=b.at(-3.7,-.5,z),P=[-4.4+r[0],.75+r[1],z],lf=r[1]*.35,hk=[P[0]-1.5-lf*.4,P[1]+2.7-lf*.5,z],e=reach(h,f.at(...hk),3.9,3.7,f.sub(0,0,0).at(1,0,0).map((v,i)=>v-f.o[i]));m.group(.9);m.cap(h,e.E,2.05,1.25,mat,fur);m.cap(e.E,e.H,1.15,.78,mat,fur);m.cap(e.H,f.at(P[0]-.1,P[1]+.1,z),.76,.66,mat);paw(P,z,mat)}}
 // body
 const coat=(x,y,z)=>y<-1.2?C.cream:y>1.1+noise3(x*.8,2,z*.8)*.9?C.back:C.fur;
 m.group(1.6);m.ell(b,[-3.7,.1,0],[2.75,2.5,2.15],coat,fur);m.ell(b,[-.4,-.05,0],[3.4,2.3,2.05],coat,fur);m.ell(b,[3.2,-.1,0],[2.9,2.95,2.3],(x,y,z)=>x>1.1||y<-1.3?C.cream:coat(x,y,z),{dn:.3,df:[1.3,1,1.3]});
 // the vest: orange all over, a pale band at the back, a white cross on the side and a handle on top
 m.group(.3);m.ell(b,[.75,.55,0],[4.35,2.95,2.78],(x,y,z)=>y<-1.75?C.fur:y<-1.3?C.vest2:x<-2.1&&x>-2.95?C.stripe:x>2.9?C.vest2:C.vest);m.group(.1);m.cap(b.at(-.3,3.45,0),b.at(1.5,3.45,0),.42,.42,C.strap);
 m.group(0);m.box(b,[.95,.75,2.62],[1.12,.38,.3],.05,C.patch);m.box(b,[.95,.75,2.62],[.38,1.12,.3],.05,C.patch);
 // tail
 const T0=b.at(-6.0,1.2,0),tu=ps.tu==null?1:ps.tu,tw=ps.tw||0,A=b.at(-7.6,1.6+tu*2.0,tw*.9),B=b.at(-7.4+tu*.9,2.4+tu*4.2,tw*2.0),E=b.at(-6.0+tu*.7,2.6+tu*5.2,tw*2.7);m.group(.6);m.cap(T0,A,1.0,1.05,C.back,fur);m.cap(A,B,1.05,.95,C.back,fur);m.cap(B,E,.95,.45,C.cream,fur);
 // neck, collar, head
 const nk=b.sub(4.4,1.2,0,RZ(-(ps.p||0)*.75+(ps.nk==null?52:ps.nk))),hd=nk.sub(3.9,0,0,RZ(-(ps.nk==null?52:ps.nk)+(ps.nod||0)),RY(-(ps.hy||0)),RX(ps.hx||0));
 m.group(1.0);m.cap(nk.at(-.6,-.2,0),nk.at(3.3,0,0),2.15,1.75,(x,y,z)=>C.fur,{dn:.3,df:[1.4,1,1.4]});m.ell(nk,[1.0,-1.1,0],[1.9,1.1,1.5],C.cream,fur);
 m.group(0);m.cyl(nk,[2.0,0,0],2.12,.36,.15,C.collar,{rot:RZ(-90)});m.ell(nk,[2.0,-2.2,.55],[.5,.6,.4],C.tag);
 const jw=hd.sub(1.0,-1.0,0,RZ(-(ps.jaw||0)));
 m.group(.9);m.ell(hd,[-.1,.35,0],[2.2,2.05,2.05],(x,y,z)=>x>.9&&abs(z)<.42?C.cream:y>.9||z>.9&&x>-.2&&x<1.8?C.back:C.fur,{dn:.18,df:[1.5,1.5,1.5]});m.group(.5);m.cap(hd.at(1.4,-.35,0),hd.at(3.9,-.62,0),1.22,.86,C.cream);
 m.group(.25);m.cap(jw.at(.3,-.35,0),jw.at(2.5,-.45,0),.78,.52,C.cream);if((ps.jaw||0)>6){m.group(0);m.cap(jw.at(.8,.28,0),jw.at(2.9,-.02-(ps.lol||0),0),.5,.42,C.tongue)}
 m.group(0);m.ell(hd,[4.75,-.12,0],[.62,.55,.66],C.black);for(const s of [1,-1]){m.ell(hd,[1.72,.55,s*1.18],[.46,.55,.42],C.eye)}m.ell(hd,[2.0,.85,1.5],[.2,.2,.18],C.shine);
 const er=ps.er||0,ear=(s,up)=>{const R=hd.sub(-.7,1.65,s*1.35);m.group(.25);if(up){const q=[-.5-er*1.6,2.4-er*1.5,s*.55],t=[.5-er*2.6,3.35-er*2.4,s*.9];m.cap(R.at(0,-.3,0),R.at(...q),1.0,.7,C.ear);m.cap(R.at(...q),R.at(...t),.66,.26,C.ear)}else{const q=[-.2-er*.8,.75-er*.5,s*.95],t=[.35-er*1.7,-1.55,s*1.45];m.cap(R.at(0,-.3,0),R.at(...q),.95,.85,C.ear);m.cap(R.at(...q),R.at(...t),.88,.5,C.ear)}};
 ear(-1,1);ear(1,0);
 ground(m,ps.lift||0);return m}
const st=[0,0];
// one paw going round: a share of the time on the ground, then through the air to the front
const step=(t,L,H2,duty=.55)=>{t=((t%1)+1)%1;if(t<duty)return[lerp(L,-L,t/duty),0];const u=(t-duty)/(1-duty);return[lerp(-L,L,u*u*(3-2*u)),H2*sin(u*PI)]};
const AN={
 idle:[4,t=>({fl:[.5,0],fr:[-.4,0],rl:[.5,0],rr:[-.5,0],dy:.14*S(t),nod:2*S(t),tw:S(t),tu:.95,jaw:16,lol:.35})],
 trot:[8,t=>({fl:step(t,2.7,1.7),rr:step(t+.03,2.6,1.5),fr:step(t+.5,2.7,1.7),rl:step(t+.53,2.6,1.5),dy:.22*S(t*2+.1),p:1.2*S(t*2),nod:3*S(t*2+.2),tw:.7*S(t),tu:1,jaw:12,lol:.2})],
 run:[8,t=>({fl:step(t+.02,4.9,2.3,.36),fr:step(t+.16,4.9,2.3,.36),rl:step(t+.52,4.7,2.0,.36),rr:step(t+.62,4.7,2.0,.36),dy:-.3+.7*S(t+.12),p:7*S(t+.33),nk:34+6*S(t+.3),nod:5*S(t+.6),tu:.55+.2*S(t),er:.35,jaw:18,lol:.5,lift:pos(S(t+.12))*.9})],
 bark:[3,t=>({fl:[1.0,0],fr:[.3,0],rl:[.3,0],rr:[-.6,0],p:[4,9,5][t*3|0],dy:[0,.5,.1][t*3|0],nk:[58,66,58][t*3|0],nod:[4,20,8][t*3|0],jaw:[6,46,18][t*3|0],tu:1.15,tw:0,er:[0,.35,.1][t*3|0]})],
 // hanging on to something and pulling: low in front, weight on the hind legs, the head shakes
 bite:[4,t=>({fl:[2.4,0],fr:[1.7,0],rl:[1.6,0],rr:[.7,0],p:-10,dy:-1.7,dx:-.4+.4*S(t),nk:20,nod:-6+6*S(t),hy:13*S(t+.25),hx:12*S(t),jaw:9,tu:.75,er:.75})],
 // sitting, looking up, sweeping the floor with the tail
 sit:[4,t=>({fl:[-.6,0],fr:[-1.3,0],rl:[2.9,0],rr:[2.5,0],p:36,dy:-1.9,dx:.2,nk:64,nod:10+2*S(t),tw:1.25*S(t),tu:-.15,jaw:20,lol:.5})],
 // nose down
 sniff:[2,t=>({fl:[1.4,0],fr:[.2,0],rl:[.4,0],rr:[-.6,0],p:-7,dy:-.9,nk:-30,nod:-8+4*S(t+.25),tu:.9,tw:t<.5?.6:-.6,jaw:0})],
 yelp:[1,t=>({fl:[1.6,0],fr:[.8,0],rl:[2.0,0],rr:[1.2,0],p:-3,dy:-2.0,nk:40,nod:12,jaw:30,tu:-.55,er:1})],
};
module.exports={DOG:{pal:PAL,an:AN,prio:PRI},build:(a,i)=>dog(AN[a][1](i/AN[a][0]))};
if(require.main===module){const {render,crop,sheet}=H,L=[];for(const a in AN)for(let i=0;i<AN[a][0];i++)L.push({f:crop(render(module.exports.build(a,i),{w:120,h:80,ox:60,oy:66,S:3,prio:PRI})),pal:PAL});sheet(L,process.argv[2]||'dog.png',{cols:8,cw:56,ch:46,k:4,base:6,light:[.55,.35,.75,[.95,.88,.75]]});console.log(L.length)}
