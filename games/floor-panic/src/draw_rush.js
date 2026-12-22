// ================= drawing: the holes of the falling floor, the rubble, the boiler, hands through doors, and the marks at the edge of the picture =================
// a hole: black, with joists across it and broken boards along the rim
function drawPit(xa,xb){
 const X0=Math.max(-40,sX(xa)),X1=Math.min(GW+40,sX(xb)),y0=WB+7;if(X1-X0<2)return;
 for(let y=y0,i=0;y<GH;y+=3,i++){const a=Math.round(hsh(i*3.7+xa)*10),b=Math.round(hsh(i*5.1+xb)*10),h=Math.min(3,GH-y),w=X1-X0+a+b;aR(X0-a,y,w,h,i<2?'#150e0b':'#050406');nR(X0-a,y,w,h,0);
  if(i%2){const c=i%4===1?'#a87c54':'#6e4c34';aR(X0-a-2,y,4,2,c);aR(X1+b-2,y,4,2,c)}}
 for(const y of [y0+9,y0+19])if(y<GH-3){aR(X0,y,X1-X0,3,'#2a1d16');aR(X0,y,X1-X0,1,'#4a3426')}
 aR(X0,y0-1,X1-X0,1,'#5a4434');eR(X0,GH-5,X1-X0,5,'#ff8a3a',.16);
 // the lamps of the storey below shine up through the broken rim
 for(let y=y0+1,i=0;y<GH-3;y+=3,i++){eR(X0-(i%2?3:1),y,2,2,'#ffa04a',.55);eR(X1-(i%2?0:1),y,2,2,'#ffa04a',.55)}
 light(clamp((xa+xb)/2,cam.x+20,cam.x+VW-20),FY+9,10,58,[1,.52,.22],1.15,{dk:0,wr:.25})}
// behind you the storey is gone: wall, doors and floor end in a torn edge, and every row of it breaks off in bites of its own
function drawGone(x,s){
 const X=sX(x);if(s>0?X<-24:X>GW+24)return;const B=WB+7,H=5;
 for(let y=0,i=0;y<GH;y+=H,i++){
  const a=hsh(i*3.7+1),b=hsh(i*5.3+2),low=y>=B-2,w=low?3:7+a*9,o=b*30,u=Math.floor((x*s-(low?0:(1-y/B)*9)+o)/w)*w-o,e=Math.round(sX(u*s)),x0=s>0?0:e,W=s>0?e:GW-e;if(W<=0)continue;
  aR(x0,y,W,H,'#050406');nR(x0,y,W,H,0);eR(x0,y,W,H,'#000');
  if(y>GH-46)eR(x0,y,W,H,'#ff7a2a',.05+.17*(y-GH+46)/46);
  const c=low?['#a87c54','#6e4c34']:y>B*.6?['#8a5a38','#4e3220']:i%3?['#b9aa90','#7d7060']:['#9a5a42','#5e3428'],n=2+Math.round(b*3);// broken boards, wood, plaster and brick
  aR(s>0?e:e-n,y,n,H-1,c[0]);aR(s>0?e:e-n,y+H-1,n,1,c[1]);
  if(i%5===2||low&&i%2){const l=Math.round(5+a*(low?9:14));aR(s>0?e-l:e,y+1,l,2,c[1]);aR(s>0?e-l:e,y+1,l,1,c[0])}
  if(i%4===1&&!low){const l=Math.round(7+b*16);aR(s>0?e+n:e-n-l,y+2,l,1,'#0a0705',.85);aR(s>0?e+n+l:e-n-l,y+2,1,4,'#0a0705',.85)}}
 light(clamp(x-s*5,cam.x-10,cam.x+VW+10),FY-6,18,104,[1,.55,.24],2.1+.4*Math.sin(T*11),{dk:0,wr:.25});haze(1,x-s*8,FY-20,46,[1,.5,.2],.5,[0,0,0],{dk:0})}
const crackL=(x,s,n)=>{for(let i=0;i<n;i++){const a=hsh(i*2.3+Math.floor(x/9)),X=sX(x+s*(5+i*8)),y=WB+9+Math.round(a*(GH-WB-14)),w=6+Math.round((1-i/n)*12);aR(X,y,w,1,'#0a0705',.85);aR(X+(a<.5?w:0),y+1,1,3,'#0a0705',.8);aR(X,y+1,w,1,'#8a6a4c',.35)}};
// concrete and beams fill the doorway to the stairs
function drawRubble(x,s){const X=sX(x);if(X<-110||X>GW+110)return;const y0=sY(9),y1=sY(DBY)+18;
 for(let i=0;i<64;i++){const a=hsh(i*3.3+2),b=hsh(i*7.1+5),c=hsh(i*1.7+8),k=i/63,y=y0+k*(y1-y0),w=Math.round(11+b*17+k*9),h=Math.round(8+c*9),X2=Math.round(X+(a-.5)*(20+k*30)-s*k*k*20),t=['#6d6a66','#5a5754','#7d7872','#4c4a4a','#64503f'][i*7%5];
  aR(X2-(w>>1),y-(h>>1),w,h,'#191718');aR(X2-(w>>1)+1,y-(h>>1),w-2,h-2,t);aR(X2-(w>>1)+1,y-(h>>1),w-2,2,'#9a958c');nR(X2-(w>>1),y-(h>>1),w,h,128,Math.round(104+a*48),Math.round(100+c*20));if(i%11===4){aR(X2-3,y-h,2,h+6,'#8a4a2c');aR(X2+4,y-h-3,1,h+4,'#8a4a2c')}}
 light(x-s*16,FY-30,14,54,[1,.6,.3],.7,{dk:0,wr:.3})}
const redOn=fl=>{const e=fl.ev,r=fl.rs;return(fl.type==='lock'||fl.type==='arm')&&e.on||fl.type==='wave'&&e.st==='on'||r&&r.k==='siren'&&(r.st===1||r.st===2)||fl.type==='lift'&&(e.st==='on'||e.st==='here')||fl.type==='boil'&&e.st==='on'||e.ls>0};
const elevSign=(fl,ok)=>fl.type!=='lift'||fl.ev.st==='done'?ok?fl.f+'F':'--':fl.ev.st==='on'?(fl.f+Math.ceil(fl.ev.t/4))+'F':fl.ev.st==='here'?fl.f+'F':Math.sin(T*3)>0?'--':'';
// behind the people: what the floor itself is doing
function drawRace(fl){
 const ev=fl.ev,ty=fl.type,s=fl.er?1:-1;
 if(ty==='fall'){for(const q of ev.ps)drawPit(q.x,q.x+q.w);
  if(ev.go){drawGone(ev.x,s);crackL(ev.x,s,7)}else crackL((s>0?CX0:CX1)+s*(20+ev.t*30),s,9)}
 else if(ty==='lift')drawRubble(fl.er?CX1:CX0,s);
 else if(ty==='boil'){const h=ev.st==='on'?1-ev.t/ev.t0:ev.st==='wait'?.12:0,dead=ev.st==='blown',j=h>.5?Math.sin(T*70)*(h-.5)*2.6:0;shadow(MID,56);putProp(dead?'boiler_x':'boiler',MID+j,DBY+2,0,{gl:ev.st==='ok'?.15:.6+h*.4});
  if(!dead){const p=.75+.25*Math.sin(T*(5+h*14));light(MID,FY-22,15,60+h*70,ev.st==='ok'?[.5,.9,.6]:[1,.42-h*.2,.12],(ev.st==='ok'?.5:.8+h*2.6)*p,{dk:0,wr:.3});if(h>.25){glowOn();for(let i=0;i<5;i++)eR(sX(MID)+rnd(-34,34),sY(FY-rnd(8,46)),rnd(1,3),1,'#ff9a4a',h);glowOff()}}}
 // eyes in the stairwell: they are nearly here
 const p=fl.pu;if(p&&!p.st&&p.on&&p.t<16){const e=fl.er?CX0-16:CX1+16;glowOn();for(let i=0;i<7;i++){if(p.t>16-i*2||Math.sin(T*1.7+i*2.3)>.9)continue;const X=sX(e-s*(i*9%46)),y=sY(FY-22-(i*7%19)-i);eR(X,y,2,2,'#ff5a2a',.9);eR(X+5,y,2,2,'#ff5a2a',.9)}glowOff()}}
// in front of the wall, behind nobody: shadows of what is about to drop, sockets, dust
function drawVn(){for(const v of cur.vn||[]){const k=1-v.t/.95;shadow(v.x,9+17*k,.95);const X=sX(v.x),w=Math.round(9+k*8);aR(X-w,sY(CEIL)-3,w*2,5,'#050406');aR(X-w-1,sY(CEIL)+2,w*2+2,1,'#6a5e50');glowOn();if(k>.3){eR(X-4,sY(CEIL)+1,2,2,'#ff5a2a',k);eR(X+2,sY(CEIL)+1,2,2,'#ff5a2a',k)}glowOff()}}
// arms reach over you out of the broken door
function drawArms(){const g=P.gb;if(!g||g.z.dead)return;const z=g.z,X=sX(z.x),Y=sY(FY),px=sX(P.x),d=z.face,j=Math.sin(T*26)*1.4;
 for(const [y0,y1,x1,c] of [[-54,-44,px-X-d*5,'#5e6b4f'],[-47,-32,px-X+d*4,'#8fa07c']]){ax.globalAlpha=1;nx.globalAlpha=1;for(const [w,q] of [[8,'#161a12'],[5,c]]){ax.fillStyle=q;const o=w>>1;line2(ax,X-o,Y+y0-o,X+x1-o,Y+y1+j-o,w)}for(let i=0;i<4;i++)aR(X+x1-3+i*2,Y+y1+j-2+(i%2)*2,2,6,i%2?c:'#4c5740')}}
// a pocket of shade over whoever hides in a doorway
const drawHid=()=>{if(P.hid)aR(sX(P.x)-21,sY(DBY-44),42,96,'#000',.5)};
// ---- on the pixel screen ----
const triH=(x,y,n,d,c)=>{for(let i=0;i<n;i++)R(d<0?x+i:x-i,y-i,1,i*2+1,c)},triD=(x,y,n,c)=>{for(let i=0;i<n;i++)R(x-(n-1-i),y+i,(n-1-i)*2+1,1,c)};
function mark(x,s,c,h=72){const X=uX(x),b=Math.round(Math.sin(T*6)*1.5);
 if(X<10||X>UW-10){const l=X<10,x2=l?5+b:UW-6-b,y=Math.round(sT+(sB-sT)*.52),w=tw7(s)+16;R(l?2:UW-w-2,y-6,w,13,'rgba(0,0,0,.62)');triH(x2,y,5,l?-1:1,c);T7(s,l?12:UW-13,y-3,c,l?0:2);return}
 const y=Math.round(uY(FY-h))+b;T7(s,Math.round(X),y-11,c,1);triD(Math.round(X),y-2,4,c)}
function drawMarks(){const ev=cur.ev,ty=cur.type,q=Math.sin(T*9)>0;
 if(ty==='lift'){if(ev.st==='wait'){const i=cur.inter.find(i=>i.k==='sw');if(i&&near!==i)mark(i.x,'SWITCH',q?'#fff':'#ffd24a',56)}else if((ev.st==='on'||ev.st==='here')&&!(near&&near.k==='elev'))mark(cur.elx,'LIFT',ev.st==='here'?(q?'#fff':GRNC):'#ffab3a',42)}
 else if(ty==='fall'){const s=cur.er?1:-1;let a=null,b=1e9;for(const p of ev.ps){const k=(p.x+p.w/2-P.x)*s;if(k>-4&&k<b){a=p;b=k}}if(a&&b<150&&P.onG)mark(a.x+a.w/2,'JUMP',q?'#fff':'#ffab3a',38)}
 else if(ty==='boil'&&ev.st==='on'){const L=cur.inter.filter(i=>i.k==='bv'&&!i.used&&i!==near&&!(i.trn>0)),see=i=>uX(i.x)>=10&&uX(i.x)<=UW-10;for(const i of L)if(see(i)||!L.some(j=>j!==i&&(j.x>P.x)===(i.x>P.x)&&(see(j)||Math.abs(j.x-P.x)<Math.abs(i.x-P.x))))mark(i.x,'VALVE',q?'#ffd27a':'#ff8a5a',50)}
 else if(ty==='stamp'&&ev.w&&!P.hid){let a=null;for(const i of cur.inter)if(i.k==='nook'&&(!a||Math.abs(i.x-P.x)<Math.abs(a.x-P.x)))a=i;if(a&&a!==near)mark(a.x,'HIDE',q?'#fff':GRNC,42)}}
// how many are on their way to you just outside the picture
function drawThreat(){let a=0,b=0;const ev=cur.ev;for(const z of Z){if(z.dead||z.slp||z.fk||z.qs||z.t.boss||['idle','lurk','down','ceil'].includes(z.st)||STILL.has(z.type)&&z.type!=='stalk')continue;const X=uX(z.x);if(X<-3)a++;else if(X>UW+3)b++}
 const w=cur.type==='stamp'&&ev.w===1?ev.s:0,y=Math.round(sT+(sB-sT)*.3);
 for(const [n,d] of [[a,-1],[b,1]]){const v=w===d;if(!n&&!v)continue;const h=Math.sin(T*(v?16:8)),c=h>0?'#ff6a4a':RED,x=d<0?4:UW-5,k=v?3:1;for(let i=0;i<k;i++)triH(x-d*(i*7+(h>0?0:1)),y,6,d,c);if(n)T7(String(n),x-d*(k*7+4),y-3,'#fff',d<0?0:2)}}
// a green figure closing in on a white one, and the seconds between them
const MANP=['.##.','.##.','####','.##.','.##.','#..#'],manP=(x,y,c)=>MANP.forEach((r,j)=>{for(let i=0;i<4;i++)if(r[i]==='#')R(x+i,y+j,1,1,c)});
function drawChase(){const p=cur.pu;if(!p||p.st||!p.on||newG||rushOn()||cur.hd||evBusy()&&!room)return;
 const s=Math.ceil(p.t),hot=s<=10,q=Math.sin(T*(hot?14:5))>0,c=hot?(q?'#fff':'#ff5a4a'):s<=20?'#ffab3a':'#c8ccd4',w=66,x=Math.round(UW/2-w/2),y=Math.round(sT)+4;
 R(x-3,y-2,w+6,12,hot&&q?'rgba(120,14,8,.8)':'rgba(0,0,0,.66)');const k=clamp(1-p.t/p.t0,0,1),zx=x+Math.round(k*36);R(x,y+7,44,1,'#4a4e57');R(zx+4,y+7,Math.max(0,42-(zx-x)-4),1,c);
 for(let i=0;i<(hot?3:2);i++)if(zx-i*4>=x)manP(zx-i*4,y+(Math.floor(T*6+i)%2),i?'#6a8a3a':'#a4d23c');manP(x+42,y,'#fff');T7(s+'S',x+w,y,c,2)}
const grabOn=d=>!!P.gb&&(Math.floor(T*7)%2===0)===(d>0);// which of the two keys to press next
function drawGrab(){const g=P.gb;if(!g)return;const x=Math.round(uX(P.x)),y=Math.round(uY(P.y-46)),s=g.t<.8?'GOT YOU!':'SHAKE IT OFF!',w=Math.max(tw7(s),70)+8;
 R(x-w/2,y-15,w,34,'rgba(0,0,0,.72)');T7(s,x,y-12,g.t<.8?'#ff5a4a':'#fff',1);
 for(const d of [-1,1]){const on=grabOn(d);triH(x+d*(on?31:28),y+5,8,d,on?'#fff':'#ff8a5a');if(!touchUI)key(d<0?'A':'D',x+d*13-6,y-1,on?'#fff':'#8a8d94')}
 R(x-15,y+13,30,4,'#000');R(x-14,y+14,Math.round(28*Math.min(1,g.n/7)),2,GRNC)}
const drawAdr=()=>{if(!(P.ad>0))return;const x=Math.round(uX(P.x)),y=Math.round(uY(P.y+5));R(x-11,y,22,3,'#000');R(x-10,y+1,Math.round(20*P.ad/5),1,Math.sin(T*16)>0?'#ffe9a0':'#ffb02a')};
function drawRushHud(){if(state!=='play'||P.dead||TRN||onT())return;if(!room){drawThreat();drawMarks()}drawChase();drawGrab();drawAdr()}
