// ================= HUD & menus: text sits in the black bars, the strip stays clean =================
const uX=x=>((x-cam.x-VW/2)*RS-GX.fx)/RS*WS*GX.zoom/US+DW/US/2,uY=y=>(STY+GX.py+(y-SH/2)*WS*GX.zoom)/US;
let sT=30,sB=140;// top and bottom edge of the strip in HUD pixels (without camera zoom)
const RED='#e2372c',WHT2='#ece9e0',GRY='#8d9096',ORG='#ff9d2e',GRNC='#58d068',GLD='#ffd76a';
function btn(x,y,w,h,label,fn,o={}){
 x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);const hov=!touchUI&&inR(mouse,{x,y,w,h}),dis=!!o.dis;
 btns.push({x,y,w,h,fn,dis});
 const bg=dis?'#131417':o.pri?(hov?'#c42f26':'#9a1f1a'):o.gold?(hov?'#8f6a16':'#6b4e10'):o.grn?(hov?'#3f8f42':'#2c6b30'):(hov?'#2c2f36':'#191b20');
 R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,bg);R(x+1,y+1,w-2,1,'rgba(255,255,255,.16)');R(x+1,y+h-2,w-2,1,'rgba(0,0,0,.35)');
 T7(label,x+w/2,y+(h-7*(o.k||1))/2,dis?'#55585e':WHT2,1,o.k||1);
}
function panel(x,y,w,h){x=Math.round(x);y=Math.round(y);R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,'#1b1d22');R(x+2,y+2,w-4,h-4,'#0b0c0f')}
const dim=(a=.6)=>R(0,0,UW,UH,`rgba(0,0,0,${a})`);
// a key cap: outlined box with a letter
function key(s,x,y,c=WHT2,on=1){const w=Math.max(11,tw7(s)+6);x=Math.round(x);y=Math.round(y);R(x,y,w,11,'rgba(0,0,0,.75)');R(x+1,y,w-2,1,c);R(x+1,y+10,w-2,1,c);R(x,y+1,1,9,c);R(x+w-1,y+1,1,9,c);if(on)T7(s,x+w/2+.5,y+2,c,1,1,null);return w}
// ---- the baked pictures in menus: outlined so dark guns stay readable, or only their shape ----
const PICS=new Map();
function picC(n,m){const k=n+'|'+m;let c=PICS.get(k);if(c)return c;const f=pf(n),w=f.w+2,h=f.h+2,s=mk(w,h),q=s.getContext('2d');c=mk(w,h);const g=c.getContext('2d');
 q.drawImage(PAT.A[0],f.x,f.y,f.w,f.h,1,1,f.w,f.h);q.globalCompositeOperation='source-in';q.fillStyle=m===1?'#565c68':m===2?'#fff':'#0a0b0d';q.fillRect(0,0,w,h);
 if(m!==1){for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])g.drawImage(s,a,b);g.drawImage(PAT.A[0],f.x,f.y,f.w,f.h,1,1,f.w,f.h)}else g.drawImage(s,0,0);
 PICS.set(k,c);return c}
function pic(n,cx,cy,k=1,m=0,a=1){const c=picC(n,m),w=Math.round(c.width*k),h=Math.round(c.height*k);if(a<1)bx.globalAlpha=a;bx.drawImage(c,Math.round(cx-w/2),Math.round(cy-h/2),w,h);if(a<1)bx.globalAlpha=1;return w}
// a lit tray behind a picture
function tray(x,y,w,h,c='#4a515d',d='#2a2f37'){x=Math.round(x);y=Math.round(y);R(x,y,w,h,'#08090b');for(let i=0;i<h-2;i+=2)R(x+1,y+1+i,w-2,Math.min(2,h-2-i),mixC(c,d,i/(h-2)));R(x+1,y+1,w-2,1,'rgba(255,255,255,.18)')}
const MXC=new Map();
function mixC(a,b,t){t=Math.round(t*16)/16;const k=a+b+t;let v=MXC.get(k);if(v)return v;const p=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),A=p(a),B=p(b);v='rgb('+A.map((q,i)=>Math.round(q+(B[i]-q)*t)).join()+')';MXC.set(k,v);return v}
// rounded boxes and discs made of whole pixels
function rbox(x,y,w,h,fill,line){bx.fillStyle=line;bx.fillRect(x+3,y,w-6,h);bx.fillRect(x+1,y+1,w-2,h-2);bx.fillRect(x,y+3,w,h-6);bx.clearRect(x+2,y+2,w-4,h-4);bx.clearRect(x+3,y+1,w-6,h-2);bx.clearRect(x+1,y+3,w-2,h-6);bx.fillStyle=fill;bx.fillRect(x+3,y+1,w-6,1);bx.fillRect(x+2,y+2,w-4,1);bx.fillRect(x+1,y+3,w-2,h-6);bx.fillRect(x+2,y+h-3,w-4,1);bx.fillRect(x+3,y+h-2,w-6,1)}
const PXC=new Map();
function pxC(cx,cy,r,fill,line){const k=r+fill+line;let c=PXC.get(k);if(!c){const d=r*2+1;c=mk(d,d);const g=c.getContext('2d');for(let y=0;y<d;y++)for(let x=0;x<d;x++){const q=Math.hypot(x-r,y-r);if(q>r+.2)continue;g.fillStyle=q>r-1.6?line:fill;g.fillRect(x,y,1,1)}if(PXC.size>60)PXC.clear();PXC.set(k,c)}bx.drawImage(c,Math.round(cx-r),Math.round(cy-r))}

const ammoTxt=()=>{const o=P.own[P.g];return o.m+' / '+(G().inf?'--':o.r)};
const ammoCol=()=>{const o=P.own[P.g],mag=magOf(P.g);return o.m===0?'#ff5a4a':o.m<=Math.ceil(mag*.25)?'#ffab5a':WHT2};
const PLAYS=new Set(['play','stairs','busy','ride']);
// ---- what a gun can do, in words and bars (bag, shop, armory and the card for a new gun) ----
const gDmg=g=>Math.round(GUNS[g].dmg*10*dmgMul());
function gStat(g){const q=GUNS[g],fl=q.ty==='flame',gl=q.ty==='gl',nz=q.nz*q.rate;return[
 ['DAMAGE',fl?'BURNS':gDmg(g)+(q.pel>1?' X '+q.pel:''),clamp(Math.sqrt((fl?3.4:q.dmg*q.pel)/16),.1,1),'#ff6a4a'],
 ['FIRE RATE',fl?'STREAM':q.rate.toFixed(1)+' / S',fl?1:clamp(Math.sqrt(q.rate/13),.1,1),'#ffb84a'],
 ['RANGE',gl?'LOBBED':q.rng>400?'VERY LONG':q.rng>310?'LONG':q.rng>200?'MEDIUM':'SHORT',gl?.62:clamp(q.rng/460,.15,1),'#7ac8e8'],
 ['MAGAZINE',String(magOf(g)),clamp(Math.sqrt(q.mag/120),.1,1),'#d8c070'],
 ['NOISE',nz<.06?'SILENT':nz<.15?'LOW':nz<.22?'MEDIUM':'LOUD',clamp(nz/.3,.06,1),'#c88ae0']]}
function statBar(x,y,w,v,c,h=5){x=Math.round(x);y=Math.round(y);w=Math.round(w);R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,'#24272e');R(x+1,y+1,Math.max(1,Math.round((w-2)*v)),h-2,c);R(x+1,y+1,Math.max(1,Math.round((w-2)*v)),1,'rgba(255,255,255,.3)')}

function gadget(){// one line per building: the thing you have to look after
 const o='  '+run.obj+' / '+run.objT;
 if(SGI===0)return['SAVED :'+o,GRNC];
 if(SGI===1)return cur.type==='shop'?['POWER : SAFE',GRNC]:cur.pw?['POWER : ON'+o,GLD]:['POWER : OFF'+o,'#7f96d8'];
 if(SGI===3){if(cur.type==='shop')return['MUSIC BOXES :'+o,'#ffb0dc'];if(cur.type==='boss')return['BOXES READY : '+cur.inter.filter(i=>i.k==='mbox'&&!(i.cd>0)).length+' / 3','#ffb0dc'];const l=cur.lul||0;return l>0?['LULLABY : '+Math.ceil(l)+' S'+o,l<6?(Math.sin(T*12)>0?'#ff6a9a':'#ffd0ea'):'#ffb0dc']:['TOYS ARE AWAKE'+o,'#ff6a9a']}
 if(SGI===4){const n=cur.hts?Z.filter(z=>!z.dead&&z.type==='heart').length:0;return n?['HEARTS '+n+'   EGGS '+run.obj+' / '+run.objT,'#ff8a6a']:['EGG CLUTCHES :'+o,'#ffb08a']}
 const g=cur.gas;if(!g||g.off)return['AIR : CLEAN'+o,GRNC];
 if(!g.on)return['GAS IN '+Math.max(0,Math.ceil(g.wait-g.t))+' S','#b8d44a'];
 const m=Math.round((cur.er?P.x-g.x:g.x-P.x)/8);return m<0?[Math.sin(T*14)>0?'GAS : GET OUT!':'','#ff5a4a']:['GAS : '+m+' M',m<9?'#ffab3a':'#b8d44a']}
function objective(){const ev=cur.ev;
 if(room){const e=room.ev;if(e.k==='trap')return['SURVIVE',RED];if(e.k==='rw'&&e.st===1)return['WAVE '+Math.max(1,e.w)+' / '+e.n+'  DOOR LOCKED',RED];
  if(room.bear&&!room.bear.done&&room.bear.p>0)return['DONT LOOK AWAY FROM IT','#ff8a6a'];if(room.shut)return['THE DOOR IS LOCKED',RED];
  if(room.k==='safe'&&room.inter.some(i=>i.k==='safe'&&i.on&&!i.used))return['CRACKING '+Math.round(room.inter.find(i=>i.k==='safe').p*100)+'%',GLD];if(e.air!=null)return e.air>0?['AIR '+Math.ceil(e.air)+' S','#b8d44a']:['NO AIR!',RED];return['HOME '+room.d.num,GRY]}
 if(cur.hd)return['HORDE! THE EXIT IS BLOCKED',Math.sin(T*10)>0?'#ff6a5a':RED];
 if(locked())return[(cur.type==='arm'?'ALARM  ':'LOCKDOWN  ')+Math.min(ev.k,ev.n)+' / '+ev.n,RED];
 if(cur.type==='wave'&&ev.st==='on')return[ev.br>0?(ev.w?'NEXT WAVE IN '+Math.ceil(ev.br):'THEY ARE COMING'):'WAVE '+ev.w+' / '+ev.n,ev.br>0?'#ffab3a':RED];
 if(cur.type==='chase'&&ev.st==='on')return['RUN FOR THE STAIRS',Math.sin(T*10)>0?'#ff6a5a':RED];
 if(cur.type==='quiet'&&!ev.up)return['DONT WAKE THEM','#9ac0ff'];
 if(cur.type==='surv'&&ev.st==='on')return['PROTECT THE SURVIVOR','#ffab3a'];
 if(cur.type==='fire'&&!ev.out)return['ESCAPE THE FIRE','#ff8a3a'];
 if(cur.type==='boss')return ev.done?['EXIT IS OPEN',GRNC]:!ev.aw?['GET TO THE EXIT',GRY]:[['MAKE HIM RUN INTO THE WALL','#ffab3a'],['FIGHT IT IN THE LIGHT','#ffe9a0'],['SHOOT THE RED TANKS','#ff8a6a'],['WIND UP A MUSIC BOX','#ffb0dc'],['SHOOT WHEN SHE OPENS','#ffb08a']][SGI];
 if(cur.hts&&cur.hts.length&&!cur.htD)return['FIND THE HEART TO OPEN THE EXIT','#ff8a6a'];
 if(cur.type==='shop')return null;const n=run.plan[run.f-1];if(n==='shop')return['NEXT FLOOR : TRADER',GRNC];if(n==='boss')return['NEXT FLOOR : LOBBY',RED];
 return EVN[cur.type]&&!cur.clr?[EVN[cur.type],GRY]:null}

// ---- infection: the bar fills up, and at 100% you are one of them. The dim part is still spreading ----
const infC=()=>{const q=infP();return q<40?'#c3d64a':q<70?'#ffab3a':Math.sin(T*10)>0?'#ff7a5a':'#d8322a'};
function infBar(x,y,w,h){const q=infP()/100,fv=clamp(P.fv/P.mhp,0,1-q),W=w-2,a=Math.round(W*q),b=Math.round(W*(q+fv));
 R(x,y,w,h,'#000');R(x+1,y+1,W,h-2,'#1d2217');if(b>a)R(x+1+a,y+1,b-a,h-2,Math.sin(T*14)>0?'#8a9a34':'#566324');
 R(x+1,y+1,a,h-2,infC());if(a)R(x+1,y+1,a,1,'rgba(255,255,255,.35)');for(const t of [.25,.5,.75])R(x+1+Math.round(W*t),y+1,1,h-2,'rgba(0,0,0,.6)')}
// ---- how loud you are: full means a horde ----
function noiseBar(x,y,w,h){const q=run.nz,n=Math.floor(w/4),on=Math.round(n*q),hot=q>.68;
 for(let i=0;i<n;i++){const k=2+Math.round((h-2)*i/(n-1)),c=i<on?(i/n>.68?(hot&&Math.sin(T*18)>0?'#ff8a5a':'#ff4a34'):i/n>.4?'#ffc23a':'#7ac05a'):'#2b2e35';R(x+i*4,y+h-k,3,k,c)}}
const speaker=(x,y,c)=>{R(x,y+2,2,3,c);R(x+2,y+1,1,5,c);R(x+3,y,1,7,c);R(x+5,y+2,1,3,c);R(x+7,y+1,1,5,c)};

function drawHUD(){
 const NARW=!PORT&&UW<400,cx=touchUI&&NARW?(102+UW-122)/2:UW/2,ev=cur.ev,al=aliveN(),tot=(cur.zk||0)+al+(cur.res||0),tch=touchUI;
 // top centre
 const rd=state==='ride'&&RIDE,s=rd?rd.to>rd.from?'GOING UP':'GOING DOWN':run.f+'F'+(room?'':cur.type==='shop'?'  SAFE ROOM':cur.type==='boss'?'  '+(ev.done?'LOBBY':SG.bn):'  ZOMBIES : '+(al+(cur.res||0))+' / '+tot);
 const ty=PORT?8:tch?5:Math.max(5,sT-26);T7(s,cx,ty,rd?GRY:cur.type==='shop'||cur.clr?GRNC:RED,1);
 const b=room?null:ev.boss;let oy=ty+11;
 if(!rd&&b&&!b.dead&&b.st!=='idle'){const w=Math.round(clamp(UW*.4,100,170)),x=Math.round(cx-w/2),y=ty+10;R(x-1,y-1,w+2,5,'#2a0c0a');R(x,y,w,3,'#160504');R(x,y,Math.round(w*Math.max(0,b.hp)/b.mhp),3,b.type==='king'&&!b.lit||bossShut(b)?'#7a6a80':RED);oy+=6}
 if(!rd&&(oy<sT-4||PORT||tch)){const o=objective();if(o)text(bx,o[0],cx,oy,o[1],1,1,'#000')}
 const g=gadget(),q=infP(),ic=infC(),hs='INFECTION '+q+'%',o=P.own[P.g],mg=magOf(P.g),gx=P.rl>0;
 if(!tch){
  // left: infection, what this building wants, torches and cures
  const y0=Math.round(sB+7),y1=y0+Math.max(12,Math.min(16,(UH-sB)*.26|0));T7(g[0],8,y0,g[1]);icon(bx,'virus',8,y1-1,1);T7(hs,20,y1,q>=70?ic:WHT2);infBar(8,y1+11,116,9);
  const im=Math.round((sB+UH)/2);[['F','m_torch',P.fl,146],['C','m_med',P.med,190]].forEach(([k,n,c,x])=>{pic(n,x,im,1,0,c?1:.3);const kx=x+(k==='F'?12:20);key(k,kx,im-13,c?WHT2:'#5c5f66');T7('X'+c,kx+1,im+3,c?WHT2:'#ff6a5a')});
  // right: the gun in your hands; click it to open the bag
  const w=126,h=Math.min(44,UH-sB-8),x=UW-8-w,y=Math.round(sB+(UH-sB-h)/2),hv=mouse.in&&inR(mouse,{x,y,w,h});if(state==='play')btns.push({x,y,w,h,fn:openBag,dis:false});
  R(x,y,w,h,hv?'#4a4f5a':'#22252b');R(x+1,y+1,w-2,h-2,'#0e1013');tray(x+3,y+3,52,20,'#8791a3','#4c5462');pic('g_'+P.g,x+29,y+13);
  const rs=G().inf?'/ --':'/ '+o.r,rw=tw7(rs);T7(rs,x+w-5,y+13,GRY,2);T7(gx?'...':String(o.m),x+w-9-rw,y+6,gx?GLD:ammoCol(),2,2);
  T7(G().n,x+4,y+h-17,WHT2);key('B',x+w-16,y+h-19,GRY);const bw=w-8;R(x+4,y+h-6,bw,3,'#24262b');R(x+4,y+h-6,Math.round(bw*(gx?1-P.rl/P.rlMax:o.m/mg)),3,gx?GLD:'#a8aeb6');
  // top: noise on the left, money on the right
  const ny=Math.max(4,Math.round(sT/2-9));speaker(8,ny,run.nz>.68?'#ff6a4a':GRY);T7(run.nz>.68?'TOO LOUD!':'NOISE',19,ny,run.nz>.68?'#ff6a4a':GRY);noiseBar(8,ny+10,104,9);
  T7('$ '+run.cash,UW-28,ny,ORG,2,2);if(run.cgT>0){bx.globalAlpha=Math.min(1,run.cgT*3);T7('+'+run.cg,UW-36-tw7('$ '+run.cash,2),ny+4,'#ffd9a0',2);bx.globalAlpha=1}
  // the neighbouring guns on the right edge, with their number keys
  const own=GO.filter(id=>P.own[id]),ci=own.indexOf(P.g),a=clamp(ci-1,0,Math.max(0,own.length-3)),vis=own.slice(a,a+3),my=Math.round((sT+sB)/2);
  if(own.length>1)vis.forEach((id,i)=>{const y=my-30+i*20,on=id===P.g;key(String(GO.indexOf(id)+1),UW-18,y,on?WHT2:'#6a6d74');pic('g_'+id,UW-20-pf('g_'+id).w/2-2,y+5,1,0,on?1:.45)});
 }else{
  const x0=6,y0=PORT?30:4,bw=PORT?88:94;icon(bx,'virus',x0,y0-1,1);T7(hs,x0+11,y0,q>=70?ic:WHT2);infBar(x0,y0+9,bw,7);speaker(x0,y0+19,run.nz>.68?'#ff6a4a':GRY);noiseBar(x0+11,y0+17,bw-12,PORT?9:6);
  if(PORT)T7(g[0],x0,sT-10,g[1]);else text(bx,g[0],x0,Math.max(34,Math.round(sT)+3),g[1],1,0,'#000');
  // gun, ammo, money; tapping the gun opens the bag
  const w=PORT?92:98,h=PORT?36:23,x=UW-(PORT?6:24)-w,y=PORT?28:2;if(state==='play')btns.push({x:x-3,y:y-3,w:w+4,h:h+5,fn:openBag,dis:false});rbox(x,y,w,h,'rgba(24,26,32,.95)','#6a707c');tray(x+2,y+2,PORT?54:50,PORT?20:h-7,'#8791a3','#4c5462');
  pic('g_'+P.g,x+(PORT?29:27),y+(PORT?12:10));T7(gx?'...':String(o.m),x+w-5-(G().inf?0:tw7('/'+o.r)+3),y+4,gx?GLD:ammoCol(),2);if(!G().inf)T7('/'+o.r,x+w-5,y+4,GRY,2);
  text(bx,PORT?G().n:'BAG',PORT?x+5:x+w-6,y+h-8,PORT?WHT2:'#c8ccd4',1,PORT?0:2);if(PORT)text(bx,'BAG',x+w-5,y+h-8,GLD,1,2);if(!PORT){R(x+3,y+h-4,48,2,'#24262b');R(x+3,y+h-4,Math.round(48*(gx?1-P.rl/P.rlMax:o.m/mg)),2,gx?GLD:'#a8aeb6')}
  T7('$ '+run.cash,PORT||NARW?UW-7:x-6,PORT?sT-10:NARW?Math.max(h+6,Math.min(sT+3,h+10)):5,ORG,2);
 }
 // pause
 const pz=tch?20:16,px=UW-pz,py=PORT?5:tch?5:Math.max(4,Math.round(sT/2-9));btns.push({x:px-2,y:py-5,w:pz+2,h:tch?24:18,fn:pause,dis:false});R(px+(pz>>1)-3,py,2,9,'#c8ccd2');R(px+(pz>>1)+2,py,2,9,'#c8ccd2');
 if(!tch&&UW>330&&run.t<16&&run.f===TOP&&!run.kit&&state==='play'&&!newG){bx.globalAlpha=clamp(16-run.t,0,1);const l=useMouse?[['A','D'],'MOVE',['W'],'JUMP',['R'],'RELOAD',['E'],'USE',['B'],'BAG']:[['A','D'],'MOVE',['W'],'JUMP',['J'],'SHOOT',['I','K'],'AIM',['E'],'USE'];let w=0;for(const q of l)w+=Array.isArray(q)?q.length*13:tw(q)+9;let x=Math.round(cx-w/2);R(x-5,sB-18,w+4,17,'rgba(0,0,0,.6)');for(const q of l)if(Array.isArray(q))for(const k of q){key(k,x,sB-15,WHT2);x+=13}else{text(bx,q,x+1,sB-12,'#d8d5cc',1,0,'#000');x+=tw(q)+9}bx.globalAlpha=1}
}
const bossShut=b=>b.type==='bteddy'&&b.st!=='zzz'&&b.st!=='tired'||b.type==='queen'&&b.st!=='open'&&b.st!=='spit'||b.type==='boss'&&b.st!=='tired';
const LAB={shop:'TRADE',dealer:'TRADE',crate:'OPEN',box:'PLAY',elev:'ELEVATOR',room:'ENTER',exit:'LEAVE',search:'SEARCH',chest:'OPEN',safe:'CRACK IT',altar:'PERK FOR +35%',nb:'TALK',fuse:'POWER',valve:'SHUT THE GAS',brk:'LIGHT',vend:'BUY',mbox:'WIND IT UP',rack:'TAKE A GUN',phone:'ANSWER'};
const HGT={shop:44,dealer:36,crate:24,box:44,elev:66,room:62,exit:62,search:48,chest:24,safe:28,altar:32,nb:36,fuse:50,valve:46,brk:50,vend:46,mbox:40,rack:60,phone:50};
function drawPrompt(){
 if(!near||state!=='play'||TRN||BN&&!BN.small&&BN.t<2.4&&Math.abs(uX(near.x)-UW/2)<56)return;const x=Math.round(uX(near.x)),y=Math.round(uY(FY-(HGT[near.k]||40)));
 const lk=near.k==='exit'&&room.shut||near.k==='chest'&&near.lk||near.k==='room'&&(cur.hd||evBusy()),lab=near.k==='vend'?'BUY $'+vendP():near.k==='elev'&&!elevOK()?'OFFLINE':lk?'LOCKED':near.k==='room'?'ENTER '+near.d.num:LAB[near.k];
 const bad=near.k==='elev'&&!elevOK()||lk,b=Math.round(Math.sin(T*5));
 if(touchUI){for(let i=0;i<5;i++){R(x-5+i,y-6+i+b,11-i*2,1,'#000');if(i<4)R(x-4+i,y-6+i+b,9-i*2,1,bad?'#ff6a5a':GLD)}if(bad)T7(lab,x,y+1,'#ff6a5a',1);return}
 key('E',x-5,y-13+b,bad?'#ff6a5a':'#fff');T7(lab,x,y+1,bad?'#ff6a5a':WHT2,1)}

// ---- phone buttons: big, pictures instead of words, sized by the finger and not by the screen ----
function touchLayout(){
 const add=(id,x,y,w,h,o)=>TC.push({id,x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h),...o});TC=[];const cs=2.15/(US/DPR);
 if(PORT){const s=Math.min(1,cs,(UH-sB-8)/208,UW/190),b=UH-10,m=5,f=80*s;
  add('L',m,b-62*s,50*s,62*s);add('R',m+53*s,b-62*s,50*s,62*s);add('F',UW-m-f,b-f,f,f,{rd:1});add('J',UW-m-f,b-f-56*s,f,50*s);add('W',UW-m-f,b-f-102*s,f,41*s);
  add('T',m,b-111*s,50*s,44*s);add('M',m+53*s,b-111*s,50*s,44*s);if(near)add('E',m,b-154*s,103*s,37*s,{lab:1})}
 else{const s=Math.min(1,cs,UW/422),b=UH-5,m=7,f=78*s,jw=54*s,x1=m+122*s,x2=UW-m-f-7*s-jw;
  add('L',m,b-56*s,58*s,56*s);add('R',m+62*s,b-56*s,58*s,56*s);add('F',UW-m-f,b-f,f,f,{rd:1});add('J',x2,b-54*s,jw,54*s);
  const av=x2-x1-10,w=Math.min(50,(av-6)/3),h=Math.min(42,Math.max(30,42*s)),x=x1+5+(av-w*3-6)/2;['T','M','W'].forEach((id,i)=>add(id,x+i*(w+3),b-h,w,h));
  if(near)add('E',x2+jw-100*s,b-54*s-36*s,100*s,31*s,{lab:1})}}
function drawTouch(){
 touchLayout();
 for(const c of TC){const on=ctrl[c.id],mx=c.x+(c.w>>1),my=c.y+(c.h>>1),col=on?'#ffe08a':'#fff',ln=on?'#ffe08a':'rgba(236,233,224,.75)',big=c.h>=36,tag=(s,c2=col)=>text(bx,s,mx,c.y+c.h-9,c2,1,1,'#000');
  if(c.id==='F'){const r=c.w>>1;pxC(mx,my,r,on?'rgba(200,60,34,.62)':'rgba(140,26,20,.5)',on?'#ffd08a':'#ff7a66');const kx=mx+clamp(on?stk.dx*.6:0,-r*.45,r*.45),ky=my+clamp(on?stk.dy*.6:0,-r*.45,r*.45);
   pxC(kx,ky,Math.round(r*.5),on?'#e2503a':'rgba(214,62,44,.85)','#ffc0a8');const k=Math.round(kx),l=Math.round(ky)-2;R(k-8,l,5,1,'#fff');R(k+4,l,5,1,'#fff');R(k,l-8,1,5,'#fff');R(k,l+4,1,5,'#fff');text(bx,'FIRE',k+1,l+Math.round(r*.5)-6,'#fff',1,1,'#000');
   for(const d of [-1,1])for(let i=0;i<4;i++)R(mx-3+i,my+d*(r-5)+(d<0?3-i:i-3),7-i*2,1,'rgba(255,220,200,.75)');continue}
  rbox(c.x,c.y,c.w,c.h,on?'rgba(255,190,80,.4)':c.lab?'rgba(120,84,14,.78)':'rgba(30,33,40,.62)',c.lab?GLD:ln);
  if(c.id==='L'||c.id==='R'){const d=c.id==='L'?-1:1,n=Math.round(Math.min(c.w,c.h)*.3);for(const [e,k] of [[1,'#000'],[0,col]])for(let i=0;i<n;i++)R(Math.round(mx+d*(n/2-i))+(d<0?0:-1)+e,my-i+e,1,i*2+1,k)}
  else if(c.id==='J'){const n=Math.round(Math.min(c.w,c.h)*.24),t=my-n-1;for(let i=0;i<n;i++)R(mx-i,t+i,i*2+1,1,col);R(mx-(n>>1)+1,t+n,(n>>1)*2-1,Math.round(n*.55),col);tag('JUMP')}
  else if(c.id==='W'){const k=c.w>=48?1:c.w>=36?.75:.6;R(c.x+3,c.y+3,c.w-6,c.h-14,'rgba(122,132,150,.55)');pic('g_'+P.g,mx,c.y+3+(c.h-14)/2,k);tag(big&&c.w>=38?'NEXT GUN':'GUN')}
  else if(c.id==='T'){const tx=Math.min(c.x+c.w*.72,c.x+c.w-13);pic('i_torch',Math.max(c.x+9,Math.min(c.x+c.w*.3,tx-16)),my-1,c.h>=38&&c.w>=42?1:.8,0,P.fl?1:.35);T7('X'+P.fl,tx,my-9,P.fl?col:'#ff6a5a',1);text(bx,'FIRE',tx,my+4,P.fl?'#ffb060':'#8a7a6a',1,1,'#000')}
  else if(c.id==='M'){pic('m_med',mx,my-6,c.w>=38&&c.h>=38?1:.75,0,P.med?1:.35);T7('X'+P.med,mx,c.y+c.h-10,P.med?col:'#ff6a5a',1)}
  else if(near)T7(near.k==='altar'?'+35%: PERK':near.k==='vend'?'BUY $'+vendP():LAB[near.k]||'USE',mx,my-3,'#fff',1)}
}
// nothing aims for you: a dotted line shows where the barrel points
function drawAim(){if(state!=='play'||P.dead||TRN||useMouse&&!touchUI)return;const c=Math.cos(P.a),s=Math.sin(P.a),r=Math.min(130,G().rng||130),hot=ctrl.F||tap.on||keys.KeyJ||keys.KeyX;
 for(let d=20;d<r;d+=7){const x=P.x+c*d,y=P.y-16+s*d;if(y>FY+2||y<CEIL)break;bx.globalAlpha=(hot?.85:.42)*(1-d/r*.75);R(uX(x),uY(y),1,1,'#ffe9b0')}bx.globalAlpha=1}
// names over guns lying around and over your head after a swap
function drawLabels(){if(state!=='play'||P.dead)return;
 for(const p of PK)if(p.k==='gun'&&Math.abs(p.x-P.x)<90){const x=uX(p.x),y=uY(p.y-22)+Math.round(Math.sin(T*4));T7(GUNS[p.g].n,x,y-8,GLD,1);text(bx,'DAMAGE '+(GUNS[p.g].ty==='flame'?'BURNS':gDmg(p.g)+(GUNS[p.g].pel>1?' X '+GUNS[p.g].pel:'')),x,y+2,WHT2,1,1,'#000')}
 if(P.nm>0&&!newG){bx.globalAlpha=Math.min(1,P.nm*2.5);T7(G().n,uX(P.x),uY(P.y-45),GLD,1);bx.globalAlpha=1}}
// a card for every gun you get: name, damage and what is special about it
function drawNewGun(){if(!newG||state!=='play'||P.dead)return;const g=newG.id,t=newG.t,a=t<.15?t/.15:t>3.7?Math.max(0,(4.2-t)/.5):1,w=Math.min(212,UW-12),h=62,x=Math.round((UW-w)/2),y=Math.round(sT+(PORT?6:4)-(1-Math.min(1,t/.15))*8),S2=gStat(g);bx.globalAlpha=a;
 R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,'rgba(16,18,22,.95)');R(x+1,y+1,w-2,1,GLD);tray(x+4,y+5,96,36);pic('b_'+g,x+52,y+23);T7(GUNS[g].n,x+52,y+46,GLD,1);
 T7('NEW GUN',x+w-5,y+5,GRNC,2);S2.slice(0,2).forEach((s,i)=>{const yy=y+17+i*11;text(bx,s[0],x+106,yy,GRY,1);T7(String(s[1]),x+w-5,yy-1,WHT2,2);statBar(x+106,yy+6,w-111,s[2],s[3],3)});
 GUNS[g].tr.forEach((s,i)=>text(bx,'+ '+s,x+106,y+42+i*8,'#c8e08a',1));bx.globalAlpha=1}
function drawBanner(){
 if(!BN)return;const t=BN.t,D=BN.small?2.2:2.8,a=t<.18?t/.18:t>D-.5?Math.max(0,(D-t)/.5):1;bx.globalAlpha=a;const cx=UW/2,dn=newG?.24:0;
 if(BN.small){const y=Math.round(uY(SH*(.17+dn)));T7(BN.big,cx,y,BN.col,1,UW>=300?2:1);if(BN.sub)T7(BN.sub,cx,y+(UW>=300?18:11),'#d8d5cc',1)}
 else{const y=Math.round(uY(SH*(.23+dn))),k=UW<230?3:4;T7(BN.big,cx,y,BN.col,1,k);const w=Math.round(Math.min(1,t*2.2)*Math.max(60,tw7(BN.sub)+20));R(cx-w/2,y+7*k+4,w,1,'rgba(236,233,224,.5)');if(BN.sub)T7(BN.sub.slice(0,Math.floor(t*40)),cx,y+7*k+8,'#c8c6be',1)}
 bx.globalAlpha=1}
// thoughts and voices float above your head
function drawSub(){
 if(!subCur||state==='title')return;const s=subCur.s,v=s.includes('"'),sd=touchUI?8:52,W=Math.min(UW-sd*2,250),L=wrap7(s,W);let n=subCur.n;const w=Math.max(...L.map(l=>tw7(l)));
 const cx=clamp(uX(P.x),w/2+sd,UW-w/2-sd),pY=near&&state==='play'&&!TRN&&Math.abs(uX(near.x)-cx)<w/2+30?uY(FY-(HGT[near.k]||40))-16:1e9,y=Math.round(Math.max(BN&&BN.small&&BN.t<2.1?uY(SH*.17)+(UW>=300?30:22):sT+2,Math.min(uY(P.y-(P.nm>0?56:46)),pY)-L.length*10));
 L.forEach((l,i)=>{const q=l.slice(0,Math.max(0,n));n-=l.length+1;if(!q)return;const x=Math.round(cx-tw7(l)/2);for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])T7(q,x+a,y+i*10+b,'#000',0,1,null);T7(q,x,y+i*10,v?'#ffe9a8':'#fff',0,1,null)})}
function drawPops(){for(const p of PU){const a=p.t>.7?Math.max(0,(1-p.t)/.3):1;bx.globalAlpha=a;T7(p.s,uX(p.x),uY(p.y)-p.t*12,p.c,1)}bx.globalAlpha=1}
// ================= menus =================
const card=(x,y,w,h,hov,c)=>{panel(x,y,w,h);if(hov){R(x+1,y+1,w-2,h-2,'rgba(255,255,255,.06)');R(x,y,w,1,c);R(x,y+h-1,w,1,c);R(x,y,1,h,c);R(x+w-1,y,1,h,c)}};
function cardGrid(items,cw,ch,top,draw,mc=99,gp=5){
 const cols=Math.max(1,Math.min(items.length,mc,Math.floor((UW-8)/(cw+gp)))),rows=Math.ceil(items.length/cols);
 items.forEach((it,i)=>{const r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,items.length-r*cols),x0=(UW-(inRow*(cw+gp)-gp))/2;draw(it,Math.round(x0+c*(cw+gp)),Math.round(top+r*(ch+gp)),i)});
 return top+rows*(ch+gp)}
const digit=(i,x,y)=>{if(!touchUI&&i<9)key(String(i+1),x,y,'#9aa0aa')};
// the coloured strip at the foot of a shop card: price, what is missing, or that you have it
function priceTag(it,x,y,w,h,hov){const can=!it.own&&!it.dis&&run.cash>=it.p,c=it.own?'#1f3a24':it.dis?'#1e2025':can?(hov?'#3f8f42':'#2c6b30'):'#3a1c1a';R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,c);R(x+1,y+1,w-2,1,'rgba(255,255,255,.18)');
 T7(it.own?'OWNED':it.dis?(it.max||'FULL'):can?'BUY  $'+it.p:'NEED $'+(it.p-run.cash)+(w>=88?' MORE':''),x+w/2,y+(h-7)/2,it.own?'#8ae0a0':it.dis?'#6a6f78':can?'#fff':'#e0a098',1)}
const inBox=(x,y,w,h,f)=>{bx.save();bx.beginPath();bx.rect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));bx.clip();f();bx.restore()};
const SHN={ar:'RIFLE',rifle:'HUNTER',lmg:'M. GUN'};// short names for small cards
// one gun: its picture, its name and how hard it hits
function gunCard(it,x,y,w,h,i,foot){
 const hov=!touchUI&&inR(mouse,{x,y,w,h}),big=h>=84,ph=h>=92?40:h>=78?35:h>=68?28:25,S2=gStat(it.gun||it.am),ow=it.own;card(x,y,w,h,hov,GLD);
 tray(x+3,y+3,w-6,ph,ow?'#3f5a48':'#525966',ow?'#22342a':'#2a2f37');inBox(x+4,y+1,w-8,ph+4,()=>pic('b_'+(it.gun||it.am),x+w/2,y+3+ph/2));digit(i,x+4,y+4);
 T7(tw7(it.n)>w-8?SHN[it.gun||it.am]||it.n:it.n,x+w/2,y+ph+5,ow?'#a8e8b4':WHT2,1);const fh=h>=78?14:12,by=y+ph+14,bn=Math.max(1,Math.min(3,Math.floor((y+h-fh-2-by)/7)));
 if(it.am){const o=P.own[it.am],q=GUNS[it.am];T7(it.d,x+w/2,by,'#d8c070',1);if(bn>1)statBar(x+5,by+10,w-10,o.r/q.max,'#d8c070')}
 else for(let k=0;k<bn;k++){const s=S2[k];text(bx,['DAMAGE','SPEED','RANGE'][k],x+5,by+k*7,'#a8adb6',1);statBar(x+32,by+k*7,w-37,s[2],s[3])}
 if(!it.am){const ty=by+bn*7+4,n=Math.min(2,Math.floor((y+h-fh-3-ty)/9));for(let k=0;k<n;k++)text(bx,'+ '+GUNS[it.gun].tr[k],x+5,ty+k*9,'#c8f08a',1)}
 foot(x+3,y+h-fh-2,w-6,fh,hov)}
function wideCard(it,x,y,w,h,i){
 const hov=!touchUI&&inR(mouse,{x,y,w,h}),pw=Math.min(62,Math.round(w*.46));card(x,y,w,h,hov,GLD);tray(x+3,y+3,pw,h-6,'#525966','#2a2f37');
 const n=it.ic==='b_torch'&&h<78?'m_torch':it.gun&&pf(it.ic).w>pw?'g_'+it.gun:it.ic,f=pf(n);if(it.ic==='b_torch'){bx.globalAlpha=.3+.08*Math.sin(T*9);R(x+4,y+4,pw-2,h-8,'#c8541a');bx.globalAlpha=1}inBox(x+4,y+4,pw-2,h-8,()=>pic(n,x+3+pw/2,y+h/2));digit(i,x+4,y+4);
 const tx=x+pw+7,tw2=w-pw-11;T7(it.n,tx,y+5,WHT2);wrap(it.d,Math.floor(tw2/4)).slice(0,2).forEach((l,j)=>text(bx,l,tx,y+16+j*7,'#c8ccd4',1));if(it.cnt&&h>50)T7(it.cnt,tx,y+(h>62?32:30),GLD);
 priceTag(it,tx-1,y+h-17,tw2+2,14,hov)}
function drawShop(){
 dim(.84);const items=shopItems(),dl=shopK==='dealer',gun=!dl&&shopTab<2,hd=PORT?40:24,ft=PORT?22:20,gp3=PORT?5:4;
 T7(dl?'BACK ROOM DEALS':'TRADER',8,8,'#ff8ac8',0,UW>=400&&!dl?2:1);T7('$ '+run.cash,UW-8,PORT?6:5,ORG,2,2);
 if(!dl){const mL=UW-14-tw7('$ '+Math.max(999,run.cash),2),t2=PORT?Math.floor((UW-16)/3):Math.min(74,Math.floor((mL-(UW>=400?86:50)-8)/3)),x0=PORT?6:Math.round(Math.min(UW/2-(t2*3+8)/2,mL-t2*3-8));TABS.forEach((t,i)=>{const x=x0+i*(t2+(PORT?2:4)),y=PORT?21:4,on=i===shopTab,hov=!touchUI&&inR(mouse,{x,y,w:t2,h:17});btns.push({x,y,w:t2,h:17,fn:()=>{shopTab=i},dis:false});R(x,y,t2,17,'#000');R(x+1,y+1,t2-2,15,on?'#7a2a58':hov?'#2c2f36':'#1c1e23');if(on)R(x+1,y+14,t2-2,2,'#ff8ac8');T7(t,x+t2/2,y+5,on?'#fff':'#a8adb6',1)})}
 const av=UH-hd-ft;
 if(!items.length){T7('YOU ONLY OWN THE PISTOL.',UW/2,hd+av*.35,WHT2,1);T7('IT NEVER RUNS DRY.',UW/2,hd+av*.35+13,GRY,1)}
 else if(gun){const cols=PORT?2:4,rows=PORT?4:2,cw=Math.min(112,Math.floor((UW-8)/cols)-gp3),ch=Math.min(112,Math.floor(av/rows)-gp3);
  cardGrid(items,cw,ch,hd+Math.max(0,(av-Math.ceil(items.length/cols)*(ch+gp3))/2),(it,x,y,i)=>{btns.push({x,y,w:cw,h:ch,fn:()=>buy(it),dis:false});gunCard(it,x,y,cw,ch,i,(a,b,c,d,hov)=>priceTag(it,a,b,c,d,hov))},cols,gp3)}
 else{const cols=PORT?1:dl?2:3,rows=Math.ceil(items.length/cols),cw=Math.min(PORT?230:150,Math.floor((UW-8)/cols)-5),ch=Math.min(88,Math.floor(av/rows)-5);
  cardGrid(items,cw,ch,hd+Math.max(0,(av-rows*(ch+5))/2),(it,x,y,i)=>{btns.push({x,y,w:cw,h:ch,fn:()=>buy(it),dis:false});if(it.gun){gunCard(it,x,y,cw,ch,i,(a,b,c,d,hov)=>priceTag(it,a,b,c,d,hov));const s=it.d,w=tw(s)+6;R(x+cw-w-4,y+4,w,9,'#c8321e');text(bx,s,x+cw-w-1,y+6,'#fff',1)}else wideCard(it,x,y,cw,ch,i)},cols)}
 btn(UW/2-55,UH-19,110,16,'CONTINUE',closeUI,{pri:1});
 items.forEach((it,i)=>{if(kp['Digit'+(i+1)])buy(it)});
 if(!dl){if(kp.Tab||kp.ArrowRight||kp.KeyD)shopTab=(shopTab+1)%3;if(kp.ArrowLeft||kp.KeyA)shopTab=(shopTab+2)%3}
 if(kp.Escape||kp.Enter)closeUI()}
// ---- the bag ----
function drawBag(){
 dim(.86);const g=bagS,q=GUNS[g],own=!!P.own[g],inH=P.g===g,o=P.own[g],hd=20;T7('GUN BAG',8,6,GLD,0,UW>=400?2:1);T7(GO.filter(i=>P.own[i]).length+' / '+GO.length+' GUNS',UW>=400?104:66,UW>=400?10:6,GRY);
 btn(UW-(PORT?52:66),3,PORT?46:60,16,'CLOSE',closeUI,{pri:1});
 // the card
 const cw=PORT?UW-12:Math.min(210,Math.round(UW*.5)),ch=PORT?Math.min(212,UH-hd-138):UH-hd-9,cx0=PORT?6:UW-6-cw,cy=hd+4;panel(cx0,cy,cw,ch);
 const f=pf('b_'+g),k2=cw-8>=f.w*2&&ch>=168?2:1,ph=k2===2?66:Math.min(46,Math.max(38,ch*.26|0));tray(cx0+4,cy+4,cw-8,ph,own?'#5a6270':'#30343c',own?'#2c323b':'#1c1f24');pic('b_'+g,cx0+cw/2,cy+4+ph/2,k2,own?0:1);if(!own)lock(Math.round(cx0+cw/2)-3,Math.round(cy+ph/2));
 let y=cy+ph+9;const nk=ch>=180&&tw7(q.n,2)<cw-60?2:1;T7(q.n,cx0+6,y,own?WHT2:'#9aa0aa',0,nk);T7(inH?'IN HAND':own?(q.inf?'NO LIMIT':'AMMO '+o.m+' / '+o.r):'$'+q.price,cx0+cw-6,y+(nk-1)*3,inH?GRNC:own?'#d8c070':ORG,2);y+=7*nk+5;
 const st=gStat(g),bh=17,left=cy+ch-bh-6-y,tl=q.tr.length*10,rh=clamp(Math.floor((left-tl-2)/5),7,13);
 st.forEach((s,i)=>{const yy=y+i*rh;if(yy+7>cy+ch-bh-5)return;T7(s[0],cx0+6,yy,'#a8adb6');statBar(cx0+68,yy+1,cw-68-62,s[2],own?s[3]:'#5c616b');T7(String(s[1]),cx0+cw-6,yy,WHT2,2)});y+=5*rh+2;
 q.tr.forEach((s,i)=>{const yy=y+i*10;if(yy+7<=cy+ch-bh-4)T7('+ '+s,cx0+6,yy,own?'#c8e08a':'#8a927a')});
 btn(cx0+4,cy+ch-bh-4,cw-8,bh,inH?'IN YOUR HANDS':own?'EQUIP':'BUY IT FROM A TRADER : $'+q.price,()=>{if(own){setGunNow(g);closeUI()}},{grn:own&&!inH,dis:!own||inH});
 // the nine slots
 const gx=6,gw=PORT?UW-12:UW-18-cw,gy=PORT?cy+ch+5:cy,gh=PORT?UH-gy-5:ch,sw=Math.floor((gw-8)/3),sh=Math.floor((gh-8)/3);
 GO.forEach((id,i)=>{const x=gx+(i%3)*(sw+4),yy=gy+Math.floor(i/3)*(sh+4),w=P.own[id],on=id===bagS,hov=!touchUI&&inR(mouse,{x,y:yy,w:sw,h:sh});btns.push({x,y:yy,w:sw,h:sh,fn:()=>bagPickG(id),dis:false,q:1});
  tray(x,yy,sw,sh,w?(on?'#6a7484':'#444b57'):'#24272d',w?'#23272e':'#16181c');const c=on?GLD:hov?'#c8ccd4':w?'#5a616d':'#2c2f36';R(x,yy,sw,1,c);R(x,yy+sh-1,sw,1,c);R(x,yy,1,sh,c);R(x+sw-1,yy,1,sh,c);if(on){R(x+1,yy+1,sw-2,1,c);R(x+1,yy+sh-2,sw-2,1,c)}
  const k=pf('g_'+id).w+4>sw?.8:1;pic('g_'+id,x+sw/2,yy+sh/2-(sh>=30?4:0),k,w?0:1);if(id===P.g)R(x+3,yy+3,4,4,GRNC);if(sh>=30)text(bx,SHN[id]||GUNS[id].n,x+sw/2,yy+sh-8,w?WHT2:'#7a7f88',1,1);if(!touchUI)text(bx,String(i+1),x+sw-5,yy+3,w?'#c8ccd4':'#5a5e66',1)});
 for(let i=0;i<9;i++)if(kp['Digit'+(i+1)])bagPickG(GO[i]);const m=(kp.ArrowRight||kp.KeyD?1:0)-(kp.ArrowLeft||kp.KeyA?1:0)+(kp.ArrowDown||kp.KeyS?3:0)-(kp.ArrowUp||kp.KeyW?3:0);if(m)bagS=GO[(GO.indexOf(bagS)+m+9)%9];
 if(kp.Enter||kp.Space||kp.KeyE){if(own&&!inH)setGunNow(g);if(own)closeUI();else S.deny()}else if(kp.Escape||kp.KeyB||kp.Tab||kp.KeyQ)closeUI()}
// ---- the armory rack ----
function drawRack(){
 dim(.8);const L=rackL.map(g=>({gun:g,n:GUNS[g].n})),cols=PORT?1:L.length,cw=PORT?Math.min(170,UW-14):Math.min(128,Math.floor((UW-8)/3)-5),av=UH-62,ch=PORT?Math.min(108,Math.floor(av/L.length)-5):Math.min(120,av),top=Math.round(34+(av-(PORT?L.length:1)*(ch+5))/2);
 T7('ARMORY',UW/2,6,GLD,1,2);T7(PORT?'TAKE ONE. THE ALARM GOES OFF.':'TAKE ONE GUN. IT SETS OFF THE ALARM.',UW/2,23,'#ff8a7a',1);
 cardGrid(L,cw,ch,top,(it,x,y,i)=>{btns.push({x,y,w:cw,h:ch,fn:()=>takeRack(it.gun),dis:false});gunCard(it,x,y,cw,ch,i,(a,b,c,d,hov)=>{R(a,b,c,d,'#000');R(a+1,b+1,c-2,d-2,hov?'#8f6a16':'#6b4e10');T7('TAKE IT',a+c/2,b+(d-7)/2,'#fff',1)})},cols);
 btn(UW/2-55,UH-20,110,16,'LEAVE IT',()=>setState('play'));L.forEach((it,i)=>{if(kp['Digit'+(i+1)])takeRack(it.gun)});if(state==='rack'&&(kp.Escape||kp.KeyE))setState('play')}
const TAG={shop:'TRADER',boss:'LOBBY',start:'TOP',perk:'CACHE',lock:'LOCK',surv:'RESCUE',fire:'FIRE',gamble:'LUCKY',elite:'SCREAM',hunt:'HUNT',nest:'NEST',wave:'HORDE',quiet:'QUIET',chase:'CHASE',arm:'ARMORY',statue:'STATUES',hatch:'EGGS'},TAGC={shop:GRNC,boss:'#ff6a5a'};
function drawElevUI(){
 dim(.8);const fl=[];for(let f=TOP;f>=1;f--){const F=FLR.get(f);if(F&&F.vis)fl.push(f)}
 const bw=PORT?56:58,bh=30,cols=Math.max(1,Math.min(fl.length,6,Math.floor((UW-12)/(bw+4)))),rows=Math.ceil(fl.length/cols),H=rows*(bh+4)+50,top=Math.max(4,Math.round((UH-H)/2));
 T7('ELEVATOR',UW/2,top,WHT2,1);text(bx,'GO BACK TO ANY FLOOR YOU REACHED',UW/2,top+12,GRY,1,1);
 fl.forEach((f,i)=>{const r=i/cols|0,c=i%cols,inRow=Math.min(cols,fl.length-r*cols),x=Math.round((UW-(inRow*(bw+4)-4))/2+c*(bw+4)),y=top+23+r*(bh+4),here=f===cur.f,ty=run.plan[f],hov=!touchUI&&inR(mouse,{x,y,w:bw,h:bh});btns.push({x,y,w:bw,h:bh,fn:()=>rideTo(f),dis:here});
  card(x,y,bw,bh,hov&&!here,GLD);T7(f+'F',x+bw/2,y+6,here?GLD:WHT2,1);text(bx,here?'YOU':TAG[ty]||(FLR.get(f).clr?'CLEAR':''),x+bw/2,y+19,here?GLD:TAGC[ty]||GRY,1,1)});
 btn(UW/2-50,top+27+rows*(bh+4),100,17,'CLOSE',closeUI,{pri:1});if(kp.Escape||kp.KeyE)closeUI()}
function drawPerk(){
 dim(.8);if(!uiP)return;const cw=PORT?Math.min(200,UW-14):Math.min(128,Math.floor((UW-8)/3)-5),ch=PORT?74:98,rows=PORT?uiP.length:1,top=Math.max(20,Math.round(UH/2-rows*(ch+5)/2));T7('CHOOSE A PERK',UW/2,top-17,GLD,1,UW>=300?2:1);
 cardGrid(uiP,cw,ch,top+3,(p,x,y,i)=>{const hov=!touchUI&&inR(mouse,{x,y,w:cw,h:ch});btns.push({x,y,w:cw,h:ch,fn:()=>choosePerk(p),dis:false});card(x,y,cw,ch,hov,GLD);tray(x+3,y+3,cw-6,30,'#5a4a26','#2c2414');
  icon(bx,p.ic,x+cw/2-iw(p.ic)*1.5,y+18-ih(p.ic)*1.5,3);T7(p.n,x+cw/2,y+38,WHT2,1);wrap7(p.d,cw-12).slice(0,3).forEach((l,j)=>T7(l,x+cw/2,y+50+j*10,'#b8bdc6',1));
  if(p.max>1&&ch>80)text(bx,'LEVEL '+(P.pk[p.id]+1)+' / '+p.max,x+cw/2,y+ch-9,'#8a909c',1,1);digit(i,x+5,y+5)},PORT?1:3);
 uiP.forEach((p,i)=>{if(kp['Digit'+(i+1)])choosePerk(p)})}
function drawGamble(){
 dim(.8);const w=170,h=150,x=(UW-w)>>1,y=Math.max(4,(UH-h)>>1);panel(x,y,w,h);T7('LUCKY BOX',UW/2,y+7,'#d88aff',1,1);
 tray(UW/2-54,y+18,108,50,gam.spin>0?'#5a2a78':'#4a2a60','#1a0d22');const gp=GUNS[gam.ic]?'b_'+gam.ic:{med:'b_med',ammo:'b_ammo',cash:'b_cash'}[gam.ic];if(gp)pic(gp,UW/2,y+43);else icon(bx,gam.ic,UW/2-iw(gam.ic)*1.5,y+43-ih(gam.ic)*1.5,3);
 const r=gam.res;T7(gam.spin>0?'...':r?r.n:'TRY YOUR LUCK',UW/2,y+75,r&&(r.k==='dud'||r.k==='zed')?'#ff6a5a':WHT2,1);
 const busy=gam.spin>0||gam.after>0,p=gPrice(gam.it);btn(x+8,y+88,w-16,18,'SPIN $'+p,spin,{gold:1,dis:busy||run.cash<p});btn(x+8,y+109,w-16,17,gam.it.free?'FREE SPIN (AD)':'FREE SPIN USED',freeSpin,{dis:busy||!gam.it.free});btn(x+8,y+129,w-16,16,'LEAVE',closeUI,{dis:busy});
 if(!busy){if(kp.Enter||kp.Space)spin();if(kp.Escape)closeUI()}}
const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function star(x,y,on,k=1){const m=['...#...','...#...','#######','.#####.','..###..','.##.##.','.#...#.'];for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(m[j][i]==='#')R(x+i*k,y+j*k,k,k,on?(j<3?'#ffe27a':'#e8b02c'):'#33353b')}
function drawDead(){
 dim(.5);const top=Math.max(6,Math.round(UH/2-68));T7('YOU TURNED',UW/2,top,'#9ac84a',1,3);T7('INFECTION 100%',UW/2,top+26,'#e8705a',1);T7('ON '+run.f+'F  '+SG.n,UW/2,top+38,WHT2,1);
 text(bx,'KILLS '+run.kills+'   HEADSHOTS '+run.heads+'   CASH $'+run.earned,UW/2,top+51,'#b0b5be',1,1,'#000');let y=top+62;
 if(!run.revived){btn(UW/2-72,y,144,21,'CURE ME (WATCH AD)',revive,{gold:1});y+=25}
 btn(UW/2-72,y,144,20,'TRY AGAIN',retry,{pri:1});btn(UW/2-72,y+24,144,17,'BUILDINGS',()=>showTitle(SGI));if(kp.Enter)retry()}
function drawWin(){
 dim(.62);const nx=SGI<NBLD-1,top=Math.max(5,Math.round(UH/2-(nx?74:64)));T7(UW<240?'ESCAPED!':'YOU MADE IT OUT!',UW/2,top,GRNC,1,2);T7(SG.n+' CLEARED',UW/2,top+19,WHT2,1);
 const N=STARN();run.stars.forEach((s,i)=>{const w=UW<240?64:104,x=Math.round(UW/2+(i-1)*w);star(x-10,top+31,s,3);text(bx,UW<240?['ESCAPED',SG.ob,'FAST'][i]:N[i],x,top+56,s?'#ffe27a':'#7a7e86',1,1,'#000')});
 text(bx,'TIME '+mmss(run.t)+'   KILLS '+run.kills+'   HEADSHOTS '+run.heads,UW/2,top+67,'#b0b5be',1,1,'#000');let y=top+78;
 if(nx){if(run.first)text(bx,'NEW BUILDING UNLOCKED: '+STG[SGI+1].n,UW/2,y,GLD,1,1,'#000');btn(UW/2-76,y+9,152,21,'NEXT BUILDING',nextStage,{pri:1});y+=34}
 else{T7('ALL FIVE BUILDINGS BEHIND YOU.',UW/2,y,GLD,1);y+=14}
 btn(UW/2-76,y,74,18,'REPLAY',retry,{pri:!nx});btn(UW/2+2,y,74,18,'BUILDINGS',()=>showTitle(Math.min(NBLD-1,SGI+1)));if(kp.Enter)nx?nextStage():retry()}
function toggleMute(){SV.mute=SV.mute?0:1;setVol();save()}
function drawPause(){
 dim(.72);const top=Math.max(8,Math.round(UH/2-52));T7('PAUSED',UW/2,top,WHT2,1,2);btn(UW/2-62,top+22,124,21,'RESUME',resume,{pri:1});btn(UW/2-62,top+47,124,18,SV.mute?'SOUND : OFF':'SOUND : ON',toggleMute);btn(UW/2-62,top+69,124,18,'QUIT',()=>showTitle(SGI));
 if(!touchUI){text(bx,'A/D MOVE   W JUMP   MOUSE AIM AND SHOOT   R RELOAD   E USE',UW/2,UH-21,'#9aa0aa',1,1,'#000');text(bx,'B GUN BAG   Q NEXT GUN   F THROW TORCH   C CURE',UW/2,UH-12,'#9aa0aa',1,1,'#000')}else T7('DRAG THE RED PAD TO AIM',UW/2,UH-14,'#b0b5be',1);if(kp.Escape||kp.KeyP||kp.Enter)resume()}
// ---- title: pick a building ----
const FAC=[];
function facade(i){if(FAC[i])return FAC[i];const w=30,h=44,c=mk(w,h),g=c.getContext('2d'),R2=rng(50+i),r=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(Math.round(x),Math.round(y),a,b)};
 if(i===0){r(3,10,24,34,'#6a4432');for(let y=11;y<44;y+=3)for(let x=3+(y%2);x<27;x+=4)r(x,y,3,1,'#7a5240');r(1,8,28,3,'#3a2a24');r(6,3,4,6,'#4a322a');for(let k=0;k<4;k++)r(20-k,4+k,2+k,1,'#3a2a24');for(let y=0;y<4;y++)for(let x=0;x<4;x++){const L=R2()<.55;r(5+x*6,14+y*7,3,4,L?'#ffc870':'#2a2226');if(L)r(5+x*6,16+y*7,3,1,'#c8863c')}r(12,38,6,6,'#2a1a14');r(13,39,4,5,'#c87a3a')}
 else if(i===1){r(5,6,20,38,'#38283a');r(8,2,14,5,'#463246');r(14,0,2,3,'#c8a04a');r(5,6,20,1,'#c8a04a');r(5,20,20,1,'#8a6a34');for(let x=8;x<25;x+=5)r(x,7,1,33,'#4a364c');for(let y=0;y<9;y++)for(let x=0;x<4;x++)r(6+x*5,9+(y*3.4|0),2,2,R2()<.12?'#f0f4ff':'#17121c');r(10,38,10,6,'#8a2030');r(11,40,3,4,'#120c12');r(16,40,3,4,'#120c12');r(9,36,12,2,'#c8a04a')}
 else if(i===2){r(1,12,28,32,'#5c645e');r(1,12,28,2,'#7a827a');r(4,7,8,5,'#4a514c');r(19,3,1,9,'#8a908a');r(20,3,4,2,'#c8362a');for(let y=0;y<5;y++)for(let x=0;x<5;x++)r(4+x*5,17+y*5,3,3,R2()<.4?'#a8d84a':'#1c221c');r(9,36,12,8,'#22261f');for(let k=0;k<30;k+=4)r(k,34,2,2,'#e0b030');r(12,37,6,6,'#d8b030');r(14,38,2,3,'#22261f')}
 else if(i===3){for(let k=0;k<9;k++){r(8-k*.7,5+k,2+k*1.4|0,1,'#5a3a5c');r(21-k*.6,2+k,2+k*1.2|0,1,'#6a4468')}r(2,14,26,30,'#8a6a84');r(17,11,10,33,'#9a7892');r(2,14,15,1,'#c8a4bc');r(17,11,10,1,'#d8b4cc');for(let y=16;y<44;y+=4)r(2,y,26,1,'#7a5c76');for(const [x,y] of [[4,18],[10,18],[4,27],[10,27],[20,15],[20,24]]){const L=R2()<.7;r(x,y,4,5,'#4a3448');r(x+1,y+1,2,3,L?'#ffb8dc':'#241c26')}r(22,6,2,2,'#ffe08a');r(11,35,8,9,'#4a2c44');r(12,36,6,8,'#c86a8a');r(16,40,1,1,'#ffe08a');r(3,39,4,5,'#8a5f3a');r(3,38,1,1,'#8a5f3a');r(6,38,1,1,'#8a5f3a');r(4,40,1,1,'#17110f');r(6,40,1,1,'#17110f');r(24,36,3,8,'#b8545c')}
 else{r(4,7,22,37,'#4a2622');r(4,7,22,1,'#7a4238');for(let k=0;k<26;k++){const x=4+R2()*20,y=8+R2()*32;r(x,y,3,2,R2()<.5?'#6a342c':'#5a2c28')}for(const [x,y] of [[7,12],[14,11],[20,14],[7,21],[19,22],[13,19]]){r(x,y,4,4,'#2a1210');r(x+1,y+1,2,2,'#ffae4a')}for(const [x,d] of [[2,5],[27,3],[0,13],[28,14]])for(let y=d;y<44;y+=1)r(x+Math.sin(y*.42+d)*1.8,y,2,1,y%5?'#8a4a3e':'#a85e4c');r(9,29,12,15,'#2a0f10');r(11,31,8,13,'#c2473c');r(13,33,4,9,'#ff9a5a');r(14,35,2,5,'#ffe0a0');r(11,3,2,5,'#8a4a3e');r(17,1,2,7,'#8a4a3e')}
 return FAC[i]=c}
const lock=(x,y)=>{R(x+1,y,5,1,'#c8ccd4');R(x,y+1,1,4,'#c8ccd4');R(x+6,y+1,1,4,'#c8ccd4');R(x-1,y+4,9,7,'#d8a83e');R(x+3,y+6,1,3,'#3a2a10')};
function play1(i){initAudio();SV.last=i;save();newRun(i)}
const bigT=()=>UW>=400&&UH>=215;// room for the large logo
function drawTitle(){
 const cx=UW/2,k=bigT()?4:3,jit=Math.random()<.03?1:0,w1=tw7('FLOOR',k),w2=tw7('PANIC',k),gp2=8,x0=Math.round(cx-(w1+w2+gp2)/2),ty=PORT?26:bigT()?5:3;
 T7('FLOOR',x0+jit,ty,WHT2,0,k,'#2a2a2e');T7('PANIC',x0+w1+gp2,ty,RED,0,k,'#3a0a08');
 const s=STG[selS],op=selS<SV.un,sv=SV.st[selS],pw=PORT?UW-10:Math.min(190,Math.round(UW*.45)),tw1=PORT?UW-10:UW-14-pw,cw=Math.min(54,Math.floor((tw1+4)/NBLD)-4),bh=UH-Math.round((bigT()?36:27)+SH*WS/US)-6,ch=PORT?60:Math.max(54,Math.min(60,bh)),y0=PORT?Math.round(sB+12):UH-ch-5,tx=PORT?Math.round(cx-(NBLD*(cw+4)-4)/2):5;
 STG.forEach((q,i)=>{const x=tx+i*(cw+4),y=y0,o=i<SV.un,on=i===selS,hov=!touchUI&&inR(mouse,{x,y,w:cw,h:ch}),st=SV.st[i];btns.push({x,y,w:cw,h:ch,fn:()=>{if(on){if(o)play1(i);else S.deny()}else showTitle(i)},dis:false});
  tray(x,y,cw,ch,on?'#3a3f4a':'#22252b',on?'#1a1c21':'#101114');const bc=on?q.col:hov?'#a8adb6':'#3a3d45';R(x,y,cw,1,bc);R(x,y+ch-1,cw,1,bc);R(x,y,1,ch,bc);R(x+cw-1,y,1,ch,bc);if(on){R(x+1,y+1,cw-2,1,bc);R(x+1,y+ch-2,cw-2,1,bc)}
  bx.globalAlpha=o?1:.38;bx.drawImage(facade(i),Math.round(x+cw/2-15),y+3);bx.globalAlpha=1;if(!o)lock(Math.round(x+cw/2)-3,y+18);
  if(o)for(let z=0;z<3;z++){const on2=(st.star|0)>>z&1;R(x+cw/2-7+z*5,y+ch-7,3,3,on2?'#ffd24a':'#3f424a')}else T7(String(i+1),x+cw/2,y+ch-10,'#7a7e86',1)});
 // the chosen building
 const px=PORT?5:UW-5-pw,py=PORT?y0+ch+5:y0,ph=PORT?100:ch;R(px,py,pw,ph,'#000');R(px+1,py+1,pw-2,ph-2,'#131519');R(px,py,pw,1,s.col);R(px,py+ph-1,pw,1,s.col);R(px,py,1,ph,s.col);R(px+pw-1,py,1,ph,s.col);
 T7(s.n,px+6,py+5,s.col);T7(s.fl+' FLOORS',px+pw-6,py+5,GRY,2);const tl=wrap(op?s.ds:'CLEAR '+STG[selS-1].n+' TO UNLOCK THIS ONE.',Math.floor((pw-12)/4));(PORT&&op?tl.concat(wrap(s.ds2,Math.floor((pw-12)/4))):tl).slice(0,PORT?4:2).forEach((l,i)=>text(bx,l,px+6,py+16+i*8,'#c8c6be',1));
 const by=py+ph-(PORT?31:27),bw=PORT?pw-12:Math.min(96,pw*.52|0),bx0=px+pw-bw-6;for(let q=0;q<3;q++)star(px+(PORT?pw/2-34:6)+q*(PORT?24:14),by-(PORT?22:-1)+(PORT?0:4),(sv.star|0)>>q&1,PORT?2:1.7|0||1);if(!PORT){const t=sv.win?'BEST '+mmss(sv.fast):sv.best?'BEST '+sv.best+'F':'';text(bx,t,px+6,by+15,GRY,1)}
 btn(bx0,by,bw,PORT?26:22,op?'PLAY':'LOCKED',()=>op?play1(selS):S.deny(),{pri:op,dis:!op,k:op?2:1});
 btns.push({x:UW-24,y:0,w:24,h:22,fn:toggleMute,dis:false});R(UW-16,7,2,4,'#c8ccd2');R(UW-14,5,2,8,'#c8ccd2');if(SV.mute){R(UW-10,7,1,1,RED);R(UW-9,8,1,2,RED);R(UW-8,7,1,1,RED);R(UW-10,10,1,1,RED);R(UW-8,10,1,1,RED)}else{R(UW-10,7,1,4,'#c8ccd2');R(UW-8,5,1,8,'#c8ccd2')}
 if((kp.Enter||kp.Space)&&op)play1(selS);
 else if((kp.ArrowRight||kp.KeyD)&&selS<NBLD-1)showTitle(selS+1);else if((kp.ArrowLeft||kp.KeyA)&&selS>0)showTitle(selS-1)}
function drawCross(){
 if(!useMouse||touchUI||!mouse.in||state!=='play'||P.dead)return;const x=Math.round(mouse.x),y=Math.round(mouse.y);if(y>sB+4){drawArrow(x,y);return}const g=Math.round(3+(P.rec+P.bl*.8)*4+(P.mv||!P.onG?1.5:0)+(G().pel>1?2:0));
 const wx=mwx(),wy=mwy(),hot=P.tk||Z.some(z=>!z.dead&&z.st!=='lurk'&&z.al>.3&&Math.abs(z.x-wx)<z.t.w/2+1&&wy>z.y-zh(z)&&wy<z.y+1&&!inDark(z.x)),c=P.rl>0?'#8a8f9a':hot?'#ff5a48':'#fff';
 for(const [a,b,w,h] of [[-g-4,0,5,1],[g,0,5,1],[0,-g-4,1,5],[0,g,1,5]]){R(x+a,y+b+1,w,h,'rgba(0,0,0,.6)');R(x+a,y+b,w,h,c)}
 if(P.rl>0){R(x-7,y+g+7,15,2,'#222');R(x-7,y+g+7,Math.round(15*(1-P.rl/P.rlMax)),2,GLD)}else if(P.own[P.g].m<=Math.ceil(magOf(P.g)*.25))T7(String(P.own[P.g].m),x+g+3,y+g,P.own[P.g].m?'#ffab5a':'#ff5a4a')}
function drawArrow(x,y){for(let i=0;i<8;i++)R(x-1,y+i-1,Math.ceil(i*.7)+3,1,'#000');for(let i=0;i<8;i++)R(x,y+i,Math.max(1,Math.ceil(i*.6)),1,'#fff');R(x,y+8,2,2,'#fff')}
function drawMenuCursor(){if(touchUI||!mouse.in||state==='play'&&!TRN&&!P.dead)return;drawArrow(Math.round(mouse.x),Math.round(mouse.y))}
function drawOverlay(){
 btns=[];bx.clearRect(0,0,UW,UH);sT=(STY-SH/2*WS)/US;sB=(STY+SH/2*WS)/US;
 if(state==='title'){TC=[];drawTitle();drawMenuCursor();return}
 if(PLAYS.has(state)){if(state!=='ride'){drawAim();drawLabels()}drawPops();if(state!=='ride'){drawPrompt();drawSub()}drawHUD();if(state!=='ride'){drawBanner();drawNewGun()}if(touchUI&&state==='play'&&!P.dead&&!TRN)drawTouch();else TC=[]}else TC=[];
 switch(state){case 'shop':drawShop();break;case 'bag':drawBag();break;case 'rack':drawRack();break;case 'perk':drawPerk();break;case 'gamble':drawGamble();break;case 'elev':drawElevUI();break;case 'dead':drawDead();break;case 'win':drawWin();break;case 'pause':drawPause();break;case 'busy':dim(.4);T7('...',UW/2,UH/2,WHT2,1);break}
 drawCross();drawMenuCursor()}
