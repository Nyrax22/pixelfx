// ================= homes, flares, explosives, elevator, surprises =================
let TRN=null,RIDE=null;
const FXA=[PT,TR,PU,GRN,FM,LX,ACD,APL,BM,HFX];
function stash(o){o.Z=Z.splice(0);o.PK=PK.splice(0);o.CP=CP.splice(0);o.FL=FLA.splice(0)}
function unstash(o){if(!o)return;Z.push(...o.Z);PK.push(...o.PK);CP.push(...o.CP);FLA.push(...o.FL)}
function clearFx(){for(const a of FXA)a.length=0}
// ---- scene fades: the swap happens while the strip is black ----
function trans(fn,hold=0,end=null){if(TRN)return false;TRN={t:0,hold,fn,done:0,wait:0,end};return true}
function updTrans(dt){
 if(!TRN||TRN.wait)return;TRN.t+=dt;
 if(!TRN.done&&TRN.t>=.22){TRN.done=1;const r=TRN.fn&&TRN.fn();if(r&&r.then){TRN.wait=1;r.then(()=>{if(TRN)TRN.wait=0})}}
 if(TRN.t>=.46+TRN.hold){const e=TRN.end;TRN=null;if(e)e()}
}
const rideOn=()=>RIDE&&TRN&&TRN.done&&!TRN.wait&&TRN.t>.24&&TRN.t<.24+TRN.hold;
const transA=()=>{if(!TRN)return 0;const t=TRN.t;if(rideOn())return 1-clamp(Math.min(t-.24,.24+TRN.hold-t)/.18,0,1);return t<.2?t/.2:(t<.24+TRN.hold||TRN.wait)?1:Math.max(0,1-(t-.24-TRN.hold)/.22)};
// ---- lurkers ----
function lurker(x,Rr,d){const q=Rr(),ty=d>=6&&q<.16?'brute':q<.4?'run':q<.55&&d>3?'crawl':'walk',z=mkZ(ty,x,false);z.st='lurk';z.wan=0;z.bk=rnd(1,5);z.gT=rnd(1,4);return z}
function lit(z){const zy=z.y-z.h/2;if(!room&&cur.dz&&cur.dz.k<.5)return true;if(room&&room.la>.5)return true;for(const f of FLA)if(Math.hypot(f.x-z.x,f.y-zy)<flareR(f)*.85)return true;for(const l of LX)if(Math.hypot(l.x-z.x,l.y-zy)<l.r*.6)return true;return false}
function reveal(z){z.st='idle';z.wan=0;z.stun=Math.max(z.stun,1.1);z.face=sgn(P.x-z.x);pop(z.x,z.y-z.h-8,'!','#ffd27a');if(Math.random()<.5)S.groan(z)}
function ambush(z,dx){z.st='wind';z.tm=z.tw=.14;z.cool=0;z.amb=1;z.face=sgn(dx);z.kv+=sgn(dx)*110/z.t.m;S.ambush(z);shake(6);hurtFx=Math.max(hurtFx,.45);hitstop=Math.max(hitstop,.05);pop(z.x,z.y-z.h-8,'!!','#ff4a3a')}
// ---- torches: thrown, they lie there burning, light the dark and set fire to whatever steps in ----
function throwFlare(){
 if(state!=='play'||!P||P.dead||TRN)return;
 if(P.fl<=0){S.deny();pop(P.x,P.y-32,'NO TORCHES LEFT','#ff6a5a');return}
 P.fl--;S.flare();
 const am=useMouse||tap.on;let a=am?P.a:(P.face>0?-.55:Math.PI+.55);
 if(am){a=P.face>0?Math.min(a,1.1):Math.max(a,Math.PI-1.1);a+=P.face>0?-.3:.3}
 FLA.push({x:P.x+P.face*5,y:P.y-18,vx:Math.cos(a)*235+P.vx*.4,vy:Math.sin(a)*235-30,t:0,life:16,land:0,rest:0});
 if(FLA.length>4)FLA.shift();
}
const flareR=f=>{const k=f.t<.4?1.35:f.t>f.life-2?Math.max(0,(f.life-f.t)/2):1;return 118*k*(1+Math.sin(T*23+f.x)*.04+Math.sin(T*7.3+f.x)*.03)};
function updFLA(dt){
 for(let i=FLA.length-1;i>=0;i--){const f=FLA[i];f.t+=dt;if(f.t>f.life){FLA.splice(i,1);continue}
  if(!f.rest){f.vy+=480*GV()*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
   if(f.x<W0+2){f.x=W0+2;f.vx=Math.abs(f.vx)*.4}if(f.x>W1-2){f.x=W1-2;f.vx=-Math.abs(f.vx)*.4}
   if(f.y<CEIL+2){f.y=CEIL+2;f.vy=Math.abs(f.vy)*.3}
   if(f.y>=FY-1){f.y=FY-1;if(!f.land){f.land=1;S.fire();S.flare(f);for(const z of Z)if(!z.dead&&!z.t.boss&&!z.qs&&!z.slp&&Math.abs(z.x-f.x)<70){z.stun=Math.max(z.stun,1);if(z.st==='lurk')reveal(z);if(z.st==='ceil'){z.st='drop';z.vy=0}}}if(Math.abs(f.vy)>70){f.vy=-f.vy*.3;f.vx*=.55}else{f.vy=0;f.vx*=Math.pow(.02,dt);if(Math.abs(f.vx)<4)f.rest=1}}}
  if(f.land)for(const z of Z)if(!z.dead&&z.y>FY-10&&z.st!=='lurk'&&Math.abs(z.x-f.x)<z.t.w/2+6&&z.t.br!=='stalk')z.burn=Math.max(z.burn,z.t.boss?.4:1.8);
  if(Math.random()<dt*24)PT.push({x:f.x+rnd(-3,3),y:f.y-rnd(4,10),vx:rnd(-9,9),vy:rnd(-52,-24),life:rnd(.25,.6),c:pick(['#ff7a2a','#ffb040','#ffe08a']),s:ri(1,2),add:1,g:-30});
  if(Math.random()<dt*5)PT.push({x:f.x,y:f.y-12,vx:rnd(-6,6),vy:rnd(-26,-14),life:1.8,c:'#4a3a34',a:.24,s:5});
 }
}
// ---- red tanks ----
function hitTank(t,fast){if(t.gone||t.t>0)return;t.t=fast||.12;S.hiss(t)}
function chainTanks(x,r){if(room)return;for(const t of cur.tanks)if(!t.gone&&!t.t&&Math.abs(t.x-x)<r)hitTank(t,.22)}
function dropTank(x){cur.tanks.push({x:Math.round(x),t:0,y:CEIL+16,vy:0,air:1});dust(x,CEIL+6,6);S.open(x)}
function updTanks(dt){for(const t of cur.tanks){if(t.gone)continue;if(t.air){t.vy+=520*dt;t.y+=t.vy*dt;if(t.y>=FY-2){t.y=null;t.air=0;S.thud(t);dust(t.x,FY,8);shake(3);for(const z of Z)if(z.st==='idle'&&Math.abs(z.x-t.x)<120)wake(z)}continue}
  if(t.t>0){t.t-=dt;if(t.t<=0){t.gone=1;explode(t.x,FY-10,20+depth(cur.f)*.8,60,1)}}}}
// ---- grenades / explosions / flames ----
function updGRN(dt){
 for(let i=GRN.length-1;i>=0;i--){const g=GRN[i];g.t+=dt;g.vy+=300*GV()*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
  if(tdIs('rub')&&(g.bn|0)<2&&(g.y>=FY-1||g.y<CEIL+1||g.x<W0-2||g.x>W1+2)){g.bn=(g.bn|0)+1;if(g.x<W0-2||g.x>W1+2)g.vx*=-1;else g.vy*=-.85;g.x=clamp(g.x,W0,W1);g.y=clamp(g.y,CEIL+2,FY-2);S.ping(g.x)}
  let boom=g.t>2.5||g.y>=FY-1||g.y<CEIL+1||g.x<W0-2||g.x>W1+2;
  if(!boom)for(const z of Z)if(!z.dead&&z.al>.12&&Math.abs(g.x-z.x)<z.t.w/2+2&&g.y>z.y-zh(z)&&g.y<z.y){boom=true;break}
  if(Math.random()<dt*50)PT.push({x:g.x,y:g.y,vx:rnd(-8,8),vy:rnd(-16,0),life:.35,c:'#969696',a:.4,s:2});
  if(boom){GRN.splice(i,1);const x=clamp(g.x,W0,W1),y=Math.min(g.y,FY-3),q=g.q||NOFX,k=P.pk;explode(x,y,g.dm,q.lst?64:46);if(q.hot||q.lst&&k.fire)GFI.push({x:clamp(x,W0+12,W1-12),w:22,t:0,l:q.lst?3.4:2});if(k.bolt&&!(P.bz>0)&&jump(x,y,null,k.bolt>1?4:3))P.bz=.6;if(k.split)for(let i=0;i<(k.split>1?8:5);i++)ray(x,y-2,-2.9+i*(k.split>1?.4:.65),72,g.dm*.2,0,14,0,{sp:1,c:'#ffd08a'});if(k.ice)for(const z of Z)if(pkOK(z)&&Math.abs(z.x-x)<44)chill(z,.7)}}
}
function explode(x,y,dm,r=46,tank){
 S.boom(x);shake(tank?11:9);hitstop=Math.max(hitstop,.03);
 LX.push({x,y,r:tank?210:170,t:0,d:.45});BM.push({x,y,t:0,d:tank?.75:.6,r:tank?31:23,s:Math.random()*99});
 xpl=1;for(const z of Z){if(z.dead||z.al<.12)continue;const dx=z.x-x,dy=(z.y-z.h/2)-y,d=Math.hypot(dx,dy*.6)-z.t.w/2;
  if(d<r){const b=z.t.boss;hitZ(z,dm*(1-.55*Math.max(0,d)/r)*(b&&tank?1.35:1),false,sgn(dx)*130,z.x,z.y-z.h/2);if(!z.dead){z.stun=Math.max(z.stun,.5);z.burn=Math.max(z.burn,1.4);if(z.type==='zero'&&tank&&z.st!=='tired'){z.st='tired';z.tm=1.5;z.sp1=0;pop(z.x,z.y-z.h-8,'STAGGERED!','#ffd27a')}}}}xpl=0;if(room&&room.tg)for(const q of room.tg)if(!q.off&&Math.hypot(q.x-x,(q.y-q.h/2-y)*.7)<r)q.hit(q,q.x,q.y-q.h/2,dm);
 for(let i=0;i<30;i++){const a=rnd(0,Math.PI*2),v=rnd(40,220);PT.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:rnd(.2,.65),c:pick(['#ffe08a','#ffb040','#ff6a1a']),s:ri(2,4),add:1,g:200})}
 for(let i=0;i<8;i++)FM.push({x:x+rnd(-14,14),y:y+rnd(-14,8),vx:rnd(-50,50),vy:rnd(-70,-10),life:rnd(.25,.6),ml:.6,hit:Z.slice(),dm:0});
 smoke(x,y,14,'#2e2a2c',.55);
 for(let i=0;i<10;i++)PT.push({x,y,vx:rnd(-130,130),vy:rnd(-210,-60),life:1.3,c:'#3a3530',s:2,g:500,bnc:1});
 burnMark(x);chainTanks(x,r+8);
 if(Math.hypot(P.x-x,(P.y-12)-y)<(tank?36:28))hurtP(tank?18:8,sgn(P.x-x));
}
function updFM(dt){
 for(let i=FM.length-1;i>=0;i--){const p=FM[i];p.life-=dt;if(p.life<=0){FM.splice(i,1);continue}
  p.vx*=Math.pow(.3,dt);p.vy-=40*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.y>FY-2){p.y=FY-2;p.vy=-Math.abs(p.vy)*.2}if(p.y<CEIL+2){p.y=CEIL+2;p.vy=Math.abs(p.vy)*.2}
  if(p.x<W0||p.x>W1){p.life=Math.min(p.life,.06);p.vx*=-.2}
  if(p.dm)for(const z of Z){if(z.dead||p.hit.includes(z))continue;if(Math.abs(p.x-z.x)<z.t.w/2+3&&p.y>z.y-zh(z)-2&&p.y<z.y+1){p.hit.push(z);if(!(z.frz>0))z.burn=Math.max(z.burn,2.2);const h0=z.hp;hitZ(z,p.dm,false,sgn(p.vx)*5,p.x,p.y,1);if(p.q&&(z.dead||z.hp<h0))hitFx(z,p.x,p.y,P.a,p.dm*9,NOFX)}}
  if(p.dm&&room&&room.tg)for(const q of room.tg)if(!q.off&&!p.hit.includes(q)&&Math.abs(p.x-q.x)<q.w/2+2&&p.y<q.y&&p.y>q.y-q.h){p.hit.push(q);if(Math.random()<.3)q.hit(q,p.x,p.y,p.dm)}
 }
}
// ---- homes ----
const HEV=[
 ['loot','rw','bear','trap','lurk','dealer','safe','scare','down','mimic','altar','rw','rats'],
 ['loot','shades','bear','trap','dealer','safe','ceil','mimic','altar','surv','tvg','rw'],
 ['loot','gas','down','trap','dealer','safe','bloat','altar','surv','rw','tvg','rats'],
 ['bear','crib','loot','rw','jackr','dealer','safe','bear','altar','mimic','crib','jackr'],
 ['eggs','loot','rw','tvg','gas','dealer','eggs','altar','safe','down','rats']];
const NBN=['ANNA','JOE','MRS. LEE','TOMAS','RUBY','OMAR','OLD PETE','NINA'];
function genRoom(rm){
 if(rm.sx){genSecret(rm);return}
 const Rr=rng(rm.sd),fl=rm.fl,d=depth(fl.f),mul=1+d*.05,kit=RK[fl.th.room]||RK.HOME,pk=a=>a[Rr()*a.length|0],start=fl.type==='start';
 let k=rm.nb?'nb':bagPick(run.hbag,()=>[...HEV[SGI]],Rr);
 if(start&&!rm.nb&&!run.r1){k='loot';run.r1=1}
 else if(!rm.nb&&!run.r2&&run.r1&&(SGI===0||SGI===3)){run.r2=1;k='bear'}else if(!rm.nb&&!run.r3&&run.rooms>1){run.r3=1;k='rw'}
 if(k==='altar'&&P.hp<P.mhp*.5)k='loot';
 rm.k=k;rm.gen=1;rm.pal=pk(RMT[fl.th.room]);rm.inter=[{k:'exit',x:rm.dc}];rm.st={Z:[],PK:[],CP:[],FL:[]};rm.ev={};rm.shut=0;rm.gasK=k==='gas'?.42:0;rm.wins=[];rm.art=[];rm.props=[];
 // the far side of the home is where the good things are
 const side=rm.dc-rm.x0>rm.x1-rm.dc?-1:1,far=side<0?rm.x0+34:rm.x1-34;
 const slots=[];for(let x=rm.x0+26;x<rm.x1-20;x+=36+(Rr()*8|0))if(Math.abs(x-rm.dc)>27)slots.push(x);
 const take=m=>{if(!slots.length)return null;if(m==null)return slots.splice(Rr()*slots.length|0,1)[0];let b=0;for(let i=1;i<slots.length;i++)if(Math.abs(slots[i]-m)<Math.abs(slots[b]-m))b=i;return slots.splice(b,1)[0]};
 const add=(kk,m,o)=>{const x=take(m);if(x!=null){const it={k:kk,x,used:0,...o};rm.inter.push(it);return it}},cont=o=>add('search',null,{kind:pk(kit.c),...o});
 const L=rm.st.PK,at=()=>rm.x0+16+Rr()*(rm.w-32),put=(kk,o)=>L.push({k:kk,x:at(),y:FY,vx:0,vy:0,oy:Rr()*3-1,t:1,...o}),cash=(n,m=1)=>{for(let i=0;i<n;i++)put('cash',{v:Math.round((6+Rr()*8)*mul*m)})};
 let dark=SGI===1&&!(fl.pw&&Rr()<.7);
 if(k==='loot'){for(let i=0;i<2+(Rr()<.6?1:0);i++)cont();cash(2)}
 else if(k==='trap'){add('chest',far);cont();dark=SGI===1}
 else if(k==='lurk'||k==='shades'){dark=true;add('chest',far,{free:1});cont();cash(2,1.4);if(Rr()<.5)put('flare')}
 else if(k==='dealer'){add('dealer',far,{fl:side>0});dark=false;cont()}
 else if(k==='nb'||k==='surv'){add('nb',far,{st:'cower',fl:side>0,bit:k==='surv'&&Rr()<.42?1:0,nm:k==='nb'?NBN[run.seed%7+fl.f&7]:'STRANGER'});dark=false;cont();cash(1)}
 else if(k==='safe'){add('safe',far,{on:0,p:0});cont();cash(1)}
 else if(k==='scare'){const it=cont();if(it){it.sc=1}cont();cash(2,1.3);rm.tv=take();if(rm.tv!=null)rm.props.push({x:rm.tv,k:fl.th.room==='WARD'?'radio':'tv'});dark=false}
 else if(k==='down'){add('chest',far,{free:1});cash(3,1.3);dark=dark||Rr()<.4}
 else if(k==='mimic'){const a=cont(),b=cont();if(a)a.mim=1;if(b)b.rich=1;cash(1)}
 else if(k==='altar'){add('altar',far);dark=true;cash(1)}
 else if(k==='gas'){for(let i=0;i<3;i++)cont({rich:i===0?1:0});cash(3,1.5);dark=false;rm.ev.air=9}
 else if(k==='rw'){add('chest',far,{free:1,lk:1});cont();cash(2,1.3);dark=false;rm.ev={k:'rw',st:0}}
 else if(k==='bear'){const x=take(far);rm.bear={x:x==null?far:x,p:0,k:1,t:0,nl:0};cont();cash(3,1.5);dark=false}
 else if(k==='tvg'){let x=take(far);if(x==null)x=far;rm.tvG={x,t:0,s:0};rm.props.push({x,k:'tv'});cont();cont();cash(2,1.2);dark=false}
 else if(k==='crib'){let x=take(rm.dc+side*70);if(x==null)x=far;rm.crib={x};rm.props.push({x,k:'crib'});add('chest',far,{free:1});cash(2,1.3)}
 else if(k==='jackr'){const w=Rr()<.5;add('search',far,{kind:'jack',jk:1,rich:1,boo:w});add('search',null,{kind:'jack',jk:1,rich:1,boo:!w});cont();cash(2)}
 else if(k==='eggs'||k==='rats'){add('chest',far,{free:1,rt:k==='rats'});cont();cash(2,1.4)}
 else if(k==='ceil'||k==='bloat'){add('chest',far,{free:1});cont();cash(2,1.3)}
 {const q=take();eggAt(rm,q==null?clamp(rm.dc+side*30,rm.x0+16,rm.x1-16):q,Rr)}
 for(let i=0;i<4&&slots.length;i++)rm.props.push({x:take(),k:pk(kit.f),flip:Rr()<.5});
 // a window, a picture and a lamp, clear of each other
 const occ=[[rm.dc-22,rm.dc+22]];const clr=(x,w)=>x-w>rm.x0+8&&x+w<rm.x1-8&&!occ.some(q=>x+w>q[0]&&x-w<q[1]);
 const tall=new Set(['fridge','wardrobe','locker','shelf','curtain','medcab2','lampf','toyshelf','dollhouse','pods','junk','crib']);for(const q of [...rm.props,...rm.inter])if(tall.has(q.k)||tall.has(q.kind))occ.push([q.x-13,q.x+13]);
 for(let t=0,n=0;t<14&&n<2;t++){const x=at();if(!clr(x,n?24:22))continue;occ.push([x-24,x+24]);if(!n&&Rr()<.85)rm.wins.push({x:Math.round(x-14),y:26,w:28,h:34,cu:Rr()<.75?pk(CUR):null});else rm.art.push({x,k:pk(fl.th.walls.filter(q=>q!=='ext'))});n++}
 rm.art=rm.art.filter(a=>WALLART[a.k]);
 rm.lamp={x:rm.x0+rm.w*(.4+Rr()*.2),on:!dark};rm.la=0;rm.lt=1;
 if(rm.pal[1]!=='tile')rm.rug=rm.x0+rm.w*(.3+Rr()*.4);
 if(Rr()<.4&&k!=='dealer'){const s=pk(k==='altar'?['BREATHE IN']:k==='down'?['THEY ARE SLEEPING','SHHH']:k==='trap'?['DONT TOUCH IT','ITS A TRAP']:k==='mimic'?['IT HIDES INSIDE']:['HELP','WHY','HIDE','SORRY','DONT OPEN']),w=(s.length*8)/RS;for(let t=0;t<10;t++){const x=rm.x0+14+Rr()*(rm.w-28-w);if(clr(x+w/2,w/2+3)){rm.msg={s,x,y:22+Rr()*12};break}}}
 if(Rr()<.4)put('ammo');if(Rr()<.14)put('med');if(start||Rr()<(SGI===1?.35:.2))put('flare');
 // who is home?
 const hide=n=>{for(let i=0;i<n;i++){let x=at();if(Math.abs(x-rm.dc)<56)x=rm.dc+side*(56+Rr()*50);rm.lurk.push(clamp(x,rm.x0+14,rm.x1-14))}};
 rm.mk=[];
 if(k==='lurk')hide(2+(d>8?1:0));else if(k==='loot'&&!start&&Rr()<.5)rm.mk.push(['walk',far,0]);
 if(k==='shades')rm.mk.push(['shade',far,0],['shade',far-side*50,0]);
 if(k==='eggs')for(let i=0;i<4+(d>18?2:0);i++)rm.mk.push(['egg',far-side*(26+i*22+Rr()*8),0]);
 if(k==='ceil')rm.mk.push(['cling',far-side*30,0],['cling',far-side*74,0]);
 if(k==='bloat')rm.mk.push(['bloat',far-side*26,0],['walk',far-side*60,0]);
 if(k==='down'){const n=Math.min(6,3+(d/4|0));for(let i=0;i<n;i++)rm.mk.push([Rr()<.3?'run':'walk',far-side*(14+i*20+Rr()*8),2])}
 whoHome(rm,k,far,side,start,Rr);
}
function enterRoom(it){
 const rm=it.d.rm;
 if(locked()||cur.hd||rushOn()||cur.type==='wave'&&cur.ev.st==='on'||rm.sx&&noHome()){S.deny();say(cur.hd||rushOn()?'NO TIME! THEY ARE COMING!':'THE DOOR IS JAMMED.');return}
 if(!trans(()=>{
  cur.st={};stash(cur.st);clearFx();for(const d of cur.doors){d.ot=0;d.op=0;d.pend=null}run.hq.length=0;
  room=rm;setBounds();const first=!rm.gen;if(first)genRoom(rm);if(!rm.cv)bakeRoom(rm);if(first&&rm.tvG)for(const g of rm.glow)if(g.k==='tv')g.on=0;
  unstash(rm.st);rm.st=null;it.d.vis=1;
  if(first){for(const x of rm.lurk)lurker(x,rng(rm.sd+(x|0)),depth(cur.f));for(const [ty,x,m] of rm.mk){const z=mkZ(ty,x,false);z.wan=0;if(m===2){z.st='down';z.wr=20}if(m===3)Object.assign(z,{br:'still',lk:1,hat:hatOn('h_chef'),wkf(){tale('"STEVE! NO!"')}})}}
  if(first&&rm.sx)secFirst(rm);
  P.x=rm.dc;P.y=FY;P.vx=P.kx=P.vy=0;P.onG=true;P.mv=0;near=null;rm.la=rm.lamp.on&&!tdIs('dark')?1:0;snapCam();SUBS.length=0;subCur=null;if(BN&&!BN.small)BN=null;
  if(first){run.rooms++;mis('room');const m={lurk:['IT\'S PITCH BLACK IN HERE...',flareHint()],shades:['SOMETHING IS STANDING IN THE DARK.'],down:['THEY ARE LYING EVERYWHERE. ARE THEY... SLEEPING?'],nb:['HELLO? ANYONE ALIVE IN HERE?'],surv:['WHO IS THERE?'],dealer:['A SECRET SHOP?','"THAT IS STEVE. HE WORKS HERE. DONT SHOOT."'],altar:['GLOWING SPORES... BREATHING THEM IN CHANGES YOU.'],gas:['GAS LEAK! GRAB WHAT YOU CAN AND GET OUT.'],safe:['A SAFE. CRACKING IT WILL BE LOUD.'],ceil:['DON\'T LOOK UP...'],bear:['JUST AN OLD TEDDY BEAR...'],tvg:['SOMEBODY LEFT IN A HURRY.'],crib:['THERE IS A TUNE COMING FROM THAT CRIB.'],jackr:['TOYS. OF COURSE THERE ARE TOYS.'],eggs:['EGGS. STAY AWAY FROM THEM.'],rats:['SOMETHING IS SCRATCHING IN THE WALLS.']}[rm.k];if(m)say(...m)}
 }))return;
 S.door();
}
function exitRoom(){
 const rm=room;if(rm.shut){S.deny();say('IT WONT OPEN!');return}
 if(!trans(()=>{run.hq.length=0;rm.st={};stash(rm.st);clearFx();room=null;setBounds();unstash(cur.st);cur.st=null;P.x=rm.dc;P.y=FY;P.vx=P.kx=P.vy=0;P.onG=true;P.mv=0;near=null;snapCam()}))return;
 S.door();
}
const flareHint=()=>P.fl>0?(touchUI?'TAP THE TORCH TO LIGHT IT UP.':'PRESS F TO THROW A TORCH.'):'NO TORCHES. THE TRADER SELLS THEM.';
function pay(x,c,o={}){const n=Math.min(9,Math.ceil(c/6)),y=o.y||FY-20;for(let i=0;i<n;i++)drop('cash',x,y,{vx:rnd(-80,80),vy:rnd(-200,-110),v:Math.max(1,Math.round(c/n))});for(const k of o.l||[])if(k)drop(k,x+rnd(-8,8),y,{vx:rnd(-55,55),vy:-150})}
// no guns to find on the first floor: there you learn the pistol, and in building 1 the first new gun is one you choose and pay for
const newGun=()=>{if(cur.f===TOP)return null;const un=GO.filter(g=>!P.own[g]&&GUNS[g].price<150+depth(cur.f)*22);return un.length?pick(un.slice(-4)):null};
function big(x){// what the good boxes hold
 const d=depth(cur.f),q=Math.random(),g=q<.18?newGun():null;S.win();if(g)drop('gun',x,FY-20,{g,vx:rnd(-20,20),vy:-165});else if(q<.7)drop('perk',x,FY-20,{vx:0,vy:-165});else pay(x,36+d*2.5);pay(x,12+d*1.5,{l:[Math.random()<.65?'ammo':'med',Math.random()<.5&&'flare']})}
function search(it){
 it.used=1;S.open(it);const x=it.x,d=depth(cur.f),rm=room;
 if(it.jk){S.boing(it);if(it.boo){S.ambush(it);shake(7);hurtFx=Math.max(hurtFx,.5);pop(x,FY-46,'BOO!','#ff4a3a');P.kx=sgn(P.x-x)*150;for(let i=0;i<2;i++){const z=mkZ('doll',x+rnd(-6,6),true);z.cool=.5+i*.2}return}big(x);return}
 if(it.mim||Math.random()<(rm&&rm.k==='loot'?.06:.1)){const z=mkZ(it.mim?(SGI===1?'cling':'run'):Math.random()<.65?'run':'walk',x,true);if(z.st==='ceil'){z.st='chase';z.y=FY}z.kv=sgn(P.x-x)*70;S.ambush(z);shake(5);hurtFx=Math.max(hurtFx,.35);pop(x,FY-46,'!!','#ff4a3a');if(it.mim)pay(x,10+d*2);return}
 pay(x,Math.round((6+Math.random()*10)*(1+d*.05)*(it.rich?2.2:1)),{l:[Math.random()<(SGI===1?.4:.24)&&'flare',Math.random()<.35&&'ammo',Math.random()<.15&&'med',it.rich&&(Math.random()<.65?'ammo':'med')]});
 if(Math.random()<(it.rich?.12:.02)){const g=newGun();if(g)drop('gun',x,FY-20,{g,vx:rnd(-30,30),vy:-160})}
 if(it.sc)scare(rm,x);
}
function roomSpawn(type,x){x=x==null?(Math.random()<.5===(P.x>(room.x0+room.x1)/2)?room.x1-12:room.x0+12):x;const z=mkZ(type||doorType(),x,true);S.bar(x);dust(x,FY,8);z.kv=sgn(P.x-x)*50;return z}
function scare(rm){rm.sc=.01}
function openChest(it){
 const rm=room;if(it.lk){S.deny();pop(it.x,FY-34,'LOCKED','#ff6a5a');return}it.used=1;if(it.rt)rm.ratT=.9;
 if(it.free){S.open(it);big(it.x);alertZ(it.x,400);return}
 rm.shut=1;rm.ev={k:'trap',n:Math.round(5+depth(cur.f)*.45),sp:0,t:.5,x:it.x};S.smash();shake(8);rm.la=0;rm.lamp.on=false;wakeR();say('THE DOOR SLAMMED SHUT!');pop(rm.dc,FY-52,'LOCKED','#ff4a3a')}
function talkNb(it){
 if(it.bit){it.st='talk';it.bt=1.3;say('"PLEASE... I FEEL SO COLD..."');return}
 it.used=1;it.st='talk';it.go=2.6;const d=depth(cur.f);
 if(room.k==='nb'){run.obj++;run.nb.push(it.nm);if(cur.pu&&!cur.pu.st)cur.pu.t+=10;say(it.nm+': "YOU SAVED ME! I WON\'T FORGET THIS."');banner('NEIGHBOUR RESCUED',it.nm+' IS SAFE','#7ae08a',1)}else say('"TAKE THIS. I DON\'T NEED IT ANYMORE."');
 S.perk();pay(it.x,12+d*1.5,{l:['ammo',Math.random()<.45&&'med',Math.random()<.5&&'flare']});if(Math.random()<.14){const g=newGun();if(g)drop('gun',it.x,FY-20,{g,vx:0,vy:-165})}
}
function useAltar(it){if(P.hp<=P.mhp*.36){S.deny();say('I AM TOO INFECTED ALREADY.');return}it.used=1;P.hp-=P.mhp*.35;hurtFx=1;S.shade();S.roar();puff(it.x,FY-24,14,1,SPO,1);puff(it.x,FY-24,14,-1,SPO,1);S.cough();openPerk()}
function updRoom(dt){
 const rm=room,ev=rm.ev;rm.t=(rm.t||0)+dt;
 // the lamp hums and stutters
 rm.lt-=dt;if(rm.lt<=0){rm.dip=rm.dip?0:1;rm.lt=rm.dip?rnd(.03,.12):rnd(.6,5)}
 const tg=rm.lamp.on&&!tdIs('dark')?(rm.dip?.35:1):0;rm.la+=(tg-rm.la)*Math.min(1,dt*22);
 if(rm.sc>0){rm.sc+=dt;if(rm.sc<.05)S.ring();if(rm.sc>.55&&rm.lamp.on){rm.lamp.on=false;S.pdown();for(const g of rm.glow)if(g.k==='tv')g.on=0}if(rm.sc>1.5&&!rm.sc2){rm.sc2=1;S.ambush();roomSpawn('run',rm.x0+12);roomSpawn('run',rm.x1-12);if(depth(cur.f)>7)roomSpawn()}if(rm.sc>3.2){rm.sc=0;rm.lamp.on=true}}
 if(ev.k==='trap'){ev.t-=dt;if(ev.t<=0&&ev.sp<ev.n&&aliveN()<5+depth(cur.f)*.2){ev.t=rnd(.5,1);ev.sp++;roomSpawn()}
  if(ev.sp>=ev.n&&!aliveN()){ev.k='done';rm.shut=0;rm.lamp.on=true;S.win();say('THE DOOR IS OPEN AGAIN.');big(ev.x)}}
 if(ev.air!=null){ev.air-=dt;rm.gasK=Math.min(.9,.42+rm.t*.035);if(ev.air<=0&&!P.dead){P.burnT-=dt;if(P.burnT<=0){P.burnT=.5;burnP(4);if(!ev.w){ev.w=1;say('I CAN\'T BREATHE!')}}}}
 for(const it of rm.inter){
  if(it.bt>0){it.bt-=dt;if(it.bt<=0){it.gone=it.used=1;S.ambush(it);const z=mkZ('run',it.x,true);z.stun=.25;shake(5)}}
  if(it.go>0&&(it.go-=dt)<=0){it.gone=1;S.door(it);dust(it.x,FY,6)}
  if(it.k==='safe'&&it.on&&!it.used){if(Math.abs(P.x-it.x)<30&&!P.dead){it.p=(it.p||0)+dt/6.5;if(Math.random()<dt*9)S.tick()}else it.p=Math.max(0,it.p-dt*.06);it.sT-=dt;if(it.sT<=0&&aliveN()<4+depth(cur.f)*.18){it.sT=rnd(1.1,1.8);roomSpawn(null,rm.dc)}if(it.p>=1){it.used=1;S.win();pop(it.x,FY-30,'CRACKED!','#f0c848');pay(it.x,54+depth(cur.f)*4,{l:['ammo']});if(Math.random()<.5)drop('perk',it.x,FY-16,{vx:0,vy:-160})}}}
}
// ---- elevator ----
const elevOK=()=>!cur.hd&&!(cur.type==='fire'&&cur.ev.t>0&&!cur.ev.out)&&!locked()&&!(cur.type==='wave'&&cur.ev.st==='on')&&!(cur.type==='chase'&&cur.ev.st==='on')&&!(cur.type==='boss'&&cur.ev.aw&&!cur.ev.done)&&!noLift();
function openElev(){if(!elevOK()){S.deny();say('THE ELEVATOR IS DEAD.');return}S.ding();setState('elev')}
function rideTo(f){
 if(f===cur.f){closeUI();return}
 RIDE={from:cur.f,to:f,si:SGI,s:Math.random()*9,bump:Math.random()<.45?rnd(.35,.65):0};setState('ride');P.tn=P.mv=P.vx=0;P.a=P.face>0?.42:Math.PI-.42;S.elev();
 trans(async()=>{await commercial();enterFloor(f,'elev');setState('ride')},1.75,()=>{RIDE=null;if(BN)BN.t=0;S.ding();setState('play')});
}
function updElevDoor(dt){const fl=cur;if(fl.elT>0)fl.elT-=dt;const tg=fl.elT>0||(near&&near.k==='elev'&&elevOK()||fl.type==='lift'&&fl.ev.st==='here')?1:0;fl.eo+=(tg-fl.eo)*Math.min(1,dt*7)}
// ---- corridor surprises ----
function updSur(dt){
 for(const s of cur.sur){if(s.done||s.on&&(s.t+=dt)>12)continue;if(s.fall){s.vy+=520*dt;s.y=Math.min(FY-6,s.y+s.vy*dt)}const dx=Math.abs(P.x-s.x);
  if(!s.on){if(dx<({armz:11,elevz:26,blink:20,phone:96,jackz:30,lampz:30,gold:120}[s.k]||46)&&!P.dead&&!TRN&&!cur.hd&&!evBusy()&&!(cur.ev.on===true)&&(s.k!=='armz'||P.onG&&!rushOn())){s.on=1;s.t=0;s.n=0;surStart(s)}continue}
  if(s.f&&s.t>=s.f){const f=s.g;s.f=0;f(s)}}
}
function surStart(s){
 const x=s.x,d=depth(cur.f),u=deepU(cur.f),dir=sgn(P.x-x);
 const later=(t,g)=>{s.f=s.t+t;s.g=g};
 if(SUR2[s.k]){SUR2[s.k](s,x,d,u,dir,later);return}
 if(s.k==='winz'){const w=s.w,H=w.hole;w.brk=1;w.pn=null;H?S.crunch(x):S.glass(x);shake(4);for(let i=0;i<26;i++)PT.push({x:x+rnd(-w.w/2,w.w/2),y:TPM+w.y+rnd(0,w.h),vx:rnd(-70,70)+dir*30,vy:rnd(-90,20),life:rnd(.6,1.4),c:pick(H?['#8a5a46','#a89c8a','#6a5a50']:['#bcd0e4','#8fa8c4','#e8f2ff']),s:ri(1,3),g:480,bnc:1});
  const jump=ty=>{const z=mkZ(ty,x,true);z.y=TPM+w.y+w.h;z.vy=-60;z.kv=dir*60;return z};S.ambush(x);pop(x,40,'!!','#ff4a3a');jump(u>.35&&Math.random()<.5?'run':'walk');if(u>.1)later(.55,()=>{jump(SGI===3?'doll':'run');S.groan()})}
 else if(s.k==='doorz'){const q=s.d;q.brk=1;q.ot=0;S.smash(x);shake(6);dust(x,FY,12);for(let i=0;i<14;i++)PT.push({x:x+rnd(-8,8),y:FY-rnd(4,42),vx:dir*rnd(20,120),vy:rnd(-100,10),life:rnd(.6,1.2),c:pick(['#6e4a30','#8a6040','#4a3020']),s:ri(2,4),g:460,bnc:1});
  const n=2+(u>.4?1:0)+(u>.75?1:0);for(let i=0;i<n;i++){const z=mkZ(i===0?doorType():'walk',x+rnd(-5,5),true);z.kv=dir*rnd(40,90);z.cool=.4+i*.2}pop(x,40,'!!','#ff4a3a');S.ambush(x)}
 else if(s.k==='elevz'){S.ding();later(.75,()=>{cur.elT=2.6;S.open(cur.elx);if(s.good){pay(cur.elx,16+d*2,{l:['ammo','med','flare']});say('SUPPLIES. LUCKY.')}else{const n=2+(u>.5?1:0);for(let i=0;i<n;i++){const z=mkZ(i?doorType():'run',cur.elx+rnd(-6,6),true);z.stun=.3+i*.25}S.ambush(cur.elx);say('NOT EMPTY!')}})}
 else if(s.k==='wall'){S.thud(x);shake(4);dust(x,FY-20,8);later(.55,()=>{S.thud(x);shake(5);dust(x,FY-24,10);later(.5,()=>{s.brk=1;wallBreak(x);S.smash(x);S.roar(x);shake(11);LX.push({x,y:FY-20,r:80,t:0,d:.25,c:[.7,.7,.8],i:2});smoke(x,FY-24,16,'#6e665c',.6);for(let i=0;i<34;i++)PT.push({x:x+rnd(-12,12),y:FY-rnd(2,44),vx:dir*rnd(10,150)+rnd(-40,40),vy:rnd(-160,0),life:rnd(.7,1.6),c:pick(['#6e665c','#4c4640','#857a6c','#352f2c']),s:ri(2,5),g:520,bnc:1});
   if(u<.3)for(let i=0;i<2;i++)mkZ('crawl',x+rnd(-8,8),true);else mkZ('brute',x,true);if(Math.abs(P.x-x)<20)hurtP(10,dir)})})}
 else if(s.k==='drop'){S.open(x);smoke(x,CEIL+8,8,'#6e665c',.5);later(.2,()=>{drop('ammo',x,CEIL+6,{vx:-14,vy:0});drop('med',x,CEIL+6,{vx:14,vy:0});if(Math.random()<.6)drop('flare',x,CEIL+6,{vx:0,vy:0});S.thud(x);shake(4);alertZ(x,240);say('SOMEONE STASHED THIS IN THE CEILING.')})}
 else if(s.k==='ceil'){S.ambush(x);const ct=SGI===3?'pupp':'cling',a=mkZ(ct,x-10,false);a.st='drop';a.vy=0;later(.5,()=>{const b=mkZ(ct,P.x+rnd(-30,30),false);b.st='drop';b.vy=0;S.groan()})}
 else if(s.k==='blink'){S.pdown();cur.boT=4.5;P.fkT=1.5;say('THE TORCH!');later(.5,()=>{const n=2+(u>.5?1:0);for(let i=0;i<n;i++)mkZ('shade',P.x+(i%2?1:-1)*rnd(120,165),true);S.shade()})}
 else if(s.k==='burst'){S.open(x);smoke(x,CEIL+8,10,'#6e665c',.6);later(.25,()=>{const z=mkZ('bloat',x-dir*14,true);z.y=CEIL+26;z.vy=0;S.ambush(x);pop(x,40,'!!','#ff4a3a')})}
}
