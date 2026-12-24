// ================= input =================
const keys={},kp={},mouse={x:0,y:0,down:false,in:false},ptr=new Map();
let useMouse=false,ctrl={L:0,R:0,J:0,W:0,E:0,F:0,T:0,M:0,Q:0},btns=[],TC=[],jPress=false;
// stk: the fire pad (drag it to tilt the gun), tap: a finger held on the scene itself. Nothing is ever aimed for the player
const stk={on:0,ox:0,oy:0,dx:0,dy:0,b:0,l:0,k:0,t:0,off:-9},tap={on:0,x:0,y:0};
// the fire pad is a slider: up and down tilts the gun, a hair's breadth at a time near the middle and faster further out. y in CSS px, the same feel on every screen
const padE=y=>{const a=Math.max(0,Math.abs(y)-3);return sgn(y)*(.5*a+.013*a*a)*Math.PI/180};
// whoever taps shot by shot does not start from the middle every time: a tilt that was held stays for a moment (b: where this touch started, k: what was held last)
const PADK=.7;
function padOn(p){if(T-stk.off>PADK)stk.k=0;stk.on=1;stk.ox=p.x;stk.oy=p.y;stk.dx=stk.dy=0;stk.b=stk.l=stk.k;stk.t=0}
function padOff(){if(!stk.on)return;stk.on=0;if(stk.t>.25)stk.k=stk.l;stk.off=T}
const PREV=['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab','PageUp','PageDown','Home','End'];// the page around the game must not scroll
addEventListener('keydown',e=>{if(PREV.includes(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=true;kp[e.code]=true;initAudio()});
addEventListener('keyup',e=>{keys[e.code]=false});
function releaseAll(){for(const k in keys)keys[k]=false;mouse.down=false;for(const k in ctrl)ctrl[k]=0;stk.on=tap.on=0;ptr.clear();HLD=null}
addEventListener('blur',()=>{releaseAll();if(state==='play'||state==='stairs')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){releaseAll();if(state==='play'||state==='stairs')pause()}});
const toB=e=>({x:e.clientX*DPR/US,y:e.clientY*DPR/US});
const inR=(p,b)=>p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h;
function setTouch(v){if(touchUI===v)return;touchUI=v;useMouse=!v;resize()}
// the buttons are smaller than what they catch: 16 px around the four main ones, 9 to 11 px around the small ones; between two of them the nearer edge wins
function ctrlAt(p){if(!touchUI||state!=='play')return null;const u=DPR/US;let b=null,bd=1e9;for(const c of TC){const cx=c.x+c.w/2,cy=c.y+c.h/2,q=Math.hypot(p.x-cx,p.y-cy),o='FJQ'.includes(c.id)?Math.max(0,q-c.w/2):Math.hypot(Math.max(c.x-p.x,0,p.x-c.x-c.w),Math.max(c.y-p.y,0,p.y-c.y-c.h));if(o>('LRFJ'.includes(c.id)?16:'Q'===c.id?11:9)*u)continue;const d=o+q*.001;if(d<bd){bd=d;b=c.id}}return b}
// a walking thumb never has to look: wherever it slides, the nearer arrow counts
function walkAt(p,c){const l=TC.find(q=>q.id==='L'),r=TC.find(q=>q.id==='R');if(!l||!r)return c;const f=q=>Math.hypot(p.x-q.x-q.w/2,p.y-q.y-q.h/2),d=f(l)-f(r),m=5*DPR/US;return d<-m?'L':d>m?'R':c}
// ---- menus answer when the finger is lifted, not when it lands, and not at all if it slid: whoever drags a finger over the trader's cards wants to look, not to buy ----
// HLD: the finger or mouse button that is down in a menu (cx, cy: where it landed, b: the button there, us: the size and kind of the layout, mv: it slid away, fl: it turned a page). In play the bag and the pause sign still answer at once
let HLD=null,stAt=0,stLs='';const SLIP=14,TURN=40,SETTLE=350,SUDN=new Set(['shop','perk','sup','dead','win']);// CSS px, CSS px, ms after such a page opened by itself: thumbs that were still firing choose nothing
// a thumb is not a mouse: in the menus a near miss goes to the nearest button
const hitB=(p,tch)=>{for(let i=btns.length-1;i>=0;i--)if(inR(p,btns[i]))return btns[i];if(!tch)return null;let b=null,bd=7;for(const q of btns){const d=Math.hypot(Math.max(q.x-p.x,0,p.x-q.x-q.w),Math.max(q.y-p.y,0,p.y-q.y-q.h));if(d<bd&&!q.dis){bd=d;b=q}}return b};
const pressB=b=>{if(!b.dis){if(!b.q)S.click();b.fn()}},sameB=(a,b)=>a.lb===b.lb&&Math.abs(a.x-b.x)<=b.w/2&&Math.abs(a.y-b.y)<=b.h/2;
// lit: under the mouse, or under a finger that would press it if it were lifted now
const litB=r=>touchUI?!!HLD&&!HLD.mv&&!!HLD.b&&HLD.b.x===r.x&&HLD.b.y===r.y&&HLD.b.w===r.w&&HLD.b.h===r.h:inR(mouse,r);
function holdMv(e){const h=HLD;if(!h||h.id!==e.pointerId||!h.tch)return;const x=e.clientX-h.cx,y=e.clientY-h.cy,ax=Math.abs(x),ay=Math.abs(y);if(Math.hypot(x,y)>SLIP)h.mv=1;
 if(!h.fl&&Math.max(ax,ay)>TURN){h.fl=1;if(state==='shop'&&h.st===state)shopPg(ay>=ax?-sgn(y):-sgn(x))}}
function holdUp(e){const h=HLD;if(!h||h.id!==e.pointerId)return;HLD=null;if(e.type!=='pointerup'||!h.b||h.mv||h.st!==state)return;
 // the page is drawn anew all the time: press what is there now. If the first touch changed the size of everything, what was there counts
 const b=h.us===US+(touchUI?.5:0)?hitB(h.tch?{x:h.cx*DPR/US,y:h.cy*DPR/US}:toB(e),h.tch&&state!=='pad'):h.b;if(b&&sameB(b,h.b))pressB(b)}
cv.addEventListener('pointerdown',e=>{
 e.preventDefault();initAudio();try{cv.focus()}catch(_){}
 const p=toB(e),us=US+(touchUI?.5:0);if(P&&P.dead&&state==='play')skipD=1;
 if(e.pointerType==='touch')setTouch(true);
 else if(e.pointerType==='mouse'){mouse.x=p.x;mouse.y=p.y;mouse.in=true;setTouch(false);useMouse=true}
 if(!PLAYS.has(state)){const tch=e.pointerType!=='mouse',pad=state==='pad',b=hitB(p,tch&&!pad);if(!pad||b){if((!HLD||e.isPrimary)&&(tch||!e.button))HLD={id:e.pointerId,tch,st:state,cx:e.clientX,cy:e.clientY,us,b:SUDN.has(state)&&performance.now()-stAt<SETTLE?null:b,mv:0,fl:0};return}}
 else for(let i=btns.length-1;i>=0;i--)if(inR(p,btns[i])){pressB(btns[i]);return}
 if(state==='pad'){padDown(p,e.pointerId);return}
 const c=ctrlAt(p);
 if(c){ptr.set(e.pointerId,c);ctrl[c]=1;vib(6);if(c==='F')padOn(p);else if(c==='J')jPress=true;else if(c==='W')swapGun(1);else if(c==='E')doInteract();else if(c==='T')throwFlare();else if(c==='M')useMed();else if(c==='Q')askReload();return}
 if(e.pointerType==='touch'&&state==='play'&&p.y>sT&&p.y<sB){ptr.set(e.pointerId,'A');tap.on=1;tap.x=p.x;tap.y=p.y;return}
 if(e.pointerType==='mouse'&&e.button===0)mouse.down=true;
 if(e.pointerType==='mouse'&&e.button===2)throwFlare();
});
cv.addEventListener('pointermove',e=>{const p=toB(e);if(e.pointerType==='mouse'){if(!touchUI&&mouse.sn&&Math.hypot(p.x-mouse.x,p.y-mouse.y)>.7)useMouse=true;mouse.sn=1;mouse.x=p.x;mouse.y=p.y;mouse.in=true}
 holdMv(e);
 if(state==='pad'){if(PADS.pid===e.pointerId)padMove(p);return}
 const c=ptr.get(e.pointerId);if(c==='A'){tap.x=p.x;tap.y=p.y}
 if(c==='F'){let x=p.x-stk.ox,y=p.y-stk.oy;const l=Math.hypot(x,y);const m=56*DPR/US;if(l>m){x*=m/l;y*=m/l;stk.ox=p.x-x;stk.oy=p.y-y}stk.dx=x;stk.dy=y}
 if(c==='L'||c==='R'){const n=walkAt(p,c);if(n!==c){ctrl[c]=0;ctrl[n]=1;ptr.set(e.pointerId,n)}}});
function pUp(e){holdUp(e);if(PADS.pid===e.pointerId){PADS.pid=null;PADS.mv=0;save()}const c=ptr.get(e.pointerId);if(c){if(c==='F')padOff();if(c==='A')tap.on=0;else ctrl[c]=0;ptr.delete(e.pointerId)}if(e.pointerType==='mouse'&&e.button===0)mouse.down=false}
addEventListener('pointerup',pUp);addEventListener('pointercancel',pUp);
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')mouse.in=false});
cv.addEventListener('wheel',e=>{e.preventDefault();if(state==='play')swapGun(e.deltaY>0?1:-1)},{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());

// ================= world =================
const FY=CH+TPM,CEIL=7,SW=80,BW=880,CX0=SW,CX1=BW-SW,MID=(CX0+CX1)/2,DBY=FY-5;// DBY: foot of the wall
let TOP=8,SG=null,SGI=0;// floors of the current building, its definition and index
const exitRight=f=>(TOP-f)%2===0;
let W0=CX0,W1=CX1;// walkable bounds of the current scene (corridor or room)
function setBounds(){if(room){W0=room.x0;W1=room.x1}else{W0=CX0;W1=CX1}}
const EVN={wave:'THE HORDE',quiet:'SHHH...',chase:'RUN!',arm:'ARMORY',statue:'STATUES',hatch:'HATCHERY',fall:'COLLAPSE',lift:'THE LAST LIFT',boil:'BOILER ROOM',stamp:'STAMPEDE',perk:'SUPPLY CACHE',lock:'LOCKDOWN',surv:'SURVIVOR',fire:'FIRE!',sup:'SUPPLY DROP',elite:'SCREAMER',hunt:'KEEP THE LIGHT ON THEM',nest:'BLOATER NEST',shop:'TRADER',boss:'THE EXIT'};
Object.assign(TX3,{
 MAPLE:TX3.APARTMENTS,
 MAPLEB:{...TX3.APARTMENTS,w1:[88,104,92],w2:[100,117,101],ac:[70,86,72],pl:[150,146,126],wd:[78,52,38],wd2:[58,40,30],tr:[128,100,68],fl:[90,64,46],tint:[1.02,1.01,.95]},
 ROYAL:TX3.HOTEL,
 ROYALB:{...TX3.HOTEL,w1:[44,54,84],w2:[70,78,112],ac:[34,42,66],pl:[128,122,116],wd:[62,42,36],wd2:[44,31,28],tr:[164,132,78],fl:[48,54,88],tint:[.98,.98,1.04]},
 BLOCK:TX3.CLINIC,
 BLOCKB:{...TX3.OFFICES,w1:[118,122,116],w2:[136,130,100],ac:[88,92,88],pl:[142,140,130],wd:[150,122,52],wd2:[52,52,50],tr:[128,130,122],fl:[78,82,78],lamp:[.86,1,.86],tint:[.98,1.03,.95]},
 LOBBYA:{...TX3.LOBBY,w1:[138,122,96],w2:[168,148,114],tr:[150,110,64],lamp:[1,.84,.6]},
 LOBBYB:{...TX3.LOBBY,w1:[92,84,92],w2:[132,118,120],tr:[190,150,84],fl:[92,84,92]},
 LOBBYC:{...TX3.CLINIC,w1:[142,148,132],w2:[132,150,132],ac:[94,112,96],wd:[156,130,54],fl:[112,122,110]},
 TOYA:{w1:[104,132,130],w2:[158,136,130],ac:[214,176,92],pl:[172,162,148],wd:[158,142,130],wd2:[98,66,78],tr:[190,156,104],fl:[116,82,60],lamp:[1,.8,.58],amb:[.17,.165,.19],gloss:.13,tint:[1.03,.99,1.02]},
 TOYB:{w1:[50,50,92],w2:[70,60,110],ac:[220,192,104],pl:[112,104,122],wd:[96,72,104],wd2:[54,40,66],tr:[176,142,88],fl:[82,60,74],lamp:[1,.76,.56],amb:[.165,.15,.205],gloss:.13,tint:[1,.96,1.06]},
 LOBBYD:{...TX3.LOBBY,w1:[132,104,120],w2:[170,140,150],tr:[196,158,88],fl:[112,92,104],lamp:[1,.8,.62]},
 NESTA:{w1:[74,70,96],w2:[104,92,126],ac:[132,104,176],pl:[116,118,108],wd:[62,54,82],wd2:[38,32,54],tr:[98,86,118],fl:[72,64,90],lamp:[1,.74,.46],amb:[.14,.135,.2],gloss:.3,tint:[1,.98,1.06]},
 NESTB:{w1:[48,58,84],w2:[70,78,110],ac:[96,150,160],pl:[84,88,96],wd:[46,46,74],wd2:[28,28,48],tr:[84,78,116],fl:[56,54,82],lamp:[1,.66,.44],amb:[.12,.135,.2],gloss:.34,tint:[.98,1,1.07]},
});
const DOORC={MAPLE:[108,70,45],MAPLEB:[96,74,52],ROYAL:[88,52,34],ROYALB:[70,46,40],BLOCK:[168,178,172],BLOCKB:[134,128,104],LOBBYA:[92,62,42],LOBBYB:[58,50,56],LOBBYC:[150,156,146],TOYA:[150,84,96],TOYB:[84,66,116],LOBBYD:[104,66,84],NESTA:[82,70,96],NESTB:[58,60,88]};
// the five buildings: each has its own dead, its own trick and its own boss. gm: which sprite plays a common type there
const STG=[
 {n:'MAPLE HOUSE',tag:'KNOCK KNOCK',fl:8,col:'#e8a850',ob:'NEIGHBOURS',ds:'EVERY DOOR HIDES SOMETHING.',ds2:'RESCUE THE NEIGHBOURS. THEY PAY IT BACK.',
  shops:[7,4],ev:[6,5,3,2],evs:['perk','lock','surv','sup','fire','wave','quiet','chase','arm','fall','lift','boil','stamp'],first:['wave','fall','chase','stamp'],boss:'boss',bn:'THE SUPER',par:560,base:1,cash:30,
  mob:u=>({walk:9-u*5,run:1.5+u*4,crawl:u<.1?0:2+u*2.4,brute:u<.4?0:u*2,shld:u<.2?0:.8+u*1.4,rat:u<.25?0:1.2}),
  th:[{n:'MAPLE',from:5,pt:'stripe',props:['plant','deadplant','trash','boxes','shoes','umb','bike','bear','radiator'],walls:['board','ext','paint','poster','paint'],win:1,room:'HOME'},
   {n:'MAPLEB',from:2,pt:'stripe',props:['deadplant','trash','boxes','shoes','bike','radiator','umb','trash'],walls:['board','ext','paint','clock','poster'],win:1,room:'HOME'},
   {n:'LOBBYA',from:1,pt:'marble',props:['plant','bench','deadplant','trash'],walls:['paint','ext'],win:1,room:'HOME'}]},
 {n:'GRAND ROYALE',tag:'LIGHTS OUT',fl:10,col:'#d04a5a',ob:'POWER',ds:'THE POWER IS DEAD. SHADES ONLY MOVE IN THE DARK.',ds2:'KEEP YOUR LIGHT ON THEM. FIND THE FUSE BOXES.',
  shops:[7,4,2],ev:[9,8,6,5,3],evs:['perk','elite','hunt','sup','lock','wave','quiet','chase','arm','fall','lift','boil','stamp'],first:['hunt','hunt','lift'],boss:'king',bn:'THE HOLLOW KING',par:700,base:4,cash:150,
  mob:u=>({shade:u<.05?4:5+u*3,cling:u<.1?0:2+u*4,walk:4-u*2,run:1+u*2,shld:.8+u,rat:.8}),
  th:[{n:'ROYAL',from:6,pt:'damask',props:['cart','vase','ice','bench','tray','plant','deadplant'],walls:['paint','paint','ext','clock'],win:1,room:'SUITE'},
   {n:'ROYALB',from:2,pt:'damask',props:['vase','cart','bench','deadplant','tray','trash'],walls:['paint','clock','paint','ext'],win:2,room:'SUITE'},
   {n:'LOBBYB',from:1,pt:'marble',props:['vase','bench'],walls:['paint','ext'],win:2,room:'SUITE'}]},
 {n:'BLOCK 13',tag:'QUARANTINE',fl:12,col:'#9ac43c',ob:'VALVES',ds:'POISON GAS IS SINKING. DON\'T STOP.',ds2:'SHUT THE VALVES. SHOOT THE RED TANKS.',
  shops:[9,6,2],ev:[11,10,8,7,5,4,3],evs:['perk','nest','lock','sup','fire','surv','wave','quiet','chase','arm','fall','lift','boil','stamp'],first:['nest'],boss:'zero',bn:'PATIENT ZERO',par:840,base:7,cash:220,
  mob:u=>({haz:6-u*2,spit:2+u*3,bloat:u<.08?0:1.5+u*3,crawl:1.6,run:.8+u*1.5,brute:u<.35?0:u*2,shld:1+u,rat:1}),
  th:[{n:'BLOCK',from:7,pt:'tile',props:['bed','wheel','iv','bin','cart2','chairfall','hazb','sheet','trash'],walls:['medcab','board','ext','clock','poster'],win:1,room:'WARD'},
   {n:'BLOCKB',from:2,pt:'panel',props:['hazb','hazb','boxes','chairfall','trash','sheet','cab','cart2'],walls:['wboard','ext','poster','board'],win:1,room:'WARD'},
   {n:'LOBBYC',from:1,pt:'tile',props:['bench','hazb','chairfall','trash'],walls:['board','ext'],win:1,room:'WARD'}]},
 {n:'LULLABY MANOR',tag:'SWEET DREAMS',fl:10,col:'#e08ac0',ob:'MUSIC BOXES',ds:'THE TOYS SLEEP WHILE THE MUSIC PLAYS.',ds2:'WIND THE MUSIC BOXES. SHOTS CUT THE SONG SHORT.',
  shops:[7,4,2],ev:[9,8,6,5,3],evs:['statue','perk','sup','wave','quiet','chase','arm','lock','fall','lift','boil','stamp'],first:['statue'],boss:'bteddy',bn:'MR. BUTTONS',par:780,base:10,cash:280,gm:{walk:'mann',walkB:'mann',run:'doll',crawl:'doll',brute:'teddy',cling:'pupp',rat:'mouse'},
  mob:u=>({walk:5-u*2,doll:4+u*2,teddy:u<.1?.6:1.4+u*2,pupp:1.6+u*2.4,shld:.9+u,rat:1.4}),
  th:[{n:'TOYA',from:6,pt:'toy',props:['rhorse','blocks','trainset','bear','dollhouse','toyshelf','plant','jack'],walls:['paint','draw','clock','draw','ext'],win:1,room:'NURSERY'},
   {n:'TOYB',from:2,pt:'toy',props:['rhorse','toyshelf','blocks','trainset','crib','bear','dollhouse','jack'],walls:['draw','paint','draw','clock'],win:1,room:'NURSERY'},
   {n:'LOBBYD',from:1,pt:'marble',props:['rhorse','dollhouse','bench','bear'],walls:['paint','draw'],win:1,room:'NURSERY'}]},
 {n:'THE NEST',tag:'IT IS ALIVE',fl:12,col:'#a878e8',ob:'EGG CLUTCHES',ds:'THIS BUILDING IS ALIVE. BREAK ITS CORE.',ds2:'THE EXIT OPENS WHEN THE CORE GOES DARK.',
  shops:[9,6,2],ev:[11,10,8,7,5,4,3],evs:['hatch','perk','sup','wave','chase','arm','lock','surv','fall','lift','boil','stamp'],first:['hatch'],boss:'queen',bn:'THE MOTHER',par:960,base:12,cash:350,gm:{walk:'husk',walkB:'husk',rat:'larva'},
  mob:u=>({walk:7-u*3,run:1.6+u*1.6,crawl:2,brute:.5+u*1.5,spit:.7+u*.7,shld:1+u*.7,rat:2}),
  th:[{n:'NESTA',from:6,pt:'vine',props:['roots','shroom','pods','junk','trash','sac','deadplant'],walls:['growth','growth','board','ext'],win:1,room:'HIVE'},
   {n:'NESTB',from:2,pt:'vine',props:['roots','roots','shroom','pods','sac','pods'],walls:['growth','growth'],win:1,room:'HIVE'},
   {n:'NESTB',from:1,pt:'vine',props:['roots','shroom','sac'],walls:['growth'],win:1,room:'HIVE'}]},
];
const NBLD=STG.length;
// interiors have their own colours
Object.assign(TX3,{
 HOMEA:{...TX3.APARTMENTS,w1:[92,108,92],w2:[106,122,102],ac:[72,86,70],wd:[78,60,44],tr:[126,108,78],lamp:[1,.8,.55]},
 HOMEB:{...TX3.APARTMENTS,w1:[84,98,116],w2:[98,112,128],ac:[64,78,96],wd:[74,58,46],tr:[128,112,84]},
 HOMEC:{...TX3.APARTMENTS,w1:[136,116,76],w2:[148,128,88],ac:[106,86,54],wd:[84,52,34]},
 HOMED:{...TX3.HOTEL,w1:[88,56,66],w2:[116,76,80],ac:[66,40,50],wd:[70,46,36],tr:[142,110,70],fl:[92,68,50]},
 KIDA:{...TX3.TOYA,w1:[150,120,130],w2:[176,150,146],ac:[116,150,160],wd:[166,150,140]},
 KIDB:{...TX3.TOYB},
 KIDC:{...TX3.TOYA,w1:[120,140,104],w2:[150,160,124],ac:[220,150,90]},
 HIVEA:{...TX3.NESTA},HIVEB:{...TX3.NESTB},
 BATH:{...TX3.CLINIC,w1:[150,158,160],w2:[132,156,166],ac:[96,120,130],wd:[84,116,128],tr:[160,172,176],fl:[112,122,126]},
});
const RMT={HOME:[['HOMEA','stripe'],['HOMEB','stripe'],['HOMEC','stripe'],['HOMED','damask'],['BATH','tile']],OFFICE:[['OFFICES','panel']],SUITE:[['HOTEL','damask'],['HOMED','damask'],['HOMEC','stripe']],WARD:[['CLINIC','tile'],['BATH','tile']],NURSERY:[['KIDA','toy'],['KIDB','toy'],['KIDC','toy']],HIVE:[['HIVEA','vine'],['HIVEB','vine']]};
const themeOf=f=>SG.th.find(t=>f>=t.from);
const SCRAWL=['HELP','RUN','DONT GO DOWN','THEY HEAR YOU','STAY QUIET','KEEP MOVING','NO WAY OUT?','WE WERE HERE','ROOF NOT SAFE','DONT GET BITTEN','GO DOWN','DAY 3','LIGHTS = SAFE','DONT OPEN IT','COUNT THE DOORS'];
const DEEPSC=[['DONT KNOCK','FLAT 4 BIT ME','THEY WAIT BEHIND DOORS','THEY KNOCK BACK','ASK FOR ANNA'],['IT MOVES IN THE DARK','LOOK UP','KEEP THE LIGHT ON THEM','ITS ON THE CEILING','DONT BLINK'],['DONT BREATHE','ITS IN THE VENTS','PATIENT ZERO IS BELOW','NOT HUMAN ANYMORE','DONT LET THEM POP','WE WERE NOT SICK'],['KEEP THE MUSIC PLAYING','THE BEAR MOVED','DONT WAKE THEM','MR. BUTTONS SEES YOU','COUNT THE TOYS','THEY ARE NOT TOYS'],['THE WALLS BREATHE','IT HAS A CORE','DONT TOUCH THE EGGS','SHE IS AWAKE','IT KNOWS WE ARE HERE','BREAK THE CORE']];
function makePlan(Rr=Math.random){
 const p={},n=SG.ev.length;let ev;// the horde always comes, most storeys keep you running, few are quiet, and one that shows off the building comes first
 for(let t=0;t<90;t++){
  const a=SG.first[Rr()*SG.first.length|0];ev=[a,...shuffle(SG.evs.filter(k=>k!==a),Rr)].slice(0,n);
  const hot=ev.filter(k=>HOTF.has(k)).length,q=ev.filter(k=>NOOBJ.has(k)).length,b=ev.indexOf('lock'),w=ev.indexOf('wave');
  if(w>=0&&n-hot<=(n>5?2:1)&&q>=(n>5?2:1)&&q<=(n>5?3:2)&&(b<0||Math.abs(b-w)>1))break}// lockdown never sits right next to the horde
 for(let f=1;f<=TOP;f++)p[f]=f===1?'boss':f===TOP?'start':SG.shops.includes(f)?'shop':SG.ev.includes(f)?ev[SG.ev.indexOf(f)]:'normal';return p}
const depth=f=>TOP-f+SG.base,deepU=f=>(TOP-f)/(TOP-1);
const FLR=new Map();
let FLU=[];// most recently used floors keep their painted canvases
function getFloor(f){let fl=FLR.get(f);if(!fl){fl=genFloor(f);FLR.set(f,fl)}if(!fl.cv)bake(fl);FLU=FLU.filter(x=>x!==fl);FLU.push(fl);while(FLU.length>7){const o=FLU.shift();if(o!==cur){o.cv=o.nv=o.g=o.g2=null;for(const d of o.doors)if(d.rm)d.rm.cv=d.rm.nv=d.rm.g=d.rm.g2=null}}return fl}
const DARKW=['DONT GO IN THE DARK','ITS IN THE DARK','LIGHT IT UP FIRST','NO LIGHTS. RUN'];
const BUSY=new Set(['perk','surv','sup','shop','quiet','arm','boil']);// the middle of these floors is taken
function genFloor(f){
 const Rr=rng(run.seed*7+f*7919),th=themeOf(f),type=run.plan[f]||'normal',safe=type==='shop',d=depth(f),u=deepU(f),S1=SGI===0,S2=SGI===1,S3=SGI===2,S4=SGI===3,S5=SGI===4,pk=a=>a[Rr()*a.length|0];
 const fl={f,th,fy:FY,er:exitRight(f),type,sd:(run.seed*13+f*104729)>>>0,lamps:[],wins:[],doors:[],art:[],props:[],scr:[],inter:[],sur:[],glow:[],cv:null,g:null,ev:{},bo:0,tanks:[],pw:!safe&&(tdIs('dark')||S2&&!(NOOBJ.has(type)&&type!=='lift'))?0:1};
 const dir=fl.er?1:-1,busy=BUSY.has(type);
 const off=Math.min(.3,.06+u*.2);
 for(let i=0;i<7;i++){const on=safe||S2?true:Rr()>off;fl.lamps.push({x:CX0+58+i*100+(Rr()*12-6|0),on,fl:!safe&&on&&Rr()<.2+u*.15,lit:true,t:Rr()*2,sw:Rr()*6,a:1})}
 fl.elx=fl.er?CX0+36:CX1-36;fl.eo=0;fl.elT=0;fl.inter.push({x:fl.elx,k:'elev'});
 for(let i=0;i<8;i++){
  const x=CX0+80+i*80;
  if(busy&&Math.abs(x-MID)<60)continue;
  if(Math.abs(x-fl.elx)<34)continue;
  if(f===1){if(i===2||i===5)fl.doors.push({x:x-11,w:22,h:44,num:'01'+(i+1).toString().padStart(2,'0'),op:0,ot:0});else if(i%2)fl.wins.push({x:x-28,y:24,w:56,h:42});else fl.art.push({x,k:'paint'});continue}
  const q=Rr(),wp=th.win===2?.3:.2;
  if(q<(S1?.62:.48))fl.doors.push({x:x-11,w:22,h:44,num:String(f*100+i+1).padStart(4,'0'),op:0,ot:0,bd:safe||Rr()<.08});
  else if(q<(S1?.62:.48)+wp)fl.wins.push(th.win===2?{x:x-26,y:26,w:52,h:38}:{x:x-14,y:24,w:28,h:36,cu:Rr()<.8?pk(CUR):null});
  else fl.art.push({x,k:pk(th.walls)});
 }
 while(!safe&&f>1&&fl.doors.filter(q=>!q.bd).length<3){const free=[];for(let i=0;i<8;i++){const x=CX0+80+i*80;if(busy&&Math.abs(x-MID)<60||Math.abs(x-fl.elx)<34||fl.doors.some(q=>Math.abs(q.x+11-x)<20))continue;free.push(x)}if(!free.length)break;const x=pk(free);fl.wins=fl.wins.filter(w=>Math.abs(w.x+w.w/2-x)>30);fl.art=fl.art.filter(a=>Math.abs(a.x-x)>30);fl.doors.push({x:x-11,w:22,h:44,num:String(f*100+(x-CX0)/80).padStart(4,'0'),op:0,ot:0})}
 if(type==='stamp')for(let i=fl.er?1:0;i<8;i+=2){// a doorway to hide in every few steps
  const x=CX0+80+i*80;if(Math.abs(x-fl.elx)<34||fl.doors.some(q=>Math.abs(q.x+11-x)<20))continue;fl.wins=fl.wins.filter(w=>Math.abs(w.x+w.w/2-x)>30);fl.art=fl.art.filter(a=>Math.abs(a.x-x)>30);fl.doors.push({x:x-11,w:22,h:44,num:String(f*100+i+1).padStart(4,'0'),op:0,ot:0})}
 if(type==='start'&&!S1){const x=fl.tx=fl.er?CX0+106:CX1-106;fl.doors=fl.doors.filter(q=>Math.abs(q.x+11-x)>42);fl.wins=fl.wins.filter(q=>Math.abs(q.x+q.w/2-x)>48);fl.art=fl.art.filter(q=>Math.abs(q.x-x)>50);fl.inter.push({x,k:'shop'})}
 fl.doors.sort((a,b)=>a.x-b.x);
 const last=[];for(let i=1;i<8;i++){const x=CX0+40+i*80;if(busy&&Math.abs(x-MID)<74||Math.abs(x-fl.elx)<34||fl.tx&&Math.abs(x-fl.tx)<46)continue;if(f===1&&i===5){fl.props.push({x,k:'desk'});continue}if(Rr()<.66){let k=pk(th.props);if(last.includes(k))k=pk(th.props);last.push(k);fl.props.push({x:x+(Rr()*20-10|0),k,flip:Rr()<.5})}}
 // vending machine: a tiny shop that still has power
 if(!safe&&f>1&&f<TOP&&!busy&&!NOOBJ.has(type)&&Rr()<.18+u*.3){const free=[1,2,3,4,5,6].map(i=>CX0+40+i*80).filter(x=>Math.abs(x-fl.elx)>60);const x=pk(free);fl.props=fl.props.filter(p=>Math.abs(p.x-x)>34);fl.inter.push({x,k:'vend',left:2})}
 // writing on the walls keeps clear of windows, pictures and other writing
 const occ=[...fl.wins.map(w=>[w.x-10,w.x+w.w+10]),...fl.art.map(a=>[a.x-26,a.x+26]),[fl.elx-22,fl.elx+22]];if(busy)occ.push([MID-66,MID+66]);if(fl.tx)occ.push([fl.tx-46,fl.tx+46]);
 const say=(s,k,list,o={})=>{const w=(s.length*4*k-k)/RS+6;for(let t=0;t<24;t++){const x=CX0+12+Rr()*(CX1-CX0-24-w);if(occ.some(q=>x<q[1]&&x+w>q[0]))continue;const hit=fl.doors.some(q=>x<q.x+q.w+6&&x+w>q.x-6);occ.push([x,x+w]);list.push({x:x+3,y:hit?17+Rr()*8:24+Rr()*22,s,k,...o});return}};
 fl.hz=[];
 if(!safe)for(let i=0;i<2;i++)if(Rr()<.7)say(pk(Rr()<.55?DEEPSC[SGI]:SCRAWL),Rr()<.35?3:2,fl.scr);
 if(S3)for(const s of shuffle(['QUARANTINE','DO NOT ENTER','WEAR MASK','ZONE '+f],Rr).slice(0,2))say(s,2,fl.hz);
 if(type==='shop')fl.inter.push({x:MID,k:'shop'});
 if(type==='perk'||type==='quiet')fl.inter.push({x:MID,k:'crate'});
 if(type==='arm')fl.inter.push({x:MID,k:'rack'});
 if(type==='wave')Object.assign(fl.ev,{st:'wait',w:0});
 if(type==='sup')fl.inter.push({x:MID,k:'box'});
 if(type==='surv')Object.assign(fl.ev,{st:'wait',bx:MID,bhp:150});
 if(type==='lock')Object.assign(fl.ev,{on:false,done:false,sh:0});
 if(type==='fire')Object.assign(fl.ev,{x:fl.er?CX0:CX1,t:0});
 // pitch-black stretches where lurkers hide: more of them, and longer, the lower you go
 if(!S2&&['normal','perk','sup','lock','surv','nest','statue'].includes(type)&&f<TOP&&Rr()<({normal:.45,lock:.25}[type]||.4)+u*.6){
  const w=Math.min(busy?184:330,130+u*150+(Rr()*70|0)),[a,b]=!busy?[CX0+130,CX1-120-w]:Rr()<.5?[CX0+100,MID-76-w]:[MID+76,CX1-100-w],x0=a+(Rr()*Math.max(1,b-a)|0);fl.dz={x0,x1:x0+w,k:1};
 }
 const spot=(m,rng2)=>{let bx2=null,bd=1e9;for(let x=CX0+40;x<CX1-30;x+=20){if(fl.doors.some(q=>Math.abs(q.x+11-x)<24)||fl.wins.some(w=>x>w.x-14&&x<w.x+w.w+14)||fl.art.some(a=>Math.abs(a.x-x)<32)||busy&&Math.abs(x-MID)<60||Math.abs(x-fl.elx)<44||fl.inter.some(i=>Math.abs(i.x-x)<34))continue;const e=Math.abs(x-m);if(e<bd){bd=e;bx2=x}}return bd<rng2?bx2:null};
 const fix=k=>{const x=spot(fl.er?CX0+330+Rr()*160:CX1-330-Rr()*160,260);if(x!=null){fl.props=fl.props.filter(p=>Math.abs(p.x-x)>28);fl.inter.push({x,k});fl.obj=k}};
 if(NOOBJ.has(type))setPiece(fl,type,Rr,spot,d);
 if(fl.dz){
  for(const l of fl.lamps)if(l.x>fl.dz.x0-8&&l.x<fl.dz.x1+8)l.dz=1;
  for(const w of fl.wins)if(w.x+w.w>fl.dz.x0&&w.x<fl.dz.x1)w.bd=1;
  {const s=pk(DARKW),w=(s.length*8-2)/RS,xa=clamp(fl.er?fl.dz.x0-w-14:fl.dz.x1+14,CX0+8,CX1-w-8),clr=q=>q>=CX0+8&&q<=CX1-w-8&&!fl.wins.some(v=>q<v.x+v.w+14&&q+w>v.x-14)&&!fl.art.some(v=>q<v.x+26&&q+w>v.x-26);let x=null;for(let i=0;i<15&&x==null;i++){const q=xa+(i&1?-1:1)*(i+1>>1)*12;if(clr(q))x=q}
   if(x!=null){for(const k of ['scr','hz'])fl[k]=fl[k].filter(q=>q.x>x+w+6||q.x+(q.s.length*4*q.k)/RS<x-6);fl.scr.push({x,y:18+(Rr()*4|0),s,k:2})}}
  // the fuse box sits inside the dark; reach it and the lights come back
  if(Rr()<.7){const x=spot((fl.dz.x0+fl.dz.x1)/2,(fl.dz.x1-fl.dz.x0)/2-10);if(x!=null){fl.props=fl.props.filter(p=>Math.abs(p.x-x)>26);fl.inter.push({x,k:'fuse'})}}
 }
 if(!safe&&f>1&&!NOOBJ.has(type)){
  if(S2)fix('fuse');// the whole building is dark: every storey has its own fuse box
  if(S3){if(type!=='fire'){fix('valve');fl.gas={x:fl.er?CX0-60:CX1+60,t:0,wait:Math.max(15,27-u*9),on:0,k:0}}
   const n=2+(Rr()*2|0)+(type==='nest'?2:0);for(let i=0;i<n;i++){const x=CX0+130+((i+.15+Rr()*.7)/n)*(CX1-CX0-220);if(Math.abs(x-fl.elx)>50&&!(busy&&Math.abs(x-MID)<60))fl.tanks.push({x:Math.round(x),t:0})}}
 }
 if(!safe&&f>1&&!NOOBJ.has(type)){
  if(S4){fix('mbox');fl.lul=f===TOP?22:17}
  // the floor of the nest has a core in the wall; the way out stays grown shut until it stops
  if(S5&&type!=='fire'&&type!=='chase'){fl.hts=[];const n=1+(u>.45&&Rr()<.6?1:0);for(let i=0;i<n;i++){const m=fl.er?CX1-(i?330:110)-Rr()*90:CX0+(i?330:110)+Rr()*90,x=spot(m,230);if(x!=null&&!fl.hts.some(q=>Math.abs(q-x)<90)){fl.hts.push(x);fl.props=fl.props.filter(p=>Math.abs(p.x-x)>34)}}
   const m0=fl.er?CX0+300+Rr()*160:CX1-300-Rr()*160;let e=null;for(const k of [0,60,-60,120,-120,180,-180,240,-240,300,-300]){const q=spot(m0+k,40);if(q!=null&&!fl.hts.some(h=>Math.abs(h-q)<60)){e=q;break}}
   if(e!=null){fl.egx=e;fl.obj='egg';fl.props=fl.props.filter(p=>Math.abs(p.x-e)>40)}}
 }
 if(S4&&f===1)for(const [i,x] of [[0,CX0+150],[1,MID+4],[2,CX1-170]])fl.inter.push({x,k:'mbox',i,cd:0});
 if(S2&&f===1){fl.pw=0;for(const [i,x] of [[0,CX0+150],[1,MID+4],[2,CX1-170]])fl.inter.push({x,k:'brk',i,t:0,cd:0})}
 dogCase(fl,Rr,spot);axeCase(fl,Rr,spot);
 // some doors are left ajar: homes you can enter
 if(!safe&&!['boss','fire','chase'].includes(type)&&!NOOBJ.has(type)){// homes
  const cand=shuffle(fl.doors.filter(q=>!q.bd),Rr),n=clamp((S1||S4?2:1)+(Rr()<.45+u*.3?1:0)+(S1&&u>.5?1:0),1,Math.max(1,cand.length-1));
  for(const q of cand.slice(0,n)){q.rm=mkRoom(fl,q,Rr);fl.inter.push({x:q.x+11,k:'room',d:q})}
  if(S1&&n>0)cand[Rr()*n|0].rm.nb=1;
 }
 ruinGen(fl);secGen(fl,Rr);
 // things that jump you in the corridor
 if(!safe&&!['boss','fire','hunt','chase','wave','quiet'].includes(type)&&!NOOBJ.has(type)){
  const n=type==='start'?1:2+(Rr()<.3+u*.4?1:0)+(Rr()<u*.5?1:0),kinds=[],mix=SURM[SGI];
  for(let i=0;i<n;i++)for(let t=0;t<7;t++){const k=type==='start'&&S1?'winz':bagPick(run.sbag,()=>[...mix],Rr);if(kinds.includes(k))continue;const s=mkSur(fl,k,Rr,dir,u);if(s&&!fl.sur.some(q=>Math.abs(q.x-s.x)<46)){kinds.push(k);fl.sur.push(s);break}if(type==='start'&&S1)break}
 }
 rushGen(fl,Rr);return fl;
}
const SURM=[
 ['armz','winz','elevz','doorz','drop','winz','doorz','wall','phone','lampz','ratz','gold','floorz'],
 ['armz','ceil','blink','elevz','drop','ceil','winz','blink','phone','lampz','ghostz','gold','ghostz'],
 ['armz','wall','elevz','drop','winz','burst','wall','burst','ratz','floorz','gold','phone','lampz'],
 ['armz','jackz','jackz','ghostz','elevz','drop','winz','ceil','doorz','phone','gold','lampz','ghostz'],
 ['armz','tentz','tentz','wall','burst','floorz','ratz','elevz','drop','tentz','gold','floorz','wall']];
// shuffle bags keep the surprises varied
function bagPick(b,fill,Rr){if(!b.length)b.push(...shuffle(fill(),Rr));return b.pop()}
function mkSur(fl,k,Rr,dir,d){
 const far=x=>(fl.er?x-CX0:CX1-x)>170,ok=x=>x>CX0+60&&x<CX1-60;
 if(k==='winz'){const w=fl.wins.filter(w=>!w.bd&&far(w.x+w.w/2)&&ok(w.x+w.w/2));if(!w.length)return null;const q=SGI===0&&fl.type==='start'?w.reduce((a,b)=>(a.x-b.x)*dir<0?a:b):w[Rr()*w.length|0];return{k,x:q.x+q.w/2,w:q}}
 if(k==='doorz'||k==='armz'){const w=fl.doors.filter(q=>!q.bd&&!q.rm&&far(q.x+11));if(!w.length)return null;const q=w[Rr()*w.length|0];return{k,x:q.x+11,d:q}}
 if(k==='elevz')return d<.1?null:{k,x:fl.elx+dir*(150+Rr()*120),good:Rr()<.3};
 const xs=[];for(let x=CX0+200;x<CX1-80;x+=40)if(far(x)&&!fl.doors.some(q=>Math.abs(q.x+11-x)<34)&&!fl.wins.some(w=>x>w.x-24&&x<w.x+w.w+24)&&!fl.inter.some(i=>Math.abs(i.x-x)<44))xs.push(x);
 if(!xs.length)return null;const x=xs[Rr()*xs.length|0];
 if(k==='jackz'){fl.props=fl.props.filter(p=>Math.abs(p.x-x)>26);fl.inter.push({x,k:'jack'})}
 if(k==='phone'){fl.props=fl.props.filter(p=>Math.abs(p.x-x)>22);fl.inter.push({x,k:'phone',rt:0})}
 if(k==='lampz'){const l=fl.lamps.filter(l=>l.on&&!l.dz&&far(l.x)&&Math.abs(l.x-fl.elx)>60);if(!l.length)return null;const q=l[Rr()*l.length|0];return{k,x:q.x,l:q}}
 return{k,x}}
function mkRoom(fl,d,Rr){const w=214+(Rr()*76|0),dc=d.x+11;let x0=Math.round(dc-w*(.22+Rr()*.56));x0=clamp(x0,12,BW-12-w);
 return{fl,d,dc,w,x0,x1:x0+w,sd:(Rr()*1e9)>>>0,gen:0,cv:null,g:null,inter:[],props:[],wins:[],lurk:[],glow:[],st:null,ev:{}}}

// ================= painting a storey =================
const PX=x=>Math.round(x*RS);
const WHT=[214,208,192];
function plate(p,x,y,s){const w=tw(s)+8;p.ao(x-(w>>1),y,w,10,3,.4);p.rect(x-(w>>1),y,w,10,[58,50,40],{z:4,b:1});p.txt(s,x+1,y+3,[214,190,130],1,1,1)}
function lampFix(p,l,th){// fixtures hang under the ceiling; the bulb itself is drawn live
 const x=PX(l.x),q=th.pt;
 if(q==='panel'||q==='tile'){p.rect(x-26,0,2,9,[40,41,45],{z:8});p.rect(x+24,0,2,9,[40,41,45],{z:8});p.rect(x-32,9,64,6,[128,132,134],{z:16,b:2});p.rect(x-29,15,58,3,l.on&&!l.dz?[210,216,214]:[70,74,76],{z:15,b:1});if(!l.on&&!l.dz){p.line(x+8,18,x+13,31,[80,84,86],{w:2,z:15});p.cable(x+13,18,x+26,22,8,[26,25,28],1,14)}}
 else if(q==='marble'){p.rect(x-1,0,2,16,[90,74,46],{z:14});p.fn(x-11,14,23,17,(X,Y,k,i,j)=>{const r=Math.hypot(i-11,j-6);if(r>10.5||j<1)return false;const m=.7+.3*(1-r/11);k[0]=196*m;k[1]=184*m;k[2]=158*m;k[3]=14+(11-r)*.5});p.rect(x-6,12,13,3,[132,104,58],{z:18,b:1})}
 else{p.rect(x,0,1,13,[24,22,24],{z:13});const c=q==='damask'?[150,108,56]:q==='toy'?[186,120,132]:q==='vine'?[96,78,128]:[74,82,72];p.fn(x-13,12,27,11,(X,Y,k,i,j)=>{const w=4+j*.95,u=Math.abs(i-13);if(u>w)return false;const m=(1.05-.55*u/w)*(j>8?.7:1);k[0]=c[0]*m;k[1]=c[1]*m;k[2]=c[2]*m;k[3]=14+(w-u)*.4});p.rect(x-2,11,5,3,[36,34,34],{z:17,b:1})}
}
const LAMPY={panel:18,tile:18,marble:22,stripe:23,damask:23,toy:23,vine:23};
function elevFrame(p,fl,th){
 const x=PX(fl.elx),y=PX(DBY-49),w=56,h=98;p.ao(x-36,y-8,72,h+8,9,.55);p.rect(x-36,y-8,72,h+8,[104,108,114],{z:7,b:3,t:NVV,ta:.12,n:.04});p.rect(x-29,y-1,58,h+1,[8,8,10],{z:-2,n:0});
 p.rect(x-16,y-24,32,14,[26,27,30],{z:7,b:2});p.rect(x-14,y-22,28,10,[8,7,8],{z:4,n:0});
 const s=fl.er?1:-1,bx2=x+s*44;p.ao(bx2-5,y+36,11,22,5,.4);p.rect(bx2-5,y+36,11,22,[120,124,130],{z:5,b:2});for(const j of [0,1])p.fn(bx2-2,y+40+j*8,5,5,(X,Y,k,i,q)=>{if(Math.hypot(i-2,q-2)>2.6)return false;k[0]=58;k[1]=60;k[2]=66;k[3]=7})
}
// concrete stairwell; k: +1 steps climb away from the corridor (entry side), -1 they drop below the strip (exit side)
function stairwell(p,fl,entry){
 const right=entry?!fl.er:fl.er,xi=PX(right?CX1:CX0),dir=right?1:-1,W=SW*RS,xa=right?xi:0,R2=p.R,cc=[104,103,102],lo=entry?[70,84,80]:[96,62,54];
 p.rect(xa,0,W,GH,cc,{z:0,t:NC,ta:.34,n:.12,sx:fl.f*31});for(let y=22;y<GH;y+=44)p.rect(xa,y,W,1,[60,60,62],{z:-1});for(let y=0,j=0;y<GH;y+=44,j++)for(let x=xa+(j&1?20:64);x<xa+W;x+=88)p.rect(x,y,1,44,[66,66,68],{z:-1});
 p.gv(xa,0,W,30,.5,1);
 const n=15,sw=10,sh=entry?6:7;
 const bandTop=x=>{const s=Math.max(0,(x-xi)*dir-8),i=Math.floor(s/sw)+1;return s<=0?0:entry?-Math.min(i,14)*sh:i*sh};
 for(let x=xa;x<xa+W;x++){const o=bandTop(x),sm=Math.max(0,(x-xi)*dir-8)*sh/sw*(entry?-1:1);p.rect(x,WB-58+sm,1,58+Math.ceil(Math.abs(o-sm))+2,lo,{t:NC,ta:.22,n:.1,z:.6});p.rect(x,WB-60+sm,1,2,[168,160,140],{z:.8});p.rect(x,WB-44+sm,1,3,[126,130,136],{z:7});p.rect(x,WB-43+sm,1,1,[190,194,198],{z:8});p.rect(x,WB-41+sm,1,2,[40,38,40],{a:.5})}
 for(let i=1;i<7;i++){const x=xi+dir*(8+i*24),sm=(i*24)*sh/sw*(entry?-1:1);p.rect(x,WB-41+sm,2,6,[96,98,104],{z:5})}
 for(let x=xa;x<xa+W;x++){const s=(x-xi)*dir-8,o=bandTop(x),e=s>0?s%sw:3,i=s>0?Math.floor(s/sw)+1:0;
  const top=WB+o,m=(entry?1:Math.max(.2,1-i*.1))*(e<1?1.35:e>sw-2?.62:1);
  p.rect(x,top,1,GH-WB,mulc([112,110,107],m),{z:1,t:NC,ta:.3,n:.12,f:FFL});p.rect(x,top,1,3,mulc([60,58,58],m),{f:FFL});
  if(entry&&s>0){const f2=top+GH-WB;p.rect(x,f2,1,3,mulc([146,142,136],e<1?1.2:1),{z:6,f:FPR});if(f2+3<GH)p.rect(x,f2+3,1,GH-f2-3,mulc([74,73,74],1-Math.min(.45,i*.03)),{z:4,t:NC,ta:.3,f:FPR})}
  if(s>0)p.rect(x,top+(entry?GH-WB-4:26),1,2,[186,150,60],{a:.5,f:FFL})}
 // big painted storey number, wear
 const nx2=xa+W/2-(String(fl.f).length*4*6-6)/2;p.txt(String(fl.f),nx2+(entry?-dir*16:dir*4),entry?30:46,[186,180,164],6,.5,0,.2);
 for(let i=0;i<4;i++)drip(p,xa+R2()*W,10+R2()*40,30+R2()*60,[40,34,30],.3,2);for(let i=0;i<3;i++)crack(p,xa+R2()*W,20+R2()*80,30);
 if(R2()<.7)mould(p,xa+20+R2()*(W-40),60+R2()*60,8+R2()*9);
 // portal between the corridor and the stairwell
 const c=TX3[fl.th.n],bx2=right?xi-9:xi-9;p.ao(bx2,0,18,GH-26,10,.5);p.rect(bx2,0,18,WB+1,mulc(c.pl,.6),{z:14,b:3,t:NC,ta:.25});p.rect(bx2-2,WB-12,22,14,c.wd2,{z:15,b:2});p.gv(bx2,0,18,30,.5,1);
}
function storefront(p,fl){// lobby exit: glass doors to the street
 const W=SW*RS,c=TX3[fl.th.n],R2=p.R;p.rect(0,0,W+10,GH,mulc(c.w2,.7),{z:2,t:NC,ta:.2});floorPaint(p,0,W,fl.th);
 fl.pn=[];const y=52,h=WB-y;p.ao(10,y-6,W-22,h+6,8,.4);p.rect(10,y-6,W-22,h+6,[92,94,98],{z:7,b:2});
 for(let i=0;i<3;i++){const x=16+i*42,w=38;p.rect(x,y,w,h-4,[10,11,14],{z:-2,n:0});fl.pn.push([x,y,w,h-4]);if(i<2){p.rect(x+w-6,y+46,2,34,[176,150,92],{z:9,b:1});p.rect(x+w+6,y+46,2,34,[176,150,92],{z:9,b:1})}}
 p.rect(6,20,W-14,26,[34,32,34],{z:9,b:2});
 for(let i=0;i<4;i++){const x=20+R2()*110,q=y+20+R2()*70;for(let k=0;k<40;k++)p.rect(x+(R2()-.5)*k*.8,q+(R2()-.5)*k*.8,1,1,[150,160,170],{a:.5})}
 handprint(p,58,y+64);handprint(p,40,y+60);
}
function bake(fl){
 const R2=rng(fl.sd^0x9e3779b9),p=new Paint(BW*RS,GH,R2),th=fl.th,x0=PX(CX0),x1=PX(CX1),c=TX3[th.n],d=depth(fl.f),safe=fl.type==='shop',f1=fl.f===1,S3=SGI===2;
 p.rect(0,0,BW*RS,GH,[16,16,18]);
 wallpaper(p,x0,x1,8,WB,th,{wear:safe?.45:.85+d*.02});floorPaint(p,x0,x1,th);
 p.rect(x0,0,x1-x0,9,[30,29,32],{z:9,t:NHH,ta:.2});p.rect(x0,8,x1-x0,1,[14,13,15],{z:4});
 wear(p,x0,x1,16,WB-4,safe?3:8+(d>>1),{mould:safe?0:.35+d*.03});
 ruinWall(p,fl,x0,x1);pipes(p,x0,x1,th);if(th.pt==='vine')overgrow(p,x0,x1,9,WB,safe?.1:1);
 // wall sections
 for(let i=0;i<9;i++){const x=CX0+40+i*80;if(Math.abs(x-fl.elx)<36||fl.wins.some(w=>x>w.x-10&&x<w.x+w.w+10))continue;if(f1||R2()<.42){if(BUSY.has(fl.type)&&Math.abs(x-MID)<74||(fl.hts||[]).some(q=>Math.abs(q-x)<40))continue;const s=f1?22:16;if(!fl.props.some(q=>Math.abs(q.x-x)<14)||f1)column(p,PX(x)-(s>>1)+(f1?0:(R2()*10-5|0)),s,th)}}
 for(const w of fl.wins)windowFrame(p,w,th,R2);
 for(const q of fl.doors){const x=PX(q.x),y=PX(DBY-q.h);doorFrame(p,x,y,q.w*RS,q.h*RS,th);plate(p,x+q.w,y-20,q.num);
  if(q.rm){claw(p,x-19,y+34+R2()*10);if(R2()<.6)handprint(p,x+50,y+38+R2()*16)}
  if(R2()<.25&&!safe)mould(p,x+R2()*44,y-8+R2()*30,6+R2()*6)}
 elevFrame(p,fl,th);
 for(const a of fl.art){if(a.k==='ext')p.stamp('ext',PX(a.x),WB-54,{f:FW});else WALLART[a.k](p,PX(a.x),th)}
 for(const l of fl.lamps)lampFix(p,l,th);
 for(const s of fl.scr){const x=PX(s.x),y=PX(s.y);p.txt(s.s,x,y,SPRAY[SGI],s.k,.8,0,.12);for(let i=0;i<s.s.length*.7;i++)if(R2()<.5)drip(p,x+R2()*tw(s.s,s.k),y+5*s.k-2,4+R2()*11,SPRAY[SGI],.55)}
 ruinMarks(p,fl,x0,x1);for(const r of fl.rip)ceilRip(p,PX(r.x)-(r.w>>1),r.w);
 stairwell(p,fl,true);if(f1)storefront(p,fl);else stairwell(p,fl,false);
 if(SGI===4){overgrow(p,0,x0-12,4,WB-40,.7);overgrow(p,x1+12,BW*RS,4,WB-40,.7)}
 if(S3)hazard(p,fl,x0,x1);
 // litter and floor stains
 for(let i=0;i<(safe?4:16+d);i++){const x=x0+R2()*(x1-x0),y=WB+5+R2()*24,k=R2();if(k<.5)p.rect(x,y,2+R2()*5,1+R2()*2,[[150,146,134],[92,80,60],[70,72,76],[128,116,90]][R2()*4|0],{a:.8,f:FFL,n:.2});else if(!safe)for(let q=0;q<26;q++)p.rect(x+(R2()-.5)*40*Math.sqrt(R2()),y+(R2()-.5)*9,2+R2()*4,1,[34,30,26],{a:.3,f:FFL,n:.2})}
 ruinFloor(p,fl,x0,x1);
 const gl=[];
 for(const q of fl.props)place(p,q,gl,0);
 if(safe)shopSet(p,fl,gl);
 for(const it of fl.inter)if(it.k==='vend')place(p,{x:it.x,k:'vend'},gl,0);
 if(f1){place(p,{x:CX0+300,k:'barr'},gl,0);if(SGI===0)p.stamp('mail',PX(CX1-250),WB-22,{f:FW})}
 for(const w of fl.wins)if(w.hole)holeMask(p,w);
 fl.glow=gl;const o=p.finish();fl.cv=o.cv;fl.nv=o.nv;fl.g=o.g;fl.g2=o.g2;fl.ox=0;
}
// quarantine tape, stencils and warning stripes of the third building
function hazard(p,fl,x0,x1){const R2=p.R;const bad=(a,b)=>(fl.wins||[]).some(v=>b>PX(v.x)-14&&a<PX(v.x+v.w)+14);for(let i=0;i<5;i++){let x,w,t=0;do{x=x0+80+R2()*(x1-x0-160);w=70+R2()*60}while(bad(x,x+w)&&++t<16);if(bad(x,x+w))continue;const y=WB-70-R2()*30,s=(R2()-.5)*26;for(let j=0;j<w;j++){const Y=y+s*j/w+Math.sin(j/w*3.1)*7;p.rect(x+j,Y,1,5,(j+(Y|0))%14<7?[196,160,48]:[30,28,26],{n:.1,z:3})}}
 for(const q of fl.hz)p.txt(q.s,PX(q.x),PX(q.y),[176,140,40],q.k,.7,0,.12);
 for(let x=x0;x<x1;x++)if((x+4)%28<14)p.rect(x,WB+30,1,2,[176,140,44],{a:.6,f:FFL})}
// stand a prop on the floor, with a contact shadow
function place(p,q,gl,ox){const f=pf(q.k),x=PX(q.x)-ox,y=WB+5+(q.dy||0),w=f.w;p.mul(x-w*.62,WB-2,w*1.24,16,(u,v)=>{const e=Math.hypot(u*2-1,v*2-1);return e>=1?1:1-.6*(1-e*e)});p.mul(x-w*.62,y-f.oy*.8,w*1.24,f.oy*.8-4,(u,v)=>{const e=Math.abs(u*2-1);return e>=1?1:1-.24*(1-e)*v});p.stamp(q.k,x,y,{flip:q.flip});if(f.em)gl.push({k:q.k,x:q.x,y:y/RS,flip:q.flip})}
function shopSet(p,fl,gl){const x=PX(MID);
 for(const y of [58,94]){p.ao(x-96,y,192,6,6,.5);p.rect(x-96,y,192,6,[92,64,42],{z:10,b:2,t:NHH});for(const q of [-88,84])p.rect(x+q,y+6,4,9,[60,42,30],{z:8})}
 const R2=p.R,S=['i_med','i_ammo','i_cash','i_torch','g_smg','g_shotgun','g_ar','i_vest','i_mod','i_med','i_ammo'];
 for(const y of [58,94])for(let q=-84;q<80;){const k=S[R2()*S.length|0],f=pf(k);if(q+f.w>88)break;p.stamp(k,x+q+f.ox,y,{f:FW});q+=f.w+4+(R2()*6|0)}
 p.ao(x-52,24,104,22,6,.5);p.rect(x-52,24,104,22,[24,22,26],{z:8,b:2});
 place(p,{x:MID+74,k:'boxes'},gl,0);place(p,{x:MID-78,k:'crate'},gl,0);place(p,{x:MID-104,k:'boxes',flip:1},gl,0)}
// ---- interiors ----
const RK={
 HOME:{f:['sofa','tv','shelf','table','counter','stove','plant','boxes','lampf','bear','deadplant','radiator'],c:['fridge','wardrobe']},
 OFFICE:{f:['desk2','desk2','chair','cab','water','copier','plant','boxes','chairfall'],c:['locker','filing']},
 SUITE:{f:['hbed','nstand','tray','cart','vase','lampf','sofa','tv'],c:['wardrobe','minibar']},
 WARD:{f:['bed','curtain','iv','wheel','cart2','bin','radiator'],c:['medcab2','locker']},
 NURSERY:{f:['crib','rhorse','toyshelf','dollhouse','blocks','trainset','lampf','bear'],c:['wardrobe']},
 HIVE:{f:['roots','shroom','pods','junk','sofa','roots','shroom'],c:['wardrobe','fridge']},
};
function bakeRoom(rm){
 ruinRoom(rm);
 const o=PX(rm.x0-8),W=PX(rm.w+16),R2=rng(rm.sd^0x5bd1e995),p=new Paint(W,GH,R2),a=16,b=W-16,k=rm.pal,th={n:k[0],pt:k[1]},c=TX3[th.n],gl=[];rm.th=th;
 p.rect(0,0,W,GH,[13,13,15]);wallpaper(p,a,b,8,WB,th,{wear:.9});
 if(th.pt==='vine')overgrow(p,a,b,9,WB,.8);if(th.pt==='toy')pipes(p,a,b,th);
 const ft=['tile','panel','toy','vine'].includes(th.pt)?{n:th.n,pt:th.pt}:{n:th.n==='HOTEL'?'HOTEL':'APARTMENTS',pt:th.n==='HOTEL'?'damask':'stripe'};floorPaint(p,a,b,ft);
 p.rect(a,0,b-a,9,[26,25,28],{z:9,t:NHH,ta:.2});wear(p,a,b,16,WB-4,4,{mould:.7});for(let i=0;i<2;i++)if(R2()<.7&&!(rm.sx&&SEC[rm.sx].paint))bricks(p,a+30+R2()*(b-a-60),36+R2()*80,18+R2()*20,12+R2()*16);p.cable(a,9,a+(b-a)*.6,9,9,[24,22,24],1,7);
 for(const x of [0,b]){p.rect(x,0,16,GH,[52,50,50],{z:15,t:NC,ta:.3});p.rect(x===0?14:b,0,2,GH,[84,80,78],{z:12})}
 p.gh(a,8,26,GH-8,.5,1);p.gh(b-26,8,26,GH-8,1,.5);
 for(const w of rm.wins){const q={...w,x:w.x-o/RS};windowFrame(p,q,th,R2);w.gl=q.gl;w.tq=q}
 {const x=PX(rm.dc)-o,y=PX(DBY-44);doorFrame(p,x-22,y,44,88,th);p.rect(x-22,y,44,88,[54,48,42],{z:-3,t:NC});p.gv(x-22,y,44,88,1.1,.5);p.rect(x-22,WB-20,44,20,[34,30,28],{z:-2})}
 for(const q of rm.art||[]){WALLART[q.k](p,PX(q.x)-o,th)}
 if(rm.sx&&SEC[rm.sx].paint)SEC[rm.sx].paint(p,x=>PX(x)-o,rm,th,gl);
 if(rm.lamp)lampFix(p,{x:rm.lamp.x-o/RS,on:rm.lamp.on},th);
 if(rm.rug&&th.pt!=='tile'&&th.pt!=='vine'){const x=PX(rm.rug)-o,q=[[104,52,48],[56,72,96],[92,84,50],[84,60,88]][R2()*4|0];p.fn(x-60,WB+7,120,20,(X,Y,t,i,j)=>{const e=(j/20-.5)*8,m=(.8+.35*nn(NF,X,Y))*(i<4||i>115||j<2||j>17?.6:(Math.abs(i%24-12)+Math.abs(j-10)<8)?1.25:1);if(i<Math.abs(e)||i>120-Math.abs(e))return false;t[0]=q[0]*m;t[1]=q[1]*m;t[2]=q[2]*m;t[3]=2});p.rect(x-60,WB+7,120,20,[0,0,0],{a:0,f:FFL})}
 for(let i=0;i<9;i++){const x=a+R2()*(b-a),y=WB+5+R2()*24;p.rect(x,y,2+R2()*6,1+R2()*2,[[150,146,134],[92,80,60],[70,72,76]][R2()*3|0],{a:.8,f:FFL})}
 for(let i=0;i<4;i++){const x=a+R2()*(b-a),y=WB+8+R2()*18;for(let q=0;q<40;q++)p.rect(x+(R2()-.5)*46*Math.sqrt(R2()),y+(R2()-.5)*10,2+R2()*4,1,[34,30,26],{a:.32,f:FFL})}
 if(rm.msg)p.txt(rm.msg.s,PX(rm.msg.x)-o,PX(rm.msg.y),SPRAY[SGI],2,.8,0,.12);
 for(const q of rm.props)place(p,q,gl,o);
 for(const w of rm.wins){if(w.hole){holeMask(p,w.tq);w.mk=w.tq.mk;w.mk.x+=o}w.tq=null}
 rm.glow=gl;const z=p.finish();rm.cv=z.cv;rm.nv=z.nv;rm.g=z.g;rm.g2=z.g2;rm.ox=o;
}
// ---- decals, painted straight onto the current scene ----
const scn=()=>room||cur;
function dg(){const s=scn();if(!s.cv)(room?bakeRoom:bake)(s);return s.g}
function rrg(g,x,y,w,h,c,a){g.globalAlpha=a;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);g.globalAlpha=1}
// a small heap of ash, with a few spores still in it
function ash(x,w,cs){const g=dg(),o=scn().ox;for(let i=0;i<w*2.4;i++){const u=(Math.random()+Math.random()-1)*w*1.7,h=1-Math.abs(u)/(w*1.8);rrg(g,x*RS-o+u,WB+7+rnd(-3,9)*h,2+Math.random()*4|0,1+(Math.random()*1.6|0),pick(['#5e5a54','#6f6b63','#4b4844','#837d73']),.5)}
 for(let i=0;i<4;i++)rrg(g,x*RS-o+rnd(-w,w)*1.3,WB+6+rnd(-1,8),1,1,cs[1],.55)}
function hole(x,y){const g=dg(),o=scn().ox,X=x*RS-o,Y=y*RS;if(Y>WB){rrg(g,X-1,Y,3,1,'#0a0909',.7);return}rrg(g,X-3,Y-3,6,6,'#a59c8a',.16);rrg(g,X-2,Y-2,4,4,'#8c8474',.3);rrg(g,X-1,Y-1,3,3,'#0b0a0b',.9);const n=scn().g2;if(n){n.fillStyle='rgb(150,150,0)';n.fillRect(X-2|0,Y-2|0,4,1)}}
function scorch(x0,x1){const g=dg(),o=scn().ox;for(let i=0;i<6;i++)rrg(g,Math.min(x0,x1)*RS-o,WB-18*i-8,Math.abs(x1-x0)*RS,18,'#080503',.5-i*.07)}
function burnMark(x,y=FY){const g=dg(),X=x*RS-scn().ox;const q=g.createRadialGradient(X,WB+6,4,X,WB+6,74);q.addColorStop(0,'rgba(8,5,4,.8)');q.addColorStop(.5,'rgba(10,7,6,.45)');q.addColorStop(1,'rgba(10,7,6,0)');g.fillStyle=q;g.fillRect(X-80,WB-70,160,110);for(let i=0;i<30;i++)rrg(g,X+rnd(-40,40),WB+4+rnd(0,20),2+(Math.random()*4|0),1,'#1a1512',.8)}
// a hole smashed through the wall
function wallBreak(x){const s=scn(),g=dg(),g2=s.g2,X=Math.round(x*RS-s.ox),y0=60,L=[],Q2=[];let a=0,b=0,n=0;
 for(let y=y0;y<WB+2;y++){if(n--<=0){n=4+(Math.random()*7|0);a=clamp(a+rnd(-5,5),-7,7);b=clamp(b+rnd(-5,5),-7,7)}const t=(y-y0)/(WB-y0),w=27*(t<.32?Math.sqrt(1-Math.pow(1-t/.32,2)):1)+Math.max(0,t-.75)*20,q=Math.min(1,t*4);L.push(Math.round(Math.max(0,w+a*q)));Q2.push(Math.round(Math.max(0,w+b*q)))}
 for(const [o,c] of [[7,'#8a8072'],[5,'#a39884'],[4,'#5e4238'],[1,'#2c2022'],[0,'#060508']])for(let i=0;i<L.length;i++){g.fillStyle=c;g.fillRect(X-L[i]-o,y0+i-(o>>1),L[i]+Q2[i]+o*2,1)}
 for(let i=4;i<L.length-3;i+=5)for(const d of [-1,1]){const e=d<0?X-L[i]-4:X+Q2[i];if(Math.random()<.75){g.fillStyle=pick(['#7a4c3c','#6a4034','#8a5a48']);g.fillRect(e+(Math.random()*3-1|0),y0+i,4,4);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(e,y0+i+4,4,1)}}
 for(let i=0;i<L.length;i++){g2.fillStyle='rgb(128,128,0)';g2.fillRect(X-L[i],y0+i,L[i]+Q2[i],1);g2.fillStyle='rgb(66,120,0)';g2.fillRect(X-L[i]-5,y0+i,5,1);g2.fillStyle='rgb(194,120,0)';g2.fillRect(X+Q2[i],y0+i,5,1)}
 for(let i=0;i<60;i++){const q=rnd(-60,60),w=2+(Math.random()*7|0);rrg(g,X+q,WB+3+Math.random()*24,w,1+(Math.random()*4|0),pick(['#6e665c','#4c4640','#857a6c','#352f2c']),1)}}
