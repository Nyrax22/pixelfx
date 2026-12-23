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
SX('disco',{n:'DEAD DISCO',c:[1,.36,.86],cs:'#ff5ad8',w:322,dark:1,rug:0,clue:'MUSIC...',nt:.51,say:['THEY ARE... DANCING?','AS LONG AS NOBODY SPOILS IT.'],
 nb(x){snd('kik',x,{lp:260,v:.8});if(Math.random()<.5)snd('bas',x,{lp:300,v:.6,r:pick([1,1.5,.84])})},
 gen(rm,C){rm.f0=70;rm.f1=202;C.p('spkr',52);C.p('spkr',216,{flip:1});rm.mk=[];
  C.i('dj',240,{lb:'TURN IT UP',nr:20,ht:44,fn(it){if(rm.ev.off){S.deny();return}it.used=1;rm.ev.up=1;S.pick();tale('LOUDER!');loud(.2);conf(C.X(140),CEIL+30,30);drop('perk',it.x-C.s*18,FY-24,{vx:0,vy:-120})},dr(it){putProp('djset',it.x,FY-1,rm.s<0)}});
  C.i('chest',264);
  rm.tg=[{x:C.X(138),y:CEIL+27,w:13,h:14,hit(q){q.off=1;rm.ev.ball=1;S.crack(q.x);tale('NOT THE BALL!')}}]},
 go(rm,z){const d=depth(cur.f),n=zN(4,.17,8);for(let i=0;i<n;i++){const u=84+i*(112/Math.max(1,n-1)),t=i%4===3&&d>4?'run':i===2&&d>9?'brute':'walk';z(t,u,{br:'dance',hx:doorX(rm,u),dp:i*.5,hat:i%3===0?hatOn(pick(['h_shade','h_party'])):null})}
  z('walk',243,{br:'still',hat:hatOn('h_shade'),oy:-3})},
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
SX('vault',{n:'THE PIGGY BANK',c:[1,.82,.3],cs:'#ffd24a',w:296,rug:0,pal:['OFFICES','panel'],clue:'SMELLS LIKE MONEY',say:['SOMEBODY DID NOT TRUST BANKS.','AND SOMEBODY SLEEPS HERE. QUIET NOW.'],
 nb(x){snd('brute',x,{lp:420,v:.5,r:.8})},
 gen(rm,C){rm.art=[{x:C.X(90),k:'board'}];C.p('safe_o',68);C.p('locker',46);C.i('safe',150,{on:0,p:0});
  usable(C,'pile',200,it=>'GRAB SOME',it=>{const e=rm.ev,d=C.d;it.n=(it.n|0)+1;pay(it.x-rm.s*6,17+d*1.7);S.cash();S.pick();e.nz=(e.nz||0)+.19+Math.random()*.05;loud(.03);const z=Z.find(z=>z.big);if(z&&z.st==='down')pop(z.x,FY-22,e.nz>.8?'?!':e.nz>.45?'HM?':'ZZZ',e.nz>.8?'#ff6a4a':'#b8a8d8');if(it.n>=6){it.used=1;tale('THAT IS ALL I CAN CARRY.')}if(e.nz>=1&&!e.up){e.up=1;S.roar(it.x);shake(9);if(z)wake(z);tale('OH NO. HE IS UP.');roomSpawn('run',rm.dc);if(d>6)roomSpawn('run',rm.dc)}},
   it=>{const k=1-(it.n|0)*.13;shadow(it.x,38);const f=pf('money'),X=sX(it.x);put(PAT,0,PID.money,X,sY(FY-1),rm.s<0,{sx:1,sy:Math.max(.25,k)});light(it.x,FY-12,14,52,[1,.8,.3],1.1*k,{wr:.3,dk:0});if(Math.sin(T*3)>.6){glowOn();for(let i=0;i<4;i++)eR(X-36+hsh(i+Math.floor(T*2))*72,sY(FY)-4-hsh(i*3+Math.floor(T*2))*20*k,2,2,'#fff6c8',.9);glowOff()}},{nr:26,ht:30});
  usable(C,'gold7',232,'FLUSH',it=>{it.used=1;S.valve();S.win();conf(it.x,FY-18,14);drop('mod',it.x-rm.s*12,FY-20,{vx:-rm.s*20,vy:-140});tale('SOLID GOLD. AND STILL CLOGGED.')},it=>{prop('gtoil')(it);light(it.x,FY-14,12,40,[1,.84,.35],1,{dk:0,wr:.3})},{ht:34,nr:15})},
 go(rm,z){const q=z('brute',172,{st:'down',wr:0,big:1,k:1.12});q.hp=q.mhp*=1.25;q.cm=2;for(let i=0;i<zN(1,.1,3);i++)z('walk',96+i*24,{st:'down',wr:7})},
 ob(rm,e){return e.up?null:['DONT WAKE HIM','#ffd24a']},
 upd(rm,dt,e){if(!e.up){const z=Z.find(z=>z.big);e.sn=(e.sn||0)-dt;if(z&&z.st==='down'){if(e.sn<=0){e.sn=2.6;snd('brute',z,{v:.4,r:.62});pop(z.x+rnd(-4,4),FY-14,'ZZZ','#8f86b8')}}else if(z)e.up=1}if(e.nz>0&&!e.up)e.nz=Math.max(0,e.nz-dt*.035)},
});

// ---- small ones: the same dead, half the size, twice the hurry ----
const tinyZ=(z,k=.56)=>{if(z.k||z.t.boss||STILL.has(z.type)||z.type==='rat')return z;z.k=k;z.h*=k;z.hp=z.mhp*=.5;z.sp*=1.7;z.dm*=.6;return z};
const flat=(e,k,fn)=>{if(!e[k]&&!aliveN()){e[k]=1;fn()}};

// ---- SURPRISE PARTY ----
SX('party',{n:'SURPRISE PARTY',c:[1,.55,.4],cs:'#ff9a6a',w:284,clue:'WHISPERS...',say:['A BIRTHDAY CAKE. THE CANDLES ARE STILL BURNING.','WHERE IS EVERYBODY?'],
 nb(x){snd('shade',x,{lp:1100,v:.5,r:1.5});if(Math.random()<.4)snd('giggle',x,{lp:700,v:.4,r:.8,dl:.5})},
 paint(p,X,rm){const a=X(rm.x0)+10,b=X(rm.x1)-10,C2=[[214,70,70],[232,178,60],[80,150,210],[110,180,90],[190,100,190]];for(let n=0;n<3;n++){const x0=a+(b-a)*n/3,x1=a+(b-a)*(n+1)/3;for(let i=0;i<=46;i++){const u=i/46,x=x0+(x1-x0)*u,y=20+Math.sin(u*Math.PI)*15;p.rect(x,y,2,1,[60,52,48]);if(i%6===3)for(let j=0;j<9;j++)p.rect(x-(9-j)/2,y+1+j,9-j,1,C2[(i/6+n|0)%5],{z:1.5,n:.05})}}
  const x=X(doorX(rm,140)),s='HAPPY BIRTHDAY';p.rect(x-66,52,132,18,[222,212,188],{z:1,n:.05,b:1});for(let i=0;i<s.length;i++)p.txt(s[i],x-55+i*8,56,C2[i%5],2)},
 gen(rm,C){C.p('ballo',50);C.p('sofa',86);C.p('ballo',186);C.p('ballo',224);
  usable(C,'cake',138,'MAKE A WISH',it=>{it.used=1;rm.ev.s=1;rm.ev.t=0;rm.lamp.on=false;rm.la=0;S.shade();tale('I WISH THIS WAS OVER.')},it=>{shadow(it.x,30);putProp('cake',it.x,FY-1,0,{off:it.used});if(!it.used)for(const k of [-1,1])light(it.x+k*3,FY-24,12,46,[1,.7,.32],1+.3*Math.sin(T*17+k),{dk:0,wr:.3})},{nr:20,ht:30});
  usable(C,'gft',206,'OPEN',it=>{it.used=1;S.open(it);prize(it.x,C.d,.5);tale('A GIFT CARD. GREAT. AND SOME CASH.')},it=>{shadow(it.x,24);putProp(it.used?'gift_o':'gifts',it.x,FY-1)})},
 go(rm,z){z('walk',112,{st:'down',wr:0,hat:null})},
 upd(rm,dt,e){if(e.s===1&&(e.t+=dt)>1.25){e.s=2;rm.lamp.on=true;S.fan();S.boing();S.horde();shake(6);banner('SURPRISE!','','#ffb0a0');SUBS.length=0;const n=zN(4,.2,8);
   for(let i=0;i<n;i++){let u=34+(i+.5)*((rm.w-80)/n);if(Math.abs(doorX(rm,u)-P.x)<24)u+=u>rm.w/2?-40:40;const x=doorX(rm,u),z=mkZ(i%4===2&&depth(cur.f)>3?'run':i===3&&depth(cur.f)>9?'brute':'walk',x,true);z.stun=.9;z.hat=hatOn('h_party');conf(x,FY-26,14);pop(x,FY-34,pick(['SURPRISE!','YAY!','HAPPY B-DAY!']),pick(['#ff9af0','#ffd24a','#7ad0ff']))}wakeR()}
  if(e.s===2)flat(e,'w',()=>{S.win();conf(doorX(rm,138),FY-20,30);drop('perk',doorX(rm,138),FY-22,{vx:0,vy:-150});prize(doorX(rm,138),depth(cur.f),.8);tale('BEST PARTY EVER. NOBODY CLEANS UP, THOUGH.')})},
});

// ---- THE FREEZER: a floor like glass, and they thaw one after another ----
SX('ice',{n:'THE FREEZER',c:[.5,.82,1],cs:'#8ad8ff',w:300,rug:0,pal:['BATH','tile'],clue:'ICE COLD',say:['SOMEBODY LEFT THE FREEZER OPEN.','THEY ARE FROZEN. FOR NOW.'],
 nb(x){snd('freeze',x,{lp:2200,v:.8})},
 paint(p,X,rm){const a=X(rm.x0)+2,b=X(rm.x1)-2;p.fn(a,9,b-a,WB-9,(x,y,k,i,j)=>{const v=nn(NC,x*1.7+40,y*1.7)*.7+nn(NF,x,y)*.3+Math.abs(j/(WB-9)-.45)*.42;if(v<.71)return false;const m=.8+.3*nn(NF,x+9,y);k[0]=172*m;k[1]=206*m;k[2]=224*m;k[3]=.8});
  for(let i=0;i<54;i++){const x=a+p.R()*(b-a),h=6+p.R()*p.R()*30|0,w=2+p.R()*4;for(let j=0;j<h;j++){const q=Math.max(1,Math.round(w*(1-j/h)));p.rect(x-q/2,9+j,q,1,[168,210,230],{z:3,n:.06})}}
  p.fn(a,WB+2,b-a,30,(x,y,k,i,j)=>{const v=nn(NC,x*1.1,y*2.4);if(v<.52)return false;k[0]=186;k[1]=208;k[2]=220;k[3]=0});p.rect(a,WB+1,b-a,32,[0,0,0],{a:0,f:FFL});
  for(let n=0;n<4;n++){const x=a+30+p.R()*(b-a-60),w=20+p.R()*22;for(let j=0;j<9;j++){const q=w*Math.sqrt(1-Math.pow(1-j/9,2));p.rect(x-q,WB-7+j,q*2,1,[206-j*4,222-j*3,232-j*2],{z:4-j*.3})}}},
 gen(rm,C){rm.slip=1;rm.tg=[];rm.ib=[];const n=zN(3,.12,5);for(let i=0;i<n;i++){const b={x:C.X(66+i*(150/Math.max(1,n-1))),ty:i===n-1&&C.d>5?'brute':i%2?'run':'walk',v:C.Rr()*12|0,hp:3,t:9+i*5.5,f:C.Rr()<.5};rm.ib.push(b);b.tg={x:b.x,y:FY,w:22,h:34,hit(q,x,y){b.hp--;S.freeze(b);for(let k=0;k<5;k++)PT.push({x,y,vx:rnd(-60,60),vy:rnd(-80,0),life:.6,c:'#c8ecff',s:ri(1,2),g:400});if(b.hp<=0)b.t=0}};rm.tg.push(b.tg)}
  rm.sm={x:C.X(238),n:0,t:0};C.i('chest',228);
  usable(C,'snow',238,'SHAKE HANDS',it=>{it.used=1;S.perk();pop(it.x,FY-36,'BRRR-AVO!','#c8ecff');prize(it.x,C.d,.6);drop('med',it.x,FY-20);drop('flare',it.x,FY-20);tale('IT GAVE ME ITS SCARF MONEY. THANKS, BIG GUY.')},null,{ht:36,nr:14})},
 go(rm,z){z('crawl',150,{st:'down',wr:12})},
 upd(rm,dt,e){for(const b of rm.ib){if(b.out)continue;b.t-=dt*(Math.abs(P.x-b.x)<26?1.8:1);if(b.t<2&&Math.random()<dt*6)PT.push({x:b.x+rnd(-9,9),y:FY-rnd(2,30),vx:0,vy:20,life:.6,c:'#c8ecff',s:1,g:260});if(b.t<=0){b.out=1;b.tg.off=1;S.glass(b);S.crack(b);shake(4);for(let k=0;k<26;k++)PT.push({x:b.x+rnd(-9,9),y:FY-rnd(0,32),vx:rnd(-90,90),vy:rnd(-130,10),life:rnd(.5,1.2),c:pick(['#e8f8ff','#a8dcf4','#7ab8dc']),s:ri(1,4),g:430,bnc:1});const z=mkZ(b.ty,b.x,true);z.stun=.7;z.sp*=.85;z.v=b.v;pop(b.x,FY-38,'!!','#8ad8ff');if(!e.th){e.th=1;tale('THEY ARE THAWING!')}}}
  // the snowman only moves while you look the other way
  const s=rm.sm,it=rm.inter.find(i=>i.k==='snow'),ad=Math.abs(s.x-P.x),see=(s.x-P.x)*P.face>0;s.t=see||ad<34?0:s.t+dt;if(s.t>.5&&s.n<5&&!it.used){s.t=-.6;s.n++;const o=s.x;s.x+=sgn(P.x-s.x)*Math.min(ad-28,46);snd('st2',s,{v:2});it.x=s.x;s.nw=1;for(let k=0;k<4;k++)PT.push({x:o+rnd(-6,6),y:FY,vx:0,vy:-10,life:.5,c:'#dff2ff',s:2})}if(see&&s.nw&&ad<110){s.nw=0;if(s.n===1)tale('WAS THAT SNOWMAN ALWAYS THERE?');else if(s.n===3)tale('STOP. DOING. THAT.')}
  if(Math.random()<dt*9)PT.push({x:rnd(W0,W1),y:CEIL+4,vx:rnd(-6,6),vy:rnd(10,20),life:4,c:'#dff2ff',s:1,a:.8});if(Math.random()<dt*2.2)PT.push({x:P.x+P.face*6,y:P.y-24,vx:P.face*12,vy:-5,life:.9,c:'#dff2ff',a:.3,s:3})},
 dr(rm){for(const b of rm.ib){if(b.out)continue;const j=b.t<2?Math.sin(T*50)*(2-b.t)*.5:0,X=sX(b.x+j),Y=sY(FY-1),z={type:b.ty,g:SG.gm&&SG.gm[b.ty]||GMX(b.ty)},[at,key]=zAt(z.g,b.v);shadow(b.x,26);put(at,key,GR[z.g].an.walk[0]+2,X,Y-3,b.f);put(PAT,0,PID.iceb,X,Y,0,{al:.66});light(b.x,FY-18,13,34,[.55,.85,1],.7,{dk:0,wr:.3});if(b.hp<3){for(let i=0;i<(3-b.hp)*7;i++)aR(X-14+hsh(i+b.x)*28,Y-12-hsh(i*3+b.x)*46,1,3+hsh(i*7)*7,'#f4fcff',.9)}}
  const s=rm.sm,it=rm.inter.find(i=>i.k==='snow');shadow(s.x,20);putProp('snowm',s.x,FY-1,P.x<s.x);light(rm.dc+rm.s*150,CEIL+10,16,150,[.55,.82,1],.8,{dk:0})},
});

// ---- THE MIRROR: you, a moment later, and not on your side ----
SX('mirror',{n:'THE OTHER YOU',c:[.72,.62,1],cs:'#b8a0ff',w:256,pal:['HOTEL','damask'],clue:'FOOTSTEPS... MINE?',say:['JUST A MIRROR.'],
 nb(x){S.step();snd('st1',x,{lp:900,v:1.4});snd('st1',x,{lp:900,v:1.2,dl:.32});snd('lurk',x,{lp:600,v:.4,dl:.7})},
 gen(rm,C){rm.mx=C.X(130);C.p('nstand',84);C.p('nstand',176);C.i('chest',194,{lk:1});C.l('cash',70,{v:8})},
 go(rm,z){for(let i=0;i<zN(1,.12,4);i++)z('walk',104+i*30,{st:'down',wr:8})},
 upd(rm,dt,e){const n=Math.abs(P.x-rm.mx)<22;if(!e.s){e.t=n?(e.t||0)+dt:Math.max(0,(e.t||0)-dt);const by=(P.x-rm.mx)*rm.s>17;if(e.t>1.5||by){e.s=1;e.t=0;e.x=by?rm.mx:P.x;e.f=by?rm.s:P.face;tale('WAIT.',by?'MY REFLECTION STAYED THERE.':'IT STOPPED COPYING ME.');S.lurk(rm.mx)}}
  else if(e.s===1&&(e.t+=dt)>1.5){e.s=2;e.t=0;e.f=sgn(P.x-e.x)||1;S.shade();snd('hbeat')}
  else if(e.s===2&&(e.t+=dt)>1){e.s=3;const x=rm.mx;S.glass(x);S.ambush(x);S.smash(x);shake(10);hitstop=.05;for(let i=0;i<44;i++)PT.push({x:x+rnd(-10,10),y:FY-rnd(8,46),vx:rnd(-130,130),vy:rnd(-150,10),life:rnd(.5,1.4),c:pick(['#e8f2ff','#9ab8d4','#ffffff']),s:ri(1,3),g:430,bnc:1});
   const d=depth(cur.f),z=mkZ('run',x,true,{pl:'me'});z.hp=z.mhp*=3.2+d*.1;z.stun=.5;z.cm=3;z.y=FY-8;z.vy=-90;z.kv=sgn(P.x-x)*70;e.z=z;pop(x,FY-46,'YOU','#c8b0ff');wakeR();tale('THAT IS ME. AND I LOOK TERRIBLE.');z.onK=q=>{const g=newGun();S.win();if(g)drop('gun',q.x,FY-20,{g,vx:0,vy:-160});else drop('mod',q.x,FY-20,{vx:0,vy:-160});prize(q.x,d);tale('SEVEN YEARS OF BAD LUCK. WORTH IT.');const c=room&&room.inter.find(i=>i.k==='chest');if(c){c.lk=0;c.free=1}}}},
 dr(rm){const e=rm.ev,m=rm.mx,X=sX(m),Y=sY(DBY+2.5);shadow(m,36,.8,DBY+3);putProp(e.s===3?'mirr_x':'mirr',m,DBY+2.5);if(e.s===3)return;for(const g of [ax,nx,ex]){g.save();g.beginPath();g.rect(X-24,Y-93,48,86);g.clip()}
  aR(X-24,Y-93,48,86,'#2a3440',.6);aR(X-24,Y-26,48,20,'#1a1512',.8);const s=e.s||0;if(s<1)drawMe(sX(P.x),Y-14,P.face<0,.86);else{const f=P.face,x=P.a,mv=P.mv;P.mv=0;P.a=e.f>0?(s===2?-.1:.5):Math.PI-(s===2?-.1:.5);drawMe(sX(clamp(e.x,m-9,m+9)),Y-14-(s===2?-Math.min(8,e.t*9):0),e.f<0,1);P.mv=mv;P.a=x;P.face=f;glowOn();const q=sX(clamp(e.x,m-9,m+9));eR(q+(e.f>0?1:-4),Y-14-52+(s===2?Math.min(8,e.t*9):0),2,1,'#c8a0ff',.9);eR(q+(e.f>0?4:-1),Y-14-52+(s===2?Math.min(8,e.t*9):0),2,1,'#c8a0ff',.9);glowOff()}
  for(let i=0;i<60;i+=2)aR(X-22+i*.3,Y-90+i,3,2,'#e8f4ff',.07);for(const g of [ax,nx,ex])g.restore();light(m,FY-26,11,52,[.72,.66,1],.8+(s?.5+.4*Math.sin(T*12):0),{dk:0,wr:.4})},
});

// ---- THE QUACK GALLERY: twenty seconds, two rails of tin ducks ----
SX('ducks',{n:'QUACK GALLERY',c:[1,.86,.4],cs:'#ffe06a',w:306,rug:0,clue:'QUACK. QUACK.',say:['A SHOOTING GALLERY? IN A FLAT?','STEP RIGHT UP, I GUESS.'],
 nb(x){snd('squeak',x,{lp:2600,v:1.4,r:.42});snd('squeak',x,{lp:2600,v:1.1,r:.4,dl:.22})},
 paint(p,X,rm){const a=X(Math.min(doorX(rm,84),doorX(rm,254))),w=340;p.rect(a,16,w,WB-46,[64,92,122],{n:.04});for(let i=0;i<6;i++){const x=a+20+p.R()*(w-60),y=24+p.R()*26;for(const [u,v,r] of [[0,0,9],[10,-4,11],[22,0,8]])for(let j=-r;j<=r;j++){const q=Math.sqrt(r*r-j*j);p.rect(x+u-q,y+v+j*.6,q*2,1,[206,214,214],{z:1,n:.03})}}
  for(let i=0;i<w;i+=22){p.rect(a+i,9,11,16,[172,52,46],{z:4,b:1});p.rect(a+i+11,9,11,16,[214,204,180],{z:4,b:1})}p.rect(a-4,9,5,WB-34,[120,82,46],{z:6,b:2});p.rect(a+w,9,5,WB-34,[120,82,46],{z:6,b:2})},
 gen(rm,C){rm.tg=[];rm.dk=[];for(let r=0;r<2;r++)for(let i=0;i<5;i++){const k={r,i,dn:0,g:0,x:0,y:0};k.tg={x:0,y:0,w:12,h:11,off:1,hit(){k.dn=1.9+Math.random();k.tg.off=1;const e=rm.ev,v=k.g?3:1;S.imm(k);S.combo(Math.min(8,e.h+1));e.h+=v;pop(k.x,k.y-10,k.g?'+3 GOLD!':pick(['+1','+1 QUACK']),k.g?'#ffd24a':'#fff');sparks(k.x,k.y-3,6);k.g=0}};rm.dk.push(k);rm.tg.push(k.tg)}
  usable(C,'booth',48,it=>it.n?'TRY AGAIN':'PLAY FREE',it=>{const e=rm.ev;it.n=(it.n|0)+1;e.on=1;e.t=20;e.h=0;e.sp=[15,9.5,5];it.used=1;S.fan();banner('20 SECONDS','SHOOT THE DUCKS','#ffe06a')},it=>{shadow(it.x,28);putProp('prize',it.x,FY-1);neon('QUACK',it.x,CEIL+17,'#ffd24a',[1,.8,.3],2);light(it.x,FY-24,14,50,[1,.8,.5],.8,{wr:.3})},{ht:28,nr:18})},
 go(rm,z){z('walk',228,{br:'still',hat:hatOn('h_shade'),lk:1});if(depth(cur.f)>2)z('walkB',212,{br:'still',lk:1})},
 ob(rm,e){return e.on?['DUCKS '+e.h+'   '+Math.ceil(e.t)+' S',e.t<5&&Math.sin(T*12)>0?'#fff':'#ffe06a']:null},
 upd(rm,dt,e){e.q=(e.q||0)+dt*(e.on?26:11);for(const k of rm.dk){const L=158,u=92+((e.q*(k.r?-1:1)+k.i*L/5)%L+L)%L;k.x=doorX(rm,u);k.y=FY-(k.r?60:39);if(k.dn>0){k.dn-=dt;if(k.dn<=0)k.g=e.on&&Math.random()<.22?1:0}k.f=(k.r?-1:1)*rm.s<0;const ed=Math.min(u-92,250-u);k.ed=clamp(ed/6,0,1);k.tg.x=k.x;k.tg.y=k.y+5;k.tg.off=k.dn>0||!e.on||k.ed<.5}
  if(!e.on)return;e.t-=dt;if(e.sp.length&&e.t<e.sp[0]){e.sp.shift();const n=1+(depth(cur.f)>7?1:0);for(let i=0;i<n;i++)roomSpawn(null,rm.far+rnd(-6,6))}
  if(e.t<=0){e.on=0;const x=rm.dc+rm.s*66,d=depth(cur.f),it=rm.inter.find(i=>i.k==='booth'),h=e.h;S.toast();if(h>=12){S.win();conf(x,FY-30,40);drop('perk',x,FY-24,{vx:0,vy:-150});prize(x,d,1.4);tale(h+' DUCKS! THE BIG PRIZE!')}else if(h>=6){S.win();big(x);tale(h+' DUCKS. NOT BAD AT ALL.')}else{pay(x,8+d);tale(h+' DUCKS. THE DUCKS ARE LAUGHING.');if(it.n<2)it.used=0}}},
 dr(rm){const a=sX(Math.min(doorX(rm,84),doorX(rm,254))),e=rm.ev;for(let r=1;r>=0;r--){for(const k of rm.dk){if(k.r!==r||k.ed<.2)continue;const h=k.dn>0?1-Math.min(1,(k.dn<.25?.25-k.dn:0)*4):0,b=Math.sin(T*3+k.i)*.8;if(h>.95)continue;putProp(k.g?'tduckg':'tduck',k.x,k.y+b+h*8,k.f);if(k.g)light(k.x,k.y,12,30,[1,.8,.3],1,{dk:0})}
   const y=sY(FY-(r?52:31));for(let i=0;i<340;i+=2){const q=Math.round(Math.sin(i*.16+(r?T*1.4:-T*1.2))*3);aR(a+i,y+q,2,15-q,r?'#2c5a80':'#3a74a0');aR(a+i,y+q,2,2,'#9ad0ea')}nR(a,y-3,340,18,0);aR(a,y+12,340,5,'#5a3c22');aR(a,y+12,340,1,'#96693c')}
  if(e.on)light(doorX(rm,170),CEIL+14,18,150,[1,.92,.7],1.5,{dy:1,co:.2,ci:.8,dk:0})},
});

// ---- ROOM 404: whoever made all this had to live somewhere ----
let DVC=null;
SX('dev',{n:'ROOM 404',c:[.45,1,.62],cs:'#6aff9a',w:244,dark:1,pal:['OFFICES','panel'],clue:'TYPING...',nt:.9,say:['A COMPUTER. AND IT SHOWS... ME?'],
 nb(x){for(let i=0;i<4;i++)snd('click',x,{lp:2400,v:1.6,dl:i*rnd(.08,.16)})},
 paint(p,X,rm){const x=X(doorX(rm,84));p.rect(x-44,40,88,56,[196,200,196],{z:3,b:2,n:.03});p.rect(x-41,43,82,50,[226,230,226],{z:1,n:.03});p.txt('TO DO',x-37,47,[60,70,90],1);['MORE ZOMBIES','MORE ZOMBIES','FIX DOOR '+(rm.d.num||''),'SLEEP'].forEach((s,i)=>{p.rect(x-37,57+i*9,4,4,[90,100,110]);p.rect(x-36,58+i*9,2,2,[226,230,226]);p.txt(s,x-30,56+i*9,i<2?[176,60,50]:[60,70,90],1);})},
 gen(rm,C){C.p('locker',42);C.p('shelf',192);
  usable(C,'pc',148,it=>it.n?'PRESS IT AGAIN':'PRESS ENTER',it=>{const e=rm.ev;it.n=(it.n|0)+1;S.blip();S.click();if(it.n===1){run.tny=cur.f-1;for(const z of Z)tinyZ(z);for(const z of Z)conf(z.x,FY-12,5);S.boing();banner('ZOMBIES.SIZE = 0.5','CHEAT ACTIVATED','#6aff9a');tale('THIS STOREY AND THE NEXT. HA. HA HA.');wakeR()}
   else if(it.n===2){S.cash();pay(it.x,30+C.d*2.4);tale('MONEY += 100. WHY DID NOBODY TELL ME?')}else{it.used=1;S.crack(it);S.squeak();banner('5 BUGS FOUND','','#ff8a6a',1);for(let i=0;i<5+(C.d/5|0);i++){const z=mkZ('rat',it.x+rnd(-12,12),true);z.y=FY-rnd(10,26);z.vy=-90;z.cool=.5}drop('mod',it.x,FY-24,{vx:0,vy:-150})}},it=>{shadow(it.x,34);putProp('devd',it.x,FY-1)},{ht:34,nr:20})},
 go(rm,z){const n=zN(3,.15,6);for(let i=0;i<n;i++)z(i===2?'run':'walk',58+i*(130/n)+(i%2)*6,{st:'down',wr:i>1?14:0})},
 dr(rm){const it=rm.inter.find(i=>i.k==='pc'),X=sX(it.x)-25,Y=sY(FY-1)-60;eR(X,Y,42,25,'#0c1a14');if(DVC){ex.globalAlpha=.92;ex.drawImage(DVC,X,Y);ex.globalAlpha=1}for(let j=0;j<25;j+=2)eR(X,Y+j,42,1,'#000',.25);if(it.used)eR(X,Y,42,25,'#1a3aff',.55);light(it.x-1,FY-24,13,74,it.used?[.35,.5,1]:[.5,1,.7],1.5+.12*Math.sin(T*31),{dk:0,wr:.35})},
 fr(rm){if(!DVC)DVC=mk(42,25);const g=DVC.getContext('2d'),w=230,x=clamp(sX(P.x)-w/2,0,GW-w);g.imageSmoothingEnabled=true;g.fillStyle='#000';g.fillRect(0,0,42,25);g.globalAlpha=.95;g.drawImage(ax.canvas,x,60,w,137,0,0,42,25);g.globalAlpha=1;g.fillStyle='#7aff9a';g.fillRect(1,1,9,1);g.fillRect(1,3,6,1)},
});

// ---- DINNER IS SERVED ----
SX('dinner',{n:'FAMILY DINNER',c:[1,.66,.34],cs:'#ffb060',w:286,pal:['HOMEC','stripe'],clue:'SMELLS LIKE SOUP',say:['THEY ARE HAVING DINNER.','THERE IS A PLATE WITH MY NAME ON IT.'],
 nb(x){snd('cash',x,{lp:1500,v:.7,r:.7});snd('groan',x,{lp:420,v:.4,dl:.4})},
 gen(rm,C){rm.tx=C.X(132);rm.art=[{x:C.X(132),k:'paint'}];C.p('plant',52);C.p('shelf',206);C.i('chest',228);
  usable(C,'soup',108,'EAT THE SOUP',it=>{it.used=1;const e=rm.ev;if(e.mad){pop(P.x,P.y-34,'COLD.','#c8b89a');heal(8);return}heal(22);S.heal();e.ok=1;pop(P.x,P.y-36,'INFECTION -22%','#7ae07a');Z.forEach((z,i)=>{if(!z.dead)pop(z.x,FY-40-(i%2)*7,pick(['MMM.','GOOD, HUH?','MORE?']),'#ffd8a0')});tale('NOT BAD. NOT BAD AT ALL.','THEY SEEM NICE. BEST NOT TO TOUCH ANYTHING.')},null,{ht:36,nr:17});
  usable(C,'silv',156,'TAKE THE SILVER',it=>{it.used=1;const e=rm.ev;e.mad=1;S.cash();S.crack(it);prize(it.x,C.d,1.6);for(const z of Z)if(!z.dead)pop(z.x,FY-40,pick(['RUDE!','HEY!','OUR FORKS!']),'#ff6a4a');wakeR();shake(4);tale('SORRY. TIMES ARE HARD.')},null,{ht:36,nr:17})},
 go(rm,z){const d=depth(cur.f),n=zN(4,.1,6),L=[['walk'],['walkB'],[d>8?'brute':'walk'],['walkB'],['run'],['walk']];for(let i=0;i<n;i++)z(L[i][0],100+i*(66/(n-1)),{br:'still',lk:1,oy:-3,sit:9,hat:i===0?hatOn('h_chef'):null,wkf(z){z.sit=0;z.kv=sgn(P.x-z.x)*30}})},
 upd(rm,dt,e){if(!e.mad&&Z.some(z=>!z.dead&&z.st!=='idle')){e.mad=1;wakeR();tale('DINNER IS OVER.')}if(!e.mad&&Math.random()<dt*.5){const l=Z.filter(z=>!z.dead&&z.br==='still');if(l.length)pop(pick(l).x,FY-40,pick(['SLURP','MUNCH','PASS THE SALT']),'#c8b090')}},
 fr(rm){const x=rm.tx;putProp('dtab',x,FY+3);for(const k of [-20,18])light(x+k,FY-30,15,58,[1,.7,.34],1.1+.25*Math.sin(T*15+k),{dk:0,wr:.3});if(Math.random()<.12)PT.push({x:x-3+rnd(-3,3),y:FY-26,vx:0,vy:-9,life:1.1,c:'#e8e0d0',a:.25,s:2})},
});

// ---- THE SHELTER: somebody was ready for everything, and strung a wire for you ----
SX('bunker',{n:'SHELTER 13',c:[1,.36,.24],cs:'#ff6a4a',w:306,rug:0,pal:['OFFICES','panel'],clue:'A STEEL CLICK',say:['TINS UP TO THE CEILING. THIS ONE WAS READY.','WATCH YOUR FEET.'],
 nb(x){snd('ank',x,{lp:1100,v:.8});snd('bar',x,{lp:700,v:.4,dl:.5})},
 paint(p,X,rm){const x=X(doorX(rm,146));p.txt('SHELTER 13',x,30,[196,186,150],3,.62,1,.12);p.txt('NO VISITORS',x,50,[186,70,52],2,.6,1,.14);const a=X(rm.x0)+2,b=X(rm.x1)-2;p.fn(a,WB-9,b-a,7,(u,v,k,i,j)=>{const q=(i+j)%22<11;k[0]=q?188:26;k[1]=q?150:25;k[2]=q?48:26;k[3]=1})},
 gen(rm,C){rm.red=1;rm.wx=C.X(66);C.p('bunk',108);C.p('bunk',150);
  usable(C,'prep',196,'TAKE SUPPLIES',it=>{it.used=1;const d=C.d;S.open(it);refill(.5);P.fl=Math.min(6,P.fl+2);S.pick();pop(it.x,FY-46,'AMMO FOR EVERY GUN','#d8c070');drop('vest',it.x,FY-24,{vx:-rm.s*26,vy:-150});drop('axe',it.x,FY-24,{n:1,vx:rm.s*22,vy:-150});loud(.12);tale('BEANS. BULLETS. BANDAGES.','HE THOUGHT OF EVERYTHING. EXCEPT NEIGHBOURS.')},it=>{shadow(it.x,34);putProp('preps',it.x,DBY+2.5);if(!it.used)light(it.x,FY-28,12,44,[1,.8,.5],.8+.2*Math.sin(T*3),{dk:0,wr:.3})},{ht:46,nr:18});C.i('chest',238,{free:1})},
 go(rm,z){const n=zN(3,.15,6);for(let i=0;i<n;i++)z(i===2?'run':'walk',92+i*(84/n),{st:'down',wr:9});z('haz',222,{br:'still',lk:0})},
 upd(rm,dt,e){if(!e.w&&P.onG&&Math.abs(P.x-rm.wx)<4&&Math.abs(P.vx)>5){e.w=.5;S.click();S.crank(rm.wx);pop(rm.wx,FY-20,'CLICK.','#ff6a4a');tale('OH. A WIRE.')}
  if(e.w>0&&(e.w-=dt)<=0){e.w=-1;explode(rm.wx,FY-8,12,34);if(Math.abs(P.x-rm.wx)<30)hurtP(16,sgn(P.x-rm.wx)||1);wakeR();burnMark(rm.wx)}
  if(!e.w&&!e.j&&(P.x-rm.wx)*rm.s>12){e.j=1;pop(P.x,P.y-40,'NICE JUMP','#c3d64a');pay(P.x,10+depth(cur.f))}},
 dr(rm){const e=rm.ev;if(!e.w){const X=sX(rm.wx),Y=sY(FY)-13;aR(X-15,Y,2,16,'#6a6e74');aR(X+13,Y+3,2,16,'#6a6e74');for(let i=-13;i<13;i++)aR(X+i,Y+4+Math.round((i+13)*.11),1,1,'#c8ccd4');const g=Math.sin(T*2.4);if(g>.3){glowOn();eR(X-12+((T*20)%24),Y+4,3,1,'#fff',.9);glowOff()}eR(X-15,Y,2,2,'#ff3a2a');light(rm.wx,FY-8,8,20,REDL,.5+.3*g,{dk:0})}},
});

// ---- THE LAST PIZZA: still warm. Everybody in the building can smell it ----
SX('pizza',{n:'THE LAST PIZZA',c:[1,.6,.3],cs:'#ff9a4a',w:256,rug:0,pal:['HOMEB','stripe'],clue:'SMELLS LIKE PIZZA',say:['IS THAT... PIZZA?','IT IS STILL WARM. HOW IS IT STILL WARM?'],
 nb(x){snd('fizz',x,{lp:1500,v:1.2})},
 gen(rm,C){C.p('scoot',56);C.i('search',192,{kind:'fridge'});C.p('table',108);
  usable(C,'pizz',146,it=>'EAT SLICE '+((it.n|0)+1)+' / 3',it=>{const d=C.d;it.n=(it.n|0)+1;heal(9);S.heal();pop(P.x,P.y-36,'INFECTION -9%','#7ae07a');loud(.05);const n=it.n+(d>7?1:0);rm.ev.q=(rm.ev.q|0)+n;rm.ev.t=1;wakeR();tale(['MMM. EXTRA CHEESE.','SOMETHING IS SNIFFING AT THE DOOR.','WORTH IT.'][it.n-1]);if(it.n>=3){it.used=1;S.win();drop('perk',it.x,FY-20,{vx:0,vy:-150})}},it=>{shadow(it.x,16);putProp('pizza',it.x,FY-1);if(!it.used){light(it.x,FY-16,12,46,[1,.72,.36],1.1,{dk:0,wr:.3});for(let k=0;k<3;k++)for(let i=0;i<16;i++){const u=(T*.35+k/3+i*.012)%1;aR(sX(it.x)-rm.s*u*90+Math.sin(u*14+k*2)*4,sY(FY-20)-k*7-u*26+Math.sin(u*9+T)*3,2,1,'#ffd8a0',.3*(1-u))}}},{ht:28,nr:18})},
 go(rm,z){z('run',86,{br:'still',lk:1});for(let i=0;i<zN(1,.12,4);i++)z('walk',120+i*24,{st:'down',wr:9})},
 upd(rm,dt,e){if(e.q>0&&(e.t-=dt)<=0){e.t=rnd(.9,1.6);e.q--;const z=roomSpawn(null,rm.dc);pop(z.x,FY-36,pick(['SNIFF','PIZZA?','MINE!']),'#ff9a4a')}},
 dr(rm){neon('PIZZA',doorX(rm,146),CEIL+18,'#ff7a3a',[1,.42,.2],2)},
});

// ---- THE MUSEUM: three beams, one duck ----
SX('laser',{n:'PRIVATE MUSEUM',c:[1,.25,.2],cs:'#ff4a3a',w:312,rug:0,pal:['HOTEL','damask'],clue:'A LOW HUM',say:['A GOLDEN DUCK. AND SOMEBODY REALLY LOVED IT.','DO NOT TOUCH THE BEAMS.'],
 nb(x){snd('zap',x,{lp:900,v:.5,r:.5});snd('imm',x,{lp:1500,v:.5,dl:.3})},
 gen(rm,C){rm.art=[96,140,186].map(u=>({x:C.X(u),k:'paint'}));rm.lz=[80,118,156].map((u,i)=>({x:C.X(u),p:i*.8,on:1}));if(C.d>9)rm.lz.push({x:C.X(190),p:2.6,on:1});
  usable(C,'duck',232,'TAKE THE DUCK',it=>{it.used=1;const e=rm.ev,d=C.d,cl=!e.al;S.win();prize(it.x,d,1.6);conf(it.x,FY-26,16);if(cl){drop('perk',it.x,FY-26,{vx:-rm.s*30,vy:-160});tale('SMOOTH. LIKE IN THE MOVIES.','...WHY IS THE PEDESTAL CLICKING?')}e.cl=cl;e.pk=1.6},it=>{shadow(it.x,20);putProp(it.used?'pedes_o':'pedes',it.x,FY-1);light(it.x,CEIL+8,13,96,[1,.9,.6],2,{dy:1,co:.86,ci:.97,k:.3,dk:0});if(!it.used)light(it.x,FY-24,12,34,[1,.84,.3],1,{dk:0,wr:.3})},{ht:34,nr:17});
  C.p('nstand',256)},
 go(rm,z){const n=zN(2,.1,4);for(let i=0;i<n;i++)z(i===1&&depth(cur.f)>4?'run':'walk',204-i*48+(i>1?-14:0),{fk:1})},
 ob(rm,e){return e.al?null:['DONT TOUCH THE BEAMS','#ff8a7a']},
 upd(rm,dt,e){e.t=(e.t||0)+dt;for(const l of rm.lz){const w=(e.t+l.p)%2.3,o=l.on;l.on=e.al?1:w<1.3;l.wn=!e.al&&w>2.02;if(l.on&&!o&&Math.abs(l.x-P.x)<90)snd('zap',l,{v:.35,r:1.4});if(!e.al&&l.on&&Math.abs(P.x-l.x)<3.4&&!P.dead)e.go=1}
  if(e.pk>0&&(e.pk-=dt)<=0&&!e.al)e.go=1;if(e.go&&!e.al){e.al=1;rm.red=1;S.alarm();shake(4);e.q=zN(e.cl?3:5,.26,11);e.w=.8;e.n=0;banner('ALARM!','','#ff4a3a',1);wakeR()}
  if(e.al){e.w-=dt;if(e.w<=0&&e.q>0&&aliveN()<5+depth(cur.f)*.15){e.w=rnd(.45,1);e.q--;const z=roomSpawn(null,Math.random()<.6?rm.dc:null);z.cm=.7}if(((e.n+=dt)%2.4)<dt&&(e.q>0||aliveN()))S.alarm();if(e.q<=0)flat(e,'w2',()=>{rm.red=0;S.win();big(P.x);tale('CLOSING TIME.')})}},
 dr(rm){for(const l of rm.lz){const X=sX(l.x),y0=sY(CEIL)+4,y1=sY(FY)+6;aR(X-5,y0-4,10,7,'#3a3d44');aR(X-5,y1,10,4,'#3a3d44');if(l.on||l.wn&&Math.sin(T*50)>0){eR(X-1,y0+2,2,y1-y0,'#ff5a4a',l.on?.95:.3);eR(X-3,y0+2,6,y1-y0,'#ff2a1a',l.on?.28:.08);if(l.on)for(const y of [20,48,76])light(l.x,y,10,30,[1,.18,.12],.9,{dk:0,wr:.3})}}},
});

// ---- THE GARDEN: they stand very still. Until you look the other way ----
BR.gnm=(z,dt,dx,adx)=>{if(z.st!=='idle'){z.br='mel';return false}halt(z,dt);const e=room&&room.ev;if(!P.dead&&(z.x-P.x)*P.face<0&&adx>15&&adx<110){z.gt=(z.gt||0)+dt;if(z.gt>1.1+z.gr0){wake(z);z.cool=.3;S.giggle(z);if(e&&!e.g){e.g=1;tale('DID THAT GNOME JUST GIGGLE?')}}}return true};
SX('gnome',{n:'THE GNOME GARDEN',c:[.55,1,.4],cs:'#9aff6a',w:304,rug:0,clue:'TINY FOOTSTEPS',say:['A GARDEN. IN A FLAT.','SO MANY GNOMES. DONT TURN YOUR BACK ON THEM.'],
 nb(x){snd('giggle',x,{lp:1400,v:.5,r:1.35});for(let i=0;i<4;i++)snd('st0',x,{lp:1600,v:1,r:1.6,dl:.4+i*.09})},
 paint(p,X,rm){const a=X(rm.x0)+2,b=X(rm.x1)-2;p.fn(a,9,b-a,WB-73,(x,y,k,i,j)=>{const m=.94+.1*nn(NC,x,y),q=j/(WB-73);if(nn(NVV,x*1.3+9,y)>.9)return false;k[0]=(96+q*70)*m;k[1]=(142+q*46)*m;k[2]=(176+q*8)*m;k[3]=.4});
  for(let i=0;i<5;i++){const x=a+30+p.R()*(b-a-60),y=22+p.R()*30;for(const [u,v,r] of [[0,0,8],[10,-4,10],[21,0,7]])for(let j=-r;j<=r;j++){const q=Math.sqrt(r*r-j*j);p.rect(x+u-q,y+v+j*.6,q*2,1,[206,212,204],{z:1,n:.03})}}
  {const x=X(doorX(rm,214)),y=30;for(let j=-13;j<=13;j++){const q=Math.sqrt(169-j*j);p.rect(x-q,y+j,q*2,1,[232,196,92],{z:1.4,n:.04})}for(let i=0;i<12;i++){const c=Math.cos(i*.524),s=Math.sin(i*.524);for(let k=17;k<24;k++)p.rect(x+c*k,y+s*k,2,2,[224,178,76],{z:1})}p.rect(x-5,y-3,2,3,[90,60,40]);p.rect(x+3,y-3,2,3,[90,60,40]);p.rect(x-4,y+4,8,1,[90,60,40])}
  p.fn(a,WB-4,b-a,36,(x,y,k,i,j)=>{const v=nn(NF,x*1.3,y*.7),m=.6+.7*v;if(j<4&&v<.5)return false;k[0]=62*m;k[1]=112*m;k[2]=44*m;k[3]=j<4?3:0});p.rect(a,WB+1,b-a,32,[0,0,0],{a:0,f:FFL});for(let i=0;i<70;i++)p.rect(a+p.R()*(b-a),WB+2+p.R()*26,2,2,[[220,200,80],[214,110,130],[220,220,210]][i%3],{f:FFL})},
 gen(rm,C){for(const [k,u] of [['gnome',58],['gnomeb',104],['gnome',150],['gnomeb',190]])C.p(k,u);rm.fz=[72,118,164,208].map(u=>C.X(u));
  usable(C,'ggold',238,'TAKE THE GNOME',it=>{it.used=1;S.win();prize(it.x,C.d,1.2);drop('mod',it.x,FY-18,{vx:-rm.s*24,vy:-150});for(const z of Z)if(!z.dead){wake(z);z.cool=.4}S.giggle(it);S.horde();shake(4);tale('THE GNOMES DID NOT LIKE THAT.')},it=>{shadow(it.x,9);if(!it.used){putProp('gnomeg',it.x,FY-1);light(it.x,FY-10,12,40,[1,.84,.3],1.2+.3*Math.sin(T*3),{dk:0,wr:.3})}},{ht:24,nr:16})},
 go(rm,z){const n=zN(5,.24,11);for(let i=0;i<n;i++){const q=tinyZ(z(i%3===1?'run':'walk',46+i*(176/n)+(i%2)*7,{br:'gnm',hat:hatOn('h_gnome'),cm:.6,gr0:Math.random()*1.5}));q.hp=q.mhp*=.8}},
 fr(rm){for(const x of rm.fz){putProp('lawn',x,FY+4)}},
});

// ---- THE AQUARIUM: they only watch the fish. The fish watch something bigger ----
const FISHC=[['#ff9a3a','#ffe0a0'],['#5ad0ff','#d0f4ff'],['#ffd84a','#fff4b0'],['#ff6a8a','#ffd0dc'],['#9aff8a','#e4ffd8']];
const fishy=(X,Y,d,i,k=1)=>{const [a,b]=FISHC[i%5],w=Math.sin(T*9+i*2)>0?1:0;for(const [f,m] of [[aR,1],[eR,.42*k]]){f(X-3,Y-1,7,3,a,m);f(X-2,Y-2,5,5,a,m);f(X-d*5-(d<0?-0:1),Y-2+w,2,5-w*2,a,m);f(X-1,Y,3,1,b,m)}aR(X+d*2,Y-1,1,1,'#101010')};
SX('aqua',{n:'THE AQUARIUM',c:[.3,.7,1],cs:'#5ac0ff',w:296,dark:1,rug:0,pal:['HOMED','damask'],clue:'BUBBLES...',say:['THEY ARE JUST... WATCHING THE FISH.','THAT GLASS LOOKS OLD.'],
 nb(x){for(let i=0;i<3;i++)snd('drip',x,{lp:1600,v:1.4,dl:i*.22})},
 paint(p,X,rm){const c=X(doorX(rm,132));rm.tk=[c-122,24,244,100];p.rect(c-128,18,256,112,[42,46,52],{z:6,b:3,t:NHH,ta:.2});p.rect(c-122,24,244,100,[16,44,66],{z:-2,n:.03});p.rect(c-128,130,256,WB-132,[58,40,30],{z:5,b:2,t:NVV,ta:.3});for(let i=0;i<4;i++)p.rect(c-120+i*62,136,54,WB-144,[70,50,36],{z:6,b:2,t:NVV,ta:.3})},
 gen(rm,C){const cx=C.X(132);rm.ac=cx;rm.fsh=[...Array(9)].map((_,i)=>({x:C.Rr()*224,y:12+C.Rr()*70,v:9+C.Rr()*16,d:C.Rr()<.5?-1:1,i}));rm.tg=[{x:cx,y:62,w:120,h:49,n:5,hit(q,x,y){const e=rm.ev;q.n--;S.crack(x);(e.ck||(e.ck=[])).push([x-cx,y]);PT.push({x,y,vx:0,vy:30,life:.7,c:'#9ad8ff',s:2,g:300});if(q.n<=0){q.off=1;e.b=.01}}}];C.p('plant',46);C.l('cash',60,{v:8})},
 go(rm,z){const n=zN(4,.15,7);for(let i=0;i<n;i++)z(i===3?'run':'walk',84+i*(104/n),{br:'still',lk:0,oy:-2,face:i%2?1:-1})},
 upd(rm,dt,e){for(const f of rm.fsh){f.x+=f.v*f.d*dt;if(f.x<6)f.d=1;if(f.x>232)f.d=-1}
  if(e.b===.01){e.b=1;const cx=rm.ac;S.glass(cx);S.smash(cx);S.burst(cx);S.horde();shake(13);hitstop=.06;for(let i=0;i<120;i++)PT.push({x:cx+rnd(-60,60),y:rnd(14,60),vx:rnd(-170,170),vy:rnd(-90,120),life:rnd(.5,1.5),c:pick(['#6ac0f0','#a8dcff','#e8f8ff','#3a88c0']),s:ri(1,4),g:460,bnc:1});
   for(const z of Z){if(z.dead)continue;wake(z);z.stun=1.3;z.kv=sgn(z.x-cx||1)*170;z.hp-=2.5;pop(z.x,FY-34,'SPLASH','#a8dcff')}P.kx=sgn(P.x-cx||1)*150;P.vy=-90;P.onG=false;
   const d=depth(cur.f),z=mkZ(d>2?'haz':'brute',cx,true);z.y=52;z.vy=-60;z.stun=.4;z.hp=z.mhp*=1.4;z.cm=2;pop(cx,30,'!!','#5ac0ff');rm.inter.push({k:'chest',x:cx,free:1,used:0});tale('THERE WAS A DIVER IN THERE!','AND A TREASURE CHEST. OF COURSE THERE WAS.')}
  if(e.b)for(const f of rm.fsh)f.fl=(f.fl||0)+dt},
 dr(rm){const e=rm.ev,o=PX(rm.x0-8),t=rm.tk;if(!t)return;const X0=t[0]+o-OX,Y0=t[1],W=t[2],H=t[3];if(e.b){aR(X0,Y0,W,H,'#0a0e12');eR(X0,Y0+H-9,W,9,'#2a78b0',.5);aR(X0,Y0+H-9,W,9,'#2a6a94');for(let i=0;i<40;i++){const a=hsh(i),b=hsh(i*3);aR(X0+a*W,b<.5?Y0:Y0+H-9-b*12,2+a*4,3+b*9,'#a8c8d8',.8)}
   for(const f of rm.fsh){const x=rm.ac+(f.x-119)/RS*1.1,h=Math.abs(Math.sin((f.fl||0)*7+f.i))*7*Math.max(0,1-(f.fl||0)/9);fishy(sX(x),sY(FY+1)-h,f.d,f.i,.3)}return}
  // the big one glides past behind the others
  ex.save();ax.save();for(const g of [ax,ex]){g.beginPath();g.rect(X0,Y0,W,H);g.clip()}eR(X0,Y0,W,H,'#123c5c',.55);for(let i=0;i<W;i+=3)eR(X0+i,Y0+2+Math.sin(i*.12+T*2)*1.5,3,2,'#bfeaff',.5);
  const u=((T*.05)%1)*2-.5,bx=X0+u*W,by=Y0+44+Math.sin(T*.6)*8;for(let i=-46;i<46;i++){const h=Math.max(0,15*Math.sqrt(1-i*i/2116)*(i<0?.86+i/150:1));eR(bx+i,by-h,1,h*2,'#04101a',.88);aR(bx+i,by-h,1,h*2,'#04101a',.9)}for(let i=0;i<20;i++){const h=3+i*.7;eR(bx-46-i,by-h+Math.sin(T*3)*3,1,h*2,'#04101a',.85)}eR(bx+32,by-4,3,3,'#ffe06a',.95);
  for(let k=0;k<9;k++){const x=X0+14+k*27;for(let j=0;j<26+k%3*9;j++)eR(x+Math.sin(T*1.4+j*.16+k)*(j*.12),Y0+H-j,2,1,k%2?'#2a8a5a':'#3aa870',.6)}for(const f of rm.fsh)fishy(X0+f.x,Y0+f.y+Math.sin(T*2+f.i)*2,f.d,f.i);
  put(PAT,0,PID.chest,X0+W/2,Y0+H+2,0);for(let i=0;i<14;i++){const q=(T*.35+hsh(i))%1;eR(X0+W/2-6+hsh(i*3)*(i<5?12:W-20)-(i<5?0:W/2-10),Y0+H-q*H,2,2,'#cfeeff',.6*(1-q))}
  for(const c of e.ck||[]){const x=sX(rm.ac+c[0]),y=sY(c[1]);for(let a=0;a<7;a++)for(let k=0;k<5+hsh(a+c[0])*16;k++)eR(x+Math.cos(a*.9+c[0])*k,y+Math.sin(a*.9+c[0])*k,1,1,'#e8f8ff',.9)}ex.restore();ax.restore();
  for(let i=0;i<3;i++)light(rm.ac-42+i*42,30,16,92,[.26,.62,1],1.15+.2*Math.sin(T*1.7+i*2),{dk:0,wr:.25})},
});

// ---- THE CLEANER: a robot, a burning torch and some tape ----
SX('robo',{n:'THE CLEANER',c:[1,.7,.28],cs:'#ffc04a',w:286,rug:0,pal:['HOMEB','stripe'],clue:'A MOTOR HUMS',say:['WHO TAPES A TORCH TO A ROBOT?','SOMEBODY SMART.'],
 nb(x){snd('elev',x,{lp:900,v:.22,r:2.4})},
 gen(rm,C){rm.rb={x:C.X(150),d:-rm.s,t:0,h:0};C.p('sockp',74);C.p('yduck',112);C.p('sofa',188);C.p('lampf',232);C.l('cash',90,{v:7});C.l('cash',170,{v:7});
  usable(C,'rob',150,'CATCH IT',it=>{it.used=1;const b=rm.rb;b.off=1;S.pdown();S.pick();prize(b.x,C.d,1.3);drop('flare',b.x,FY-14);drop('flare',b.x,FY-14);drop('mod',b.x,FY-14,{vx:0,vy:-150});pop(b.x,FY-24,'BEEP... BOOP.','#ffc04a');tale('IT ATE EVERY COIN IN THE HOUSE.','GOOD ROBOT. SLEEP NOW.')},null,{ht:24,nr:15})},
 go(rm,z){const n=zN(4,.2,9);for(let i=0;i<n;i++)z(i%4===3?'run':i===2&&depth(cur.f)>8?'brute':'walk',70+i*(150/n),{wan:7})},
 upd(rm,dt,e){const b=rm.rb,it=rm.inter.find(i=>i.k==='rob');if(b.off)return;b.t+=dt;b.h-=dt;b.x+=b.d*(b.h>0?20:58)*dt;if(b.x<W0+10){b.d=1;S.thk(b)}if(b.x>W1-10){b.d=-1;S.thk(b)}it.x=b.x;
  e.m=(e.m||0)-dt;if(e.m<=0){e.m=1.2;snd('elev',b,{v:.16,r:2.6})}
  for(const z of Z){if(z.dead||z.t.boss||z.y<FY-3||Math.abs(z.x-b.x)>z.t.w/2+5||(z.rbT||0)>T)continue;z.rbT=T+1.3;b.h=.25;wake(z);z.burn=Math.max(z.burn,2.4);z.stun=Math.max(z.stun,.7);z.kv=b.d*60;S.boing();S.flare(z);pop(z.x,z.y-z.h-6,pick(['BONK!','EXCUSE ME','CLEANING']),'#ffc04a');if(!e.f){e.f=1;tale('I LIKE THIS ROBOT.')}}},
 dr(rm){const b=rm.rb,Y=b.off?0:Math.sin(b.t*30)*.3;shadow(b.x,14);putProp('robov',b.x,FY-.5+Y,b.d<0);const X=sX(b.x),y=sY(FY)-13;aR(X-1,y-14,3,15,'#7a5434');aR(X-2,y-3,5,2,'#c8c4b8');if(!b.off){glowOn();flames(X,y-13,5,15,b.t,1,eR);glowOff();light(b.x,FY-16,14,86,[1,.6,.22],2.1+.3*Math.sin(T*23),{dk:0,wr:.3});if(Math.random()<.3)PT.push({x:b.x+rnd(-1,1),y:FY-15,vx:-b.d*14,vy:rnd(-30,-10),life:.5,c:'#ffb050',s:1,add:1})}},
});

// ---- OCCUPIED: there is a queue, and there are rules ----
SX('toilet',{n:'OCCUPIED',c:[.6,1,.9],cs:'#8affe0',w:292,rug:0,pal:['BATH','tile'],clue:'SOMEBODY HUMS',nt:1.9,say:['ARE THEY... STANDING IN LINE?','I THINK THEY ARE STANDING IN LINE.'],
 nb(x){[0,3,7,5,3].forEach((n,i)=>snd('str',x,{lp:800,v:.5,r:semi(n+[0,2,5][Math.floor(T/2)%3]),dl:i*.26}))},
 paint(p,X,rm){const x=X(doorX(rm,206));p.rect(x-34,34,68,20,[190,196,190],{z:1.5,b:1});p.txt('ONE AT A TIME',x,37,[150,50,42],1,1,1);p.txt('THANK YOU',x,45,[70,80,90],1,1,1)},
 gen(rm,C){C.p('bath',56);
  usable(C,'wc',212,it=>['KNOCK','KNOCK AGAIN','KNOCK HARDER'][it.n|0],it=>{const e=rm.ev,d=C.d;it.n=(it.n|0)+1;S.knock(it);const q=Z.filter(z=>!z.dead&&z.br==='still');
   if(it.n===1){e.v=1;tale('"DO YOU MIND?!"')}else if(it.n===2){tale('"I SAID, IT IS OCCUPIED!"');for(const z of q){z.lk=1;pop(z.x,FY-34,pick(['HEY!','THERE IS A LINE!','NO CUTTING!']),'#ffb04a')}S.groan()}
   else{it.used=1;S.creak(it);S.valve();e.o=1;shake(3);drop('med',it.x,FY-18,{vx:-rm.s*40,vy:-150});drop('med',it.x,FY-18,{vx:-rm.s*20,vy:-170});prize(it.x,d,1.1);if(d>4)drop('perk',it.x,FY-20,{vx:-rm.s*8,vy:-150});tale('NOBODY IN THERE.','THEN WHO... WAS HUMMING?');e.w=.8}},it=>{shadow(it.x,30);putProp(it.used?'cubi_o':'cubi',it.x,DBY+2.5);if(!it.used&&rm.ev.v)light(it.x,FY-20,8,30,REDL,.5,{dk:0});if(it.used){putProp('yduck',it.x+rm.s*10,FY-1);light(it.x,FY-24,10,40,[.6,1,.9],.9,{dk:0})}},{ht:52,nr:20})},
 go(rm,z){const n=zN(4,.13,8);for(let i=0;i<n;i++)z(i===2&&depth(cur.f)>7?'brute':i%4===3?'run':'walk',188-i*Math.min(20,120/n),{br:'still',lk:0,face:rm.s})},
 upd(rm,dt,e){if(e.w>0&&(e.w-=dt)<=0){for(const z of Z)if(!z.dead&&z.st==='idle')pop(z.x,FY-34,'HE CUT THE LINE!','#ff6a4a');wakeR();S.horde();shake(4)}if(!e.a&&Z.some(z=>!z.dead&&z.st!=='idle')){e.a=1;wakeR()}
  if(!e.a&&Math.random()<dt*.35){const l=Z.filter(z=>!z.dead);if(l.length)pop(pick(l).x,FY-34,pick(['HURRY UP','I WAS FIRST','UGH...','NEXT?']),'#c8d8d0')}},
});

// ---- THE LIBRARY: every library has one book that is not a book ----
SX('book',{n:'THE QUIET LIBRARY',c:[1,.4,.3],cs:'#ff7a5a',w:282,pal:['HOMED','damask'],clue:'SSSHHH!',say:['ONE OF THOSE BOOKS IS VERY RED.'],
 nb(x){snd('shade',x,{lp:2600,v:.7,r:1.3})},
 paint(p,X,rm){const x=X(doorX(rm,132));p.rect(x-36,WB-98,72,98,[14,12,14],{z:-6});p.fn(x-36,WB-98,72,98,(X2,Y2,k,i,j)=>{const e=Math.min(i,71-i),b=((j/7|0)&1?i+6:i)%14<1||j%7<1;const m=(.35+.3*nn(NC,X2*2,Y2*2))*(b?.5:1)*Math.min(1,.35+e/26);k[0]=118*m;k[1]=106*m;k[2]=112*m;k[3]=-5;return true});p.rect(x-40,WB-102,4,102,[62,42,30],{z:3,b:1});p.rect(x+36,WB-102,4,102,[62,42,30],{z:3,b:1});p.rect(x-40,WB-104,80,5,[72,50,34],{z:4,b:1})},
 gen(rm,C){rm.bx=C.X(132);C.p('bookc_o',88);C.p('nstand',212);C.p('lampf',56);C.l('cash',228,{v:12});C.l('ammo',222);
  usable(C,'redb',132,'PULL THE RED BOOK',it=>{it.used=1;rm.ev.sl=.001;S.click();S.drag(it);S.creak(it);shake(3);tale('CLICK.')},null,{ht:52,nr:15})},
 go(rm,z){const n=zN(3,.13,5);for(let i=0;i<n;i++)z(i===2?'run':'walk',170+i*(56/n),{st:'down',wr:7});z('walkB',66,{br:'still',lk:1})},
 upd(rm,dt,e){if(e.sl>0&&e.sl<1){e.sl=Math.min(1,e.sl+dt/1.1);if(Math.random()<dt*20)dust(rm.bx+rm.s*e.sl*38,FY,1);if(e.sl>=1){S.thud(rm.bx);shake(4);rm.inter.push({k:'chest',x:rm.bx,free:1,used:0});const g=ghostOut(rm,rm.bx+rm.s*6);pop(g.x,FY-44,'SILENCE!','#d8f0ff');g.onK=()=>{S.win();prize(rm.bx,depth(cur.f),.9);tale('MY BOOKS ARE LATE, TOO.')};tale('THE LIBRARIAN IS STILL WORKING.');wakeR()}}},
 dr(rm){const e=rm.ev,x=rm.bx+rm.s*(e.sl||0)*38;if(e.sl)light(rm.bx,FY-26,6,46,[.6,.8,1],1.2*e.sl,{dk:0,wr:.3});shadow(x,34,.8,DBY+3);putProp(e.sl?'bookc_o':'bookc',x,DBY+2.5,0);if(!e.sl){const b=.5+.5*Math.sin(T*3);light(x+2,FY-34,8,22,[1,.25,.15],.5+.5*b,{dk:0})}},
});

// ---- NOT SO SILENT NIGHT ----
const XLC=['#ff5a4a','#ffd24a','#5ad0ff','#7aff6a','#ff8af0'];
SX('xmas',{n:'NOT SO SILENT NIGHT',c:[.5,1,.5],cs:'#7aff8a',w:276,clue:'BELLS...',nt:1.6,say:['A TREE. GIFTS. LIGHTS.','WHAT MONTH IS IT?'],
 nb(x){[7,4,0].forEach((n,i)=>snd('mbx',x,{lp:1800,v:.7,r:semi(n),dl:i*.22}))},
 gen(rm,C){rm.wins=[{x:C.X(76)-14,y:24,w:28,h:36,cu:'#7a2a2a'}];C.p('sofa',40);C.p('lampf',214);
  usable(C,'tree',128,'',()=>0,it=>{const X=sX(it.x),Y=sY(FY-1);shadow(it.x,34);putProp('xtree',it.x,FY-1);glowOn();for(let i=0;i<16;i++){const h=i/16,w=4+h*22,q=Math.sin(i*2.4)*w;const on=Math.sin(T*3+i*1.7)>-.2;if(on)eR(X+q,Y-80+h*64,2,2,XLC[i%5],.95)}eR(X-1,Y-89,3,3,'#fff0a0',1);glowOff();light(it.x,FY-22,14,74,[1,.8,.45],1.1+.2*Math.sin(T*3),{dk:0,wr:.3});light(it.x,FY-42,10,34,[1,.9,.5],.8,{dk:0})},{used:1});
  ['gifta','giftb','giftc'].forEach((g,i)=>usable(C,g,[92,166,192][i],'OPEN',it=>{it.used=1;const e=rm.ev,d=C.d;e.n=(e.n|0)+1;S.open(it);conf(it.x,FY-10,16);for(let k=0;k<4;k++)S.note(523.25*semi([0,4,7,12][k]),.6,k*.1);
   if(e.n===1){prize(it.x,d,.9);drop('ammo',it.x,FY-14);tale('FOR ME? YOU SHOULD NOT HAVE.')}
   else if(e.n===2){drop('med',it.x,FY-14);drop('flare',it.x,FY-14);for(let k=0;k<3+(d>8?2:0);k++){const z=tinyZ(mkZ('run',it.x+rnd(-6,6),true));z.hat=hatOn('h_santa');z.y=FY-12;z.vy=-130;z.kv=(k%2?1:-1)*rnd(50,110);z.cool=.6}S.giggle(it);tale('ELVES!')}
   else{e.sa=1.3;rm.lamp.on=false;S.pdown();S.thud(rm.dc);S.drag(it);tale('THAT CAME FROM THE ROOF...')}},it=>{shadow(it.x,12);putProp(it.used?'gift_o':g,it.x,FY-1);if(!it.used&&Math.sin(T*2.6+i*2)>.8){glowOn();eR(sX(it.x)-3,sY(FY-10),2,2,'#fff');glowOff()}},{ht:26,nr:13}))},
 go(rm,z){for(let i=0;i<zN(2,.1,4);i++)z('walk',58+i*34,{st:'down',wr:8,hat:null})},
 upd(rm,dt,e){if(e.sa>0&&(e.sa-=dt)<=0){rm.lamp.on=true;const x=clamp(P.x+rm.s*46,W0+20,W1-20),z=mkZ('brute',x,true);z.y=CEIL+26;z.vy=120;z.k=1.14;z.h*=1.14;z.hat=hatOn('h_santa');z.hp=z.mhp*=1.5;z.cm=3;z.stun=.6;S.smash(x);S.roar(z);S.ambush(x);shake(12);smoke(x,CEIL+8,14,'#8a8078',.6);for(let i=0;i<30;i++)PT.push({x:x+rnd(-14,14),y:CEIL+4,vx:rnd(-60,60),vy:rnd(0,120),life:rnd(.6,1.4),c:pick(['#e8f0f4','#8a5a46','#a89c8a']),s:ri(2,4),g:420,bnc:1});pop(x,CEIL+44,'HO! HO! HO!','#ff6a5a');tale('HE KNOWS WHEN I AM AWAKE.');wakeR();
   z.onK=q=>{S.fan();conf(q.x,FY-24,40);drop('perk',q.x,FY-20,{vx:0,vy:-160});prize(q.x,depth(cur.f),1.6);tale('SORRY, KIDS.')}}},
});

// ---- HIGH SCORE: a cabinet that still works, and a line behind you ----
const ARC={W:104,H:38};
function arcOn(rm,it){const e=rm.ev;P.ar={rm,it,t:0,y:0,vy:0,ob:[],n:.9,sc:0,sp:46,r:0,w:0,run:0};P.vx=0;P.face=1;S.fan();e.on=1;e.z=3.4}
// one button is enough: jump. Walking away or shooting lets go of the joystick
function arcTick(dt,mv){const a=P.ar,e=a.rm.ev,f=!!(ctrl.F||tap.on||keys.KeyJ||keys.KeyX||mouse.down&&mouse.in);if(!mv)a.r=1;if(!f)a.w=1;
 if(a.r&&mv||a.w&&f||P.hurtT<.05||room!==a.rm){P.ar=null;e.on=0;pop(P.x,P.y-40,'SCORE '+a.sc,'#b08aff');return mv}
 P.vx=0;P.x+=(a.it.x-P.x)*Math.min(1,dt*12);a.t+=dt;const j=P.jb>0;P.jb=0;if(a.dead>0){a.dead-=dt;if(a.dead<=0){Object.assign(a,{y:0,vy:0,ob:[],n:.8,sc:0,sp:46})}return 0}
 if(j&&a.y<=0){a.vy=94;S.blip()}a.y+=a.vy*dt;a.vy-=300*dt;if(a.y<=0){a.y=0;a.vy=0}a.sp+=dt*2.6;a.run+=a.sp*dt;a.n-=dt;if(a.n<=0){a.n=rnd(.75,1.5)*46/a.sp+.35;a.ob.push({x:ARC.W+4,h:Math.random()<.3?8:6,g:0})}
 for(const o of a.ob){o.x-=a.sp*dt;if(!o.g&&o.x<13){o.g=1;a.sc++;S.combo(Math.min(8,a.sc));if(a.sc===8)arcWin(a)}if(o.x>13&&o.x<20&&a.y<o.h-1){a.dead=1.1;S.deny();S.crack(P.x);if(a.sc>=3&&!a.won)pay(P.x,a.sc*2)}}a.ob=a.ob.filter(o=>o.x>-6);return 0}
function arcWin(a){if(a.rm.ev.won)return;a.rm.ev.won=1;S.win();S.perk();conf(P.x,CEIL+36,40);const x=P.x+20*a.rm.s;drop('perk',x,FY-24,{vx:0,vy:-140});prize(x,depth(cur.f),1.4);tale('NEW HIGH SCORE! SORRY, GRANDMA.')}
function drawArc(){const a=P&&P.ar;if(!a||state!=='play')return;const k=UW>=300&&sB-sT>=120?2:1,w=ARC.W*k,h=ARC.H*k,x=Math.round(UW/2-w/2),y=Math.round(sT+(PORT?16:10));R(x-4,y-13,w+8,h+17,'#0a0612');R(x-4,y-13,w+8,1,'#b06aff');R(x-4,y+h+3,w+8,1,'#b06aff');R(x-4,y-13,1,h+17,'#b06aff');R(x+w+3,y-13,1,h+17,'#b06aff');
 T7('SCORE '+a.sc,x,y-9,'#ffe08a');T7('GRANDMA 7',x+w,y-9,a.sc>7?'#5c5f66':'#ff8af0',2);R(x,y,w,h,'#120a26');const g=(u,v,W2,H2,c)=>{const X0=Math.max(0,u),X1=Math.min(ARC.W,u+W2);if(X1>X0)R(x+Math.round(X0*k),y+Math.round(v*k),Math.max(1,Math.round((X1-X0)*k)),Math.max(1,Math.round(H2*k)),c)};
 for(let i=0;i<9;i++){const q=((i*17-a.run*.3)%(ARC.W+14)+ARC.W+14)%(ARC.W+14)-8,b=6+hsh(i*3)*12;g(q,ARC.H-6-b,9,b,'#24163e')}for(let i=0;i<14;i++)g((i*31+7)%ARC.W,(i*13)%16+1,1,1,'#6a5a9a');g(0,ARC.H-6,ARC.W,1,'#7affd0');for(let i=0;i<8;i++)g(((i*15-a.run)%(ARC.W+8)+ARC.W+8)%(ARC.W+8)-4,ARC.H-4,5,1,'#3a7a6a');
 const Y=ARC.H-6-a.y,s=a.y>0?1:Math.floor(a.t*10)%2;g(14,Y-9,4,3,'#ffd8a0');g(13,Y-6,5,4,'#5ad0ff');g(18,Y-6,3,1,'#fff');g(s?13:14,Y-2,2,2,'#c8d0ff');g(s?17:16,Y-2,2,2,'#c8d0ff');
 for(const o of a.ob){const y0=ARC.H-6-o.h;g(o.x,y0,4,3,'#9aff6a');g(o.x-1,y0+3,5,o.h-3,'#4aa84a');g(o.x-2,y0+4,2,1,'#9aff6a');g(o.x+1,y0+1,1,1,'#200')}
 if(a.dead>0)T7('GAME OVER',x+w/2,y+h/2-4,'#ff6a5a',1);else if(a.t<2.4&&Math.sin(a.t*9)>-.4)T7(touchUI?'TAP JUMP':'JUMP: W OR SPACE',x+w/2,y+5,'#fff',1)}
SX('arcade',{n:'HIGH SCORE',c:[.7,.42,1],cs:'#b08aff',w:282,dark:1,rug:0,pal:['HOMED','damask'],clue:'BEEP. BOOP.',nt:1.3,say:['IT STILL HAS POWER.','GRANDMA HAS THE HIGH SCORE. OF COURSE.'],
 nb(x){for(let i=0;i<3;i++)snd('blip',x,{lp:2200,v:1,r:pick([.75,1,1.25,1.5]),dl:i*.11})},
 paint(p,X,rm){const a=X(rm.x0)+2,b=X(rm.x1)-2;p.fn(a,WB+1,b-a,32,(x,y,k,i,j)=>{const u=(x*.7+y*1.6)%46,v=(x-y*2)%58;let c=[34,24,52];if(u<3)c=[150,60,160];else if(v>=0&&v<3)c=[50,130,160];else if(nn(NF,x*2,y*2)>.86)c=[190,160,70];k[0]=c[0];k[1]=c[1];k[2]=c[2];k[3]=0});p.rect(a,WB+1,b-a,32,[0,0,0],{a:0,f:FFL})},
 gen(rm,C){C.p('arcad',92);C.p('arcad',178);C.i('chest',228);
  usable(C,'cab',134,it=>rm.ev.won?'PLAY AGAIN':'PLAY',it=>arcOn(rm,it),it=>{const on=P.ar&&P.ar.it===it,X=sX(it.x),Y=sY(FY-1);shadow(it.x,20);putProp('arcad',it.x,FY-1);eR(X-14,Y-67,28,24,'#1a0e34',.9);for(let i=0;i<4;i++)eR(X-12+((T*22+i*9)%24),Y-50,2,4,'#7aff6a',.9);eR(X-8,Y-54-Math.abs(Math.sin(T*4))*6,3,4,'#5ad0ff',1);eR(X-14,Y-46,28,1,'#7affd0',.9);light(it.x,FY-28,15,on?96:70,[.66,.45,1],1.5+.25*Math.sin(T*13),{dk:0,wr:.35})},{ht:44,nr:15})},
 go(rm,z){const n=zN(2,.12,5);for(let i=0;i<n;i++)z(i===1&&depth(cur.f)>4?'run':'walk',176+i*24,{st:'down',wr:8});z('walk',92,{br:'still',lk:0,face:rm.s,oy:-2})},
 upd(rm,dt,e){if(!e.on)return;e.z-=dt;if(e.z<=0){e.z=rnd(4,5.6);const z=roomSpawn('walk',Math.random()<.5?W0+10:W1-10);pop(z.x,FY-34,pick(['MY TURN!','MOVE OVER','ONE COIN?']),'#c8a8ff')}},
 dr(rm){for(const u of [92,178]){const X=sX(doorX(rm,u)),Y=sY(FY-1);if(Math.sin(T*1.7+u)>.2)eR(X-10,Y-58,20,3,'#ff5a8a',.4)}neon('ARCADE',doorX(rm,134),CEIL+13,'#b08aff',[.7,.42,1],2)},
});

// ---- ON AIR: somebody out there may still be listening ----
SX('onair',{n:'ON AIR',c:[1,.32,.26],cs:'#ff5a4a',w:272,rug:0,pal:['OFFICES','panel'],clue:'A RADIO VOICE',nt:2.4,say:['A RADIO STATION. IN A LIVING ROOM.','MAYBE SOMEBODY CAN HEAR ME.'],
 nb(x){snd('radio',x,{lp:1300,v:.9})},
 paint(p,X,rm){for(const [u,c] of [[70,[120,60,50]],[98,[50,84,110]],[186,[110,96,50]]]){const x=X(doorX(rm,u));p.rect(x-15,40,30,30,mulc(c,.6),{z:2,b:1});for(let j=-11;j<=11;j++){const q=Math.sqrt(121-j*j);p.rect(x-q,55+j,q*2,1,Math.abs(j)<3?mulc(c,1.4):[24,24,28],{z:3,n:.05})}p.rect(x-1,54,2,2,[10,10,10],{z:3})}
  const a=X(rm.x0)+2,b=X(rm.x1)-2;for(let x=a+4;x<b-10;x+=20)for(let y=78;y<116;y+=13)p.rect(x,y,18,11,[48,50,58],{z:2+((x/20|0)+(y/13|0))%2*1.6,b:2,n:.08})},
 gen(rm,C){C.p('shelf',220);C.p('plant',50);
  usable(C,'mic',140,'CALL FOR HELP',it=>{it.used=1;const e=rm.ev;e.on=1;e.t=15;e.w=2;e.q=zN(5,.32,13);S.radio(it);S.click();tale('"HELLO? IS ANYBODY OUT THERE?"','"WE ARE ALIVE. I REPEAT: STILL ALIVE."');wakeR();loud(.1)},it=>{const e=rm.ev;shadow(it.x,36);putProp('onair',it.x,FY-1);const on=e.on?Math.sin(T*6)>-.3:0;putProp('airs',it.x,FY-58,0,{off:!on});if(on)light(it.x,FY-58,10,70,[1,.2,.14],1.7,{dk:0});if(e.on){glowOn();for(let k=0;k<3;k++){const r=((T*1.3+k/3)%1)*30;for(let i=0;i<14;i++){const a=i/14*6.28;eR(sX(it.x)+Math.cos(a)*r,sY(FY-26)+Math.sin(a)*r*.7,2,1,'#ff8a7a',.7*(1-r/30))}}glowOff()}light(it.x,FY-22,12,50,[1,.72,.45],.9,{dk:0,wr:.3})},{ht:34,nr:20})},
 go(rm,z){z('walk',152,{br:'still',lk:1,hat:hatOn('h_shade'),oy:-3});for(let i=0;i<zN(1,.1,3);i++)z('walk',76+i*22,{st:'down',wr:8})},
 ob(rm,e){return e.on?['STAY ON AIR '+Math.ceil(e.t)+' S',e.t<4&&Math.sin(T*12)>0?'#fff':'#ff8a7a']:null},
 upd(rm,dt,e){if(!e.on)return;e.t-=dt;e.w-=dt;if(e.w<=0&&e.q>0&&e.t>1.5&&aliveN()<5+depth(cur.f)*.16){e.w=rnd(.8,1.5);e.q--;roomSpawn().cm=.7}if(Math.random()<dt*.5)S.radio(rm.dc+rm.s*140);
  if(e.t<=0){e.on=0;const x=doorX(rm,192);S.thunder();S.far(x);S.smash(x);shake(12);smoke(x,CEIL+8,16,'#8a8078',.6);for(let i=0;i<26;i++)PT.push({x:x+rnd(-14,14),y:CEIL+4,vx:rnd(-70,70),vy:rnd(0,130),life:rnd(.6,1.4),c:pick(['#6e5a48','#8a7a66','#4a3a30']),s:ri(2,4),g:420,bnc:1});rm.inter.push({k:'box',x,used:0});if(Math.abs(P.x-x)<16)P.x=x-rm.s*22;tale('"WE HEAR YOU. SENDING SUPPLIES."','THEY HEARD ME. SOMEBODY IS OUT THERE!')}},
});

// ---- small things that are only there to make you smile: no open home goes without one ----
const EGGS={
 duck:['yduck',20,()=>'SQUEEZE',it=>{it.n=(it.n|0)+1;S.squeak(it);loud(.02);if(it.n<3)pop(it.x,FY-16,it.n>1?'SQUEAK!!':'SQUEAK','#ffe06a');else{it.used=1;S.boing();pay(it.x,12+depth(cur.f)*1.4);tale('IT WAS FULL OF COINS.')}}],
 cact:['caktu',28,()=>'HUG IT',it=>{it.used=1;S.crack(it);P.kx=sgn(P.x-it.x||1)*70;shake(2);pop(P.x,P.y-36,'OW!','#ff8a6a');pay(it.x,10+depth(cur.f)*1.2);tale('STILL THE BEST HUG THIS YEAR.')}],
 sock:['sockp',16,()=>'TAKE THE SOCK',it=>{it.used=1;it.go=1;S.pick();run.sock=(run.sock|0)+1;if(run.sock%2){pay(it.x,6+depth(cur.f));tale('ONE SOCK. THE OTHER ONE HAS TO BE SOMEWHERE.')}else{S.win();conf(it.x,FY-14,18);drop('perk',it.x,FY-16,{vx:0,vy:-150});tale('A PAIR! THIS IS A GOOD DAY.')}}],
 gnom:['gnomeb',26,()=>'SAY HELLO',it=>{it.used=1;S.giggle(it);const n=run.gnm=(run.gnm|0)+1;if(n%3){pay(it.x,7+depth(cur.f));tale(n%3===1?'A GARDEN GNOME. HELLO.':'WAIT. YOU WERE IN THE OTHER HOME.')}else{S.win();conf(it.x,FY-20,22);drop('perk',it.x,FY-20,{vx:0,vy:-150});pay(it.x,20+depth(cur.f)*2);tale('OK. I GIVE UP. YOU CAN STAY.')}}],
 radi:['radio',26,()=>'LISTEN',it=>{it.used=1;S.radio(it);loud(.04);pay(it.x,8+depth(cur.f));tale(pick(['"...AND THE WEATHER: ASH. LATER, MORE ASH."','"...THE ROADS ARE EMPTY TODAY. VERY EMPTY."','"...AND THAT WAS OUR TOP TEN SONGS TO RUN TO."','"...IF YOU ARE NOT A ZOMBIE, PLEASE CALL US."']))}],
 plnt:['deadplant',32,()=>'WATER IT',it=>{it.used=1;it.pr='plant';S.heal();for(let i=0;i<14;i++)PT.push({x:it.x+rnd(-8,8),y:FY-rnd(6,26),vx:rnd(-20,20),vy:rnd(-40,-10),life:rnd(.5,1.1),c:pick(['#7ae07a','#b8f08a','#4ab86a']),s:2});drop('med',it.x,FY-20,{vx:0,vy:-140});tale('IT LIVES! SOMETHING IN HERE LIVES!')}],
};
function eggAt(rm,x,Rr){const k=bagPick(run.ebag||(run.ebag=[]),()=>['duck','cact','sock','gnom','radi','plnt','sock','gnom','gnom'],Rr),[pr,ht,lb,fn]=EGGS[k];
 rm.inter.push({k:'egg',eg:k,x,used:0,pr,ht,nr:12,lb,fn,dr(it){if(it.go)return;shadow(it.x,14);putProp(it.pr,it.x,FY-1,0);if(!it.used&&Math.sin(T*2.3+it.x)>.86){glowOn();eR(sX(it.x)+3,sY(FY-9),2,2,'#fff',.9);glowOff()}}})}
// and somebody is always at home
function whoHome(rm,k,far,side,start,Rr){const M=rm.mk,x=far-side*(30+Rr()*26),d=depth(rm.fl.f);
 if(k==='dealer')M.push(['walkB',far-side*30,3]);
 else if(['nb','surv','safe','altar','gas','scare'].includes(k)||k==='loot'&&start)M.push([d>6&&Rr()<.4?'run':'walk',x,2]);
 else if(k==='loot'&&!M.length)M.push(['walk',x,0]);
 if(d>5&&['loot','safe','gas','scare'].includes(k)&&!start)M.push([Rr()<.4?'run':'walk',far-side*(62+Rr()*24),2]);
 rm.mk=M.map(m=>[m[0],clamp(m[1],rm.x0+14,rm.x1-14),m[2]])}
