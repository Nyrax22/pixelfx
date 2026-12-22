// runs inside the page: a mediocre human player at high speed
window.BOT=async function(si,o={}){
 ts=0;slowT=0;const L=[];const cnt={};if(!window._H){window._H=1;const h0=hurtP,b0=burnP;const who=()=>{const s=(new Error().stack||'').split('\n').slice(3,6).map(q=>(q.match(/at (?:Object\.)?([\w.]+)/)||[])[1]).filter(q=>q&&q!=='strike'&&q!=='updZ');return s[0]||'melee'};window.WHO={};hurtP=function(d,dir,ar){const a=P.hp;h0(d,dir,ar);const l=a-P.hp;if(l>0){const w=who();WHO[w]=(WHO[w]||0)+Math.round(l);run.lastHit=w}};burnP=function(d){const a=P.hp;b0(d);const l=a-P.hp;if(l>0){const w='burn_'+who();WHO[w]=(WHO[w]||0)+Math.round(l);run.lastHit=w}}}window.WHO={};const C=k=>{cnt[k]=(cnt[k]||0)+1};
 if(!o.cont)newRun(si);ts=0;const t00=performance.now();
 let fl={f:run.f,t:0,hp:P.hp,k:0,lost:0,healed:0},lastHp=P.hp,react=0,tgt=null,ex=0,ey=0,stuck=0,lx=0,deaths=[],roomT=0,ph=0,seen=new Set(),flT=0,runN=0,visited=new WeakSet(),tried=new WeakMap();
 for(const q in cnt)delete cnt[q];cnt.WHO=WHO;const g=()=>{let u=0;for(let i=0;i<4;i++)u+=Math.random();return u-2};
 const K=c=>{for(const k of ['KeyA','KeyD','KeyW'])keys[k]=false;for(const q of c)keys[q]=true};
 const endFloor=()=>{L.push({f:fl.f,ty:run.plan[fl.f],s:Math.round(run.t-fl.t),lost:Math.round(fl.lost),k:run.kills-fl.k,hp:Math.round(P.hp),cash:run.cash,med:P.med,fl:P.fl});fl={f:run.f,t:run.t,k:run.kills,lost:0}};
 const skill=o.skill==null?1:o.skill;let last='';
 for(let i=0;i<(o.max||1500)*120;i++){
  if(i%2400===0)await new Promise(r=>setTimeout(r,0));
  if(state==='busy'||state==='ride'&&TRN&&TRN.wait){await new Promise(r=>setTimeout(r,2));continue}
  if(state==='perk'){C('perk');choosePerk(uiP[Math.random()*uiP.length|0]);continue}
  if(state==='shop'){C('shop_'+shopK);const own=GO.filter(q=>P.own[q]);
   if(shopK==='shop'){shopTab=0;while(P.med<2&&run.cash>=40)buy(shopItems()[0]);if(P.fl<2&&run.cash>=30)buy(shopItems()[1]);shopTab=1;const it=shopItems().filter(q=>!q.own&&q.p<=run.cash).sort((a,b)=>b.p-a.p)[0];if(it&&own.length<4){buy(it);C('buy_'+it.id)}shopTab=2;for(const q of shopItems())if(!q.dis&&q.p<=run.cash)buy(q);shopTab=0;let q=shopItems();if(run.cash>=q[2].p+40)buy(q[2]);if(run.cash>=shopItems()[3].p+40)buy(shopItems()[3])}
   else{for(const q of shopItems())if(!q.dis&&q.p<=run.cash){buy(q);if(state!=='shop')break}}
   if(state==='shop')closeUI();continue}
  if(state==='gamble'){if(gam.spin<=0&&gam.after<=0){if(run.cash>=gPrice(gam.it)&&gam.it.n<3)spin();else closeUI()}step(1/120);continue}
  if(state==='elev'){closeUI();continue}
  if(state==='win'){endFloor();return{r:'WIN',t:Math.round(run.t),kills:run.kills,obj:run.obj+'/'+run.objT,L,deaths,cnt,ms:Math.round(performance.now()-t00),runN,guns:GO.filter(q=>P.own[q]).join(' '),stars:run.stars.join('')}}
  if(P.dead){deaths.push(run.f+(room?'r:'+room.k:'')+':'+(run.lastHit||'?'));if(!o.immortal){endFloor();return{r:'DEAD '+run.f+'F '+run.plan[run.f]+(room?' room '+room.k:''),by:run.lastHit,t:Math.round(run.t),kills:run.kills,obj:run.obj+'/'+run.objT,L,deaths,cnt,ms:Math.round(performance.now()-t00),runN,guns:GO.filter(q=>P.own[q]).join(' ')}}P.dead=false;P.hp=P.mhp;P.inv=2;P.vy=0;P.y=FY;ts=0;slowT=0}
  if(state==='dead'){state='play'}
  if(P.hp<lastHp){fl.lost+=lastHp-P.hp}lastHp=P.hp;
  if(run.f!==fl.f)endFloor();
  if(state!=='play'||TRN){step(1/120);continue}
  // ---- think every 6 steps ----
  if(i%(o.slow||6)===0){
   const rs=G().rng||260,vis=Z.filter(z=>!z.dead&&z.st!=='lurk'&&z.al>.2&&Math.abs(z.x-P.x)<200&&!(z.st==='down'&&Math.abs(z.x-P.x)>90)&&!inDark(z.x)||(!z.dead&&z.st!=='lurk'&&Math.abs(z.x-P.x)<60));
   vis.sort((a,b)=>Math.abs(a.x-P.x)*(a.st==='idle'||a.st==='down'?1.6:1)-Math.abs(b.x-P.x)*(b.st==='idle'||b.st==='down'?1.6:1));
   const near1=vis[0];
   if(near1!==tgt){tgt=near1;react=tgt?(.13+Math.random()*.13)*(.5+skill*.75)*(o.slow?1.7:1):0;ex=g()*3*skill;ey=g()*4*skill}
   if(Math.random()<.12*(o.slow||6)/6){ex=g()*3.4*skill;ey=g()*4.5*skill}
   const cmd=[];const boss=!room&&cur.type==='boss'&&!cur.ev.done;
   const open=canExit(),dir=cur.er?1:-1;
   let goal=null;// x to walk to
   if(room){roomT+=.05*(o.slow||6)/6;
    if(!room.bs){room.bs=1;C('room_'+room.k);roomT=0;runN++}
    const its=room.inter.filter(q=>q.k!=='exit'&&!q.used&&!q.gone&&!(q.k==='altar'&&P.hp<70)&&(tried.get(q)||0)<8);
    const loot=PK.filter(k=>k.t>.3);
    if(its.length)goal=its[0].x;else if(loot.length)goal=loot[0].x;else goal=room.dc;
    if(roomT>(room.k==='safe'?40:30)&&!room.shut)goal=room.dc;
    if(room.k==='gas'&&room.ev.air<=.5)goal=room.dc;
   }else{
    const rm=cur.inter.find(q=>q.k==='room'&&!visited.has(q)&&Math.abs(q.x-P.x)<110&&(!cur.gas||cur.gas.off||Math.abs(cur.gas.x-P.x)>150)&&P.hp>P.mhp*.35&&!(cur.type==='fire'&&!cur.ev.out)&&!cur.ev.on);
    const it=cur.inter.find(q=>['crate','fuse','valve','vend','box','shop'].includes(q.k)&&!q.used&&!(q.k==='vend'&&(run.cash<vendP()+10||P.hp>70))&&!(q.k==='box'&&(run.cash<30||q.n>2))&&!(q.k==='shop'&&q.bv)&&Math.abs(q.x-P.x)<130&&(tried.get(q)||0)<20);
    const loot=PK.find(k=>k.t>.3&&k.y>=FY-1&&Math.abs(k.x-P.x)<90);
    goal=it?it.x:loot?loot.x:rm?rm.x:P.x+dir*200;
    if(cur.type==='surv'&&cur.ev.st==='on')goal=MID-30*dir;
    if(cur.type==='fire'&&!cur.ev.out&&cur.ev.t>1)goal=P.x+dir*300;
    if(boss){const b=cur.ev.boss;goal=b.st==='idle'?P.x+dir*200:null;
     if(SGI===1&&b.st!=='idle'){const br=cur.inter.filter(q=>q.k==='brk').sort((a,c)=>(a.cd>0||a.t>0)-(c.cd>0||c.t>0)||Math.abs(a.x-P.x)-Math.abs(c.x-P.x))[0];if(br)goal=b.lit?P.x-sgn(b.x-P.x)*(Math.abs(b.x-P.x)<62?20:0):br.x+(b.x>br.x?-12:12);if(!b.lit&&P.fl>0&&flT<=0&&(!br||br.cd>0||br.t>0)&&Math.abs(b.x-P.x)<110&&b.st!=='fade'){throwFlare();flT=5}}}
    // dark ahead: throw a flare
    if(cur.dz&&cur.dz.k>.4&&P.fl>0&&flT<=0){const e=dir>0?cur.dz.x0:cur.dz.x1;if((e-P.x)*dir>-20&&(e-P.x)*dir<60&&Z.some(z=>z.st==='lurk')){throwFlare();C('flare');flT=6}}
   }
   flT-=.05*(o.slow||6)/6;
   // threats decide the footwork
   const thr=vis.filter(z=>z.st!=='idle'&&z.st!=='down'),t0=thr.sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];
   let mv=0;const frozen=t0&&t0.type==='shade'&&t0.fz;
   const burn=(!room&&cur.gas&&cur.gas.on&&(cur.er?P.x<cur.gas.x+20:P.x>cur.gas.x-20))||(!room&&cur.type==='fire'&&!cur.ev.out&&cur.ev.t>1);
   if(burn)mv=dir;
   else if(t0&&!(room&&room.k==='safe'&&room.inter.some(q=>q.k==='safe'&&q.on&&!q.used))){const d=t0.x-P.x,ad=Math.abs(d),keep=t0.type==='bloat'?80:t0.t.boss?(t0.st==='charge'||t0.st==='prep'?999:85):t0.type==='spit'?70:o.slow?30:42;
    const acd=ACD.find(a=>Math.abs(a.x-P.x)<50&&a.vy>-40);const pud=APL.find(a=>Math.abs(a.x-P.x)<a.r+6);
    if(t0.t.boss&&(t0.st==='charge')&&ad<70){cmd.push('KeyW');mv=sgn(d)}
    else if(pud)mv=pud.x>P.x?-1:1;
    else if(acd&&Math.random()<.5)mv=acd.x>P.x?-1:1;
    else if(ad<keep&&!frozen&&!(boss&&t0.type==='king'&&!t0.lit&&goal!=null&&t0.st!=='charge')){mv=-sgn(d);const wall=(mv<0?P.x-W0:W1-P.x)<14,oth=thr.some(z=>z!==t0&&sgn(z.x-P.x)===mv&&Math.abs(z.x-P.x)<50);if(wall||oth){mv=0;if(ad<26&&Math.random()<.35){cmd.push('KeyW');mv=sgn(d)}}}
    else if(ad>150&&!boss)mv=goal!=null?sgn(goal-P.x):0;
    else if(boss&&SGI===1&&goal!=null&&t0.t.boss&&!t0.lit&&t0.st!=='charge')mv=Math.abs(goal-P.x)>4?sgn(goal-P.x):0;
    else if(boss&&SGI===1&&goal!=null)mv=Math.abs(goal-P.x)>4?sgn(goal-P.x):0}
   else if(goal!=null)mv=Math.abs(goal-P.x)>3?sgn(goal-P.x):0;
   if(mv)cmd.push(mv>0?'KeyD':'KeyA');K(cmd);
   // interact
   if(near&&state==='play'){const n=near,k=n.k;
    if(boss&&k==='brk'){const b=cur.ev.boss;if(Math.abs(b.x-n.x)<55&&b.st!=='fade'){doInteract();C('brk')}}
    else if(k==='exit'){if(!thr.length&&goal===room.dc&&!room.shut)doInteract()}
    else if(k==='room'){if(!visited.has(n)&&!thr.length&&goal===n.x){visited.add(n);doInteract()}}
    else if(k==='elev'||k==='brk'){}
    else if(!thr.length||k==='safe'){if(k==='shop'){if(!n.bv){n.bv=1;doInteract()}}else if(!(k==='altar'&&P.hp<70)&&!(k==='vend'&&(run.cash<vendP()+10||P.hp>70))){tried.set(n,(tried.get(n)||0)+1);doInteract();C(k)}}}
   if(P.hp<P.mhp*.42&&P.med>0){useMed();C('med')}
   // weapon choice
   const o2=GO.filter(q=>P.own[q]&&(GUNS[q].inf||P.own[q].m+P.own[q].r>0));const best=(boss?['lmg','ar','launcher','rifle','shotgun','magnum','smg','flamer','pistol']:thr.length>2||!P.own.pistol?['ar','lmg','shotgun','smg','flamer','magnum','rifle','pistol']:['ar','smg','shotgun','lmg','magnum','rifle','flamer','pistol']).find(q=>o2.includes(q));if(best&&P.g!==best&&P.rl<=0)setGun(best);
   run.gu=run.gu||{};run.gu[P.g]=(run.gu[P.g]||0)+1;
   // stuck watchdog
   if(Math.abs(P.x-lx)>30||thr.length||room){lx=P.x;stuck=0}else if((stuck+=.05*(o.slow||6)/6)>25){L.push({STUCK:run.f,x:Math.round(P.x),goal:goal&&Math.round(goal),near:near&&near.k,open,ty:cur.type,z:Z.map(z=>z.type+':'+z.st+':'+Math.round(z.x)).join(' ')});stuck=0;P.x+=dir*40;C('stuck')}
  }
  react-=1/120;
  // aim
  let fire=false;const tk=!room&&(SGI===2||cur.type==='boss')?cur.tanks.find(t=>!t.gone&&!t.air&&Math.abs(t.x-P.x)>66&&Math.abs(t.x-P.x)<240&&Z.filter(z=>!z.dead&&Math.abs(z.x-t.x)<34&&z.st!=='idle').length>=(cur.type==='boss'&&Math.abs(cur.ev.boss.x-t.x)<34?1:2)):null;
  let ax2=P.x+P.face*60,ay2=P.y-14;
  if(tk){ax2=tk.x;ay2=FY-9;fire=true}
  else if(tgt&&!tgt.dead){ax2=tgt.x+ex;ay2=tgt.y-(tgt.st==='down'?4:tgt.arm?tgt.h-3:tgt.h*.74)+ey;fire=react<=0&&!(tgt.type==='king'&&!tgt.lit)&&!(tgt.type==='bloat'&&Math.abs(tgt.x-P.x)<30)}
  else if(keys.KeyA)ax2=P.x-60;else if(keys.KeyD)ax2=P.x+60;
  mouse.in=true;useMouse=true;mouse.x=uX(ax2);mouse.y=uY(ay2);mouse.down=fire;
  const ohp=P.hp;frameKeys();step(1/120);shakeA=0;
  
 }
 endFloor();return{r:'TIMEOUT '+run.f+'F '+run.plan[run.f],L,deaths,cnt,x:P.x,z:Z.map(z=>z.type+':'+z.st+':'+Math.round(z.x)).join(' ')}
};
