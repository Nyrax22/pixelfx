// ================= settings, and the phone buttons: where they sit, how they look, and the screen where you arrange them =================
// SV.pad: v = version of the layout, o = how solid they are, lh = left-handed, l = sideways, p = upright, c = upright with little room (a short window, a tablet):
// {s: size of all, ID: [dx, dy, size]}, dx and dy as a share of the screen
const PADN={L:'LEFT',R:'RIGHT',F:'FIRE',J:'JUMP',Q:'RELOAD',T:'TORCH',M:'CURE',W:'NEXT GUN',E:'USE'},PADS={id:null,ox:0,oy:0,pid:null,back:'pause',spot:null,optB:'pause'};
// Sizes in CSS px, the same on every phone: one is 0.17 to 0.19 mm. Other action games use 11-15 mm for the attack button, 12-15 mm for the stick and 7-11 mm for the small buttons
const KEYS={L:[62,58],R:[62,58],J:[60,60],F:[74,74],Q:[52,52],T:[48,48],M:[48,48],W:[72,42],E:[76,42]};
const newPad=()=>({v:2,o:.9,lh:0,l:{s:1},p:{s:1},c:{s:1}}),padK=()=>!PORT?'l':DH<DW*1.5?'c':'p';
function padQ(){let q=SV.pad;if(!q||q.v!==2){SV.pad=newPad();if(q){SV.pad.o=q.o||.9;SV.pad.lh=q.lh?1:0}q=SV.pad}const k=padK();return q[k]||(q[k]={s:1})}
// padMax: the largest size at which both rows still fit. padB: what 100% means here (a tablet is held further out, so a bit larger). padS: the size in use
const hudH=()=>(PORT?77:26)*US/DPR,padMax=()=>{const W=DW/DPR,H=DH/DPR;return PORT?Math.min((W-52)/258,(W-58)/307,(H*.66-hudH()-22)/126):Math.min((W-108)/554,(H*.6-hudH()-14)/58)};
const padB=()=>Math.min(padMax(),Math.min(DW,DH)/DPR>=600?1.35:1),padS=()=>Math.min(padMax(),padB()*padQ().s);
let PB=8,PTOP=0,EV=0,EL='';// px under the buttons, top edge of the upper row, how far the USE button has come up and its last word
// where the corridor goes: under the numbers, above the buttons, as large as that allows. What is left over is shared out
function padView(){const W=DW/DPR,H=DH/DPR,k=padS(),top=hudH(),fr=H-top-(PORT?(KEYS.F[1]+KEYS.Q[1])*k+22:KEYS.L[1]*k+14),hs=Math.min(SH*W/(!PORT?280:W<600?170:200),fr),ex=fr-hs;
 PB=PORT?8+Math.min(64,ex*.28):10+Math.min(30,ex*.3);WS=hs/SH*DPR;STY=(top+ex*(PORT?.27:.35)+hs/2)*DPR}
const padTop=()=>PORT?74:26;// the bar with the infection and the gun stays free
const vib=ms=>{if(touchUI&&SV.vb!==0&&!adOn&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
const gunsN=()=>GO.reduce((n,id)=>n+(P&&P.own&&P.own[id]?1:0),0);
function touchLayout(){
 const q=padQ(),ed=state==='pad',k=padS(),u=DPR/US,W=DW/DPR,b=DH/DPR-PB,D={},m=PORT?12:14,w=id=>KEYS[id][0]*k,h=id=>KEYS[id][1]*k,put=(id,x,y)=>D[id]={id,x,y:y-h(id)/2,w:w(id),h:h(id)};// y: the middle of the button
 const xf=W-m-w('F'),xj=xf-10-w('J'),y1=b-h(PORT?'F':'L')/2,y2=PORT?b-h('F')-8-h('Q')/2:y1,xq=PORT?W-m-(w('F')+w('Q'))/2:xj-10-w('Q'),xw=xq-(PORT?8:12)-w('W');// RELOAD sits right above FIRE, or beside JUMP
 put('F',xf,b-h('F')/2);put('J',xj,b-h('J')/2);put('L',m,y1);put('R',m+w('L')+8,y1);const xt=PORT?m:m+w('L')*2+22;put('T',xt,y2);put('M',xt+w('T')+8,y2);put('W',xw,y2);put('Q',xq,y2);
 put('E',(!ed&&!q.E&&gunsN()<2?xq-(PORT?8:12):xw-8)-w('E'),y2);// USE sits right beside RELOAD until there is a second gun to change to
 if(SV.pad.lh){for(const i in D)D[i].x=W-D[i].x-D[i].w;const x=D.L.x;D.L.x=D.R.x;D.R.x=x}
 PTOP=Math.min(...Object.values(D).map(c=>c.y))*u;
 // only what is of use right now: no word for USE without something to use, no change of gun with one gun, and a first-time player sees just walk, jump and fire
 const first=tutOn()&&TUT.s<2,see={W:gunsN()>1?1:0,E:EV,T:first?0:1,M:first?0:1,Q:first&&P.own[P.g].m>0?0:1};
 TC=Object.values(D).filter(c=>ed||see[c.id]!==0).map(c=>{const o=q[c.id]||[0,0,1],ww=c.w*u*o[2],hh=c.h*u*o[2],x0=(c.x+c.w/2)*u,y0=(c.y+c.h/2)*u;
  return{id:c.id,v:ed||see[c.id]==null?1:see[c.id],x0,y0,x:Math.round(clamp(x0+o[0]*UW-ww/2,1,UW-ww-1)),y:Math.round(clamp(y0+o[1]*UH-hh/2,padTop(),UH-hh-1)),w:Math.round(ww),h:Math.round(hh)}})}
const nextGun=()=>{const o=GO.filter(id=>P.own[id]);return o[(o.indexOf(P.g)+1)%o.length]};
const LABT={elev:'LIFT',altar:'PERK +35%',valve:'VALVE',rack:'TAKE GUN',mbox:'WIND UP',brk:'LIGHT',safe:'CRACK IT',sw:'POWER',bv:'SHUT IT',nook:'HIDE',axec:'SMASH'};
// fill, fill while pressed, line
const PADC={L:['rgba(34,38,46,.72)','rgba(255,190,80,.5)','rgba(236,233,224,.8)'],T:['rgba(104,46,12,.72)','rgba(255,150,60,.6)','#ff9a4a'],M:['rgba(18,68,44,.72)','rgba(110,230,140,.55)','#7fe09a'],W:['rgba(50,58,74,.78)','rgba(190,205,235,.55)','#aebbd2'],E:['rgba(128,88,12,.86)','rgba(255,205,90,.75)',GLD],E0:['rgba(24,26,32,.6)','rgba(60,62,70,.6)','rgba(130,134,142,.6)']};PADC.R=PADC.J=PADC.L;PADC.Q=['rgba(64,52,22,.78)','rgba(255,214,110,.6)','#d8b860'];PADC.Q0=['rgba(150,30,18,.82)','rgba(255,214,110,.6)','#ffd0a0'];
// the largest of the baked pictures that fits
const fitP=(n,w,h)=>{let r=n+0;for(let i=1;i<4;i++){const f=pf(n+i);if(f.w<=w&&f.h<=h)r=n+i}return r};
function drawTouch(ed){
 const hv=!ed&&near&&!P.dead;EV=hv?Math.min(1,EV+.2):Math.max(0,EV-.08);if(hv)EL=rushLab()||(near.k==='vend'?'BUY $'+vendP():near.k==='lock'?(near.d.brk?'LOOK IN':P.ax?'AXE X'+P.ax:'NO AXE'):near.lb?lbOf(near):LABT[near.k]||LAB[near.k]||'USE');
 touchLayout();const al=SV.pad.o;
 for(const c of TC){const on=!ed&&(ctrl[c.id]||(c.id==='L'||c.id==='R')&&grabOn(c.id==='L'?-1:1)),mx=c.x+(c.w>>1),my=c.y+(c.h>>1),col=on?'#ffe9a8':'#fff',rd=c.id==='F'||c.id==='J'||c.id==='Q',r=c.w>>1;
  bx.globalAlpha=(on?1:al)*c.v;
  // pressed: a ring that shows around the thumb
  if(on){if(rd)pxC(mx,my,r+3,'rgba(255,200,90,.12)','rgba(255,224,150,.85)');else{const q='rgba(255,224,150,.85)';R(c.x,c.y-3,c.w,1,q);R(c.x,c.y+c.h+2,c.w,1,q);R(c.x-3,c.y,1,c.h,q);R(c.x+c.w+2,c.y,1,c.h,q)}}
  if(c.id==='F'){pxC(mx,my,r,on?'rgba(200,60,34,.62)':'rgba(140,26,20,.55)',on?'#ffd08a':'#ff7a66');const kx=mx+clamp(on?stk.dx*.6:0,-r*.45,r*.45),ky=my+clamp(on?stk.dy*.6:0,-r*.45,r*.45),big=r>=26,g=big?5:3,z=Math.max(3,Math.round(r*.18));
   pxC(kx,ky,Math.round(r*.52),on?'#e2503a':'rgba(214,62,44,.9)','#ffc0a8');const k=Math.round(kx),l=Math.round(ky)-(big?4:0);R(k-z-g+1,l,z,1,'#fff');R(k+g,l,z,1,'#fff');R(k,l-z-g+1,1,z,'#fff');R(k,l+g,1,z,'#fff');R(k-1,l,3,1,'#ffd08a');R(k,l-1,1,3,'#ffd08a');if(big)text(bx,'FIRE',k+1,Math.round(ky+r*.52)-8,'#fff',1,1,'#000');
   const n=big?4:3;for(const d of [-1,1])for(let i=0;i<n;i++)R(mx-n+1+i,my+d*(r-n-1)+(d<0?n-1-i:i-n+1),n*2-1-i*2,1,'rgba(255,220,200,.75)')}
  else if(c.id==='Q')drawRel(c,mx,my,r,on,ed);
  else{const act=c.id!=='E'||near&&!(near.k==='lock'&&lockBad(near))||ed,C=PADC[act?c.id:'E0'],hot=c.id==='M'&&!ed&&P.med>0&&infP()>=60,ln=on?'#ffe08a':(c.id==='E'&&near&&act&&!ed||hot)&&Math.sin(T*7)>0?'#fff':C[2];if(rd)pxC(mx,my,r,on?C[1]:C[0],ln);else rbox(c.x,c.y,c.w,c.h,on?C[1]:C[0],ln);
   if(c.id==='L'||c.id==='R'){const d=c.id==='L'?-1:1,n=Math.round(Math.min(c.w,c.h)*.3);for(const [e,k] of [[1,'#000'],[0,col]])for(let i=0;i<n;i++)R(Math.round(mx+d*(n/2-i))+(d<0?0:-1)+e,my-i+e,1,i*2+1,k)}
   else if(c.id==='J'){const n=Math.round(r*.5),lab=r>=14,t=my-Math.round(n*.8)-(lab?Math.round(r*.22):0);for(const [e,k] of [[1,'#000'],[0,col]]){for(let i=0;i<n;i++)R(mx-i+e,t+i+e,i*2+1,1,k);R(mx-(n>>1)+1+e,t+n+e,(n>>1)*2-1,Math.round(n*.55),k)}if(lab)text(bx,'JUMP',mx+1,my+Math.round(r*.36),col,1,1,'#000')}
   else if(c.id==='T'||c.id==='M'){const n=ed?3:c.id==='T'?P.fl:P.med,s=String(n),w=tw7(s);pic(c.id==='T'?fitP('t_torch',c.w-3,c.h-3):fitP('t_med',c.w-6,c.h-6),mx-(c.id==='T'?Math.round(c.w*.08):0),my-(c.id==='M'?Math.round(c.h*.06):0),1,0,n?1:.35);R(c.x+c.w-w-6,c.y+c.h-11,w+4,9,'rgba(0,0,0,.72)');T7(s,c.x+c.w-4,c.y+c.h-10,n?'#fff':'#ff6a5a',2)}
   else if(c.id==='W'){const g=ed?'smg':nextGun(),lab=c.h>=28;R(c.x+2,c.y+3,c.w-4,c.h-6,'rgba(140,152,176,.42)');inBox(c.x+1,c.y+1,c.w-2,c.h-2,()=>pic((pf('g_'+g).w<=c.w-4?'g_':'n_')+g,mx,lab?c.y+2+(c.h-9)/2:my));if(lab)text(bx,'NEXT GUN',mx,c.y+c.h-8,col,1,1,'#000')}
   else useTx(ed?'USE':EL,c.w-4,mx,my)}
  if(ed&&PADS.id===c.id){const q=Math.sin(T*8)>0?'#fff':GLD;R(c.x-2,c.y-2,c.w+4,1,q);R(c.x-2,c.y+c.h+1,c.w+4,1,q);R(c.x-2,c.y-2,1,c.h+4,q);R(c.x+c.w+1,c.y-2,1,c.h+4,q)}}
 bx.globalAlpha=1}
// the word on the USE button: large letters when there is room, else small ones, on two lines if need be, and without the little words if that is still too wide
const useCut=s=>{let c=0,m=1e9;for(let i=s.indexOf(' ');i>0;i=s.indexOf(' ',i+1)){const k=Math.max(tw(s.slice(0,i)),tw(s.slice(i+1)));if(k<m){m=k;c=i}}return c?[s.slice(0,c),s.slice(c+1)]:[s]};
const useWd=l=>Math.max(...l.map(q=>tw(q))),useLn=(s,w)=>{if(tw(s)<=w)return[s];let l=useCut(s);if(useWd(l)>w)l=useCut(s.replace(/ (THE|FOR|IT|RED|SLICE)(?= )/g,'').replace('SUPPLIES','ALL').replace('...',''));return l};
function useTx(s,w,mx,my){
 if(tw7(s)<=w+1){T7(s,mx,my-3,'#fff',1);return}const l=useLn(s,w);
 l.forEach((q,i)=>text(bx,q,mx,l.length>1?my-6+i*7:my-2,'#fff',1,1,'#000'))}
// RELOAD: the bullets of the gun in your hands, how many are in it, and a ring that empties with the magazine and runs round while he reloads
function drawRel(c,mx,my,r,on,ed){
 const o=P&&P.own[P.g],mg=o?magOf(P.g):1,rl=!ed&&P.rl>0,n=ed?mg:o.m,k=rl?1-P.rl/P.rlMax:n/mg,lo=ed||rl?0:lowMag(),fl=lo===2&&Math.sin(T*11)>0,C=lo===2?PADC.Q0:PADC.Q,g=relG(P&&P.g),N=Math.round(r*5.2);
 if(lo===2&&!on){const q=(T*1.5)%1,a=bx.globalAlpha;bx.globalAlpha=a*(1-q);pxC(mx,my,r+1+Math.round(q*4),'rgba(0,0,0,0)','#ff7a5a');bx.globalAlpha=a}
 pxC(mx,my,r,on?C[1]:C[0],on?'#ffe08a':fl?'#fff':'rgba(0,0,0,.6)');
 for(let i=0;i<N;i++){const a=i/N*Math.PI*2-Math.PI/2;R(mx+Math.cos(a)*(r-1.6),my+Math.sin(a)*(r-1.6),1,1,i/N<k?(rl?'#fff':lo?'#ffab5a':'#f0c848'):lo===2?(fl?'#ffd0a0':'#d8503a'):'#6a5a30')}
 const big=r>=13;inBox(mx-r+2,my-r+1,r*2-3,r*2-1,()=>pic(fitN(g,r*2-6,r*2-(big?11:6)),mx,my-(big?4:0),1,0,rl?.5:1));
 // two arrows chasing each other: the sign for reloading everywhere
 if(big)text(bx,rl?'...':String(n),mx+1,my+r-9,lo===2?'#fff':on?'#fff':'#ffe9b0',1,1,'#000');
 // the word stands above it, and an arrow head on the ring says which way it goes
 const hc=on||fl?'#fff':rl?'#fff':lo===2?'#ff8a6a':'#f0c848';for(let i=0;i<4;i++)R(mx+i,my-r-1+i,1,Math.max(1,6-i*2),hc);text(bx,'RELOAD',mx+1,c.y-7,on||fl?'#fff':lo===2?'#ff9a7a':'#ffe9b0',1,1,'#000')}
const relG=g=>'b_am_'+(g&&g!=='pistol'?g:'pistol');
// ---- arrange the buttons: drag them, resize them, flip them ----
function openPad(){PADS.id=null;PADS.spot=null;PADS.pid=null;PADS.back=state;setState('pad')}
function closePad(){PADS.pid=null;save();setState(PADS.back)}
function padDown(p,pid){let b=null,bd=1e9;for(const c of TC){if(p.x<c.x-3||p.x>c.x+c.w+3||p.y<c.y-3||p.y>c.y+c.h+3)continue;const d=Math.hypot(p.x-c.x-c.w/2,p.y-c.y-c.h/2);if(d<bd){bd=d;b=c}}
 PADS.id=b?b.id:null;if(b){PADS.pid=pid;PADS.ox=p.x-b.x-b.w/2;PADS.oy=p.y-b.y-b.h/2;PADS.mv=0;S.click();vib(8)}}
function padMove(p){const q=padQ(),c=TC.find(c=>c.id===PADS.id);if(!c)return;const o=q[c.id]||(q[c.id]=[0,0,1]),x=clamp(p.x-PADS.ox,c.w/2+1,UW-c.w/2-1),y=clamp(p.y-PADS.oy,padTop()+c.h/2,UH-c.h/2-1);
 if(!PADS.mv&&Math.hypot(x-c.x-c.w/2,y-c.y-c.h/2)<3)return;PADS.mv=1;o[0]=(x-c.x0)/UW;o[1]=(y-c.y0)/UH}
function padSize(d){const q=padQ(),i=PADS.id,f=v=>Math.round(clamp(v+d*.1,.6,1.6)*10)/10;if(i){const o=q[i]||(q[i]=[0,0,1]);o[2]=f(o[2])}else{const v=clamp(f(q.s),.7,1.5);if(d>0&&!padUp())return S.deny();q.s=v;resize()}save()}
const padUp=()=>padQ().s<1.5&&padB()*(padQ().s+.1)<=padMax()+.001;// is there room for larger buttons?
function padFlip(){SV.pad.lh=SV.pad.lh?0:1;for(const k of 'lpc')for(const i in PADN)if(SV.pad[k]&&SV.pad[k][i])SV.pad[k][i][0]*=-1;save()}
function drawPad(){
 dim(.5);drawTouch(1);if(PADS.pid!=null&&PADS.mv)return;const q=padQ(),i=PADS.id,k=i?(q[i]||[0,0,1])[2]:q.s,w=PORT?UW-8:204,rb=mH(18),bb=mH(22),h=36+rb*2+bb;
 // the panel looks for the emptiest place
 const S2=[];for(const y of PORT?[4,sB-h,sB+6]:[sT+2,3,UH-h-4])for(const x of PORT?[4]:[(UW-w)>>1,4,UW-w-4]){let a=0;for(const c of TC)a+=Math.max(0,Math.min(x+w,c.x+c.w)-Math.max(x,c.x))*Math.max(0,Math.min(y+h,c.y+c.h)-Math.max(y,c.y));S2.push([x,y,a])}
 const best=S2.reduce((a,b)=>b[2]<a[2]-60?b:a);if(!S2[PADS.spot]||S2[PADS.spot][2]>best[2]+250)PADS.spot=S2.indexOf(best);const [x,y]=S2[PADS.spot];
 panel(x,y,w,h);T7('BUTTONS',x+7,y+6,GLD);text(bx,i?'DRAG IT TO MOVE IT':'DRAG ANY BUTTON TO MOVE IT',x+w-7,y+8,'#b8bcc4',1,2);
 const row=(n,y,v,a,b,no)=>{const c=y+(rb>>1);T7(n,x+7,c-3,WHT2);const r=x+w-7,vw=v===null?44:34;btn(r-24,y,24,rb,'+',b,{dis:no});btn(r-24-vw-24,y,24,rb,'-',a);if(v===null){for(let j=0;j<4;j++)R(r-24-vw+4+j*9,c-5,7,10,SV.pad.o>PADO[j]-.01?GLD:'#3a3d45')}else T7(v,r-24-vw/2,c-3,GLD,1)};
 row(i?PADN[i]+' SIZE':'ALL SIZES',y+19,Math.round(k*100)+'%',()=>padSize(-1),()=>padSize(1),!i&&!padUp());
 const oi=PADO.findIndex(v=>v>SV.pad.o-.01);row('OPACITY',y+22+rb,null,()=>{SV.pad.o=PADO[Math.max(0,oi-1)];save()},()=>{SV.pad.o=PADO[Math.min(3,oi+1)];save()});
 const bw=(w-14-8)/3;btn(x+7,y+h-bb-7,bw,bb,'FLIP SIDES',padFlip);btn(x+7+bw+4,y+h-bb-7,bw,bb,'RESET',()=>{SV.pad=newPad();PADS.id=null;resize();save()});btn(x+7+bw*2+8,y+h-bb-7,bw,bb,'DONE',closePad,{pri:1});
 if(kp.Escape||kp.Enter)closePad()}
const PADO=[.3,.5,.7,.9];
// ---- settings ----
function openOpt(){PADS.optB=state;setState('opt')}
function closeOpt(){save();setState(PADS.optB)}
function drawOpt(){
 dim(.82);const w=Math.min(PORT?UW-10:236,UW-10),x=Math.round((UW-w)/2),rh=touchUI?mH(19)+3:20,ty=(rh-10)>>1,pw=touchUI?22:20,bb=mH(18),n=touchUI?5:3,h=34+n*rh+bb,y0=Math.max(3,Math.round((UH-h)/2));panel(x,y0,w,h);T7('SETTINGS',UW/2,y0+8,GLD,1);let y=y0+22;
 const vol=(n,k,def)=>{const v=SV[k]==null?def:SV[k],set=q=>{SV[k]=clamp(q,0,5);SV.mute=0;setVol();save()};T7(n,x+8,y+ty,WHT2);btn(x+w-8-pw,y,pw,rh-3,'+',()=>set(v+1));btn(x+w-90,y,pw,rh-3,'-',()=>set(v-1));for(let i=0;i<5;i++)R(x+w-65+i*7,y+3,5,rh-9,!SV.mute&&v>i?GLD:'#33363e');y+=rh};
 const tog=(n,k)=>{const on=SV[k]!==0;T7(n,x+8,y+ty,WHT2);btn(x+w-90,y,82,rh-3,on?'ON':'OFF',()=>{SV[k]=on?0:1;if(!on&&k==='vb')vib(40);save()},{grn:on});y+=rh};
 vol('SOUND','vs',5);vol('MUSIC','vm',4);tog('SCREEN SHAKE','sk');if(touchUI){tog('VIBRATION','vb');T7('BUTTONS',x+8,y+ty,WHT2);btn(x+w-90,y,82,rh-3,'ARRANGE',openPad,{gold:1});y+=rh}
 btn(UW/2-45,y0+h-bb-5,90,bb,'BACK',closeOpt,{pri:1});if(kp.Escape||kp.Enter)closeOpt()}
// a gear, drawn small
function gear(x,y,c){R(x+2,y,3,9,c);R(x-1,y+3,9,3,c);R(x,y+1,7,7,c);R(x+2,y+3,3,3,'#0b0c0f')}
