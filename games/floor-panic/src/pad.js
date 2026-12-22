// ================= settings, and the phone buttons: where they sit, how they look, and the screen where you arrange them =================
// SV.pad: o = how solid they are, lh = left-handed, l = sideways, p = upright, c = upright with little room under the picture (browser bars, tablets):
// {s: size of all, ID: [dx, dy, size]}, dx and dy as a share of the screen
const PADN={L:'LEFT',R:'RIGHT',F:'FIRE',J:'JUMP',T:'TORCH',M:'CURE',W:'NEXT GUN',E:'USE'},PADS={id:null,ox:0,oy:0,pid:null,back:'pause',spot:null,optB:'pause'};
const newPad=()=>({o:.9,lh:0,l:{s:1},p:{s:1},c:{s:1}}),padK=()=>!PORT?'l':Math.min((UH-sB-8)/208,UW/190)<.85?'c':'p',padQ=()=>{const q=SV.pad||(SV.pad=newPad()),k=padK();return q[k]||(q[k]={s:1})};
const padTop=()=>PORT?74:29;// the bar with the infection and the gun stays free
const vib=ms=>{if(touchUI&&SV.vb!==0&&!adOn&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
function touchLayout(){
 const q=padQ(),D=[],add=(id,x,y,w,h,o)=>D.push({id,x,y,w,h,...o}),cs=2.15/(US/DPR);
 if(padK()==='c'){// two rows over the whole width: the big four at the thumbs, the four small ones above them
  const rm=UH-sB-7,k=Math.min(UW/195,cs*1.35)*q.s,b=UH-3,m=4,g=3;let w=42*k,j=32*k,f=60*k,hb=60*k,ht=34*k;const v=Math.min(1,(UW-2*m-g-8)/(w*2+j+f));w*=v;j*=v;f*=v;
  const e=(rm-4)/(hb+ht),n=e>1?clamp((rm-24)/(hb+ht),1,1.2):e;hb*=n;ht*=n;f=Math.min(f,hb);const xj=UW-m-f-4-j,t=b-hb-4-ht,rw=(UW-m-xj-g)/2;
  add('L',m,b-hb,w,hb);add('R',m+w+g,b-hb,w,hb);add('J',xj,b-hb,j,hb);add('F',UW-m-f,b-hb/2-f/2,f,f);
  add('T',m,t,w,ht);add('M',m+w+g,t,w,ht);add('E',xj,t,rw,ht);add('W',xj+rw+g,t,rw,ht)}
 else if(PORT){const s=Math.min(1,cs,(UH-sB-8)/208,UW/190)*q.s,b=UH-9,m=5,f=80*s;
  add('L',m,b-62*s,50*s,62*s);add('R',m+53*s,b-62*s,50*s,62*s);add('F',UW-m-f,b-f,f,f);add('J',UW-m-f,b-f-56*s,f,50*s);add('W',UW-m-f,b-f-102*s,f,41*s);
  add('T',m,b-111*s,50*s,44*s);add('M',m+53*s,b-111*s,50*s,44*s);add('E',m,b-154*s,103*s,37*s)}
 else{const s=Math.min(1,cs,UW/422)*q.s,b=UH-3,m=5,f=78*s,a=57*s,g=3,jw=55*s,x1=m+2*a+g,x2=UW-m-f-6-jw;
  add('L',m,b-57*s,a,57*s);add('R',m+a+g,b-57*s,a,57*s);add('F',UW-m-f,b-f,f,f);add('J',x2,b-57*s,jw,57*s);
  // four cells between the thumbs, so nothing ever covers the corridor
  const av=x2-x1-10,w=Math.max(34,Math.min(76,(av-g)/2)),h=(57*s-g)/2,x=x1+5+(av-w*2-g)/2;['T','E','M','W'].forEach((id,i)=>add(id,x+(i%2)*(w+g),b-57*s+(i>>1)*(h+g),w,h))}
 const lh=SV.pad.lh,mid=i=>{const c=D.find(c=>c.id===i);return c.x+c.w/2};
 TC=D.map(c=>{const o=q[c.id]||[0,0,1],w=c.w*o[2],h=c.h*o[2],y0=c.y+c.h/2,x0=lh?UW-mid(c.id==='L'?'R':c.id==='R'?'L':c.id):c.x+c.w/2;
  return{id:c.id,x0,y0,x:Math.round(clamp(x0+o[0]*UW-w/2,1,UW-w-1)),y:Math.round(clamp(y0+o[1]*UH-h/2,padTop(),UH-h-1)),w:Math.round(w),h:Math.round(h)}})}
const nextGun=()=>{const o=GO.filter(id=>P.own[id]);return o[(o.indexOf(P.g)+1)%o.length]};
const LABT={altar:'PERK +35%',valve:'VALVE',rack:'TAKE GUN',mbox:'WIND UP',brk:'LIGHT',safe:'CRACK IT'};
// fill, fill while pressed, line
const PADC={L:['rgba(34,38,46,.72)','rgba(255,190,80,.5)','rgba(236,233,224,.8)'],T:['rgba(104,46,12,.72)','rgba(255,150,60,.6)','#ff9a4a'],M:['rgba(18,68,44,.72)','rgba(110,230,140,.55)','#7fe09a'],W:['rgba(50,58,74,.78)','rgba(190,205,235,.55)','#aebbd2'],E:['rgba(128,88,12,.86)','rgba(255,205,90,.75)',GLD],E0:['rgba(24,26,32,.6)','rgba(60,62,70,.6)','rgba(130,134,142,.6)']};PADC.R=PADC.J=PADC.L;
function drawTouch(ed){
 touchLayout();const al=SV.pad.o;
 for(const c of TC){const on=!ed&&ctrl[c.id],mx=c.x+(c.w>>1),my=c.y+(c.h>>1),col=on?'#ffe9a8':'#fff',wide=c.w>c.h*1.45;
  bx.globalAlpha=on?1:al;
  if(c.id==='F'){const r=c.w>>1;pxC(mx,my,r,on?'rgba(200,60,34,.62)':'rgba(140,26,20,.55)',on?'#ffd08a':'#ff7a66');const kx=mx+clamp(on?stk.dx*.6:0,-r*.45,r*.45),ky=my+clamp(on?stk.dy*.6:0,-r*.45,r*.45);
   pxC(kx,ky,Math.round(r*.52),on?'#e2503a':'rgba(214,62,44,.9)','#ffc0a8');const k=Math.round(kx),l=Math.round(ky)-(r>=24?3:0),z=Math.max(4,Math.round(r*.18));R(k-z-4,l,z,1,'#fff');R(k+5,l,z,1,'#fff');R(k,l-z-4,1,z,'#fff');R(k,l+5,1,z,'#fff');R(k-1,l,3,1,'#ffd08a');R(k,l-1,1,3,'#ffd08a');if(r>=24)text(bx,'FIRE',k+1,l+Math.round(r*.52)-6,'#fff',1,1,'#000');
   for(const d of [-1,1])for(let i=0;i<4;i++)R(mx-3+i,my+d*(r-5)+(d<0?3-i:i-3),7-i*2,1,'rgba(255,220,200,.75)')}
  else{const act=c.id!=='E'||near||ed,C=PADC[act?c.id:'E0'],ln=on?'#ffe08a':c.id==='E'&&near&&!ed&&Math.sin(T*7)>0?'#fff':C[2];rbox(c.x,c.y,c.w,c.h,on?C[1]:C[0],ln);
   if(c.id==='L'||c.id==='R'){const d=c.id==='L'?-1:1,n=Math.round(Math.min(c.w,c.h)*.3);for(const [e,k] of [[1,'#000'],[0,col]])for(let i=0;i<n;i++)R(Math.round(mx+d*(n/2-i))+(d<0?0:-1)+e,my-i+e,1,i*2+1,k)}
   else if(c.id==='J'){const n=Math.round(Math.min(c.w,c.h)*.26),t=my-n-(c.h>=34?2:0);for(const [e,k] of [[1,'#000'],[0,col]]){for(let i=0;i<n;i++)R(mx-i+e,t+i+e,i*2+1,1,k);R(mx-(n>>1)+1+e,t+n+e,(n>>1)*2-1,Math.round(n*.6),k)}if(c.h>=34)text(bx,'JUMP',mx,c.y+c.h-9,col,1,1,'#000')}
   else if(c.id==='T'||c.id==='M'){const t=c.id==='T',n=ed?3:t?P.fl:P.med,im=t?'i_torch':'m_med',cc=n?col:'#ff6a5a',f=pf(im),big=c.w>=56;
    if(wide){const k=Math.min(1,(c.h-3)/f.h),ix=c.x+3+f.w*k/2+(big?3:0);pic(im,ix,my,k,0,n?1:.35);const tx=Math.round((ix+f.w*k/2+c.x+c.w)/2),z=big&&c.h>=20?2:1;T7('X',tx-3-z*2,my+(z>1?0:-3),cc,1);T7(String(n),tx+1+z,my-(z>1?7:3),cc,0,z)}
    else{const k=Math.min(1,(c.h-13)/f.h,(c.w-6)/f.w);pic(im,mx-(t?c.w*.2:0),my-(t?0:6),t?Math.min(1,(c.h-4)/f.h):k,0,n?1:.35);if(t){T7('X'+n,mx+c.w*.2,my-3,cc,1)}else T7('X'+n,mx,c.y+c.h-10,cc,1)}}
   else if(c.id==='W'){const g=ed?'smg':nextGun(),one=!ed&&g===P.g,f=pf('g_'+g),k=Math.min(1,(c.w-6)/f.w,(c.h-(c.h>=26?10:4))/f.h);R(c.x+3,c.y+3,c.w-6,c.h-(c.h>=26?13:6),'rgba(140,152,176,.5)');pic('g_'+g,mx,c.h>=26?c.y+3+(c.h-13)/2:my,k,0,one?.4:1);if(c.h>=26)text(bx,one?'ONE GUN':c.w>=40?'NEXT GUN':'NEXT',mx,c.y+c.h-8,one?'#8a8f9a':col,1,1,'#000')}
   else{const s=ed||!near?'USE':near.k==='vend'?'BUY $'+vendP():LABT[near.k]||LAB[near.k]||'USE';tw7(s)<=c.w-4?T7(s,mx,my-3,act?'#fff':'#7d8189',1):text(bx,s,mx,my-2,act?'#fff':'#7d8189',1,1,'#000')}}
  if(ed&&PADS.id===c.id){const q=Math.sin(T*8)>0?'#fff':GLD;R(c.x-2,c.y-2,c.w+4,1,q);R(c.x-2,c.y+c.h+1,c.w+4,1,q);R(c.x-2,c.y-2,1,c.h+4,q);R(c.x+c.w+1,c.y-2,1,c.h+4,q)}}
 bx.globalAlpha=1}
// ---- arrange the buttons: drag them, resize them, flip them ----
function openPad(){PADS.id=null;PADS.spot=null;PADS.pid=null;PADS.back=state;setState('pad')}
function closePad(){PADS.pid=null;save();setState(PADS.back)}
function padDown(p,pid){let b=null,bd=1e9;for(const c of TC){if(p.x<c.x-3||p.x>c.x+c.w+3||p.y<c.y-3||p.y>c.y+c.h+3)continue;const d=Math.hypot(p.x-c.x-c.w/2,p.y-c.y-c.h/2);if(d<bd){bd=d;b=c}}
 PADS.id=b?b.id:null;if(b){PADS.pid=pid;PADS.ox=p.x-b.x-b.w/2;PADS.oy=p.y-b.y-b.h/2;PADS.mv=0;S.click();vib(8)}}
function padMove(p){const q=padQ(),c=TC.find(c=>c.id===PADS.id);if(!c)return;const o=q[c.id]||(q[c.id]=[0,0,1]),x=clamp(p.x-PADS.ox,c.w/2+1,UW-c.w/2-1),y=clamp(p.y-PADS.oy,padTop()+c.h/2,UH-c.h/2-1);
 if(!PADS.mv&&Math.hypot(x-c.x-c.w/2,y-c.y-c.h/2)<3)return;PADS.mv=1;o[0]=(x-c.x0)/UW;o[1]=(y-c.y0)/UH}
function padSize(d){const q=padQ(),i=PADS.id,f=v=>Math.round(clamp(v+d*.1,.6,1.6)*10)/10;if(i){const o=q[i]||(q[i]=[0,0,1]);o[2]=f(o[2])}else q.s=clamp(f(q.s),.7,1.4);save()}
function padFlip(){SV.pad.lh=SV.pad.lh?0:1;for(const k of 'lpc')for(const i in PADN)if(SV.pad[k]&&SV.pad[k][i])SV.pad[k][i][0]*=-1;save()}
function drawPad(){
 dim(.5);drawTouch(1);if(PADS.pid!=null&&PADS.mv)return;const q=padQ(),i=PADS.id,k=i?(q[i]||[0,0,1])[2]:q.s,w=PORT?UW-8:204,h=94;
 // the panel looks for the emptiest place
 const S2=[];for(const y of PORT?[4,sB-h,sB+6]:[sT+2,3,UH-h-4])for(const x of PORT?[4]:[(UW-w)>>1,4,UW-w-4]){let a=0;for(const c of TC)a+=Math.max(0,Math.min(x+w,c.x+c.w)-Math.max(x,c.x))*Math.max(0,Math.min(y+h,c.y+c.h)-Math.max(y,c.y));S2.push([x,y,a])}
 const best=S2.reduce((a,b)=>b[2]<a[2]-60?b:a);if(!PADS.spot||S2.find(s=>s[0]===PADS.spot[0]&&s[1]===PADS.spot[1])[2]>best[2]+250)PADS.spot=best;const [x,y]=PADS.spot;
 panel(x,y,w,h);T7('BUTTONS',x+7,y+6,GLD);text(bx,i?'DRAG IT TO MOVE IT':'DRAG ANY BUTTON TO MOVE IT',x+w-7,y+8,'#b8bcc4',1,2);
 const row=(n,y,v,a,b)=>{T7(n,x+7,y+6,WHT2);const r=x+w-7,vw=v===null?44:34;btn(r-22,y,22,18,'+',b);btn(r-22-vw-22,y,22,18,'-',a);if(v===null){for(let j=0;j<4;j++)R(r-22-vw+4+j*9,y+4,7,10,SV.pad.o>PADO[j]-.01?GLD:'#3a3d45')}else T7(v,r-22-vw/2,y+6,GLD,1)};
 row(i?PADN[i]+' SIZE':'ALL SIZES',y+19,Math.round(k*100)+'%',()=>padSize(-1),()=>padSize(1));
 const oi=PADO.findIndex(v=>v>SV.pad.o-.01);row('OPACITY',y+40,null,()=>{SV.pad.o=PADO[Math.max(0,oi-1)];save()},()=>{SV.pad.o=PADO[Math.min(3,oi+1)];save()});
 const bw=(w-14-8)/3;btn(x+7,y+h-29,bw,22,'FLIP SIDES',padFlip);btn(x+7+bw+4,y+h-29,bw,22,'RESET',()=>{SV.pad=newPad();PADS.id=null;save()});btn(x+7+bw*2+8,y+h-29,bw,22,'DONE',closePad,{pri:1});
 if(kp.Escape||kp.Enter)closePad()}
const PADO=[.3,.5,.7,.9];
// ---- settings ----
function openOpt(){PADS.optB=state;setState('opt')}
function closeOpt(){save();setState(PADS.optB)}
function drawOpt(){
 dim(.82);const w=Math.min(PORT?UW-10:236,UW-10),x=Math.round((UW-w)/2),rh=touchUI?22:20,n=touchUI?5:3,h=26+n*rh+26,y0=Math.max(3,Math.round((UH-h)/2));panel(x,y0,w,h);T7('SETTINGS',UW/2,y0+8,GLD,1);let y=y0+22;
 const vol=(n,k,def)=>{const v=SV[k]==null?def:SV[k],set=q=>{SV[k]=clamp(q,0,5);SV.mute=0;setVol();save()};T7(n,x+8,y+5,WHT2);btn(x+w-28,y,20,rh-3,'+',()=>set(v+1));btn(x+w-28-62,y,20,rh-3,'-',()=>set(v-1));for(let i=0;i<5;i++)R(x+w-67+i*7,y+3,5,rh-9,!SV.mute&&v>i?GLD:'#33363e');y+=rh};
 const tog=(n,k)=>{const on=SV[k]!==0;T7(n,x+8,y+5,WHT2);btn(x+w-90,y,82,rh-3,on?'ON':'OFF',()=>{SV[k]=on?0:1;if(!on&&k==='vb')vib(40);save()},{grn:on});y+=rh};
 vol('SOUND','vs',5);vol('MUSIC','vm',4);tog('SCREEN SHAKE','sk');if(touchUI){tog('VIBRATION','vb');T7('BUTTONS',x+8,y+5,WHT2);btn(x+w-90,y,82,rh-3,'ARRANGE',openPad,{gold:1});y+=rh}
 btn(UW/2-45,y0+h-23,90,18,'BACK',closeOpt,{pri:1});if(kp.Escape||kp.Enter)closeOpt()}
// a gear, drawn small
function gear(x,y,c){R(x+2,y,3,9,c);R(x-1,y+3,9,3,c);R(x,y+1,7,7,c);R(x+2,y+3,3,3,'#0b0c0f')}
