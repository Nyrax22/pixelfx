// ================= HUD & menus: text sits in the black bars, the strip stays clean =================
const uX=x=>((x-cam.x-VW/2)*RS-GX.fx)/RS*WS*GX.zoom/US+DW/US/2,uY=y=>(STY+GX.py+(y-SH/2)*WS*GX.zoom)/US;
let sT=30,sB=140;// top and bottom edge of the strip in HUD pixels (without camera zoom)
const RED='#e2372c',WHT2='#ece9e0',GRY='#8d9096',ORG='#ff9d2e',GRNC='#58d068',GLD='#ffd76a';
function btn(x,y,w,h,label,fn,o={}){
 x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);const hov=!touchUI&&inR(mouse,{x,y,w,h}),dis=!!o.dis;
 btns.push({x,y,w,h,fn,dis,lb:label,ad:o.ad});
 const bg=dis?'#131417':o.pri?(hov?'#c42f26':'#9a1f1a'):o.gold?(hov?'#8f6a16':'#6b4e10'):o.grn?(hov?'#3f8f42':'#2c6b30'):(hov?'#2c2f36':'#191b20');
 if(HR>1)slabP(x,y,w,h,dis?'#1d1f24':o.pri?(hov?'#d23a2c':'#a5241b'):o.gold?(hov?'#b98a22':'#8a6516'):o.grn?(hov?'#469a4a':'#2f7435'):hov?'#4c5563':'#343b46',0,h>=14&&w>=40&&!dis);
 else{R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,bg);R(x+1,y+1,w-2,1,'rgba(255,255,255,.16)');R(x+1,y+h-2,w-2,1,'rgba(0,0,0,.35)')}
 const k=o.k||1,ad=o.ad&&pk()?17:0;T7(label,x+w/2+ad/2,y+(h-7*k)/2,dis?'#55585e':WHT2,1,k);if(ad)vidI(x+w/2-(tw7(label,k)+ad)/2,y+(h-10)/2);
}
// menu buttons are at least 30 px high under a finger, however small the HUD pixels are
const mH=(h=16)=>touchUI?Math.max(h,Math.min(25,Math.round(30*DPR/US))):h;
// every button that plays an advert carries this sign: a clapperboard with a play arrow
ICO.clap=['.wwkkwwkkwwk.','wwkkwwkkwwkkw','kkkkkkkkkkkkk','wwwwwwwwwwwww','wrrrwrrrrrrrw','wrrrwwrrrrrrw','wrrrwwwrrrrrw','wrrrwwrrrrrrw','wrrrwrrrrrrrw','wwwwwwwwwwwww'];
function vidI(x,y){x=Math.round(x);y=Math.round(y);if(HR>1)return picF('b_clap',x-2,y-2.5,17,15,0,0,1);R(x-1,y-1,15,12,'#000');icon(bx,'clap',x,y,1)}
function panel(x,y,w,h){x=Math.round(x);y=Math.round(y);if(HR>1)return slabP(x,y,w,h,'#2e333c',1,w>70&&h>50);R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,'#1b1d22');R(x+2,y+2,w-4,h-4,'#0b0c0f')}
const dim=(a=.6)=>R(0,0,UW,UH,`rgba(0,0,0,${a})`);
// a key cap: outlined box with a letter
function key(s,x,y,c=WHT2,on=1){const w=Math.max(11,tw7(s)+6);x=Math.round(x);y=Math.round(y);if(HR>1){slabP(x,y,w,11,'#3a4049',2);if(on)T7(s,x+w/2,y+2,c,1,1);return w}R(x,y,w,11,'rgba(0,0,0,.75)');R(x+1,y,w-2,1,c);R(x+1,y+10,w-2,1,c);R(x,y+1,1,9,c);R(x+w-1,y+1,1,9,c);if(on)T7(s,x+w/2+.5,y+2,c,1,1,null);return w}
// ---- the baked pictures in menus: outlined so dark guns stay readable, or only their shape ----
const PICS=new Map();
function picC(n,m){const k=n+'|'+m;let c=PICS.get(k);if(c)return c;const f=pf(n),w=f.w+2,h=f.h+2,s=mk(w,h),q=s.getContext('2d');c=mk(w,h);const g=c.getContext('2d');
 q.drawImage(PAT.A[0],f.x,f.y,f.w,f.h,1,1,f.w,f.h);q.globalCompositeOperation='source-in';q.fillStyle=m===1?'#565c68':m===2?'#fff':m===3?'#000':'#0a0b0d';q.fillRect(0,0,w,h);
 if(m!==1&&m!==3){for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])g.drawImage(s,a,b);g.drawImage(PAT.A[0],f.x,f.y,f.w,f.h,1,1,f.w,f.h)}else g.drawImage(s,0,0);
 PICS.set(k,c);return c}
function pic(n,cx,cy,k=1,m=0,a=1){const c=picC(n,m),w=Math.round(c.width*k),h=Math.round(c.height*k),q=bx.globalAlpha;if(a<1)bx.globalAlpha=q*a;bx.drawImage(c,Math.round(cx-w/2),Math.round(cy-h/2),w,h);if(a<1)bx.globalAlpha=q;return w}
// the largest baked size of a picture that fits into w x h, its dark outline included, and that picture in the middle of its frame, m clear of the edge
const fitN=(n,w,h)=>{let r=n;for(let i=0;i<13;i++){const f=pf(i?n+i:n);if(!f)break;r=i?n+i:n;if(f.w+2<=w&&f.h+2<=h)break}return r};
const picIn=(n,x,y,w,h,m=3,o=0,a=1)=>{if(HR>1)return picF(n,x,y,w,h,m,o,a);const q=fitN(n,w-m*2,h-m*2);if(!o){const c=picC(q,3),X=Math.round(x+w/2-c.width/2),Y=Math.round(y+h/2-c.height/2),r=Math.round(x+w)-1,b=Math.round(y+h)-1,g=bx.globalAlpha;bx.globalAlpha=g*a*.38;for(const e of h>30?[3,2]:[2]){const W=Math.min(c.width,r-X-e+1),H=Math.min(c.height,b-Y-e);if(W>0&&H>0)bx.drawImage(c,0,0,W,H,X+e-1,Y+e,W,H)}bx.globalAlpha=g}return pic(q,x+w/2,y+h/2,1,o,a)};
// the same on the fine canvas of the menus: the smallest dots with which a baked size still fills the frame
const FTC=new Map();
function fitF(n,w,h){const k=n+'|'+w+'|'+h+'|'+HR;let q=FTC.get(k);if(q)return q;for(let m=HQ;;m++){const W=w*HR/m,H=h*HR/m,b=m>=HR?n:fitN(n,W,H),f=pf(b);if(m>=HR){q=[fitN(n,W,H),m];break}if(f.w+2<=W&&f.h+2<=H&&Math.max((f.w+2)/W,(f.h+2)/H)>.8){q=[b,m];break}}if(FTC.size>400)FTC.clear();FTC.set(k,q);return q}
function picF(n,x,y,w,h,m,o,a){const [q,k]=fitF(n,w-m*2,h-m*2),c=picC(q,o),u=k/HR,W=c.width*u,H=c.height*u,X=snapU(x+w/2-W/2),Y=snapU(y+h/2-H/2),g=bx.globalAlpha;
 if(!o){const s=picC(q,3),r=x+w-1,b=y+h-1;bx.globalAlpha=g*a*.36;for(const e of h>30?[2.6,1.7]:[1.5]){const p=Math.min(W,r-X-e*.7),t=Math.min(H,b-Y-e);if(p>0&&t>0)bx.drawImage(s,0,0,p/u,t/u,X+e*.7,Y+e,p,t)}}
 bx.globalAlpha=g*a;bx.drawImage(c,X,Y,W,H);bx.globalAlpha=g;return W}
// the tube of a sample in its four sizes: 0 beside large numbers, 1 beside small ones, 2 tiny, 3 the big one
const vial=(x,y,s=0,a=1)=>{if(HR>1){const [w,h]=[[14,24],[9,14],[8,11],[17,29]][s];return picF('b_vial',x-w/2,y-h/2,w,h,0,0,a)}return pic(['m_vial','m_vial1','m_vial2','b_vial4'][s],x,y,1,0,a)};
// a lit tray behind a picture
// (a lamp hangs over it): scratched tin with rivets, planks for the brown ones, sacking for the green ones. Painted once per size
const TRY=new Map();
function tray(x,y,w,h,c='#4a515d',d='#2a2f37'){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);const k=HR+'|'+w+'|'+h+c+d;let q=TRY.get(k);if(!q){if(TRY.size>90)TRY.clear();TRY.set(k,q=HR>1?trayF(w,h,c,d):trayC(w,h,c,d))}bx.drawImage(q,x,y,w,h)}
function trayC(w,h,c,d){const q=mk(w,h),g=q.getContext('2d'),im=g.createImageData(w,h),D=im.data,A=hex(c),B=hex(d),wood=A[0]>A[2]+16,sack=!wood&&A[1]>A[0]+10,ph=h>44?11:h>26?9:7,sd=w*7+h*13;
 for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const i=(Y*w+X)*4,e=Math.min(X,Y,w-1-X,h-1-Y);D[i+3]=255;if(!e){D[i]=8;D[i+1]=9;D[i+2]=11;continue}
  const u=(X-w/2)/(w*.6),v=(Y+h*.1)/(h*1.12),t=clamp(1.06-Math.sqrt(u*u*.8+v*v),0,1);let m=1;
  if(wood){const p=Math.floor((Y+3)/ph),r=(Y+3)%ph;m=.8+nn(NHH,X+p*61+sd,(Y+p*29)*2)*.42;if(!r)m*=.45;else if(r===1)m*=1.16;const s=(p*47+sd)%(w-8)+4;if(Math.abs(X-s)<1&&r)m*=.6}
  else if(sack)m=.84+((X+Y)&1)*.07+(Y&1)*.05+(nn(NC,X*3+sd,Y*3)-.5)*.42;
  else{m=.86+(nn(NHH,X*2+sd,Y*5)-.5)*.3+(nn(NC,X*4,Y*4+sd)-.5)*.3;const s=nn(NVV,(X*2+Y*3+sd)&255,Y*2);if(s>.88)m*=1.18}
  if(e===1)m*=Y===1?1.5:Y===h-2?.55:.8;const f=.34+.98*t;for(let j=0;j<3;j++)D[i+j]=clamp((B[j]+(A[j]-B[j])*Math.min(1,t*1.5))*m*f*[1.12,1.0,.84][j],0,255)}
 g.putImageData(im,0,0);if(!wood&&!sack&&w>30&&h>17)for(const [X,Y] of [[3,3],[w-5,3],[3,h-5],[w-5,h-5]]){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(X,Y,2,2);g.fillStyle='rgba(220,226,235,.4)';g.fillRect(X,Y,1,1)}return q}
const MXC=new Map();
function mixC(a,b,t){t=Math.round(t*16)/16;const k=a+b+t;let v=MXC.get(k);if(v)return v;const p=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),A=p(a),B=p(b);v='rgb('+A.map((q,i)=>Math.round(q+(B[i]-q)*t)).join()+')';MXC.set(k,v);return v}
// rounded boxes and discs made of whole pixels
function rbox(x,y,w,h,fill,line){bx.fillStyle=line;bx.fillRect(x+3,y,w-6,h);bx.fillRect(x+1,y+1,w-2,h-2);bx.fillRect(x,y+3,w,h-6);bx.clearRect(x+2,y+2,w-4,h-4);bx.clearRect(x+3,y+1,w-6,h-2);bx.clearRect(x+1,y+3,w-2,h-6);bx.fillStyle=fill;bx.fillRect(x+3,y+1,w-6,1);bx.fillRect(x+2,y+2,w-4,1);bx.fillRect(x+1,y+3,w-2,h-6);bx.fillRect(x+2,y+h-3,w-4,1);bx.fillRect(x+3,y+h-2,w-6,1)}
const PXC=new Map();
function pxC(cx,cy,r,fill,line){const k=r+fill+line;let c=PXC.get(k);if(!c){const d=r*2+1;c=mk(d,d);const g=c.getContext('2d');for(let y=0;y<d;y++)for(let x=0;x<d;x++){const q=Math.hypot(x-r,y-r);if(q>r+.2)continue;g.fillStyle=q>r-1.6?line:fill;g.fillRect(x,y,1,1)}if(PXC.size>60)PXC.clear();PXC.set(k,c)}bx.drawImage(c,Math.round(cx-r),Math.round(cy-r))}

const ammoTxt=()=>{const o=P.own[P.g];return o.m+' / '+(infG(P.g)?'--':o.r)};
const ammoCol=()=>{const o=P.own[P.g],mag=magOf(P.g);return o.m===0?'#ff5a4a':o.m<=Math.ceil(mag*.25)?'#ffab5a':WHT2};
const PLAYS=new Set(['play','stairs','busy','ride']);
// ---- what a gun can do, in words and bars (bag, shop, armory and the card for a new gun) ----
const gDmg=g=>Math.round(GUNS[g].dmg*10*dmgMul());
// how loud: a little loudspeaker with up to five bars, on every picture of a gun
const LDN=['SILENT','QUIET','MEDIUM','LOUD','VERY LOUD','DEAFENING'],LDC=['#7ac05a','#7ac05a','#d8c84a','#ffb03a','#ff7a3a','#ff4a34'],LDW={3:'- NOW AND THEN ONE COMES TO LOOK',4:'- EVERY FEW SHOTS ONE COMES TO LOOK',5:'- EVERY ZOMBIE ON THE FLOOR HEARS IT'};
function loudI(x,y,g,on=1){const l=GUNS[g].lv,c=on?LDC[l]:'#6a7080';x=Math.round(x);y=Math.round(y);R(x-2,y-2,27,11,'rgba(6,7,9,.72)');R(x,y+2,2,3,c);R(x+2,y+1,1,5,c);R(x+3,y,1,7,c);for(let i=0;i<5;i++)R(x+7+i*3,y+4-i,2,3+i,i<l?c:'#363a42')}
function gStat(g){const q=GUNS[g],fl=q.ty==='flame',gl=q.ty==='gl';return[
 ['DAMAGE',fl?'BURNS':gDmg(g)+(q.pel>1?' X '+q.pel:''),clamp(Math.sqrt((fl?3.4:q.dmg*q.pel)/16),.1,1),'#ff6a4a'],
 ['FIRE RATE',fl?'STREAM':q.rate.toFixed(1)+' / S',fl?1:clamp(Math.sqrt(q.rate/13),.1,1),'#ffb84a'],
 ['RANGE',gl?'LOBBED':q.rng>400?'VERY LONG':q.rng>310?'LONG':q.rng>200?'MEDIUM':'SHORT',gl?.62:clamp(q.rng/460,.15,1),'#7ac8e8'],
 ['MAGAZINE',String(magOf(g)),clamp(Math.sqrt(q.mag/120),.1,1),'#d8c070'],
 ['NOISE',LDN[q.lv],clamp(q.lv/5,.06,1),LDC[q.lv]]]}
function statBar(x,y,w,v,c,h=5){x=Math.round(x);y=Math.round(y);w=Math.round(w);if(HR>1)return barF(x,y,w,v,c,h);R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,'#24272e');R(x+1,y+1,Math.max(1,Math.round((w-2)*v)),h-2,c);R(x+1,y+1,Math.max(1,Math.round((w-2)*v)),1,'rgba(255,255,255,.3)')}

function gadget(){// one line per building: the thing you have to look after
 const o='  '+run.obj+' / '+run.objT;
 if(SGI===0)return['RESCUED :'+o,GRNC];
 if(SGI===1)return cur.type==='shop'?['POWER : SAFE',GRNC]:cur.pw?['POWER : ON'+o,GLD]:['POWER : OFF'+o,'#7f96d8'];
 if(SGI===3){if(cur.type==='shop')return['MUSIC BOXES :'+o,'#ffb0dc'];if(cur.type==='boss')return['BOXES READY : '+cur.inter.filter(i=>i.k==='mbox'&&!(i.cd>0)).length+' / 3','#ffb0dc'];const l=cur.lul||0;return l>0?['LULLABY : '+Math.ceil(l)+' SEC'+o,l<6?(Math.sin(T*12)>0?'#ff6a9a':'#ffd0ea'):'#ffb0dc']:['TOYS ARE AWAKE'+o,'#ff6a9a']}
 if(SGI===4){const n=cur.hts?Z.filter(z=>!z.dead&&z.type==='heart').length:0;return n?['CORES '+n+'   EGGS '+run.obj+' / '+run.objT,'#ff8a6a']:['EGG CLUTCHES :'+o,'#ffb08a']}
 const g=cur.gas;if(!g||g.off)return['AIR : CLEAN'+o,GRNC];
 if(!g.on)return['GAS IN '+Math.max(0,Math.ceil(g.wait-g.t))+' S','#b8d44a'];
 const m=Math.round((cur.er?P.x-g.x:g.x-P.x)/8);return m<0?[Math.sin(T*14)>0?'GAS : GET OUT!':'','#ff5a4a']:['GAS : '+m+' M',m<9?'#ffab3a':'#b8d44a']}
function objective(){const ev=cur.ev;
 if(room){const e=room.ev;if(room.ob){const q=room.ob(room,e);if(q)return q}if(e.k==='trap')return['SURVIVE',RED];if(e.k==='rw'&&e.st===1)return['WAVE '+Math.max(1,e.w)+' / '+e.n+'  DOOR LOCKED',RED];
  if(room.bear&&!room.bear.done&&room.bear.p>0)return['DON\'T LOOK AWAY FROM IT','#ff8a6a'];if(room.shut)return['THE DOOR IS LOCKED',RED];
  if(room.k==='safe'&&room.inter.some(i=>i.k==='safe'&&i.on&&!i.used))return['CRACKING '+Math.round(room.inter.find(i=>i.k==='safe').p*100)+'%',GLD];if(e.air!=null)return e.air>0?['AIR '+Math.ceil(e.air)+' S','#b8d44a']:['NO AIR!',RED];{const p=cur.pu;if(p&&p.on&&!p.st&&p.t<=0)return['THEY FOUND YOU! GET OUT!',Math.sin(T*10)>0?'#ff6a5a':RED]}return room.sx?[SEC[room.sx].n,SEC[room.sx].cs]:['HOME '+room.d.num,GRY]}
 {const q=objRush();if(q)return q}
 if(cur.hd)return['HORDE! THE EXIT IS BLOCKED',Math.sin(T*10)>0?'#ff6a5a':RED];
 if(locked())return[(cur.type==='arm'?'ALARM  ':'LOCKDOWN  ')+Math.min(ev.k,ev.n)+' / '+ev.n,RED];
 if(cur.type==='wave'&&ev.st==='on')return[ev.br>0?(ev.w?'NEXT WAVE IN '+Math.ceil(ev.br):'THEY ARE COMING'):'WAVE '+ev.w+' / '+ev.n,ev.br>0?'#ffab3a':RED];
 if(cur.type==='chase'&&ev.st==='on')return['RUN FOR THE STAIRS',Math.sin(T*10)>0?'#ff6a5a':RED];
 if(cur.type==='quiet'&&!ev.up)return['DONT WAKE THEM','#9ac0ff'];
 if(cur.type==='surv'&&ev.st==='on')return['PROTECT THE SURVIVOR','#ffab3a'];
 if(cur.type==='fire'&&!ev.out)return['ESCAPE THE FIRE','#ff8a3a'];
 if(cur.type==='boss')return ev.done?['EXIT IS OPEN',GRNC]:!ev.aw?['GET TO THE EXIT',GRY]:[['MAKE HIM RUN INTO THE WALL','#ffab3a'],['FIGHT IT IN THE LIGHT','#ffe9a0'],['SHOOT THE RED TANKS','#ff8a6a'],['WIND UP A MUSIC BOX','#ffb0dc'],['SHOOT THE OPEN FLOWER','#ffb08a']][SGI];
 if(cur.hts&&cur.hts.length&&!cur.htD)return['FIND THE CORE TO OPEN THE EXIT','#ff8a6a'];
 if(cur.type==='shop')return null;const n=run.plan[run.f-1];if(n==='shop')return['NEXT FLOOR : TRADER',GRNC];if(n==='boss')return['NEXT FLOOR : LOBBY',RED];
 return EVN[cur.type]&&!cur.clr?[EVN[cur.type],GRY]:null}

// ---- infection: the bar fills up, and at 100% you are one of them. The dim part is still spreading ----
const infC=()=>{const q=infP();return q<40?'#c3d64a':q<70?'#ffab3a':Math.sin(T*10)>0?'#ff7a5a':'#d8322a'};
function infBar(x,y,w,h){const q=infP()/100,fv=clamp(P.fv/P.mhp,0,1-q),W=w-2,a=Math.round(W*q),b=Math.round(W*(q+fv));
 R(x,y,w,h,'#000');R(x+1,y+1,W,h-2,'#1d2217');if(b>a)R(x+1+a,y+1,b-a,h-2,Math.sin(T*14)>0?'#8a9a34':'#566324');
 R(x+1,y+1,a,h-2,infC());if(a)R(x+1,y+1,a,1,'rgba(255,255,255,.35)');for(const t of [.25,.5,.75])R(x+1+Math.round(W*t),y+1,1,h-2,'rgba(0,0,0,.6)')}
// ---- how loud you are: full means a horde ----
// (the dim part is what the next shot of the gun in your hands will add)
function noiseBar(x,y,w,h){const q=run.nz,n=Math.floor(w/4),on=Math.round(n*q),hot=q>.68,nx=G().lv>2&&P.rl<=0?Math.round(n*Math.min(1,q+G().nz*shotK())):on;
 for(let i=0;i<n;i++){const k=2+Math.round((h-2)*i/(n-1)),c=i<on?(i/n>.68?(hot&&Math.sin(T*18)>0?'#ff8a5a':'#ff4a34'):i/n>.4?'#ffc23a':'#7ac05a'):i<nx?(i/n>.68?'#8a3428':i/n>.4?'#7a6230':'#43603a'):'#2b2e35';R(x+i*4,y+h-k,3,k,c)}}
const speaker=(x,y,c)=>{R(x,y+2,2,3,c);R(x+2,y+1,1,5,c);R(x+3,y,1,7,c);R(x+5,y+2,1,3,c);R(x+7,y+1,1,5,c)};

function drawHUD(){
 const NARW=!PORT&&UW<400,ev=cur.ev,al=aliveN(),tot=(cur.zk||0)+al+(cur.res||0),tch=touchUI;
 // top centre
 const rd=state==='ride'&&RIDE,zn=[al+(cur.res||0),tot],side=tch&&!PORT,x0=side?tw7('INFECTION '+infP()+'%')+23:4,x1=side?UW-(NARW?126:136+tw7('$ '+run.cash)):UW-4;
 let s=rd?rd.to>rd.from?'GOING UP':'GOING DOWN':run.f+'F'+(room?'':cur.type==='shop'?'  SAFE ROOM':cur.type==='boss'?'  '+(ev.done?'LOBBY':SG.bn):'  ZOMBIES : '+zn.join(' / '));
 // between the bars and the money on a phone: shorter words when it gets tight
 if(tw7(s)>x1-x0&&s.includes('ZOMBIES'))for(const q of[run.f+'F  ZOMBIES '+zn.join('/'),run.f+'F  '+zn.join(' / ')]){s=q;if(tw7(q)<=x1-x0)break}
 const cx=side?Math.round(Math.max(x0+tw7(s)/2,Math.min(UW/2,x1-tw7(s)/2))):UW/2;
 const ty=PORT?8:tch?5:Math.max(5,sT-26);T7(s,cx,ty,rd?GRY:cur.type==='shop'||cur.clr?GRNC:RED,1);
 const b=room?null:ev.boss;let oy=ty+11;
 if(!rd&&b&&!b.dead&&b.st!=='idle'){const w=Math.round(Math.min(clamp(UW*.4,100,170),x1-x0)),x=Math.round(side?clamp(cx-w/2,x0,x1-w):cx-w/2),y=ty+(PORT?9:10);R(x-1,y-1,w+2,5,'#2a0c0a');R(x,y,w,3,'#160504');R(x,y,Math.round(w*Math.max(0,b.hp)/b.mhp),3,b.type==='king'&&!b.lit||bossShut(b)?'#7a6a80':RED);oy+=PORT?3:6}
 if(!rd&&(oy<sT-4||PORT||tch)){const o=objective();if(o)text(bx,o[0],cx,oy,o[1],1,1,'#000')}
 const g=gadget(),q=infP(),ic=infC(),hs='INFECTION '+q+'%',o=P.own[P.g],mg=magOf(P.g),gx=P.rl>0;
 if(!tch){
  // left: infection, what this building wants, torches and cures
  const sm=UW<408,sh=(UW-320)/2;// a small window: smaller pictures and a lower gun box, so that nothing lies on top of anything
  const y0=Math.round(sB+7),y1=y0+Math.max(12,Math.min(16,(UH-sB)*.26|0));if(sm)text(bx,g[0],8,y0+1,g[1],1,0,'#000');else T7(g[0],8,y0,g[1]);icon(bx,'virus',8,y1-1,1);T7(hs,20,y1,q>=70?ic:WHT2);infBar(8,y1+11,sm?84:116,9);
  const im=Math.round((sB+UH)/2);(sm?[['F',fitN('b_torch',18,32),P.fl,109+sh,10],['C',fitN('b_med',24,22),P.med,144+sh,13],['',fitN('b_axe',22,26),P.ax,181+sh,12]]:[['F','m_torch',P.fl,146,12],['C','m_med',P.med,190,20],['','m_axe',P.ax,238,15]]).forEach(([k,n,c,x,o])=>{pic(n,x,im,1,0,c?1:.3);const kx=Math.round(x+o);if(k)key(k,kx,im-13,c?WHT2:'#5c5f66');T7('X'+c,kx+1,im+(k?3:-3),c?WHT2:'#ff6a5a')});
  // right: the gun in your hands; click it to open the bag
  const w=sm?104:126,h=Math.min(sm?34:44,UH-sB-8),x=UW-8-w,y=Math.round(sB+(UH-sB-h)/2),hv=mouse.in&&inR(mouse,{x,y,w,h});if(state==='play')btns.push({x,y,w,h,fn:openBag,dis:false});
  R(x,y,w,h,hv?'#4a4f5a':'#22252b');R(x+1,y+1,w-2,h-2,'#0e1013');tray(x+3,y+3,52,20,'#8791a3','#4c5462');pic('g_'+P.g,x+29,y+13);
  const rs=infG(P.g)?sm?'':'/ --':(sm?'/':'/ ')+o.r,rw=rs?tw7(rs):-2,ky=y+(sm?14:h-19);if(rs)T7(rs,x+w-5,y+(sm?4:13),GRY,2);T7(gx?'...':String(o.m),x+w-(sm?7:9)-rw,y+(sm?4:6),gx?GLD:ammoCol(),2,sm?1:2);
  if(!sm)T7(G().n,x+4,y+h-17,WHT2);key('B',x+w-16,ky,GRY);key('R',x+w-30,ky,lowMag()?GLD:GRY);const bw=w-8;R(x+4,y+h-6,bw,3,'#24262b');R(x+4,y+h-6,Math.round(bw*(gx?1-P.rl/P.rlMax:o.m/mg)),3,gx?GLD:'#a8aeb6');
  // top: noise on the left, money on the right
  const ny=Math.max(4,Math.round(sT/2-9));speaker(8,ny,run.nz>.68?'#ff6a4a':GRY);T7(run.nz>.68?'TOO LOUD!':'NOISE',19,ny,run.nz>.68?'#ff6a4a':GRY);noiseBar(8,ny+10,104,9);
  T7('$ '+run.cash,UW-28,ny,ORG,2,2);if(run.cgT>0){bx.globalAlpha=Math.min(1,run.cgT*3);T7('+'+run.cg,UW-36-tw7('$ '+run.cash,2),ny+4,'#ffd9a0',2);bx.globalAlpha=1}
  // the neighbouring guns on the right edge, with their number keys
  const own=GO.filter(id=>P.own[id]),ci=own.indexOf(P.g),a=clamp(ci-1,0,Math.max(0,own.length-3)),vis=own.slice(a,a+3),my=Math.round((sT+sB)/2);
  if(own.length>1)vis.forEach((id,i)=>{const y=my-30+i*20,on=id===P.g;key(String(GO.indexOf(id)+1),UW-18,y,on?WHT2:'#6a6d74');pic('g_'+id,UW-20-pf('g_'+id).w/2-2,y+5,1,0,on?1:.45)});
 }else{
  const x0=6,y0=PORT?30:4,bw=PORT?88:94;icon(bx,'virus',x0,y0-1,1);T7(hs,x0+11,y0,q>=70?ic:WHT2);infBar(x0,y0+9,bw,7);speaker(x0,y0+19,run.nz>.68?'#ff6a4a':GRY);noiseBar(x0+11,y0+17,bw-12,PORT?9:6);
  const gy=PORT?Math.round(Math.min(sT-10,71)):Math.max(33,Math.round(sT)+3);if(PORT)T7(g[0],x0,gy,g[1]);else{R(x0-2,gy-2,tw(g[0])+4,9,'rgba(6,7,9,.9)');text(bx,g[0],x0,gy,g[1],1,0,'#000')}
  // gun, ammo, money; tapping the gun opens the bag
  const w=PORT?92:98,h=PORT?36:clamp(Math.floor(sT)-2,23,27),th=PORT?20:h-7,x=UW-(PORT?6:24)-w,y=PORT?28:2;if(state==='play')btns.push({x:x-3,y:y-3,w:w+4,h:h+5,fn:openBag,dis:false});rbox(x,y,w,h,'rgba(24,26,32,.95)','#6a707c');tray(x+2,y+2,PORT?54:50,th,'#8791a3','#4c5462');
  {const f=pf('g_'+P.g);pic((f.h+2<=th?'g_':'n_')+P.g,x+(PORT?29:27),y+2+th/2)}// the low plate of a phone held sideways takes the small picture
  T7(gx?'...':String(o.m),x+w-5-(infG(P.g)||PORT?0:tw7('/'+o.r)+3),y+4,gx?GLD:ammoCol(),2);if(!infG(P.g))T7('/'+o.r,x+w-5,y+(PORT?14:4),GRY,2);
  text(bx,PORT?G().n:'BAG',PORT?x+5:x+w-6,y+h-8,PORT?WHT2:'#c8ccd4',1,PORT?0:2);if(PORT)text(bx,'BAG',x+w-5,y+h-8,GLD,1,2);if(!PORT){R(x+3,y+h-4,48,2,'#24262b');R(x+3,y+h-4,Math.round(48*(gx?1-P.rl/P.rlMax:o.m/mg)),2,gx?GLD:'#a8aeb6')}
  T7('$ '+run.cash,PORT||NARW?UW-7:x-6,PORT?gy:NARW?Math.max(h+6,Math.min(sT+3,h+10)):5,ORG,2);
 }
 // pause
 const pz=tch?20:16,px=UW-pz,py=PORT?5:tch?5:Math.max(4,Math.round(sT/2-9));btns.push({x:px-2,y:py-5,w:pz+2,h:tch?24:18,fn:pause,dis:false});R(px+(pz>>1)-3,py,2,9,'#c8ccd2');R(px+(pz>>1)+2,py,2,9,'#c8ccd2');
 if(!tch&&UW>330&&run.t<16&&run.f===TOP&&!run.kit&&state==='play'&&!newG){bx.globalAlpha=clamp(16-run.t,0,1);const l=useMouse?[['A','D'],'MOVE',['W'],'JUMP',['R'],'RELOAD',['E'],'USE',['B'],'BAG']:[['A','D'],'MOVE',['W'],'JUMP',['J'],'SHOOT',['I','K'],'AIM',['R'],'RELOAD',['E'],'USE'];let w=0;for(const q of l)w+=Array.isArray(q)?q.length*13:tw(q)+9;let x=Math.round(cx-w/2);R(x-5,sB-18,w+4,17,'rgba(0,0,0,.6)');for(const q of l)if(Array.isArray(q))for(const k of q){key(k,x,sB-15,WHT2);x+=13}else{text(bx,q,x+1,sB-12,'#d8d5cc',1,0,'#000');x+=tw(q)+9}bx.globalAlpha=1}
}
const bossShut=b=>b.type==='bteddy'&&b.st!=='zzz'&&b.st!=='tired'||b.type==='queen'&&b.st!=='open'&&b.st!=='spit'||b.type==='boss'&&b.st!=='tired';
const LAB={shop:'TRADE',dealer:'TRADE',crate:'OPEN',box:'TAKE ONE',elev:'ELEVATOR',room:'ENTER',exit:'LEAVE',search:'SEARCH',chest:'OPEN',safe:'CRACK IT',altar:'PERK FOR +35%',nb:'TALK',fuse:'POWER',valve:'SHUT THE GAS',brk:'LIGHT',vend:'BUY',mbox:'WIND IT UP',rack:'TAKE A GUN',phone:'ANSWER',sw:'LIFT POWER',bv:'SHUT IT',nook:'HIDE',axec:'BREAK GLASS'};
const HGT={axec:46,lock:71,shop:44,dealer:36,crate:24,box:44,elev:66,room:71,exit:62,search:48,chest:24,safe:28,altar:32,nb:36,fuse:50,valve:46,brk:50,vend:46,mbox:40,rack:60,phone:50,sw:50,bv:46,nook:62};
function drawPrompt(){
 if(!near||tipOn||state!=='play'||TRN||BN&&!BN.small&&BN.t<2.4&&Math.abs(uX(near.x)-UW/2)<56)return;const x=Math.round(uX(near.x)),y=Math.round(uY(FY-(near.ht||HGT[near.k]||40)));
 if(BN&&BN.small&&BN.t<2&&Math.abs(x-UW/2)<90&&y-14<uY(SH*.17)+(UW>=300?28:20))return;
 const lk7=near.k==='lock',lk=near.k==='exit'&&room.shut||near.k==='chest'&&near.lk||near.k==='room'&&(cur.hd||evBusy()),lab=rushLab()||(near.k==='vend'?'BUY $'+vendP():near.k==='elev'&&!elevOK()?'OFFLINE':lk?'LOCKED':near.k==='room'?'ENTER '+near.d.num:lk7?lockLab(near):near.lb?lbOf(near):LAB[near.k]);
 if(lk7&&!near.d.brk&&!lockBad(near)&&SEC[near.d.sx])text(bx,SEC[near.d.sx].clue,x,y-(touchUI?16:23)+Math.round(Math.sin(T*5)),SEC[near.d.sx].cs,1,1,'#000');
 const bad=near.k==='elev'&&!elevOK()&&!(cur.type==='lift'&&cur.ev.st==='here')||lk||lk7&&lockBad(near)||near.bad&&near.bad(near),b=Math.round(Math.sin(T*5));
 if(touchUI){for(let i=0;i<5;i++){R(x-5+i,y-6+i+b,11-i*2,1,'#000');if(i<4)R(x-4+i,y-6+i+b,9-i*2,1,bad?'#ff6a5a':GLD)}if(bad)T7(lab,x,y+1,'#ff6a5a',1);return}
 key('E',x-5,y-13+b,bad?'#ff6a5a':'#fff');T7(lab,x,y+1,bad?'#ff6a5a':WHT2,1)}

// nothing aims for you: a dotted line shows where the barrel points and what it would hit right now, red for a head
function aimEnd(){const g=G(),c=Math.cos(P.a),s=Math.sin(P.a),pts=[],see=z=>!z.dead&&z.al>.3&&z.st!=='lurk'&&(z.type==='heart'||!inDark(z.x));let e=null;
 if(g.ty==='gl'){let x=P.x+c*g.mz,y=P.y-16+s*g.mz,vx=c*320+P.vx*.3,vy=s*320-45,l=0;const h=1/90;for(let i=0;i<220&&!e;i++){vy+=300*GV()*h;x+=vx*h;y+=vy*h;l+=Math.hypot(vx,vy)*h;if(l>=6){l-=6;pts.push([x,y])}if(Z.some(z=>see(z)&&Math.abs(x-z.x)<z.t.w/2+2&&y>z.y-zh(z)&&y<z.y))e=[x,y,1];else if(y>=FY-1||y<CEIL+1||x<W0-2||x>W1+2)e=[x,y,0]}}
 else{const x=P.x+c*4,y=P.y-16+s*4;let tm=Math.min(g.rng+g.mz,210),z1=null;if(s>.001)tm=Math.min(tm,(FY+1-y)/s);else if(s<-.001)tm=Math.min(tm,(CEIL-y)/s);if(c>.001)tm=Math.min(tm,(W1+2-x)/c);else if(c<-.001)tm=Math.min(tm,(W0-2-x)/c);
  for(const z of Z){if(!see(z))continue;const t=zSlab(z,x,y,c,s,tm);if(t>=0){tm=t;z1=z}}
  for(let d=16;d<tm-2;d+=6)pts.push([x+c*d,y+s*d]);e=[x+c*tm,y+s*tm,z1?isHead(z1,y+s*tm)?2:1:P.tk?1:0]}
 return[pts,e]}
function drawAim(){if(state!=='play'||P.dead||TRN||P.cp||P.gb||P.hid||useMouse&&!touchUI)return;const hot=ctrl.F||tap.on||keys.KeyJ||keys.KeyX,[pts,e]=aimEnd(),n=pts.length,q=hot?1:.62;
 pts.forEach(([x,y],i)=>{bx.globalAlpha=q*(e&&e[2]?1-.45*i/n:Math.max(.06,1-1.1*i/n));R(uX(x),uY(y),1,1,'#ffe9b0')});
 if(e&&e[2]){const x=Math.round(uX(e[0])),y=Math.round(uY(e[1])),c=e[2]>1?'#ff5a48':'#fff',g=e[2]>1&&hot?1:2;bx.globalAlpha=q;for(const [a,b,w,h] of [[-g-3,0,3,1],[g+1,0,3,1],[0,-g-3,1,3],[0,g+1,1,3]]){R(x+a,y+b+1,w,h,'rgba(0,0,0,.6)');R(x+a,y+b,w,h,c)}R(x,y,1,1,c)}
 bx.globalAlpha=1}
// names over guns lying around and over your head after a swap
function drawLabels(){if(state!=='play'||P.dead)return;
 for(const p of PK)if(p.k==='gun'&&Math.abs(p.x-P.x)<90){const x=uX(p.x),y=uY(p.y-22)+Math.round(Math.sin(T*4));T7(GUNS[p.g].n,x,y-8,GLD,1);text(bx,'DAMAGE '+(GUNS[p.g].ty==='flame'?'BURNS':gDmg(p.g)+(GUNS[p.g].pel>1?' X '+GUNS[p.g].pel:'')),x,y+2,WHT2,1,1,'#000')}
 if(P.nm>0&&!newG){bx.globalAlpha=Math.min(1,P.nm*2.5);T7(G().n,uX(P.x),uY(FY-45),GLD,1);bx.globalAlpha=1}}
// a card for every gun you get: name, damage and what is special about it
function drawNewGun(){if(!newG||state!=='play'||P.dead)return;const g=newG.id,t=newG.t,a=t<.15?t/.15:t>3.7?Math.max(0,(4.2-t)/.5):1,w=Math.min(212,UW-12),h=62,x=Math.round((UW-w)/2),y=Math.round(sT+(PORT?6:4)-(1-Math.min(1,t/.15))*8),S2=gStat(g);bx.globalAlpha=a;
 R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,'rgba(16,18,22,.95)');R(x+1,y+1,w-2,1,GLD);tray(x+4,y+5,96,36);picIn('b_'+g,x+4,y+5,96,36);loudI(x+75,y+31,g);T7(GUNS[g].n,x+52,y+46,GLD,1);
 T7('NEW GUN',x+w-5,y+5,GRNC,2);S2.slice(0,2).forEach((s,i)=>{const yy=y+17+i*11;text(bx,s[0],x+106,yy,GRY,1);T7(String(s[1]),x+w-5,yy-1,WHT2,2);statBar(x+106,yy+6,w-111,s[2],s[3],3)});
 GUNS[g].tr.forEach((s,i)=>text(bx,'+ '+s,x+106,y+42+i*8,'#c8e08a',1));bx.globalAlpha=1}
function drawBanner(){
 if(!BN)return;const t=BN.t,D=BN.small?2.2:2.5,a=t<.18?t/.18:t>D-.35?Math.max(0,(D-t)/.35):1;bx.globalAlpha=a;const cx=UW/2,dn=newG?.24:0;
 if(BN.small){const y=Math.round(uY(SH*(.17+dn)));T7(BN.big,cx,y,BN.col,1,UW>=300?2:1);if(BN.sub)wrap7(BN.sub,UW-12).forEach((l,i)=>T7(l,cx,y+(UW>=300?18:11)+i*9,'#d8d5cc',1))}
 else{const y=Math.round(uY(SH*(.23+dn))),k=UW<230?3:4;T7(BN.big,cx,y,BN.col,1,k);const w=Math.round(Math.min(1,t*2.2)*Math.max(60,tw7(BN.sub)+20));R(cx-w/2,y+7*k+4,w,1,'rgba(236,233,224,.5)');if(BN.sub)T7(BN.sub.slice(0,Math.floor(t*40)),cx,y+7*k+8,'#c8c6be',1)}
 bx.globalAlpha=1}
// thoughts and voices float above your head
function drawSub(){
 if(!subCur||state==='title'||P&&P.gb)return;const s=subCur.s,v=s.includes('"'),sd=touchUI?8:52,W=Math.min(UW-sd*2,250),L=wrap7(s,W);let n=subCur.n;const w=Math.max(...L.map(l=>tw7(l)));
 const free=touchUI&&PORT&&TC.length?PTOP-3-sB:0,low=free>=L.length*10-1,cx=low?UW/2:clamp(uX(P.x),w/2+sd,UW-w/2-sd),pY=near&&state==='play'&&!TRN&&Math.abs(uX(near.x)-cx)<w/2+30?uY(FY-(HGT[near.k]||40))-16:1e9,side=touchUI&&!PORT?Math.max(34,Math.round(sT)+3)+9:sT+2,
  // upright phone: on the black strip under the picture, so the words hide nobody
  y=low?Math.round(sB+Math.min(6,(free-L.length*10+3)/2)):Math.round(Math.max(BN&&BN.small&&BN.t<2.1?uY(SH*.17)+(UW>=300?30:22):side,Math.min(uY(P.y-(P.nm>0?56:46)),pY)-L.length*10));
 L.forEach((l,i)=>{const q=l.slice(0,Math.max(0,n));n-=l.length+1;if(!q)return;const x=Math.round(cx-tw7(l)/2);for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])T7(q,x+a,y+i*10+b,'#000',0,1,null);T7(q,x,y+i*10,v?'#ffe9a8':'#fff',0,1,null)})}
// floating words: one that would cover another starts a line higher
function drawPops(){for(const p of PU){const x=uX(p.x);if(p.o==null){p.w=tw7(p.s);p.o=0;for(let i=0;i<8;i++){const y=uY(p.y)-p.o;if(!PU.some(q=>q!==p&&q.o!=null&&Math.abs(uX(q.x)-x)<(q.w+p.w)/2+3&&Math.abs(uY(q.y)-q.t*12-q.o-y)<9))break;p.o+=9}}bx.globalAlpha=p.t>.7?Math.max(0,(1-p.t)/.3):1;T7(p.s,x,uY(p.y)-p.t*12-p.o,p.c,1)}bx.globalAlpha=1}
// ================= menus =================
const card=(x,y,w,h,hov,c)=>{panel(x,y,w,h);if(hov&&HR>1){R(x+1,y+1,w-2,h-2,'rgba(255,255,255,.05)');rimF(x,y,w,h,c)}else if(hov){R(x+1,y+1,w-2,h-2,'rgba(255,255,255,.06)');R(x,y,w,1,c);R(x,y+h-1,w,1,c);R(x,y,1,h,c);R(x+w-1,y,1,h,c)}};
function cardGrid(items,cw,ch,top,draw,mc=99,gp=5){
 const cols=Math.max(1,Math.min(items.length,mc,Math.floor((UW-8)/(cw+gp)))),rows=Math.ceil(items.length/cols);
 items.forEach((it,i)=>{const r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,items.length-r*cols),x0=(UW-(inRow*(cw+gp)-gp))/2;draw(it,Math.round(x0+c*(cw+gp)),Math.round(top+r*(ch+gp)),i)});
 return top+rows*(ch+gp)}
const digit=(i,x,y)=>{if(!touchUI&&i<9)key(String(i+1),x,y,'#9aa0aa')};
// the coloured strip at the foot of a shop card: price, what is missing, or that you have it
// a strip of painted tin with a word on it
function strip(x,y,w,h,c){if(HR>1)return slabP(x,y,w,h,c,2);R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,c);R(x+1,y+1,w-2,1,'rgba(255,255,255,.18)')}
function priceTag(it,x,y,w,h,hov){const can=!it.lk&&(!it.own||it.am)&&!it.dis&&run.cash>=it.p,c=it.lk?(hov?'#343a46':'#22252c'):it.own&&!it.am?'#1f3a24':it.dis?'#1e2025':can?(hov?'#3f8f42':'#2c6b30'):'#3a1c1a';strip(x,y,w,h,c);
 if(it.lk){T7(hov?'SEE THE GUN':'NO GUN YET',x+w/2,y+(h-7)/2,hov?'#fff':'#8a909c',1);return}
 if(it.am&&can){const a='+'+it.pk,b='$'+it.p,tw0=tw7(a)+tw7(b)+14,x0=Math.round(x+(w-tw0)/2),y0=Math.round(y+(h-7)/2);bul(x0,y0);T7(a,x0+6,y0,'#ffe2a0');T7(b,x0+tw0,y0,'#fff',2);return}
 T7(it.own&&!it.am?'OWNED':it.dis?(it.max||(it.am?'AMMO FULL':'FULL')):can?'BUY  $'+it.p:'NEED $'+(it.p-run.cash)+(w>=88?' MORE':''),x+w/2,y+(h-7)/2,it.own&&!it.am?'#8ae0a0':it.dis?'#6a6f78':can?'#fff':'#e0a098',1)}
const bul=(x,y)=>{R(x+1,y,1,1,'#ffc09a');R(x,y+1,3,2,'#e07a40');R(x,y+3,3,3,'#f0c050');R(x,y+6,3,1,'#a87a2c')};// a bullet as small as a letter
const inBox=(x,y,w,h,f)=>{bx.save();bx.beginPath();bx.rect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));bx.clip();f();bx.restore()};
const SHN={ar:'RIFLE',rifle:'HUNTER',lmg:'M. GUN'};// short names for small cards
const UNIT={shotgun:'SHELLS',flamer:'FUEL',launcher:'GRENADES'},gunN=(g,w)=>tw7(GUNS[g].n)>w?SHN[g]||GUNS[g].n:GUNS[g].n;
// how many bullets of a gun you carry, as a line on its card
function ammoRow(g,x,y,w){const r=P.own[g]?P.own[g].r:0,q=GUNS[g].max,s=r+'/'+q,k=r/q,c=k<.3?'#ff7a5a':'#e8c050';text(bx,'AMMO',x,y,'#a8adb6',1);text(bx,s,x+w,y,c,1,2);statBar(x+19,y,w-21-tw(s),k,c)}
// one gun: its picture, its name and how hard it hits. A gun you have shows its bullets, and the strip below sells more of them
function gunCard(it,x,y,w,h,i,foot){
 const g=it.gun,ow=it.own,hov=!touchUI&&inR(mouse,{x,y,w,h}),S2=gStat(g),fh=h>=78?14:12,g2=h>=78?3:2,av=h-fh-16-g2,am=ow&&it.am;let n=av>=33||am?1:0;while(n&&n<3&&av-n*7-5>=32)n++;const tr=am?0:clamp(Math.floor((av-n*7+2-40-3)/9),0,2),ph=Math.min(40,av-n*7+2-(tr?tr*9+3:0));
 card(x,y,w,h,hov,GLD);tray(x+3,y+3,w-6,ph,ow?'#3f5a48':'#525966',ow?'#22342a':'#2a2f37');picIn('b_'+g,x+3,y+3,w-6,ph,ph<36?2:3);digit(i,x+4,y+4);loudI(x+w-28,y+ph-6,g);
 T7(gunN(g,w-8),x+w/2,y+ph+6,ow?'#a8e8b4':WHT2,1);const by=y+ph+13+g2;
 for(let k=0;k<n;k++){if(am&&!k){ammoRow(g,x+5,by,w-10);continue}const j=am?k-1:k,s=S2[j];text(bx,['DAMAGE','SPEED','RANGE'][j],x+5,by+k*7,'#a8adb6',1);statBar(x+32,by+k*7,w-37,s[2],s[3])}
 for(let k=0;k<tr;k++)text(bx,'+ '+GUNS[g].tr[k],x+5,by+n*7+2+k*9,'#c8f08a',1);
 foot(x+3,y+h-fh-2,w-6,fh,hov)}
// the bullets of one gun: they lie in front, the gun they belong to is next to them. Without that gun the card leads to it
function ammoCard(it,x,y,w,h,i){
 const g=it.am,o=P.own[g],hov=!touchUI&&inR(mouse,{x,y,w,h}),fh=h>=78?14:12,g2=h>=78?3:2,av=h-fh-16-g2,two=av>=48,ph=Math.min(58,av-(two?14:5)),W=w-6,aw=Math.round(W*(W>=90?.44:.42)),m=ph<36?2:3;
 card(x,y,w,h,hov,o?GLD:'#6a7080');tray(x+3,y+3,W,ph,o?'#6a5c3c':'#343840',o?'#2e2718':'#1d2025');picIn('b_am_'+g,x+3,y+3,aw,ph,m,0,o?1:.55);picIn('b_'+g,x+1+aw,y+3,W-aw+2,ph,m,o?0:1);digit(i,x+4,y+4);
 T7(gunN(g,w-8),x+w/2,y+ph+6,o?WHT2:'#8a909c',1);const by=y+ph+13+g2;if(o)ammoRow(g,x+5,by,w-10);else text(bx,'BUY THE GUN FIRST',x+w/2,by,'#7a808c',1,1);
 if(two&&o)text(bx,'+'+it.pk+' '+(UNIT[g]||'ROUNDS')+' FOR $'+it.p,x+w/2,by+9,'#e8d8a8',1,1);
 priceTag(it,x+3,y+h-fh-2,W,fh,hov)}
function wideCard(it,x,y,w,h,i){
 const hov=!touchUI&&inR(mouse,{x,y,w,h}),pw=Math.min(62,Math.round(w*.46));card(x,y,w,h,hov,GLD);tray(x+3,y+3,pw,h-6,'#525966','#2a2f37');
 if(it.ic==='b_torch'){bx.globalAlpha=.3+.08*Math.sin(T*9);R(x+4,y+4,pw-2,h-8,'#c8541a');bx.globalAlpha=1}picIn(it.ic,x+3,y+3,pw,h-6,4);digit(i,x+4,y+4);
 const tx=x+pw+7,tw2=w-pw-11;T7(it.n,tx,y+5,WHT2);wrap(it.d,Math.floor(tw2/4)).slice(0,2).forEach((l,j)=>text(bx,l,tx,y+16+j*7,'#c8ccd4',1));if(it.cnt&&h>50)T7(it.cnt,tx,y+(h>62?32:30),GLD);
 priceTag(it,tx-1,y+h-17,tw2+2,14,hov)}
function drawShop(){
 dim(.84);const items=shopItems(),dl=shopK==='dealer',gun=!dl&&shopTab<2,bh=mH(),tb=mH(17),hd=PORT?23+tb:7+tb,ft=bh+(PORT?6:4),gp3=PORT?5:4;
 T7(dl?'BACK ROOM DEALS':'TRADER',8,8,'#ff8ac8',0,UW>=400&&!dl?2:1);T7('$ '+run.cash,UW-8,PORT?6:5,ORG,2,2);
 if(!dl){const mL=UW-14-tw7('$ '+Math.max(999,run.cash),2),t2=PORT?Math.floor((UW-16)/3):Math.min(74,Math.floor((mL-(UW>=400?86:50)-8)/3)),x0=PORT?6:Math.round(Math.min(UW/2-(t2*3+8)/2,mL-t2*3-8));TABS.forEach((t,i)=>{const x=x0+i*(t2+(PORT?2:4)),y=PORT?21:4,on=i===shopTab,hov=!touchUI&&inR(mouse,{x,y,w:t2,h:tb});btns.push({x,y,w:t2,h:tb,fn:()=>{shopTab=i},dis:false,lb:t});strip(x,y,t2,tb,on?'#7a2a58':hov?'#3a3f49':'#23262d');if(on)R(x+1,y+tb-3,t2-2,2,'#ff8ac8');T7(t,x+t2/2,y+(tb-7)/2,on?'#fff':'#a8adb6',1);if(i===1&&!on&&GO.some(g=>P.own[g]&&P.own[g].r<GUNS[g].max*.3))dotR(x+t2-4,y+4)})}// a red dot: a gun is running low
 const av=UH-hd-ft;
 if(gun){const cols=PORT?2:4,rows=PORT?Math.max(2,Math.ceil(items.length/2)):2,cw=Math.min(112,Math.floor((UW-8)/cols)-gp3),ch=Math.min(112,Math.floor(av/rows)-gp3);
  cardGrid(items,cw,ch,hd+Math.max(0,(av-Math.ceil(items.length/cols)*(ch+gp3))/2),(it,x,y,i)=>{btns.push({x,y,w:cw,h:ch,fn:()=>buy(it),dis:false,q:it.lk});if(shopTab)ammoCard(it,x,y,cw,ch,i);else{gunCard(it,x,y,cw,ch,i,(a,b,c,d,hov)=>priceTag(it,a,b,c,d,hov));const t=T-hiT;if(it.id===hiG||it.am===hiG)if(t<2.4&&t*5%1<.6){R(x-1,y-1,cw+2,2,GLD);R(x-1,y+ch-1,cw+2,2,GLD);R(x-1,y-1,2,ch+2,GLD);R(x+cw-1,y-1,2,ch+2,GLD)}}},cols,gp3)}
 else{const cols=PORT?1:dl?2:3,rows=Math.ceil(items.length/cols),cw=Math.min(PORT?230:150,Math.floor((UW-8)/cols)-5),ch=Math.min(88,Math.floor(av/rows)-5);
  cardGrid(items,cw,ch,hd+Math.max(0,(av-rows*(ch+5))/2),(it,x,y,i)=>{btns.push({x,y,w:cw,h:ch,fn:()=>buy(it),dis:false});if(it.gun){gunCard(it,x,y,cw,ch,i,(a,b,c,d,hov)=>priceTag(it,a,b,c,d,hov));const s=it.d,w=tw(s)+6;R(x+cw-w-4,y+4,w,9,'#c8321e');text(bx,s,x+cw-w-1,y+6,'#fff',1)}else wideCard(it,x,y,cw,ch,i)},cols)}
 btn(UW/2-55,UH-bh-3,110,bh,'CONTINUE',closeShop,{pri:1});
 items.forEach((it,i)=>{if(kp['Digit'+(i+1)])buy(it)});
 if(!dl){if(kp.Tab||kp.ArrowRight||kp.KeyD)shopTab=(shopTab+1)%3;if(kp.ArrowLeft||kp.KeyA)shopTab=(shopTab+2)%3}
 if(kp.Escape||kp.Enter)closeShop()}
// ---- the bag ----
function drawBag(){
 dim(.86);const g=bagS,q=GUNS[g],own=!!P.own[g],inH=P.g===g,o=P.own[g],hd=mH()+4;T7('GUN BAG',8,6,GLD,0,UW>=400?2:1);T7(GO.filter(i=>P.own[i]).length+' / '+GO.length+' GUNS',UW>=400?104:66,UW>=400?10:6,GRY);
 btn(UW-(PORT?52:66),3,PORT?46:60,mH(),'CLOSE',closeUI,{pri:1});
 // the card
 const cw=PORT?UW-12:Math.min(210,Math.round(UW*.5)),ch=PORT?Math.min(212,UH-hd-138):UH-hd-9,cx0=PORT?6:UW-6-cw,cy=hd+4;panel(cx0,cy,cw,ch);
 const ph=cw>=150&&ch>=(PORT?200:168)?66:Math.min(46,Math.max(38,ch*.26|0));tray(cx0+4,cy+4,cw-8,ph,own?'#5a6270':'#30343c',own?'#2c323b':'#1c1f24');picIn('b_'+g,cx0+4,cy+4,cw-8,ph,4,own?0:1);if(own&&!q.inf&&cw-8-pf(fitN('b_'+g,cw-16,ph-8)).w>=64)picIn('b_am_'+g,cx0+cw-34,cy+4+ph-34,30,34,3);if(!own)lock(Math.round(cx0+cw/2)-3,Math.round(cy+ph/2));
 let y=cy+ph+9;const nk=ch>=180&&tw7(q.n,2)<cw-60?2:1;T7(q.n,cx0+6,y,own?WHT2:'#9aa0aa',0,nk);T7(inH?'IN HAND':own?(infG(g)?'NO LIMIT':'AMMO '+o.m+' / '+o.r):'$'+q.price,cx0+cw-6,y+(nk-1)*3,inH?GRNC:own?'#d8c070':ORG,2);y+=7*nk+5;
 const st=gStat(g),bh=mH(17),left=cy+ch-bh-6-y,tl=q.tr.length*10+(LDW[q.lv]?10:0),rh=clamp(Math.floor((left-tl-2)/5),7,13);
 st.forEach((s,i)=>{const yy=y+i*rh;if(yy+7>cy+ch-bh-5)return;T7(s[0],cx0+6,yy,'#a8adb6');statBar(cx0+68,yy+1,cw-68-62,s[2],own?s[3]:'#5c616b');T7(String(s[1]),cx0+cw-6,yy,WHT2,2)});y+=5*rh+2;
 q.tr.map(s=>'+ '+s).concat(LDW[q.lv]||[]).forEach((s,i)=>{const yy=y+i*10,bad=s[0]==='-';if(yy+7<=cy+ch-bh-4)tw7(s)>cw-12?text(bx,s,cx0+6,yy+1,own?bad?'#ff9a7a':'#c8e08a':bad?'#9a7a70':'#8a927a',1):T7(s,cx0+6,yy,own?bad?'#ff9a7a':'#c8e08a':bad?'#9a7a70':'#8a927a')});
 const rdy=own&&hasB(g);btn(cx0+4,cy+ch-bh-4,cw-8,bh,inH?'IN YOUR HANDS':rdy?'EQUIP':own?'NO BULLETS LEFT':'BUY IT FROM A TRADER : $'+q.price,()=>{if(rdy){setGunNow(g);closeUI()}},{grn:rdy&&!inH,dis:!rdy||inH});
 // the nine slots
 const gx=6,gw=PORT?UW-12:UW-18-cw,gy=PORT?cy+ch+5:cy,gh=PORT?UH-gy-5:ch,sw=Math.floor((gw-8)/3),sh=Math.floor((gh-8)/3);
 GO.forEach((id,i)=>{const x=gx+(i%3)*(sw+4),yy=gy+Math.floor(i/3)*(sh+4),w=P.own[id],on=id===bagS,hov=!touchUI&&inR(mouse,{x,y:yy,w:sw,h:sh});btns.push({x,y:yy,w:sw,h:sh,fn:()=>bagPickG(id),dis:false,q:1});
  tray(x,yy,sw,sh,w?(on?'#6a7484':'#444b57'):'#24272d',w?'#23272e':'#16181c');const c=on?GLD:hov?'#c8ccd4':w?'#5a616d':'#2c2f36';R(x,yy,sw,1,c);R(x,yy+sh-1,sw,1,c);R(x,yy,1,sh,c);R(x+sw-1,yy,1,sh,c);if(on){R(x+1,yy+1,sw-2,1,c);R(x+1,yy+sh-2,sw-2,1,c)}
  picIn('b_'+id,x,yy,sw,sh>=30?sh-7:sh,3,w?0:1);if(id===P.g)R(x+3,yy+3,4,4,GRNC);if(sh>=30)text(bx,SHN[id]||GUNS[id].n,x+sw/2,yy+sh-8,w?WHT2:'#7a7f88',1,1);if(!touchUI)text(bx,String(i+1),x+sw-5,yy+3,w?'#c8ccd4':'#5a5e66',1)});
 for(let i=0;i<9;i++)if(kp['Digit'+(i+1)])bagPickG(GO[i]);const m=(kp.ArrowRight||kp.KeyD?1:0)-(kp.ArrowLeft||kp.KeyA?1:0)+(kp.ArrowDown||kp.KeyS?3:0)-(kp.ArrowUp||kp.KeyW?3:0);if(m)bagS=GO[(GO.indexOf(bagS)+m+9)%9];
 if(kp.Enter||kp.Space||kp.KeyE){if(rdy&&!inH)setGunNow(g);if(rdy)closeUI();else S.deny()}else if(kp.Escape||kp.KeyB||kp.Tab||kp.KeyQ)closeUI()}
// ---- the armory rack ----
function drawRack(){
 dim(.8);const L=rackL.map(g=>({gun:g,n:GUNS[g].n})),cols=PORT?1:L.length,cw=PORT?Math.min(170,UW-14):Math.min(128,Math.floor((UW-8)/3)-5),av=UH-46-mH(),ch=PORT?Math.min(108,Math.floor(av/L.length)-5):Math.min(120,av),top=Math.round(34+(av-(PORT?L.length:1)*(ch+5))/2);
 T7('ARMORY',UW/2,6,GLD,1,2);T7(PORT?'TAKE ONE. THE ALARM GOES OFF.':'TAKE ONE GUN. IT SETS OFF THE ALARM.',UW/2,23,'#ff8a7a',1);
 cardGrid(L,cw,ch,top,(it,x,y,i)=>{btns.push({x,y,w:cw,h:ch,fn:()=>takeRack(it.gun),dis:false});gunCard(it,x,y,cw,ch,i,(a,b,c,d,hov)=>{strip(a,b,c,d,hov?'#8f6a16':'#6b4e10');T7('TAKE IT',a+c/2,b+(d-7)/2,'#fff',1)})},cols);
 btn(UW/2-55,UH-mH()-4,110,mH(),'LEAVE IT',()=>setState('play'));L.forEach((it,i)=>{if(kp['Digit'+(i+1)])takeRack(it.gun)});if(state==='rack'&&(kp.Escape||kp.KeyE))setState('play')}
const TAG={shop:'TRADER',boss:'LOBBY',start:'TOP',perk:'CACHE',lock:'LOCK',surv:'RESCUE',fire:'FIRE',sup:'DROP',elite:'SCREAM',hunt:'HUNT',nest:'NEST',wave:'HORDE',quiet:'QUIET',chase:'CHASE',arm:'ARMORY',statue:'STATUES',hatch:'EGGS',fall:'GONE',lift:'LIFT',boil:'BOILER',stamp:'HERD'},TAGC={shop:GRNC,boss:'#ff6a5a'};
function drawElevUI(){
 dim(.8);const fl=[];for(let f=TOP;f>=1;f--){const F=FLR.get(f);if(F&&F.vis&&F.type!=='fall')fl.push(f)}
 const bw=PORT?56:58,bh=30,cols=Math.max(1,Math.min(fl.length,6,Math.floor((UW-12)/(bw+4)))),rows=Math.ceil(fl.length/cols),H=rows*(bh+4)+33+mH(17),top=Math.max(4,Math.round((UH-H)/2));
 T7('ELEVATOR',UW/2,top,WHT2,1);text(bx,'GO BACK TO ANY FLOOR YOU REACHED',UW/2,top+12,GRY,1,1);
 fl.forEach((f,i)=>{const r=i/cols|0,c=i%cols,inRow=Math.min(cols,fl.length-r*cols),x=Math.round((UW-(inRow*(bw+4)-4))/2+c*(bw+4)),y=top+23+r*(bh+4),here=f===cur.f,ty=run.plan[f],hov=!touchUI&&inR(mouse,{x,y,w:bw,h:bh});btns.push({x,y,w:bw,h:bh,fn:()=>rideTo(f),dis:here});
  card(x,y,bw,bh,hov&&!here,GLD);T7(f+'F',x+bw/2,y+6,here?GLD:WHT2,1);text(bx,here?'YOU':TAG[ty]||(FLR.get(f).clr?'CLEAR':''),x+bw/2,y+19,here?GLD:TAGC[ty]||GRY,1,1)});
 btn(UW/2-50,top+27+rows*(bh+4),100,mH(17),'CLOSE',closeUI,{pri:1});if(kp.Escape||kp.KeyE)closeUI()}
// a gold band across the top of the card: this one completes a combo
function ribbon(cx,y,n,w){let s='COMBO: '+n;if(tw7(s)>w-10)s=n+'!';const q=tw7(s)+8,x=Math.round(cx-q/2);R(x-1,y-1,q+2,13,'#000');R(x,y,q,11,Math.sin(T*6)>0?'#ffd75a':'#e8b02c');R(x,y,q,1,'#fff0b0');R(x,y+10,q,1,'#9a6a14');T7(s,cx,y+2,'#2a1a04',1,1,null)}
// what you have so far, as a row of small pictures with a dot for every level; the halves of a combo stand on gold
const myPk=()=>PERKS.filter(p=>P.pk[p.id]>0).sort((a,b)=>(b.fx|0)-(a.fx|0));
function perkRow(cx,y,w,L=myPk()){if(!L.length)return;const s=18,n=Math.min(L.length,Math.floor(w/s)),x0=Math.round(cx-n*s/2),cb=myCombos();for(let i=0;i<n;i++){const p=L[i],x=x0+i*s,g=cb.some(c=>c.a===p.id||c.b===p.id);R(x,y,17,17,g?'#e8b02c':'#000');R(x+1,y+1,15,15,p.tr?p.tr[0]:'#3a3428');picIn(p.ic,x+1,y+1,15,14,1);for(let k=0;k<P.pk[p.id];k++)R(x+2+k*3,y+14,2,2,g?'#fff0b0':'#e8d8a0')}}
// the same on the pause screen, with the combos by name
function pkList(x,y,w,h){const L=myPk(),C=myCombos();if(!L.length)return;T7('PERKS',x+w/2,y,'#d2d0c8',1);y+=11;h-=11;const s=18,per=Math.max(1,Math.floor(w/s));for(let r=0;r*per<L.length&&(r+1)*20<=h;r++){const q=L.slice(r*per,(r+1)*per);perkRow(x+w/2,y,w,q);y+=20;h-=20}
 for(const c of C){if(h<20)break;T7(c.n,x+w/2,y+2,c.c,1);const t=wrap(c.d,Math.floor(w/4));t.forEach((l,i)=>text(bx,l,x+w/2,y+11+i*7,'#b8bdc6',1,1));const q=14+t.length*7;y+=q;h-=q}}
// ---- the photograph on a perk card (art/cards.js): cut to the frame, never scaled. Narrow frames begin right behind the survivor's back, low ones show heads and guns ----
const CIM={};for(const k in CARDS){const i=CIM[k]=new Image();i.src='data:image/png;base64,'+CARDS[k]}
const SVX={dmg:49,rof:49,mag:65,ls:49,greed:53,crit:41,pierce:45,fire:49,bolt:41,ice:45,boom:41,split:45,last:41,dog:69,t_rub:65,t_moon:65,t_gun:65,t_dark:65,t_fuse:65,t_perk:65,t_gold:65};// where the survivor stands in it, if not in the middle
function photo(p,x,y,w,h,hov){const im=CIM[p.id];if(!im||!im.complete||!im.naturalWidth)return 0;const W=im.naturalWidth,H=im.naturalHeight,cw=Math.min(w,W),ch=Math.min(h,H),q=SVX[p.id],sx=clamp(Math.round(q?q-16+Math.max(0,122-cw)*.28:(W-cw)/2),0,W-cw),sy=clamp(Math.round((H-ch)*.3),0,H-ch),X=Math.round(x+(w-cw)/2),Y=Math.round(y+(h-ch)/2);
 R(x,y,w,h,'#0b0b0d');bx.drawImage(im,sx,sy,cw,ch,X,Y,cw,ch);if(hov){const g=bx.globalAlpha;bx.globalAlpha=g*.1;R(x,y,w,h,'#fff');bx.globalAlpha=g}
 const g=bx.globalAlpha;bx.globalAlpha=g*.55;R(x,y,w,1,'#000');R(x,y,1,h,'#000');R(x+w-1,y,1,h,'#000');bx.globalAlpha=g*.3;R(x+1,y+1,w-2,1,'#000');bx.globalAlpha=g;R(x,y+h-1,w,1,'#000');R(x,y+h,w,1,p.fx?p.c:'#8a6a2a');return 1}
function drawPerk(){
 dim(.8);if(!uiP)return;const cw=PORT?Math.min(200,UW-14):Math.min(128,Math.floor((UW-8)/3)-5),rows=PORT?uiP.length:1,ch=PORT?Math.min(108,Math.floor((UH-26)/rows)-5):Math.min(124,UH-36),ln=Math.max(...uiP.map(p=>Math.min(3,wrap7(pkD(p),cw-12).length))),lv=!PORT&&ch>=104,ph=clamp(ch-22-ln*10-(lv?9:0),24,66),rb=uiP.some(makes)?6:0,top=Math.max(20+rb,Math.round(UH/2-rows*(ch+5)/2));T7('CHOOSE A PERK',UW/2,top-17-rb,GLD,1,UW>=300?2:1);
 cardGrid(uiP,cw,ch,top+3,(p,x,y,i)=>{const hov=!touchUI&&inR(mouse,{x,y,w:cw,h:ch});const cb=makes(p),t=p.tr;btns.push({x,y,w:cw,h:ch,fn:()=>choosePerk(p),dis:false});card(x,y,cw,ch,hov||!!cb,cb?Math.sin(T*6)>0?'#ffe27a':'#e8b02c':p.fx?p.c:GLD);
  if(!photo(p,x+3,y+3,cw-6,ph,hov)){tray(x+3,y+3,cw-6,ph,t?t[0]:'#5a4a26',t?t[1]:'#2c2414');picIn(p.ic,x+3,y+3,cw-6,ph,ph<40?3:5)}T7(p.n,x+cw/2,y+ph+8,p.fx?p.c:WHT2,1);wrap7(pkD(p),cw-12).slice(0,3).forEach((l,j)=>T7(l,x+cw/2,y+ph+19+j*10,'#b8bdc6',1));
  if(p.max>1&&lv)text(bx,'LEVEL '+(P.pk[p.id]+1)+' / '+p.max,x+cw/2,y+ch-9,'#8a909c',1,1);digit(i,x+5,y+ch-15);if(cb)ribbon(x+cw/2,y-6,cb.n,cw)},PORT?1:3);
 const by=top+3+rows*(ch+5);if(UH-by>=20)perkRow(UW/2,by+Math.min(8,(UH-by-18)>>1),UW-16);
 uiP.forEach((p,i)=>{if(kp['Digit'+(i+1)])choosePerk(p)})}
// ---- the supply drop ----
function itemCard(it,x,y,w,h,i,foot){const hov=!touchUI&&inR(mouse,{x,y,w,h})&&!it.got,fh=h>=78?14:12,nl=Math.min(3,wrap(it.d,Math.floor((w-8)/4)).length),ph=clamp(h-fh-22-nl*7,22,58);card(x,y,w,h,hov,GLD);tray(x+3,y+3,w-6,ph,'#525966','#2a2f37');if(it.ic==='b_torch'){bx.globalAlpha=.3+.08*Math.sin(T*9);R(x+4,y+4,w-8,ph-2,'#c8541a');bx.globalAlpha=1}
 picIn(it.ic,x+3,y+3,w-6,ph,ph<34?3:4);digit(i,x+4,y+4);T7(it.n,x+w/2,y+ph+6,WHT2,1);const n=Math.floor((h-ph-fh-17)/7);wrap(it.d,Math.floor((w-8)/4)).slice(0,Math.max(0,n)).forEach((l,j)=>text(bx,l,x+w/2,y+ph+17+j*7,'#c8ccd4',1,1));foot(x+3,y+h-fh-2,w-6,fh,hov)}
function drawSup(){
 dim(.8);const L=SUPD.L,cw=PORT?Math.min(200,UW-14):Math.min(128,Math.floor((UW-8)/3)-5),bb=mH(18),av=UH-46-bb,ch=PORT?Math.min(108,Math.floor(av/3)-5):Math.min(106,av),top=Math.round(35+(av-(PORT?3:1)*(ch+5))/2),two=SUPD.it.ad;
 T7('SUPPLY DROP',UW/2,6,GLD,1,2);T7(two?SUPD.n>1?'TAKE TWO OF THEM.':'AND ONE MORE.':PORT?'TAKE ONE. THE BEACON CALLS THEM.':'TAKE ONE THING. THE BEACON WILL CALL THEM ALL.',UW/2,23,two?'#c8f08a':'#ff8a7a',1);
 const ft=(it,hov)=>(a,b,c,d)=>{strip(a,b,c,d,it.got?'#1f3a24':hov?'#8f6a16':'#6b4e10');T7(it.got?'TAKEN':'TAKE IT',a+c/2,b+(d-7)/2,it.got?'#8ae0a0':'#fff',1)};
 cardGrid(L,cw,ch,top,(it,x,y,i)=>{btns.push({x,y,w:cw,h:ch,fn:()=>takeSup(it),dis:!!it.got});(it.gun?gunCard:itemCard)(it,x,y,cw,ch,i,(a,b,c,d,hov)=>ft(it,hov)(a,b,c,d))},PORT?1:3);
 const b=Math.min(112,Math.floor(UW/2)-6);if(two)btn(UW/2-b/2,UH-bb-3,b,bb,'LEAVE IT',closeUI);else{btn(UW/2-b-3,UH-bb-3,b,bb,'LEAVE IT',closeUI);btn(UW/2+3,UH-bb-3,b,bb,'TAKE TWO',supAd,{gold:1,ad:1})}
 L.forEach((it,i)=>{if(state==='sup'&&kp['Digit'+(i+1)])takeSup(it)});if(state==='sup'&&(kp.Escape||kp.KeyE))closeUI()}
const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function star(x,y,on,k=1){if(HR>1)return starF(x,y,on,k);const m=['...#...','...#...','#######','.#####.','..###..','.##.##.','.#...#.'];for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(m[j][i]==='#')R(x+i*k,y+j*k,k,k,on?(j<3?'#ffe27a':'#e8b02c'):'#33353b')}
function drawDead(){
 dim(.72);const two=!PORT,w1=two?Math.round(UW*.53)-14:UW-16,x1=8,x2=two?Math.round(UW*.53)+4:Math.round(UW/2-80),w2=two?UW-x2-8:160,k=UH<215?2:3;
 let y=PORT?Math.max(10,Math.round(UH/2-172)):Math.max(5,Math.round(UH/2-(k===3?92:86)));T7('YOU TURNED',UW/2,y,'#9ac84a',1,k);y+=7*k+6;
 text(bx,(UW<240?'':'INFECTION 100%   ')+'KILLS '+run.kills+'   HEADSHOTS '+run.heads,UW/2,y,'#b8bdc6',1,1,'#000');y+=13;const y1=y;
 T7(SG.n,x1+1,y,SG.col);T7('ON '+run.f+'F',x1+w1-1,y,'#ff9a7a',2);y+=11;drawTrack(x1,y,w1);y+=22;drawSamples(x1,y,w1);y+=37;drawMis(x1+2,y,w1-2);y+=54;
 let b=two?y1:y+4;btn(x2,b,w2,28,'TRY AGAIN',retry,{pri:1,k:w2>=124?2:1});b+=31;text(bx,run.td!=null?tdLine():'A NEW RUN : '+TOP+'F  $'+SG.cash,x2+w2/2,b,run.td!=null?TDR[run.td].c:'#d8d5cc',1,1,'#000');b+=12;if(!run.revived){btn(x2,b,w2,24,'CURE ME HERE',revive,{gold:1,ad:1});b+=28}
 btn(x2,b,w2,mH(20),'BUILDINGS',()=>showTitle(SGI));if(kp.Enter)retry()}
function drawWin(){
 winSky();dim(.58);const nx=SGI<NBLD-1&&run.td==null,two=!PORT,w1=two?Math.round(UW*.53)-14:UW-16,x1=8,x2=two?Math.round(UW*.53)+4:Math.round(UW/2-80),w2=two?UW-x2-8:160;
 let y=PORT?Math.max(10,Math.round(UH/2-176)):Math.max(5,Math.round(UH/2-90));{const n=run.dog&&run.dog.nm,L=(n?['YOU AND '+n+' MADE IT OUT!','YOU AND '+n+'!']:['YOU MADE IT OUT!']);T7(L.find(s=>tw7(s,2)<UW-16)||'ESCAPED!',UW/2,y,GRNC,1,2)}y+=19;T7(SG.n+' CLEARED IN '+mmss(run.t),UW/2,y,WHT2,1);y+=15;const y1=y;
 const N=STARN(),sw=w1/3;run.stars.forEach((s,i)=>{const cx=Math.round(x1+sw*(i+.5));star(cx-10,y,s,3);wrap(N[i],Math.floor((sw-(PORT?9:2))/4)).slice(0,3).forEach((l,j)=>text(bx,l,cx,y+25+j*7,s?'#ffe27a':'#8a8e96',1,1,'#000'))});y+=48;
 drawSamples(x1,y,w1,1);y+=36;drawMis(x1+2,y,w1-2);y+=54;let b=two?y1:y+2;
 if(nx){if(run.first){text(bx,'UNLOCKED: '+STG[SGI+1].n,x2+w2/2,b,GLD,1,1,'#000');b+=10}btn(x2,b,w2,28,'NEXT BUILDING',nextStage,{pri:1,k:w2>=168?2:1});b+=31;{const k=kitPow();text(bx,'YOU KEEP YOUR GEAR. THREAT '+kpI(k)+' / 5',x2+w2/2,b,'#ff9a6a',1,1,'#000');text(bx,'SAMPLES +'+kpS(k)+'%',x2+w2/2,b+7,'#9af06a',1,1,'#000')}b+=16}
 else{T7(run.td!=null?tdLine():'YOU SURVIVED ALL FIVE',x2+w2/2,b,run.td!=null?TDR[run.td].c:GLD,1);b+=14}
 btn(x2,b,w2,mH(20),'PLAY AGAIN',retry,{pri:!nx});b+=mH(20)+4;btn(x2,b,w2,mH(20),'BUILDINGS',()=>showTitle(Math.min(NBLD-1,SGI+1)));if(kp.Enter)nx?nextStage():retry()}

function drawPause(){
 dim(.72);const top=Math.max(8,Math.round(UH/2-52));T7('PAUSED',UW/2,top,WHT2,1,2);if(run.td!=null)T7(tdLine(),UW/2,Math.max(1,top-10),TDR[run.td].c,1);else if(run.kp)T7('THREAT '+kpI()+' / 5',UW/2,Math.max(1,top-10),'#ff8a5a',1);btn(UW/2-62,top+22,124,mH(21),'RESUME',resume,{pri:1});let y=top+26+mH(21);for(const [n,f,o] of [touchUI?['ARRANGE BUTTONS',openPad,{gold:1}]:[],['SETTINGS',openOpt],['QUIT THIS RUN',()=>quitRun()]])if(n){btn(UW/2-62,y,124,mH(19),n,f,o);y+=mH(19)+4}
if(PORT){drawMis(UW/2-86,y+12,172);if(UH-y>90)pkList(Math.round(UW/2-86),y+70,172,UH-y-76)}else if(UW>=400){drawMis(10,Math.round(UH/2-26),Math.min(150,UW/2-82));const w=Math.min(150,UW/2-82);pkList(UW-10-w,Math.max(26,Math.round(UH/2-62)),w,UH-Math.max(26,Math.round(UH/2-62))-(touchUI?6:26))}else if(touchUI&&UH-y>=22)perkRow(UW/2,UH-20,UW-20);
 if(!touchUI){text(bx,'A/D MOVE   W JUMP   MOUSE AIM AND SHOOT   R RELOAD   E USE',UW/2,UH-21,'#9aa0aa',1,1,'#000');text(bx,'B GUN BAG   Q NEXT GUN   F THROW TORCH   C CURE',UW/2,UH-12,'#9aa0aa',1,1,'#000')}if(kp.Escape||kp.KeyP||kp.Enter)resume()}
// ---- title: pick a building ----
const FAC=[];
function facade(i){if(FAC[i])return FAC[i];const w=30,h=44,c=mk(w,h),g=c.getContext('2d'),R2=rng(50+i),r=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(Math.round(x),Math.round(y),a,b)};
 if(i===0){r(3,10,24,34,'#6a4432');for(let y=11;y<44;y+=3)for(let x=3+(y%2);x<27;x+=4)r(x,y,3,1,'#7a5240');r(1,8,28,3,'#3a2a24');r(6,3,4,6,'#4a322a');for(let k=0;k<4;k++)r(20-k,4+k,2+k,1,'#3a2a24');for(let y=0;y<4;y++)for(let x=0;x<4;x++){const L=R2()<.55;r(5+x*6,14+y*7,3,4,L?'#ffc870':'#2a2226');if(L)r(5+x*6,16+y*7,3,1,'#c8863c')}r(12,38,6,6,'#2a1a14');r(13,39,4,5,'#c87a3a')}
 else if(i===1){r(5,6,20,38,'#38283a');r(8,2,14,5,'#463246');r(14,0,2,3,'#c8a04a');r(5,6,20,1,'#c8a04a');r(5,20,20,1,'#8a6a34');for(let x=8;x<25;x+=5)r(x,7,1,33,'#4a364c');for(let y=0;y<9;y++)for(let x=0;x<4;x++)r(6+x*5,9+(y*3.4|0),2,2,R2()<.12?'#f0f4ff':'#17121c');r(10,38,10,6,'#8a2030');r(11,40,3,4,'#120c12');r(16,40,3,4,'#120c12');r(9,36,12,2,'#c8a04a')}
 else if(i===2){r(1,12,28,32,'#5c645e');r(1,12,28,2,'#7a827a');r(4,7,8,5,'#4a514c');r(19,3,1,9,'#8a908a');r(20,3,4,2,'#c8362a');for(let y=0;y<5;y++)for(let x=0;x<5;x++)r(4+x*5,17+y*5,3,3,R2()<.4?'#a8d84a':'#1c221c');r(9,36,12,8,'#22261f');for(let k=0;k<30;k+=4)r(k,34,2,2,'#e0b030');r(12,37,6,6,'#d8b030');r(14,38,2,3,'#22261f')}
 else if(i===3){for(let k=0;k<9;k++){r(8-k*.7,5+k,2+k*1.4|0,1,'#5a3a5c');r(21-k*.6,2+k,2+k*1.2|0,1,'#6a4468')}r(2,14,26,30,'#8a6a84');r(17,11,10,33,'#9a7892');r(2,14,15,1,'#c8a4bc');r(17,11,10,1,'#d8b4cc');for(let y=16;y<44;y+=4)r(2,y,26,1,'#7a5c76');for(const [x,y] of [[4,18],[10,18],[4,27],[10,27],[20,15],[20,24]]){const L=R2()<.7;r(x,y,4,5,'#4a3448');r(x+1,y+1,2,3,L?'#ffb8dc':'#241c26')}r(22,6,2,2,'#ffe08a');r(11,35,8,9,'#4a2c44');r(12,36,6,8,'#c86a8a');r(16,40,1,1,'#ffe08a');r(3,39,4,5,'#8a5f3a');r(3,38,1,1,'#8a5f3a');r(6,38,1,1,'#8a5f3a');r(4,40,1,1,'#17110f');r(6,40,1,1,'#17110f');r(24,36,3,8,'#b8545c')}
 else{r(4,7,22,37,'#4a2622');r(4,7,22,1,'#7a4238');for(let k=0;k<26;k++){const x=4+R2()*20,y=8+R2()*32;r(x,y,3,2,R2()<.5?'#6a342c':'#5a2c28')}for(const [x,y] of [[7,12],[14,11],[20,14],[7,21],[19,22],[13,19]]){r(x,y,4,4,'#2a1210');r(x+1,y+1,2,2,'#ffae4a')}for(const [x,d] of [[2,5],[27,3],[0,13],[28,14]])for(let y=d;y<44;y+=1)r(x+Math.sin(y*.42+d)*1.8,y,2,1,y%5?'#8a4a3e':'#a85e4c');r(9,29,12,15,'#2a0f10');r(11,31,8,13,'#c2473c');r(13,33,4,9,'#ff9a5a');r(14,35,2,5,'#ffe0a0');r(11,3,2,5,'#8a4a3e');r(17,1,2,7,'#8a4a3e')}
 return FAC[i]=c}
const lock=(x,y)=>{if(HR>1)return picF('b_lock',x-7,y-4,17,19,0,0,1);R(x+1,y,5,1,'#c8ccd4');R(x,y+1,1,4,'#c8ccd4');R(x+6,y+1,1,4,'#c8ccd4');R(x-1,y+4,9,7,'#d8a83e');R(x+3,y+6,1,3,'#3a2a10')};
function play1(i){initAudio();newMis();SV.last=i;save();newRun(i)}
// settings and sound: two small plates in the corner
const topIcons=()=>{[['b_gear',openOpt,UW-48,23],[SV.mute?'b_mute':'b_spk',toggleMute,UW-25,25]].forEach(([n,f,x,w])=>{const hov=!touchUI&&inR(mouse,{x,y:0,w,h:22});btns.push({x,y:0,w,h:22,fn:f,dis:false});slabP(x+3,3,19,17,hov?'#4c5563':'#2f3641',0);picIn(n,x+3,3,19,17,2)})};
const bigT=()=>UW>=400&&UH>=215;// room for the large logo
// an upright phone with browser bars has little height: there the title's picture moves up and the card with the button gets flat
const shortT=()=>PORT&&UH<sB+182,titleY=()=>!PORT?bigT()?36:27:shortT()?Math.round(67+Math.max(-8,(UH-192-(sB-sT))/2)):sT;
function drawTitle(){
 const cx=UW/2,k=bigT()?4:3,w1=tw7('FLOOR',k),w2=tw7('PANIC',k),gp2=8,x0=Math.round(cx-(w1+w2+gp2)/2),sh=shortT(),P2=PORT&&!sh,ty=sh?20:PORT?26:bigT()?5:3;
 titleSky();logo(x0,ty,k,PORT?sh?42:fresh()?sT:sT-28:titleY());if(fresh()){drawFirst();topIcons();return}drawTitleSide();drawTodayBtn();
 const s=STG[selS],op=selS<SV.un,sv=SV.st[selS],pw=PORT?UW-10:Math.min(190,Math.round(UW*.45)),tw1=PORT?UW-10:UW-14-pw,cw=Math.min(54,Math.floor((tw1+4)/NBLD)-4),bh=UH-Math.round((bigT()?36:27)+SH*WS/US)-6,ch=sh?54:PORT?60:Math.max(54,Math.min(60,bh)),y0=sh?UH-125:PORT?Math.round(sB+12):UH-ch-5,tx=PORT?Math.round(cx-(NBLD*(cw+4)-4)/2):5;
 STG.forEach((q,i)=>{const x=tx+i*(cw+4),y=y0,o=i<SV.un,on=i===selS,hov=!touchUI&&inR(mouse,{x,y,w:cw,h:ch}),st=SV.st[i];btns.push({x,y,w:cw,h:ch,fn:()=>{if(on){if(o)play1(i);else S.deny()}else showTitle(i)},dis:false});
  slabP(x,y,cw,ch,on?'#3b424d':'#2b3038',1);if(on)rimF(x,y,cw,ch,q.col,.95);else if(hov)rimF(x,y,cw,ch,'#c8ccd4',.5);
  bx.globalAlpha=o?1:.38;bx.drawImage(facade(i),Math.round(x+cw/2-15),y+3);bx.globalAlpha=1;if(!o)lock(Math.round(x+cw/2)-3,y+18);else if(i===hotB()){R(x+cw-20,y+2,18,10,'#000');R(x+cw-19,y+3,16,8,'#24401a');text(bx,'X2',x+cw-17,y+5,'#c8f8a0',1);vial(x+cw-6,y+7,2)}
  if(o)for(let z=0;z<3;z++){const on2=(st.star|0)>>z&1;R(x+cw/2-7+z*5,y+ch-7,3,3,on2?'#ffd24a':'#3f424a')}else T7(String(i+1),x+cw/2,y+ch-10,'#7a7e86',1)});
 // the chosen building
 const px=PORT?5:UW-5-pw,py=PORT?y0+ch+5:y0,ph=P2?100:sh?62:ch;slabP(px,py,pw,ph,'#2e343e',1,1);rimF(px,py,pw,ph,s.col,.6);
 T7(s.n,px+6,py+5,s.col);T7(s.fl+' FLOORS',px+pw-6,py+5,GRY,2);const wl=q=>wrap(q,Math.floor((pw-12)/4)),tl=wl(op?s.ds:'CLEAR '+STG[selS-1].n+' TO UNLOCK THIS ONE.');(P2&&op?tl.concat(wl(s.ds2)):tl).slice(0,P2?4:2).forEach((l,i)=>text(bx,l,px+6,py+16+i*8,'#c8c6be',1));
 const by=py+ph-(P2?31:ph<58?23:27),bw=P2?pw-12:Math.min(96,pw*.52|0),bx0=px+pw-bw-6;for(let q=0;q<3;q++)star(px+(P2?pw/2-34:6)+q*(P2?24:14),by-(P2?22:-1)+(P2?0:4),(sv.star|0)>>q&1,P2?2:1);if(!P2)text(bx,sv.win?'BEST '+mmss(sv.fast):sv.best?'BEST '+sv.best+'F':'',px+6,by+15,GRY,1);
 btn(bx0,by,bw,P2?26:ph<58?20:22,op?'PLAY':'LOCKED',()=>op?play1(selS):S.deny(),{pri:op,dis:!op,k:op?2:1});
 topIcons();
 if((kp.Enter||kp.Space)&&op)play1(selS);
 else if((kp.ArrowRight||kp.KeyD)&&selS<NBLD-1)showTitle(selS+1);else if((kp.ArrowLeft||kp.KeyA)&&selS>0)showTitle(selS-1)}
function drawCross(){
 if(!useMouse||touchUI||!mouse.in||state!=='play'||P.dead)return;const x=Math.round(mouse.x),y=Math.round(mouse.y);if(y>sB+4){drawArrow(x,y);return}const g=Math.round(3+(P.rec+P.bl*.8)*4+(P.mv||!P.onG?1.5:0)+(G().pel>1?2:0));
 const wx=mwx(),wy=mwy(),hot=P.tk||Z.some(z=>!z.dead&&z.st!=='lurk'&&z.al>.3&&Math.abs(z.x-wx)<z.t.w/2+1&&wy>z.y-zh(z)&&wy<z.y+1&&(z.type==='heart'||!inDark(z.x))),c=P.rl>0?'#8a8f9a':hot?'#ff5a48':'#fff';
 for(const [a,b,w,h] of [[-g-4,0,5,1],[g,0,5,1],[0,-g-4,1,5],[0,g,1,5]]){R(x+a,y+b+1,w,h,'rgba(0,0,0,.6)');R(x+a,y+b,w,h,c)}
 if(P.rl>0){R(x-7,y+g+7,15,2,'#222');R(x-7,y+g+7,Math.round(15*(1-P.rl/P.rlMax)),2,GLD)}else{const n=P.own[P.g].m;if(n<=Math.ceil(magOf(P.g)*.25))T7(String(n),x+g+3,y+g,n?'#ffab5a':'#ff5a4a');if(lowMag())key('R',x-5,y+g+6,'#6a6d74')}}
function drawArrow(x,y){for(let i=0;i<8;i++)R(x-1,y+i-1,Math.ceil(i*.7)+3,1,'#000');for(let i=0;i<8;i++)R(x,y+i,Math.max(1,Math.ceil(i*.6)),1,'#fff');R(x,y+8,2,2,'#fff')}
function drawMenuCursor(){if(touchUI||!mouse.in||state==='play'&&!TRN&&!P.dead)return;drawArrow(Math.round(mouse.x),Math.round(mouse.y))}
function drawOverlay(){
 btns=[];bx.clearRect(0,0,UW,UH);sT=(STY-SH/2*WS)/US;sB=(STY+SH/2*WS)/US;
 if(state==='title'){TC=[];drawTitle();drawMenuCursor();return}
 if(PLAYS.has(state)){if(state!=='ride'){drawAim();drawLabels();drawDogUI()}drawPops();if(state!=='ride'){drawPrompt();drawSub();drawRushHud();drawArc()}drawHUD();if(state!=='ride'){drawBanner();drawNewGun();drawToast()}if(touchUI&&state==='play'&&!P.dead&&!TRN)drawTouch();else TC=[];if(state==='play')drawTut()}else TC=[];
 switch(state){case 'shop':drawShop();break;case 'bag':drawBag();break;case 'rack':drawRack();break;case 'perk':drawPerk();break;case 'sup':drawSup();break;case 'elev':drawElevUI();break;case 'dead':drawDead();break;case 'win':drawWin();break;case 'pause':drawPause();break;case 'opt':drawOpt();break;case 'pad':drawPad();break;case 'lab':drawLab();break;case 'gift':drawGift();break;case 'mis':drawMisUI();break;case 'tdy':drawTodayUI();break;case 'busy':dim(.4);T7('...',UW/2,UH/2,WHT2,1);break}
 drawCross();drawMenuCursor()}
