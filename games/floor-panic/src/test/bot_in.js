// runs inside the page: players at high speed. mode 'human' aims, dodges, keeps quiet and uses the building's trick; 'hold' does all that with the trigger held down;
// 'spray' holds the trigger and walks to the exit, 'spray2' does the same but turns towards the nearest zombie
window.BOT=async function(si,o={}){
 ts=0;slowT=0;const L=[],cnt={},spray=/^spray/.test(o.mode||'');if(!window._H){window._H=1;const h0=hurtP,b0=burnP;const who=()=>{const s=(new Error().stack||'').split('\n').slice(3,7).map(q=>(q.match(/at (?:Object\.)?([\w.]+)/)||[])[1]).filter(q=>q&&q!=='updZ');return s[0]||'melee'};window.WHO={};hurtP=function(d,dir,ar){const a=P.hp;h0(d,dir,ar);const l=a-P.hp;if(l>0){let w=who();if(w==='strike'||w==='melee'||w==='slam'){const z=Z.filter(z=>!z.dead&&(z.atk>0||z.cool>.3)).sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];w=z?z.type:w}WHO[w]=(WHO[w]||0)+Math.round(l);run.lastHit=w}};burnP=function(d){const a=P.hp;b0(d);const l=a-P.hp;if(l>0){const w='burn_'+who();WHO[w]=(WHO[w]||0)+Math.round(l);run.lastHit=w}}}window.WHO={};const C=k=>{cnt[k]=(cnt[k]||0)+1};
 newRun(si,o.keep,o.td);ts=0;const t00=performance.now();
 let fl={f:run.f,t:0,hp:P.hp,k:0,lost:0,healed:0},lastHp=P.hp,react=0,tgt=null,ex=0,ey=0,stuck=0,lx=0,deaths=[],roomT=0,flT=0,runN=0,hush=0,visited=new WeakSet(),tried=new WeakMap(),want=new WeakMap(),arT=0;
 for(const q in cnt)delete cnt[q];cnt.WHO=WHO;const g=()=>{let u=0;for(let i=0;i<4;i++)u+=Math.random();return u-2};
 const h1=horde;if(!window._HD){window._HD=1;horde=function(k){window.HDN=(window.HDN||0)+1;return h1(k)}}window.HDN=0;
 const K=c=>{for(const k of ['KeyA','KeyD','KeyW'])keys[k]=false;for(const q of c)keys[q]=true;if(c.includes('KeyW'))kp.KeyW=true};
 const endFloor=()=>{L.push({f:fl.f,ty:run.plan[fl.f],s:Math.round(run.t-fl.t),lost:Math.round(fl.lost),k:run.kills-fl.k,hp:Math.round(P.hp),cash:run.cash,med:P.med,fl:P.fl,g:P.g,hd:HDN-(fl.hd||0),nm:Math.round((fl.nm||0)*100)});fl={f:run.f,t:run.t,k:run.kills,lost:0,hd:HDN}};
 const res=r=>{endFloor();return{r,by:run.lastHit,t:Math.round(run.t),kills:run.kills,obj:run.obj+'/'+run.objT,L,deaths,cnt,hordes:HDN,ms:Math.round(performance.now()-t00),runN,guns:GO.filter(q=>P.own[q]).join(' '),stars:(run.stars||[]).join('')}};
 const skill=o.skill==null?1:o.skill,sl=o.slow||6,shopping=()=>{// what most people do: a better gun first, then cures, ammo and torches
  const best=()=>Math.max(0,...GO.filter(q=>P.own[q]).map(q=>GUNS[q].price||0));let n=0;
  shopTab=2;if(P.med<1&&run.cash>=40)buy(shopItems()[0]);
  shopTab=0;for(let k=0;k<2;k++){const it=shopItems().filter(q=>!q.own&&q.p<=run.cash&&(q.p>best()*.9)&&!(q.id==='flamer'&&k===0)).sort((a,b)=>b.p-a.p)[0];if(it){buy(it);C('buy_'+it.id)}}
  shopTab=1;for(const q of shopItems())if(!q.lk&&!q.dis&&q.p<=run.cash&&P.own[q.g].r<GUNS[q.g].max*.6)buy(q);
  shopTab=2;while(P.med<3&&run.cash>=40&&n++<4)buy(shopItems()[0]);if(P.fl<2&&run.cash>=30)buy(shopItems()[1]);shopTab=0;const nx=shopItems().filter(q=>!q.own&&q.p>best()).sort((a,b)=>a.p-b.p)[0];shopTab=2;for(const j of [3,2,4]){const it=shopItems()[j];if(!it.dis&&run.cash>=it.p+(nx?40:0)&&(!nx||run.cash<nx.p*.6))buy(it)}};
 // what the four race floors want next: where to go, what to press E on, run or stand, jump now
 let gbS=0,lv=0;const piece=()=>{if(room)return null;const e=cur.ev,t=cur.type,dir=cur.er?1:-1,nr=k=>cur.inter.filter(q=>q.k===k&&!q.used).sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];
  if(t==='fall')return{g:P.x+dir*300,run:1,jump:e.ps.some(p=>{const k=dir>0?p.x-P.x:P.x-p.x-p.w;p.jw=p.jw||13+Math.random()*12;return k>-2&&k<p.jw})};
  if(t==='lift'&&e.st!=='done')return e.st==='wait'?{g:nr('sw').x,use:nr('sw')}:e.st==='here'?{g:cur.elx,use:nr('elev'),run:1}:{g:cur.elx+dir*40,wait:1};
  if(t==='boil'&&e.st==='on'){const v=nr('bv');if(v)return{g:v.x,use:v,stay:v.trn>0,run:2}}
  if(t==='stamp'&&!e.dn&&(e.w===1||e.w===2)){if(P.hid)return{hid:1};const n=nr('nook');if(n&&(e.w===1||Math.abs(n.x-P.x)<26))return{g:n.x,use:n,run:1}}
  return null};
 for(let i=0;i<(o.max||1500)*120;i++){
  if(i%2400===0)await new Promise(r=>setTimeout(r,0));if(o.cb&&i%o.every===0)await o.cb(i);// pictures on the way
  if(state==='busy'||state==='ride'&&TRN&&TRN.wait){await new Promise(r=>setTimeout(r,2));continue}
  if(state==='perk'){C('perk');choosePerk(uiP[Math.random()*uiP.length|0]);continue}
  if(state==='rack'){C('rack');takeRack(rackL[rackL.length-1]);continue}
  if(state==='bag'){closeUI();continue}
  if(state==='shop'){C('shop_'+shopK);if(shopK==='shop')shopping();else for(const q of shopItems())if(!q.dis&&q.p<=run.cash){buy(q);if(state!=='shop')break}if(state==='shop')closeUI();continue}
  if(state==='sup'){takeSup(SUPD.L[0]);step(1/120);continue}
  if(state==='elev'){closeUI();continue}
  if(state==='win')return res('WIN');
  if(P.dead){deaths.push(run.f+(room?'r:'+room.k:'')+':'+(run.lastHit||'?'));if(!o.immortal)return res('DEAD '+run.f+'F '+run.plan[run.f]+(room?' room '+room.k:'')+(cur.ev.ls>0?' last stand':rushOn()?' wave '+cur.rs.k:breached()?' breach':''));P.dead=false;P.hp=P.mhp;P.fv=0;P.inv=2;P.vy=0;P.y=FY;ts=0;slowT=0}
  if(state==='dead'){state='play'}
  if(P.hp<lastHp){fl.lost+=lastHp-P.hp}lastHp=P.hp;
  if(run.f!==fl.f)endFloor();
  if(state!=='play'||TRN){step(1/120);continue}
  if(P.hp<P.mhp*.42&&P.med>0){useMed();C('med')}
  const wpn=q=>{const o2=GO.filter(w=>P.own[w]&&(GUNS[w].inf||P.own[w].m+P.own[w].r>0));const b=q.find(w=>o2.includes(w));if(b&&P.g!==b&&P.rl<=0)setGun(b)};
  if(spray){// ---- trigger held, straight to the exit; the set pieces are played properly ----
   if(i%6===0){const pc=piece();if(pc&&pc.use&&near===pc.use&&!(near.trn>0)&&!P.hid){C(near.k);doInteract()}wpn(['lmg','ar','smg','flamer','shotgun','rifle','magnum','launcher','pistol']);const c=[],dir=room?sgn(room.dc-P.x):cur.er?1:-1;const n=Z.filter(z=>!z.dead&&!STILL.has(z.type)&&z.al>.2&&Math.abs(z.x-P.x)<150).sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];
    const dv=pc?pc.hid||pc.stay||Math.abs(pc.g-P.x)<4?0:sgn(pc.g-P.x):dir;if(P.gb){if(i%18===0)gbS^=1;c.push(gbS?'KeyD':'KeyA')}else if(dv)c.push(dv>0?'KeyD':'KeyA');if(pc&&pc.jump||!P.onG&&P.vy<0||dv&&P.vx*dv<5&&Math.random()<.06)c.push('KeyW');K(c);const fd=o.mode==='spray2'&&n?sgn(n.x-P.x):dir;ex=fd;
    if(near&&(near.k==='crate'||near.k==='rack'||near.k==='exit'||near.k==='mbox'&&Math.random()<.02||near.k==='brk'))doInteract();
    if(run.t-fl.t>(o.fmax||150)&&!o.immortal)return res('GAVE UP '+run.f+'F '+run.plan[run.f])}
   mouse.in=true;useMouse=true;mouse.x=uX(P.x+ex*70);mouse.y=uY(P.y-16);mouse.down=true;frameKeys();delete kp.KeyW;step(1/120);shakeA=0;continue}
  if(P.ar){arT+=1/120;K(arT>6?['KeyA']:[]);mouse.down=false;frameKeys();delete kp.KeyW;step(1/120);shakeA=0;continue}arT=0;
  // chopping: hands still, unless somebody comes close
  if(P.cp&&!Z.some(z=>!z.dead&&z.st!=='idle'&&z.st!=='down'&&z.st!=='lurk'&&Math.abs(z.x-P.x)<44)){K([]);mouse.down=false;frameKeys();delete kp.KeyW;step(1/120);shakeA=0;continue}
  // ---- think every few steps ----
  if(i%sl===0){
   const quiet=!room&&cur.type==='quiet'&&!cur.ev.up,vis=Z.filter(z=>!z.dead&&!z.qs&&!z.slp&&!(z.fk&&z.st==='idle')&&z.st!=='lurk'&&z.al>.12&&Math.abs(z.x-P.x)<200&&!(z.st==='down'&&Math.abs(z.x-P.x)>90)&&(z.type==='heart'||z.st==='spit'||z.type==='spit'&&run.t-(z._sp||-9)<6||!inDark(z.x))||(!z.dead&&!z.qs&&!z.slp&&!(z.fk&&z.st==='idle')&&z.st!=='lurk'&&Math.abs(z.x-P.x)<60));
   const rank=z=>Math.abs(z.x-P.x)*(z.type==='egg'?1.4:z.type==='heart'?(z.st==='open'?.5:3):z.type==='stalk'?2:z.type==='gold'?.8:z.st==='idle'||z.st==='down'?1.6:1);
   for(const z of Z)if(z.st==='spit')z._sp=run.t;// acid out of the dark tells where it stands
   vis.sort((a,b)=>rank(a)-rank(b));const near1=tgt&&!tgt.dead&&vis.includes(tgt)&&rank(tgt)<rank(vis[0])*1.4+8?tgt:vis[0];
   if(near1!==tgt){tgt=near1;react=tgt?(.13+Math.random()*.13)*(.5+skill*.75)*(o.slow?1.7:1):0;ex=g()*3*skill;ey=g()*4*skill}
   if(Math.random()<.12*sl/6){ex=g()*3.4*skill;ey=g()*4.5*skill}
   const pc=piece(),clk=cur.pu&&cur.pu.on&&!cur.pu.st?cur.pu.t:99;lv=0;
   const cmd=[],boss=!room&&cur.type==='boss'&&!cur.ev.done,open=canExit(),dir=cur.er?1:-1,st=run.t-fl.t;
   let goal=null;// x to walk to
   if(room){roomT+=.05*sl/6;
    if(!room.bs){room.bs=1;C('room_'+room.k);roomT=0;runN++}
    const its=room.inter.filter(q=>q.k!=='exit'&&!q.used&&!q.gone&&!q.lk&&!(q.k==='altar'&&P.hp<80)&&(tried.get(q)||0)<8),loot=PK.filter(k=>k.t>.3);
    if(its.length)goal=its[0].x;else if(loot.length)goal=loot[0].x;else goal=room.dc;
    if(room.ev.k==='rw'&&!room.ev.st)goal=(room.x0+room.x1)/2;
    if(roomT>(room.k==='safe'?40:30)&&!room.shut)goal=room.dc;
    if(room.k==='gas'&&room.ev.air<=.5)goal=room.dc;
    if(clk<9&&!room.shut){goal=room.dc;lv=1}
   }else{
    const rm=cur.inter.find(q=>q.k==='room'&&!visited.has(q)&&Math.abs(q.x-P.x)<110&&(!cur.gas||cur.gas.off||Math.abs(cur.gas.x-P.x)>150)&&P.hp>P.mhp*.4&&!(cur.type==='fire'&&!cur.ev.out)&&!evBusy()&&!cur.hd&&cur.type!=='quiet'&&clk>24);
    const it=cur.inter.find(q=>(['crate','fuse','valve','vend','box','shop','rack','dog'].includes(q.k)||q.k==='axec'&&P.ax<AXMAX-1||q.k==='phone'&&q.rg||q.k==='mbox'&&!boss&&!(q.n>0&&cur.lul>5)&&!(q.n>2)&&!(q.cd>0))&&!q.used&&!(q.k==='vend'&&(run.cash<vendP()+10||P.hp>70))&&!(q.k==='shop'&&q.bv)&&Math.abs(q.x-P.x)<(q.k==='mbox'?170:130)&&(tried.get(q)||0)<20&&!(evBusy()&&cur.type!=='wave'));
    const loot=PK.find(k=>k.t>.3&&k.y>=FY-1&&Math.abs(k.x-P.x)<90&&!(cur.gas&&cur.gas.on&&!cur.gas.off&&(cur.er?k.x<cur.gas.x+44:k.x>cur.gas.x-44))),ht=Z.find(z=>!z.dead&&z.type==='heart');
    // a locked door: every other one looks worth an axe, as long as it is quiet and he feels well
    const lk=P.ax>0&&!rm&&cur.doors.find(d=>lockD(d)&&!d.brk&&Math.abs(d.x+11-P.x)<90&&(want.has(d)||want.set(d,Math.random()<.45),want.get(d))&&!noHome()&&P.hp>P.mhp*.6&&!(cur.type==='fire'&&!cur.ev.out)&&!evBusy()&&cur.type!=='quiet'&&clk>34&&(!cur.gas||cur.gas.off));
    goal=it?it.x:loot?loot.x:rm?rm.x:lk?lk.x+11:P.x+dir*200;
    if(ht&&(ht.x-P.x)*dir<90)goal=ht.x-dir*70;
    if(cur.type==='surv'&&cur.ev.st==='on')goal=MID-30*dir;
    if(cur.type==='wave'&&cur.ev.st==='on')goal=loot?loot.x:MID;
    if(cur.type==='chase'&&cur.ev.st==='on')goal=P.x+dir*300;
    if(cur.type==='fire'&&!cur.ev.out&&cur.ev.t>1)goal=P.x+dir*300;
    if(boss){const b=cur.ev.boss;goal=b.st==='idle'?P.x+dir*200:null;
     if(SGI===1&&b.st!=='idle'){const br=cur.inter.filter(q=>q.k==='brk').sort((a,c)=>(a.cd>0||a.t>0)-(c.cd>0||c.t>0)||Math.abs(a.x-P.x)-Math.abs(c.x-P.x))[0];if(br)goal=b.lit?P.x-sgn(b.x-P.x)*(Math.abs(b.x-P.x)<62?20:0):br.x+(b.x>br.x?-12:12);if(!b.lit&&P.fl>0&&flT<=0&&(!br||br.cd>0||br.t>0)&&Math.abs(b.x-P.x)<110&&b.st!=='fade'){throwFlare();flT=5}}
     if(SGI===3&&b.st!=='idle'){const bx=cur.inter.filter(q=>q.k==='mbox'&&!(q.cd>0)).sort((a,c)=>Math.abs(a.x-P.x)-Math.abs(c.x-P.x))[0];goal=b.st==='zzz'?b.x+sgn(P.x-b.x)*70:bx?bx.x:null}
     if(SGI===4&&b.st!=='idle')goal=b.x+150}
    if(rushOn()||cur.ev.ls>0)goal=loot?loot.x:P.x;
    if(breached())goal=ht&&coreOn()?ht.x-sgn(ht.x-P.x)*50:P.x+dir*300;
    if(pc&&!pc.hid)goal=pc.g;
    // dark ahead: throw a torch
    if(cur.dz&&cur.dz.k>.4&&P.fl>0&&flT<=0){const e=dir>0?cur.dz.x0:cur.dz.x1;if((e-P.x)*dir>-20&&(e-P.x)*dir<60&&Z.some(z=>z.st==='lurk')){throwFlare();C('flare');flT=6}}
   }
   flT-=.05*sl/6;hush=quiet||(!room&&cur.lul>0&&!vis.some(z=>z.st!=='idle'&&Math.abs(z.x-P.x)<130));
   // threats decide the footwork
   const thr=vis.filter(z=>z.st!=='idle'&&z.st!=='down'&&z.type!=='gold'&&z.type!=='heart'&&z.type!=='egg'),t0=thr.sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];
   // an empty gun loads itself; whenever it is quiet he fills it up by hand
   {const q=P.own[P.g];if(P.rl<=0&&q.m>0&&q.m<magOf(P.g)*.6&&!thr.some(z=>Math.abs(z.x-P.x)<150))askReload()}
   let mv=0;const frozen=t0&&t0.type==='shade'&&t0.fz;
   const inGas=x=>!room&&cur.gas&&cur.gas.on&&!cur.gas.off&&(cur.er?x<cur.gas.x+20:x>cur.gas.x-20);const run1=pc&&pc.run&&(pc.run===1||pc.stay||!t0||Math.abs(t0.x-P.x)>38||(t0.x-P.x)*(pc.g-P.x)<0),burn=!!run1||!!lv||!room&&breached()&&!coreOn()||(!room&&cur.gas&&cur.gas.on&&!cur.gas.off&&(cur.er?P.x<cur.gas.x+20:P.x>cur.gas.x-20))||(!room&&cur.type==='fire'&&!cur.ev.out&&cur.ev.t>1)||!room&&cur.type==='chase'&&cur.ev.st==='on';
   const wr=WRN.find(w=>Math.abs(w.x-P.x)<17)||Z.find(z=>!z.dead&&z.type==='tent'&&Math.abs(z.x-P.x)<20);
   if(burn){mv=pc||lv?pc&&(pc.stay||pc.hid)||Math.abs(goal-P.x)<4?0:sgn(goal-P.x):dir;if(pc&&pc.jump)cmd.push('KeyW');if(mv&&t0&&(t0.x-P.x)*mv>0&&Math.abs(t0.x-P.x)<22&&!t0.t.boss)cmd.push('KeyW')}
   else if(wr)mv=wr.x>P.x?-1:1;
   else if(t0&&!(room&&room.k==='safe'&&room.inter.some(q=>q.k==='safe'&&q.on&&!q.used))){const d=t0.x-P.x,ad=Math.abs(d),keep=t0.type==='bloat'?80:t0.type==='queen'?120:t0.t.boss?(t0.st==='charge'||t0.st==='prep'?999:t0.st==='zzz'||t0.st==='tired'?50:85):t0.type==='spit'?70:t0.type==='rat'?16:o.slow?30:42;
    const acd=ACD.find(a=>Math.abs(a.x-P.x)<50&&a.vy>-40),pud=APL.find(a=>Math.abs(a.x-P.x)<a.r+6),bg=boss&&goal!=null&&(SGI===1&&t0.t.boss&&!t0.lit||SGI===3&&cur.ev.boss.st!=='zzz');
    if(t0.t.boss&&t0.st==='charge'&&ad<66&&ad>14){cmd.push('KeyW');mv=sgn(d)}
    else if(pud)mv=pud.x>P.x?-1:1;
    else if(acd&&Math.random()<.5)mv=acd.x>P.x?-1:1;
    else if(bg&&t0.st!=='charge'&&(ad>26||!t0.t.boss))mv=Math.abs(goal-P.x)>5?sgn(goal-P.x):0;
    else if(ad<keep&&!frozen){mv=-sgn(d);const wall=(mv<0?P.x-W0:W1-P.x)<14,oth=thr.some(z=>z!==t0&&sgn(z.x-P.x)===mv&&Math.abs(z.x-P.x)<50);if(wall||oth){mv=0;if(ad<26&&Math.random()<.35){cmd.push('KeyW');mv=sgn(d)}}}
    else if(ad>150&&!boss)mv=goal!=null?sgn(goal-P.x):0;
    else if(boss&&(SGI===1||SGI===4)&&goal!=null)mv=Math.abs(goal-P.x)>8?sgn(goal-P.x):0}
   else if(goal!=null)mv=Math.abs(goal-P.x)>3?sgn(goal-P.x):0;
   if(mv&&P.onG&&!room){const s=Z.find(z=>!z.dead&&(z.qs||z.st==='idle'&&(z.fk||stuck>1.5))&&(z.x-P.x)*mv>0&&(z.x-P.x)*mv<17);if(s&&Math.random()<.93)cmd.push('KeyW')}
   if(!P.onG&&P.vy<0)cmd.push('KeyW');
   if(near&&near.k==='mbox'&&near.trn>0||cur.inter.some(q=>q.k==='mbox'&&q.trn>0&&Math.abs(q.x-P.x)<20)||cur.inter.some(q=>q.k==='valve'&&q.trn>0&&Math.abs(q.x-P.x)<20))mv=0;
   if(pc&&pc.hid||P.hid&&pc)mv=0,cmd.length=0;if(P.gb){gbS^=1;mv=gbS?1:-1;C('grab')}
   if(mv)cmd.push(mv>0?'KeyD':'KeyA');K(cmd);if(pc&&(pc.wait||pc.hid))stuck=0;
   // interact
   if(near&&state==='play'){const n=near,k=n.k;
    if(pc&&pc.use){if(n===pc.use&&!(n.trn>0)&&!P.hid){C(k);doInteract()}}
    else if(boss&&k==='brk'){const b=cur.ev.boss;if(Math.abs(b.x-n.x)<55&&b.st!=='fade'){doInteract();C('brk')}}
    else if(boss&&k==='mbox'){const b=cur.ev.boss;if(b.st!=='zzz'){doInteract();C('bbox')}}
    else if(k==='exit'){if((!thr.length||lv)&&goal===room.dc&&!room.shut)doInteract()}
    else if(k==='room'){if(!visited.has(n)&&!thr.length&&goal===n.x){visited.add(n);doInteract()}}
    else if(k==='lock'){if(goal===n.x&&!thr.length&&!P.cp&&!lockBad(n)){doInteract();C('axe')}}
    else if(k==='elev'||k==='brk'||k==='nook'){}// a doorway to hide in is only of use when the herd comes
    else if(!thr.length||k==='safe'||k==='mbox'){if(k==='shop'){if(!n.bv){n.bv=1;doInteract()}}else if(!(k==='altar'&&P.hp<80)&&!(k==='vend'&&(run.cash<vendP()+10||P.hp>70))&&goal!=null&&Math.abs(goal-n.x)<30){tried.set(n,(tried.get(n)||0)+1);doInteract();C(k)}}}
   // weapon choice
   wpn(boss?['launcher','lmg','ar','rifle','shotgun','magnum','smg','flamer','pistol']:tgt&&tgt.type==='egg'?['pistol']:tgt&&tgt.type==='shld'&&tgt.dr>0?['magnum','rifle','launcher','ar','shotgun','lmg','smg','pistol']:thr.length>2?['lmg','ar','shotgun','smg','rifle','magnum','flamer','launcher','pistol']:thr.length&&Math.abs(t0.x-P.x)<90?['shotgun','ar','smg','magnum','lmg','rifle','pistol']:['pistol']);
   // stuck watchdog
   if(Math.abs(P.x-lx)>30||thr.length||room||cur.lul>0){lx=P.x;stuck=0}else if((stuck+=.05*sl/6)>25){L.push({STUCK:run.f,x:Math.round(P.x),goal:goal&&Math.round(goal),near:near&&near.k,open,ty:cur.type,st:cur.ev.st,hts:cur.hts&&cur.hts.length,hd:cur.hd|0,hq:run.hq.length,rs:cur.rs&&[cur.rs.k,cur.rs.st,cur.rs.left,cur.rs.q&&cur.rs.q.length].join(),pu:cur.pu&&cur.pu.st,dp:cur.doors.filter(d=>d.pend).map(d=>[d.pend,d.ot,d.brk?1:0,d.rm?1:0,Math.round(d.x),d.po?Object.keys(d.po).join('+'):''].join(':')).join(' '),lul:cur.lul&&Math.round(cur.lul),me:[P.onG,!!P.cp,!!P.gb,!!P.ar,P.hid,Math.round(P.y)].join(),by:cur.inter.filter(q=>Math.abs(q.x-P.x)<30).map(q=>[q.k,Math.round(q.x),q.used|0,q.trn|0,q.cd|0,q.n|0].join(':')).join(' '),pk:PK.filter(q=>Math.abs(q.x-P.x)<30).map(q=>q.k+Math.round(q.x)).join(' '),dr:cur.doors.filter(d=>Math.abs(d.x+11-P.x)<30).map(d=>[d.x+11,lockD(d),d.brk,d.pend?1:0,d.ot].join(':')).join(' '),z:Z.map(z=>z.type+':'+z.st+':'+Math.round(z.x)).join(' ')});stuck=0;P.x+=dir*40;C('stuck')}
  }
  react-=1/120;
  // aim, and let go of the trigger between bursts so the whole house does not come
  let fire=false;const tk=!room&&(SGI===2||cur.type==='boss')?cur.tanks.find(t=>!t.gone&&!t.air&&Math.abs(t.x-P.x)>66&&Math.abs(t.x-P.x)<240&&Z.filter(z=>!z.dead&&Math.abs(z.x-t.x)<34&&z.st!=='idle').length>=(cur.type==='boss'&&Math.abs(cur.ev.boss.x-t.x)<34?1:2)):null;
  let ax2=P.x+P.face*60,ay2=P.y-14;
  if(tk){ax2=tk.x;ay2=FY-9;fire=true}
  else if(tgt&&!tgt.dead){const b=tgt.t.boss,ad=Math.abs(tgt.x-P.x),hd=tgt.type==='shld'&&tgt.dr>0?.93:tgt.type==='heart'?.75:.74;ax2=tgt.x+ex;ay2=tgt.y-(tgt.st==='down'?4:tgt.arm?tgt.h-3:tgt.h*hd)+ey;fire=react<=0&&!(tgt.type==='king'&&!tgt.lit)&&!(tgt.type==='bloat'&&ad<30)&&!(tgt.type==='ghost'&&(tgt.sol||0)<.45)&&!(tgt.type==='heart'&&tgt.st!=='open'&&Math.random()<.9)&&!(tgt.type==='bteddy'&&tgt.st!=='zzz'&&tgt.st!=='tired')&&!(tgt.type==='queen'&&tgt.st!=='open'&&tgt.st!=='spit')&&!(tgt.type==='egg'&&ad>150);
   if(run.nz>.62&&ad>40&&!b&&!evBusy()&&!cur.hd)fire=false;if(hush&&ad>45)fire=false}
  else if(keys.KeyA)ax2=P.x-60;else if(keys.KeyD)ax2=P.x+60;
  if(o.mode==='hold'){fire=true;if(tgt&&!tgt.dead&&!tk){ax2=tgt.x+ex*1.5;ay2=tgt.y-(tgt.st==='down'?4:tgt.h*.52)+ey*1.4}}// the finger never leaves the trigger: aims roughly at bodies, moves well, buys guns
  if(cur.type!=='shop'||room){const q=run.nz;fl.nm=Math.max(fl.nm||0,q);window.NZT=window.NZT||[0,0,0];NZT[q>.68?2:q>.4?1:0]++}
  mouse.in=true;useMouse=true;mouse.x=uX(ax2);mouse.y=uY(ay2);mouse.down=fire;
  frameKeys();delete kp.KeyW;step(1/120);shakeA=0;
 }
 return{...res('TIMEOUT '+run.f+'F '+run.plan[run.f]),x:P.x,z:Z.map(z=>z.type+':'+z.st+':'+Math.round(z.x)).join(' ')}
};
