// ================= drawing the storey into the colour / normal / glow buffers =================
let OX=0;// left edge of the buffers, in art pixels
const sX=x=>Math.round(x*RS)-OX,sY=y=>Math.round(y*RS);
const SKYW=1100,SKY=mk(SKYW,330);
(function(){const g=SKY.getContext('2d'),R2=rng(99),gr=g.createLinearGradient(0,0,0,330);
 gr.addColorStop(0,'#04050b');gr.addColorStop(.35,'#080b17');gr.addColorStop(.55,'#161526');gr.addColorStop(1,'#2a1a20');g.fillStyle=gr;g.fillRect(0,0,SKYW,330);
 const im=g.createImageData?0:0;for(let i=0;i<150;i++){g.fillStyle=`rgba(220,228,255,${.12+R2()*.55})`;g.fillRect(R2()*SKYW|0,R2()*170|0,1,1)}
 for(let i=0;i<26;i++){const x=R2()*SKYW,y=70+R2()*130,w=80+R2()*160,h=8+R2()*16,q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(46,46,68,.4)');q.addColorStop(1,'rgba(46,46,68,0)');g.save();g.translate(x,y);g.scale(w,h);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()}
 const mx=300,my=62,hg=g.createRadialGradient(mx,my,10,mx,my,90);hg.addColorStop(0,'rgba(190,205,255,.34)');hg.addColorStop(1,'rgba(190,205,255,0)');g.fillStyle=hg;g.fillRect(mx-90,my-90,180,180);
 for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){const q=Math.hypot(x,y);if(q<=15){const n=nn(NC,x*7+90,y*7+40),v=q>13.6?.8:.92+.12*(n>.55?-1:1);g.fillStyle=`rgb(${230*v|0},${232*v|0},${220*v|0})`;g.fillRect(mx+x,my+y,1,1)}}
 for(let L=0;L<3;L++){const base=330,hz=[120,150,190][L],col=['#10111d','#0a0b15','#050509'][L];for(let x=0;x<SKYW;){const w=(16+R2()*34)*(1+L*.35)|0,h=base-hz-R2()*([70,60,46][L])|0,top=base-(base-h)*[1,.86,.7][L]|0;g.fillStyle=col;g.fillRect(x,top,w,base-top);if(R2()<.35)g.fillRect(x+(w>>1),top-10-R2()*14,1,24);if(R2()<.3)g.fillRect(x+4,top-5,w*.4|0,6);
   const sx=4+L,sy=6+L;for(let y=top+5;y<base-4;y+=sy)for(let q=x+3;q<x+w-3;q+=sx)if(R2()<[.13,.12,.09][L]){g.fillStyle=R2()<.75?['#6a5434','#8a6c3c','#c89a4c'][L]:['#4a5a7a','#5a7298','#7fa0c8'][L];g.fillRect(q,y,2+(L>1?1:0),2+(L>0?1:0))}x+=w+(R2()*3|0)}}
 for(let i=0;i<4;i++){const x=120+R2()*900,q=g.createRadialGradient(x,310,0,x,310,90);q.addColorStop(0,'rgba(255,110,40,.4)');q.addColorStop(1,'rgba(255,110,40,0)');g.fillStyle=q;g.fillRect(x-90,220,180,110)}
})();
const SHD=(()=>{const c=mk(64,16),g=c.getContext('2d');g.scale(1,.25);const q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(.6,'rgba(0,0,0,.34)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return c})();
const shadow=(x,w,a=1,y=FY)=>{const X=sX(x),W=Math.round(w*RS);if(X<-W||X>GW+W)return;ax.globalAlpha=a;ax.drawImage(SHD,X-W/2|0,sY(y)-5,W,11);ax.globalAlpha=1};
const setT=(g,a,b,c,d,e,f)=>g.setTransform(a,b,c,d,e,f),idT=()=>{setT(ax,1,0,0,1,0,0);setT(nx,1,0,0,1,0,0);setT(ex,1,0,0,1,0,0)};
// draw one frame. X,Y: feet in buffer pixels. o: hit (white flash 0..1), al, sx/sy scale, sk shear, nl: no glow occlusion
function put(at,key,k,X,Y,fl,o){
 const f=at.q.F[k],c=at.A[key],d=fl?-1:1,sx=o&&o.sx||1,sy=o&&o.sy||1,sk=o&&o.sk||0;if(!f||X+f.w<-20||X-f.w>GW+20)return f;
 const al=o&&o.al!=null?o.al:1,n=fl?at.L:at.R,dx=-f.ox,dy=-f.oy;
 for(const g of [ax,nx,ex])setT(g,d*sx,0,sk*d,sy,X,Y);
 if(al<1){ax.globalAlpha=al;nx.globalAlpha=al>.5?1:0;ex.globalAlpha=al}
 ax.drawImage(c,f.x,f.y,f.w,f.h,dx,dy,f.w,f.h);nx.drawImage(n,f.x,f.y,f.w,f.h,dx,dy,f.w,f.h);
 ex.globalCompositeOperation='destination-out';ex.drawImage(c,f.x,f.y,f.w,f.h,dx,dy,f.w,f.h);
 if(o&&o.hit>0){ex.globalCompositeOperation='lighter';ex.globalAlpha=Math.min(1,o.hit);ex.drawImage(c,f.x,f.y,f.w,f.h,dx,dy,f.w,f.h);ex.drawImage(c,f.x,f.y,f.w,f.h,dx,dy,f.w,f.h)}
 ex.globalCompositeOperation='source-over';ax.globalAlpha=nx.globalAlpha=ex.globalAlpha=1;idT();return f}
function putProp(n,x,y,fl,o){const f=put(PAT,0,PID[n],sX(x),sY(y),fl,o);if(f&&f.em&&!(o&&o.off))glowProp(n,x,y,fl,o&&o.gl!=null?o.gl:1);return f}
function glowProp(n,x,y,fl,a=1){const f=pf(n),X=sX(x),Y=sY(y);if(X+f.w<0||X-f.w>GW)return;ex.globalCompositeOperation='lighter';ex.globalAlpha=a;setT(ex,fl?-1:1,0,0,1,X,Y);ex.drawImage(PAT.E,f.x,f.y,f.w,f.h,-f.ox,-f.oy,f.w,f.h);setT(ex,1,0,0,1,0,0);ex.globalAlpha=1;ex.globalCompositeOperation='source-over'}
const eR=(x,y,w,h,c,a=1)=>{ex.globalAlpha=a;ex.fillStyle=c;ex.fillRect(Math.round(x),Math.round(y),w,h);ex.globalAlpha=1};
const aR=(x,y,w,h,c,a=1)=>{ax.globalAlpha=a;ax.fillStyle=c;ax.fillRect(Math.round(x),Math.round(y),w,h);ax.globalAlpha=1};
const nR=(x,y,w,h,f,a=128,b=128)=>{nx.fillStyle=`rgb(${a},${b},${f})`;nx.fillRect(Math.round(x),Math.round(y),w,h)};
const glowOn=()=>{ex.globalCompositeOperation='lighter'},glowOff=()=>{ex.globalCompositeOperation='source-over';ex.globalAlpha=1};
// lights: world units, z = distance from the wall
function light(x,y,z,r,c,i,o){const X=x*RS-OX,Q2=r*RS;if(i<=.004||X+Q2<0||X-Q2>GW)return;LT.push({x:X,y:y*RS,z:z*RS,r:Q2,c,i,sh:o&&o.sh||0,dx:o&&o.dx||0,dy:o&&o.dy||0,co:o&&o.co!=null?o.co:-2,ci:o&&o.ci||0,k:o&&o.k||0,ip:o&&o.ip,dk:o&&o.dk!=null?o.dk:1,wr:o&&o.wr||0})}
function haze(ty,x,y,r,c,i,d,o={}){const X=x*RS-OX,Q2=r*RS;if(X+Q2*1.5<0||X-Q2*1.5>GW)return;const b=ty===0?{bw:(o.w||4)*RS+d[0]*Q2+Math.abs(d[1])*Q2,bt:0,bb:Q2}:{bw:Q2,bt:Q2,bb:Q2};VO.push({x:X,y:y*RS,w:(o.w||4)*RS,r:Q2,c,i,dk:o.dk==null?1:o.dk,d:[...d,ty].slice(-4),...b})}
const lampLit=l=>l.a>.02;
const RAIN=[];for(let i=0;i<60;i++)RAIN.push({x:Math.random(),y:Math.random(),s:rnd(1.5,2.6),l:5+Math.random()*9|0});
function drawPanes(list,f,dx){// night city behind the glass
 const v=clamp(74+(TOP-f)*7,60,330-GH*.8-4);
 for(const [x0,y0,w,h] of list){const x=x0+dx;if(x+w<0||x>GW)continue;const par=((x0+OX*0)*1+400-(OX+x)*.55+f*37)%(SKYW-w-2),sx=(par+SKYW)%(SKYW-w-2);
  ex.drawImage(SKY,sx|0,clamp(v+y0*.8,0,329-h)|0,w,h,x,y0,w,h);if(flash>0)eR(x,y0,w,h,'#b9c8ff',flash*.6);
  ex.fillStyle='rgba(120,140,185,.3)';for(let i=0;i<w/3.4;i++){const r=RAIN[(i*7+x0)%60|0],yy=((r.y+T*r.s)%1)*(h+14)-14,a=Math.max(0,yy),b=Math.min(h,yy+r.l);if(b>a)ex.fillRect(x+((r.x*w+i*5)%w|0),y0+a|0,1,b-a|0)}}}
function drawWins(list,f){for(const w of list){if(w.bd)continue;const cx=w.x+w.w/2,X=w.x*RS-OX;if(X>GW+60||X+w.w*RS<-60)continue;if(!w.brk)w.pn=w.pn||panes(w);drawPanes(w.brk?[[PX(w.x),PX(w.y+TPM),w.w*RS,w.h*RS]]:w.pn,f,-OX);
  light(cx,w.y+w.h*.5,34,w.w*.5+64,[.42,.55,.95],.5+flash*4,{wr:.3,dk:.6});light(cx-6,w.y+w.h*.5,16,70,[.42,.55,.95],.55+flash*3,{dx:-.25,dy:.97,co:.35,ci:.9,dk:.6})}}
function panes(w){const x=PX(w.x),y=PX(w.y+TPM),W=w.w*RS,H=w.h*RS,cw=w.cu?Math.max(0,(Math.min(24,W*.36)|0)-9):0,mx=x+(W>>1),mh=H>50?(H*.45|0):0,o=[];for(const [a,b] of [[x+cw,mx-1],[mx+2,x+W-cw]])if(b>a){if(mh){o.push([a,y,b-a,mh]);o.push([a,y+mh+3,b-a,H-mh-3])}else o.push([a,y,b-a,H])}return o}
function drawDoor(d,th){
 const X=sX(d.x)+(d.kn>0?Math.round(Math.sin(T*75)*1.6):0),Y=sY(DBY-d.h);if(X>GW||X+44<0)return;const L=doorLeaf(th),op=clamp(Math.max(d.op||0,d.nk?.72:0,d.rm?(d.vis?.55:.2):0,d.brk?.86:0),0,.88),lw=Math.max(5,Math.round(44*(1-op)));
 ax.drawImage(L.cv,X,Y,lw,88);nx.drawImage(L.nv,X,Y,lw,88);if(op>0){aR(X+lw,Y,2,88,'#000',.6);aR(X,Y,lw,88,'#000',op*.35)}
 if(d.bd)for(let k=0;k<3;k++){const f=pf(k&1?'plank2':'plank');put(PAT,0,PID[k&1?'plank2':'plank'],X+22,Y+14+k*28,0)}
 if(op>0&&op<.8&&d.rm&&!d.vis&&Math.sin(T*.9+d.x)>.72){const ey=Y+34+(d.x%7);eR(X+lw+7,ey,2,2,'#ff5a2a',.8);eR(X+lw+12,ey,2,2,'#ff5a2a',.8)}
 if(d.pend&&d.op>.3){eR(X+lw+6,Y+36,2,2,'#ff4a22');eR(X+lw+12,Y+36,2,2,'#ff4a22')}}
function drawElev(fl){const x=sX(fl.elx),y=sY(DBY-49),o=clamp(fl.eo||0,0,1);if(x<-60||x>GW+60)return;const L=elevLeaf(),pw=Math.round(28*(1-o));
 if(o>0){aR(x-28,y,56,98,'#8a7a5e');nR(x-28,y,56,98,0);aR(x-28,y+74,56,3,'#c8c4b8');aR(x-28,y+90,56,8,'#4c4238');light(fl.elx,DBY-40,8,80,[1,.86,.62],1.5*o,{wr:.4});eR(x-12,y+2,24,2,'#ffe9c0',o)}
 if(pw>0){ax.drawImage(L.cv,28-pw,0,pw,98,x-28,y,pw,98);nx.drawImage(L.nv,28-pw,0,pw,98,x-28,y,pw,98);ax.drawImage(L.cv,0,0,pw,98,x+28-pw,y,pw,98);nx.drawImage(L.nv,0,0,pw,98,x+28-pw,y,pw,98);aR(x-28+pw-1,y,1,98,'#1c1d20',.8);aR(x+28-pw,y,1,98,'#d0d4d8',.3)}
 const s7=elevSign(fl,elevOK());text(ex,s7,x+1,y-21,'#ff4426',1,1);text(ex,s7,x+1,y-20,'#ff4426',1,1);light(fl.elx,DBY-58,5,26,[1,.2,.1],.5);const s=fl.er?1:-1;eR(x+s*44-1,y+42,3,3,near&&near.k==='elev'?'#6aff8a':'#ff7a3a',.8)}
const GLOWL={mbox:[[1,.66,.8],1.2,56,14,12],pods:[[1,.62,.2],.6,40,8,8],sac:[[.4,1,.85],.55,44,30,14],dollhouse:[[1,.75,.4],.5,40,18,8],vend:[[.6,.82,1],1.3,64,18,14],tv:[[.5,.7,1],1,62,18,12],lampf:[[1,.72,.42],2,78,28,8],nstand:[[1,.72,.42],1.5,60,17,8],drop:[[1,.62,.26],.9,60,18,14],shroom:[[.3,1,.85],.55,36,10,8],altar:[[.45,1,.45],1.5,70,18,12],copier:[[.4,1,.55],.2,22,22,10],radio:[[1,.7,.3],.3,22,8,8],desk2:[[.5,.75,1],.7,40,20,10],hazb:[[1,.8,.3],.1,14,8,8],stove:[[1,.4,.1],.25,26,12,8],fan:[[1,.6,.25],.4,34,28,8],stall:[[1,.75,.5],.8,60,18,14],minibar_o:[[1,.85,.6],.6,30,8,8],fridge_o:[[.8,.95,1],1.2,46,18,10]};
function glows(list){for(const q of list){let a=1;if(q.k==='tv')a=q.on===0?0:.55+.45*Math.abs(Math.sin(T*13)*Math.sin(T*7.3));if(room&&(q.k==='lampf'||q.k==='nstand'||q.k==='tv'))a*=room.la;if(a<=0)continue;glowProp(q.k,q.x,q.y,q.flip,a);const g=GLOWL[q.k];if(g)light(q.x,q.y-g[3],g[4],g[2],g[0],g[1]*a,{wr:.25,dk:.5})}}
function sign(x,y,s,c,lc,a=1){const X=sX(x),Y=sY(y),w=tw(s,2)+12;if(X<-80||X>GW+80)return;aR(X-w/2-2,Y-2,w+4,18,'#26282a');nR(X-w/2-2,Y-2,w+4,18,0);aR(X-w/2,Y,w,14,'#0a0f0c');eR(X-w/2,Y,w,14,c,.12*a);ex.globalAlpha=a;text(ex,s,X+1,Y+2,c,2,1);ex.globalAlpha=1;light(x,y+5,7,52,lc,1.1*a,{wr:.3,dk:.3})}
const GRNL=[.25,1,.45],REDL=[1,.16,.08];
// ---- characters ----
const ZPAL={},BP={1:'#8fa07c',2:'#6b7a5c',3:'#2c2422',4:'#8a7a62',5:'#4a3a34',6:'#3c4252',7:'#33302f',8:'#1f1e20',10:'#ffd24a',11:'#1c1618',12:'#d9cfae',13:'#5d7f7a',14:'#34373a',15:'#4a5059',18:'#a8322a',20:'#5a3a22',21:'#17181c',23:'#d9a52e',24:'#a4d23c',26:'#8d949e',17:'#7a5433',22:'#e6e0d2',31:'#b9ad93'};
// slot 9 is the dirt on their clothes: the colour of the cloth, only darker
const dirt=(a,b)=>{const p=hex(a),q=hex(b);return'#'+[0,1,2].map(i=>Math.round((p[i]*.6+q[i]*.4)*.6).toString(16).padStart(2,'0')).join('')},zp=(...l)=>l.map(o=>{const p={...BP,...o};if(!p[9])p[9]=dirt(p[4],p[6]);return p});
// clothing sets per building, so the dead look like the people who lived there
const LOOK=[{
 walk:zp({},{4:'#6b7f6a',6:'#5a4a3a',3:'#5a4632'},{4:'#a0603c',6:'#39404c',1:'#9aa386'},{4:'#7c8896',6:'#4a4238',3:'#8a8478'}),
 walkB:zp({4:'#a08a94',6:'#5a4a6a',3:'#5a3a24'},{4:'#b89a5c',6:'#6a4a3a',3:'#2a2220'},{4:'#6a8a86',6:'#46505e',3:'#7a6a58'}),
 run:zp({4:'#6a3a3e',6:'#2e3138',7:'#8a8a86'},{4:'#44566a',6:'#33302e',7:'#a04a3a'}),
 brute:zp({1:'#93a07e',2:'#66735a',4:'#4a3f34',6:'#3b4048',3:'#2a201c'}),crawl:zp({4:'#6a7480'},{4:'#8a6a4a'})},{
 walk:zp({4:'#26262c',5:'#d8d2c4',6:'#1f2026',1:'#a0a496',2:'#74766a',10:'#e8f0ff'},{4:'#5a2630',5:'#e0d8c8',6:'#22222a',1:'#989c90',10:'#e8f0ff'}),
 walkB:zp({4:'#7a2436',6:'#6a1e2e',1:'#a8a89a',3:'#1c1618',10:'#e8f0ff'},{4:'#2c3a5e',6:'#26325a',1:'#a0a296',3:'#8a6a3a',10:'#e8f0ff'}),
 run:zp({4:'#2a2a30',6:'#1e1f24',1:'#9a9c90',7:'#1a1a1c',10:'#e8f0ff'}),brute:zp({1:'#8e8a92',2:'#5e4c5c',6:'#23242c',10:'#e8f0ff'}),crawl:zp({4:'#3a3440',1:'#96988c',10:'#e8f0ff'})},{
 walk:zp({4:'#6f9a90',5:'#5a837a',6:'#5f8a80',1:'#a3ac7c',10:'#c8ff5a'}),walkB:zp({4:'#b8bcae',6:'#8f9488',1:'#a3ac7c',3:'#6a5a40',10:'#c8ff5a'}),
 run:zp({4:'#7a7f3a',6:'#3a3c34',1:'#a8b07a',7:'#c8c4b4',10:'#c8ff5a'}),brute:zp({1:'#93a070',2:'#5e6a40',4:'#4a4a3c',6:'#4a4f44',24:'#a4d23c',10:'#c8ff5a'}),crawl:zp({4:'#6f9a90',1:'#a3ac7c',10:'#c8ff5a'})},{},{
 run:zp({1:'#b4bca6',2:'#76689a',3:'#2e2640',4:'#655684',6:'#343048',7:'#241f34',10:'#ffc04a'},{1:'#a6b8b0',2:'#5a7a86',3:'#28303c',4:'#4a6478',6:'#2c3444',7:'#222836',10:'#ffc04a'}),
 brute:zp({1:'#a89cc0',2:'#6a5890',3:'#2c2440',4:'#4a4060',6:'#3a344c',10:'#ffc04a'}),crawl:zp({1:'#b4bca6',2:'#76689a',4:'#584c74',6:'#3a344c',10:'#ffc04a'}),
 spit:zp({1:'#aebca0',2:'#6a6a8c',6:'#3a3850',24:'#ffb84a',10:'#ffc04a'}),bloat:zp({1:'#a89cc0',2:'#6a5890',6:'#3a344c',24:'#ffb84a'})}];
const LOOKX={haz:zp({1:'#8f9a78',4:'#b39a3a',6:'#a68d34',7:'#25262a',20:'#2b2c30',10:'#d8ffb0'},{1:'#8f9a78',4:'#b9b8a8',6:'#aaa99a',7:'#25262a',20:'#2b2c30',10:'#d8ffb0'},{1:'#8f9a78',4:'#a8602c',6:'#9a5628',7:'#25262a',20:'#2b2c30',10:'#d8ffb0'}),
 spit:zp({1:'#a8a878',2:'#7c7a50',6:'#4a4438'}),bloat:zp({1:'#9aa878',2:'#7a6a5a',6:'#4a4a5a'}),cling:zp({1:'#b09aa0',2:'#7a5a68',6:'#3a3438'}),shade:zp({1:'#34364a',2:'#22232f',10:'#ffffff',11:'#0c0c12',12:'#c8c8d8'}),
 scream:zp({1:'#c0c8b8',2:'#8a9088',3:'#1c1a20',4:'#d8d4c8',5:'#a8a498'}),boss:zp({1:'#8a9474',4:'#a39478',6:'#3e4d68',5:'#b39a56',23:'#bd8f2c',18:'#8f2e26'}),king:zp({1:'#46425a',2:'#2a2838',12:'#b8b0bc',10:'#ffffff',11:'#0c0a12'}),zero:zp({1:'#9ca67c',2:'#84604f',6:'#5a6a68',5:'#7d9a94',3:'#4a4438',24:'#a2c23e'}),
 shld:zp({1:'#96a27c',2:'#6e7a5c',4:'#5a6472',5:'#434b58',6:'#4a4038',7:'#25262a',10:'#ffb03a'},{1:'#96a27c',2:'#6e7a5c',4:'#7a4a3a',5:'#5a342a',6:'#3a4048',7:'#25262a',10:'#ffb03a'},{1:'#8f9a78',2:'#6e7a5c',4:'#6a6a4a',5:'#4e4e36',6:'#46382e',7:'#25262a',10:'#ffb03a'}),
 ghost:zp({1:'#c9d4e0',2:'#93a0b4',3:'#14161e',4:'#dfe6ee',5:'#b4c0d0',9:'#dfe6ee',10:'#ffffff',11:'#0a0c12'}),rat:zp({1:'#b98a80',3:'#4a4038'},{1:'#b98a80',3:'#5a4a3c'}),mouse:zp({4:'#7a93a8'},{4:'#a87a8a'},{4:'#8a9a6a'}),larva:zp({1:'#d8d2ec',2:'#9484c0'}),
 mann:zp({1:'#c9a27a',2:'#a87f58',20:'#5d3f26',10:'#ff6a4a'},{1:'#d8cfc0',2:'#aaa090',20:'#5d5048',10:'#ff6a4a'},{1:'#b48a66',2:'#8a6444',20:'#4a3222',10:'#ff6a4a'}),
 doll:zp({1:'#ece0d4',2:'#b09a8a',3:'#d8b45a',4:'#c86a8a',5:'#8a3f5c',6:'#c86a8a',7:'#2a2024',10:'#7ae0ff',18:'#c23a4a'},{1:'#ece0d4',2:'#b09a8a',3:'#6a3a2a',4:'#6a8ac0',5:'#3f5a8a',6:'#6a8ac0',7:'#2a2024',10:'#7ae0ff',18:'#c23a4a'},{1:'#e4d8cc',2:'#a89282',3:'#2c2428',4:'#7aa870',5:'#4a7a48',6:'#7aa870',7:'#2a2024',10:'#7ae0ff',18:'#c23a4a'}),
 pupp:zp({1:'#e0c8a4',2:'#b8966c',4:'#7a3a9a',5:'#d8b040',6:'#3a2a5a',7:'#a8322a',18:'#d8402e',20:'#7a5433'},{1:'#e0c8a4',2:'#b8966c',4:'#a8322a',5:'#e0d8c0',6:'#2a4a6a',7:'#3a2a24',18:'#d8402e',20:'#7a5433'}),
 teddy:zp({1:'#d2b184',2:'#a88a60',4:'#8a5f3a',5:'#6f4a2c',10:'#ff5a3a',18:'#b8322e'},{1:'#d8c8b8',2:'#a89888',4:'#a8848c',5:'#80606a',10:'#ff5a3a',18:'#3a5a9a'}),
 bteddy:zp({1:'#cfc4b0',2:'#a88a60',4:'#76839c',5:'#566079',6:'#8a5a68',13:'#6b7f6e',10:'#ff5a3a',18:'#a83a4a'}),
 queen:zp({1:'#a884cc',2:'#5c4488',24:'#e07ad0',10:'#7affe8',12:'#efe6c8',11:'#1c1034'}),gold:zp({1:'#e8c860',2:'#b08a2c',3:'#6a4a14',4:'#f0d470',5:'#c89a30',6:'#a87a20',7:'#7a5a18',10:'#ffffff'})};
Object.assign(LOOKX,{husk:zp({1:'#b2c0a8',2:'#7a7a9c',24:'#a87ad0',4:'#5c5476',6:'#3c3a50',10:'#ffc23a',12:'#ece2f4',11:'#1c1230'},{1:'#a8bcb8',2:'#5c7c8c',24:'#6ac8c0',4:'#4a5c70',6:'#343e4e',10:'#ffc23a',12:'#ece2f4',11:'#121c2c'}),
 tent:zp({1:'#a47ccc',2:'#5c4488',24:'#7adcd0',10:'#ffd24a',12:'#f0e6c8',11:'#1c1034'}),egg:zp({1:'#8f70c0',2:'#50407e',24:'#c49aec',10:'#ffc23a',12:'#f0e6c8',11:'#1c1034'}),heart:zp({1:'#9a70c8',2:'#4c3a80',24:'#d88aec',10:'#7affe8',12:'#efe6c8',11:'#141030'})});
const looks=g=>LOOK[SGI][g]||LOOKX[g]||LOOK[0][g];
const zAt=(g,v,pl)=>{if(pl)return[atlas(g,LOOKX[pl][0],pl,FZ),pl];const l=looks(g),i=v%l.length,key=(LOOK[SGI][g]?SGI:'x')+'_'+i;return[atlas(g,l[i],key,FZ),key]};
const EYEC={walk:'#ffb03a',walkB:'#ffb03a',run:'#ff7a2a',brute:'#ff6a2a',crawl:'#ff8a2a',haz:'#d8ffb0',spit:'#d8ff5a',bloat:'#d8ff5a',shade:'#f4f6ff',scream:'#ff5a4a',boss:'#ff5a22',king:'#ffffff',zero:'#e8ff6a',shld:'#ffb03a',ghost:'#d8f0ff',mann:'#ff6a4a',doll:'#7ae0ff',pupp:'#ff6a4a',teddy:'#ff5a3a',bteddy:'#ff5a3a',husk:'#ffc04a',rat:'#ff5a3a',queen:'#7affe8'};
const frIn=(g,n,t)=>{const a=GR[g].an[n];return a[0]+clamp(Math.floor(t*a[1]),0,a[1]-1)},frCy=(g,n,p)=>{const a=GR[g].an[n],k=Math.floor(p*a[1])%a[1];return a[0]+(k<0?k+a[1]:k)};
function zFrame(z){const g=z.g,t=z.t,an=GR[g].an;
 if(z.st==='grab')return frIn(g,'atk',.5+.12*Math.sin(T*22));
 if(z.st==='down')return frIn(g,'die',.999);if(z.st==='rise')return an.rise?frIn(g,'rise',1-z.tm/z.tw):frIn(g,'die',clamp(z.tm/z.tw,0,.999));
 if(z.st==='sink')return frIn(g,'rise',clamp(z.tm/z.tw,0,.999));if(z.slp&&z.st!=='ceil')return(an.sleep||an.idle)[0];if(z.fk&&z.st==='idle')return an.idle[0];
 if(z.st==='open'||z.st==='zzz')return z.st==='open'&&z.tw-z.tm<.25?an.open[0]:an.open[0]+1+Math.floor(z.it*4)%(an.open[1]-1);
 if(z.st==='ceil')return frCy(g,'ceil',z.it*.7);if(z.st==='drop')return frIn(g,'fall',z.tm);
 if(z.fz)return an['f'+z.fz][0];if(z.st==='roar')return an.roar?frCy(g,'roar',z.it*1.6):frIn(g,'wind',.5);if(z.st==='prep')return frCy(g,'prep',z.it*4);if(z.st==='tired')return frCy(g,'tired',z.it*.9);if(z.st==='charge')return frCy(g,'charge',z.ph);
 if(z.st==='scream')return frCy(g,'scream',z.it*3);if(z.st==='spit')return frIn(g,an.spit?'spit':'wind',1-z.tm/z.tw);
 if(z.atk>0)return frIn(g,'atk',1-z.atk/z.atm);if(z.stun>.05&&an.hurt&&!t.boss)return z.stun>.35&&an.blind?frCy(g,'blind',z.it*2):an.hurt[0];
 if(z.st==='wind'&&an.wind)return frIn(g,'wind',1-z.tm/z.tw);
 if(z.mv)return frCy(g,'walk',z.ph);return an.idle?frCy(g,'idle',z.it*.55):an.f0[0]}
function drawZ(z){
 const [at,key]=zAt(z.g,z.v,z.pl),X=sX(z.x)+(z.type==='egg'&&z.st==='wind'?Math.round(Math.sin(T*46)*1.6):0),Y=sY(z.y+z.oy);if(X<-90||X>GW+90)return;const k=zFrame(z),fl=z.face<0;
 if(z.st==='lurk'){if(z.bk<0){eR(X+z.face*4,Y-z.h*2+5,2,2,'#ff6a2a',.9);eR(X+z.face*4+5,Y-z.h*2+5,2,2,'#ff6a2a',.9)}return}
 const hang=z.st==='ceil',pd=hang&&z.g==='pupp'?28:0;
 if(!hang&&!z.pf&&z.type!=='heart'&&z.type!=='queen')shadow(z.type==='ghost'?z.x:z.x,z.t.w*1.9,z.type==='ghost'?.35:z.y<FY-2?.4:1,FY+(z.type==='ghost'?0:z.oy));
 const o={hit:z.flash>0?(z.t.boss?.26:.5):0,sk:z.ln||0};if(z.al!=null)o.al=z.al;if(z.type==='stalk'&&z.g==='brute')o.sx=o.sy=1.35;
 if(pd){const sw=Math.sin(T*1.3+z.x)*2;for(const a of [-7,-2,3,8])for(let i=0;i<pd+8;i++)aR(X+a+sw*i/pd*.5,sY(CEIL)+i,1,1,'#a89c84',.6)}
 const f=put(at,key,k,X,hang?sY(CEIL)+pd+Math.round(at.q.F[k].oy):Y,fl,o);
 if(z.type==='ghost'&&z.al>.1){light(z.x,z.y-16,12,40,[.55,.75,1],.9*z.al,{dk:0,wr:.3})}
 else if(z.type==='heart'){const b=z.st==='open'?1:.4;light(z.x,z.y-17,15,70,[.28,1,.88],(.7+2.4*(z.pu||0)*5)*b+.5,{dk:0,wr:.3})}
 else if(z.type==='queen'){light(z.x+8,z.y-18,18,96,[.34,1,.9],z.st==='open'||z.st==='spit'?2.4+.6*Math.sin(T*9):.7,{dk:0,wr:.25})}
 else if(z.type==='gold')light(z.x,z.y-12,12,36,[1,.8,.3],1.1,{dk:0,wr:.3});
 else if(z.st==='zzz')light(z.x+z.face*6,z.y-20,16,52,[1,.6,.3],1.6,{dk:0,wr:.3});if(!f||!f.e.length||z.st==='ceil')return;
 const c=z.slp||z.fk||z.st==='zzz'?null:EYEC[z.g];if(c&&z.st!=='down'&&z.al>.3){glowOn();for(let i=0;i<f.e.length;i+=2){const ex2=X+(fl?-f.e[i]-1:f.e[i]),ey=Y+f.e[i+1];eR(ex2,ey,2,2,c,z.g==='haz'?.35:.75)}glowOff();if(z.t.boss)light(z.x+z.face*8,z.y-z.h*.85,12,22,[1,.4,.2],.4)}
 if(z.burn>0){light(z.x,z.y-z.h*.5,14,46,[1,.45,.12],1.4+Math.sin(T*31+z.x)*.3);glowOn();for(let i=0;i<7;i++){const q=(T*2.6+i*.37+z.x)%1;eR(X-10+((i*7+z.x*3)%20),Y-z.h*2*(.1+q*.95),3-q*2,5*(1-q)+1,q<.4?'#ffd060':'#ff6a1a',.8*(1-q))}glowOff()}}
const aimI=()=>{const el=P.face>0?-P.a:P.a-Math.PI;return clamp(Math.round((72-el*180/Math.PI)/6),0,24)};
const PSK=[['#c99773','#94664c'],['#b8a07a','#83714f'],['#a0a27c','#6a7350'],['#8aa074','#546a49']],PPAL=[],MEZ=()=>zp({1:'#8aa074',2:'#5a6e4e',3:'#33251d',4:'#6b6749',5:'#454331',6:'#5b4d3b',7:'#463427',8:'#26221f',10:'#ff5a3a'})[0];
const infS=()=>{const q=P.dead?1:1-P.hp/P.mhp;return q<.3?0:q<.55?1:q<.78?2:3};
const pPal=i=>PPAL[i]||(PPAL[i]={...GR.pl.pal,1:PSK[i][0],2:PSK[i][1]}),GPAL={},gPal=(i,g)=>GPAL[i+g]||(GPAL[i+g]={...pPal(i),...GR['pu_'+g].pal});// every gun brings its own colours
function drawTurned(X,Y,fl){const t=P.dt,at=atlas('walk',MEZ(),'me',FZ),an=GR.walk.an;
 let k,sk=0;if(t<1.75)k=frIn('walk','die',clamp(1-(t-1.15)/.6,0,.999));else k=t<2.2?an.wind[0]+(Math.floor(t*9)%3):frCy('walk','idle',t*.8);
 if(!P.gr){P.gr=1;S.rise()}if(t>1.75&&P.gr<2){P.gr=2;S.roar();S.groan();shake(7)}
 shadow(P.x,22,.9);const f=put(at,'me',k,X,Y,fl,{sk});if(t>1.6){glowOn();for(let i=0;i<f.e.length;i+=2)eR(X+(fl?-f.e[i]-1:f.e[i]),Y+f.e[i+1],2,2,'#ff5a3a',.9);glowOff()}light(P.x,P.y-16,14,60,[.5,1,.3],1.1,{dk:0,wr:.3})}
function drawP(){
 const is=infS(),pk2='p'+is,pal=pPal(is);light(P.x-P.face*7,P.y-31,3,44,[.62,.74,1],1.15,{dk:.15});const X=sX(P.x),Y=sY(P.y),fl=P.face<0,pl=atlas('pl',pal,pk2,FPL),an=GR.pl.an;
 if(P.dead){if(P.dt>1.15){drawTurned(X,Y,fl);return}const pd=atlas('pd',pal,pk2,FPL),tw=P.dt>.8?Math.round(Math.sin(T*70)*1.5):0;shadow(P.x,24,.8);put(pd,pk2,frIn('pd','die',P.dt/.75),X+tw,Y,fl);if(P.dt>.75)light(P.x,P.y-6,12,46,[.5,1,.3],(P.dt-.75)*3,{dk:0});return}
 if(!pitAt(P.x,3))shadow(P.x,P.onG?20:14,P.onG?1:.5);
 let k,o={hit:P.hf>0?.4:0};
 if(P.tn>0&&P.onG)k=an.turn[0]+(P.tn>.06?1:0);
 else if(!P.onG)k=P.vy<30?an.jump[0]:an.fall[0];
 else if(P.ld>0&&!P.mv)k=an.land[0]+(P.ld>.07?0:1);
 else if(P.mv)k=frCy('pl',P.mv<0?'back':'run',P.leg);
 else k=an.idle[0];
 const f=put(pl,pk2,k,X,Y,fl,o);const hip=GR.pl.hip[k],br=P.mv||!P.onG?0:Math.sin(P.it*2.1)>.2?1:0,up=atlas('pu_'+P.g,gPal(is,P.g),pk2,FPL),ua=GR['pu_'+P.g].an;
 let u;if(P.tn>0)u=ua.turn[0]+(P.tn>.06?1:0);else if(P.rl>0){const t=1-P.rl/P.rlMax;u=ua.rel[0]+(t<.18?0:t<.45?1:t<.75?2:3)}else u=ua.aim[0]+aimI();
 const rc=P.rec>.05?Math.round(P.rec*(G().th?3:2)):0,ux=X-Math.round(Math.cos(P.a)*rc),uy=Y-Math.round(hip)+br+(P.rec>.5?0:0);
 put(up,pk2,u,ux,uy,fl,{...o,sk:P.lean||0});
 if(is===3&&Math.random()<.04)PT.push({x:P.x+rnd(-3,3),y:P.y-rnd(14,26),vx:rnd(-4,4),vy:rnd(-12,-4),life:.9,c:'#8ab05a',a:.5,s:2});
 if(P.g==='flamer'){const mx=sX(P.x+Math.cos(P.a)*G().mz),my=sY(P.y-16+Math.sin(P.a)*G().mz);glowOn();eR(mx,my,2,2,Math.random()<.6?'#5a8aff':'#ffb040');glowOff()}}
function drawNPC(id,x,anim,phase,fl){const at=atlas(id,GR[id].pal,'n',FPL);shadow(x,22);put(at,'n',frCy(id,anim,phase),sX(x),sY(FY-1),fl)}
function line2(g,x0,y0,x1,y1,w){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))||1;for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),w,w)}
