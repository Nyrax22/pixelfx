// ================= guns, player, the dead =================
// nz: noise per shot, bl/bw: how fast and how far holding the trigger spreads the shots, tr: what the bag and the shop say about it, hv: breaks doors
// lv: how loud it is to the ear (0 to 5), hr: how far it wakes them, dr: how much of an uninvited guest one shot brings along. The stronger, the louder (bang() in waves.js)
const GUNS={
 pistol:{n:'PISTOL',ds:'NEVER RUNS DRY',tr:['NEVER RUNS DRY','EASY TO AIM'],nz:.034,lv:1,hr:190,bl:.13,bw:.09,mz:11.8,dmg:2,rate:3.6,mag:12,rel:.9,spr:.025,rng:300,kb:40,pel:1,pr:0,inf:1,snd:'pistol',sh:1,fl:.8},
 smg:{n:'SMG',ds:'VERY FAST',tr:['VERY FAST','KICKS WHEN SPRAYED'],nz:.022,lv:2,hr:230,bl:.1,bw:.13,mz:15.9,dmg:1.35,rate:10,mag:30,rel:1.4,spr:.07,rng:260,kb:18,pel:1,pr:0,max:240,snd:'smg',price:90,ap:20,sh:.6,fl:.8},
 magnum:{n:'MAGNUM',ds:'HEAVY ROUND',tr:['HEAVY ROUND','SMASHES DOORS'],nz:.11,lv:3,hr:330,dr:.19,bl:.3,bw:.08,mz:15.5,dmg:6,rate:2.1,mag:6,rel:1.5,spr:.012,rng:340,kb:75,pel:1,pr:1,max:42,snd:'magnum',price:120,ap:22,sh:3.5,fl:1.4,th:3,hv:2},
 shotgun:{n:'SHOTGUN',ds:'CLOSE RANGE',tr:['6 PELLETS A SHOT','DEADLY UP CLOSE'],nz:.18,lv:4,hr:380,dr:.26,bl:.1,bw:.05,mz:18.2,dmg:1.7,rate:1.25,mag:6,rel:1.7,spr:.16,rng:165,kb:26,pel:6,pr:0,max:42,snd:'shotgun',price:140,ap:24,sh:3,fl:1.5,th:3,hv:1.2},
 ar:{n:'ASSAULT RIFLE',ds:'ALL-ROUNDER',tr:['GOOD AT EVERYTHING','STEADY IN BURSTS'],nz:.034,lv:3,hr:320,dr:.036,bl:.085,bw:.11,mz:19.1,dmg:2.3,rate:8.5,mag:30,rel:1.5,spr:.04,rng:340,kb:24,pel:1,pr:0,max:210,snd:'ar',price:220,ap:28,sh:.9,fl:1},
 rifle:{n:'HUNTING RIFLE',ds:'PIERCES 3',tr:['GOES THROUGH 3','LONGEST RANGE'],nz:.15,lv:4,hr:470,dr:.24,bl:.3,bw:.05,mz:20.4,dmg:7,rate:1.7,mag:8,rel:1.5,spr:.004,rng:460,kb:90,pel:1,pr:2,max:56,snd:'rifle',price:230,ap:30,sh:2,fl:1.2,th:3,hv:2},
 flamer:{n:'FLAMER',ds:'BURNS CROWDS',tr:['SETS THEM ON FIRE','NEARLY SILENT'],nz:.002,lv:0,hr:120,bl:0,bw:0,ty:'flame',mz:17.6,dmg:.4,rate:22,mag:120,rel:2,spr:.13,rng:100,kb:5,pel:1,pr:0,max:480,snd:'flame',price:260,ap:30,sh:.15},
 lmg:{n:'MACHINE GUN',ds:'90 ROUND BELT',tr:['90 ROUND BELT','HEAVY: YOU WALK SLOWER'],nz:.032,lv:5,hr:520,dr:.042,bl:.055,bw:.14,mz:20.5,dmg:2,rate:13,mag:90,rel:3,spr:.075,rng:320,kb:20,pel:1,pr:1,max:360,snd:'lmg',price:330,ap:36,sh:1.1,slow:.74,fl:1.2},
 launcher:{n:'LAUNCHER',ds:'EXPLODES',tr:['EXPLODES ON IMPACT','CLEARS A WHOLE CROWD'],nz:.34,lv:5,hr:900,dr:.5,bl:0,bw:0,ty:'gl',mz:17,dmg:16,rate:1.1,mag:4,rel:2.2,spr:.02,rng:0,kb:130,pel:1,pr:0,max:24,snd:'gl',price:360,ap:40,sh:2.5,th:3,fl:.8,hv:9},
};
const GO=['pistol','smg','magnum','shotgun','ar','rifle','flamer','lmg','launcher'];
// w,h: hit box, hh: head height, sd: distance covered by one walk cycle, gt: how much it lurches
const ZT={
 walk:{w:10,h:23,hh:6.5,hp:6,sp:21,dmg:10,cash:4,reach:9,wind:.45,cool:1,m:1,sd:17,gt:.8},
 run:{w:10,h:21,hh:7,hp:4,sp:66,dmg:7,cash:6,reach:9,wind:.26,cool:.7,m:.8,sd:34,gt:.25},
 brute:{w:16,h:24.5,hh:7,hp:28,sp:16,dmg:22,cash:14,reach:13,wind:.55,cool:1.3,m:3,sd:19,gt:1},
 crawl:{w:19,h:11,hh:9,hp:5,sp:32,dmg:8,cash:6,reach:7,wind:.3,cool:.9,m:.8,sd:15,gt:1.2},
 spit:{w:10,h:21,hh:6.5,hp:7,sp:17,dmg:6,cash:9,reach:9,wind:.4,cool:1,m:1,sd:17,gt:.6,br:'spit',cs:'G'},
 bloat:{w:17,h:23.5,hh:6,hp:15,sp:17,dmg:24,cash:12,reach:12,wind:.75,cool:1,m:2.2,sd:15,gt:.7,br:'bloat',cs:'G'},
 cling:{w:15,h:17,hh:7,hp:6,sp:50,dmg:9,cash:9,reach:9,wind:.24,cool:.7,m:.8,sd:24,gt:.5,br:'cling'},
 shade:{w:9,h:27,hh:7,hp:8,sp:92,dmg:13,cash:12,reach:9,wind:.1,cool:.8,m:1,sd:44,gt:0,br:'shade',cs:'K'},
 haz:{w:11,h:23.5,hh:7.5,hp:9,sp:21,dmg:12,cash:10,reach:9,wind:.42,cool:1,m:1.6,sd:17,gt:.7,arm:1},
 // carries a torn-off door: shots from the front only chip it. Aim for the head, get behind it, or wait for the swing
 shld:{w:12,h:23.5,hh:5.2,hp:8,sp:19,dmg:12,cash:9,reach:10,wind:.6,cool:1.1,m:2.4,sd:17,gt:.7,dr:26},
 rat:{w:8,h:6,hh:0,hp:1.2,sp:78,dmg:2.6,cash:1,reach:3,wind:.2,cool:1.25,m:.3,sd:12,gt:.1,nb:1},
 ghost:{w:11,h:29,hh:7,hp:9,sp:34,dmg:14,cash:14,reach:9,wind:.3,cool:1,m:1,sd:30,gt:0,br:'ghost',cs:'K',nb:1},
 doll:{w:8,h:18.5,hh:6.5,hp:4.5,sp:68,dmg:8,cash:6,reach:8,wind:.22,cool:.7,m:.6,sd:24,gt:.25,cs:'S'},
 teddy:{w:16,h:22,hh:5.4,hp:26,sp:22,dmg:20,cash:14,reach:12,wind:.55,cool:1.2,m:2.8,sd:19,gt:.9,cs:'S'},
 pupp:{w:13,h:22,hh:7,hp:7,sp:48,dmg:9,cash:9,reach:9,wind:.24,cool:.7,m:.8,sd:24,gt:.5,br:'cling',cs:'S'},
 tent:{w:9,h:28,hh:8,hp:9,sp:0,dmg:14,cash:5,reach:15,wind:.42,cool:1.1,m:99,sd:20,gt:0,br:'tent',nb:1},
 egg:{w:12,h:11,hh:0,hp:5,sp:0,dmg:0,cash:3,reach:0,wind:.9,cool:9,m:99,sd:20,gt:0,br:'egg',nb:1},
 heart:{w:20,h:31,hh:0,hp:46,sp:0,dmg:0,cash:40,reach:0,wind:1,cool:9,m:999,sd:20,gt:0,br:'heart',nb:1},
 gold:{w:10,h:21,hh:7,hp:7,sp:76,dmg:0,cash:62,reach:0,wind:1,cool:9,m:.8,sd:34,gt:.25,br:'gold',nb:1},
 stalk:{w:20,h:33,hh:8.5,hp:9999,sp:60,dmg:30,cash:0,reach:17,wind:.5,cool:1.6,m:20,sd:26,gt:.5,br:'stalk',nb:1},
 scream:{w:10,h:27,hh:6.5,hp:28,sp:36,dmg:8,cash:40,reach:9,wind:.3,cool:.8,m:1,sd:26,gt:.2,br:'scream'},
 boss:{w:20,h:33,hh:8.5,hp:230,sp:21,dmg:24,cash:150,reach:19,wind:.6,cool:1.4,m:10,sd:26,gt:.7,br:'boss',boss:1},
 king:{w:15,h:41,hh:10,hp:190,sp:40,dmg:15,cash:180,reach:20,wind:.5,cool:1.1,m:10,sd:44,gt:.2,br:'king',boss:1,cs:'K'},
 bteddy:{w:26,h:47,hh:13,hp:390,sp:24,dmg:24,cash:260,reach:20,wind:.6,cool:1.4,m:14,sd:26,gt:.7,br:'bteddy',boss:1,cs:'S'},
 queen:{w:40,h:58,hh:0,hp:520,sp:0,dmg:20,cash:320,reach:24,wind:.7,cool:2,m:999,sd:20,gt:0,br:'queen',boss:1},
 zero:{w:24,h:33,hh:8,hp:430,sp:17,dmg:26,cash:220,reach:20,wind:.6,cool:1.5,m:14,sd:19,gt:.8,br:'zero',boss:1,cs:'G'},
};
ZT.walkB=ZT.walk;
// what is inside them: glowing spores. The last colour of each set is the brightest. Nobody bleeds in this game
const SPO=['#8ed03c','#c8f25a','#eaffb0'],GAS=['#7cc828','#b4f03a','#f0ffb4'],INK=['#5f4fd0','#8a7aff','#cabfff'],NST=['#49c8e8','#b18aff','#8affea'],STUFF=['#b9ae98','#8f8672','#d8d0bd'],SPOS={G:GAS,K:INK,S:STUFF},spoOf=z=>SPOS[z.t.cs]||(SGI===4?NST:SPO);
let cur=null,run=null,P=null,room=null,state='boot',T=0;
const Z=[],PK=[],PT=[],HFX=[],TR=[],CP=[],PU=[],FLA=[],GRN=[],FM=[],LX=[],ACD=[],APL=[],BM=[];
let muzzle=0,hurtFx=0,hitstop=0,ts=1,flash=0,shakeA=0,groanT=3,frzT=0;
const cam={x:0};
const shake=a=>{if(SV.sk!==0)shakeA=Math.max(shakeA,a)};
const pop=(x,y,s,c='#fff')=>{PU.push({x,y,s,c,t:0});if(PU.length>14)PU.shift()};
const dust=(x,y,n)=>{for(let i=0;i<n;i++)PT.push({x:x+rnd(-4,4),y:y-1,vx:rnd(-26,26),vy:rnd(-24,-5),life:rnd(.3,.55),c:'#8a7f72',a:.4,s:ri(1,3),g:30})};
const sparks=(x,y,n)=>{for(let i=0;i<n;i++)PT.push({x,y,vx:rnd(-80,80),vy:rnd(-120,20),life:rnd(.12,.3),c:'#ffd27a',s:1,g:300,add:1})};
const smoke=(x,y,n,c='#4a464a',a=.35)=>{for(let i=0;i<n;i++)PT.push({x:x+rnd(-8,8),y:y+rnd(-8,4),vx:rnd(-20,20),vy:rnd(-34,-10),life:rnd(.7,1.5),c,a,s:ri(4,8)})};
const mote=(x,y,cs,k=1)=>PT.push({x,y,vx:rnd(-9,9),vy:rnd(-30,-8)*k,life:rnd(.6,1.4),c:pick(cs),s:Math.random()<.25?2:1,g:-14,add:1});
// a hit: a short star, a puff of dust and spores that fly off with the bullet, slow down and drift away. Toys lose their stuffing instead
function puff(x,y,n,dir,cs=SPO,big){const st=cs===STUFF;if(n>1)HFX.push({x,y,t:0,d:big?.2:.1,k:big?1:.55,a:Math.random()*1.5,c:st?'#fff0d0':cs[2]});
 for(let i=0;i<n*2.2;i++){const v=rnd(25,165)*(big?1.3:1),q=(Math.random()-.5)*(big?2.6:1.8);PT.push({x,y,vx:dir*Math.cos(q)*v,vy:Math.sin(q)*v-14,life:rnd(.35,1.1),c:pick(cs),s:Math.random()<.35?2:1,g:st?150:-22,dr:st?2:4.4,add:st?0:1})}
 for(let i=0;i<n;i++)PT.push({x:x+dir*2,y,vx:dir*rnd(10,60)+rnd(-10,10),vy:rnd(-30,6),life:rnd(.25,.5),c:st?'#c8bfa8':'#8f8a7c',a:.3,s:ri(2,4),dr:3})}
// pointer position in the world
const mwx=()=>cam.x+VW/2+GX.fx/RS+(mouse.x*US-DW/2)/WS/GX.zoom,mwy=()=>SH/2+(mouse.y*US-STY-GX.py)/WS/GX.zoom;
const twx=()=>cam.x+VW/2+GX.fx/RS+(tap.x*US-DW/2)/WS/GX.zoom,twy=()=>SH/2+(tap.y*US-STY-GX.py)/WS/GX.zoom;

// ---- player ----
function mkP(){return{x:CX0+14,y:FY,vx:0,vy:0,kx:0,face:1,hp:100,mhp:100,onG:true,coy:0,jb:0,jcut:false,dju:false,inv:0,
 g:'pistol',own:{pistol:{m:12,r:0}},ht:0,rl:0,rlMax:1,cd:0,a:0,rec:0,dead:false,dt:0,mx:0,my:0,tl:0,bl:0,tk:null,noT:0,hurtT:9,burnT:0,vest:0,dmgUp:0,sil:0,regT:0,fl:2,med:1,ax:3,cp:null,ar:null,ff:0,fv:0,wf:0,
 ad:0,gb:null,hid:0,fd:0,mv:0,leg:0,tn:0,ld:0,it:0,hf:0,lean:0,fo:1,fkT:0,fkN:rnd(5,9),
 pk:{dmg:0,rof:0,rel:0,mag:0,hp:0,spd:0,dj:0,ls:0,greed:0,crit:0,pierce:0,regen:0,fire:0,bolt:0,ice:0,boom:0,split:0,last:0,push:0,quake:0,dog:0}}}
const G=()=>GUNS[P.g];
const magOf=id=>Math.round(GUNS[id].mag*(1+P.pk.mag*.4));
const dmgMul=()=>1+P.pk.dmg*.25+P.dmgUp*.15+lab('dmg')*.04;
// hp counts down inside, the screen shows it as infection counting up: at 100% you turn into one of them
const infOf=h=>clamp(Math.round((1-h/P.mhp)*100),0,100),infP=()=>P.hp>0?Math.min(99,infOf(P.hp)):100;
function heal(n){const a=infP(),h=Math.min(n,P.mhp-P.hp);P.hp+=h;P.fv=0;if(h>0){pop(P.x,P.y-32,'INFECTION -'+Math.max(1,a-infP())+'%','#7ae08a');S.heal()}}
function useMed(){if(state!=='play'||P.dead||TRN)return;if(P.med<=0){S.deny();pop(P.x,P.y-32,'NO CURE LEFT','#ff6a5a');return}if(P.hp>=P.mhp){S.deny();pop(P.x,P.y-32,'NOT INFECTED','#a8aeb6');return}P.med--;if(!SV.hc){SV.hc=1;save()}heal(45+lab('cure')*5)}
const MEDX=3;// how many cures fit in the pocket
function addMed(){if(P.hp<P.mhp*.55)heal(35);else if(P.med<MEDX){P.med++;pop(P.x,P.y-32,'+1 CURE','#8ae0a0');S.pick()}else heal(35)}
function refill(fr){for(const id in P.own){if(infG(id))continue;const o=P.own[id];o.r=Math.min(GUNS[id].max,o.r+Math.ceil(GUNS[id].max*fr))}}
function giveGun(id,q){if(P.own[id]){refill(.35);pop(P.x,P.y-32,'AMMO','#d8c070');S.pick();return}P.own[id]={m:magOf(id),r:Math.round(GUNS[id].max*.4)};if(q)return;P.g=id;P.rl=0;S.swap();newG={id,t:0}}
let newG=null;// the card that introduces a gun you just got
// the name of the gun in your hands, for a moment: it takes the place of an older streak word
function nameG(){P.nm=1.6;for(let i=PU.length-1;i>=0;i--)if(PU[i].cb)PU.splice(i,1)}
// the guns that still have something to shoot, and the one in your hands: the others are skipped
const hasB=id=>{const o=P.own[id];return!!o&&(infG(id)||o.m>0||o.r>0)},gunsB=()=>GO.filter(id=>id===P.g||hasB(id));
function swapGun(d){if(!P||P.dead||state!=='play')return;const own=gunsB();if(own.length<2)return;let i=own.indexOf(P.g);P.g=own[(i+d+own.length)%own.length];P.rl=0;P.cd=.15;S.swap();nameG()}
function setGun(id){if(P.own[id]&&P.g!==id){if(!hasB(id)){S.deny();pop(P.x,P.y-32,'NO BULLETS','#ff6a5a');return}P.g=id;P.rl=0;P.cd=.15;S.swap();nameG()}}
function reload(){const gd=G(),o=P.own[P.g];if(P.rl>0||o.m>=magOf(P.g))return;if(!infG(P.g)&&o.r<=0){if(o.m<=0){P.g='pistol';S.swap();pop(P.x,P.y-32,'OUT OF AMMO','#ff6a5a');if(!run.amH){run.amH=1;say('NO BULLETS LEFT FOR THAT ONE.','EVERY TRADER SELLS MORE.')}}else{S.empty();pop(P.x,P.y-32,'NO SPARE BULLETS','#ff6a5a')}return}P.rl=P.rlMax=gd.rel*(1-P.pk.rel*.3)*(1-lab('rel')*.06);S.rel();pushOff()}
// the player can load earlier with RELOAD: with a full magazine he only pats the gun
function askReload(){if(!P||P.dead||state!=='play'||TRN||P.gb)return;const o=P.own[P.g];if(P.rl>0)return;if(o.m>=magOf(P.g)){pop(P.x,P.y-32,'FULL','#a8aeb6');return}reload()}
// an empty magazine is changed without asking, a blink after the last shot. With nothing left to load he pulls the pistol
const AUTOR=.12;
function autoReload(dt){if(P.own[P.g].m>0||P.rl>0){P.mt=0;return}if(P.cp||P.gb)return;P.mt=(P.mt||0)+dt;if(P.mt>=AUTOR){P.mt=0;reload()}}
const lowMag=()=>{const o=P.own[P.g];return P.rl<=0&&o.m>0&&o.m<=Math.ceil(magOf(P.g)*.25)&&(infG(P.g)||o.r>0)?1:0};// nearly empty: a good moment to load by hand
function finishReload(){const o=P.own[P.g],need=magOf(P.g)-o.m;if(infG(P.g))o.m+=need;else{const t=Math.min(need,o.r);o.m+=t;o.r-=t}S.reld()}
function shoot(){
 const gd=G(),o=P.own[P.g];
 if(P.rl>0||P.cd>0)return;
 if(o.m<=0)return;
 o.m--;P.cd=1/(gd.rate*(1+P.pk.rof*.2)*(P.ad>0?1.25:1));P.rec=gd.ty==='flame'?.25:1;P.wf=.16;bang(gd);
 const ca=Math.cos(P.a),sa=Math.sin(P.a),sx=P.x,sy=P.y-16,mx=sx+ca*gd.mz,my=sy+sa*gd.mz;
 P.mx=mx;P.my=my;
 const q=shotFx(o),dm=gd.dmg*dmgMul()*(q.lst?2:1);
 if(gd.ty==='flame'){
  muzzle=Math.max(muzzle,.03);if((P.ff-=1)<=0){P.ff=4;S.flame()}if(q.lst&&o.m===0)lastBreath();
  for(let k=0;k<2;k++){const a=P.a+rnd(-gd.spr,gd.spr),v=rnd(200,245),l=gd.rng/218;FM.push({x:mx,y:my,vx:Math.cos(a)*v+P.vx*.5,vy:Math.sin(a)*v-8,life:l,ml:l,hit:[],dm,q:1})}
  return}
 muzzle=.06;S[gd.snd]();if(gd.lv>2)S.tail(gd.lv);shake(gd.sh);
 if(gd.ty==='gl'){GRN.push({x:mx,y:my,vx:ca*320+P.vx*.3,vy:sa*320-45,t:0,dm,q});P.kx-=ca*55;return}
 PT.push({x:sx+ca*5,y:sy+sa*5-1,vx:-P.face*rnd(30,70),vy:rnd(-110,-70),life:1.6,c:P.g==='shotgun'?'#c83a2a':'#d8b040',s:2,g:520,bnc:1});
 if(gd.sh>1.5)smoke(mx,my,2,'#8a8480',.18);
 const pr=gd.pr+P.pk.pierce,sp=gd.spr*(P.mv||!P.onG?1.5:1)*(touchUI?.8:1)+P.bl*gd.bw*(1+.55*Math.min(2,P.ht));P.bl=Math.min(1,P.bl+gd.bl);
 for(let p=0;p<gd.pel;p++)ray(sx+ca*4,sy+sa*4,P.a+(Math.random()-.5)*2*sp,gd.rng+gd.mz,dm,pr,gd.kb,gd.mz-4,p&&q.lst?{...q,lst:0}:q);
}
const zh=z=>z.st==='down'?8:z.h;
function slab(x,y,dx,dy,tm,x0,x1,y0,y1){let t0=0,t1=tm;
 if(Math.abs(dx)<1e-6){if(x<x0||x>x1)return -1}else{let p=(x0-x)/dx,q=(x1-x)/dx;if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q)}
 if(Math.abs(dy)<1e-6){if(y<y0||y>y1)return -1}else{let p=(y0-y)/dy,q=(y1-y)/dy;if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q)}
 return t0<=t1?t0:-1}
// under a thumb a bullet that brushes past counts as a hit, a little more so with the small ones. The gun still never turns by itself
const zSlab=(z,x,y,dx,dy,tm)=>{const hw=z.t.w/2+(touchUI?1.8:0),h=zh(z);return slab(x,y,dx,dy,tm,z.x-hw,z.x+hw,z.y-h-(touchUI?h<12?2.6:1.2:0),z.y+1)};
const isHead=(z,y)=>z.st!=='down'&&y<z.y-z.h+z.t.hh-.5;
function ray(x,y,a,len,dm,pr,kb,skip=0,q=NOFX){
 const dx=Math.cos(a),dy=Math.sin(a);
 let tm=len,env=false;
 const lim=t=>{if(t<tm){tm=t;env=true}};
 if(dy>.001)lim((FY+6-y)/dy);else if(dy<-.001)lim((CEIL-y)/dy);
 if(dx>.001)lim((W1+4-x)/dx);else if(dx<-.001)lim((W0-4-x)/dx);
 let me=0;if(q.bk&&!P.dead){const t=slab(x,y,dx,dy,tm,P.x-4,P.x+4,P.y-20,P.y);if(t>=0){tm=t;env=false;me=1}}
 const hits=[];
 for(const z of Z){if(z.dead||z.al<.12||z===q.ex)continue;const t=zSlab(z,x,y,dx,dy,tm);if(t>=0)hits.push({z,t})}
 if(P.tk&&!P.tk.gone){const k=P.tk,t=slab(x,y,dx,dy,tm,k.x-5,k.x+5,(k.y||FY)-19,(k.y||FY)+2);if(t>=0)hits.push({k,t})}
 if(room&&room.tg)for(const g of room.tg){if(g.off)continue;const t=slab(x,y,dx,dy,tm,g.x-g.w/2,g.x+g.w/2,g.y-g.h,g.y);if(t>=0)hits.push({q:g,t})}
 hits.sort((a,b)=>a.t-b.t);
 let end=tm,n=0,zs=0;
 for(const h of hits){const hx=x+dx*h.t,hy=y+dy*h.t;if(h.k){hitTank(h.k);sparks(hx,hy,6);end=h.t;env=false;break}
  if(h.q){sparks(hx,hy,3);h.q.hit(h.q,hx,hy,dm);if(h.q.thru)continue;end=h.t;env=false;break}
  const z=h.z,head=isHead(z,hy),h0=z.hp;
  hitZ(z,dm*(head?(P.pk.crit?3:2):1),head,sgn(dx)*kb,hx+dx*3,hy);if(z.dead||z.hp<h0)hitFx(z,hx,hy,a,dm,q);if(z.dead&&q.bn)trick(z);
  if(++n>pr){end=h.t;env=false;zs=1;break}}
 const ex=x+dx*end,ey=y+dy*end;
 if(end>skip)TR.push({x1:x+dx*skip,y1:y+dy*skip,x2:ex,y2:ey,t:q.w?.1:.07,c:q.c,w:q.w});if(q.lst)lastBang(ex,ey);if(me&&end===tm)ownGoal(sgn(dx));if(run.tk==='rub'&&(env||zs))bounce(ex,ey,a,zs,len-end,dm,pr,kb,q);
 if(env){if(q.sp){sparks(ex,ey,1);return}sparks(ex,ey,4);hole(ex,ey);PT.push({x:ex,y:ey,vx:rnd(-10,10),vy:rnd(-16,-4),life:.5,c:'#9a9082',a:.3,s:3})}
}
const inDark=x=>!room&&cur.dz&&cur.dz.k>.4&&x>cur.dz.x0&&x<cur.dz.x1&&!FLA.some(f=>Math.abs(f.x-x)<flareR(f));
function hurtP(d,dir,ar){
 if(P.inv>0||P.dead||P.hid||state!=='play')return;
 const nip=d<4;d*=(1-lab('imm')*.05)*(1-(run.mz|0)*.09);cur.bit=1;P.hp-=d*.85;P.fv+=d*.27;P.inv=nip?.3:.55;P.hf=.14;P.hurtT=0;S.hurt();vib(nip?15:45);hurtFx=nip?.5:1;GX.hot=0;if(nip)shake(1.5);else{P.kx=dir*115;P.vy=Math.min(P.vy,-70);P.onG=false;shake(4);run.cb=0}
 puff(P.x,P.y-16,3,dir,ar||SPO);
 if(P.hp<=0)die();
}
// the bite keeps working for a few seconds, unless you take a cure
function updFever(dt){if(P.fv<=0||P.dead)return;const q=Math.min(P.fv,dt*3.6);P.fv-=q;P.hp-=q;if(P.hp<=0)die()}
function burnP(d){if(P.dead)return;P.hp-=d;P.hurtT=0;P.hf=.08;hurtFx=Math.max(hurtFx,.6);GX.hot=1;if(P.hp<=0)die()}
function setFace(f){if(f===P.face)return;P.face=f;if(P.onG&&Math.abs(P.vx)<200){P.tn=.12;if(Math.abs(P.vx)>50)dust(P.x,P.y,2)}}
function updP(dt){
 P.it+=dt;P.hf-=dt;P.tn-=dt;P.ld-=dt;
 if(P.dead){P.dt+=dt;P.vy=Math.min(P.vy+620*GV()*dt,420);P.y=Math.min(FY,P.y+P.vy*dt);P.kx*=Math.pow(.01,dt);P.x=clamp(P.x+P.kx*dt,W0+4,W1-4);return}
 const lK=keys.KeyA||keys.ArrowLeft||ctrl.L,rK=keys.KeyD||keys.ArrowRight||ctrl.R,mv=heldP(dt,(rK?1:0)-(lK?1:0));if(P.dead)return;
 const back=mv&&mv!==P.face;
 // quick to get going, a short slide to stop, slower when walking backwards
 P.wf-=dt;const tv=mv*78*(1+P.pk.spd*.15)*(G().slow||1)*(back?.78:1)*(P.wf>0?.72:1)*(P.ad>0?1.2:1),ac=!P.onG?6:room&&room.slip?2.4:mv?(P.vx*mv<-8?16:11):14;
 P.vx+=(tv-P.vx)*Math.min(1,dt*ac);
 P.kx*=Math.pow(.004,dt);
 const jk=keys.KeyW||keys.ArrowUp||keys.Space||ctrl.J;
 P.jb-=dt;P.coy-=dt;
 if(P.jb>0&&(P.onG||P.coy>0)){P.vy=-212;P.onG=false;P.coy=0;P.jb=0;P.jcut=false;S.jump();dust(P.x,P.y,4)}
 else if(P.jb>0&&!P.onG&&P.pk.dj&&!P.dju){P.vy=-195;P.dju=true;P.jb=0;P.jcut=false;S.jump();dust(P.x,P.y,6)}
 if(!jk&&P.vy<-60&&!P.jcut&&(room||cur.type!=='fall')){P.vy*=.5;P.jcut=true}
 P.vy=Math.min(P.vy+620*GV()*dt,420);
 const ox=P.x;P.x+=(P.vx+P.kx)*dt;P.y+=P.vy*dt;
 if(P.y>=FY&&P.y<FY+6&&!pitAt(P.x,3)){if(!P.onG&&P.vy>140){S.land();dust(P.x,FY,3);P.ld=.14;quake()}if(P.fd)landFall();P.y=FY;P.vy=0;P.onG=true;P.coy=.1;P.dju=false;P.stK=0}else P.onG=false;
 if(P.y>FY+34){fallDown();return}
 if(P.y-28<CEIL){P.y=CEIL+28;if(P.vy<0)P.vy=0}
 if(room){P.x=clamp(P.x,W0+7,W1-7)}
 else{const open=canExit();
  const minX=cur.er?CX0-12:(open?CX0-60:CX0+8),maxX=cur.er?(open?CX1+60:CX1-8):CX1+12;
  P.x=clamp(P.x,minX,maxX);
  if(open&&P.onG&&(cur.er?P.x>CX1+3:P.x<CX0-3)){startStairs();return}}
 for(const z of Z){if(z.dead||z.hrd||z.pf||z.st==='idle'&&CALM[z.br]||z.st==='grab'||z.st==='down'||z.st==='ceil'||z.st==='lurk'||z.al<.4||z.type==='king'&&!z.lit||z.t.nb&&!(z.type==='rat'&&P.vy>0))continue;const hw=(z.t.w+8)/2,d=P.x-z.x;if(Math.abs(d)>=hw)continue;const top=z.y-z.h;
  if(P.vy>95&&P.y<=top+5&&P.y>=top-8&&!z.t.boss&&!(P.stK>2)){P.stK=(P.stK||0)+1;P.vy=-195+P.stK*20;P.dju=false;z.stun=.6;z.flash=.08;z.hp-=z.type==='rat'?99:dmgMul();S.thk(z,{v:1.4});dust(P.x,P.y,3);pop(z.x,top-6,z.type==='rat'?'SQUASHED':'STOMP','#cfe8ff');if(z.hp<=0){mis('stomp');killZ(z,false,0)}continue}
  if(P.y>top+z.h*.3)P.x=clamp(z.x+(d<0?-hw:hw),W0+5-(room?0:8),W1-5+(room?0:8))}
 // feet: the cycle advances with the ground actually covered, so they never skate
 const moved=P.x-ox,sp=Math.abs(moved)/dt;
 if(P.onG&&sp>7){P.mv=sgn(moved)===P.face?1:-1;const q=P.leg;P.leg+=Math.abs(moved)/(P.mv>0?35:21);if(Math.floor(q*2)!==Math.floor(P.leg*2))S.step()}else{if(P.mv)P.leg=0;P.mv=0}
 const lt=P.onG?(P.mv>0?-.05*Math.min(1.2,sp/78):P.mv<0?.035:0):-.02*sgn(P.vx*P.face);P.lean+=(lt-P.lean)*Math.min(1,dt*10);
 let want=false;P.tk=null;
 if(P.cp)P.a=P.face>0?0:Math.PI;// both hands are on the axe
 else if(useMouse||tap.on){// the gun points exactly where the mouse or the finger is
  const wx=tap.on?twx():mwx(),wy=tap.on?twy():mwy();if(Math.abs(wx-P.x)>3)setFace(wx>P.x?1:-1);P.a=Math.atan2(wy-(P.y-16),wx-P.x);want=!!tap.on||mouse.down&&mouse.in;P.tl=0;
  if(!room)for(const t of cur.tanks)if(!t.gone&&Math.abs(t.x-wx)<8&&Math.abs((t.y||FY)-9-wy)<13&&Math.abs(t.x-P.x)>8)P.tk=t}
 else{// fire pad or keyboard: shoots straight ahead, dragging the pad (or I / K) tilts the gun
  want=!!(ctrl.F||keys.KeyJ||keys.KeyX);let el=(keys.KeyK?.42:0)-(keys.KeyI?.42:0);
  // sideways turns him round, but only when the thumb really goes sideways
  if(stk.on){const u=US/DPR,x=stk.dx*u,y=stk.dy*u;if(Math.abs(x)>16&&Math.abs(x)>Math.abs(y)*.8)setFace(sgn(x));stk.t+=dt;el=stk.l=clamp(stk.b+padE(y),-1.1,1.1)}else if(touchUI&&T-stk.off<PADK)el=stk.k;
  if(mv&&!want)setFace(mv);
  P.tl+=(clamp(el,-1.1,1.1)-P.tl)*Math.min(1,dt*20);P.a=P.face>0?P.tl:Math.PI-P.tl;
  if(!room&&P.tl>.07)for(const t of cur.tanks){const d=(t.x-P.x)*P.face,y=P.y-16+Math.tan(P.tl)*d;if(!t.gone&&d>8&&y>(t.y||FY)-19&&y<(t.y||FY)+2&&(!P.tk||d<(P.tk.x-P.x)*P.face))P.tk=t}}
 if(P.face>0)P.a=clamp(P.a>Math.PI/2||P.a<-Math.PI/2?0:P.a,-1.25,1.25);else{const a=P.a<0?P.a+2*Math.PI:P.a;P.a=clamp(a<Math.PI/2||a>Math.PI*1.5?Math.PI:a,Math.PI-1.25,Math.PI+1.25)}
 P.cd-=dt;P.rec=Math.max(0,P.rec-dt*9);P.bl=Math.max(0,P.bl-dt*(want?.35:2.6));P.ht=want?P.ht+dt:Math.max(0,P.ht-dt*5);// how long the trigger has been down
 if(P.rl>0){P.rl-=dt*(P.ad>0?1.4:1);if(P.rl<=0){P.rl=0;finishReload()}}autoReload(dt);
 if(want&&P.tn<=.05&&!P.gb&&!P.hid)shoot();
 if(want)P.noT=0;else P.noT+=dt;
 P.inv-=dt;P.hurtT+=dt;updFever(dt);if(P.dead)return;
 // the torch of the dark building is on its last battery
 if(SGI===1&&!room&&!(cur.pwA>.5)&&cur.type!=='shop'){P.fkN-=dt;if(P.fkN<=0){P.fkN=rnd(6,11);P.fkT=rnd(.16,.34);S.zap()}}
 P.fkT-=dt;const ft=P.fkT>0?(Math.sin(T*70)>.7?.5:0):1;P.fo+=(ft-P.fo)*Math.min(1,dt*40);
 if(P.pk.regen&&P.hurtT>3&&P.hp<P.mhp){P.regT+=dt;if(P.regT>1/(.8*P.pk.regen)){P.regT=0;P.hp=Math.min(P.mhp,P.hp+1)}}
}

// ---- the dead ----
const HITX={};// special reactions to a hit: true = handled, a number = the damage that is left
const GMX=t=>t==='gold'?'run':t==='stalk'?(SGI===4?'brute':SG.boss):t;
function mkZ(type,x,awake,o){
 if(type==='walk'&&Math.random()<.5)type='walkB';
 const t=ZT[type],d=depth(cur.f),hm=(1+Math.min(d,8)*.06+Math.max(0,d-8)*.04)*tdHp()*kpHp();
 const z={type,g:SG.gm&&SG.gm[type]||GMX(type),t,dr:t.dr?t.dr*(1+d*.045):0,br:t.br||'mel',x:clamp(x,W0+8,W1-8),y:FY,vy:0,oy:rnd(-1.5,2.6),h:t.h,v:Math.random()*12|0,kv:0,vx:0,hp:t.hp*hm,mhp:t.hp*hm,face:Math.random()<.5?-1:1,st:'idle',tm:0,tw:1,cool:rnd(.2,.6),stun:0,flash:0,atk:0,atm:.28,
  it:rnd(0,5),ph:Math.random(),mv:0,sp:t.sp*rnd(.85,1.15)*(1+d*.012),dm:t.dmg*(1+d*.03),burn:0,tg:null,wan:Math.random()<.5?rnd(4,9):0,wd:Math.random()<.5?-1:1,ln:0,arm:t.arm||0,fz:0,al:1};
 if(type==='rat')z.hp=z.mhp=t.hp;// one bullet or one boot, however deep you are
 if(type==='scream'){z.sc=2;z.hp=z.mhp=(t.hp+d*1.2)*kpHp()}
 if(t.boss){z.ct=4;z.oy=0;z.hp=z.mhp=t.hp*(1+P.pk.dmg*.15+fxLv()*.05+P.dmgUp*.1+Math.min(5,GO.filter(g=>P.own[g]).length)*.12);z.wan=0}
 if(type==='gold'){z.pl='gold';z.wan=0}if(type==='ghost'){z.al=0;z.wan=0;z.oy=1}if(type==='stalk'){z.wan=0;z.oy=0;z.hp=z.mhp=9999}if(t.br==='tent'){z.st='rise';z.tm=z.tw=.5;z.wan=0;z.life=rnd(5,8)}if(t.sp===0)z.wan=0;
 if(t.br==='cling'&&!awake){z.st='ceil';z.y=CEIL+(z.g==='pupp'?34:20);z.oy=0}
 if(type==='shade')z.wan=0;
 if(o)Object.assign(z,o);if(z.hq)z.sp*=z.hq;if(run&&run.tny&&cur.f>=run.tny)tinyZ(z);if(z.hs&&type!=='rat')z.hp=z.mhp=z.hp*z.hs;// one of a crowd falls faster
 if(awake)wake(z);
 Z.push(z);return z;
}
function wake(z){
 if(z.slp||z.br==='tent'||z.br==='egg'||z.br==='heart'||z.br==='ghost')return;z.fk=0;z.qs=0;
 if(z.st==='down'){z.st='rise';z.tm=z.tw=.75;z.face=sgn(P.x-z.x);S.rise(z);return}
 if(z.st!=='idle')return;z.face=sgn(P.x-z.x);
 if(z.t.boss){z.st='roar';z.tm=1.2;S.roar(z);shake(8);cur.ev.aw=1}else if(z.type==='scream')z.st='kite';else z.st='chase';if(Math.random()<.3)S.groan(z)}
function alertZ(x,r){for(const z of Z)if(!z.dead&&!z.qs&&!z.slp&&(z.st==='idle'||z.st==='down'&&Math.abs(z.x-x)<120)&&Math.abs(z.x-x)<r)wake(z)}
const aliveN=()=>Z.reduce((n,z)=>n+(z.dead||STILL.has(z.type)?0:1),0);
// the ones that can be after you: shop dummies that only stand there and toys that sleep must never keep the next ones (and with them the exit) waiting
const actN=()=>Z.reduce((n,z)=>n+(z.dead||STILL.has(z.type)||z.slp||z.fk&&z.st==='idle'?0:1),0);
function ztype(){const w=SG.mob(Math.min(1,deepU(cur.f)+(run.kp||0)*.12));let s=0;for(const k in w)s+=w[k];let q=Math.random()*s;for(const k in w){q-=w[k];if(q<=0)return k}return'walk'}
const DOORT=new Set(['walk','run','brute','crawl','haz','spit','bloat','shld','doll','teddy','rat']);
const doorType=()=>{for(let i=0;i<8;i++){const t=ztype();if(DOORT.has(t))return t}return'walk'};
function doorSpawn(type,minD=60,maxD=240){
 type=type||ztype();
 if(type==='shade'||type==='cling'&&Math.random()<.6){const s=P.x>MID?-1:1,x=clamp(P.x+s*rnd(170,230),CX0+12,CX1-12);if(type==='shade')mkZ('shade',x,true);else mkZ('cling',clamp(P.x+pick([-1,1])*rnd(90,170),CX0+12,CX1-12),false);return}
 if(type==='pupp'){mkZ('pupp',clamp(P.x+pick([-1,1])*rnd(90,170),CX0+12,CX1-12),false);return}
 const ds=cur.doors.filter(d=>!d.bd&&!d.rm&&!d.brk&&d.ot<=0&&Math.abs(d.x+11-P.x)>minD&&Math.abs(d.x+11-P.x)<maxD);
 if(!ds.length)return edgeSpawn(type);
 const d=pick(ds);d.ot=1.5;d.pend=type;S.door(d);
}
function edgeSpawn(type){mkZ(type||ztype(),P.x>MID?CX0+10:CX1-10,true)}
function updDoors(dt){for(const d of cur.doors){if(d.kn>0)d.kn-=dt;if(d.ot>0){d.ot-=dt;d.op=d.ot>1.2?(1.5-d.ot)/.3:d.ot>.3?1:Math.max(0,d.ot/.3)}else d.op=0;
 if(d.pend&&!(d.ot>=1.2)){const z=mkZ(d.pend,d.x+11,true);if(d.po){Object.assign(z,d.po);d.po=null}d.pend=null}}}// also when the door was smashed in the meantime: whoever stood behind it still comes out
// is any light touching it? (torch, flare, explosion, lightning, working lamps)
function lightOn(z){
 if(flash>.3)return true;
 if(room?room.la>.4:cur.pwA>.5&&!(cur.bo>.5))return true;
 const zy=z.y-z.h*.55;
 for(const f of FLA)if(Math.hypot(f.x-z.x,f.y-zy)<flareR(f)*.95)return true;
 for(const l of LX)if(Math.hypot(l.x-z.x,l.y-zy)<l.r*.6)return true;
 if(!P.dead&&P.fo>.3){const dx=z.x-P.x,dy=zy-(P.y-16),d=Math.hypot(dx,dy);if(d<flR()&&(dx*Math.cos(P.a)+dy*Math.sin(P.a))/d>.9)return true}
 return false}
function hitZ(z,d,head,kb,hx,hy,q){
 if(z.dead||state!=='play'&&state!=='stairs'&&!onT())return;
 const cs=spoOf(z);
 if(z.type==='king'&&!z.lit){z.flash=0;if(!q&&T-(z.imT||0)>.12){z.imT=T;S.imm(z);PT.push({x:hx,y:hy,vx:rnd(-30,30),vy:rnd(-50,-10),life:.4,c:'#8a84a8',s:2,g:60});if(Math.random()<.3)pop(z.x,z.y-z.h-6,'IMMUNE IN THE DARK','#a8a0c8')}return}
 if(z.fi>0){z.fi=0;z.al=1}if(z.slp){z.slp=0;z.st='chase';z.stun=.35;d*=2;pop(z.x,z.y-z.h-6,'ASLEEP X2','#ffd0ea')}
 {const f=HITX[z.type];if(f){const r=f(z,d,head,kb,hx,hy,q);if(r===true)return;if(r!=null)d=r}}
 if(z.arm&&!q){if(head){z.arm=0;S.crack(z);pop(z.x,z.y-z.h-6,'VISOR CRACKED','#d8ffb0');sparks(hx,hy,8);z.stun=Math.max(z.stun,.45);d*=.6}else{d*=.35;sparks(hx,hy,2)}}
 if(z.frz>0)d*=1.4;z.hp-=d;z.flash=.07;z.kv+=kb/z.t.m;
 if(z.st==='down'){z.hp-=d;wake(z)}
 if(z.st==='lurk')z.st='idle';
 if(z.st==='ceil'){z.st='drop';z.vy=0}
 if(z.st==='idle')wake(z);
 if((z.st==='wind'||z.st==='spit')&&!z.t.boss&&z.br!=='bloat'&&z.br!=='egg'&&z.br!=='tent'){z.st='chase';z.cool=.3;z.amb=0}
 if(!z.t.boss)z.stun=Math.max(z.stun,q?.02:head?.16:.08);
 if(!q){puff(hx,hy,head?6:3,sgn(kb||1),cs,head);if(head)S.head(z);else S.hit(z)}else if(Math.random()<.12)puff(hx,hy,1,sgn(kb||1),cs);
 if(z.hp<=0)killZ(z,head,kb);
}
function killZ(z,head,kb){
 if(z.dead)return;
 z.dead=true;run.kills++;mis('kill');dropSm(z);cur.zk=(cur.zk||0)+1;if(head){run.heads++;mis('head');pop(z.x,z.y-z.h-6,'HEADSHOT','#ff6a4a');hitstop=.035}
 run.cb=run.cbT>0?run.cb+1:1;run.cbT=2.4;if(run.cb===5)mis('combo');if(!onT())rushKill();if(head&&run.nz)run.nz=Math.max(0,run.nz-.08);if(z.onK)z.onK(z);
 if(run.cb>=3&&!onT()&&z.cm==null&&z.type!=='rat'){const b=Math.min(8,run.cb-1);run.cash+=b;run.earned+=b;S.combo(Math.min(8,run.cb));for(let i=PU.length-1;i>=0;i--)if(PU[i].cb)PU.splice(i,1);pop(P.x,P.y-(P.nm>0?55:40),'X'+run.cb+' +$'+b,'#ffb84a');PU[PU.length-1].cb=1}
 const dir=sgn(kb||-z.face),cs=spoOf(z);S.zdie(z);const gone=!onT()&&killFx(z);
 if(z.br==='bloat'){burst(z);return}
 puff(z.x,z.y-z.h*.6,head?11:7,dir,cs,1);
 const an=GR[z.g].an,a=an.dieF&&(dir===z.face||Math.random()<.25)?'dieF':'die';
 if(z.y<FY-4&&z.st==='ceil')z.y=FY;
 if(!gone)CP.push({k:z.k,at:zAt(z.g,z.v,z.pl),g:z.g,an:a,t:0,d:z.t.boss?1.2:.62,x:z.x,y:z.y,oy:z.oy,fl:z.face<0,vx:kb?clamp(kb/z.t.m*.5,-60,60):0,cs,w:z.t.boss?26:z.t.w*.9+4,z:z.t.boss?2.2:.85,...(tdIs('moon')&&!z.t.boss?{vf:-rnd(26,46),vx:clamp((kb||0)/z.t.m,-70,70)+rnd(-8,8)}:0)});if(tdIs('fuse'))fuseOn(z);
 if(onT()){if(CP.length>14)CP.shift();return}
 const v=Math.round(z.t.cash*(z.cm==null?1:z.cm)*(1+depth(cur.f)*.03)*(1+P.pk.greed*.5)),n=v<1?0:Math.min(6,Math.max(1,Math.ceil(v/4)));
 for(let i=0;i<n;i++)drop('cash',z.x,z.y-z.h*.6,{v:Math.max(1,Math.round(v/n))});
 if(Math.random()<(z.hd?.012:.035))drop(Math.random()<.6?'ammo':'med',z.x,z.y-12);
 if(head&&P.pk.ls)heal(5);
 if(z.type==='scream'){drop('perk',z.x,z.y-10,{vx:0});say('IT STOPPED SCREAMING. IT DROPPED SOMETHING.')}
 if(z.t.boss)bossDown(z);
}
const drop=(k,x,y,o)=>PK.push({k,x,y,vx:rnd(-70,70),vy:rnd(-170,-90),t:0,oy:rnd(-1,3),...o});
// walk towards d: speed swells and sags with the step, so nothing glides
function go(z,d,k,dt){const s=.62+Math.abs(Math.sin(z.ph*Math.PI*2))*z.t.gt*.62+(1-z.t.gt)*.38,v=d*z.sp*k*s*(z.cold>0?1-z.cold*(z.t.boss?.25:.5):1);z.vx+=(v-z.vx)*Math.min(1,dt*(z.t.boss?6:9));z.x+=z.vx*dt;z.ph+=Math.abs(z.vx)*dt/z.t.sd;z.mv=1}
function halt(z,dt){z.vx*=Math.pow(.002,dt)}
function strike(z,k,dx,adx,reach){z.atk=z.atm=.28;z.cool=z.t.cool;if(adx<reach&&P.y>z.y-z.h-6&&!P.dead)hurtP(z.dm*k,sgn(dx))}
function updZ(dt){
 frzT-=dt;
 for(const z of Z){if(z.dead)continue;const t=z.t;
  z.it+=dt;z.flash-=dt;z.stun-=dt;z.cool-=dt;if(z.fi>0){z.fi-=dt;z.al=clamp(1-z.fi/z.fi0,.05,1);if(z.fi<=0)z.al=1}if(z.atk>0)z.atk-=dt;z.mv=0;
  if(z.pf||z.y>=FY-1&&z.st!=='ceil'&&pitAt(z.x,2)){if(!z.pf){z.pf=1;z.vy=20}fallZ(z,dt);continue}
  z.x+=z.kv*dt;z.kv*=Math.pow(.003,dt);z.ln+=(clamp(-z.face*z.kv/420,-.12,.18)-(z.type==='run'?.05*Math.min(1,Math.abs(z.vx)/60):0)-z.ln)*Math.min(1,dt*12);
  if(z.y<FY&&z.st!=='ceil'){z.vy+=640*GV()*dt;z.y+=z.vy*dt;if(z.y>=FY){z.y=FY;z.vy=0;dust(z.x,FY,5);S.land(z);if(z.st==='drop'){z.st='chase';z.stun=.22;z.oy=rnd(-1,2);if(Math.abs(P.x-z.x)<13&&P.y>FY-24)hurtP(z.dm,sgn(P.x-z.x))}else if(z.fh){z.fh=0;z.stun=.25;if(Math.abs(P.x-z.x)<12&&P.y>FY-24)hurtP(z.dm*.8,sgn(P.x-z.x)||1)}}if(z.st==='drop')z.tm=clamp((z.y-CEIL-20)/(FY-CEIL-20),0,.99);continue}
  if(z.burn>0){z.burn-=dt;z.hp-=5*dt*(1+P.pk.fire*.3);if(Math.random()<dt*14)PT.push({x:z.x+rnd(-4,4),y:z.y-rnd(4,z.h),vx:rnd(-10,10),vy:rnd(-50,-20),life:.5,c:pick(['#ffb040','#ff6a1a','#ffe08a']),s:2,add:1});if(z.hp<=0){mis('burn');killZ(z,false,0);continue}}
  if(coldZ(z,dt))continue;
  const dx=P.x-z.x,adx=Math.abs(dx),reach=t.reach+5+t.w/2,vOK=!P.dead&&P.y>z.y-z.h-6;
  if(z.st==='down'){if(!P.dead&&adx<(z.wr||24)&&P.onG){if(z.qs)stepOn(z);else wake(z)}continue}
  if(z.slp){halt(z,dt);if(Math.random()<dt*.5)PU.length<6&&adx<130&&pop(z.x+rnd(-3,3),z.y-z.h-4,'Z','#b8a8d8');continue}
  if(z.fk&&z.st==='idle'){if(!P.dead&&state==='play'){if(Math.abs(dx)<70)z.fk=Math.abs(z.fk)===1?-sgn(dx)*2:z.fk;const ps=z.fk&&Math.abs(z.fk)===2&&sgn(dx)===sgn(z.fk);if(ps&&adx>15||adx<9&&P.onG&&P.vx===0){wake(z);z.stun=.12;z.sp*=1.6;S.ambush(z);shake(3);pop(z.x,z.y-z.h-8,'!!','#ff4a3a')}}continue}
  if(z.st==='rise'){z.tm-=dt;if(z.tm<=0){z.st='chase';z.cool=.2}continue}
  if(z.st==='lurk'){// hides in the dark: light reveals it, otherwise it jumps you up close
   z.bk-=dt;if(z.bk<-.3)z.bk=rnd(2.5,6);
   if(lit(z)){reveal(z);continue}
   if(!P.dead&&adx<32&&P.y>z.y-z.h-12){ambush(z,dx);continue}
   if(!P.dead&&adx<150){z.gT-=dt;if(z.gT<=0){z.gT=rnd(4,8);S.lurk(z)}}
   continue}
  if(z.br!=='mel'&&BR[z.br](z,dt,dx,adx,reach,vOK))continue;
  if(z.st==='idle'){if(z.wan){z.face=z.wd;z.vx=z.wd*z.wan;z.x+=z.vx*dt;z.ph+=z.wan*dt/t.sd;z.mv=1;if(Math.random()<dt*.3)z.wd*=-1;if(z.x<W0+14)z.wd=1;if(z.x>W1-14)z.wd=-1}if(!P.dead&&adx<(room?120:150)&&(state==='play')&&!z.qs)wake(z);continue}
  if(z.stun>0||z.atk>0){halt(z,dt);continue}
  const bar=z.tg==='bar'&&cur.ev.st==='on'&&cur.ev.bhp>0&&adx>50,ddx=bar?cur.ev.bx+sgn(z.x-cur.ev.bx)*16-z.x:dx,rch=bar?3:reach;
  if(z.st==='chase'){
   z.face=bar?sgn(cur.ev.bx-z.x):sgn(dx);
   if(Math.abs(ddx)>rch-3)go(z,sgn(ddx),P.dead?.4:adx<64&&!bar&&z.t.sp<40?1.75:1,dt);else halt(z,dt);
   if(Math.abs(ddx)<rch+1&&z.cool<=0&&(bar||vOK)){z.st='wind';z.tm=z.tw=t.wind}
   if(z.type==='scream'&&adx>70)z.st='kite';
  }else if(z.st==='wind'){
   halt(z,dt);z.tm-=dt;
   if(z.tm<=0){z.st='chase';
    if(bar){z.atk=z.atm=.28;z.cool=t.cool;cur.ev.bhp-=z.dm*.8;S.bar(z);shake(1.5);for(let i=0;i<3;i++)PT.push({x:cur.ev.bx+sgn(z.x-cur.ev.bx)*12,y:z.y-rnd(8,36),vx:rnd(-40,40),vy:rnd(-80,-20),life:.6,c:'#7a5a34',s:2,g:400})}
    else strike(z,z.amb?1.35:1,dx,adx,reach+(z.amb?14:4));z.amb=0}
  }
 }
 groanT-=dt;if(groanT<=0){groanT=rnd(2,5);const l=Z.filter(z=>!z.dead&&!z.slp&&z.st!=='idle'&&z.type!=='shade'&&z.type!=='egg'&&Math.abs(z.x-P.x)<240);if(l.length)S.groan(pick(l))}
 const al=Z.filter(z=>!z.dead&&!z.hrd&&!z.pf&&z.st!=='grab'&&z.st!=='ceil'&&z.st!=='down'&&z.st!=='lurk'&&!(z.t.nb&&z.type!=='rat')&&z.type!=='queen').sort((a,b)=>a.x-b.x);
 for(let i=0;i<al.length-1;i++){const a=al[i],b=al[i+1],min=(a.t.w+b.t.w)*.32,ov=min-(b.x-a.x);if(ov>0){const ma=a.t.m/(a.t.m+b.t.m),q=Math.min(1,dt*14);a.x-=ov*(1-ma)*q;b.x+=ov*ma*q}}
 for(const z of Z)if(!z.dead)z.x=clamp(z.x,W0+6,W1-6);
 for(let i=Z.length-1;i>=0;i--)if(Z[i].dead)Z.splice(i,1);
}
// ---- special brains: return true when the step is fully handled ----
const BR={
 spit(z,dt,dx,adx,reach){if(z.st==='idle'||z.stun>0||z.atk>0)return false;
  if(z.st==='spit'){halt(z,dt);z.face=sgn(dx);z.tm-=dt;if(z.tm<=0){z.st='chase';z.cool=rnd(2.8,4);acid(z.x+z.face*7,z.y-19,P.x+P.vx*.25,P.y-13,z.dm);S.spit(z)}return true}
  if(z.st==='chase'&&adx>46&&adx<185&&z.cool<=0&&!P.dead){z.st='spit';z.tm=z.tw=.6;return true}
  if(z.st==='chase'&&adx>34&&adx<92){z.face=sgn(dx);go(z,-z.face,.55,dt);if(z.x<W0+10||z.x>W1-10)z.x-=z.vx*dt;return true}
  if(z.st==='chase'&&adx>=92&&adx<130){z.face=sgn(dx);halt(z,dt);return true}
  return false},
 bloat(z,dt,dx,adx){if(z.st==='idle')return false;if(z.st==='wind'){halt(z,dt);z.tm-=dt;z.flash=Math.sin(z.tm*40)>.3?.05:0;if(z.tm<=0)killZ(z,false,0);return true}
  if(z.stun>0)return false;z.face=sgn(dx);if(adx<25&&!P.dead){z.st='wind';z.tm=z.tw=z.t.wind;S.spit(z);return true}go(z,z.face,1,dt);return true},
 cling(z,dt,dx,adx){
  if(z.st==='ceil'){z.face=sgn(dx);if(state!=='play'||P.dead)return true;if((adx<150||z.hd||!room&&cur.ev.st==='on')&&adx>6){z.x+=sgn(dx)*z.sp*(adx<150?.34:.8)*dt}if(adx<9||adx<26&&z.cool<=0){z.st='drop';z.vy=30;z.kv=sgn(dx)*adx*2.2;S.ambush(z);pop(z.x,CEIL+34,'!!','#ff4a3a')}return true}
  return false},
 shade(z,dt,dx,adx,reach,vOK){
  if(z.atk>0){return true}
  if(lightOn(z)){if(!z.fz){z.fz=1+(Math.random()*3|0);z.vx=0;if(adx<190&&frzT<=0){frzT=.5;S.freeze(z)}}if(room?0:cur.pwA>.5){z.hp-=dt*2.5;if(Math.random()<dt*5)PT.push({x:z.x+rnd(-4,4),y:z.y-rnd(4,z.h),vx:rnd(-6,6),vy:rnd(-40,-14),life:.7,c:'#2a2438',a:.7,s:3});if(z.hp<=0)killZ(z,false,0)}if(z.st==='idle'&&adx<120)z.st='chase';return true}
  z.fz=0;
  if(z.st==='idle'){if(!P.dead&&adx<190&&state==='play'){z.st='chase';S.shade(z)}return true}
  if(z.stun>0)return true;
  z.face=sgn(dx);if(adx>reach-4){go(z,z.face,P.dead?.3:1,dt)}else{halt(z,dt);if(z.cool<=0&&vOK){z.atk=z.atm=.25;z.cool=t9(z);S.shade(z);hurtP(z.dm,sgn(dx))}}
  return true},
 scream(z,dt,dx,adx){
  if(z.st==='scream'){z.tm-=dt;if(z.tm<=0)z.st='kite';return true}
  if(z.st!=='kite')return false;if(z.stun>0)return true;
  z.face=sgn(dx);z.sc-=dt;
  if(z.sc<=0&&adx<300){z.st='scream';z.tm=.95;z.sc=rnd(4.5,6);S.scream(z);shake(3);if(SGI===1&&cur.pwA>.5){cur.boT=3.5;S.pdown()}doorSpawn('run',30,400);doorSpawn('run',30,400);return true}
  const mv=adx<100?-z.face:adx>190?z.face:0;
  if(mv){const o=z.x;go(z,mv,1,dt);if(z.x<W0+12||z.x>W1-12){z.x=o;if(adx<45)z.st='chase'}}else halt(z,dt);
  return true},
 boss(z,dt,dx,adx){return updBoss(z,dt,dx,adx)},king(z,dt,dx,adx){return updKing(z,dt,dx,adx)},zero(z,dt,dx,adx){return updZero(z,dt,dx,adx)},
};
const t9=z=>z.t.cool*rnd(.8,1.2);
function slam(z,dx,adx,r=8){z.atk=z.atm=.3;z.cool=z.t.cool;shake(6);S.thud(z);if(adx<z.t.reach+z.t.w/2+r&&P.y>z.y-z.h*.8)hurtP(z.dm,sgn(dx));for(let i=0;i<12;i++)PT.push({x:z.x+z.face*18,y:z.y-1,vx:rnd(-90,90),vy:rnd(-90,-20),life:.6,c:'#8a7f72',a:.6,s:ri(2,4),g:300})}
function charge(z,dt,v,col){z.tm-=dt;z.vx=z.face*v;z.x+=z.vx*dt;z.ph+=v*dt/52;if(Math.random()<dt*30)PT.push({x:z.x-z.face*8,y:z.y-1,vx:-z.face*rnd(20,60),vy:rnd(-40,-10),life:.5,c:col,a:.6,s:3,g:60});
 if(!z.hitP&&Math.abs(P.x-z.x)<z.t.w/2+6&&P.y>z.y-z.h*.72){hurtP(z.dm*.9,z.face);z.hitP=1}
 if(z.tm<=0||z.x<W0+18||z.x>W1-18){z.st='tired';z.tm=1.3;shake(7);S.thud(z);z.x=clamp(z.x,W0+18,W1-18);dust(z.x,FY,10)}}
// THE SUPER: charges and slams
function updBoss(z,dt,dx,adx){
 const t=z.t,en=z.hp<z.mhp*.5;if(z.st==='idle')return false;
 if(en&&!z.enr){z.enr=1;S.roar(z);shake(8);pop(z.x,z.y-z.h-8,'ENRAGED!','#ff4a3a');doorSpawn('walk',40,500);doorSpawn('run',40,500);doorSpawn('crawl',40,500)}
 if(z.atk>0){halt(z,dt);return true}
 switch(z.st){
  case 'roar':z.tm-=dt;if(z.tm<=0){z.st='chase';z.ct=rnd(2.5,4)}return true;
  case 'prep':z.tm-=dt;if(Math.random()<dt*20)dust(z.x-z.face*8,z.y,1);if(z.tm<=0){z.st='charge';z.tm=1.4;z.hitP=0;S.roar(z);shake(4)}return true;
  case 'charge':charge(z,dt,en?165:138,'#6a625a');return true;
  case 'tired':z.tm-=dt;if(z.tm<=0)z.st='chase';return true;
  case 'wind':z.tm-=dt;if(z.tm<=0){z.st='chase';slam(z,dx,adx)}return true;
 }
 z.face=sgn(dx);z.ct-=dt;
 if(z.ct<=0&&adx>60){z.st='prep';z.tm=.8;z.ct=en?rnd(2.4,3.6):rnd(3.5,5.5);S.groan(z);return true}
 if(adx>t.reach+t.w/2)go(z,z.face,en?1.4:1,dt);else{halt(z,dt);if(z.cool<=0){z.st='wind';z.tm=z.tw=t.wind}}
 return true}
// THE HOLLOW KING: a shadow that only bleeds in the light
function kingLit(z){for(const f of FLA)if(Math.abs(f.x-z.x)<flareR(f)*.62)return true;for(const i of cur.inter)if(i.k==='brk'&&i.t>0&&Math.abs(i.x-z.x)<62)return true;for(const l of LX)if(Math.abs(l.x-z.x)<l.r*.5)return true;return flash>.55}
function updKing(z,dt,dx,adx){
 const t=z.t,en=z.hp<z.mhp*.5;if(z.st==='idle')return false;
 const L=z.st!=='fade'&&kingLit(z);if(L&&!z.lit){S.zap(z);z.lh=z.hp;z.lt=0;pop(z.x,z.y-z.h-6,'IT BURNS!','#ffe9a0')}z.lit=L;
 const ta=z.st==='fade'?0:L?1:.5;z.al+=(ta-z.al)*Math.min(1,dt*(z.st==='fade'?9:6));
 if(L){z.lt+=dt;if(Math.random()<dt*22)PT.push({x:z.x+rnd(-8,8),y:z.y-rnd(4,z.h),vx:rnd(-10,10),vy:rnd(-60,-24),life:rnd(.4,.9),c:pick(['#2c2438','#ffb060','#463a5a']),a:.7,s:ri(2,4)})}
 if(z.st==='fade'){z.tm-=dt;if(z.tm<=0){const s=P.x>MID?-1:1;z.x=clamp(P.x+s*rnd(130,210),W0+24,W1-24);z.face=sgn(P.x-z.x);z.st='roar';z.tm=.9;z.al=0;S.roar(z);shake(5);const n=en?2:1;for(let i=0;i<n;i++)mkZ('shade',P.x-s*rnd(120,190),true);if(en)mkZ('cling',P.x+rnd(-90,90),false)}return true}
 if(z.atk>0){halt(z,dt);return true}
 if(L&&(z.lt>4.5||z.lh-z.hp>z.mhp*.2)&&z.st!=='roar'){z.st='fade';z.tm=1.5;z.lit=false;S.shade(z);S.scream(z);smoke(z.x,z.y-18,16,'#1a1622',.7);return true}
 switch(z.st){
  case 'roar':z.tm-=dt;if(z.tm<=0){z.st='chase';z.ct=rnd(3,5)}return true;
  case 'prep':z.tm-=dt;if(z.tm<=0){z.st='charge';z.tm=1.1;z.hitP=0;S.shade(z);S.roar(z)}return true;
  case 'charge':charge(z,dt,en?205:180,'#1a1622');return true;
  case 'tired':z.tm-=dt;if(z.tm<=0)z.st='chase';return true;
  case 'wind':z.tm-=dt;if(z.tm<=0){z.st='chase';slam(z,dx,adx,6)}return true;
 }
 z.face=sgn(dx);z.ct-=dt;
 if(z.ct<=0&&adx>70&&!L){z.st='prep';z.tm=.7;z.ct=en?rnd(3,4.5):rnd(4.5,6.5);return true}
 if(adx>t.reach+t.w/2)go(z,z.face,L?.4:en?1.15:.9,dt);else{halt(z,dt);if(z.cool<=0){z.st='wind';z.tm=z.tw=t.wind}}
 return true}
// PATIENT ZERO: acid, bloaters and a lot of meat. Red tanks are the answer
function updZero(z,dt,dx,adx){
 const t=z.t,en=z.hp<z.mhp*.5;if(z.st==='idle')return false;
 z.bT=(z.bT==null?7:z.bT)-dt;if(z.bT<=0&&z.st==='chase'){z.bT=en?8:12;if(Z.filter(q=>!q.dead&&q.type==='bloat').length<2)doorSpawn('bloat',50,500);if(en)doorSpawn('run',50,500)}
 if(en&&!z.enr){z.enr=1;S.roar(z);shake(9);pop(z.x,z.y-z.h-8,'MUTATING!','#c8ff5a');for(let i=0;i<5;i++)acid(z.x,z.y-26,z.x+rnd(-150,150),FY,z.dm*.4)}
 if(z.atk>0){halt(z,dt);return true}
 switch(z.st){
  case 'roar':z.tm-=dt;if(z.tm<=0){z.st='chase';z.ct=rnd(2,3)}return true;
  case 'prep':z.tm-=dt;if(z.tm<=0){z.st='charge';z.tm=1.1;z.hitP=0;S.roar(z);shake(4)}return true;
  case 'charge':charge(z,dt,130,'#6a7a3a');return true;
  case 'tired':z.tm-=dt;if(z.tm<=0)z.st='chase';return true;
  case 'spit':z.tm-=dt;if(z.tm<z.tw*.45&&!z.sp1){z.sp1=1;const n=en?5:3;for(let i=0;i<n;i++)acid(z.x+z.face*9,z.y-25,P.x+(i-(n-1)/2)*34+P.vx*.3,P.y-(i%2?2:12),z.dm*.5);S.spit(z)}if(z.tm<=0){z.st='chase';z.sp1=0}return true;
  case 'wind':z.tm-=dt;if(z.tm<=0){z.st='chase';slam(z,dx,adx)}return true;
 }
 z.face=sgn(dx);z.ct-=dt;
 if(z.ct<=0&&adx>54){z.ct=en?rnd(1.8,2.8):rnd(2.6,3.8);if(en&&Math.random()<.4&&adx>80){z.st='prep';z.tm=.8;S.groan(z)}else{z.st='spit';z.tm=z.tw=.95;z.sp1=0}return true}
 if(adx>t.reach+t.w/2)go(z,z.face,en?1.5:1,dt);else{halt(z,dt);if(z.cool<=0){z.st='wind';z.tm=z.tw=t.wind}}
 return true}
// ---- acid ----
function acid(x,y,tx,ty,dm){const g=300,t=clamp(Math.hypot(tx-x,ty-y)/185,.34,1.15);ACD.push({x,y,vx:(tx-x)/t,vy:(ty-y-.5*g*t*t)/t,g,dm,t:0})}
// a low cloud of spores where the ball burst: do not stand in it
function puddle(x,r,l){APL.push({x:clamp(x,W0+r*.6,W1-r*.6),r,l,t:0});if(APL.length>8)APL.shift();S.acid(x);for(let i=0;i<7;i++)mote(x+rnd(-r,r)*.6,FY-rnd(2,8),GAS,1.6)}
function updACD(dt){
 for(let i=ACD.length-1;i>=0;i--){const a=ACD[i];a.t+=dt;a.vy+=a.g*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;
  if(Math.random()<dt*30)PT.push({x:a.x,y:a.y,vx:rnd(-8,8),vy:rnd(-5,20),life:.4,c:'#9ac42e',s:2,g:120,add:1});
  if(!P.dead&&Math.abs(a.x-P.x)<8&&a.y>P.y-28&&a.y<P.y+2&&P.inv<=0){hurtP(a.dm,sgn(a.vx),GAS);puddle(a.x,8,2.5);ACD.splice(i,1);continue}
  if(a.y>=FY){puddle(a.x,12,3.6);ACD.splice(i,1);continue}
  if(a.x<W0-2||a.x>W1+2||a.t>3)ACD.splice(i,1)}
 for(let i=APL.length-1;i>=0;i--){const a=APL[i];a.t+=dt;if(a.t>a.l){APL.splice(i,1);continue}if(!P.dead&&P.onG&&Math.abs(P.x-a.x)<a.r+1&&a.t>.15&&state==='play'){P.burnT-=dt;if(P.burnT<=0){P.burnT=.4;burnP(2);S.acid()}}}
}
// a bloater pops: hurts everything around it, the dead included
function burst(z){const x=z.x,y=z.y-z.h*.5;S.burst(x);shake(6);LX.push({x,y,r:90,t:0,d:.3,c:[.6,1,.25],i:4});
 HFX.push({x,y,t:0,d:.26,k:1.7,a:0,c:GAS[2]});for(let i=0;i<40;i++){const a=rnd(0,6.28),v=rnd(40,230);PT.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:rnd(.5,1.4),c:pick(GAS),s:Math.random()<.4?2:1,g:-10,dr:2.6,add:1})}
 smoke(x,y,16,'#7c9a3a',.34);puddle(x,20,6);
 for(const q of Z){if(q.dead||q===z)continue;const d=Math.abs(q.x-x)-q.t.w/2;if(d<40)hitZ(q,14*(1-.5*Math.max(0,d)/40),false,sgn(q.x-x)*110,q.x,q.y-q.h/2)}
 if(!P.dead&&Math.abs(P.x-x)<34&&P.y>FY-34)hurtP(z.dm,sgn(P.x-x),GAS);
 const v=Math.round(z.t.cash*(1+depth(cur.f)*.05));for(let i=0;i<3;i++)drop('cash',x,y,{v:Math.max(1,Math.round(v/3))});chainTanks(x,46)}

// ---- pickups / fx ----
function updPK(dt){
 for(let i=PK.length-1;i>=0;i--){const p=PK[i];p.t+=dt;
  if(p.vy!==0||p.y<FY){p.vy+=520*GV()*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>=FY){p.y=FY;p.vy=Math.abs(p.vy)>60?-p.vy*.35:0;p.vx*=.6}}
  p.x=clamp(p.x,W0+4,W1-4);
  const dx=P.x-p.x,dy=(P.y-10)-p.y,d=Math.hypot(dx,dy)||1;
  if(p.k==='cash'&&p.t>.35&&d<50+P.pk.greed*10&&!P.dead){const s=Math.min(d,240*dt);p.x+=dx/d*s;p.y+=dy/d*s;p.vy=0}
  if(!P.dead&&p.t>.25&&Math.abs(dx)<9&&Math.abs(dy)<18){PK.splice(i,1);collect(p)}
 }
}
const ECO=[.62,.6,.55,.47,.42];// what a note on the floor is worth: tuned so that every trader is a choice, not a clearance sale
function collect(p){
 if(p.k==='cash'){const v=Math.max(1,Math.round(p.v*ECO[SGI]*(1+lab('loot')*.08)*(tdIs('gold')?2:1)));run.cash+=v;run.earned+=v;S.cash();run.cg=(run.cgT>0?run.cg:0)+v;run.cgT=1.1}
 else if(p.k==='med')addMed();
 else if(p.k==='vial')addSm(p.n||1,P.x,P.y-30);
 else if(p.k==='ammo'){if(GO.some(id=>P.own[id]&&!infG(id))){refill(.3);pop(P.x,P.y-30,'AMMO','#d8c070')}else{run.cash+=10;pop(P.x,P.y-30,'+$10','#f0c848')}S.pick()}
 else if(p.k==='gun')giveGun(p.g);
 else if(p.k==='perk')openPerk();
 else if(p.k==='axe')addAxe(p.n||1);
 else if(p.k==='vest'){P.vest++;P.mhp+=25;P.hp+=25;pop(P.x,P.y-30,'VEST +1','#9ad0ff');S.perk()}
 else if(p.k==='mod'){P.dmgUp++;pop(P.x,P.y-30,'GUN DAMAGE +15%','#ffd24a');S.perk()}
 else if(p.k==='flare'){if(P.fl<(tdIs('dark')?9:5)){P.fl++;pop(P.x,P.y-30,'+1 TORCH','#ffa04a')}else{run.cash+=5;pop(P.x,P.y-30,'+$5','#f0c848')}S.pick()}
}
function updFX(dt){const gv=GV();
 for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.life-=dt;if(p.life<=0){PT.splice(i,1);continue}
  if(p.g)p.vy+=p.g*(p.g>0?gv:1)*dt;if(p.dr){const k=Math.exp(-p.dr*dt);p.vx*=k;p.vy*=k}p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.g>0&&cur&&p.y>=FY&&p.vy>0){if(p.bnc){p.y=FY;p.vy*=-.35;p.vx*=.6;if(Math.abs(p.vy)<20){p.vy=0;p.g=0}}else{p.y=FY;p.vy=0;p.vx*=.7}}}
 if(PT.length>560)PT.splice(0,PT.length-560);
 updPF(dt);if(state==='play')updFuse(dt);for(let i=HFX.length-1;i>=0;i--)if((HFX[i].t+=dt)>HFX[i].d)HFX.splice(i,1);
 for(let i=TR.length-1;i>=0;i--)if((TR[i].t-=dt)<=0)TR.splice(i,1);
 for(let i=PU.length-1;i>=0;i--)if((PU[i].t+=dt)>1)PU.splice(i,1);
 for(let i=BM.length-1;i>=0;i--)if((BM[i].t+=dt)>BM[i].d)BM.splice(i,1);
 for(let i=LX.length-1;i>=0;i--)if((LX[i].t+=dt)>LX[i].d)LX.splice(i,1);
 // the fallen do not stay: they crumble into spores, and a little ash is all that is left
 for(let i=CP.length-1;i>=0;i--){const c=CP[i];c.t+=dt;if(c.vx){c.x=clamp(c.x+c.vx*dt,W0+8,W1-8);c.vx*=Math.pow(c.vf==null?.01:.3,dt)}if(c.vf!=null){c.vf+=26*dt;c.y=clamp(c.y+c.vf*dt,CEIL+20,FY)}else if(c.y<FY)c.y=Math.min(FY,c.y+(60+c.t*400)*dt);
  const e=c.t-c.d-.3;if(e<=0||c.y<FY&&c.vf==null)continue;if(!c.f){c.f=1;S.fizz(c)}if(Math.random()<dt*(c.z>1?130:48)*(1-e/c.z*.6))mote(c.x+rnd(-c.w,c.w),c.y-rnd(0,c.z>1?20:8),c.cs,1.3);if(e>=c.z){if(c.y>FY-6)ash(c.x,c.w,c.cs);CP.splice(i,1)}}
}
