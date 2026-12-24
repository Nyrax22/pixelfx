// video 3: which door? 150 beats a minute (.4 s, 24 frames). The first beat of a shot is at .5 s of its clip
// a storey with one locked door, a lamp near it and a free wall to its left, where the number hangs
const DOOR = `SEC.party.c=[1,.3,.62];SEC.party.cs='#ff5a9e';SEC.cat.c=[1,.62,.2];SEC.cat.cs='#ffa83a';
 {const dd0=drawDoor;drawDoor=(d,th)=>{dd0(d,th);const s=d.sig;if(!s)return;const p=(.9+.1*Math.sin(T*3+d.x))*s.k;light(d.x+11,FY-3,9,50,s.c,1.5*p,{dk:0,wr:.5});light(d.x+11-29,56,9,54,s.c,1.7*s.k,{dk:0,wr:.5});if(s.dr)s.dr(d)}}
 window.stageD=(seed,f,k)=>{reseed(seed);begin(0,f,'normal');calm();cur.dz=null;cur.pw=1;cur.pwA=1;for(const l of cur.lamps){l.dz=0;l.fl=false;l.lit=true;l.t=999}run.dgF=0;cur.inter=cur.inter.filter(i=>!['dog','phone','mbox'].includes(i.k));
  const d=cur.doors.find(d=>{const x=d.x+11;return lockD(d)&&!d.brk&&!d.bd&&x>CX0+130&&x<CX1-100&&!cur.doors.some(e=>e!==d&&e.x-d.x>-112&&e.x-d.x<78)&&Math.abs(cur.elx-x)>120&&!cur.wins.some(w=>w.x+w.w>x-44&&w.x<x+30)&&!cur.inter.some(i=>i.k!=='lock'&&i.x>x-56&&i.x<x+40)&&!cur.props.some(q=>q.x>x-50&&q.x<x+36)&&cur.lamps.some(l=>l.on&&!l.br&&Math.abs(l.x-x)<44)});
  if(!d)return null;d.sx=k;d.dmg=0;sim(.4);Z.length=0;PK.length=0;hush();P.vx=0;P.ax=3;d.sig={c:SEC[k].c,k:1};window.dd=d;window.X0=d.x+11;__lum=1.28;camAt(()=>X0-120);return d};
 window.far=()=>{const l=X0-168>CX0+80;P.x=l?X0-168:X0+128;P.y=FY;P.vy=0;P.vx=0;P.onG=true;P.face=l?-1:1;aim(P.x+P.face*60,84)};`;
// into a home, with the way in at its left; only the words that belong to the story
const HOME = `{const pop0=PU.push.bind(PU);let sp9=0;PU.push=p=>p.s==='SPLASH'&&sp9++||/HEADSHOT|CURE|[$]|ADREN|^X[0-9]|INFECT|COMBO|LAST|AMMO|KILL|TOO LOUD/.test(p.s)?pop0(Object.assign(p,{s:''})):pop0(p)}
 window.enterH=(bl,f,k,n)=>seek(()=>{begin(bl,f,'normal');calm();const d=home(k);breakIn(d);sim(.1);findNear();doInteract();settle();hush();const rm=room;if(!rm)return;Z.length=0;PK.length=0;rm.la=1},()=>room&&room.sx===k&&room.s===1&&room,n||60);
 window.nearZ9=n=>{const L=Z.filter(z=>!z.dead&&z.st!=='down').sort((p,q)=>Math.abs(p.x-P.x)-Math.abs(q.x-P.x));return L.find(z=>(z.x>P.x)===n)||L[0]};`;
const S1 = "491,6,'cat'", S2 = "148,5,'party'", S3 = "785,4,'aqua'";
const calmF = `keep();hush();run.nz=0;run.dr=0;cur.res=0;const b=(t-.5)/.4;`;
const knockAt = (b, k) => `if(!window.kk&&b>=${b}){kk=1;dd.kn=.2;SEC['${k}'].nb(X0);LX.push({x:X0,y:FY-8,r:70,t:0,d:.6,c:SEC['${k}'].c,i:2.2})}`;
// three blows, one a beat, the last one breaks it
const chop = b => `if(!window.cc&&b>=${b}-.566){cc=1;useLock({k:'lock',x:X0,d:dd})}`;
const shut = a => ({ s: 5.5, seed: 1, w: 1800, hud: { pops: 0 }, init: new Function(DOOR + `const d=stageD(${a[0]});if(!d)return 'no door';far();hush()`), f: new Function('t', 'i', calmF + 'far();' + knockAt(a[1], a[2])) });
const axe = a => ({ s: 2, seed: 1, w: 1800, hud: { pops: 0 }, rate: t => 1.325, init: new Function(DOOR + `const d=stageD(${a});if(!d)return 'no door';P.x=X0-7;P.face=1;aim(P.x+60,80);hush();window.LOGX=()=>[Math.round(P.x-X0),dd.dmg|0,dd.brk|0]`), f: new Function('t', 'i', calmF + chop(0)) });
// the end: all three stand open and everybody comes out. o: who, f: what else happens
const open = (a, init, f) => ({ s: 5.4, seed: 1, w: 1800, hud: { pops: 0 }, init: new Function(DOOR + HOME + `const d=stageD(${a});if(!d)return 'no door';P.x=X0-7;breakIn(d,1);far();sim(1.6,far);Z.length=0;hush();${init}`), f: new Function('t', 'i', calmF + f) });
const comers = (L, hat, every) => `const LW=${JSON.stringify(L)},n=Math.floor((b+1.2)/${every});while((window.nn|0)<=n&&(window.nn|0)<LW.length){const k=LW[nn|0];window.nn=(window.nn|0)+1;const z=mkZ(k,X0+rnd(-4,4),true);z.st='chase';z.sp=z.sp0=k==='run'?62:k==='brute'?36:44;z.hp=60;z.kv=-30;${hat}S.bar(X0)}`;
const HG = `const ZZ=(u,k,o)=>mkZ(k,doorX(rm,u),false,o||{}),AT=(u,f,a,y)=>{P.x=doorX(rm,u);P.face=f||1;aim(P.x+(f||1)*(a||50),y||82)};`;
const ROOMS = {
 toilet: `Z.length=0;U0=112;AT(122);['walk','walkB','run','walk'].forEach((k,j)=>ZZ(190-j*18,k,{br:'still',lk:0,wan:0,face:1}));pop(doorX(rm,190),FY-34,'HURRY UP','#c8d8d0');pop(doorX(rm,150),FY-36,'NEXT?','#c8d8d0')`,
 gnome: `Z.length=0;U0=38;AT(96,1,40,84);for(let j=0;j<11;j++){const u=48+j*11+(j%2)*4;if(Math.abs(u-96)<12)continue;const z=tinyZ(mkZ(j%3===1?'run':'walk',doorX(rm,u),true),.62);z.hat=hatOn('h_gnome');z.st='chase';z.sp=z.sp0=u<96?46:30;z.cool=1;z.hp=60}`,
 robo: `Z.length=0;U0=74;AT(176,-1);[[104,'walk'],[122,'walkB'],[140,'run'],[158,'walk']].forEach(([u,k])=>ZZ(u,k,{br:'still',lk:0,wan:0}));rm.rb.x=doorX(rm,92);rm.rb.d=rm.s;rm.rb.h=0`,
 disco: `Z.length=0;U0=54;AT(112,1,50,80);for(let j=0;j<11;j++){const u=58+j*11;if(Math.abs(u-112)<9)continue;const z=ZZ(u,['walk','run','walkB','walk','brute'][j%5]);Object.assign(z,{br:'dance',hx:doorX(rm,u),dp:j*.5,st:'idle',hat:j%3===1?hatOn(j&1?'h_party':'h_shade'):null})}`,
 ice: `U0=62;AT(104);rm.ib.forEach((q,j)=>{q.t=j%2?.08:9})`,
 laser: `Z.length=0;U0=64;AT(98);for(const u of [140,176])ZZ(u,'walk',{br:'still',lk:0,wan:0});for(const l of rm.lz)l.p=0;rm.ev.t=-.6`,
 dinner: `Z.length=0;U0=76;AT(88,1,50,80);for(let j=0;j<6;j++)ZZ(100+j*13,['walk','walkB','walk','walkB','run','walk'][j],{br:'still',lk:0,oy:-3,sit:9,wan:0,hat:j===0?hatOn('h_chef'):null,face:j%2?1:-1});pop(doorX(rm,113),FY-40,'PASS THE SALT','#c8b090')`,
 xmas: `Z.length=0;U0=66;AT(100,1,50,70);rm.ev.sa=.01;SM=.12`,
 ducks: `Z.length=0;U0=96;AT(150);const it=rm.inter.find(i=>i.k==='booth');it.fn(it);hush();aim(P.x+22,40)`,
 arcade: `Z.length=0;U0=74;P.x=doorX(rm,134);const it=rm.inter.find(i=>i.k==='cab');arcOn(rm,it);for(const u of [92,164,176])ZZ(u,'walk',{br:'still',lk:1,oy:-2,wan:0})`,
 mirror: `Z.length=0;U0=70;P.x=doorX(rm,150);P.face=-1;rm.ev.s=2;rm.ev.t=.3;rm.ev.x=rm.mx;rm.ev.f=1;aim(P.x-40,80)`,
 vault: `Z.length=0;U0=116;const q=ZZ(150,'brute',{st:'down',wr:0,big:1,k:1.12});AT(178,1,40,84)`,
 pizza: `Z.length=0;U0=84;AT(136,1,40,84);for(const u of [96,110,170,184])ZZ(u,u%4?'run':'walk',{br:'still',lk:1,wan:0})`,
 cat: `Z.length=0;U0=66;AT(109);for(const [u,k] of [[71,'walk'],[88,'walkB'],[152,'walk'],[168,'run'],[182,'walkB']])ZZ(u,k,{st:'down',wr:.01,wan:0,oy:u%3,face:u<120?1:-1});const it=rm.inter.find(i=>i.k==='kitty');SM=.3;it.fn(it)`,
 party: `Z.length=0;U0=78;AT(115);const it=rm.inter.find(i=>i.k==='cake');it.fn(it);sim(1.7);Z.length=0;PT.length=0;[[-19,'walk'],[-31,'run'],[24,'walkB'],[37,'walk'],[48,'run'],[59,'brute'],[72,'walk']].forEach(([o,k],j)=>{const z=mkZ(k,P.x+o,true);z.stun=.9;z.hat=hatOn(j%3===2?'h_shade':'h_party');z.sp=z.sp0=26;z.hp=60});for(const o of [-30,-10,22,44,66])conf(P.x+o,FY-30,16);conf(P.x+22,CEIL+26,40)`,
 aqua: `Z.length=0;U0=72;AT(86);rm.la=.5;rm.lamp.on=true;[[104,'walk'],[117,'walkB'],[131,'walk'],[144,'run'],[157,'walkB'],[171,'walk']].forEach(([u,k],j)=>ZZ(u,k,{br:'still',lk:0,wan:0,oy:-2,face:j%2?1:-1}))`,
 dev: `Z.length=0;U0=42;AT(112,1,50,80);[[56,'walk'],[70,'run'],[84,'walkB'],[132,'walk'],[144,'run']].forEach(([u,k])=>{const z=tinyZ(ZZ(u,k),.56);z.st='chase';z.sp=z.sp0=30;z.hp=60;conf(z.x,FY-12,6)})`,
 bunker: `Z.length=0;U0=86;AT(146);rm.red=1;[[100,'walk'],[114,'run'],[170,'haz'],[186,'walk'],[198,'run']].forEach(([u,k])=>{const z=ZZ(u,k);z.st='chase';z.sp=z.sp0=16;z.hp=60})`,
 book: `Z.length=0;U0=72;AT(164,-1,50,76);rm.ev.sl=.97;SM=.35`,
 onair: `Z.length=0;U0=80;AT(122);ZZ(152,'walk',{br:'still',lk:1,hat:hatOn('h_shade'),oy:-3});rm.ev.on=1;rm.ev.t=9;rm.ev.w=9;for(const [u,k] of [[90,'walk'],[182,'run'],[194,'walkB']]){const z=ZZ(u,k);z.st='chase';z.sp=z.sp0=14;z.hp=60}`,
};
// the order of the tiles, storey by storey; how long each is filmed
const GRID = ['ducks','ice','party','vault','arcade','cat','laser','toilet','xmas','bunker','disco','aqua','dev','pizza','mirror','gnome','book','dinner','onair','robo'];
const reel = (L, size, pops) => ({ s: L.reduce((n, q) => n + q[1], 0) / 60, seed: 5, ...size, hud: { pops }, init: new Function(HOME + `window.RM9=${JSON.stringify(ROOMS)};window.CUTS={};{let n=0;for(const [k,l] of ${JSON.stringify(L)}){CUTS[n]=k;n+=l}}window.U0=0;window.SM=0;window.kn='';window.LOGX=()=>kn`),
 f: `(t,i)=>{const k=CUTS[i];if(k){window.kn=k;SM=0;PU.length=0;PT.length=0;const rm=enterH(0,3+(i%3),k,40);if(!rm){window.kn=k+' FAILED'}else{__lum=1.4;(0,eval)('(rm=>{'+${JSON.stringify(HG)}+RM9[k]+'})')(rm);const u=U0;camAt(()=>doorX(rm,rm.s>0?u:u+120));sim(.25+SM);hush()}}keep();hush();run.nz=0;run.dr=0}` });
module.exports = {
 s1: { s: 6.5, seed: 1, w: 1800, hud: { pops: 0 }, rate: t => t > .5 + (12 - .566) * .4 ? 1.325 : 1, init: new Function(DOOR + `const d=stageD(${S1});if(!d)return 'no door';P.x=X0-66;P.y=FY;P.face=1;aim(P.x+60,84);hush();window.LOGX=()=>[Math.round(P.x-X0),dd.dmg|0,dd.brk|0,P.cp?1:0]`),
   f: new Function('t', 'i', calmF + knockAt(4, 'cat') + `if(P.y>FY){P.y=FY;P.vy=0;P.onG=true}if(!P.cp)aim(P.x+60,b<4?84:80);const go2=b>9.6&&P.x<X0-8&&!P.cp&&!dd.brk;P.vx=go2?Math.min(66,(X0-7-P.x)*9):0;keys.KeyD=go2;` + chop(12) + `if(P.cp||dd.brk)keys.KeyD=false`) },
 s2a: shut([S2, 6, 'party']), s3a: shut([S3, 8, 'aqua']), s2b: axe(S2), s3b: axe(S3),
 // door 1: somebody is glad to see him. The others were asleep
 r1: { s: 4.1, seed: 5, init: new Function(HOME + `const rm=enterH(0,6,'cat');if(!rm)return 'no room';for(const [u,k] of [[71,'walk'],[88,'walkB'],[152,'walk'],[168,'run'],[182,'walkB']])mkZ(k,doorX(rm,u),false,{st:'down',wr:.01,wan:0,oy:u%3,face:u<120?1:-1});__lum=1.45;P.x=doorX(rm,109);P.face=1;P.g='pistol';camAt(()=>doorX(rm,66));aim(P.x+50,78);sim(.3);hush();window.LOGX=()=>[+(rm.ev.p||0).toFixed(2),Z.map(z=>z.dead?'x':z.st).join()]`),
   f: new Function('t', 'i', calmF + `P.vx=0;P.kx=0;const rm=room,it=rm.inter.find(i=>i.k==='kitty');if(!window.mw&&b>=.8){mw=1;S.meow(it.x);pop(it.x,FY-52,'MEOW','#ffe0b0')}if(!window.pt&&b>=2.25){pt=1;it.fn(it)}
   const z=b<4.6?null:nearZ9(Math.floor(b*2)%4<2);if(z)aim(z.x,z.y-z.h*.8);else aim(P.x+50,b<4?74:86);for(const z of Z)z.hp=Math.min(z.hp,1);P.own.pistol.m=9;mouse.down=b>=5.5&&(b*2)%1<.25`) },
 // door 2: a cake, a wish, and everybody is there
 r2: { s: 4.9, seed: 5, rate: t => t > 1.7 && t < 2.9 ? 1.25 / 1.2 : 1, init: new Function(HOME + `const rm=enterH(0,5,'party');if(!rm)return 'no room';__lum=1.35;giveGun('shotgun',1);P.g='shotgun';GUNS.shotgun.rate=2.6;P.x=doorX(rm,115);P.face=1;camAt(()=>doorX(rm,78));aim(P.x+50,86);sim(.3);hush();window.LOGX=()=>[rm.ev.s|0,Z.filter(z=>!z.dead).map(z=>Math.round(z.x-P.x)).join()]`),
   f: new Function('t', 'i', calmF + `P.vx=0;P.kx=0;const rm=room,it=rm.inter.find(i=>i.k==='cake');if(!window.ws&&b>=3){ws=1;it.fn(it)}
   if(rm.ev.s===2&&!window.sp){sp=1;Z.length=0;PU.length=0;[[-19,'walk','h_party'],[-30,'run','h_party'],[24,'walkB','h_party'],[37,'walk','h_shade'],[48,'run','h_party'],[59,'brute','h_party'],[71,'walk','h_party'],[-52,'walkB','h_shade'],[82,'run','h_party']].forEach(([o,k,h])=>{const z=mkZ(k,P.x+o,true);z.stun=1.05;z.hat=hatOn(h);z.sp=z.sp0=k==='run'?40:30;z.hp=k==='brute'?9:4});for(const [o,s,c] of [[-22,'YAY!','#7ad0ff'],[13,'SURPRISE!','#ff9af0'],[44,'HAPPY B-DAY!','#ffd24a']])pop(P.x+o,FY-38,s,c);for(const o of [-30,-10,22,44,66])conf(P.x+o,FY-30,20);conf(P.x+22,CEIL+26,46)}
   if(sp&&i%9===0&&b<8)conf(P.x-30+(i*37)%100,CEIL+16,9);const z=b<6.5?null:nearZ9(Math.floor(b)%2===0);if(z)aim(z.x,z.y-z.h*.7);else aim(P.x+50,b<3?86:80);P.own.shotgun.m=5;for(const z of Z)if(!z.dead){const a=Math.abs(z.x-P.x);if(a<17)z.x+=(z.x>P.x?1:-1)*.4}mouse.down=b>=8&&b%1<.2`).toString().replace('if(sp&&', 'if(window.sp&&') },
 // door 3: they only watch the fish
 r3: { s: 4.9, seed: 5, rate: t => t > .5 + 6.1 * .4 && t < .5 + 7.5 * .4 ? .4 : t >= .5 + 7.5 * .4 && t < .5 + 8 * .4 ? .4 + (t - .5 - 3) / .2 * .66 : 1.06, init: new Function(HOME + `const rm=enterH(0,4,'aqua');if(!rm)return 'no room';rm.lamp.on=true;rm.la=.5;__lum=1.35;[[104,'walk'],[117,'walkB'],[131,'walk'],[144,'run'],[157,'walkB'],[171,'walk']].forEach(([u,k],j)=>mkZ(k,doorX(rm,u),false,{br:'still',lk:0,wan:0,oy:-2,face:j%2?1:-1}));P.g='pistol';P.x=doorX(rm,86);P.face=1;rm.tg[0].n=4;rm.tg[0].off=1;camAt(()=>doorX(rm,64));aim(P.x+50,82);sim(.3);hush();window.LOGX=()=>[rm.tg[0].n,rm.ev.b||0,Z.filter(z=>!z.dead).length]`),
   f: new Function('t', 'i', calmF + `P.vx=0;const rm=room,e=rm.ev,cx=rm.ac;rm.la=e.b?1:.5;if(!e.b)for(const z of Z){z.st='idle';z.br='still'}if(P.x<doorX(rm,76)){P.x=doorX(rm,76);P.kx=0}
   const Q=[[-24,44],[20,34],[-2,52],[2,40]],n=Math.floor(b+.5);if(!e.b){const q=Q[Math.max(0,Math.min(3,n-3))];window.qx=window.qx==null?q[0]:qx+(q[0]-qx)*.25;if(b<2.2)aim(P.x+50,82);else aim(cx+qx,q[1])}else{const z=nearZ9(true);if(z&&b>7.2)aim(z.x,z.y-z.h*.7)}P.own.pistol.m=9;mouse.down=(b>=3&&n<=6&&!e.b&&Math.abs(b-n)<.12)||b>8.4&&(b*2)%1<.25;
   for(let k=0;k<4;k++)if(!e.b&&b>=3+k&&(window.hn|0)<=k){window.hn=k+1;const q=Q[k],tg=rm.tg[0];shake(2+k);tg.hit(tg,cx+q[0],q[1]);if(e.ck)for(const [a,c] of [[5,-3],[-6,4],[2,8]])e.ck.push([q[0]+a,q[1]+c]);
    if(k===3){LX.push({x:cx,y:52,r:150,t:0,d:.36,c:[.35,.72,1],i:1.8});for(let j=0;j<420;j++)PT.push({x:cx+rnd(-60,60),y:rnd(14,66),vx:rnd(-210,210),vy:rnd(-130,170),life:rnd(.6,1.9),c:pick(['#6ac0f0','#a8dcff','#e8f8ff','#3a88c0','#2a78c8']),s:ri(1,3),g:440,bnc:1})}}
   if(e.b)for(const z of Z)if(z.type==='haz')z.v=2;if(e.b&&b<8)for(let j=0;j<16;j++)PT.push({x:cx+rnd(-60,60),y:rnd(58,64),vx:rnd(-26,26),vy:rnd(20,110),life:rnd(.4,.8),c:pick(['#6ac0f0','#a8dcff','#3a88c0','#e8f8ff']),s:ri(1,2),g:420})`) },
 // more homes, one after the other (their sound is not used): four in full, then all twenty for the cut through the house
 m: reel([['toilet',36],['xmas',36],['gnome',36],['disco',84]],{},1), g: reel(GRID.map(k=>[k,100]),{w:540,h:495,ws:4.5,us:2.5},0),
 e1: open(S1, `getCat(X0-30,FY);run.cat.fl=cur;P.x=X0-52;P.face=1;aim(P.x+50,84);P.g='pistol'`, `P.y=FY;P.vy=0;P.onG=true;P.vx=0;P.kx=0;P.x=X0-52;` + comers(['walk', 'walkB', 'walk', 'run', 'walkB', 'walk'], '', 1.6) + `for(const z of Z)z.hp=Math.min(z.hp,1);const z=nearZ9(true);if(z)aim(z.x,z.y-z.h*.8);P.own.pistol.m=9;mouse.down=z&&z.x-P.x<34&&(i%16)<3`),
 e2: open(S2, ``, `far();` + comers(['walk', 'run', 'walkB', 'brute', 'walk', 'run', 'walkB', 'walk', 'run', 'walk'], `z.hat=hatOn((nn%3)?'h_party':'h_shade');conf(X0,FY-30,10);`, 1.1)),
 e3: open(S3, `d.sig.dr=d=>{for(let j=0;j<5;j++)fishy(sX(X0-44+j*21),sY(FY+2+j%2*2)-Math.abs(Math.sin(T*6+j*1.7))*7,j%2?1:-1,j,.4)}`, `far();` + comers(['haz', 'walk', 'walkB', 'walk', 'run', 'walkB', 'walk', 'walk'], ``, 1.4) + `for(let j=0;j<3;j++)PT.push({x:X0+rnd(-8,8),y:FY-rnd(4,34),vx:rnd(-60,40),vy:rnd(-50,20),life:rnd(.4,.9),c:pick(['#6ac0f0','#a8dcff','#3a88c0']),s:ri(1,3),g:380})`),
};
