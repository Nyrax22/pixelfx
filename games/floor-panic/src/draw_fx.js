// ---- things you can use, and event scenery ----
function neon(s,x,y,c,lc,k=2){const X=sX(x),Y=sY(y),on=Math.sin(T*13)>-.86||Math.sin(T*3.1)>0,a=on?1:.15;ex.globalAlpha=a;text(ex,s,X+1,Y,c,k,1);ex.globalAlpha=1;light(x,y+4,6,64,lc,1.3*a,{wr:.4})}
function drawInter(it){const x=it.x;
 switch(it.k){
  case 'axec':shadow(x,16,.5,DBY+3);putProp(it.used?'axec_o':'axec',x,DBY);if(!it.used){light(x,DBY-26,8,34,[1,.42,.3],.9+.2*Math.sin(T*3),{wr:.35,dk:0});if(Math.sin(T*1.6+x)>.9){glowOn();eR(sX(x)-5,sY(DBY-34),2,2,'#fff');eR(sX(x)-6,sY(DBY-33.5),4,1,'#fff',.5);glowOff()}}break;
  default:if(it.dr)it.dr(it);break;
  case 'vend':{const l=it.left>0;if(l){glowProp('vend',x,DBY+2.5);light(x,FY-20,14,62,[.6,.82,1],1.3,{wr:.25,dk:.4})}break}
  case 'shop':drawNPC('trader',x+4,shopT>0?'talk':'idle',T*(shopT>0?1.6:.5),true);putProp('stall',x,FY+1);neon('TRADER',x,TPM+13,'#ff6ab4',[1,.32,.62],2);light(x,FY-30,16,74,[1,.78,.5],1.3,{wr:.3});break;
  case 'crate':putProp(it.used?'crate_o':'crate',x,FY-1);if(!it.used)light(x,FY-22,14,40,[1,.8,.35],.8+.3*Math.sin(T*3),{wr:.4,dk:.3});break;
  case 'box':{const u=it.used;shadow(x,30);putProp(u?'drop_o':'drop',x,FY-1);light(x,TPM+16,14,84,[1,.72,.42],.9,{wr:.4,dk:.3});if(!u||it.bl>0){const b=Math.sin(T*(u?14:5))>.2;light(x+8,FY-17,8,b?66:22,[1,.5,.16],b?1.7:.4,{wr:.35,dk:0});if(b){glowOn();eR(sX(x)+15,sY(FY-1)-33,5,5,'#ffd08a');glowOff()}}break}
  case 'fuse':putProp('fuse',x,DBY,0,{gl:it.used?.3:1});{const g=it.used;eR(sX(x)+5,sY(DBY-36),3,3,g?'#5aff7a':Math.sin(T*7)>0?'#ff4a2a':'#4a1008');light(x,DBY-34,6,26,g?GRNL:REDL,g?.6:.5+.4*Math.sin(T*7),{dk:0})}break;
  case 'brk':putProp('fuse',x,DBY,0,{gl:1});{const g=it.t>0,r=it.cd<=0&&!g;eR(sX(x)+5,sY(DBY-36),3,3,g?'#fff2c0':r?'#5aff7a':'#5a1810');light(x,DBY-34,6,28,g?[1,.9,.6]:r?GRNL:REDL,.8,{dk:0});if(g){light(x,TPM+7,13,150,[1,.93,.78],3.4*Math.min(1,it.t*2),{dy:1,co:.2,ci:.75,k:.3,sh:.6,dk:0});haze(0,x,TPM+8,86,[1,.93,.78],.5,[.9,0,0],{w:9,dk:0});eR(sX(x)-22,sY(TPM+6),44,4,'#fff6dc')}}break;
  case 'sw':{const g=it.used;putProp('fuse',x,DBY,0,{gl:g?.3:1});eR(sX(x)+5,sY(DBY-36),3,3,g?'#5aff7a':Math.sin(T*7)>0?'#ffd24a':'#5a4010');light(x,DBY-30,8,g?26:54,g?GRNL:[1,.8,.3],g?.6:1+.5*Math.sin(T*7),{dk:0});}break;
  case 'bv':if(!it.used&&cur.ev.st==='on'&&Math.random()<.4)PT.push({x:x+rnd(-2,6),y:DBY-24,vx:rnd(10,50),vy:rnd(-30,0),life:.6,c:'#c8c4bc',a:.35,s:4});
  case 'valve':putProp(it.used?'valve_o':'valve',x,DBY);light(x+3,DBY-28,7,24,it.used?GRNL:REDL,.6,{dk:0});if(!it.used&&it.trn>0){const X=sX(x),Y=sY(DBY-24);glowOn();for(let i=0;i<4;i++)eR(X+rnd(-7,7),Y+rnd(-7,7),2,1,'#ffd27a');glowOff()}break;
  case 'search':{const n=it.kind+(it.used?'_o':'');putProp(n,x,DBY+2.5);if(!it.used&&Math.sin(T*2.4+x)>.93){glowOn();eR(sX(x)+4,sY(FY-19),2,2,'#fff6d0');eR(sX(x)+3,sY(FY-18.5),4,1,'#fff6d0',.5);eR(sX(x)+4,sY(FY-20),1,5,'#fff6d0',.5);glowOff()}if(it.used&&GLOWL[n])light(x,FY-18,10,GLOWL[n][2],GLOWL[n][0],.8,{dk:.2});break}
  case 'chest':shadow(x,20);putProp(it.used?'chest_o':'chest',x,FY-1);if(!it.used)light(x,FY-18,12,42,[1,.78,.3],1+.35*Math.sin(T*3),{wr:.4,dk:0});break;
  case 'safe':putProp(it.used?'safe_o':'safe',x,DBY+2.5);if(it.on>0&&!it.used)eR(sX(x)+3,sY(FY-14),3,3,Math.sin(T*18)>0?'#ff5a2a':'#5aff7a');light(x,FY-16,8,26,it.on>0?REDL:GRNL,.5,{dk:0});break;
  case 'altar':shadow(x,24);putProp('altar',x,FY-1,0,{gl:it.used?.25:1});if(!it.used){light(x,FY-20,14,86,[.42,1,.4],1.5+.35*Math.sin(T*3),{wr:.3,dk:0,k:.4,sh:.5});if(state==='play'&&Math.random()<.2)mote(x+rnd(-8,8),FY-20,SPO)}break;
  case 'radio':putProp('radio',x,DBY+2);break;
  case 'mbox':{const b=cur.ev.boss,on=cur.type==='boss'?b&&b.st==='zzz'&&it.cd>6:cur.lul>0,rd=it.cd>0;shadow(x,20,.8,DBY+3);putProp(on?'mbox':'mbox_o',x,DBY+3,0,{gl:on?1:.5});light(x,FY-18,13,on?74:46,rd&&!on?REDL:[1,.62,.84],on?1.7+.3*Math.sin(T*3):.9+.4*Math.sin(T*4),{wr:.35,dk:0});
   glowOn();if(on)for(let i=0;i<4;i++){const q=(T*.45+i*.25)%1,X=sX(x)+Math.sin(T*2+i*2)*10,Y=sY(FY-26)-q*34;eR(X,Y,2,5,'#ffc0e4',1-q);eR(X-2,Y+4,3,2,'#ffc0e4',1-q);eR(X+2,Y,3,1,'#ffc0e4',1-q)}if(it.trn>0){const X=sX(x),Y=sY(FY-34),q=1-it.trn/(cur.type==='boss'?.7:1);eR(X-14,Y,28,3,'#3a2030');eR(X-14,Y,28*q,3,'#ffb0dc')}glowOff();break}
  case 'rack':{const g=it.g||(it.g=null);putProp('rack',x,DBY);light(x,FY-26,16,70,it.used?REDL:[1,.86,.6],it.used?.6:1.5,{wr:.3,dk:0});const L=(it.g||['smg','shotgun','rifle']).filter(q=>!P.own[q]);L.slice(0,3).forEach((q,i)=>{const f=pf('g_'+q);put(PAT,0,PID['g_'+q],sX(x)-(f.w>>1)+f.ox,sY(DBY-9-i*11)-(f.h>>1)+f.oy-3,0)});break}
  case 'phone':{const r=it.rg&&Math.sin(T*9)>-.3;putProp('phone',x+(r?Math.sin(T*60)*.6:0),DBY);if(it.rg){light(x,DBY-22,10,54,[1,.5,.3],1.2+Math.sin(T*18),{wr:.3,dk:0});glowOn();for(const s of [-1,1])for(let i=0;i<2;i++){const q=(T*2.2+i*.5)%1,X=sX(x)+s*(8+q*9);eR(X,sY(DBY-25)-q*3,1,6+q*6,'#ffd0a0',1-q)}glowOff()}break}
  case 'jack':{const s=!it.used&&cur.sur.find(q=>q.k==='jackz'&&q.on&&Math.abs(q.x-x)<4);putProp(it.used?'jack_o':'jack',x+(s?Math.sin(T*50)*.8:0),DBY+2.5);if(s||it.used)light(x,FY-18,12,44,[1,.6,.3],1,{dk:0,wr:.3});break}
  case 'dealer':drawNPC('dealer',x,shopT>0?'talk':'idle',T*(shopT>0?1.6:.5),it.fl);light(x,FY-32,14,50,[1,.62,.25],1.2,{wr:.4,dk:0});break;
  case 'nb':if(!it.gone)drawNPC('surv',x,it.st==='cower'?'cower':'talk',T*(it.st==='cower'?1.1:1.6),it.fl);light(x,FY-24,14,44,[1,.82,.55],.9,{wr:.4,dk:0});break;
 }}
function drawEventBack(fl){const ev=fl.ev,ty=fl.type,x0=sX(CX0),x1=sX(CX1);drawRace(fl);
 if(ty==='surv'&&ev.st){const x=MID,X=sX(x),Y=sY(DBY-46);aR(X-24,Y,48,92,'#0b0908');nR(X-24,Y,48,92,0);aR(X-28,Y-5,56,5,'#5a4632');aR(X-28,Y,4,92,'#4c3a2a');aR(X+24,Y,4,92,'#4c3a2a');
  if(ev.st==='wait'||ev.st==='on'||ev.st==='done'&&ev.tt<1.2)drawNPC('surv',x,'talk',T*1.7,P.x<x);light(x,FY-26,10,50,[1,.8,.5],1.1,{wr:.4});
  const n=Math.ceil(Math.max(0,ev.bhp)/30);for(let i=0;i<n;i++)put(PAT,0,PID[i&1?'plank2':'plank'],X+(i&1?2:-2),sY(FY)-10-i*17,0)}
 if(fl.sh>0)for(const s of [CX0-9,CX1-9]){const X=sX(s)+9,h=Math.round(150*fl.sh),Y=sY(DBY)+20-150;aR(X-5,Y,28,h,'#7c8288');nR(X-5,Y,28,h,0);for(let k=3;k<h;k+=7){aR(X-5,Y+k,28,2,'#3c4046');aR(X-5,Y+k+2,28,1,'#a4aab0')}for(let i=0;i<28;i+=7)aR(X-5+i,Y+h-8,4,8,'#c8a040')}
 // the nest seals the way out with roots and pods until its core goes dark
 if(fl.hts&&fl.hts.length&&fl.mem>0){const X=sX(fl.er?CX1:CX0),p=fl.mem*(1+.05*Math.sin(T*2.4));if(X>-80&&X<GW+80){const y0=sY(8),y1=sY(DBY)+16;for(let i=0;i<54;i++){const a=hsh(i*3.1+fl.f),b=hsh(i*7.7+3),c=hsh(i*1.9+9),y=y1-(i/54)*(y1-y0)-a*5,o2=Math.sin(T*2.4+y*.05)*1.6,e=Math.abs((y-y0)/(y1-y0)-.5)*2,r=(4+b*7+e*3)*p,X2=X+(c-.5)*(15+e*14)+o2;disc(ax,X2,y,r,'#17112a',1);disc(ax,X2,y-1,r-1.4,b<.33?'#5a4488':b<.66?'#6c549e':'#443468',1);if(r>6)disc(ax,X2-r*.28,y-r*.38,r*.3,'#a48ad0',.7);if(b>.8&&r>5){glowOn();disc(ex,X2,y-1,r*.42,'#4ad8c4',.55+.25*Math.sin(T*2.4+i));glowOff()}}
   for(let i=0;i<9;i++){const h=hsh(i*5.3+fl.f),y=y0+(i+h)*(y1-y0)/9,n=20*p;for(let k=0;k<n;k++){const q=k/n,yy=y+Math.sin(q*3.1)*(6+h*8)+Math.sin(T*2+i)*1.2;aR(X-n+k*2,yy,2,2,i%2?'#8a70b8':'#2c2048',.9)}}light(fl.er?CX1-6:CX0+6,FY-34,14,64,[.32,1,.88],1+.45*Math.sin(T*2.4),{dk:0,wr:.3})}}
 if(redOn(fl))for(const x of [CX0+22,MID,CX1-22]){const a=T*5+x,c=Math.cos(a);light(x,TPM+8,10,150,REDL,2.4,{dx:c,dy:.35,co:.55,ci:.95,k:.4,sh:.6,dk:0});haze(2,x,TPM+8,90,REDL,.5,[c*.94,.34,.82],{dk:0});eR(sX(x)-3,sY(TPM+7),6,4,'#ff5a3a')}
 if(fl.f===1&&fl.pn){drawPanes(fl.pn,1,-OX);const p=Math.floor(T*3.2)%2;light(38,FY-26,30,130,p?[1,.12,.1]:[.12,.28,1],1.3,{wr:.5,dk:.2});for(const q of fl.pn)eR(q[0]-OX,q[1],q[2],q[3],p?'#ff2a1a':'#2a55ff',.16);sign(40,14,ev.done?'EXIT':ev.ls>0?'0:'+String(Math.ceil(ev.ls)).padStart(2,'0'):'LOCKED',ev.done?'#5aff8a':'#ff5a4a',ev.done?GRNL:REDL);
  if(!ev.done){const y=sY(FY-34);for(let i=0;i<34;i++){aR(sX(9)+i*4,y+Math.round(Math.sin(i*.19)*9),3,3,i&1?'#8a8f96':'#5c6168')}const X=sX(38);aR(X,y+4,13,12,'#b98f3a');aR(X+3,y-2,7,7,'#6d5a2a')}}}
const ST_E=[[.5,.95,.5],'#5aff8a'];
// the glowing mouth of a hanging lamp
function bulb(x,pt,a){const X=sX(x),Y=sY(0);if(pt==='marble'){for(const [y,w] of [[17,15],[19,19],[22,17],[25,11]])eR(X-(w>>1),Y+y,w,3,'#ffeec4',a*.9);return}const c=pt==='damask'?'#ffd9a0':'#ffe6b0';eR(X-10,Y+21,21,2,c,a*.75);eR(X-7,Y+22,15,2,'#fff4d6',a);eR(X-3,Y+23,7,3,'#fffaf0',a)}
function drawCorr(fl){
 const th=fl.th,c=TX3[th.n],tube=th.pt==='panel'||th.pt==='tile',lc=c.lamp;
 drawWins(fl.wins,fl.f);
 for(const l of fl.lamps){const x=l.x;if(!lampLit(l))continue;const a=l.a*(l.fl?.92:1),ly=LAMPY[th.pt]/2;if(sX(x)<-220||sX(x)>GW+220)continue;
  if(tube){eR(sX(x)-29,sY(0)+15,58,4,'#f4fff6',a);light(x-9,ly,13,96,lc,1.25*a,{dy:1,co:.3,ci:.85,k:.16,sh:.5});light(x+9,ly,13,96,lc,1.25*a,{dy:1,co:.3,ci:.85,k:.16,sh:.5});haze(0,x,ly+1,88,lc,.24*a,[.62,0,0],{w:13})}
  else{bulb(x,th.pt,a);light(x,ly,14,104,lc,2.5*a,{dy:1,co:.46,ci:.86,k:.16,sh:.55});light(x,ly+2,16,26,lc,.8*a);haze(0,x,ly+1,90,lc,.34*a,[.78,0,0],{w:6})}}
 for(const d of fl.doors)drawDoor(d,th);
 drawElev(fl);glows(fl.glow);drawRuin(fl);drawEventBack(fl);
 // stairwell lamps and signs
 if(fl.f>1){const x=fl.er?CX1+30:CX0-30,ok=canExit();if(fl.type!=='lift')sign(fl.er?CX1+25:CX0-25,14,(ok?'* ':'X ')+(fl.f-1)+'F',ok?'#5aff8a':'#ff5a4a',ok?GRNL:REDL);const X=sX(fl.er?CX1+25:CX0-25)-tw((fl.f-1)+'F',2)/2-3|0;if(ok){aR(X-7,sY(14)+1,11,12,'#0a0f0c');nR(X-7,sY(14)+1,11,12,0);eR(X-7,sY(14)+1,11,12,'#0a1f12');const b=Math.round((Math.sin(T*5)+1)*.8);eR(X-3,sY(14)+2+b,3,5,'#5aff8a');for(let i=0;i<4;i++)eR(X-5+i,sY(14)+7+b+i,7-i*2,1,'#5aff8a')}
  light(x,24,14,90,[.75,.85,1],1.0,{dy:1,co:.2,ci:.9,wr:.2})}
 {const x=fl.er?CX0-34:CX1+34;light(x,16,14,86,[.75,.82,1],1.0,{dy:1,co:.2,ci:.9,wr:.2});eR(sX(x)-6,sY(TPM)+9,12,3,'#dfe8ff',.8)}
 for(const s of fl.sur)if(s.brk&&s.k==='wall')light(s.x,FY-30,10,50,[.5,.55,.8],.5,{wr:.4});
 for(const it of fl.inter)if(it.k!=='elev'&&it.k!=='room')drawInter(it);
 for(const t of fl.tanks){if(t.gone)continue;if(!t.air)shadow(t.x,10,.8,DBY+3);putProp('tank',t.x,t.y||DBY+3,0,{hit:t.t>0?.6:0});if(P.tk===t){glowOn();const X=sX(t.x),Y=sY((t.y||FY)-19);for(const [a,b,w,h] of [[-9,-6,5,1],[-9,-6,1,5],[5,-6,5,1],[9,-6,1,5],[-9,30,5,1],[-9,26,1,5],[5,30,5,1],[9,26,1,5]])eR(X+a,Y+b,w,h,'#ffb06a');glowOff()}}
}
function drawRoom(rm){
 drawWins(rm.wins,cur.f);glows(rm.glow);
 if(rm.lamp&&rm.lamp.on&&rm.la>.02){const x=rm.lamp.x,th=rm.th,lc=rm.red?[1,.22,.12]:TX3[th.n].lamp,y=LAMPY[th.pt]/2;if(th.pt==='tile'||th.pt==='panel')eR(sX(x)-29,sY(0)+15,58,4,'#f4fff6',rm.la);else bulb(x,th.pt,rm.la);light(x,y,14,112,lc,2.2*rm.la,{dy:1,co:.36,ci:.86,k:.2,sh:.55});haze(0,x,y+1,90,lc,.3*rm.la,[.85,0,0],{w:6})}
 // the way out glows faintly
 light(rm.dc,FY-26,12,56,rm.shut?REDL:[.8,.85,1],rm.shut?1.2:.8,{wr:.4,dk:0});if(rm.shut){const X=sX(rm.dc),Y=sY(DBY-44);for(let i=0;i<3;i++)put(PAT,0,PID[i&1?'plank2':'plank'],X,Y+20+i*24,0)}
 for(const it of rm.inter)if(it.k!=='exit')drawInter(it);
 const b=rm.bear;if(b&&!b.out){const j=b.go>0?Math.sin(T*64)*1.2:0;shadow(b.x,16);putProp('bear'+(b.go>0?3:b.k),b.x+j,FY-1,P.x<b.x);if(b.p>0||b.go>0)light(b.x,FY-12,10,30,[1,.2,.1],.5+(b.go>0?1.6:0),{dk:0})}else if(b)putProp('bear',b.x,FY-1);
 if(rm.tvG&&rm.tvG.s===1){const X=sX(rm.tvG.x),Y=sY(DBY-18);glowOn();for(let i=0;i<14;i++)eR(X-13+Math.random()*24,Y-8+Math.random()*16,3,1,'#cfe0ff',.7);glowOff()}
 if(rm.sx&&SEC[rm.sx].dr)SEC[rm.sx].dr(rm)}
const PKN={cash:'i_cash',med:'i_med',ammo:'i_ammo',perk:'i_perk',flare:'i_torch',vest:'i_vest',mod:'i_mod',vial:'i_vial',axe:'i_axe'},PKL={axe:[[1,.45,.3],.8],vest:[[.5,.75,1],1],mod:[[1,.8,.3],1],vial:[[.55,1,.3],1],cash:[[.5,1,.5],.35],med:[[.45,1,.55],.6],ammo:[[1,.8,.4],.5],perk:[[1,.8,.3],1.2],flare:[[1,.6,.22],1.1],gun:[[1,.85,.5],.9]};
function drawPK(p){const n=p.k==='gun'?'g_'+p.g:p.k==='cash'&&p.v<6?'i_coin':PKN[p.k],r=p.vy===0&&p.y>=FY-.5,b=r&&p.k!=='cash'?Math.sin(T*3+p.x)*1.2-1:0;if(r)shadow(p.x,9,.6,FY+p.oy);putProp(n,p.x,p.y+b+p.oy);const l=PKL[p.k];light(p.x,p.y-5,12,p.k==='perk'?44:24,l[0],l[1],{wr:.5,dk:0})}
// ---- the fallen crumble: a noise mask eats the frame, and the rim of every hole glows ----
let DZM=null,DZC=null,DZL=0;const DW2=260,DH2=200;
function dzInit(){const n=new Float32Array(DW2*DH2),s=new Uint32Array(257);for(let y=0;y<DH2;y++)for(let x=0;x<DW2;x++){const v=n[y*DW2+x]=nn(NC,x*2.6+11,y*2.6+5)*.6+nn(NF,x,y)*.4;s[1+(v*255|0)]++}
 for(let i=1;i<257;i++)s[i]+=s[i-1];const tot=DW2*DH2;DZM=[];for(let i=0;i<=16;i++){const c=mk(DW2,DH2),g=c.getContext('2d'),im=g.createImageData(DW2,DH2),d=im.data;for(let q=0;q<tot;q++)if(s[(n[q]*255|0)+1]/tot<=i/16+.001)d[q*4+3]=255;g.putImageData(im,0,0);DZM.push(c)}
 DZC=[0,1,2].map(()=>{const c=mk(DW2,DH2),g=c.getContext('2d');g.imageSmoothingEnabled=false;return{c,g}})}
function drawCorpse(c){const [at,key]=c.at,k=frIn(c.g,c.an,c.t/c.d),e=(c.t-c.d-.3)/(c.z||.85);if(e<=0){if(c.t<c.d)shadow(c.x,18,.7);put(at,key,k,sX(c.x),sY(c.y+c.oy),c.fl,c.k?{sx:c.k,sy:c.k}:null);return}
 const f=at.q.F[k],X=sX(c.x),Y=sY(c.y+c.oy);if(e>=1||X+f.w<-20||X-f.w>GW+20)return;if(!DZM)dzInit();
 const i=Math.min(16,Math.floor(e*16.9)),j=Math.min(16,i+3),w=Math.min(f.w,DW2),h=Math.min(f.h,DH2),src=[at.A[key],c.fl?at.L:at.R],col=c.cs===STUFF?'#ffdca0':c.cs[1];
 // only the part of the work canvases that this body needs is touched: many can fall at once
 for(const {g} of DZC){g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.clearRect(0,0,w,h)}
 for(let q=0;q<2;q++){const {g}=DZC[q];g.drawImage(src[q],f.x,f.y,w,h,0,0,w,h);g.globalCompositeOperation='destination-out';g.drawImage(DZM[i],0,0,w,h,0,0,w,h)}
 {const {g}=DZC[2];g.drawImage(DZM[j],0,0,w,h,0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(DZC[0].c,0,0,w,h,0,0,w,h);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,w,h)}
 for(const {g} of DZC)g.restore();
 const zk=c.k||1,d=c.fl?-zk:zk;for(const g of [ax,nx,ex])setT(g,d,0,0,zk,X,Y);ax.drawImage(DZC[0].c,0,0,w,h,-f.ox,-f.oy,w,h);nx.drawImage(DZC[1].c,0,0,w,h,-f.ox,-f.oy,w,h);ex.globalCompositeOperation='destination-out';ex.drawImage(DZC[0].c,0,0,w,h,-f.ox,-f.oy,w,h);ex.globalCompositeOperation='lighter';ex.globalAlpha=.8;ex.drawImage(DZC[2].c,0,0,w,h,-f.ox,-f.oy,w,h);ex.globalCompositeOperation='source-over';ex.globalAlpha=1;idT();
 if(DZL++<6){const q=hex(col);light(c.x,FY-7,11,c.z>1?80:40,q.map(v=>v/255),(c.z>1?2:.9)*Math.sin(Math.min(1,e*1.15)*3.14),{dk:0,wr:.3})}}
const CI={};function disc(c,x,y,r,col,a){r=Math.round(r);if(r<1||a<=0)return;let k=CI[r];if(!k){k=[];for(let j=-r;j<=r;j++)k.push(Math.round(Math.sqrt(Math.max(0,r*r+r*.8-j*j))));CI[r]=k}c.globalAlpha=a;c.fillStyle=col;x=Math.round(x);y=Math.round(y);for(let j=0;j<k.length;j++)c.fillRect(x-k[j],y-r+j,k[j]*2+1,1);c.globalAlpha=1}
const hsh=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
function drawBoom(b,pass){const k=b.t/b.d,g=1-Math.pow(1-Math.min(1,k*1.7),3),R0=b.r*RS,X=sX(b.x),Y=sY(b.y)-k*16;
 for(let i=0;i<10;i++){const h=hsh(b.s+i),h2=hsh(b.s+i*3.7+9),a=i*.628+h*.5,q=R0*.62*g*(i?.35+.65*h2:0),x=X+Math.cos(a)*q*1.15,y=Y+Math.sin(a)*q*.8,r=R0*(.3+.24*h)*(k<.22?.45+k*2.5:1);
  if(pass)disc(ax,x+Math.cos(a)*k*14,y-k*18,r*(.7+k*.6),h<.5?'#231d1e':'#332a29',k<.2?0:.62*(1-(k-.2)/.8));
  else{const f=Math.max(0,1-k*1.25);disc(ex,x,y,r*(.55+f*.5),'#7a1c06',.8*f);disc(ex,x,y,r*(.2+f*.62),'#d8560e',.85*f);if(k<.55)disc(ex,x,y-1,r*(.05+f*.42),'#ffc85a',.9*f)}}}
function drawFx(){
 for(const b of BM)drawBoom(b,1);
 for(const a of APL){const X=sX(a.x),w=Math.round(a.r*RS*Math.min(1,a.t*6)),k=Math.min(1,a.l-a.t);for(let i=0;i<8;i++){const h=hsh(a.x+i*3.3),u=(i/7-.5)*2,r=4+h*6+Math.sin(T*1.7+i*2)*1.4;disc(ax,X+u*w*.86,WB+10-r*.5-(1-Math.abs(u))*(5+h*5),r,h<.5?'#56762a':'#7d9e3c',.36*k)}
  glowOn();for(let i=0;i<9;i++){const h=hsh(i*5.7+a.x),q=(T*(.5+h*.4)+i*.137)%1;eR(X-w+h*w*2+Math.sin(T*2+i)*3,WB+10-q*26,h<.6?1:2,h<.6?1:2,'#d6ff6a',(1-q)*.85*k)}glowOff();light(a.x,FY-6,11,38,[.6,1,.2],.75*k,{dk:0})}
 // a burning torch: spins through the air, then lies there in its own little fire
 for(const f of FLA){const X=sX(f.x),Y=sY(f.y),s=f.vx<0||f.dl?-1:1,q=pf('i_torch'),a=f.land?s*1.32:f.t*13*s,ca=Math.cos(a),sa=Math.sin(a);if(f.vx<-8)f.dl=1;for(const [g,c] of [[ax,PAT.A[0]],[nx,PAT.R]]){setT(g,ca,sa,-sa,ca,X,Y-(f.land?3:0));g.drawImage(c,q.x,q.y,q.w,q.h,-q.ox,-q.oy+(f.land?6:16),q.w,q.h)}idT();
  const r=flareR(f),k=r/118;if(r<=1)continue;light(f.x,f.y-7,13,r*1.2,[1,.56,.2],3.1*k,{k:.4,sh:.6,dk:0,wr:.15});haze(1,f.x,f.y-6,r*.5,[1,.46,.14],.5*k,[0,0,0],{dk:0});
  glowOn();const fx=X+(f.land?s*13:sa*14),fy=f.land?Y-1:Y-ca*14;for(let i=0;i<13;i++){const u=i/12-.5,h=(f.land?30:16)*(1-Math.abs(u)*1.5)*(.72+.28*Math.sin(T*17+i*2.1)+.16*Math.sin(T*31+i*5))*k,w=f.land?26:12;if(h<2)continue;eR(fx+u*w-1,fy-h,3,h,'#ff5a14',.55);eR(fx+u*w-1,fy-h*.66,3,h*.66,'#ffa030',.6);if(Math.abs(u)<.3)eR(fx+u*w,fy-h*.4,2,h*.4,'#fff0b0',.8)}glowOff()}
 if(!room)drawVn();
 for(const w of WRN){const X=sX(w.x),k=1-w.t/.75,j=Math.sin(T*50)*2*k;glowOn();eR(X-11*k-2,WB+6,22*k+4,2,'#ff7a3a',.5+.4*Math.sin(T*30));glowOff();disc(ax,X+j,WB+9,4+9*k,'#3a2a5c',.9);disc(ax,X+j,WB+7,3+6*k,'#6a4e98',.9)}
 if(!room)for(const s of cur.sur){if(s.k!=='lampz')continue;if(s.sp){glowOn();for(let i=0;i<5;i++)eR(sX(s.x)+rnd(-12,12),sY(TPM+9)+rnd(-3,6),2,1,'#ffe08a');glowOff()}if(s.fall){const X=sX(s.x),Y=sY(s.y);for(let j=0;j<11;j++)aR(X-4-j,Y+j,9+j*2,1,j<2?'#2c2a2c':'#5a6058');aR(X,Y-14,1,14,'#1a181a')}}
 for(const g of GRN){aR(sX(g.x)-4,sY(g.y)-3,8,6,'#5a6a3a');aR(sX(g.x)-2,sY(g.y)-3,4,2,'#a8b878')}
 for(const a of ACD){const X=sX(a.x),Y=sY(a.y);glowOn();eR(X-3,Y-3,6,6,'#b8e83a');eR(X-1,Y-2,3,3,'#f0ffb0');eR(X-3-a.vx*.02,Y-2-a.vy*.02,5,4,'#7aa81e',.7);glowOff();light(a.x,a.y,13,30,[.6,1,.2],1.1,{dk:0})}
 drawAir();
 for(const p of PT){if(p.add)continue;aR(sX(p.x),sY(p.y),p.s,p.s,p.c,p.a||1)}
 glowOn();
 for(const t of TR){ex.globalAlpha=clamp(t.t/.06,0,1);ex.fillStyle=t.c||'rgba(255,226,160,.75)';line2(ex,sX(t.x1),sY(t.y1),sX(t.x2),sY(t.y2),t.w||1)}ex.globalAlpha=1;
 for(const p of PT)if(p.add)eR(sX(p.x),sY(p.y),p.s,p.s,p.c,Math.min(1,p.life*5));
 for(const b of BM)drawBoom(b,0);
 for(const h of HFX){const k=h.t/h.d,X=sX(h.x),Y=sY(h.y),L=(7+13*h.k)*(1-k*.6),w=h.k>.8?2:1;ex.globalAlpha=1-k;ex.fillStyle=h.c;for(let i=0;i<(h.k>.8?8:4);i++){const a=h.a+i*(h.k>.8?.785:1.571),l=L*(i%2&&h.k>.8?.55:1);line2(ex,X+Math.cos(a)*2,Y+Math.sin(a)*2,X+Math.cos(a)*l,Y+Math.sin(a)*l,w)}eR(X-2,Y-2,5,5,'#fff',1-k);if(h.k>.8)for(let i=0;i<18;i++){const a=i*.349,r=5+k*20*h.k;eR(X+Math.cos(a)*r,Y+Math.sin(a)*r*.9,2,2,h.c,(1-k)*.8)}ex.globalAlpha=1}
 for(const p of FM){const k=p.life/p.ml,s=k>.7?4:k>.35?8:10,X=sX(p.x),Y=sY(p.y);eR(X-s/2,Y-s/2,s,s,k>.65?'#ffe8a0':k>.35?'#ff9a30':'#b83a14',k>.35?.7:.4);eR(X-s/4,Y-s/4,s/2,s/2,'#fff0c0',k*.6)}
 if(muzzle>0&&G().ty!=='flame'){const X=sX(P.mx),Y=sY(P.my),ca=Math.cos(P.a),sa=Math.sin(P.a),q=G().fl||1;ex.fillStyle='#ffdf90';for(let i=0;i<14*q;i++){const w=Math.max(1,Math.round((1-Math.abs(i/(14*q)-.3))*7*q));ex.fillRect(Math.round(X+ca*i-w/2),Math.round(Y+sa*i-w/2),w,w)}for(const s of [1,-1]){const a=P.a+s*1.1;for(let i=0;i<7*q;i++)ex.fillRect(Math.round(X+Math.cos(a)*i),Math.round(Y+Math.sin(a)*i),2,2)}eR(X-2,Y-2,5,5,'#fff')}
 glowOff();drawPF();drawFuse();
 let n=0;for(const p of FM)if(n++%4===0)light(p.x,p.y,13,46,[1,.5,.16],.9,{dk:0});
 if(muzzle>0)light(P.mx,P.my,14,G().ty==='flame'?70:135,[1,.76,.42],(G().ty==='flame'?1.4:4.4)*Math.min(1,muzzle/.03),{k:.8,sh:.75,ip:1,dk:0,wr:.12});
 for(const l of LX){const k=1-l.t/l.d;light(l.x,l.y,16,l.r,l.c||[1,.62,.26],(l.i||7)*k*k,{k:.7,sh:.7,dk:0,wr:.2});haze(1,l.x,l.y,l.r*.5,l.c||[1,.5,.2],1.3*k*k,[0,0,0],{dk:0})}}
function drawLight(){// flashlight: comes out of the gun, casts big shadows on the wall
 if(P.dead)return;if(petting()){light((P.x+run.dog.x)/2,FY-25,17,66,[1,.84,.62],1.9*Math.max(.5,P.fo),{dk:.1,wr:.3,sh:.4});return}const fo=P.fo*(P.rl>0?.75:1),dark=cur.dz&&!room&&P.x>cur.dz.x0&&P.x<cur.dz.x1&&cur.dz.k>.4,ca=Math.cos(P.a),sa=Math.sin(P.a),mx=P.x+ca*(G().mz-2),my=P.y-16+sa*(G().mz-2);
 if(fo>.02){const r=flR();light(mx,my,11.5,r,[1,.95,.84],4.3*fo,{dx:ca,dy:sa,co:.86,ci:.995,k:.92,sh:.8,ip:1,dk:.42,wr:.34});light(mx,my,11.5,r*.5,[1,.95,.84],1.1*fo,{dx:ca,dy:sa,co:.6,ci:.96,ip:1,dk:.5,wr:.3});haze(2,mx,my,r*.8,[1,.95,.82],.2*fo,[ca,sa,.86],{dk:.35})}}
const flR=()=>cur.dz&&!room&&cur.dz.k>.4&&P.x>cur.dz.x0-10&&P.x<cur.dz.x1+10?120:205;
// ---- riding the elevator: the cabin hangs in an open shaft and the storeys slide past ----
const CABC=[{w:'#6a4a34',w2:'#573b29',t:'#8d6a46',r:'#c09a58',f:'#4a3426',l:[1,.84,.6]},{w:'#5e1f2a',w2:'#481620',t:'#a8843c',r:'#d8b45a',f:'#5a2028',l:[1,.8,.62]},{w:'#66757a',w2:'#536064',t:'#8d9ca0',r:'#a8b4b8',f:'#474f52',l:[.8,1,.94]},{w:'#6a5468',w2:'#54425a',t:'#c89aa8',r:'#e0c070',f:'#4a3a48',l:[1,.82,.7]},{w:'#4a4266',w2:'#383250',t:'#7a6aa0',r:'#a890c8',f:'#2c2840',l:[1,.74,.5]}];
const rideK=()=>{const k=clamp((TRN.t-.24)/TRN.hold,0,1);return k*k*(3-2*k)};
function drawRideW(){
 const c=CABC[RIDE.si],k=rideK(),nf=lerp(RIDE.from,RIDE.to,k),up=RIDE.to>RIDE.from,px=(nf-RIDE.from)*220+k*0,raw=clamp((TRN.t-.24)/TRN.hold,0,1);
 OX=Math.round(P.x*RS-VW*RS/2);GX.sub=0;GX.fx=0;GX.zoom=1.14;const X=sX(P.x),FY2=sY(FY)+8,T0=14,H=FY2-T0;
 if(RIDE.bump&&raw>=RIDE.bump){RIDE.bump=0;RIDE.bt=T;S.thud();S.groan();shake(9);for(let i=0;i<16;i++)PT.push({x:P.x+rnd(-46,46),y:9+rnd(0,3),vx:rnd(-8,8),vy:rnd(10,50),g:260,life:rnd(.5,1.1),s:pick([2,2,3]),c:pick(['#b8a890','#8a7c68'])})}
 const bt=RIDE.bt?T-RIDE.bt:9,fk=bt<.7?(Math.sin(bt*61)>-.2?.25:1):1;
 // shaft wall, girders and painted floor numbers
 ax.fillStyle='#2b2f33';ax.fillRect(0,0,GW,GH);
 for(let x=((X%26)+26)%26-26;x<GW;x+=26)aR(x,0,1,GH,'#23272a');
 const off=((px%220)+220)%220;
 for(let i=-1;i<2;i++){const y=Math.round(off+i*220),f=Math.round(RIDE.from+(px-off)/220-i);
  for(let r=0;r<220;r+=22)aR(0,y+r,GW,1,'#24282b');
  aR(0,y,GW,20,'#3d4246');aR(0,y,GW,3,'#565d62');aR(0,y+17,GW,3,'#1b1e20');nR(0,y,GW,3,0,128,60);nR(0,y+17,GW,3,0,128,190);
  for(let x=10;x<GW;x+=36)aR(x,y+8,3,3,'#6d757a');
  for(const s of [-1,1]){const dx=X+s*214;aR(dx-26,y+58,52,104,'#15181a');nR(dx-26,y+58,52,104,0);aR(dx-30,y+54,60,4,'#4b5156');aR(dx-1,y+58,2,104,'#0a0b0c');eR(dx-1,y+58,2,104,'#ffca80',.8);if(f>0){const s2=f+'F';ax.globalAlpha=.8;text(ax,s2,dx+1,y+32,'#8a8f8a',2,1);ax.globalAlpha=1}
   light(dx/RS+OX/RS,(y+110)/RS,9,46,[1,.74,.42],1.3,{dk:0});haze(1,dx/RS+OX/RS,(y+110)/RS,20,[1,.7,.4],.3,[0,0,0],{dk:0})}}
 // guide rails and cables
 for(const s of [-1,1]){const x=X+s*132;aR(x-3,0,6,GH,'#5b6368');aR(x-3,0,2,GH,'#7d868b');for(let y=Math.round(off%44);y<GH;y+=44)aR(x-5,y,10,4,'#3a4044')}
 for(const d of [-7,-2,3])aR(X+d,0,2,T0,'#8a9094');
 // cabin
 const L=X-104,W=208;aR(L-8,T0-6,W+16,H+16,'#1a1c1e');nR(L-8,T0-6,W+16,H+16,0);aR(L-8,T0-6,W+16,3,'#6a7074');aR(L-8,FY2+6,W+16,4,'#0e0f10');
 aR(L,T0,W,H,c.w);
 for(let i=0;i<4;i++){const x=L+4+i*51;aR(x,T0+14,47,H-44,c.w2);aR(x,T0+14,47,2,'#120d0a',.5);aR(x,T0+14,2,H-44,'#120d0a',.4);aR(x+45,T0+14,2,H-44,c.t,.5);aR(x,T0+H-32,47,2,c.t,.6);nR(x,T0+14,2,H-44,0,190,128);nR(x+45,T0+14,2,H-44,0,66,128)}
 // mirror
 aR(X-52,T0+30,104,52,c.t);aR(X-49,T0+33,98,46,'#4a5a62');for(let i=0;i<3;i++)for(let j=0;j<46;j++)aR(X-40+i*34-(j>>1)+14,T0+33+j,7-i,1,'#6b7f88',.6);if(RIDE.si===2){aR(X+8,T0+33,1,20,'#1e2629');aR(X+9,T0+52,14,1,'#1e2629');aR(X-4,T0+53,12,1,'#1e2629')}
 aR(L,T0+H-68,W,5,c.r);aR(L,T0+H-68,W,1,'#fff0c8',.5);aR(L,T0+H-63,W,2,'#0c0a08',.5);for(const x of [L+26,X-2,L+W-30])aR(x,T0+H-66,4,8,c.r);
 aR(L,T0+H-22,W,22,c.f);for(let i=-5;i<6;i++)for(let j=0;j<22;j++)aR(X+i*22+Math.round(i*j*.35),T0+H-22+j,1,1,'#0d0a09',.45);aR(L,T0+H-22,W,2,'#0a0807',.6);
 if(RIDE.si===2)for(let x=0;x<W;x+=12)for(let j=0;j<6;j++)aR(L+x+j,T0+H-30+j,6,1,j&&'#c9a02c'||'#c9a02c');
 // button panel, display, ceiling light
 aR(L+W-30,T0+52,18,54,'#9aa0a2');aR(L+W-30,T0+52,18,1,'#d8dcdc');for(let i=0;i<10;i++){const bx=L+W-27+(i%2)*7,by=T0+57+(i>>1)*9,on=i===Math.min(9,RIDE.to-1);aR(bx,by,5,5,'#3a3e40');if(on)eR(bx,by,5,5,'#ffb03a')}
 aR(X-27,T0+8,54,18,'#0b0c0d');nR(X-27,T0+8,54,18,0);text(ex,Math.round(nf)+'F',X-5,T0+11,'#ff4a2a',2,1);for(let i=0;i<4;i++)eR(X+17-i,up?T0+14+i:T0+20-i,i*2+1,1,'#ff4a2a');
 for(const s of [-1,1]){aR(X+s*66-22,T0+1,44,4,'#d8dcd8');eR(X+s*66-22,T0+1,44,4,RIDE.si===2?'#e8fff4':'#ffeccb',fk);light(P.x+s*33,TPM+9,14,92,c.l,2.1*fk,{dy:1,co:.2,ci:.8,k:.2,sh:.5,dk:0});haze(0,P.x+s*33,TPM+9,74,c.l,.22*fk,[.6,0,0],{w:10,dk:0})}
 light(P.x,FY-46,34,64,c.l,1.15*fk,{dk:0,wr:.3});if(run.dog)drawDogAt(run.dog.co,P.x+(P.face>0?-22:22),FY,P.face<0,'sit',T*.8);drawP();for(const p of PT)if(!p.add)aR(sX(p.x),sY(p.y),p.s,p.s,p.c);
 for(const s of [-1,1]){aR(X+s*108-5,T0-6,10,H+16,'#3c4246');aR(X+s*108-5,T0-6,2,H+16,'#7f888d')}
 const a=TX3[cur.th.n];GX.amb=[.09,.1,.12];GX.amb2=[.05,.055,.065];GX.pl=[P.x*RS-OX,(P.y-16)*RS,64,.14*fk];DK.x0=DK.x1=0;DK.s=1;DK.k=0;GX.gloss=.12;GX.tint=a.tint;GX.exp=1.15;GX.gas=[0,0,1,0];GX.fire=[0,0,0,0];GX.hurt=GX.low=GX.ab=0;GX.sat=1.04;
 glDraw()}
function drawWorld(){
 OX=Math.floor(cam.x*RS);GX.sub=cam.x*RS-OX;LT.length=VO.length=0;GX.t=T;
 ax.globalAlpha=nx.globalAlpha=ex.globalAlpha=1;idT();ax.fillStyle='#000';ax.fillRect(0,0,GW,GH);nx.fillStyle='rgb(128,128,0)';nx.fillRect(0,0,GW,GH);ex.globalCompositeOperation='source-over';ex.fillStyle='#000';ex.fillRect(0,0,GW,GH);
 if(state==='ride'&&rideOn()){drawRideW();return}
 const s=scn(),c=TX3[room?room.th.n:cur.th.n];ax.drawImage(s.cv,s.ox-OX,0);nx.drawImage(s.nv,s.ox-OX,0);
 if(room)drawRoom(room);else drawCorr(cur);
 DZL=0;for(const q of CP)drawCorpse(q);
 for(const p of PK)drawPK(p);
 const zs=Z.filter(z=>!z.dead).sort((a,b)=>a.oy-b.oy);for(const z of zs)if(z.oy<=0)drawZ(z);
 drawCat();drawDog(0);drawP();if(P.hid)drawHid();
 for(const z of zs)if(z.oy>0)drawZ(z);drawDog(1);if(P.gb)drawArms();
 if(room&&room.sx&&SEC[room.sx].fr)SEC[room.sx].fr(room);
 drawFx();drawLight();
 // scene mood
 const dkB=SGI===1||tdIs('dark'),dark=dkB&&!cur.pwA&&cur.type!=='shop',m=room?lerp(.23,.98,Math.min(1,room.la)):dark?.2:cur.type==='shop'?1.25:1,bl=1-cur.bo*.86,k=m*bl+flash*.22,pw=cur.pwA||0;
 const mm=!room&&dkB&&cur.type!=='shop'?lerp(.2,1,pw)*bl+flash*.22:k;
 GX.amb=c.amb.map((v,i)=>(v*1.08+CITY[SGI].w[i]*.022)*mm);GX.amb2=c.amb.map(v=>v*.55*mm);GX.pl=P.dead?[0,0,1,0]:[P.x*RS-OX,(P.y-16)*RS,64,room||dark?.17:.12];
 const d=room?null:cur.dz;if(d){DK.x0=d.x0*RS-OX;DK.x1=d.x1*RS-OX;DK.s=34;DK.k=d.k*.985}else{DK.x0=0;DK.x1=0;DK.s=1;DK.k=0}
 GX.gloss=c.gloss;GX.tint=c.tint;GX.exp=1.15;
 const ga=!room&&cur.gas;if(ga&&ga.k>0){const x=ga.x*RS-OX;GX.gas=cur.er?[-400,x,46,ga.k]:[x,GW+400,46,ga.k]}else GX.gas=[0,0,1,0];
 if(room&&room.gasK>0)GX.gas=[-400,GW+400,46,room.gasK];
 const ev=cur.ev;if(!room&&cur.type==='fire'&&ev.t>2.2&&!ev.out){const x=ev.x*RS-OX,a=cur.er?-200:x,b=cur.er?x:GW+200;GX.fire=[a,b,x,1];const dir=cur.er?-1:1;for(let i=0;i<7;i++){const q=ev.x+dir*(6+i*52);light(q,FY-18-Math.sin(T*9+i)*4,16,i?74:120,[1,.42,.1],(i?1.5:3.2)*(.85+.15*Math.sin(T*17+i*2)),{k:i?0:.5,sh:.6,dk:0,wr:.2})}}else GX.fire=[0,0,0,0];
 GX.hurt=hurtFx*.55;{const q=P.dead?1:1-P.hp/P.mhp;GX.low=q>.4?(q-.4)*1.05+(q>.72?.09*Math.sin(T*6):0):0}GX.ab=Math.max(hurtFx*.8,shakeA*.06);GX.sat=P.dead?.35:1.04;
 glDraw();
}
