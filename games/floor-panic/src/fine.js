// ================= the fine canvas of the menus: letters and plates =================
// While you play, one HUD pixel is US screen pixels. The title and every menu get a canvas HR times as fine, so that letters, plates and pictures are as fine as the world behind them.
// All positions stay in HUD units. HQ = canvas pixels per painted dot of plates and pictures, about the size of a dot of the world.
let HQ=1,HRC=0;// HRC: the size the painted letters and plates are kept for, also while you play
const menuUp=()=>!PLAYS.has(state)&&state!=='pad';
function hudRes(){
 const d=US<6?1:US%2===0?2:US%3===0?3:US>10?US/Math.round(US/3):1,n=menuUp()?Math.round(US/d):1;if(n===HR&&cv.width===UW*n&&cv.height===UH*n)return;
 HR=n;HQ=n>1?clamp(Math.round(WS*.43*HR/US),1,3):1;if(n>1&&n*10+HQ!==HRC){for(const c of [TCF,PLC,LMC,STF,LGC,TRY,FTC])c.clear();HRC=n*10+HQ}cv.width=UW*HR;cv.height=UH*HR;bx.setTransform(HR,0,0,HR,0,0);bx.imageSmoothingEnabled=false;if(n>1)for(let i=0;i<5;i++)housePic(i)}
// ---- letters: lines on a grid of 5 x 7 points, so one drawing serves every size. Numbers are x,y pairs, | lifts the pen, z closes the line, a single point is a dot ----
const GLY={A:'06 01 10 30 41 46|03 43',B:'00 30 41 42 33 44 45 36 06 z|03 33',C:'41 30 10 01 05 16 36 45',D:'00 30 41 45 36 06 z',E:'40 00 06 46|03 33',F:'40 00 06|03 33',G:'41 30 10 01 05 16 36 45 43 23',H:'00 06|40 46|03 43',I:'10 16|00 20|06 26',J:'40 45 36 16 05',K:'00 06|40 41 13 45 46|03 13',L:'00 06 46',M:'06 00|00 23 40|40 46',N:'06 00|01 45|46 40',O:'10 30 41 45 36 16 05 01 z',P:'06 00 30 41 42 33 03',Q:'10 30 41 45 36 16 05 01 z|24 46',R:'06 00 30 41 42 33 03|23 45 46',S:'41 30 10 01 02 13 33 44 45 36 16 05',T:'00 40|20 26',U:'00 05 16 36 45 40',V:'00 03 26 43 40',W:'00 06|06 23 46|46 40',X:'00 01 45 46|40 41 05 06',Y:'00 01 23 41 40|23 26',Z:'00 40 41 05 06 46',
 '0':'10 30 41 45 36 16 05 01 z','1':'01 10 16|06 26','2':'01 10 30 41 42 05 06 46','3':'01 10 30 41 42 33 44 45 36 16 05|23 33','4':'36 30|30 04 44','5':'40 00 02 32 43 45 36 16 05','6':'40 20 02 05 16 36 45 44 33 03','7':'00 40 41 24 26','8':'10 30 41 42 33 44 45 36 16 05 04 13 02 01 z|13 33','9':'06 26 44 41 30 10 01 02 13 43',
 '/':'40 06',':':'01|05','.':'06',',':'16 07','!':'00 03|06','?':'01 10 30 41 42 24|26','$':'41 30 10 01 02 13 33 44 45 36 16 05|20 26','+':'21 25|03 43','-':'03 23','%':'40 06|00 10 11 01 z|35 45 46 36 z',"'":'00 01','(':'20 02 04 26',')':'00 22 24 06','#':'10 16|30 36|02 42|04 44','*':'21 25|02 44|42 04','=':'02 22|04 24','"':'00 01|20 21','[':'10 00 06 16',']':'00 10 16 06','<':'30 03 36','>':'00 33 06'};
const GLT={G:'41 30 10 01 05 16 46 43 23',N:'06 00|00 46|46 40',M:'06 00|00 23 40|40 46'};// small letters that need a shape of their own
const GLS=new Set('MNW%#$'),GLU=new Set('MNW');// too many lines for a narrow letter: thinner ones there
// on small windows a small letter is only 6 x 10 dots: these five are set dot by dot there
const GPX={M:'110011 111111 111111 111111 110011 110011 110011 110011 110011 110011',N:'110011 111011 111011 111111 111111 110111 110111 110011 110011 110011',W:'110011 110011 110011 110011 110011 110011 111111 111111 111111 110011','%':'110001 110011 000110 000110 001100 001100 011000 011000 110011 100011',$:'001100 011110 110100 110100 011110 001011 001011 111110 001100 000000'};
const TCF=new Map();
// draws one letter w x h dots large at x,y with lines of s dots
function glyph(g,ch,x,y,w,h,s,sm,s2){const q=sm&&GLT[ch]||GLY[ch];if(!q)return;const n=(W7[ch]||3)-1,W=w-s,H=h-s,c=Math.max(1,Math.round(Math.min(W/4,H/6)*.98)),mx=Math.round(W/2),my=Math.round(H/2),
 X=v=>x+s/2+(n===4?[0,c,mx,W-c,W][v]:n?Math.round(W*v/n):0),Y=v=>y+s/2+(v>6?H+c:[0,c,Math.round((my+c)/2),my,Math.round((my+H-c)/2),H-c,H][v]);
 // (upright lines keep their weight, only slanted ones get thinner)
 const e=n?0:s*.3,th=s2&&GLU.has(ch);g.save();g.beginPath();g.rect(x-e,y,w+e*2,ch===','?h*1.3:h);g.clip();for(const l of q.split('|')){const p=l.split(' ');g.beginPath();g.lineWidth=s2&&!(th&&p.length===2&&p[0][0]===p[1][0])?s2:s;if(p.length===1){const a=X(+p[0][0]),b=Y(+p[0][1]);g.moveTo(a-.01,b);g.lineTo(a+.01,b)}else p.forEach((t,i)=>{if(t==='z')g.closePath();else{const a=X(+t[0]),b=Y(+t[1]);i?g.lineTo(a,b):g.moveTo(a,b)}});g.stroke()}g.restore()}
// a line of words, painted once: lit from above, a dark edge around it and a shadow below
function words(s,col,k,sh,sm){const key=(sm?'s':'b')+k+'|'+s+'|'+col+'|'+(sh||'');let t=TCF.get(key);if(t)return t;
 const u=HR*k,cw=sm?3:5,H=(sm?5:7)*u,sw=Math.max(1,Math.round((sm?.94:1.22)*u)),st=Math.max(1,Math.round((sm?.74:1.05)*u)),wu=sm?s.length*4-1:tw7(s),pd=Math.ceil(HR*(k>1?1.6:1)),W=Math.round(wu*u)+pd*2,hh=H+pd*2,mask=mk(Math.max(1,W),hh),m=mask.getContext('2d');
 m.lineCap='square';m.lineJoin='miter';m.miterLimit=3;m.strokeStyle='#fff';let x=pd;
 for(const ch of s){const n=W7[ch]||3,w=sm?(n<3?1:3):n;if(sm&&u===2&&GPX[ch]){m.fillStyle='#fff';GPX[ch].split(' ').forEach((r,j)=>{for(let i=0;i<6;i++)if(r[i]==='1')m.fillRect(Math.round(x)+i,pd+j,1,1)});x+=8;continue}glyph(m,ch,Math.round(x+(sm&&w<3?u:0)),pd,w*u,H,sw,sm,GLS.has(ch)&&(sm||k<2)?st:0);x+=(sm?4:n+1)*u}
 const tint=(c)=>{const q=mk(mask.width,hh),g=q.getContext('2d');g.drawImage(mask,0,0);g.globalCompositeOperation='source-in';if(typeof c==='function')c(g);else{g.fillStyle=c;g.fillRect(0,0,W,hh)}return q};
 const face=tint(g=>{g.fillStyle=col;g.fillRect(0,0,W,hh);const l=g.createLinearGradient(0,pd,0,pd+H);l.addColorStop(0,'rgba(255,255,255,.3)');l.addColorStop(.42,'rgba(255,255,255,0)');l.addColorStop(.58,'rgba(0,0,0,0)');l.addColorStop(1,'rgba(10,6,20,.3)');g.globalCompositeOperation='source-atop';g.fillStyle=l;g.fillRect(0,0,W,hh);
  if(u>=6){g.globalAlpha=k>1?.24:.16;g.drawImage(wearC(),0,0);g.globalAlpha=1}});
 // a thin bright rim on top and a dark one below make them stand out like cut metal
 if(u>=4){const rim=(dy,c)=>{const q=tint(c),g=q.getContext('2d');g.globalCompositeOperation='destination-out';g.drawImage(mask,0,dy);const f=face.getContext('2d');f.globalCompositeOperation='source-atop';f.drawImage(q,0,0)},e=Math.max(1,Math.round(u*.16));rim(e,'rgba(255,255,255,.42)');rim(-e,'rgba(0,0,0,.36)')}
 t=mk(mask.width,hh);const g=t.getContext('2d');if(sh){const q=tint(sh),a=Math.max(1,Math.round(HR*(k>1?.5:.3))),b=Math.max(1,Math.round(HR*(sm?.62:.8)*(k>1?1.25:1)));g.globalAlpha=k>1||!sm?.62:.5;for(const [i,j] of [[-a,0],[a,0],[0,-a],[0,a]])g.drawImage(q,i,j);g.globalAlpha=.9;g.drawImage(q,Math.round(b*.6),b);g.globalAlpha=1}
 g.drawImage(face,0,0);t.pd=pd;t.uw=wu*k;if(TCF.size>170)TCF.delete(TCF.keys().next().value);TCF.set(key,t);return t}
const snapU=v=>Math.round(v*HR)/HR;
function fineT(s,x,y,col,al,k,sh,sm){const t=words(s,col,k,sh,sm);if(al===1)x-=t.uw/2;else if(al===2)x-=t.uw;bx.drawImage(t,snapU(x)-t.pd/HR,snapU(y)-t.pd/HR,t.width/HR,t.height/HR)}
// scratches and flaked paint for large letters
let WEC=null;
function wearC(){if(WEC)return WEC;const n=256,c=mk(1024,96),g=c.getContext('2d'),im=g.createImageData(1024,96),D=im.data;for(let y=0;y<96;y++)for(let x=0;x<1024;x++){const a=nn(NC,x*2+7,y*2),b=nn(NF,x+31,y+9),h=nn(NHH,x*2+y,y*3+40);const v=(a>.6&&b>.42?1:0)+(h>.86?.7:0);const i=(y*1024+x)*4;D[i]=20;D[i+1]=14;D[i+2]=18;D[i+3]=Math.min(255,v*230)}g.putImageData(im,0,0);return WEC=c}
// ---- plates: heights and colours of every dot become light and shade under a lamp that hangs above them ----
const PLC=new Map(),DPU=()=>HR/HQ;// painted plates, dots per HUD unit
function relief(W,H,D,Z,C,o={}){const q=mk(W,H),g=q.getContext('2d'),im=g.createImageData(W,H),d=im.data,sp=(o.sp==null?.3:o.sp)*255,la=o.la==null?1:o.la,D2=D*.5,W4=W*4;
 for(let y=0,i=0,j=0;y<H;y++){const v=(y+.5)/H,vv=v*v*.85;let t=1;for(let x=0;x<W;x++,i++,j+=4){if(!(x&3)&&la){const u=(x+2)/W*2-1,p=1.2-Math.sqrt(u*u*.55+vv)*.72;t=1+la*((p<.5?.5:p>1.2?1.2:p)-1)}const a=C[j+3];if(!a)continue;
   const z=Z[i],zl=x&&C[j-1]?Z[i-1]:z,zr=x<W-1&&C[j+7]?Z[i+1]:z,zu=y&&C[j-W4+3]?Z[i-W]:z,zd=y<H-1&&C[j+W4+3]?Z[i+W]:z,gx=(zr-zl)*D2,gy=(zd-zu)*D2,l=1/Math.sqrt(gx*gx+gy*gy+1);
   let f=(gx*.34+gy*.74+.58)*l,h=(gx*.19+gy*.42+.89)*l;if(f<0)f=0;if(h<0)h=0;h*=h;h*=h;h*=h;const s=h*h*h*sp*t,k=(.4+.95*f)*t;
   d[j]=C[j]*k*(.95+.08*t)+s;d[j+1]=C[j+1]*k+s*.97;d[j+2]=C[j+2]*k*(1.14-.17*t)+s*.9;d[j+3]=a}}
 g.putImageData(im,0,0);return q}
// k: 0 a raised plate (buttons), 1 a frame with a dark floor (panels, cards), 2 a small strip
// two buffers for all of them, so that opening a menu leaves no litter behind
let ZBF=new Float32Array(0),CBF=ZBF;
function bufZ(n){if(ZBF.length<n){ZBF=new Float32Array(n*1.3|0);CBF=new Float32Array(ZBF.length*4)}else{ZBF.fill(0,0,n);CBF.fill(0,0,n*4)}}
function plateC(w,h,c,k,rv){const D=DPU(),W=Math.max(1,Math.round(w*D)),H=Math.max(1,Math.round(h*D)),A=hex(c),A0=A[0],A1=A[1],A2=A[2],sd=(w*7+h*13+k*31)|0,bv=k===2?1.1:k?1.3:1.5,dk=A0+A1+A2<120?.1:0,d3=3/D,d2=2/D,d4=4/D,far=k===1?bv+8.6:99999;bufZ(W*H);const Z=ZBF,C=CBF;
 for(let y=0;y<H;y++){const Y=(y+.5)/D,ey=Math.min(Y,h-Y);for(let x=0;x<W;x++){const i=y*W+x,j=i*4,X=(x+.5)/D,ex=X<w-X?X:w-X,e=ex<ey?ex:ey;if(e<.5){C[j]=5;C[j+1]=5;C[j+2]=7;C[j+3]=235;continue}
  const a=nn(NC,x*d3+sd,y*d3),b=nn(NF,x+sd,y+sd*3);let m=.9+(a-.5)*.34+(b-.5)*.16,r=A0,g=A1,B=A2,z=(b-.5)*.12+(a-.5)*.3;
  if(e>far){m*=.34+dk;z+=bv*.72-1.1}// the dark floor of a panel, away from its frame
  else{z+=Math.min(1,(e-.5)/bv)*bv*.72;if(k===1){const f=e-1.6-bv;if(f>0){z-=Math.min(1,f/.9)*1.1;m*=.5-.16*Math.min(1,f/7)+dk}}else if(nn(NHH,x*d2+y*.5,y*d4+sd)>.84){z-=.16;m*=.86}}
  // paint is gone along the edges and where many hands were, rust creeps in there
  if(k<2){const wr=b*.62+a*.55+(e<2.2?.3:e<3.4?.12:0)-(k?.12:0);if(wr>.93){const q=wr>1.02?1:.55,l=.62*q;z-=.22*q;if(q===1){r+=(150-r)*l;g+=(154-g)*l;B+=(160-B)*l}else{r+=(92-r)*l;g+=(58-g)*l;B+=(38-B)*l}}}
  Z[i]=z;C[j]=r*m;C[j+1]=g*m;C[j+2]=B*m;C[j+3]=255}}
 if(rv){const u=k===1?1.1:.55;for(const X of [3.7,w-3.7])for(const Y of [3.7,h-3.7])for(let y=Math.max(0,Math.floor((Y-2)*D));y<Math.min(H,(Y+2)*D);y++)for(let x=Math.max(0,Math.floor((X-2)*D));x<Math.min(W,(X+2)*D);x++){const q=Math.hypot((x+.5)/D-X,(y+.5)/D-Y),i=y*W+x,j=i*4;if(q<1.25){Z[i]+=Math.sqrt(1-q*q/1.5625)*.95;C[j]=C[j]*u+66;C[j+1]=C[j+1]*u+68;C[j+2]=C[j+2]*u+72}else if(q<1.95){C[j]*=.62;C[j+1]*=.62;C[j+2]*=.62}}}
 return relief(W,H,D,Z,C,{sp:k===1?.14:.3,la:k===2?.7:1})}
function slabP(x,y,w,h,c,k=0,rv=0){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);const q=w+'|'+h+c+k+rv;let p=PLC.get(q);if(!p){if(PLC.size>140)PLC.clear();PLC.set(q,p=plateC(w,h,c,k,rv))}bx.drawImage(p,x,y,w,h)}
// a tray for a picture: sunk in, with a lamp over it. Scratched tin, planks for the brown ones, sacking for the green ones
function trayF(w,h,c,d){const D=DPU(),W=Math.round(w*D),H=Math.round(h*D);bufZ(W*H);const Z=ZBF,C=CBF,A=hex(c),B=hex(d),wood=A[0]>A[2]+16,sack=!wood&&A[1]>A[0]+10,ph=h>44?11:h>26?9:7,sd=w*7+h*13;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,j=i*4,X=(x+.5)/D,Y=(y+.5)/D,e=Math.min(X,Y,w-X,h-Y);C[j+3]=255;if(e<.5){C[j]=5;C[j+1]=5;C[j+2]=7;continue}
  const u=(X-w/2)/(w*.6),v=(Y+h*.1)/(h*1.12),t=clamp(1.06-Math.sqrt(u*u*.8+v*v),0,1),a=nn(NC,X*4+sd,Y*4),b=nn(NF,x+sd,y);let m=1,z=0;
  if(wood){const p=Math.floor((Y+3)/ph),r=(Y+3)%ph,gr=nn(NHH,X*1.6+p*61+sd,(Y+p*29)*4);m=.8+gr*.4+(b-.5)*.1;z=gr*.5;if(r<.55){z-=.9;m*=.5}else if(r<1.1)z-=.2;const s=(p*47+sd)%(w-8)+4,dx=X-s,dy=r-ph/2;if(dx*dx+dy*dy<.49){m*=.5;z-=.4}if(Math.abs(X-((p*83+sd)%(w-10)+5))<.32&&r>.5){m*=.5;z-=.6}}
  else if(sack){const f=Math.sin(X*4.2)*Math.sin(Y*4.2);m=.86+f*.07+(a-.5)*.4;z=f*.24+(a-.5)*.6}
  else{const s=nn(NVV,(X*2+Y*3+sd)&255,Y*2);m=.86+(nn(NHH,X*2+sd,Y*5)-.5)*.26+(a-.5)*.3+(b-.5)*.1;z=(a-.5)*.4+(b-.5)*.1;if(s>.9){m*=1.14;z-=.16}if(a>.74&&b>.5)m*=.84}
  // the shade of the frame falls in from above
  m*=Y<2.4?.42+.24*(Y-.5):X<1.6?.7+.27*(X-.5):1;if(h-Y<1.1)m*=1.5;
  const f=(.36+1.02*t)*m,q=Math.min(1,t*1.5);C[j]=(B[0]+(A[0]-B[0])*q)*f*1.1;C[j+1]=(B[1]+(A[1]-B[1])*q)*f;C[j+2]=(B[2]+(A[2]-B[2])*q)*f*.86;Z[i]=z}
 if(!wood&&!sack&&w>30&&h>17)for(const [X,Y] of [[3.6,3.6],[w-3.6,3.6],[3.6,h-3.6],[w-3.6,h-3.6]])for(let y=Math.floor((Y-2)*D);y<(Y+2)*D;y++)for(let x=Math.floor((X-2)*D);x<(X+2)*D;x++){const q=Math.hypot((x+.5)/D-X,(y+.5)/D-Y),i=y*W+x;if(q<1){Z[i]+=Math.sqrt(1-q*q)*.9;for(let k=0;k<3;k++)C[i*4+k]=C[i*4+k]*.7+26}else if(q<1.6)for(let k=0;k<3;k++)C[i*4+k]*=.6}
 return relief(W,H,D,Z,C,{sp:.1,la:0})}
// ---- small things: lamps, stars, bars ----
const Rf=(x,y,w,h,c)=>{bx.fillStyle=c;bx.fillRect(x,y,w,h)};
const LMC=new Map();
// a little warning lamp with its light around it: something is waiting here
function lampF(x,y,k){const key=HR+'|'+k;let q=LMC.get(key);if(!q){const D=DPU(),r=2.6,R0=9,W=Math.round(R0*2*D);q=mk(W,W);const g=q.getContext('2d'),im=g.createImageData(W,W),d=im.data;for(let j=0;j<W;j++)for(let i=0;i<W;i++){const X=(i+.5)/D-R0,Y=(j+.5)/D-R0,l=Math.hypot(X,Y),p=(j*W+i)*4;
   if(l<r){const z=Math.sqrt(1-l*l/r/r),s=Math.max(0,(-X*.36-Y*.62)/r+z*.62),h=Math.pow(s,14),b=.55+.6*s+(k===1?.25:0);d[p]=Math.min(255,(k===2?66:238)*b+h*200);d[p+1]=Math.min(255,(k===2?206:k?74:46)*b+h*190+(z>.8?18:0));d[p+2]=Math.min(255,(k===2?86:k?48:32)*b+h*170);d[p+3]=255}
   else if(l<r+.95){const s=.6-Y*.12;d[p]=60*s;d[p+1]=56*s;d[p+2]=58*s;d[p+3]=255}else{const a=Math.max(0,1-(l-r)/(R0-r));d[p]=k===2?90:255;d[p+1]=k===2?230:70;d[p+2]=k===2?110:36;d[p+3]=a*a*a*(k?k===2?130:210:105)}}
  g.putImageData(im,0,0);LMC.set(key,q)}bx.drawImage(q,x+.5-9,y+.5-9,18,18)}
const STF=new Map();
function starF(x,y,on,k){const s=7*k,key=HR+'|'+k+(on?1:0);let q=STF.get(key);if(!q){const D=DPU()*(HQ>1&&k<2?HQ:1),W=Math.round((s+2)*D);bufZ(W*W);const Z=ZBF,C=CBF,r=s*.56,c0=(s+2)/2,A=on?[240,184,56]:[58,61,70],pt=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,l=i&1?r*.46:r;pt.push([Math.cos(a)*l,Math.sin(a)*l+r*.06])}
  const inP=(X,Y)=>{let c=0;for(let i=0,j=9;i<10;j=i++){const [a,b]=pt[i],[e,f]=pt[j];if((b>Y)!==(f>Y)&&X<(e-a)*(Y-b)/(f-b)+a)c=!c}return c},dE=(X,Y)=>{let m=9e9;for(let i=0,j=9;i<10;j=i++){const [a,b]=pt[i],[e,f]=pt[j],u=e-a,v=f-b,t=clamp(((X-a)*u+(Y-b)*v)/(u*u+v*v),0,1);m=Math.min(m,Math.hypot(X-a-u*t,Y-b-v*t))}return m};
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const X=(i+.5)/D-c0,Y=(j+.5)/D-c0,p=(j*W+i),e=dE(X,Y),I=inP(X,Y);if(!I&&e>.7)continue;const o=p*4;if(!I){C[o]=C[o+1]=C[o+2]=6;C[o+3]=e<.35?255:170;continue}const f=Math.min(e,r*.3),m=.88+nn(NC,i*5/D,j*5/D)*.24;Z[p]=(on?f:-f)*1.05;C[o]=A[0]*m;C[o+1]=A[1]*m;C[o+2]=A[2]*m;C[o+3]=255}
  STF.set(key,q=relief(W,W,D,Z,C,{sp:on?.6:.1,la:.6}))}bx.drawImage(q,x-1,y-1,s+2,s+2)}
function barF(x,y,w,v,c,h){Rf(x,y,w,h,'#000');Rf(x+.5,y+.5,w-1,h-1,'#1d2026');Rf(x+.5,y+.5,w-1,Math.min(1,h*.24),'#0d0f12');if(!(v>0))return;const l=Math.max(.8,(w-1)*v);Rf(x+.5,y+.5,l,h-1,c);Rf(x+.5,y+.5,l,(h-1)*.3,'rgba(255,255,255,.34)');Rf(x+.5,y+h-.5-(h-1)*.3,l,(h-1)*.3,'rgba(0,0,0,.3)')}
// a glowing line around something that is chosen
function rimF(x,y,w,h,c,a=1){const g=bx.globalAlpha;for(let i=0;i<4;i++){bx.globalAlpha=g*a*[.95,.4,.2,.08][i];const o=i*.75,t=i?.75:1;Rf(x-o,y-o,w+o*2,t,c);Rf(x-o,y+h+o-t,w+o*2,t,c);Rf(x-o,y-o+t,t,h+o*2-t*2,c);Rf(x+w+o-t,y-o+t,t,h+o*2-t*2,c)}bx.globalAlpha=g*a*.5;Rf(x+1,y+1,w-2,.5,'#fff');bx.globalAlpha=g}
// a small box that is lit or dark: levels, the volume, dots
function pipF(x,y,w,h,c,on){const g=bx.globalAlpha;if(on){bx.globalAlpha=g*.2;Rf(x-.75,y-.75,w+1.5,h+1.5,c);bx.globalAlpha=g}Rf(x,y,w,h,'#000');Rf(x+.5,y+.5,w-1,h-1,on?c:'#434956');const t=Math.max(.5,(h-1)*.28);if(on){bx.globalAlpha=g*.45;Rf(x+.5,y+.5,w-1,t,'#fff');bx.globalAlpha=g*.32;Rf(x+.5,y+h-.5-t,w-1,t,'#000');bx.globalAlpha=g}else Rf(x+.5,y+.5,w-1,Math.min(1,t),'#23262d')}
// how loud a gun is: a loudspeaker and five bars
function loudF(x,y,l,c){const g=bx.globalAlpha;slabP(x-2,y-2,27,11,'#1d2026',2);Rf(x,y+2,2,3,c);for(let i=0;i<4;i++)Rf(x+2+i*.5,y+2-i*.5,.5,3+i,c);bx.globalAlpha=g*.4;Rf(x,y+2,2,.5,'#fff');for(let i=0;i<4;i++)Rf(x+2+i*.5,y+2-i*.5,.5,.5,'#fff');bx.globalAlpha=g;
 for(let i=0;i<5;i++){const h=2.5+i*1.1,X=x+6.5+i*3.2,Y=y+7-h;Rf(X,Y,2.2,h,i<l?c:'#343841');if(i<l){bx.globalAlpha=g*.5;Rf(X,Y,2.2,.5,'#fff');bx.globalAlpha=g*.3;Rf(X+1.7,Y,.5,h,'#000');bx.globalAlpha=g}}}
// a bullet as small as a letter: copper tip, brass case
function bulF(x,y){Rf(x+1,y,1,.5,'#f8b48a');Rf(x+.5,y+.5,2,1,'#d8743c');Rf(x+.5,y+1.5,2.5,1.5,'#b85a2c');Rf(x+.5,y+.5,.5,2.5,'#ffc8a0');Rf(x+.5,y+3,2.5,3.5,'#c8963a');Rf(x+.5,y+3,.75,3.5,'#ffe494');Rf(x+2.4,y+3,.6,3.5,'#7a5218');Rf(x+.25,y+6.5,3,.75,'#9a6e28')}
// the arrow of the mouse
const CURF=new Map();
function arrowF(x,y){let q=CURF.get(HR);if(!q){const D=HR,W=Math.ceil(10*D),H=Math.ceil(14*D),P=[[0,0],[0,9],[2.1,7.1],[3.8,10.9],[5.6,10.1],[4,6.4],[6.8,6.4]];q=mk(W,H);const g=q.getContext('2d'),im=g.createImageData(W,H),d=im.data;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=(i+.5)/D-1.2,Y=(j+.5)/D-1.2;let I=0,m=9e9;for(let a=0,b=6;a<7;b=a++){const [e,f]=P[a],[s,t]=P[b];if((f>Y)!==(t>Y)&&X<(s-e)*(Y-f)/(t-f)+e)I=!I;const u=s-e,v=t-f,k=clamp(((X-e)*u+(Y-f)*v)/(u*u+v*v),0,1);m=Math.min(m,Math.hypot(X-e-u*k,Y-f-v*k))}
   const p=(j*W+i)*4;if(I){const l=(X<1.1||m<.55&&Y<5?252:236)-(X>3.2?26:0)-(m<.5&&Y>5?46:0);d[p]=l;d[p+1]=l-4;d[p+2]=l-14;d[p+3]=255}else if(m<.95){d[p]=d[p+1]=d[p+2]=6;d[p+3]=255}else if(m<1.6&&Y>X*.4){d[p+3]=90}}
  g.putImageData(im,0,0);CURF.set(HR,q)}bx.drawImage(q,snapU(x-1.2),snapU(y-1.2),q.width/HR,q.height/HR)}
// ---- the five buildings on the title: night scenes of 50 x 56 units, modelled and lit in art/houses.js. The street is 8 units from the lower edge. A card shows as much as fits, narrow ones look at the middle ----
const HIM=new Map(),HCX=[0,-.7,0,2.7,0],HDT=()=>HR===3?3:HR>4?2.5:2;
function housePic(i){const k=i+'_'+HDT()*10;let m=HIM.get(k);if(!m){m=new Image();m.src='data:image/png;base64,'+HOUSE[k];HIM.set(k,m)}return m.complete&&m.naturalWidth?m:null}
// m: 0 open, 1 locked, 2 the mouse is over it
function houseF(i,x,y,w,h,m){const b=Math.round(2.5*HR)/HR,im=housePic(i),X=x+b,Y=y+b,W=w-b*2,H=h-b*2;bx.save();bx.beginPath();bx.rect(X,Y,W,H);bx.clip();if(im)bx.drawImage(im,snapU(X+W/2-25-(W<46?HCX[i]*Math.min(1,(46-W)/14):0)),snapU(Y-(56-H)*.62),50,56);
 if(m===1){bx.globalAlpha=.4;Rf(X,Y,W,H,'#07080c')}else if(m===2){bx.globalAlpha=.07;Rf(X,Y,W,H,'#fff')}
 for(let k=0;k<6;k++){bx.globalAlpha=.15;Rf(X,Y+H-10+k*1.5,W,10-k*1.5,'#04050a')}
 // the frame throws a shade on it
 for(const [t,a] of [[.5,.6],[1.2,.3],[2.4,.2]]){bx.globalAlpha=a;Rf(X,Y,W,t,'#000');Rf(X,Y+t,t*.7,H-t,'#000');Rf(X+W-t*.5,Y+t,t*.5,H-t,'#000')}bx.restore()}
// ---- the name of the game: a sign on a scaffold on the roof. FLOOR is worn steel, PANIC is red neon that has trouble with the power ----
const LGC=new Map(),NEO={t:3,i:-1,q:0};
// the lines of a letter w x h dots large at x,y, strokes of s dots
function segs(ch,x,y,w,h,s){const L=[],W=w-s,H=h-s,n=(W7[ch]||3)-1,c=Math.min(W/4,H/6)*(n===2?1:1.05),X=v=>x+s/2+(n===4?[0,c,W/2,W-c,W][v]:n?W*v/n:0),Y=v=>y+s/2+[0,c,(H/2+c)/2,H/2,(H/2+H-c)/2,H-c,H][v];
 for(const l of GLY[ch].split('|')){const p=l.split(' '),q=[];for(const t of p)q.push(t==='z'?q[0]:[X(+t[0]),Y(+t[1])]);L.push(q)}return L}
function logoC(k){const D=DPU(),key=k+'|'+HR;let L=LGC.get(key);if(L)return L;const u=k*D,A='FLOOR',B='PANIC',sw=1.52*u,m=Math.ceil(D*4),ex=Math.max(2,Math.round(D*k*.42)),gp=8*D,wA=29*u,wB=27*u,W=Math.ceil(wA+wB+gp+m*2),H=Math.ceil(7*u+m*2+ex),n=W*H,px=q=>{const c=mk(W,H),g=c.getContext('2d'),im=g.createImageData(W,H);q(im.data);g.putImageData(im,0,0);return c};
 // where the letters are, how far every dot is from their edge, and how far from the middle of the stroke
 const c=mk(W,H),g=c.getContext('2d'),ls=[];g.strokeStyle='#fff';g.lineWidth=sw;g.lineCap='square';g.lineJoin='miter';g.miterLimit=3;let x=m;
 for(const [s,x0] of [[A,m],[B,m+wA+gp]]){x=x0;for(const ch of s){const w=(W7[ch])*u,q=segs(ch,x,m,w,7*u,sw);ls.push({x,w,q});g.save();g.beginPath();g.rect(x,m,w,7*u);g.clip();for(const l of q){g.beginPath();l.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));if(l.length>2&&l[0]===l[l.length-1])g.closePath();g.stroke()}g.restore();x+=w+u}}
 const im=g.getImageData(0,0,W,H).data,E=new Float32Array(n),I=new Int8Array(n).fill(-1),MD=new Float32Array(n).fill(99);for(let i=0;i<n;i++)if(im[i*4+3]>127)E[i]=99;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(E[i])E[i]=Math.min(E[i],E[i-1]+1,E[i-W]+1,E[i-W-1]+1.41,E[i-W+1]+1.41)}for(let y=H-2;y>0;y--)for(let x=W-2;x>0;x--){const i=y*W+x;if(E[i])E[i]=Math.min(E[i],E[i+1]+1,E[i+W]+1,E[i+W+1]+1.41,E[i+W-1]+1.41)}
 ls.forEach((l,j)=>{for(let y=0;y<H;y++)for(let x=Math.max(0,Math.floor(l.x-u*.4));x<l.x+l.w+u*.4&&x<W;x++){const i=y*W+x;if(!E[i])continue;let d=99;for(const q of l.q)for(let t=1;t<q.length;t++){const [a,b]=q[t-1],[e,f]=q[t],p=e-a,r=f-b,z=clamp(((x+.5-a)*p+(y+.5-b)*r)/(p*p+r*r||1),0,1);d=Math.min(d,Math.hypot(x+.5-a-p*z,y+.5-b-r*z))}if(d<MD[i]){MD[i]=d;I[i]=j}}});
 const bv=Math.max(1.6,u*.3),hz=(i)=>Math.min(1,E[i]/bv),lit=(d,j,r,g,b,a=255)=>{d[j]=r;d[j+1]=g;d[j+2]=b;d[j+3]=a},side=i=>{for(let e=1;e<=ex;e++){if(i>=e*W&&E[i-e*W])return e}return 0};
 const nz=(x,y)=>[nn(NC,x*2.2/D*1.4+9,y*2.2/D*1.4),nn(NF,x+31,y+9),nn(NHH,x*2/D+y*.3,y*4/D+40)];
 // everything that does not glow
 const base=px(d=>{for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x,j=i*4;if(!E[i]){const e=side(i);if(e){const k=I[i-e*W]>4,s=(1-e/ex*.62)*(E[i-1-e*W]&&E[i+1-e*W]?1:.72);k?lit(d,j,74*s,16*s,14*s):lit(d,j,(92+40*e/ex)*s,(80+8*e/ex)*s,70*s);continue}
    // a dark line around it
    if(E[i-1]||E[i+1]||E[i-W]||E[i+W]||side(i-1)||side(i+1)||side(i-W))lit(d,j,5,5,8,235);continue}
   const [a,b,s]=nz(x,y),pn=I[i]>4,zx=(hz(i+1)-hz(i-1))*bv*.62,zy=(hz(i+W)-hz(i-W))*bv*.62,q=1/Math.sqrt(zx*zx+zy*zy+1),up=Math.max(0,(zy*.72+.62)*q),dn=Math.max(0,(-zy*.8+.1)*q),v=(y-m)/(7*u),rt=Math.max(0,(-zx*.9+.12)*q);
   if(pn){// the red box of a neon letter, with a dark floor inside
    const f=E[i]>bv*1.15,l=f?.5+.2*up:.5+.95*up,o=.86+(a-.5)*.4+(b-.5)*.2;let r=f?74:158,g=f?18:34,B=f?16:26;if(!f&&a*.6+b*.5>.72){r=122;g=74;B=52}const t=MD[i]/(u*.3);if(f&&t<1){const h=Math.sqrt(1-t*t);r=112+60*h;g=70+50*h;B=66+48*h}lit(d,j,r*l*o+dn*34,g*l*o+dn*14,B*l*o+dn*4)}
   else{const w=b*.6+a*.62+(E[i]<bv?.17:0)+(v>.8?.06:0)-(E[i]>bv*1.8?.05:0),ru=w>.93?1:0,ed=w>.86?1:0;let r=226,g=220,B=204,z=1;if(ru){r=126;g=82;B=56;z=.84}else if(ed){r=164;g=150;B=132}else if(s>.86){r=196;g=190;B=176}
    const l=(.34+.86*up)*(1.1-.3*v)*z*(.93+(a-.5)*.34+(b-.5)*.12),nr=clamp(1-(m+wA+gp-x)/(u*7),0,1);// red light from the neon next to it
    lit(d,j,Math.min(255,r*l*.98+dn*92+nr*(rt*190+26)),Math.min(255,g*l+dn*40+nr*rt*34),Math.min(255,B*l*1.07+dn*12+nr*rt*26))}}});
 // the glass while the power is on, one letter after the other, and the light it throws
 const on=[],hal=[];for(let j=5;j<10;j++){const l=ls[j],x0=Math.max(0,Math.floor(l.x-1)),w=Math.ceil(l.w+2),q=mk(w,H),g=q.getContext('2d'),im=g.createImageData(w,H),d=im.data;for(let y=1;y<H-1;y++)for(let x=0;x<w;x++){const i=y*W+x+x0;if(I[i]!==j||!E[i])continue;const t=MD[i]/u,r0=.27,o=.92+(nn(NC,x*3/D+j*40,y*3/D)-.5)*.3;let c;if(t<r0){const h=Math.sqrt(1-t*t/r0/r0);c=[255,96+140*h,70+122*h]}else{const f=Math.exp(-(t-r0)*3.1),e=E[i]<bv?1.12:1;c=[(92+158*f)*o*e,(12+42*f)*o*e,(10+28*f)*o*e]}lit(d,(y*w+x)*4,...c)}
  g.putImageData(im,0,0);on.push({c:q,x:x0});const R0=Math.ceil(u*4.6),h=mk(R0*2,R0*2),p=h.getContext('2d'),G=p.createRadialGradient(R0,R0,0,R0,R0,R0);G.addColorStop(0,'rgba(255,60,34,.42)');G.addColorStop(.35,'rgba(255,48,28,.2)');G.addColorStop(1,'rgba(255,40,24,0)');p.fillStyle=G;p.fillRect(0,0,R0*2,R0*2);hal.push({c:h,x:l.x+l.w/2-R0,y:m+3.5*u-R0})}
 const o2=ls[3];L={base,on,hal,m,D,W,H,u,ex,ar:[(o2.x+o2.w/2-m)/D,(3.5*u)/D]};LGC.set(key,L);return L}
// x,y: where the F begins. yb: how far down the posts reach
function logo(x,y,k,yb){NEO.t-=clamp(T-(NEO.l||T),0,.1);NEO.l=T;const L=logoC(k),D=L.D,X=snapU(x),Y=snapU(y),im=(c,a,b)=>bx.drawImage(c,X+(a-L.m)/D,Y+(b-L.m)/D,c.width/D,c.height/D),w=(L.W-L.m*2)/D,t=Math.max(.5,k*.16),r=.5;
 // the scaffold behind it
 const bar=(a,b,c,d)=>{Rf(a,b,c,d,'#0b0f13');Rf(a,b,c>d?c:Math.min(r,c),c>d?Math.min(r,d):d,'#33424d')};
 for(let i=0;i<=10;i++){const a=X-3+(w+6)*i/10-t/2;bar(a,Y-1,t,yb-Y+1)}for(const v of [1.35,5.65])bar(X-5,Y+v*k-t/2,w+10,t*1.3);
 // the neon stumbles now and then
 const pw=i=>{if(NEO.i!==i)return .93+.07*Math.sin(T*31+i*2);const q=NEO.t;return q>0?1:q>-.08?.15:q>-.16?.9:q>-.2?.3:q>-NEO.q?.04:q>-NEO.q-.1?.8:q>-NEO.q-.16?.2:1};
 if(NEO.i<0||NEO.t<-NEO.q-.3){NEO.i=ri(0,4);NEO.t=rnd(1.6,6);NEO.q=Math.random()<.3?rnd(.6,1.5):rnd(.22,.4)}
 const g=bx.globalAlpha;bx.globalCompositeOperation='lighter';L.hal.forEach((h,i)=>{bx.globalAlpha=g*pw(i);im(h.c,h.x,h.y)});bx.globalCompositeOperation='source-over';bx.globalAlpha=g;im(L.base,0,0);L.on.forEach((o,i)=>{bx.globalAlpha=g*pw(i);im(o.c,o.x,0)});
 // the button for "down" in the middle of the second O
 const a=X+L.ar[0],b=Y+L.ar[1],p=.62+.38*Math.max(0,Math.sin(T*2.6)),s=k/4,q=1/D;for(const [c,o] of [['#1c0f04',1],['#ffb43a',p]]){bx.globalAlpha=g*o;for(let i=0;i<4*s;i+=q){const e=c==='#1c0f04'?.6:0,v=(3.3*s)*(1-i/(4*s));Rf(a-v-e,b+.4*s+i-(e?.6:0),v*2+e*2,q+e*2,c)}Rf(a-1.1*s-(c==='#1c0f04'?.6:0),b-4.2*s-(c==='#1c0f04'?.6:0),2.2*s+(c==='#1c0f04'?1.2:0),4.7*s,c)}
 bx.globalAlpha=g*p*.5;bx.globalCompositeOperation='lighter';const G=bx.createRadialGradient(a,b,0,a,b,k*2.6);G.addColorStop(0,'rgba(255,160,40,.55)');G.addColorStop(1,'rgba(255,140,30,0)');bx.fillStyle=G;bx.fillRect(a-k*2.6,b-k*2.6,k*5.2,k*5.2);bx.globalCompositeOperation='source-over';bx.globalAlpha=g}
