// ================= the homes behind the locked doors: every one a little story, a prize and a few of the dead =================
// a small band for rooms that play music: one call for every sixteenth
const seq=(o,dt,bpm,fn)=>{o.sq=(o.sq||0)+dt*bpm/15;const k=Math.floor(o.sq);if(o.sn!==k){o.sn=k;fn(k)}};
const semi=n=>Math.pow(2,n/12),BAS=(n,v,o)=>snd('bas',null,{r:semi(n),v,...o}),KEY=(n,v,o)=>snd('key',null,{r:semi(n),v,...o});
// a thing you can use: label, what it does, how it looks
const usable=(C,k,u,lb,fn,dr,o)=>C.i(k,u,{lb,fn,dr,...o});
const prop=(n,o)=>it=>{shadow(it.x,(pf(n).w/RS)*.7,.8,o&&o.y?DBY+3:FY);putProp(n,it.x,o&&o.y?DBY+2.5:FY-1,it.fl,o)};
const tale=(...l)=>{SUBS.length=0;subCur=null;say(...l)};
const prize=(x,d,n=1)=>{pay(x,(26+d*2.4)*n)};

// ---- DEAD DISCO: they dance and do not care about you, until somebody spoils it ----
const DCH=[[5,8,12],[1,5,8],[3,7,10],[4,7,11]],DML=[12,null,null,15,null,17,null,null,15,null,12,null,10,null,null,null,8,null,null,12,null,13,null,null,12,null,8,null,5,null,null,null,10,null,null,14,null,15,null,null,17,null,14,null,10,null,null,null,11,null,null,14,null,16,null,null,19,null,16,null,11,null,14,null];
const disco=(k,o)=>{const b=k%16,q=(k>>4)%4,rt=[0,-4,-2,-5][q];if(b%4===0)snd('kik',null,{v:1,...o});if(b%4===2)snd('hat',null,o);if(b===4||b===12)snd('snr',null,{v:.6,...o});if(b%2===0)BAS(rt+(b%4===2?12:0),.75,o);if(b===2||b===6||b===10)for(const n of DCH[q])KEY(n-7,.32,o);const m=DML[k%64];if(m!=null&&(k>>6)%2)KEY(m-2,.6,o)};
BR.dance=(z,dt,dx,adx)=>{if(z.st!=='idle'){z.br='mel';z.y=Math.min(FY,z.y);return false}const e=room&&room.ev,b=(e.bt||0)+z.dp;z.ph+=dt*1.95;z.mv=1;z.vx=0;const h=Math.abs(Math.sin(b*Math.PI));z.hy=h*4;z.x+=(z.hx+Math.sin(b*Math.PI*.5)*5-z.x)*Math.min(1,dt*10);const f=Math.floor(b/2+z.dp*3)%2?1:-1;if(z.face!==f)z.face=f;z.ln=Math.sin(b*Math.PI)*.12;return true};
const TILEC=['#ff4ab8','#ffb03a','#4ad0ff','#7aff6a','#b06aff','#ff5a4a'];
SX('disco',{n:'DEAD DISCO',c:[1,.36,.86],cs:'#ff5ad8',w:306,dark:1,rug:0,clue:'MUSIC...',nt:.51,say:['THEY ARE... DANCING?','AS LONG AS NOBODY SPOILS IT.'],
 nb(x){snd('kik',x,{lp:260,v:.8});if(Math.random()<.5)snd('bas',x,{lp:300,v:.6,r:pick([1,1.5,.84])})},
 gen(rm,C){rm.f0=70;rm.f1=206;C.p('spkr',52);C.p('spkr',216,{flip:1});rm.mk=[];
  C.i('dj',248,{lb:'TURN IT UP',nr:20,ht:44,fn(it){if(rm.ev.off){S.deny();return}it.used=1;rm.ev.up=1;S.pick();tale('LOUDER!');loud(.2);conf(C.X(140),CEIL+30,30);drop('perk',it.x-C.s*18,FY-24,{vx:0,vy:-120})},dr(it){putProp('djset',it.x,FY-1,rm.s<0)}});
  C.i('chest',264);
  rm.tg=[{x:C.X(138),y:CEIL+27,w:13,h:14,hit(q){q.off=1;rm.ev.ball=1;S.crack(q.x);tale('NOT THE BALL!')}}]},
 go(rm,z){const d=depth(cur.f),n=zN(4,.17,8);for(let i=0;i<n;i++){const u=84+i*(112/Math.max(1,n-1)),t=i%4===3&&d>4?'run':i===2&&d>9?'brute':'walk';z(t,u,{br:'dance',hx:doorX(rm,u),dp:i*.5,hat:i%3===0?hatOn(pick(['h_shade','h_party'])):null})}
  z('walk',250,{br:'still',hat:hatOn('h_shade'),oy:-3})},
 upd(rm,dt,e){e.bt=(e.bt||0)+dt*118/60;
  if(!e.off){seq(e,dt,118,k=>{disco(k);if(k%8===0)duck(.1,.6)});
   // jump on the lit floor and the crowd joins in
   const u=(P.x-rm.dc)*rm.s;if(u>rm.f0&&u<rm.f1&&!P.onG&&!e.j){e.j=1}else if(P.onG&&e.j){e.j=0;if(!e.dn){e.jn=(e.jn|0)+1;pop(P.x,P.y-44,['','ONE','TWO','DANCE KING!'][e.jn],'#ff9af0');conf(P.x,P.y-30,8);S.combo(e.jn+2);if(e.jn>=3){e.dn=1;tale('THE CROWD LOVES ME.');conf(P.x,CEIL+40,40);S.win();big(P.x)}}}
   if(Z.some(z=>!z.dead&&z.st!=='idle'&&z.br!=='still')||e.ball)e.off=1}
  if(e.off===1){e.off=2;rm.lamp.on=true;rm.red=1;S.pdown();S.rsr();wakeR();shake(4);if(!e.ball)tale('THE MUSIC STOPPED. NOW THEY SEE ME.')}
  if(e.ball&&rm.by==null)rm.by=CEIL+27;if(rm.by!=null&&rm.by<FY){e.bv=(e.bv||0)+620*dt;rm.by+=e.bv*dt;if(rm.by>=FY){rm.by=FY;const x=rm.tg[0].x;S.glass(x);S.smash(x);shake(7);LX.push({x,y:FY-10,r:110,t:0,d:.4,c:[1,.9,1],i:4});for(let i=0;i<40;i++)PT.push({x:x+rnd(-5,5),y:FY-4,vx:rnd(-150,150),vy:rnd(-190,-20),life:rnd(.5,1.3),c:pick(['#e8f2ff','#bcd0e4','#ffffff']),s:ri(1,2),g:420,bnc:1});for(const z of [...Z])if(!z.dead&&Math.abs(z.x-x)<24)hitZ(z,14,false,0,z.x,z.y-10);if(Math.abs(P.x-x)<9)hurtP(8,1)}}},
 dr(rm){const e=rm.ev,on=!e.off,b=e.bt||0,a=Math.min(rm.dc+rm.s*rm.f0,rm.dc+rm.s*rm.f1),n=11,w=(rm.f1-rm.f0)/n;
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){const X=sX(a+i*w),W2=Math.round(w*RS)-2,y=WB+5+j*13,h=hsh(i*3.7+j*11+Math.floor(b)*1.7),c=TILEC[Math.floor(h*6)%6],k=on?.32+.5*Math.pow(1-b%1,1.6)*(h>.4?1:.35):.05;aR(X,y,W2,11,'#20202a');nR(X,y,W2,11,FFL);eR(X,y,W2,11,c,k);eR(X+1,y+1,W2-2,1,'#ffffff',k*.35)}
  const x=rm.tg[0].x;if(rm.by==null){const Y=sY(CEIL);aR(sX(x),Y,1,22,'#8a8f98');putProp('mball',x,CEIL+27)}else if(rm.by<FY)putProp('mball',x,rm.by);
  if(on){for(let i=0;i<4;i++){const q=b*.7+i*1.57,c=[[1,.3,.75],[.3,.8,1],[1,.75,.25],[.5,1,.4]][i],X=doorX(rm,rm.f0+(i+.5)*(rm.f1-rm.f0)/4);light(X,CEIL+12,14,130,c,1.9,{dx:Math.sin(q)*.6,dy:1,co:.72,ci:.95,k:.35,sh:.5,dk:0});haze(2,X,CEIL+10,92,c,.34,[Math.sin(q)*.55,.84,.94],{dk:0})}
   for(let i=0;i<34;i++){const q=hsh(i*7.1)*6.28+T*.42,r=hsh(i*3.3),X=sX(x)+Math.cos(q)*(40+r*210),Y=18+((Math.sin(q*1.3+i)+1)*.5)*150;glowOn();eR(X,Y,2+(i&1),2,TILEC[i%6],.55);glowOff()}
   light(x,CEIL+20,18,120,[1,.8,1],.6,{dk:0})}
  for(const u of [52,216]){const p=1-b%1;if(on)light(doorX(rm,u),FY-16,12,34,[1,.4,.9],.5+p*.9,{dk:0,wr:.4})}},
});

// ---- THE CAT: pet it, and it stays with you for the rest of the run ----
SX('cat',{n:'THE CAT\'S HOME',c:[1,.72,.36],cs:'#ffb85a',w:236,clue:'MEOW?',say:['IS THAT A CAT?','WHO HAS BEEN FEEDING YOU?'],
 nb(x){S.meow(x,{lp:900,v:.8})},
 gen(rm,C){rm.wins=[{x:C.X(96)-14,y:24,w:28,h:36,cu:'#7a5a3a'}];C.p('catt',128);C.p('bowls',104);C.p('sofa',62);C.p('plant',30);C.i('search',176,{kind:'wardrobe'});C.l('cash',110,{v:9});C.l('cash',118,{v:9});
  usable(C,'kitty',128,'PET THE CAT',it=>{it.used=1;const x=it.x;getCat(x,FY-26);run.cat.vy=-60;run.cat.fl=cur;run.cat.rm=rm;rm.ev.p=.7;tale('OK. YOU ARE COMING WITH ME.')},it=>{if(!it.used)drawCatAt(it.x,FY-28,P.x<it.x,'sit',T*.5)},{ht:52,nr:18})},
 go(rm,z){z('walkB',198,{st:'down',wr:16});const n=zN(2,.13,5);for(let i=0;i<n;i++)z(i===1&&depth(cur.f)>6?'run':'walk',70+i*26,{st:'down',wr:9})},
 upd(rm,dt,e){if(e.p>0&&(e.p-=dt)<=0){// it does not like the dead any more than you do
   const c=run.cat;S.hiss(c.x);S.meow(c.x,{r:.6});c.hs=1.6;pop(c.x,FY-16,'HSSSS!','#ffb04a');shake(3);for(const z of Z)if(z.st==='down'){wake(z);z.cool=1.2;z.onK=null}tale('THEY WERE NOT SLEEPING.','GOOD CAT. IT HEARS THEM BEFORE I DO.');pay(rm.dc+rm.s*128,20+depth(cur.f)*2,{l:['med']})}},
});

// ---- THE VAULT: every handful is a little louder ----
SX('vault',{n:'THE PIGGY BANK',c:[1,.82,.3],cs:'#ffd24a',w:262,rug:0,pal:['OFFICES','panel'],clue:'SMELLS LIKE MONEY',say:['SOMEBODY DID NOT TRUST BANKS.','AND SOMEBODY SLEEPS HERE. QUIET NOW.'],
 nb(x){snd('brute',x,{lp:420,v:.5,r:.8})},
 gen(rm,C){rm.art=[{x:C.X(90),k:'board'}];C.p('safe_o',68);C.p('locker',46);C.i('safe',150);
  usable(C,'pile',200,it=>'GRAB SOME',it=>{const e=rm.ev,d=C.d;it.n=(it.n|0)+1;pay(it.x-rm.s*6,17+d*1.7);S.cash();S.pick();e.nz=(e.nz||0)+.19+Math.random()*.05;loud(.03);const z=Z.find(z=>z.big);if(z&&z.st==='down')pop(z.x,FY-22,e.nz>.8?'?!':e.nz>.45?'HM?':'ZZZ',e.nz>.8?'#ff6a4a':'#b8a8d8');if(it.n>=6){it.used=1;tale('THAT IS ALL I CAN CARRY.')}if(e.nz>=1&&!e.up){e.up=1;S.roar(it.x);shake(9);if(z)wake(z);tale('OH NO. HE IS UP.');roomSpawn('run',rm.dc);if(d>6)roomSpawn('run',rm.dc)}},
   it=>{const k=1-(it.n|0)*.13;shadow(it.x,38);const f=pf('money'),X=sX(it.x);put(PAT,0,PID.money,X,sY(FY-1),rm.s<0,{sx:1,sy:Math.max(.25,k)});light(it.x,FY-12,14,52,[1,.8,.3],1.1*k,{wr:.3,dk:0});if(Math.sin(T*3)>.6){glowOn();for(let i=0;i<4;i++)eR(X-36+hsh(i+Math.floor(T*2))*72,sY(FY)-4-hsh(i*3+Math.floor(T*2))*20*k,2,2,'#fff6c8',.9);glowOff()}},{nr:26,ht:30});
  usable(C,'gold7',232,'FLUSH',it=>{it.used=1;S.valve();S.win();conf(it.x,FY-18,14);drop('mod',it.x-rm.s*12,FY-20,{vx:-rm.s*20,vy:-140});tale('SOLID GOLD. AND STILL CLOGGED.')},it=>{prop('gtoil')(it);light(it.x,FY-14,12,40,[1,.84,.35],1,{dk:0,wr:.3})},{ht:34,nr:15})},
 go(rm,z){const q=z('brute',172,{st:'down',wr:0,big:1,k:1.12});q.hp=q.mhp*=1.25;q.cm=2;for(let i=0;i<zN(1,.1,3);i++)z('walk',96+i*24,{st:'down',wr:7})},
 ob(rm,e){return e.up?null:['DONT WAKE HIM','#ffd24a']},
 upd(rm,dt,e){if(!e.up){const z=Z.find(z=>z.big);e.sn=(e.sn||0)-dt;if(z&&z.st==='down'){if(e.sn<=0){e.sn=2.6;snd('brute',z,{v:.4,r:.62});pop(z.x+rnd(-4,4),FY-14,'ZZZ','#8f86b8')}}else if(z)e.up=1}if(e.nz>0&&!e.up)e.nz=Math.max(0,e.nz-dt*.035)},
});
