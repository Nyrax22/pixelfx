// Pictures for the perk cards: little scenes photographed in the game itself, with its own corridors, people, effects and lights.
//   node art/cards.js                              all scenes -> art/cards/<perk>.png, 194 x 66 each
//   ONLY=dmg,rof node art/cards.js out.png 3       some of them, side by side and enlarged, to look at
//   ONLY=dmg SEEDS=1,2,3 node art/cards.js out.png 2    one scene in other corridors
// Needs ../../index.html to be built. Run build.sh again afterwards: it puts the pictures into the game.
const fs = require('fs'), path = require('path');
const W = 194, H = 66;
// a scene: [building, storey, gun, code, seed, shift]. In the code (world units, the survivor stands at P.x, his feet at FY):
// Q(type, distance, options) puts a zombie there, pose(z, move, 0..1) freezes one, stepz(n) lets n/120 s pass, mid(z, k) aims at k of his height,
// lamp(dx, dy, z, radius, [r,g,b], strength) is a light for the photographer, tB / tF: things to draw behind and in front of the survivor,
// tX, tY: where the middle of the picture is, seen from him; tE: exposure; tN: his own lamp is off; stars(k): impact stars k times as large.
// shift: narrow cards show the middle 122 px, moved by this much
const SC = {
  dmg: [2, 6, 'magnum', `tX=24;tE=1.1;tN=1;const a=Q('walk',32,{hp:.1}),b=Q('walkB',60,{hp:99});mid(a,.8);P.cd=0;shoot();stepz(12);stars(.55);for(const c of CP){c.x=P.x+40;c.t=.24;c.y=FY-5}muzzle=.06;b.flash=0;for(let i=0;i<12;i++){const q=rnd(-.9,.9),r=rnd(6,20);PT.push({x:P.x+34+Math.cos(q)*r,y:FY-18+Math.sin(q)*r,vx:0,vy:0,life:1,c:pick(['#ffe08a','#ffb040','#d8c090']),s:ri(1,2),add:1,g:0})}lamp(30,-30,16,74,[1,.88,.6],1.3)`],
  rof: [2, 9, 'smg', `tX=24;tE=1.02;tN=1;const a=Q('run',44,{hp:99});for(let i=0;i<6;i++){aim(a.x,FY-17+(i%3-1)*5);P.cd=0;P.bl=.4;shoot();stepz(i<5?8:2)}stars(.5);for(let i=0;i<9;i++){const k=i/9;PT.push({x:P.x+9-k*17+rnd(-2,2),y:FY-19-Math.sin(k*2.6+.3)*9,vx:0,vy:0,life:1,c:i%2?'#ffd86a':'#c8963a',s:2,g:0})}tF.push(()=>{glowOn();for(const [d,y,l] of [[21,-19,8],[27,-14,7],[32,-21,8],[35,-16,6]]){eR(sX(P.x+d),sY(FY+y),l*2,2,'#ffe9a0',1);eR(sX(P.x+d)-6,sY(FY+y),6,1,'#ff9a3a',.8)}glowOff()})`],
  rel: [1, 9, 'ar', `tX=4;tN=1;tE=1.3;const a=Q('walk',30),b=Q('walkB',-26);aim(P.x+90,FY-17);P.own.ar.m=0;askReload();stepz(2);P.rl=P.rlMax*.4;pose(a,'atk',.3);pose(b,'wind',.7);PT.length=0;tF.push(()=>{const X=sX(P.x+15),Y=sY(FY-7);for(let i=0;i<11;i++){aR(X+(i>>2),Y+i,6,1,i%4===3?'#23262b':'#6a727c');aR(X+(i>>2),Y+i,1,1,'#a8b0b8');nR(X+(i>>2),Y+i,6,1,FPR)}aR(X+2,Y-2,3,2,'#e0a83e');glowOn();for(let i=0;i<3;i++)eR(X+i*2,Y-14+i*2,1,8-i*2,'#ffe9b0',.5);glowOff()});lamp(2,-36,20,70,[1,.88,.66],2.2)`],
  mag: [0, 7, 'lmg', `tX=16;tN=1;tE=1.25;aim(P.x+90,FY-15);stepz(4);tF.push(()=>{putProp('crateM',P.x+32,FY);putProp('b_am_lmg8',P.x+32,FY-13);putProp('b_am_ar8',P.x+50,FY+1);putProp('b_am_smg8',P.x+15,FY+2)});lamp(22,-34,20,80,[1,.86,.6],2.6)`],
  hp: [0, 4, 'shotgun', `tX=0;tN=1;tE=1.3;const L4=[Q('walk',14),Q('walkB',-14),Q('run',33),Q('walk',-34)];aim(P.x+60,FY-14);stepz(2);pose(L4[0],'atk',.4);pose(L4[1],'atk',.6);pose(L4[2],'wind',.6);lamp(0,-36,22,80,[.8,.92,1],3)`],
  spd: [2, 5, 'smg', `tX=-10;tE=1.15;const a=Q('run',-48);aim(P.x+90,FY-16);stepz(2);P.mv=1;P.leg=.12;P.lean=-.12;P.onG=true;tB.push(()=>{for(const [d,al] of [[-33,.2],[-22,.33],[-11,.5]])ghost(d,al,P.leg+.09*d/12)});for(let i=0;i<9;i++)smoke(P.x-6-i*4,FY-1-(i%3),1,'#8a8072',.3);lamp(-4,-34,18,84,[1,.9,.7],2.6)`],
  dj: [3, 6, 'pistol', `tX=0;tY=-21;tE=1;tN=1;const a=Q('walk',17),b=Q('walkB',-15),c=Q('run',33),d=Q('walk',-34);aim(P.x+60,FY-50);stepz(2);for(const [z,k] of [[a,.5],[b,.3],[c,.6],[d,.4]]){pose(z,'atk',k);z.y=FY-4}P.y=FY-22;P.onG=false;P.vy=-120;for(let i=0;i<16;i++)smoke(P.x+(i-7.5)*2.1,P.y+2+Math.abs(i-7.5)*.35,1,'#f4f0e4',.8);tF.push(()=>{glowOn();for(const [x,h] of [[-9,9],[-4,14],[3,13],[8,8]])eR(sX(P.x+x),sY(P.y+5),1,h,'#fff4d8',.55);glowOff()});lamp(0,-46,18,70,[1,.9,.8],1.2)`],
  ls: [1, 4, 'pistol', `tX=24;tE=1.15;tN=1;const a=Q('walk',44,{hp:.1});mid(a,.86);P.cd=0;shoot();stepz(12);stars(.6);for(const c of CP){c.t=.1}for(let i=0;i<34;i++){const k=i/34;PT.push({x:P.x+2+k*40+rnd(-1.5,1.5),y:FY-15-Math.sin(k*3.1)*10+rnd(-2.5,2.5),vx:0,vy:0,life:1,c:pick(['#5aff7a','#38d860','#b8ffc4']),s:k<.55?2:1,add:1,g:0})}tF.push(()=>{glowOn();for(const [x,y] of [[-9,-24],[10,-27],[-12,-12],[13,-8]]){eR(sX(P.x+x)-1,sY(FY+y)-3,2,8,'#4aff6a',.95);eR(sX(P.x+x)-4,sY(FY+y),8,2,'#4aff6a',.95)}glowOff()});lamp(2,-18,16,46,[.3,1,.45],2.2);lamp(34,-34,18,60,[1,.86,.66],1.4)`, 2],
  greed: [1, 5, 'pistol', `tX=22;tN=1;tE=1.2;const a=Q('gold',42,{face:1});aim(a.x,FY-14);stepz(2);a.face=1;pose(a,'walk',.2);P.mv=1;P.leg=.2;for(let i=0;i<9;i++)drop('cash',a.x-4-i*3.7,FY-8-Math.sin(i*1.3)*9-8,{v:i%2?9:3,vx:0,vy:0});lamp(40,-24,16,60,[1,.82,.35],2);lamp(4,-34,18,50,[1,.86,.66],1.4)`, 2],
  crit: [4, 8, 'rifle', `tX=28;tE=1.1;const a=Q('walk',46);stepz(2);pose(a,'idle',0);a.vx=0;mid(a,.86);tF.push(()=>{glowOn();const X=sX(a.x)+tHX(a)+3,Y=sY(FY)-tHY(a)+1;for(let x=sX(P.x+26);x<X-14;x+=2)eR(x,sY(P.y-16)+(Y-sY(P.y-16))*(x-sX(P.x+26))/(X-14-sX(P.x+26)),2,1,'#ff2a1a',.8);for(let i=0;i<72;i++){const q=i/72*6.283;eR(X+Math.cos(q)*13,Y+Math.sin(q)*13,2,2,'#c81e10',1)}for(const [x,y,w,h] of [[-19,0,10,2],[11,0,10,2],[0,-19,2,10],[0,11,2,10]])eR(X+x,Y+y,w,h,'#d82a18',1);glowOff()});lamp(4,-34,18,60,[1,.9,.7],1.3)`],
  pierce: [0, 3, 'rifle', `tX=26;tE=1.05;tN=1;const a=Q('walk',29),b=Q('walkB',43),c=Q('run',58);for(const z of [a,b,c])z.hp=99;P.pk.pierce=2;mid(a,.62);P.cd=0;shoot();stepz(3);stars(.7);for(const z of [a,b,c])z.flash=0;tF.push(()=>{glowOn();const Y=sY(P.my||FY-16);eR(sX(P.x+22),Y-1,150,3,'#ff9a30',.55);eR(sX(P.x+22),Y,150,1,'#fff4c0',1);glowOff()})`],
  regen: [0, 5, 'pistol', `tX=8;tK=2;tN=1;tE=1.2;aim(P.x+60,FY-8);stepz(2);tB.push(()=>{putProp('camp',P.x+24,FY);glowProp('camp',P.x+24,FY,0,1)});tF.push(()=>{putProp('i_med',P.x+11,FY-5);glowOn();for(const [x,y] of [[-11,-23],[8,-27],[-14,-9],[1,-31]]){eR(sX(P.x+x)-1,sY(FY+y)-3,2,8,'#4aff6a',.95);eR(sX(P.x+x)-4,sY(FY+y),8,2,'#4aff6a',.95)}glowOff()});for(let i=0;i<22;i++)PT.push({x:P.x+rnd(-14,14),y:FY-2-rnd(0,28),vx:0,vy:0,life:1,c:pick(['#5aff7a','#38d860','#b8ffc4']),s:i%3?1:2,add:1,g:0});lamp(22,-9,12,70,[1,.76,.42],2.6);lamp(-6,-18,16,44,[.3,1,.45],1.6)`],
  fire: [0, 4, 'ar', `tX=24;tE=1;tN=1;const a=Q('walk',36),b=Q('walkB',56);for(const z of [a,b])z.hp=99;stepz(20);mid(a);P.pk.fire=2;P.cd=0;P.hot=9;shoot();stepz(4);stars(.4);for(const z of [a,b]){z.flash=0;z.burn=2}tF.push(()=>{});tA.push(()=>{for(const z of [a,b])flames(z.x,z.y,13,z.h+5)});lamp(46,-14,16,80,[1,.5,.16],2.6)`],
  bolt: [1, 6, 'ar', `tX=28;tE=1;tN=1;const a=Q('walk',30),b=Q('walkB',45),c=Q('run',62);for(const z of [a,b,c])z.hp=99;P.pk.bolt=2;mid(a);P.bz=0;P.cd=0;shoot();stepz(6);stars(.5)`],
  ice: [3, 5, 'ar', `tX=26;tE=1.1;const a=Q('walk',32),b=Q('brute',58);for(const z of [a,b])z.hp=99;P.pk.ice=2;iceWarm();stepz(8);freeze(a,2);freeze(b,2);mid(a);stepz(2);lamp(-4,-34,18,56,[1,.92,.8],1.6)`],
  boom: [3, 7, 'ar', `tX=28;tE=.95;tN=1;const a=Q('walk',40),b=Q('walkB',58),c=Q('run',72);P.pk.boom=2;mid(a);BLQ.push({x:a.x,y:a.y-14,t:.01,r:33,dm:.1,ex:a},{x:a.x+17,y:a.y-20,t:.05,r:26,dm:.1,ex:a},{x:a.x+30,y:a.y-11,t:.08,r:22,dm:.1,ex:a});stepz(15);stars(.3);for(const z of Z)z.flash=0;a.x-=9;pose(a,'dieF' in GR[a.g].an?'dieF':'die',.3);a.y=FY-5`],
  split: [4, 8, 'magnum', `tX=26;tE=.95;tN=1;const a=Q('walk',33),b=Q('walkB',62);for(const z of [a,b])z.hp=99;P.pk.split=2;mid(a);P.cd=0;shoot();stepz(4);stars(.5);for(const z of [a,b])z.flash=0;lamp(20,-34,18,70,[.8,.8,1],1)`],
  last: [1, 3, 'ar', `tX=28;tE=.95;tN=1;const a=Q('walk',44),b=Q('walkB',60);P.pk.last=1;mid(a);P.own.ar.m=1;P.cd=0;shoot();stepz(11);stars(.3);muzzle=.06;PK.length=0;lamp(0,-30,18,56,[1,.8,.5],1.4)`, 3],
  push: [1, 6, 'ar', `tX=0;tN=1;tE=1.2;Q('walk',20);Q('walkB',-22);Q('run',38);Q('walk',-42);aim(P.x+60,FY-16);P.pk.push=2;P.own.ar.m=9;P.pz=0;askReload();stepz(12);stars(.4);lamp(0,-36,20,80,[1,.88,.66],1.6)`, 5],
  quake: [0, 6, 'ar', `tX=0;tN=1;tE=1.2;Q('walk',20);Q('walkB',-22);Q('run',36);Q('walk',-40);aim(P.x+60,FY-16);P.pk.quake=2;P.y=FY-20;P.vy=200;P.onG=false;stepz(16);stars(.4);lamp(0,-36,20,80,[1,.88,.66],1.6)`],
  dog: [0, 5, 'pistol', `tX=14;tN=1;tE=1.15;aim(P.x+60,FY-16);const a=Q('walk',42);a.hp=99;stepz(2);pose(a,'hurt',0);tF.push(()=>drawDogAt(0,P.x+23,FY,false,'bite',.55));lamp(20,-30,20,74,[1,.88,.65],2)`, 2],
  // the seven rules of today's run (today.js): wide pictures, the seventh entry is the width. Narrow frames show the part from the survivor on
  t_rub: [3, 9, 'smg', `tX=46;tE=.92;tN=1;const a=Q('walk',45,{hp:99}),b=Q('walkB',74,{hp:99}),c=Q('run',102,{hp:99});aim(P.x+90,FY-8);P.cd=0;shoot();stepz(3);TR.length=HFX.length=0;pose(a,'hurt',0);pose(b,'hurt',0);pose(c,'atk',.4);for(const z of Z)z.flash=0;const Z1=[[22,-14],[33,1],[46,-21],[60,1],[75,-23],[82,-34]],Z2=[[66,-34],[84,1],[101,-19],[110,-34]];for(const l of [Z1,Z2])l.forEach(([x,y],i)=>{if(i&&y>-30)HFX.push({x:P.x+x,y:FY+Math.min(y,-1),t:.04,d:.2,k:.2,a:i*.37,c:'#ff9a8a'})});muzzle=.015;tF.push(()=>{for(const l of [Z1,Z2])for(let i=1;i<l.length;i++)ln(...l[i-1],...l[i],'#ff4a3a',.5);glowOn();for(const l of [Z1,Z2])for(let i=1;i<l.length-1;i++)eR(sX(P.x+l[i][0])-1,sY(FY+l[i][1])-1,4,4,'#ffd0c0',.7);glowOff()});lamp(70,-34,22,100,[1,.86,.66],.7)`, 7, 0, 314],
  t_moon: [1, 7, 'shotgun', `tX=46;tE=1.2;tN=1;tY=-2;const a=Q('walk',36),b=Q('walkB',70),c=Q('run',100);aim(P.x+60,FY-14);stepz(2);P.y=FY-5;P.onG=false;P.vy=-70;pose(a,'hurt',0);a.y=FY-3;pose(b,'dieF',.62);b.y=FY-13;pose(c,'atk',.3);c.y=FY-5;for(let i=0;i<13;i++)drop('cash',P.x+10+i*8.6,FY-5-hsh(i*3.7+.4)*22,{v:i%3?3:9,vx:0,vy:-8});for(let i=0;i<54;i++)PT.push({x:P.x-34+hsh(i*1.7)*160,y:FY-hsh(i*5.3)*32,vx:0,vy:0,life:1,c:pick(['#cfd8ff','#8fa0e0','#ffffff']),s:i%4?1:2,add:1,g:0});lamp(10,-40,24,110,[.66,.76,1],2.6);lamp(76,-40,24,110,[.66,.76,1],2.6)`, 8, 0, 314],
  t_gun: [2, 7, 'lmg', `tX=46;tE=1.35;tN=1;aim(P.x+90,FY-19);stepz(4);tB.push(()=>{for(const [n,x,y] of [['crateM',34,0],['crateM',62,0],['crateM',90,0],['g_shotgun',36,-13],['g_launcher',64,-14],['g_flamer',92,-13],['g_rifle',48,1],['g_ar',80,1],['g_magnum',106,0],['b_am_lmg8',22,1],['b_am_ar8',64,1]])putProp(n,P.x+x,FY+y)});lamp(20,-36,22,80,[1,.88,.64],2.6);lamp(74,-34,24,100,[1,.86,.58],3.6)`, 7, 0, 314],
  t_dark: [2, 4, 'pistol', `tX=46;tE=1.05;tN=1;for(const l of cur.lamps){l.on=false;l.a=0}const a=Q('walk',60),b=Q('walkB',80),c=Q('run',98),d=Q('walk',112);aim(P.x+90,FY-16);stepz(2);pose(a,'walk',.2);pose(b,'walk',.6);pose(c,'wind',.5);tF.push(()=>{putProp('i_torch',P.x+36,FY+1);glowOn();for(let i=0;i<13;i++){const q=hsh(i*3.1),h=4+hsh(i*7.7)*22;eR(sX(P.x+36)+Math.round((q-.5)*(26-h)),sY(FY-8)-Math.round(h),q>.6?3:2,q>.6?3:2,pick(['#ff7a1e','#ffb040','#ffe08a']),.8)}glowOff()});tA.push(()=>flames(P.x+36,FY-6,6,13));lamp(36,-12,16,92,[1,.56,.2],3.4)`, 7, 0, 314],
  t_fuse: [0, 6, 'ar', `tX=46;tE=1;tN=1;const a=Q('walk',38),b=Q('walkB',72),c=Q('run',100);for(const z of [a,b,c])z.hp=99;aim(P.x+90,FY-16);BLQ.push({x:b.x,y:b.y-12,t:.01,r:36,dm:.1,ex:a},{x:b.x+20,y:b.y-20,t:.06,r:26,dm:.1,ex:a});stepz(13);stars(.3);for(const z of Z)z.flash=0;a.x=P.x+38;pose(a,'dieF',.3);pose(b,'die',.3);b.x+=12;b.y=FY-7;pose(c,'hurt',0);FUZ.push({x:a.x,y:FY-9,t:.3,r:30,dm:0});for(let i=0;i<46;i++){const q=-Math.PI*hsh(i*2.3),r=3+hsh(i*7.7)*18;PT.push({x:a.x+Math.cos(q)*r,y:FY-9+Math.sin(q)*r,vx:0,vy:0,life:1,c:pick(['#ffe08a','#ffb040','#ffffff']),s:i%3?1:2,add:1,g:0})}lamp(38,-12,14,56,[1,.7,.34],2.4)`, 5, 0, 314],
  t_perk: [4, 6, 'ar', `tX=46;tE=1;tN=1;const a=Q('walk',42),b=Q('brute',70),c=Q('walkB',98),d=Q('run',114);for(const z of [a,b,c,d])z.hp=99;P.pk.bolt=2;P.pk.ice=2;iceWarm();stepz(8);freeze(b,2);mid(c);P.bz=0;P.cd=0;shoot();stepz(5);stars(.3);for(const z of [a,c,d])z.flash=0;a.burn=2;tA.push(()=>flames(a.x,a.y,13,a.h+5));tF.push(()=>{for(const [x,y] of [[13,1],[-14,1],[24,1],[56,1],[84,1],[-26,1]])putProp('i_perk',P.x+x,FY+y)});lamp(0,-30,18,70,[1,.88,.66],2.2);lamp(98,-20,16,50,[.6,.8,1],1.6)`, 7, 0, 314],
  t_gold: [1, 5, 'pistol', `tX=46;tE=1.15;tN=1;const a=Q('gold',72,{face:1});aim(a.x,FY-14);stepz(2);a.face=1;pose(a,'walk',.2);P.mv=1;P.leg=.2;for(let i=0;i<15;i++)drop('cash',P.x+18+i*3.2,FY-8-Math.abs(Math.sin(i*.8))*17,{v:i%3?3:9,vx:0,vy:0});for(let i=0;i<26;i++)PK.push({k:'cash',x:P.x-30+i*6.1,y:FY,vx:0,vy:0,t:1,oy:(i*7%5)-1,v:i%4?4:9});lamp(66,-24,16,84,[1,.82,.35],2.6);lamp(4,-34,18,60,[1,.86,.66],1.6);lamp(112,-30,18,60,[1,.8,.4],1.4)`, 10, 0, 314],
};
const PRE = `
window.requestAnimationFrame=()=>0;window.LOOPOFF=1;
{const o=gl.shaderSource.bind(gl);gl.shaderSource=(q,s)=>o(q,s.replace(/c\\*=sx\\*sx\\*\\.96\\+\\.04\\*sx;/,'').replace(/c\\*=1\\.-dot\\(vg,vg\\)\\*\\.42;/,'').replace(/c\\+=\\(h2\\(gl_FragCoord[^\\n]*/,''));glSetup();glSize()}
window.tL=[];window.tB=[];window.tF=[];window.tA=[];window.tK=0;window.tG=0;window.tX=0;window.tY=0;window.tE=1.35;window.tN=0;
window.tDraw=glDraw;window.tCap=document.createElement('canvas');
glDraw=function(){
 for(const l of tL)light(...l);
 const k=[WS,Q,STY,glc.width,glc.height];glc.width=GW;glc.height=GH;WS=RS;Q=1;STY=GH/2;GX.zoom=1;GX.py=0;GX.sub=0;GX.fx=Math.round(VW*RS/2)-VW*RS/2;GX.side=.00001;GX.exp*=tE;GX.hurt=GX.low=GX.ab=0;GX.fade=0;
 tDraw();tCap.width=GW;tCap.height=GH;tCap.getContext('2d').drawImage(glc,0,0);
 [WS,Q,STY]=k;glc.width=k[3];glc.height=k[4]};
window.pu0=put;put=function(at,key,k,X,Y,fl,o){return pu0(at,key,k,X,Y,fl,tG?{...o,al:tG}:o)};
window.zf0=zFrame;zFrame=z=>z.pz!=null?z.pz:zf0(z);
window.dl0=drawLight;drawLight=function(){if(!tN)dl0();for(const f of tA)f()};
window.dp0=drawP;drawP=function(){for(const f of tB)f();if(tK){light(P.x-P.face*7,P.y-31,3,44,[.62,.74,1],1.15,{dk:.15});shadow(P.x,20);put(atlas('px',pPal(0),'p0',FPL),'p0',GR.px.an.pet[0]+tK-1,sX(P.x),sY(P.y),P.face<0,{})}else dp0();for(const f of tF)f()};
window.H8={};H8.ghost=(d,al,leg)=>{const x=P.x,l=P.leg,n=LT.length;P.x=x+d;P.leg=leg;tG=al;dp0();tG=0;P.x=x;P.leg=l;LT.length=n};
H8.pose=(z,n,t)=>{z.pz=frIn(z.g,n,t);z.atk=z.stun=0};
H8.lamp=(dx,dy,z,r,c,i,o)=>tL.push([P.x+dx,FY+dy,z,r,c,i,{dk:0,wr:.35,...o}]);
H8.stars=k=>{for(const h of HFX){h.k*=k;h.d*=1.6}};
H8.flames=(x,y,w,h)=>{const X=sX(x),Y=sY(y)+2,W=w*RS;light(x,y-h*.4,14,64,[1,.5,.16],2.4,{dk:0,wr:.3});glowOn();for(let i=0;i<15;i++){const u=i/14*2-1,H=h*RS*(.55+.6*hsh(i*5.1+x))*(1-u*u*.6);eR(X+u*W*.5-2,Y-H,3,H,'#e8400a',.34);eR(X+u*W*.5-1,Y-H*.66,3,H*.66,'#ff9420',.4);if(i&1)eR(X+u*W*.5,Y-H*.36,2,H*.36,'#ffe890',.6)}for(let i=0;i<9;i++)eR(X+(hsh(i*3.3+x)-.5)*W*1.3,Y-h*RS*(.9+hsh(i*7.1)*.5),2,2,'#ffb040',.9);glowOff()};
// where the head of a frozen zombie is, seen from its feet (its eyes)
window.tHX=z=>{const f=GR[z.g].F[z.pz!=null?z.pz:zf0(z)],x=f.e.length>2?(f.e[0]+f.e[2])/2:f.e[0]||0;return Math.round(z.face<0?-x:x)};window.tHY=z=>{const f=GR[z.g].F[z.pz!=null?z.pz:zf0(z)];return-Math.round(f.e[1]||-z.h*1.7)};
H8.stepz=n=>{for(let i=0;i<n;i++){P.inv=1;P.noT=0;step(1/120)}};
H8.aim=(x,y)=>{mouse.in=true;useMouse=true;cam.x=P.x-VW/2;for(let i=0;i<3;i++){mouse.x=((x-cam.x-VW/2)*RS)/RS*WS/US+DW/US/2;mouse.y=(STY+(y-SH/2)*WS)/US}P.face=x>P.x?1:-1;P.a=Math.atan2(y-(P.y-16),x-P.x);P.tn=0};
H8.ln=(x0,y0,x1,y1,c,a=1)=>{const X=sX(P.x+x0),Y=sY(FY+y0),X1=sX(P.x+x1),Y1=sY(FY+y1),n=Math.max(1,Math.ceil(Math.max(Math.abs(X1-X),Math.abs(Y1-Y))/2));glowOn();for(let i=0;i<n;i++){const k=i/n,x=Math.round(X+(X1-X)*k),y=Math.round(Y+(Y1-Y)*k);eR(x-1,y-1,4,4,c,a*.35);eR(x,y,2,2,'#fff0e0',a)}glowOff()};
H8.mid=(z,k=.55)=>H8.aim(z.x,z.y-z.h*k);
H8.Q=(t,d,o={})=>{const z=mkZ(t,P.x+d,true,{fi:0,...o});z.st='chase';z.face=o.face||-Math.sign(d);z.al=1;z.cool=9;z.y=FY;return z};
window.tShoot=(b,f,gun,code,seed,w,h)=>{
 let s9=(seed||1)*7919+13;Math.random=()=>{s9=s9+0x6D2B79F5|0;let t=Math.imul(s9^s9>>>15,1|s9);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 ts=0;slowT=0;newRun(b);run.plan[f]='normal';FLR.delete(f);ST=null;P.y=FY;setState('play');enterFloor(f);P.x=MID-30;ts=1;T=4;
 tL.length=tB.length=tF.length=tA.length=0;tK=tG=tX=tY=tN=0;tE=1.35;for(let i=0;i<40;i++)step(1/60);Z.length=0;cur.res=0;cur.sur.forEach(s=>s.done=1);if(cur.rs)cur.rs.st=3;for(const l of FXA)l.length=0;CP.length=PK.length=HFX.length=0;P.hf=0;muzzle=0;BN=null;SUBS.length=0;subCur=null;run.dog=null;cur.inter=cur.inter.filter(q=>q.k!=='dog'&&q.k!=='mbox');
 giveGun(gun,1);P.g=gun;P.own[gun].m=magOf(gun);P.gb=null;P.hp=P.mhp;P.x=MID-30;P.face=1;P.mv=0;P.vx=0;hitstop=0;shakeA=0;for(const l of cur.lamps){l.on=true;l.a=1;l.fl=0}
 new Function(...Object.keys(H8),code)(...Object.values(H8));shakeA=0;hurtFx=0;PU.length=0;cam.x=Math.round((P.x+tX-VW/2)*RS)/RS;drawWorld();
 const c=document.createElement('canvas');c.width=w;c.height=h;const off=GW/2-Math.round(VW*RS/2);c.getContext('2d').drawImage(tCap,-(sX(P.x+tX)+off-(w>>1)),-(sY(FY+3+tY)-h));const d=c.getContext('2d').getImageData(0,0,w,h).data,px=[];for(let i=0;i<d.length;i+=4)px.push(d[i],d[i+1],d[i+2]);return{url:c.toDataURL(),px}};
`;
module.exports = { SC, W, H, quant, png8 };
// ---- a picture with a palette of its own: median cut, then a few rounds of k-means. Small enough to sit in the game
function quant(px, n, N) { // px: RGB bytes, n: pixels, N: colours
  const boxes = [Uint32Array.from({ length: n }, (_, i) => i)], at = (i, c) => px[i * 3 + c];
  const span = b => { let best = 0, c = 0; for (let k = 0; k < 3; k++) { let a = 255, z = 0; for (const i of b) { const v = at(i, k); if (v < a) a = v; if (v > z) z = v } const s = (z - a) * [1.1, 1.4, .8][k]; if (s > best) { best = s; c = k } } return [best * Math.sqrt(b.length), c] };
  const sp = [span(boxes[0])];
  while (boxes.length < N) { let k = 0; sp.forEach((s, i) => { if (s[0] > sp[k][0]) k = i }); if (sp[k][0] <= 0) break; const c = sp[k][1], b = boxes[k].sort((p, q) => at(p, c) - at(q, c)), m = b.length >> 1; boxes.splice(k, 1, b.slice(0, m), b.slice(m)); sp.splice(k, 1, span(boxes[k]), span(boxes[k + 1])) }
  let pal = boxes.map(b => [0, 1, 2].map(c => b.reduce((s, i) => s + at(i, c), 0) / b.length)); const idx = new Uint8Array(n);
  for (let r = 0; r < 6; r++) { const sum = pal.map(() => [0, 0, 0, 0]); for (let i = 0; i < n; i++) { let bd = 1e9, bk = 0; for (let k = 0; k < pal.length; k++) { const p = pal[k], a = at(i, 0) - p[0], b = at(i, 1) - p[1], c = at(i, 2) - p[2], d = a * a * 1.1 + b * b * 1.6 + c * c * .8; if (d < bd) { bd = d; bk = k } } idx[i] = bk; const s = sum[bk]; s[0] += at(i, 0); s[1] += at(i, 1); s[2] += at(i, 2); s[3]++ } if (r < 5) pal = pal.map((p, k) => sum[k][3] ? sum[k].slice(0, 3).map(v => v / sum[k][3]) : p) }
  return { idx, pal: pal.map(p => p.map(v => Math.round(v))) };
}
function png8(idx, w, h, pal) {
  const z = require('zlib'), T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0 }), crc = b => { let c = ~0 >>> 0; for (const v of b) c = T[(c ^ v) & 255] ^ c >>> 8; return ~c >>> 0 };
  const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 3; const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) Buffer.from(idx.buffer, y * w, w).copy(raw, y * (w + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', hd), ch('PLTE', Buffer.from(pal.flat())), ch('IDAT', z.deflateSync(raw, { level: 9, memLevel: 9 })), ch('IEND', Buffer.alloc(0))]);
}
if (require.main === module) (async () => {
  const { open } = require('../test/lib.js');
  if (process.env.SEEDS) for (const n of process.env.ONLY.split(',')) { for (const q of process.env.SEEDS.split(',')) { SC[n + '#' + q] = SC[n].slice(); SC[n + '#' + q][4] = +q } process.env.ONLY += ',' + process.env.SEEDS.split(',').map(q => n + '#' + q).join(',') } // the same scene with other seeds, to choose a corridor
  const only = process.env.ONLY && process.env.ONLY.split(','), names = Object.keys(SC).filter(n => !only || only.includes(n)), out = process.argv[2], k = +process.argv[3] || 3, dir = path.join(__dirname, 'cards');
  const { b, ev, errs } = await open({ w: 640, h: 360 });
  await ev(PRE); const pics = []; let size = 0;
  for (const n of names) {
    const [bl, f, gun, code, seed, , w1] = SC[n], W = w1 || 194, r = await ev(([a, b, c, d, e, w, h]) => { try { return tShoot(a, b, c, d, e, w, h) } catch (x) { return 'ERR ' + (x.stack || x) } }, [bl, f, gun, code, seed || 1, W, H]);
    if (!r || !r.url) { console.log(n, r); continue } pics.push([n, r.url, W]);
    if (!out) { const p = quant(r.px, W * H, 96), q = png8(p.idx, W, H, p.pal); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, n + '.png'), q); size += q.length }
  }
  if (out) { // a contact sheet to look at
    const url = await ev(async ([pics, W, H, k]) => { const c = document.createElement('canvas'), n = Math.min(pics.some(p => p[2] > 194) ? 2 : 3, pics.length); let WM = Math.max(...pics.map(p => p[2])); W = WM; c.width = n * (W * k + 6); c.height = Math.ceil(pics.length / n) * (H * k + 20); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#444'; g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < pics.length; i++) { const im = new Image(); im.src = pics[i][1]; await im.decode(); const x = (i % n) * (W * k + 6), y = (i / n | 0) * (H * k + 20); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(pics[i][0], x + 2, y + 11); g.drawImage(im, x, y + 14, pics[i][2] * k, H * k) } return c.toDataURL() }, [pics, W, H, k]);
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')) }
  console.log(pics.length + ' pictures -> ' + (out || dir + ' (' + size + ' bytes)')); if (errs.length) console.log([...new Set(errs)].slice(0, 6).join('\n'));
  await b.close();
})();
