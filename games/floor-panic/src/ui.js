// ================= HUD & menus: text sits in the black bars, the strip stays clean =================
const uX=x=>((x-cam.x-VW/2)*RS-GX.fx)/RS*WS*GX.zoom/US+DW/US/2,uY=y=>(STY+GX.py+(y-SH/2)*WS*GX.zoom)/US;
let sT=30,sB=140;// top and bottom edge of the strip in HUD pixels (without camera zoom)
const RED='#e2372c',WHT2='#ece9e0',GRY='#8d9096',ORG='#ff9d2e',GRNC='#58d068';
function btn(x,y,w,h,label,fn,o={}){
 x=Math.round(x);y=Math.round(y);const hov=!touchUI&&inR(mouse,{x,y,w,h}),dis=!!o.dis;
 btns.push({x,y,w,h,fn,dis});
 const bg=dis?'#131417':o.pri?(hov?'#c42f26':'#9a1f1a'):o.gold?(hov?'#8f6a16':'#6b4e10'):(hov?'#2c2f36':'#191b20');
 R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,bg);R(x+1,y+1,w-2,1,'rgba(255,255,255,.16)');R(x+1,y+h-2,w-2,1,'rgba(0,0,0,.35)');
 T7(label,x+w/2,y+(h-7)/2,dis?'#55585e':WHT2,1);
}
function panel(x,y,w,h){x=Math.round(x);y=Math.round(y);R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,'#1b1d22');R(x+2,y+2,w-4,h-4,'#0b0c0f')}
const dim=(a=.6)=>R(0,0,UW,UH,`rgba(0,0,0,${a})`);
// a key cap: outlined box with a letter
function key(s,x,y,c=WHT2,on=1){const w=Math.max(11,tw7(s)+6);x=Math.round(x);y=Math.round(y);R(x,y,w,11,'rgba(0,0,0,.75)');R(x+1,y,w-2,1,c);R(x+1,y+10,w-2,1,c);R(x,y+1,1,9,c);R(x+w-1,y+1,1,9,c);if(on)T7(s,x+w/2+.5,y+2,c,1,1,null);return w}
const ammoTxt=()=>{const o=P.own[P.g];return o.m+' / '+(G().inf?'--':o.r)};
const ammoCol=()=>{const o=P.own[P.g],mag=magOf(P.g);return o.m===0?'#ff5a4a':o.m<=Math.ceil(mag*.25)?'#ffab5a':WHT2};
const PLAYS=new Set(['play','stairs','busy','ride']);
function gadget(){// one line per building: the thing you have to look after
 if(SGI===0)return['SAVED : '+run.obj+' / '+run.objT,GRNC];
 if(SGI===1)return cur.type==='shop'?['POWER : SAFE',GRNC]:cur.pw?['POWER : ON  '+run.obj+' / '+run.objT,'#ffd76a']:['POWER : OFF  '+run.obj+' / '+run.objT,'#7f96d8'];
 const g=cur.gas;if(!g||g.off)return['AIR : CLEAN  '+run.obj+' / '+run.objT,GRNC];
 if(!g.on)return['GAS IN '+Math.max(0,Math.ceil(g.wait-g.t))+' S','#b8d44a'];
 const m=Math.round((cur.er?P.x-g.x:g.x-P.x)/8);return m<0?[Math.sin(T*14)>0?'GAS : GET OUT!':'','#ff5a4a']:['GAS : '+m+' M',m<9?'#ffab3a':'#b8d44a']}
function objective(){const ev=cur.ev;
 if(room){if(room.ev.k==='trap')return['SURVIVE',RED];if(room.k==='safe'&&room.inter.some(i=>i.k==='safe'&&i.on&&!i.used))return['CRACKING '+Math.round(room.inter.find(i=>i.k==='safe').p*100)+'%','#ffd76a'];if(room.ev.air!=null)return room.ev.air>0?['AIR '+Math.ceil(room.ev.air)+' S','#b8d44a']:['NO AIR!',RED];return['HOME '+room.d.num,GRY]}
 if(cur.type==='lock'&&ev.on)return['LOCKDOWN  '+Math.min(ev.k,ev.n)+' / '+ev.n,RED];
 if(cur.type==='surv'&&ev.st==='on')return['PROTECT THE SURVIVOR','#ffab3a'];
 if(cur.type==='fire'&&!ev.out)return['ESCAPE THE FIRE','#ff8a3a'];
 if(cur.type==='boss')return ev.done?['EXIT IS OPEN',GRNC]:SGI===1&&ev.aw?['FIGHT IT IN THE LIGHT','#ffe9a0']:SGI===2&&ev.aw?['SHOOT THE RED TANKS','#ff8a6a']:['GET TO THE EXIT',GRY];
 if(cur.type==='shop')return null;const n=run.plan[run.f-1];if(n==='shop')return['NEXT FLOOR : TRADER',GRNC];if(n==='boss')return['NEXT FLOOR : LOBBY',RED];
 return EVN[cur.type]&&!cur.clr?[EVN[cur.type],GRY]:null}
function drawHUD(){
 const cx=UW/2,ev=cur.ev,al=aliveN(),tot=(cur.zk||0)+al+(cur.res||0),tch=touchUI;
 // top centre
 const rd=state==='ride'&&RIDE,s=rd?rd.to>rd.from?'GOING UP':'GOING DOWN':run.f+'F'+(room?'':cur.type==='shop'?'  SAFE ROOM':cur.type==='boss'?'  '+(ev.done?'LOBBY':SG.bn):'  ZOMBIES : '+(al+(cur.res||0))+' / '+tot);
 const ty=PORT?14:tch?5:Math.max(5,sT-22);T7(s,cx,ty,rd?GRY:cur.type==='shop'||cur.clr?GRNC:RED,1);
 const b=room?null:ev.boss;
 if(!rd&&b&&!b.dead&&b.st!=='idle'){const w=Math.round(clamp(UW*.4,100,170)),x=Math.round(cx-w/2),y=ty+10;R(x-1,y-1,w+2,5,'#2a0c0a');R(x,y,w,3,'#160504');R(x,y,Math.round(w*Math.max(0,b.hp)/b.mhp),3,b.type==='king'&&!b.lit?'#6a628c':RED)}
 else if(!rd){const o=objective();if(o)text(bx,o[0],cx,ty+11,o[1],1,1,'#000')}
 const g=gadget(),hpc=P.hp<P.mhp*.3?(Math.sin(T*10)>0?'#ff6a5a':'#c22a22'):WHT2,hs='HP : '+Math.ceil(P.hp)+' / '+P.mhp,bw=78;
 if(!tch){
  T7(g[0],8,UH-28,g[1]);T7(hs,8,UH-17,hpc);R(8,UH-7,bw,2,'#2a0c0a');R(8,UH-7,Math.round(bw*Math.max(0,P.hp)/P.mhp),2,P.hp<P.mhp*.3?'#ff5a4a':'#c9382c');
  T7('$ '+run.cash,UW-8,UH-39,ORG,2);if(run.cgT>0){bx.globalAlpha=Math.min(1,run.cgT*3);T7('+'+run.cg,UW-14-tw7('$ '+run.cash),UH-39,'#ffd9a0',2);bx.globalAlpha=1}
  T7(G().n,UW-8,UH-28,GRY,2);T7(P.rl>0?'RELOADING':ammoTxt(),UW-8,UH-17,P.rl>0?'#ffd76a':ammoCol(),2);
  if(P.rl>0){R(UW-8-bw,UH-7,bw,2,'#2a2616');R(UW-8-bw,UH-7,Math.round(bw*(1-P.rl/P.rlMax)),2,'#ffd76a')}else{const mg=magOf(P.g);R(UW-8-bw,UH-7,bw,2,'#1c1c1e');R(UW-8-Math.round(bw*P.own[P.g].m/mg),UH-7,Math.round(bw*P.own[P.g].m/mg),2,'#a8aeb6')}
  // items on the left edge, weapons on the right edge
  const my=Math.round((sT+sB)/2);
  [['F','flare',P.fl],['C','med',P.med]].forEach(([k,ic,n],i)=>{const y=my-12+i*16,c=n?WHT2:'#5c5f66';key(k,7,y,c);icon(bx,ic,22,y+3,1);T7('X '+n,32,y+2,c)});
  const own=GO.filter(id=>P.own[id]),ci=own.indexOf(P.g),a=clamp(ci-1,0,Math.max(0,own.length-3)),vis=own.slice(a,a+3);
  vis.forEach((id,i)=>{const y=my-20+i*16,on=id===P.g,w=11;bx.globalAlpha=on?1:.42;key(String(GO.indexOf(id)+1),UW-7-w,y,on?WHT2:GRY);icon(bx,id,UW-12-w-iw(id),y+3,1);bx.globalAlpha=1});
  if(own.length<3)for(let i=own.length;i<3;i++){const y=my-20+i*16;bx.globalAlpha=.22;key('',UW-18,y,GRY,0);bx.globalAlpha=1}
 }else{
  const ry=PORT?sB+4:0,y0=PORT?sT-26:5;
  T7(hs,6,y0,hpc);R(6,y0+9,62,2,'#2a0c0a');R(6,y0+9,Math.round(62*Math.max(0,P.hp)/P.mhp),2,'#c9382c');text(bx,g[0],6,y0+14,g[1],1,0,'#000');
  T7(P.rl>0?'RELOAD':ammoTxt(),UW-20,y0,P.rl>0?'#ffd76a':ammoCol(),2);T7('$ '+run.cash,UW-20,y0+10,ORG,2);if(P.rl>0){R(UW-62,y0+8,42,1,'#2a2616');R(UW-62,y0+8,Math.round(42*(1-P.rl/P.rlMax)),1,'#ffd76a')}
 }
 // pause
 const px=UW-13,py=PORT?6:5;btns.push({x:px-3,y:py-4,w:16,h:18,fn:pause,dis:false});R(px+1,py,2,8,'#a8abb0');R(px+6,py,2,8,'#a8abb0');
 if(!tch&&UW>330&&run.t<14&&run.f===TOP&&!run.kit&&state==='play'){bx.globalAlpha=clamp(14-run.t,0,1);const l=useMouse?[['A','D'],'MOVE',['W'],'JUMP',['R'],'RELOAD',['E'],'USE']:[['A','D'],'MOVE',['W'],'JUMP',['J'],'SHOOT',['E'],'USE'];let w=0;for(const q of l)w+=Array.isArray(q)?q.length*13:tw(q)+9;let x=Math.round(cx-w/2);for(const q of l)if(Array.isArray(q))for(const k of q){key(k,x,UH-16,GRY);x+=13}else{text(bx,q,x+1,UH-13,GRY,1);x+=tw(q)+9}bx.globalAlpha=1}
}
const LAB={shop:'TRADE',dealer:'TRADE',crate:'OPEN',box:'PLAY',elev:'ELEVATOR',room:'ENTER',exit:'LEAVE',search:'SEARCH',chest:'OPEN',safe:'CRACK IT',altar:'35 HP FOR A PERK',nb:'TALK',fuse:'POWER',valve:'SHUT THE GAS',brk:'LIGHT',vend:'BUY'};
const HGT={shop:44,dealer:36,crate:24,box:44,elev:66,room:62,exit:62,search:48,chest:24,safe:28,altar:32,nb:36,fuse:50,valve:46,brk:50,vend:46};
function drawPrompt(){
 if(!near||state!=='play'||TRN||BN&&!BN.small&&BN.t<2.4&&Math.abs(uX(near.x)-UW/2)<56)return;const x=Math.round(uX(near.x)),y=Math.round(uY(FY-(HGT[near.k]||40)));
 const lab=near.k==='vend'?'BUY $'+vendP():near.k==='elev'&&!elevOK()?'OFFLINE':near.k==='exit'&&room.shut?'LOCKED':near.k==='room'?'ENTER '+near.d.num:LAB[near.k];
 const bad=near.k==='elev'&&!elevOK()||near.k==='exit'&&room.shut,b=Math.round(Math.sin(T*5));
 if(!touchUI)key('E',x-5,y-13+b,bad?'#ff6a5a':'#fff');text(bx,lab,x+1,y+2,bad?'#ff6a5a':WHT2,1,1,'#000')}
function touchLayout(){
 const add=(id,x,y,w,h,o)=>TC.push({id,x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h),...o});TC=[];
 if(PORT){const s=Math.min(46,Math.floor((UW-30)/4)),y=UH-s-14,y2=y-34;add('L',6,y,s,s);add('R',12+s,y,s,s);add('F',UW-6-s,y-4,s,s+4);add('J',UW-12-s*2,y,s,s);const q=Math.floor((UW-24)/3);add('T',6,y2,q,26);add('M',12+q,y2,q,26);add('W',18+q*2,y2,q,26);if(near)add('E',UW/2-46,sB+26,92,24,{lab:1})}
 else{const y=sB+4,h=Math.min(48,UH-y-5),s=Math.min(50,h+4),q=30,x0=UW-7;add('L',8,y,s,h);add('R',14+s,y,s,h);add('F',x0-s-6,y-3,s+6,h+3);add('J',x0-s*2-12,y,s,h);let x=x0-s*2-12;for(const id of ['W','T','M']){x-=q+5;add(id,x,y+h-Math.min(h,34),q,Math.min(h,34))}
  if(near){const l=20+s*2,w=x-l-10;if(w>=58)add('E',l+w/2-Math.min(w,76)/2,y+2,Math.min(w,76),h-6,{lab:1});else add('E',UW/2-34,sB-22,68,20,{lab:1})}}
}
function drawTouch(){
 touchLayout();
 for(const c of TC){const on=ctrl[c.id],fire=c.id==='F',mx=c.x+(c.w>>1),my=c.y+(c.h>>1),col=on?'#ffd76a':WHT2;
  bx.fillStyle=on?'rgba(255,200,90,.28)':fire?'rgba(150,30,24,.5)':'rgba(36,38,44,.62)';bx.fillRect(c.x+1,c.y+1,c.w-2,c.h-2);bx.fillStyle=on?'#ffd76a':fire?'#e2564a':'#6a6d74';bx.fillRect(c.x+1,c.y,c.w-2,1);bx.fillRect(c.x+1,c.y+c.h-1,c.w-2,1);bx.fillRect(c.x,c.y+1,1,c.h-2);bx.fillRect(c.x+c.w-1,c.y+1,1,c.h-2);
  if(c.id==='L'||c.id==='R'){const d=c.id==='L'?-1:1;for(let i=0;i<8;i++)R(mx+d*(4-i)-(d<0?0:1),my-i,1,i*2+1,col)}
  else if(c.id==='J'){for(let i=0;i<7;i++)R(mx-i,my-6+i,i*2+1,1,col);text(bx,'JUMP',mx,c.y+c.h-9,col,1,1)}
  else if(fire){const k=my-3;R(mx-9,k,6,1,col);R(mx+4,k,6,1,col);R(mx,k-9,1,6,col);R(mx,k+4,1,6,col);text(bx,'FIRE',mx,c.y+c.h-9,col,1,1)}
  else if(c.id==='W'){icon(bx,P.g,mx-(iw(P.g)>>1),my-8,1);text(bx,'SWAP',mx,c.y+c.h-8,col,1,1)}
  else if(c.id==='T'){icon(bx,'flare',mx-9,my-9,1);T7('X'+P.fl,mx+5,my-9,P.fl?'#ff9a7a':'#6a5a5a',1);text(bx,'FLARE',mx,c.y+c.h-8,col,1,1)}
  else if(c.id==='M'){icon(bx,'med',mx-10,my-9,1);T7('X'+P.med,mx+5,my-9,P.med?'#ff9a7a':'#6a5a5a',1);text(bx,'HEAL',mx,c.y+c.h-8,col,1,1)}
  else T7(near.k==='altar'?'35 HP':LAB[near.k]||'USE',mx,my-3,'#ffd76a',1)}
}
function drawBanner(){
 if(!BN)return;const t=BN.t,D=BN.small?2.2:2.8,a=t<.18?t/.18:t>D-.5?Math.max(0,(D-t)/.5):1;bx.globalAlpha=a;const cx=UW/2;
 if(BN.small){const y=Math.round(uY(SH*.17));T7(BN.big,cx,y,BN.col,1);if(BN.sub)text(bx,BN.sub,cx,y+11,'#c8c6be',1,1,'#000')}
 else{const y=Math.round(uY(SH*.23)),k=UW<230?3:4;T7(BN.big,cx,y,BN.col,1,k);const w=Math.round(Math.min(1,t*2.2)*Math.max(60,tw7(BN.sub)+20));R(cx-w/2,y+7*k+4,w,1,'rgba(236,233,224,.5)');if(BN.sub)T7(BN.sub.slice(0,Math.floor(t*40)),cx,y+7*k+8,'#c8c6be',1)}
 bx.globalAlpha=1}
// thoughts and voices float above your head
function drawSub(){
 if(!subCur||state==='title')return;const s=subCur.s,v=s.includes('"'),sd=touchUI?8:52,W=Math.min(UW-sd*2,250),L=wrap7(s,W);let n=subCur.n;const w=Math.max(...L.map(l=>tw7(l)));
 const cx=clamp(uX(P.x),w/2+sd,UW-w/2-sd),pY=near&&state==='play'&&!TRN&&Math.abs(uX(near.x)-cx)<w/2+30?uY(FY-(HGT[near.k]||40))-16:1e9,y=Math.round(Math.max(sT+2,Math.min(uY(P.y-46),pY)-L.length*10));
 L.forEach((l,i)=>{const q=l.slice(0,Math.max(0,n));n-=l.length+1;if(!q)return;const x=Math.round(cx-tw7(l)/2);for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])T7(q,x+a,y+i*10+b,'#000',0,1,null);T7(q,x,y+i*10,v?'#ffe9a8':'#fff',0,1,null)})}
function drawPops(){for(const p of PU){const a=p.t>.7?Math.max(0,(1-p.t)/.3):1;bx.globalAlpha=a;text(bx,p.s,uX(p.x),uY(p.y)-p.t*12,p.c,1,1,'#000')}bx.globalAlpha=1}
function cardGrid(items,cw,ch,top,draw,mc=99){
 const cols=Math.max(1,Math.min(items.length,mc,Math.floor((UW-12)/(cw+5)))),rows=Math.ceil(items.length/cols);
 items.forEach((it,i)=>{const r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,items.length-r*cols),x0=(UW-(inRow*(cw+5)-5))/2;draw(it,Math.round(x0+c*(cw+5)),top+r*(ch+5),i)});
 return top+rows*(ch+5)}
const card=(x,y,w,h,hov,c)=>{panel(x,y,w,h);if(hov){R(x+1,y+1,w-2,h-2,'rgba(255,255,255,.05)');R(x,y,w,1,c);R(x,y+h-1,w,1,c);R(x,y,1,h,c);R(x+w-1,y,1,h,c)}};
function drawShop(){
 dim(.78);const items=shopItems(),dl=shopK==='dealer',cw=UW<240?86:74,ch=50,cols=Math.max(1,Math.min(4,Math.floor((UW-12)/(cw+5)))),rows=Math.max(1,Math.ceil(items.length/cols)),H=rows*(ch+5)+(dl?34:50);
 let top=Math.max(4,Math.round((UH-H)/2));
 T7(dl?'BACK ROOM DEALS':'TRADER',Math.round(UW/2-(dl?70:60)),top,'#ff6ab4');T7('$ '+run.cash,Math.round(UW/2+(dl?70:60)),top,ORG,2);let gy=top+13;
 if(!dl){const t2=58;TABS.forEach((t,i)=>{const x=Math.round(UW/2-(t2*3+8)/2+i*(t2+4)),y=top+12,on=i===shopTab;btns.push({x,y,w:t2,h:14,fn:()=>{shopTab=i},dis:false});R(x,y,t2,14,'#000');R(x+1,y+1,t2-2,12,on?'#54203e':'#17181c');if(on)R(x+1,y+12,t2-2,1,'#ff6ab4');text(bx,t,x+t2/2,y+5,on?'#ffd0ea':GRY,1,1)});gy=top+30}
 let end;
 if(!items.length){T7('BUY A WEAPON FIRST',UW/2,gy+18,GRY,1);text(bx,'THE PISTOL NEVER RUNS DRY.',UW/2,gy+30,'#5a6070',1,1);end=gy+ch+5}
 else end=cardGrid(items,cw,ch,gy,(it,x,y,i)=>{
  const can=!it.own&&!it.dis&&run.cash>=it.p,hov=!touchUI&&inR(mouse,{x,y,w:cw,h:ch});btns.push({x,y,w:cw,h:ch,fn:()=>buy(it),dis:false});card(x,y,cw,ch,hov,'#ff6ab4');
  const k=iw(it.ic)>24?1:2;icon(bx,it.ic,x+cw/2-iw(it.ic)*k/2,y+(k===1?10:ih(it.ic)<6?8:5),k);
  text(bx,it.n,x+cw/2,y+22,WHT2,1,1);text(bx,it.d,x+cw/2,y+30,GRY,1,1);
  if(it.own||it.dis)text(bx,it.own?'OWNED':'FULL',x+cw/2,y+40,it.own?GRNC:'#5c5f66',1,1);else T7('$'+it.p,x+cw/2,y+38,can?ORG:'#7a4a44',1);
  if(!touchUI&&i<9)text(bx,String(i+1),x+4,y+4,'#4a4f5a',1,0)},4);
 btn(UW/2-42,end+1,84,15,'CONTINUE',closeUI,{pri:1});
 items.forEach((it,i)=>{if(kp['Digit'+(i+1)])buy(it)});
 if(!dl){if(kp.Tab||kp.ArrowRight||kp.KeyD)shopTab=(shopTab+1)%3;if(kp.ArrowLeft||kp.KeyA)shopTab=(shopTab+2)%3}
 if(kp.Escape||kp.Enter)closeUI()}
const TAG={shop:'TRADER',boss:'LOBBY',start:'TOP',perk:'CACHE',lock:'LOCK',surv:'RESCUE',fire:'FIRE',gamble:'LUCKY',elite:'SCREAM',hunt:'HUNT',nest:'NEST'},TAGC={shop:GRNC,boss:'#ff6a5a'};
function drawElevUI(){
 dim(.8);const fl=[];for(let f=TOP;f>=1;f--){const F=FLR.get(f);if(F&&F.vis)fl.push(f)}
 const bw=42,bh=24,cols=Math.max(1,Math.min(fl.length,6,Math.floor((UW-12)/(bw+4)))),rows=Math.ceil(fl.length/cols),H=rows*(bh+4)+50,top=Math.max(4,Math.round((UH-H)/2));
 T7('ELEVATOR',UW/2,top,WHT2,1);text(bx,'GO BACK TO ANY FLOOR YOU REACHED',UW/2,top+12,GRY,1,1);
 fl.forEach((f,i)=>{const r=i/cols|0,c=i%cols,inRow=Math.min(cols,fl.length-r*cols),x=Math.round((UW-(inRow*(bw+4)-4))/2+c*(bw+4)),y=top+23+r*(bh+4),here=f===cur.f,ty=run.plan[f],hov=!touchUI&&inR(mouse,{x,y,w:bw,h:bh});btns.push({x,y,w:bw,h:bh,fn:()=>rideTo(f),dis:here});
  card(x,y,bw,bh,hov&&!here,'#ffd76a');T7(f+'F',x+bw/2,y+4,here?'#ffd76a':WHT2,1);text(bx,here?'YOU':TAG[ty]||(FLR.get(f).clr?'CLEAR':''),x+bw/2,y+15,here?'#ffd76a':TAGC[ty]||GRY,1,1)});
 btn(UW/2-42,top+27+rows*(bh+4),84,15,'CLOSE',closeUI,{pri:1});if(kp.Escape||kp.KeyE)closeUI()}
function drawPerk(){
 dim(.76);if(!uiP)return;const cw=UW<240?170:92,ch=UW<240?46:64,top=Math.max(6,Math.round(UH/2-(UW<240?90:48)));T7('CHOOSE A PERK',UW/2,top,'#ffd76a',1);
 cardGrid(uiP,cw,ch,top+15,(p,x,y,i)=>{const hov=!touchUI&&inR(mouse,{x,y,w:cw,h:ch});btns.push({x,y,w:cw,h:ch,fn:()=>choosePerk(p),dis:false});card(x,y,cw,ch,hov,'#ffd76a');
  icon(bx,p.ic,x+cw/2-iw(p.ic),y+6,2);text(bx,p.n,x+cw/2,y+23,WHT2,1,1);wrap(p.d,Math.floor((cw-8)/4)).forEach((l,j)=>text(bx,l,x+cw/2,y+32+j*7,'#9aa0aa',1,1));
  if(p.max>1&&ch>50)text(bx,'LV '+(P.pk[p.id]+1)+'/'+p.max,x+cw/2,y+ch-9,'#5a6070',1,1);if(!touchUI)text(bx,String(i+1),x+4,y+4,'#4a4f5a',1,0)});
 uiP.forEach((p,i)=>{if(kp['Digit'+(i+1)])choosePerk(p)})}
function drawGamble(){
 dim(.76);const w=150,h=116,x=(UW-w)>>1,y=Math.max(4,(UH-h)>>1);panel(x,y,w,h);T7('LUCKY BOX',UW/2,y+6,'#d88aff',1);
 R(UW/2-17,y+19,34,26,'#000');R(UW/2-16,y+20,32,24,gam.spin>0?'#1e0c28':'#120818');icon(bx,gam.ic,UW/2-iw(gam.ic),y+26,2);
 const r=gam.res;text(bx,gam.spin>0?'...':r?r.n:'TRY YOUR LUCK',UW/2,y+51,r&&(r.k==='dud'||r.k==='zed')?'#ff6a5a':WHT2,1,1);
 const busy=gam.spin>0||gam.after>0,p=gPrice(gam.it);btn(x+8,y+61,w-16,15,'SPIN $'+p,spin,{gold:1,dis:busy||run.cash<p});btn(x+8,y+79,w-16,15,gam.it.free?'FREE SPIN (AD)':'FREE SPIN USED',freeSpin,{dis:busy||!gam.it.free});btn(x+8,y+97,w-16,14,'LEAVE',closeUI,{dis:busy});
 if(!busy){if(kp.Enter||kp.Space)spin();if(kp.Escape)closeUI()}}
const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function star(x,y,on,k=1){const m=['...#...','...#...','#######','.#####.','..###..','.##.##.','.#...#.'];for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(m[j][i]==='#')R(x+i*k,y+j*k,k,k,on?(j<3?'#ffe27a':'#e8b02c'):'#33353b')}
function drawDead(){
 dim(.5);const top=Math.max(6,Math.round(UH/2-58));T7('YOU DIED',UW/2,top,RED,1,3);T7('ON '+run.f+'F  '+SG.n,UW/2,top+27,WHT2,1);
 text(bx,'KILLS '+run.kills+'   HEADSHOTS '+run.heads+'   CASH $'+run.earned,UW/2,top+40,'#9aa0aa',1,1,'#000');let y=top+52;
 if(!run.revived){btn(UW/2-62,y,124,18,'REVIVE (WATCH AD)',revive,{gold:1});y+=22}
 btn(UW/2-62,y,124,17,'TRY AGAIN',retry,{pri:1});btn(UW/2-62,y+21,124,14,'BUILDINGS',()=>showTitle(SGI));if(kp.Enter)retry()}
function drawWin(){
 dim(.62);const nx=SGI<2,top=Math.max(5,Math.round(UH/2-(nx?68:60)));T7('YOU MADE IT OUT!',UW/2,top,GRNC,1,UW<240?1:2);T7(SG.n+' CLEARED',UW/2,top+19,WHT2,1);
 const N=STARN();run.stars.forEach((s,i)=>{const w=UW<240?64:92,x=Math.round(UW/2+(i-1)*w);star(x-7,top+32,s,2);text(bx,UW<240?['ESCAPED',SG.ob,'FAST'][i]:N[i],x,top+50,s?'#ffe27a':'#6a6d74',1,1,'#000')});
 text(bx,'TIME '+mmss(run.t)+'   KILLS '+run.kills+'   HEADSHOTS '+run.heads,UW/2,top+62,'#9aa0aa',1,1,'#000');let y=top+73;
 if(nx){if(run.first)text(bx,'NEW BUILDING UNLOCKED: '+STG[SGI+1].n,UW/2,y,'#ffd76a',1,1,'#000');btn(UW/2-70,y+9,140,18,'NEXT BUILDING',nextStage,{pri:1});y+=31}
 else{text(bx,'ALL THREE BUILDINGS BEHIND YOU. THE CITY IS NEXT.',UW/2,y,'#ffd76a',1,1,'#000');y+=10}
 btn(UW/2-70,y,68,15,'REPLAY',retry,{pri:!nx});btn(UW/2+2,y,68,15,'BUILDINGS',()=>showTitle(Math.min(2,SGI+1)));if(kp.Enter)nx?nextStage():retry()}
function toggleMute(){SV.mute=SV.mute?0:1;setVol();save()}
function drawPause(){
 dim(.72);const top=Math.max(8,Math.round(UH/2-46));T7('PAUSED',UW/2,top,WHT2,1,2);btn(UW/2-55,top+22,110,17,'RESUME',resume,{pri:1});btn(UW/2-55,top+43,110,14,SV.mute?'SOUND : OFF':'SOUND : ON',toggleMute);btn(UW/2-55,top+61,110,14,'QUIT',()=>showTitle(SGI));
 if(!touchUI)text(bx,'A/D MOVE  W JUMP  MOUSE AIM  R RELOAD  Q SWAP  F FLARE  C HEAL  E USE',UW/2,UH-12,'#6a707a',1,1,'#000');if(kp.Escape||kp.KeyP||kp.Enter)resume()}
// ---- title: pick a building ----
const FAC=[];
function facade(i){if(FAC[i])return FAC[i];const w=30,h=44,c=mk(w,h),g=c.getContext('2d'),R2=rng(50+i),r=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(x,y,a,b)};
 if(i===0){r(3,10,24,34,'#6a4432');for(let y=11;y<44;y+=3)for(let x=3+(y%2);x<27;x+=4)r(x,y,3,1,'#7a5240');r(1,8,28,3,'#3a2a24');r(6,3,4,6,'#4a322a');for(let k=0;k<4;k++)r(20-k,4+k,2+k,1,'#3a2a24');for(let y=0;y<4;y++)for(let x=0;x<4;x++){const L=R2()<.55;r(5+x*6,14+y*7,3,4,L?'#ffc870':'#2a2226');if(L)r(5+x*6,16+y*7,3,1,'#c8863c')}r(12,38,6,6,'#2a1a14');r(13,39,4,5,'#c87a3a')}
 else if(i===1){r(5,6,20,38,'#38283a');r(8,2,14,5,'#463246');r(14,0,2,3,'#c8a04a');r(5,6,20,1,'#c8a04a');r(5,20,20,1,'#8a6a34');for(let x=8;x<25;x+=5)r(x,7,1,33,'#4a364c');for(let y=0;y<9;y++)for(let x=0;x<4;x++)r(6+x*5,9+y*3.4|0,1+1,2,R2()<.12?'#f0f4ff':'#17121c');r(10,38,10,6,'#8a2030');r(11,40,3,4,'#120c12');r(16,40,3,4,'#120c12');r(9,36,12,2,'#c8a04a')}
 else{r(1,12,28,32,'#5c645e');r(1,12,28,2,'#7a827a');r(4,7,8,5,'#4a514c');r(19,3,1,9,'#8a908a');r(20,3,4,2,'#c8362a');for(let y=0;y<5;y++)for(let x=0;x<5;x++)r(4+x*5,17+y*5,3,3,R2()<.4?'#a8d84a':'#1c221c');r(9,36,12,8,'#22261f');for(let k=0;k<30;k+=4)r(k,34,2,2,'#e0b030');r(12,37,6,6,'#d8b030');r(14,38,2,3,'#22261f')}
 return FAC[i]=c}
const lock=(x,y)=>{R(x+1,y,5,1,'#9aa0a8');R(x,y+1,1,4,'#9aa0a8');R(x+6,y+1,1,4,'#9aa0a8');R(x-1,y+4,9,7,'#c89a3a');R(x+3,y+6,1,3,'#3a2a10')};
function play1(i){initAudio();SV.last=i;save();newRun(i)}
function drawTitle(){
 const cx=UW/2,k=UW>=400?4:3,jit=Math.random()<.03?1:0,w1=tw7('FLOOR',k),w2=tw7('PANIC',k),gp2=8,x0=Math.round(cx-(w1+w2+gp2)/2),ty=PORT?26:UW>=400?9:7;
 T7('FLOOR',x0+jit,ty,WHT2,0,k,'#2a2a2e');T7('PANIC',x0+w1+gp2,ty,RED,0,k,'#3a0a08');
 const n=3,cw=PORT?UW-14:Math.min(134,Math.floor((UW-20)/n)-4),ch=56,y0=PORT?Math.min(UH-n*(ch+5)-20,sB+22):UH-ch-6;
 text(bx,STG[selS].ds,cx,y0-(PORT?16:10),'#c8c6be',1,1,'#000');if(PORT)text(bx,STG[selS].ds2.slice(0,46),cx,y0-8,GRY,1,1,'#000');
 STG.forEach((s,i)=>{const x=PORT?7:Math.round(cx-(n*(cw+4)-4)/2+i*(cw+4)),y=PORT?y0+i*(ch+5):y0,op=i<SV.un,on=i===selS,hov=!touchUI&&inR(mouse,{x,y,w:cw,h:ch}),sv=SV.st[i];
  btns.push({x,y,w:cw,h:ch,fn:()=>{if(!op){S.deny();return}if(on)play1(i);else showTitle(i)},dis:false});
  R(x,y,cw,ch,'#000');R(x+1,y+1,cw-2,ch-2,on?'#1a1a1f':'#101115');const bc=on?s.col:hov&&op?'#8d9096':'#33353b';R(x,y,cw,1,bc);R(x,y+ch-1,cw,1,bc);R(x,y,1,ch,bc);R(x+cw-1,y,1,ch,bc);
  bx.globalAlpha=op?1:.3;bx.drawImage(facade(i),x+4,y+4);bx.globalAlpha=1;if(!op)lock(x+15,y+18);
  const tx=x+38;text(bx,'BUILDING '+(i+1),tx,y+5,op?s.col:'#5c5f66',1);if(tw7(s.n)<=cw-41)T7(s.n,tx,y+12,op?WHT2:'#6a6d74');else text(bx,s.n,tx,y+13,op?WHT2:'#6a6d74',1);text(bx,op?s.fl+' FLOORS':'LOCKED',tx,y+22,GRY,1);if(cw>120)text(bx,s.tag,tx+(op?tw(s.fl+' FLOORS')+6:30),y+22,'#6a6d74',1);
  if(op){for(let q=0;q<3;q++)star(tx+q*9,y+30,(sv.star|0)>>q&1);if(sv.win)text(bx,mmss(sv.fast),tx+30,y+31,GRY,1);else if(sv.best)text(bx,'BEST '+sv.best+'F',tx+30,y+31,GRY,1)}else text(bx,cw>104?'CLEAR '+STG[i-1].n:'CLEAR B.'+i,tx,y+31,'#5c5f66',1);
  if(op){const by=y+ch-15,bw=cw-41;R(tx-1,by,bw,12,on?(hov?'#d8382c':'#a8231c'):'#22242a');T7(on?'PLAY':'SELECT',tx-1+bw/2,by+3,on?'#fff':GRY,1)}});
 btns.push({x:UW-20,y:2,w:18,h:16,fn:toggleMute,dis:false});R(UW-14,7,2,4,'#a8abb0');R(UW-12,5,2,8,'#a8abb0');if(SV.mute){R(UW-8,7,1,1,RED);R(UW-7,8,1,2,RED);R(UW-6,7,1,1,RED);R(UW-8,10,1,1,RED);R(UW-6,10,1,1,RED)}else{R(UW-8,7,1,4,'#a8abb0');R(UW-6,5,1,8,'#a8abb0')}
 if(kp.Enter||kp.Space)play1(selS);
 if(kp.ArrowRight||kp.KeyD){const i=selS+1;if(i<SV.un)showTitle(i)}if((kp.ArrowLeft||kp.KeyA)&&selS>0)showTitle(selS-1)}
function drawCross(){
 if(!useMouse||touchUI||!mouse.in||state!=='play'||P.dead)return;const x=Math.round(mouse.x),y=Math.round(mouse.y),g=Math.round(3+P.rec*4+(P.mv||!P.onG?1.5:0)+(G().pel>1?2:0));
 const wx=mwx(),wy=mwy(),hot=P.tk||Z.some(z=>!z.dead&&z.st!=='lurk'&&z.al>.3&&Math.abs(z.x-wx)<z.t.w/2+1&&wy>z.y-zh(z)&&wy<z.y+1&&!inDark(z.x)),c=P.rl>0?'#8a8f9a':hot?'#ff5a48':'#fff';
 for(const [a,b,w,h] of [[-g-3,0,4,1],[g,0,4,1],[0,-g-3,1,4],[0,g,1,4]]){R(x+a,y+b+1,w,h,'rgba(0,0,0,.6)');R(x+a,y+b,w,h,c)}
 if(P.rl>0){R(x-7,y+g+7,15,2,'#222');R(x-7,y+g+7,Math.round(15*(1-P.rl/P.rlMax)),2,'#ffd76a')}else if(P.own[P.g].m<=Math.ceil(magOf(P.g)*.25))text(bx,String(P.own[P.g].m),x+g+3,y+g,P.own[P.g].m?'#ffab5a':'#ff5a4a',1,0,'#000')}
function drawMenuCursor(){if(touchUI||!mouse.in||state==='play'&&!TRN&&!P.dead)return;const x=Math.round(mouse.x),y=Math.round(mouse.y);for(let i=0;i<8;i++){R(x-1,y+i-1,Math.ceil(i*.7)+3,1,'#000')}for(let i=0;i<8;i++)R(x,y+i,Math.max(1,Math.ceil(i*.6)),1,'#fff');R(x,y+8,2,2,'#fff')}
function drawOverlay(){
 btns=[];bx.clearRect(0,0,UW,UH);sT=(STY-SH/2*WS)/US;sB=(STY+SH/2*WS)/US;
 if(state==='title'){TC=[];drawTitle();drawMenuCursor();return}
 if(PLAYS.has(state)){drawPops();if(state!=='ride'){drawPrompt();drawSub()}drawHUD();if(state!=='ride')drawBanner();if(touchUI&&state==='play'&&!P.dead&&!TRN)drawTouch();else TC=[]}else TC=[];
 switch(state){case 'shop':drawShop();break;case 'perk':drawPerk();break;case 'gamble':drawGamble();break;case 'elev':drawElevUI();break;case 'dead':drawDead();break;case 'win':drawWin();break;case 'pause':drawPause();break;case 'busy':dim(.4);T7('...',UW/2,UH/2,WHT2,1);break}
 drawCross();drawMenuCursor()}
