// ================= what stays between runs: samples and the lab, missions, the daily gift, saved runs, and the first minute =================
// SV.sm samples, SV.lab {id: level}, SV.runs finished attempts, SV.ms three missions, SV.mt {kind: how many done}, SV.day {d, n}, SV.tut first floor done
// SV.st[building].r: the run as it was at the start of the floor you are on; .c: the same at the last safe room
const LABU=[
 {id:'imm',n:'IMMUNITY',d:l=>'BITES INFECT '+l*5+'% LESS',ic:'b_shield',max:5},
 {id:'cure',n:'STRONG CURE',d:l=>'A CURE HEALS '+(45+l*5)+'%',ic:'b_med',max:5},
 {id:'dmg',n:'HARD ROUNDS',d:l=>'+'+l*4+'% DAMAGE',ic:'b_mod',max:5},
 {id:'rel',n:'QUICK HANDS',d:l=>'RELOAD '+l*6+'% FASTER',ic:'b_mag',max:5},
 {id:'cash',n:'POCKET MONEY',d:l=>'START WITH +$'+l*20,ic:'b_cash',max:5},
 {id:'loot',n:'SCAVENGER',d:l=>'FIND '+l*8+'% MORE CASH',ic:'b_bag',max:5},
 {id:'fire',n:'FIRE KIT',d:l=>'START WITH +'+l+' TORCH'+(l>1?'ES':''),ic:'b_torch',max:3},
 {id:'life',n:'SECOND CHANCE',d:()=>'SURVIVE 100% ONCE A RUN',ic:'b_life',max:1},
];
const lab=k=>(SV.lab&&SV.lab[k])|0,labP=u=>u.id==='life'?200:Math.round([12,25,45,75,120][lab(u.id)]*(u.id==='fire'?1.4:1)),labCan=()=>LABU.some(u=>lab(u.id)<u.max&&(SV.sm|0)>=labP(u));
let LABF=null,GIFTF=null;const META={back:'title'};
function labBuy(u){const l=lab(u.id),p=labP(u);if(l>=u.max||(SV.sm|0)<p){S.deny();return}SV.sm-=p;(SV.lab||(SV.lab={}))[u.id]=l+1;save();S.perk();vib(30);LABF={id:u.id,t:T}}
function openMeta(s){if(!['lab','gift','mis'].includes(state))META.back=state;setState(s)}
function closeMeta(){newMis();setState(META.back)}
// ---- samples: picked up on the way, kept even when you die. One building a day pays double ----
const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()},hotB=()=>SV.un>1?(today()*13+7)%SV.un:-1;
function addSm(n,x,y){if(hotB()===SGI)n*=2;run.sm=(run.sm|0)+n;if(x!=null){pop(x,y,'+'+n+' SAMPLE'+(n>1?'S':''),'#9af06a');S.vial()}}
function bankSm(){const n=run.sm|0;run.smS=(run.smS|0)+n;run.sm=0;SV.sm=(SV.sm|0)+n}
// every so many kills one of them leaves a sample; the nasty ones count for more
function dropSm(z){if(onT())return;run.vk=(run.vk|0)+(z.type==='rat'||z.type==='egg'?.4:z.t.hp>14?4:1);if(run.vk>=12){run.vk-=12;drop('vial',z.x,z.y-z.h*.6)}}
// ---- missions: three at a time, paid at once ----
const MIS={
 kill:[[25,60,120,250,500],[8,12,18,28,40],n=>'KILL '+n+' ZOMBIES'],
 head:[[8,25,60,120],[8,12,20,30],n=>n+' HEADSHOTS'],
 gun:[[1,3,6,12],[10,14,20,30],n=>n>1?'BUY '+n+' GUNS':'BUY A NEW GUN'],
 room:[[2,8,18,40],[8,12,18,28],n=>'SEARCH '+n+' ROOMS'],
 floor:[[6,15,40,80],[8,12,22,35],n=>'GO DOWN '+n+' FLOORS'],
 stomp:[[3,10,25],[8,14,22],n=>'STOMP ON '+n+' ZOMBIES'],
 burn:[[5,15,40],[8,14,24],n=>'BURN '+n+' ZOMBIES'],
 horde:[[1,4,10],[10,16,28],n=>n>1?'BEAT '+n+' HORDES':'BEAT A HORDE'],
 clean:[[1,4,10],[10,16,28],n=>n>1?n+' FLOORS WITHOUT A BITE':'A FLOOR WITHOUT A BITE'],
 combo:[[1,5,15],[10,14,24],n=>n>1?'5 QUICK KILLS, '+n+' TIMES':'5 KILLS IN A ROW'],
 boss:[[1,2,4],[20,30,45],n=>n>1?'BEAT '+n+' BOSSES':'BEAT A BOSS'],
};
function newMis(){const have=SV.ms=(SV.ms||[]).filter(m=>!m.done&&MIS[m.k]),mt=SV.mt||(SV.mt={}),pool=!SV.runs&&!have.length?['kill','gun','room']:shuffle(Object.keys(MIS));
 for(const k of pool){if(have.length>=3)break;if(have.some(m=>m.k===k)||SV.lk===k)continue;const M=MIS[k],i=Math.min(mt[k]|0,M[0].length-1);have.push({k,n:M[0][i],r:M[1][i],p:0})}save()}
function mis(k,n=1){if(SV.ms&&!onT())for(const m of SV.ms)if(m.k===k&&!m.done){m.p=Math.min(m.n,m.p+n);if(m.p>=m.n){m.done=1;SV.lk=k;SV.sm=(SV.sm|0)+m.r;run.smM=(run.smM|0)+m.r;SV.mt[k]=(SV.mt[k]|0)+1;TOA.push({t:0,b:MIS[k][2](m.n),r:m.r});S.toast();save()}}}
const TOA=[];
function updToast(dt){if(TOA.length&&(TOA[0].t+=dt)>3.6)TOA.shift()}
function drawToast(){const q=TOA[0];if(!q)return;const w=Math.max(116,tw(q.b)+54),h=24,k=Math.min(1,q.t*5,(3.6-q.t)*4),up=touchUI&&!PORT,x=Math.round(PORT?UW/2-w/2:up?6:UW-w-26),y=Math.round(up?sT+14-(1-k)*8:sB-h-5+(1-k)*10);bx.globalAlpha=k;
 R(x,y,w,h,'#000');R(x+1,y+1,w-2,h-2,'#1c2416');R(x+1,y+1,w-2,1,'#9af06a');T7('MISSION DONE',x+7,y+4,'#9af06a');text(bx,q.b,x+7,y+15,WHT2,1);pic('m_vial',x+w-26,y+12);T7('+'+q.r,x+w-18,y+9,'#fff');bx.globalAlpha=1}
// three lines with bars
function drawMis(x,y,w,h=17){(SV.ms||[]).forEach((m,i)=>{const yy=y+i*h,c=m.done?'#9af06a':'#d2d0c8';text(bx,MIS[m.k][2](m.n),x,yy,c,1);text(bx,m.done?'DONE':m.p+'/'+m.n,x+w-25,yy,m.done?c:GRY,1,2);statBar(x,yy+6,w-25,Math.min(1,m.p/m.n),m.done?'#9af06a':GLD,5);pic('i_vial',x+w-15,yy+5,.7);T7(String(m.r),x+w-10,yy+2,'#c8f0a8')})}
function smTag(x,y,al=0){const s=String(SV.sm|0),w=tw7(s,2)+15;if(al)x-=w;pic('m_vial',x+6,y+8);T7(s,x+14,y+1,'#c8f8a0',0,2);return w}
const dotR=(x,y)=>{const k=Math.sin(T*6)>0?1:0;R(x-3-k,y-3-k,7+k*2,7+k*2,'#000');R(x-2-k,y-2-k,5+k*2,5+k*2,'#ff4a3a')};
// ---- the lab: samples buy small upgrades that stay ----
function drawLab(){
 dim(.9);const hd=PORT?44:27,bb=mH(17),ft=bb+6,g=PORT?5:4,cols=PORT?2:4,rows=8/cols,av=UH-hd-ft,cw=Math.min(116,Math.floor((UW-8)/cols)-g),ch=Math.min(100,Math.floor(av/rows)-g);
 T7('LAB',8,6,'#9af06a',0,2);smTag(UW-8,5,1);const s='UPGRADES STAY FOR GOOD';if(PORT)T7(s,8,27,'#c0c4cc');else T7(s,52,10,'#c0c4cc');
 cardGrid(LABU,cw,ch,hd+Math.max(0,Math.round((av-rows*(ch+g))/2)),(u,x,y)=>{const l=lab(u.id),mx=l>=u.max,p=mx?0:labP(u),can=!mx&&(SV.sm|0)>=p,hov=!touchUI&&inR(mouse,{x,y,w:cw,h:ch}),f=LABF&&LABF.id===u.id&&T-LABF.t<.5,ph=ch>=92?40:ch>=78?31:ch>=68?24:19;
  btns.push({x,y,w:cw,h:ch,fn:()=>labBuy(u),dis:false,q:1});card(x,y,cw,ch,hov,'#9af06a');tray(x+3,y+3,cw-6,ph,f?'#8ad06a':mx?'#466050':'#5a6476',f?'#3a6a2a':mx?'#22342a':'#2a2f38');const pf0=pf(u.ic),k=Math.min(1,(ph-3)/pf0.h);pic(u.ic,x+cw/2,y+3+ph/2,k);
  for(let i=0;i<u.max;i++)R(Math.round(x+cw/2-u.max*4)+i*8+1,y+ph+4,6,3,i<l?'#9af06a':'#3a3d46');T7(u.n,x+cw/2,y+ph+9,WHT2,1);
  wrap(u.d(Math.min(u.max,l+1)),Math.floor((cw-6)/4)).slice(0,Math.max(1,Math.floor((ch-ph-34)/7))).forEach((s,i)=>text(bx,s,x+cw/2,y+ph+19+i*7,'#c0c4cc',1,1));
  const lo=ch<62?2:0,yy=y+ch-15+lo;R(x+3,yy,cw-6,13-lo,'#000');R(x+4,yy+1,cw-8,11-lo,mx?'#1f3a24':can?(hov?'#3f8f42':'#2c6b30'):'#2a2023');if(mx)T7('MAX',x+cw/2,yy+3-(lo>>1),'#8ae0a0',1);else{const s=String(p),w=tw7(s)+11;pic('i_vial',x+cw/2-w/2+4,yy+6,.75);T7(s,x+cw/2-w/2+11,yy+3-(lo>>1),can?'#fff':'#d89a90')}},cols,g);
 btn(UW/2-55,UH-bb-3,110,bb,'BACK',closeMeta,{pri:1});if(kp.Escape||kp.Enter)closeMeta()}
// ---- one gift a day. Missing a day costs nothing, the next one simply waits ----
const GIFT=[10,12,15,18,22,26,60],giftOK=()=>SV.runs>0&&(!SV.day||SV.day.d!==today()),giftI=()=>((SV.day&&SV.day.n)|0)%7;
async function takeGift(x2){if(!giftOK())return;if(x2){state='busy';const ok=await rewarded();setState('gift');if(!ok)return}const i=giftI(),n=GIFT[i]*(x2?2:1);SV.sm=(SV.sm|0)+n;SV.day={d:today(),n:((SV.day&&SV.day.n)|0)+1};save();S.win();vib(40);GIFTF={i,n,t:T}}
function drawGift(){
 dim(.86);const sm=UH<200,w=Math.min(UW-8,PORT?190:316),h=PORT?196:sm?132:140,x=Math.round((UW-w)/2),y=Math.max(4,Math.round((UH-h)/2)),ok=giftOK(),i=ok?giftI():(giftI()+6)%7;panel(x,y,w,h);T7('DAILY GIFT',UW/2,y+8,GLD,1,2);
 const cols=PORT?4:7,cw=Math.floor((w-16)/cols)-3,ch=48,y1=y+29;
 GIFT.forEach((n,k)=>{const r=k/cols|0,c=k%cols,m=Math.min(cols,7-r*cols),xx=Math.round(UW/2-(m*(cw+3)-3)/2+c*(cw+3)),yy=y1+r*(ch+4),now=k===i,got=ok?k<i:k<=i;tray(xx,yy,cw,ch,now?'#7a6828':got?'#24382a':'#343840',now?'#33290f':got?'#142018':'#1a1c21');if(now){const q=!ok||Math.sin(T*6)>0?'#fff':GLD;R(xx,yy,cw,1,q);R(xx,yy+ch-1,cw,1,q);R(xx,yy,1,ch,q);R(xx+cw-1,yy,1,ch,q)}
  text(bx,'DAY '+(k+1),xx+cw/2,yy+4,now?GLD:'#a8aeb6',1,1);pic(k===6?'b_vial':'m_vial',xx+cw/2,yy+22,k===6?.6:1,0,got&&!now?.45:1);T7(got&&!now?'OK':'+'+n,xx+cw/2,yy+ch-12,got&&!now?'#7fc08a':'#fff',1)});
 const by=y+h-28;if(ok){const b=(w-20)/2;btn(x+8,by,b,21,'TAKE IT',()=>takeGift(0),{pri:1});btn(x+12+b,by,b,21,PORT?'X2':'TAKE DOUBLE',()=>takeGift(1),{gold:1,ad:1})}
 else{if(GIFTF)T7('+'+GIFTF.n+' SAMPLES!',UW/2,by-13,'#9af06a',1);btn(UW/2-62,by,124,21,'SEE YOU TOMORROW',closeMeta,{pri:1})}
 if(kp.Escape||kp.Enter)ok?takeGift(0):closeMeta()}
function drawMisUI(){dim(.86);const bb=mH(19),w=Math.min(UW-10,230),h=99+bb,x=Math.round((UW-w)/2),y=Math.round((UH-h)/2);panel(x,y,w,h);T7('MISSIONS',UW/2,y+8,GLD,1,2);drawMis(x+10,y+30,w-18,19);btn(UW/2-50,y+h-bb-6,100,bb,'BACK',closeMeta,{pri:1});if(kp.Escape||kp.Enter)closeMeta()}
// ---- saved runs. Dying sends you back to the last safe room with what you had there ----
const PKEEP=['own','pk','vest','sil','dmgUp','mhp','hp','fl','med','g'],RSKIP=new Set(['hq','plan','seed','won','stars','first']);
// dying again and again on the same stretch makes it a little kinder: less from every bite, another cure, more ammo
function saveRun(){if(!P||P.dead)return;bankSm();const ck=run.f===TOP||cur.type==='shop',o=SV.st[SGI].c,same=o&&o.f===run.f;if(ck&&!same)run.mz=0;const r={},p={};for(const k in run)if(!RSKIP.has(k))r[k]=run[k];for(const k of PKEEP)p[k]=P[k];const s=JSON.stringify({f:run.f,seed:run.seed,plan:run.plan,r,p}),sv=SV.st[SGI];sv.r=JSON.parse(s);if(ck){sv.c=JSON.parse(s);sv.c.m=same?o.m|0:0}save()}
function loadRun(si,q,again){mkRun(si);for(const f in q.plan)if(!EVN[q.plan[f]]&&!['start','normal'].includes(q.plan[f]))q.plan[f]='sup';const pl=run.plan;Object.assign(run,JSON.parse(JSON.stringify(q.r)));run.nz=run.hdC=0;run.deep=q.f;
 if(again){for(const f in pl)if(+f>=q.f)pl[f]=q.plan[f];run.plan=pl;run.objT=0;for(let f=2;f<=TOP;f++)if(objFloor(f))run.objT++;run.revived=false;run.lifeU=0;run.cnt=0;run.smS=run.smM=0;run.dn=(q.r.dn|0)+1;run.mz=q.m|0}else{run.plan=q.plan;run.seed=q.seed}
 P=mkP();Object.assign(P,JSON.parse(JSON.stringify(q.p)));if(again){P.hp=Math.max(P.hp,P.mhp*.8);if(run.mz){P.med=Math.max(P.med,Math.min(3,1+run.mz));for(const g in P.own)if(!GUNS[g].inf)P.own[g].r=Math.max(P.own[g].r,Math.round(GUNS[g].max*Math.min(.75,run.mz*.25)))}}run.kit=1;for(const g in P.own)P.own[g].m=magOf(g);enterFloor(q.f);ST={ph:1,s:80,fade:1};updStairs(0);snapCam();setState('stairs')}
function contRun(i){initAudio();newMis();SV.last=i;loadRun(i,SV.st[i].r)}
// ---- the end of an attempt, won or lost ----
function endRun(won){const sv=SV.st[SGI];if(!run.cnt){run.cnt=1;SV.runs=(SV.runs|0)+1}SV.tut=1;if(won)run.sm=(run.sm|0)+(run.first?30:15)*(hotB()===SGI?2:1);bankSm();if(!won&&sv.c)sv.c.m=Math.min(4,(sv.c.m|0)+1);sv.r=won?null:sv.c||null;if(won)sv.c=null;save()}
async function doubleSm(){if(run.x2)return;state='busy';const ok=await rewarded();setState('win');if(ok){run.x2=1;SV.sm+=run.smS|0;run.smS*=2;S.win();save()}}
// a strip with every floor of the building: how far you came
function drawTrack(x,y,w){const n=TOP,cw=Math.floor(w/n),x0=Math.round(x+(w-cw*n)/2);for(let i=0;i<n;i++){const f=TOP-i,here=f===run.f&&!run.won,done=f>run.f||run.won,sh=run.plan[f]==='shop';R(x0+i*cw,y,cw-1,9,'#000');R(x0+i*cw+1,y+1,cw-3,7,here?(Math.sin(T*7)>0?'#ff8a6a':'#c8362a'):done?SG.col:'#33363e');
  if(n<11||f===1||sh||here||f===TOP)text(bx,f===1?'EXIT':sh?'$':String(f),x0+i*cw+(cw>>1),y+11,here?'#ff9a7a':sh?'#7ae08a':done?'#c8ccd4':'#7a7e88',1,1)}}
function drawSamples(x,y,w,x2){const n=(run.smS|0)+(run.smM|0),bw=x2?Math.min(58,(w-52)>>1):Math.min(70,w-72);R(x,y,w,30,'#000');R(x+1,y+1,w-2,28,'#141a12');R(x+1,y+1,w-2,1,'#4a7a34');pic('m_vial',x+11,y+15);T7('+'+n,x+20,y+6,'#c8f8a0');{const s='YOU HAVE '+(SV.sm|0);if(tw(s)<w-24-bw*(x2&&!run.x2?2:1)-8)text(bx,s,x+20,y+18,'#a8b8a0',1)}
 let q=x+w-bw-4;const bb=mH(20),by=y+Math.round((30-bb)/2);btn(q,by,bw,bb,'LAB',()=>openMeta('lab'),{grn:1});if(labCan())dotR(q+bw-1,by);if(x2&&!run.x2){q-=bw+3;btn(q,by,bw,bb,'X2',doubleSm,{gold:1,ad:1})}}
// ---- the title: doors to the lab, the gift and the missions, once there is something to spend ----
const GICO={gift:['.rr.rr.','..rrr..','yyyryyy','YYYrYYY','YYYrYYY','YYYrYYY'],list:['wwwwwww','wGwdddw','wwwwwww','wGwdddw','wwwwwww','wdwdddw','wwwwwww']};Object.assign(ICO,GICO);
function drawTitleSide(){const w=PORT?Math.floor((UW-16)/3)-2:62,h=24;smTag(6,PORT?2:5);let x=PORT?8:5,y=shortT()?44:PORT?Math.round(sT-h-4):(bigT()?36:27)+5;
 for(const [n,ic,f,d] of [['LAB',0,()=>openMeta('lab'),labCan()],['GIFT','gift',()=>openMeta('gift'),giftOK()],['TASKS','list',()=>openMeta('mis'),(SV.ms||[]).some(m=>m.done)]]){
  const hov=!touchUI&&inR(mouse,{x,y,w,h});btns.push({x,y,w,h,fn:f,dis:false});const hot=d&&ic==='gift';R(x,y,w,h,hot&&Math.sin(T*5)>0?GLD:'#000');R(x+1,y+1,w-2,h-2,hot?(hov?'#a87c1c':'#7a5912'):hov?'#343a46':'rgba(28,31,38,.94)');R(x+1,y+1,w-2,1,'rgba(255,255,255,.25)');if(ic)icon(bx,ic,x+5,y+(h>>1)-6,2);else pic('m_vial',x+12,y+(h>>1),1);T7(n,x+(w+20)/2+1,y+(h>>1)-3,WHT2,1);if(d)dotR(x+w-3,y+3);if(PORT)x+=w+3;else y+=h+3}}
const fresh=()=>!SV.runs&&!SV.st.some(s=>s.r||s.best);
// the very first visit: one tap anywhere and you are in the building
function drawFirst(){btns.push({x:0,y:0,w:UW,h:UH,fn:()=>play1(0),dis:false});const cx=UW/2,b=PORT?sB:(bigT()?36:27)+sB-sT,tg=UH-b>=54,y=PORT?Math.round(sB+(UH-sB)*.36):Math.round(b+(UH-b-(tg?49:36))/2)+(tg?0:1),k=1+(Math.sin(T*5)>0?1:0),w=PORT?160:150;R(cx-w/2-k,y-k,w+k*2,36+k*2,'#ff6a4a');btn(cx-w/2,y,w,36,'PLAY',()=>play1(0),{pri:1,k:3});if(tg)T7('GET DOWN TO THE STREET. ALIVE.',cx,PORT?y-26:y+42,'#c8c6be',1);if(kp.Enter||kp.Space)play1(0)}
// ---- the first floor of a first-time player: one thing at a time, shown with pictures ----
const tutOn=()=>!SV.tut&&SGI===0&&run&&run.f===TOP&&!run.kit;
const TUT={s:0,t:0,x:null};
function startTut(){TUT.s=0;TUT.t=0;TUT.x=null}
// what goes through your head while you are turning
function updInf(){if(P.dead)return;const q=infP();if(q>=50&&!run.i5){run.i5=1;say(pick(['MY SKIN IS TURNING GREY.','MY HANDS FEEL COLD.','THE BITE IS BURNING.']))}if(q>=75&&!run.i7){run.i7=1;say(P.med>0?'I AM TURNING. I NEED A CURE. NOW.':'I AM TURNING. I HAVE TO FIND A CURE.')}if(q<30)run.i5=run.i7=0}
function updTut(dt){updInf();if(!tutOn()||room)return;TUT.t+=dt;if(TUT.x==null&&P.onG)TUT.x=P.x;
 if(TUT.s===0&&TUT.x!=null&&(Math.abs(P.x-TUT.x)>34||run.kills>0)){TUT.s=1;TUT.t=0}else if(TUT.s===1&&run.kills>0){TUT.s=2;TUT.t=0}}
function hand(x,y){const m=['..11....','.1221...','.1221...','.1221111','11222212','12222221','.1222221','..122221','..111111'];for(let j=0;j<9;j++)for(let i=0;i<8;i++){const c=m[j][i];if(c!=='.')R(x+i*2,y+j*2,2,2,c==='1'?'#000':'#fff')}}
function mouseIc(x,y,on){R(x+1,y,9,14,'#000');R(x,y+1,11,12,'#000');R(x+1,y+1,9,12,'#d8d6ce');R(x+1,y+1,4,5,on?'#ff5a3a':'#d8d6ce');R(x+5,y+1,1,5,'#000');R(x+1,y+6,9,1,'#000')}
// a bubble over one of the phone buttons, with a finger showing the move
function padTip(id,s,q=0,p=0){const c=TC.find(c=>c.id===id);if(!c)return;const w=tw7(s)+10,x=Math.round(clamp(c.x+c.w/2-w/2,3,UW-w-3)),y=Math.min(c.y,...TC.filter(q=>q.y<c.y&&q.x<x+w+2&&q.x+q.w>x-2).map(q=>q.y))-18-(id==='F'?4:0);R(x,y,w,14,'#000');R(x+1,y+1,w-2,12,'#4a3a12');R(x+1,y+1,w-2,1,GLD);T7(s,x+w/2,y+4,GLD,1);for(let i=0;i<3;i++)R(c.x+(c.w>>1)-2+i,y+14+i,5-i*2,1,GLD);
 R(c.x-2,c.y-2,c.w+4,1,GLD);R(c.x-2,c.y+c.h+1,c.w+4,1,GLD);R(c.x-2,c.y-2,1,c.h+4,GLD);R(c.x+c.w+1,c.y-2,1,c.h+4,GLD);hand(Math.round(c.x+c.w*.5-3+p),Math.round(c.y+c.h*.5+q))}
let tipOn=0;// a speech bubble over your head hides the door labels behind it
function drawTut(){tipOn=0;if(room||P.dead||state!=='play')return;const px=Math.round(uX(P.x)),py=Math.round(uY(P.y-46)),bl=Math.sin(T*8)>0;
 const bub=(s,ic)=>{tipOn=1;const w=tw7(s)+24,x=px-(w>>1);R(x,py-18,w,19,'rgba(0,0,0,.78)');R(x,py-18,w,1,GLD);ic(x+4,py-15);T7(s,x+20,py-12,WHT2)};
 // a cure in the bag and nobody told you: point at it once
 if(!SV.hc&&P.med>0&&infP()>=45&&!(cur.type==='shop')){if(touchUI)padTip('M','TAP TO CURE',Math.sin(T*7)*2);else bub('CURE YOURSELF',(x,y)=>key('C',x,y+1,bl?GLD:WHT2));return}
 if(!tutOn()||TUT.s>1)return;
 if(touchUI){if(TUT.s===0)padTip(cur.er?'R':'L','HOLD TO WALK',Math.sin(T*7)*2);else padTip('F','HOLD TO FIRE, SLIDE TO AIM',Math.sin(T*3)*12)}
 else if(TUT.s===0)bub('WALK',(x,y)=>key(cur.er?'D':'A',x,y+1,bl?GLD:WHT2));
 else bub(useMouse?'AIM AND CLICK':'SHOOT',(x,y)=>useMouse?mouseIc(x,y,bl):key('J',x,y+1,bl?GLD:WHT2))}
