// ================= the end of the world: the city outside, holes in the walls, fires, ash in the air and far noises =================
const SKYW=1280,SKYH=330,HZ=232;// the panorama closes into a ring; HZ: the horizon
const css=(c,a)=>a==null?`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`:`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`,wrapX=x=>((x%SKYW)+SKYW)%SKYW;
// one city per building. a b g: the sky from the top down to the glow of the fires, s: smoke, l: the houses far, middle and near, fi: how many of them burn, w i: the light that falls into the corridor
const CITY=[
 {a:[14,10,17],b:[78,30,24],g:[236,104,32],s:[40,25,24],l:[[112,54,36],[56,28,26],[17,11,13]],fi:10,w:[1,.5,.19],i:1,fc:['#c2410c','#ff8a24','#ffe6a0']},
 {a:[4,6,13],b:[13,18,36],g:[46,58,98],s:[18,22,38],l:[[27,35,58],[16,21,38],[6,8,15]],fi:4,w:[.42,.55,.95],i:.6,rain:1,fc:['#a83a10','#f07a24','#ffd890']},
 {a:[8,13,7],b:[42,57,20],g:[158,166,48],s:[29,40,17],l:[[72,88,36],[36,48,21],[10,16,9]],fi:6,w:[.68,.95,.34],i:.85,fc:['#a84a10','#f0962a','#fff0a0']},
 {a:[17,7,24],b:[74,24,48],g:[228,88,72],s:[42,18,38],l:[[104,38,58],[52,20,42],[17,8,20]],fi:9,w:[1,.45,.38],i:.9,fc:['#c23a2a','#ff8a4a','#ffe6b0']},
 {a:[4,7,18],b:[14,32,54],g:[52,134,132],s:[12,28,40],l:[[24,58,72],[14,34,50],[5,12,20]],fi:6,w:[.36,.88,.84],i:.8,fc:['#b0400e','#ff8a2a','#ffe6a0']},
];
const SKYS=[];
const sky=()=>SKYS[SGI]||(SKYS[SGI]=cityPaint(SGI));
function cityPaint(si){
 const C=CITY[si],R=rng(311+si*97),cv2=mk(SKYW,SKYH),g=cv2.getContext('2d'),HW=SKYW>>1,HH=SKYH>>1,half=mk(HW,HH),h=half.getContext('2d'),fr=[];g.imageSmoothingEnabled=false;
 // the sky: layers of smoke, lit from below. Painted at half size, so it keeps the same coarse grain as everything else
 {const im=h.createImageData(HW,HH),d=im.data,o=R()*256|0,at=(i,j)=>{const wb=nn(NC,i*.4+o,j*.9)*26;return .52*nn(NC,i*.4+o,j*1.3+wb)+.32*nn(NC,i*1.2+o*3,j*3+wb*1.6)+.16*nn(NC,i*2.8+o,j*6.2)};
  for(let j=0,q=0;j<HH;j++){const t=clamp(j*2/HZ,0,1),up=Math.pow(t,1.35),gl=Math.pow(t,4.2);for(let i=0;i<HW;i++,q+=4){const n=at(i,j),lit=clamp((n-at(i,j+3))*6.5,0,1)*(.12+up*.88),th=clamp((n-.4)*3.2,0,1)*.85;
   for(let k=0;k<3;k++){const base=lerp(lerp(C.a[k],C.b[k],up),C.g[k],gl*.9),sm=C.s[k]*(.5+.9*up);d[q+k]=lerp(base,sm,th*(1-gl*.55))+C.g[k]*lit*.42+(nn(NF,i,j)-.5)*4}d[q+3]=255}}
  h.putImageData(im,0,0);g.drawImage(half,0,0,SKYW,SKYH)}
 const both=(x,w,fn)=>{fn(x);if(x+w>SKYW)fn(x-SKYW);if(x<0)fn(x+SKYW)};
 const glow=(x,y,r,c,a)=>both(x-r,2*r,x0=>{const q=g.createRadialGradient(x0+r,y,0,x0+r,y,r);q.addColorStop(0,css(c,a));q.addColorStop(.4,css(c,a*.4));q.addColorStop(1,css(c,0));g.fillStyle=q;g.fillRect(x0,y-r,2*r,2*r)});
 const soft=fn=>{h.clearRect(0,0,HW,HH);fn();g.drawImage(half,0,0,SKYW,SKYH)};
 // a column of smoke, glowing where it leaves the fire
 const plume=(x,y,s)=>{const dr=30+R()*70,n=30;for(let k=0;k<n;k++){const t=k/n,r=s*(.5+2.3*t)*.5,px=x+Math.pow(t,1.4)*dr+(R()-.5)*r*1.1,py=y-t*(y+16),c=mixc(mulc(C.s,.75+t*.5),C.g,Math.max(0,.5-t*2));for(const X of [px,px-SKYW,px+SKYW]){if(X+r*2<0||X-r*2>SKYW)continue;h.fillStyle=css(c,.42*(1-t*.8));h.beginPath();h.arc(X/2,py/2,r,0,7);h.fill();h.fillStyle=css(C.g,.1*(1-t));h.beginPath();h.arc(X/2-r*.22,py/2+r*.3,r*.6,0,7);h.fill()}}};
 // a house: a broken head with floors sticking out, dark windows, now and then a fire inside
 const tower=(x,w,H,L,o={})=>{
  const c=C.l[L],top=SKYH-H|0,brk=o.brk==null?R()<[.45,.55,.85][L]:o.brk,pr=[],st=3+L,sl=(R()-.5)*1.5,ln=o.ln||0;let q=0;w|=0;
  for(let i=0;i<w;i++){if(brk&&i%st===0)q=R()*R()*(16+L*10);pr.push(brk?Math.max(0,q+Math.abs(sl)*(sl>0?i:w-i)*.6)|0:0)}
  const fire=o.fire,rim=css(mixc(c,C.g,.22)),bod=css(c),sh=css(mulc(c,.82)),dk=css(mulc(c,.55)),lw=css(mixc(c,C.g,.1)),thr=css(mixc(c,C.g,.27)),sx=4+L,sy=6+L*2,ww=2+(L>1?1:0),wh=3+(L>1?2:L);
  both(x,w+ln*H,X=>{const at=y=>X+((SKYH-y)*ln|0);
   if(ln){const t=mk(w,H+2),k=t.getContext('2d');draw(k,0,-top);for(let y=0;y<H;y++)g.drawImage(t,0,y,w,1,at(top+y),top+y,w,1)}else draw(g,X,0);
   function draw(k,ox,oy){for(let i=0;i<w;i++){const y=top+pr[i];k.fillStyle=i<1+L?rim:i>w*.72?sh:bod;k.fillRect(ox+i,y+oy,1,SKYH-y);if(brk){k.fillStyle=rim;k.fillRect(ox+i,y+oy,1,1)}}
    if(brk){let m=0;for(const v of pr)m=Math.max(m,v);for(let y=top+3;y<top+m;y+=sy){for(let i=0;i<w;i++)if(pr[i]+top>y&&(i&&pr[i-1]+top<=y||i<w-1&&pr[i+1]+top<=y)){const s=pr[Math.max(0,i-1)]+top<=y?1:-1;k.fillStyle=lw;k.fillRect(s>0?ox+i:ox+i-3-L,y+oy,4+L,1);if((i*7+y)%3===0){k.fillStyle=bod;k.fillRect(ox+i+s*2,y+oy-4,1,4)}}}}
    else if(!o.flat){if((w*7+H)%5<2){k.fillStyle=bod;k.fillRect(ox+(w>>1),top-9-L*4+oy,1+(L>1?1:0),10+L*4);k.fillRect(ox+(w>>1)-2,top-6-L*3+oy,5,1)}if((w*3+H)%4<2){k.fillStyle=bod;k.fillRect(ox+3,top-4-L*2+oy,w*.35|0,5+L*2)}}
    for(let y=top+4,r=0;y<SKYH-3;y+=sy,r++)for(let i=2+(L>1?1:0),e=0;i<w-ww-1;i+=sx,e++){if(y<top+pr[i]+2||y<top+pr[Math.min(w-1,i+ww)]+2)continue;const v=hsh(x*.7+r*13.1+e*5.3+L*3),near=fire?Math.max(0,1-Math.hypot((i-fire.x)*.05,(y-top-fire.y)*.035)):0;
      if(v<near*.9){k.fillStyle=C.fc[v<near*.3?2:v<near*.62?1:0];k.fillRect(ox+i,y+oy,ww,wh)}else if(L===2&&v>.46&&y<top+H*.66){k.fillStyle=thr;k.fillRect(ox+i,y+oy,ww,wh)}else if(v>.36||L>0&&v>.2){k.fillStyle=dk;k.fillRect(ox+i,y+oy,ww,wh)}else if(L===2&&v<.012){k.fillStyle='#e8b25a';k.fillRect(ox+i,y+oy,ww,wh)}}}});
  if(fire){const fx=x+fire.x+(H-fire.y)*ln,fy=top+fire.y;fr.push({x:wrapX(fx),y:fy,s:fire.s,L});if(fire.b)fr.push({x:wrapX(fx+rr3(R,-w*.3,w*.3)),y:fy+20+R()*24,s:fire.s*.6,L})}
  return{x,w,H,top}};
 const row=(L,h0,h1,w0,w1,gap)=>{const l=[];for(let x=R()*20;x<SKYW-w0*.6;){const w=w0+R()*(w1-w0),H=h0+R()*(h1-h0);if(R()>gap)l.push([x|0,w|0,H|0]);x+=w+(R()*4|0)}return l};
 const nF=[Math.round(C.fi*.35),Math.round(C.fi*.65),0];
 for(let i=0;i<5;i++)glow(R()*SKYW,HZ+8,90+R()*90,C.g,si===1?.12:.3);
 skyMarks(si,0);
 for(let L=0;L<3;L++){
  const l=row(L,[86,112,84][L],[150,196,138][L],[13,22,34][L],[30,46,64][L],[.04,.16,.36][L]),pk=shuffle(l.map((_,i)=>i),R).slice(0,nF[L]);
  const fl=l.map((q,i)=>pk.includes(i)?{x:q[1]*(.25+R()*.5),y:3+R()*20,s:(7+L*5)*(.8+R()*.5),b:R()<.5}:null);
  soft(()=>l.forEach((q,i)=>{if(fl[i])plume(q[0]+fl[i].x,SKYH-q[2]+fl[i].y,fl[i].s)}));
  l.forEach((q,i)=>{const lean=L===1&&i%7===3?(R()<.5?-1:1)*(.1+R()*.08):0;tower(q[0],q[1],q[2],L,{fire:fl[i],brk:fl[i]?true:undefined,ln:lean})});
  // haze between the rows: the far city fades into the glow
  if(L<2){const gr=g.createLinearGradient(0,HZ-86,0,SKYH);gr.addColorStop(0,css(C.g,0));gr.addColorStop(.55,css(C.g,[.26,.13][L]*(si===1?.55:1)));gr.addColorStop(1,css(C.g,.05));g.fillStyle=gr;g.fillRect(0,HZ-86,SKYW,SKYH)}
  g.globalCompositeOperation='lighter';for(const f of fr)if(f.L===L)glow(f.x,f.y,f.s*4.5,hex(C.fc[0]),.42);g.globalCompositeOperation='source-over';
  skyMarks(si,L+1)}
 // the street: wrecks, lamp posts, barricades, a car on fire here and there
 {const n=C.l[2],gr=g.createLinearGradient(0,250,0,306);gr.addColorStop(0,css(C.g,0));gr.addColorStop(.5,css(C.g,.2));gr.addColorStop(1,css(mixc(C.g,[255,240,210],.12),[.78,.62,.74,.76,.74][si]));g.fillStyle=gr;g.fillRect(0,250,SKYW,56);g.fillStyle=css(mulc(n,.8));g.fillRect(0,304,SKYW,26);g.fillStyle=css(mixc(n,C.g,.3));g.fillRect(0,304,SKYW,1);
  for(let x=10;x<SKYW-40;x+=34+R()*46){const k=R(),y=304+(R()*9|0),b=css(mixc(mulc(n,1.3),C.g,.12)),e=css(mixc(n,C.g,.45));
   if(k<.62){const w=30+R()*8|0;g.fillStyle=b;g.fillRect(x,y-7,w,8);g.fillRect(x+6,y-13,w*.55|0,7);g.fillStyle=e;g.fillRect(x+6,y-13,w*.55|0,1);g.fillRect(x,y-7,5,1);g.fillRect(x+w-7,y-7,7,1);g.fillStyle=css(mulc(n,.4));g.fillRect(x+8,y-11,5,4);g.fillRect(x+15,y-11,5,4);g.fillRect(x+4,y,6,3);g.fillRect(x+w-10,y,6,3);if(R()<.34){fr.push({x:x+w*.5|0,y:y-10,s:11+R()*5,L:2});g.globalCompositeOperation='lighter';glow(x+w/2,y-10,46,hex(C.fc[0]),.5);g.globalCompositeOperation='source-over'}}
   else if(k<.82){g.fillStyle=b;g.fillRect(x+6,y-46,2,48);g.fillRect(x+6,y-46,13,2);g.fillStyle=e;g.fillRect(x+6,y-46,1,46)}
   else for(let i=0;i<3;i++){g.fillStyle=b;g.fillRect(x+i*13,y-9,11,10);g.fillStyle=e;g.fillRect(x+i*13,y-9,11,1)}}}
 return{cv:cv2,fr};
 // what only this city has. s: behind everything, after the far, the middle and the near houses
 function skyMarks(si,s){
  const far=css(C.l[0]),mid=css(C.l[1]),nr=css(C.l[2]),rim=css(mixc(C.l[1],C.g,.3));
  if(si===0&&s===0){// a blood-orange sun drowning in the smoke
   glow(700,150,90,[255,120,40],.5);for(let y=-24;y<=24;y++){const w=Math.sqrt(24.5*24.5-y*y)|0,k=nn(NHH,0,y*9+60);if(k>.62&&y>-14)continue;g.fillStyle=css([255,150-y*1.6,70-y],.8);g.fillRect(700-w,150+y,w*2+1,1)}}
  if(si===0&&s===3){// the motorway that ends in the air
   g.fillStyle=nr;g.fillRect(890,246,150,9);g.fillRect(1108,252,130,9);g.fillStyle=css(mixc(C.l[2],C.g,.4));g.fillRect(890,246,150,1);g.fillRect(1108,252,130,1);g.fillStyle=nr;for(const x of [912,970,1024,1130,1196])g.fillRect(x,254,8,60);for(let i=0;i<6;i++){g.fillRect(1040+i*2,248+i*3,7,3);g.fillRect(1036+i*3,255,1,8+i*2)}for(let i=0;i<4;i++)g.fillRect(1100+i*2,253+i*2,6,2);g.fillRect(1020,239,17,6);g.fillRect(1024,235,9,5)}
  if(si===1&&s===0){glow(330,66,70,[150,170,220],.22);for(let y=-13;y<=13;y++){const w=Math.sqrt(13.5*13.5-y*y)|0;if(nn(NHH,0,y*11+90)>.6)continue;g.fillStyle='rgba(190,204,236,.55)';g.fillRect(330-w,66+y,w*2+1,1)}}
  if(si===2&&s===1){// cooling towers and stacks: what came out of them is still coming
   for(const [x,hh,ww2] of [[210,120,46],[272,108,40],[820,126,48]]){for(let y=0;y<hh;y++){const t=y/hh,w=ww2*(.62+.38*Math.pow(Math.abs(t-.36)/.64,1.6)+(t<.36?.05:0));g.fillStyle=mid;g.fillRect(x-w/2|0,SKYH-60-hh+y,w|0,1);g.fillStyle=rim;g.fillRect(x-w/2|0,SKYH-60-hh+y,2,1)}g.fillStyle=rim;g.fillRect(x-ww2*.34|0,SKYH-60-hh,ww2*.68|0,1)}
   soft(()=>{for(const x of [210,272,820])plume(x,SKYH-172,22)})}
  if(si===2&&s===2)for(const [x,t] of [[470,96],[492,110],[1010,90]]){g.fillStyle=mid;g.fillRect(x,t,9,240);g.fillStyle=rim;g.fillRect(x,t,1,240);for(let y=t+4;y<t+60;y+=22){g.fillStyle='#a03a24';g.fillRect(x,y,9,8)}fr.push({x:x+4,y:t,s:0,b:1,L:3})}
  if(si===3&&s===0){glow(980,112,80,[255,190,190],.3);for(let y=-20;y<=20;y++){const w=Math.sqrt(20.5*20.5-y*y)|0;g.fillStyle=css([255,214+y,196+y]);g.fillRect(980-w,112+y,w*2+1,1)}}
  if(si===3&&s===2){// the fair: a wheel that will not turn again, a track that goes nowhere
   const cx=430,cy=176,r=62,ln=(a,b,c,d,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};g.strokeStyle=nr;g.lineWidth=3;g.beginPath();g.arc(cx,cy,r,.3,6.05);g.stroke();g.lineWidth=1.4;g.beginPath();g.arc(cx,cy,r-7,.3,6.05);g.stroke();for(let i=0;i<14;i++){const a=i*.449+.2;if(i===0)continue;ln(cx,cy,cx+Math.cos(a)*r,cy+Math.sin(a)*r,1.2);if(i%5!==3){g.fillStyle=css(mixc(C.l[2],[[196,86,78],[222,184,92],[96,150,158]][i%3],.45));g.fillRect(cx+Math.cos(a)*r-4|0,cy+Math.sin(a)*r+1|0,9,8)}}ln(cx,cy,cx-34,SKYH-20,4);ln(cx,cy,cx+34,SKYH-20,4);
   g.lineWidth=2.4;g.beginPath();for(let x=720;x<=930;x+=4){const y=196-46*Math.sin((x-720)*.024)-22*Math.sin((x-720)*.061);x===720?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();g.lineWidth=1.2;for(let x=724;x<930;x+=11){const y=196-46*Math.sin((x-720)*.024)-22*Math.sin((x-720)*.061);ln(x,y,x+2,SKYH-10,1.2);ln(x,y+14,x+11,y+34,.8)}}
  if(si===4){const R3=rng(900+s);// it grows over everything
   if(s===0){for(let y=-70;y<=0;y++){const w=(Math.sqrt(1-Math.pow(y/71,2))*150)|0;g.fillStyle=css(mixc(C.l[0],[92,60,140],.55));g.fillRect(640-w,HZ+y,w*2,1)}for(let i=0;i<26;i++)glow(640+(R3()-.5)*230,HZ-8-R3()*48,7+R3()*8,[150,255,226],.75)}
   else for(let i=0;i<[0,10,12,8][s];i++){const x0=R3()*SKYW,y0=SKYH-60-R3()*90,x1=x0+(R3()-.5)*190,y1=SKYH-40-R3()*100,sg=20+R3()*40;g.strokeStyle=css(mixc(C.l[Math.min(2,s-1)],[104,70,150],s<3?.4:.16));g.lineWidth=[0,2,3,5][s];g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2,Math.max(y0,y1)+sg,x1,y1);g.stroke();for(let k=0;k<3;k++){const t=.2+k*.3,X=(1-t)*(1-t)*x0+2*t*(1-t)*(x0+x1)/2+t*t*x1,Y=(1-t)*(1-t)*y0+2*t*(1-t)*(Math.max(y0,y1)+sg)+t*t*y1;glow(X,Y,5+s*2,R3()<.7?[120,250,226]:[255,190,90],.8)}}}
  // somebody hung out a sheet
  if(s===3){const [a,b,y]=[[180,'SOS',236],[560,'HELP',240],[640,'SOS',236],[250,'HELP',238],[900,'SOS',238]][si];g.fillStyle=nr;g.fillRect(a-8,y-14,58,SKYH);g.fillStyle=css(mixc(C.l[2],[230,222,204],si===1?.3:.55));g.fillRect(a,y,tw(b,2)+8,17);g.fillRect(a+3,y+17,9,3);text(g,b,a+4,y+4,'#7a2418',2)}}
}
const rr3=(R,a,b)=>a+R()*(b-a);
// ---- looking out: the lower you get, the closer the street ----
const flk=(s=0)=>.84+.11*Math.sin(T*7.3+s)+.09*Math.sin(T*13.1+s*2.7)+.07*Math.sin(T*3.1+s*1.3);
const skyY=f=>100+100*(1-clamp((f-1)/(TOP-1),0,1));
const RAIN=[];for(let i=0;i<60;i++)RAIN.push({x:Math.random(),y:Math.random(),s:rnd(1.5,2.6),l:5+Math.random()*9|0});
// flames: X Y is the middle of the foot, w and h in art pixels. fn draws one bar
const FCOL=['#ff5a14','#ffa030','#fff0b4'];
function flames(X,Y,w,h,s,k,fn,c=FCOL){const n=Math.max(3,Math.round(w/1.9)),b=Math.max(2,Math.round(w/n*1.6)),lk=Math.sin(T*3.3+s)*.16;for(let i=0;i<n;i++){const u=n>1?i/(n-1)-.5:0,m=Math.pow(Math.max(0,1-4*u*u),.7)*(.62+.24*Math.sin(T*11+i*1.7+s)+.16*Math.sin(T*19-i*2.9+s*3)+.1*Math.sin(T*31+i*5)),H=h*m+2;if(H<2.5)continue;const x=X+u*w,q=lk*H;
 fn(x-b/2,Y-H*.55,b,H*.55,c[0],.6*k);fn(x-b/2+q*.5,Y-H*.85,Math.max(1,b-1),H*.32,c[0],.55*k);fn(x-b/2+q,Y-H,Math.max(1,b-2),H*.18,c[0],.5*k);fn(x-b/2+q*.2,Y-H*.52,Math.max(1,b-1),H*.52,c[1],.62*k);if(Math.abs(u)<.3)fn(x-b/2+.5,Y-H*.3,Math.max(1,b-1),H*.3,c[2],.7*k)}}
// the dead in the street: the walkers from inside, a third as tall, with the fires at their backs
const TW=14,TH=18,TINY={},HORD=[];for(let i=0;i<96;i++)HORD.push({x:Math.random(),v:rnd(2.4,5.5),d:Math.random()<.82?-1:1,g:Math.random()<.42?0:Math.random()<.6?1:Math.random()<.7?2:3,o:Math.random()*12,y:Math.random()*Math.random()*12|0});
function tiny(key,body,edge){if(TINY[key])return TINY[key];const c=mk(TW*12,TH*8),g=c.getContext('2d'),im=g.createImageData(TW*12,TH*8),d=im.data;['walk','walkB','run','brute'].forEach((n,r)=>{const q=GR[n],[a,k]=q.an.walk;for(let j=0;j<12;j++){const f=q.F[a+Math.floor(j*k/12)],hw=Math.ceil(f.w/3),hh=Math.ceil(f.h/3),on=(x,y)=>{let s=0;for(let v=0;v<3;v++)for(let u=0;u<3;u++){const X=x*3+u,Y=y*3+v;if(X>=0&&Y>=0&&X<f.w&&Y<f.h&&SPB[f.o+Y*f.w+X])s++}return s>=4};
 for(let y=0;y<hh;y++)for(let x=0;x<hw;x++){if(!on(x,y))continue;const px=(TW>>1)-Math.round(f.ox/3)+x,py=TH-hh+y;if(px<0||px>=TW||py<0)continue;const c2=on(x,y-1)?body:edge;for(let m=0;m<2;m++){const i=(((r+m*4)*TH+py)*TW*12+j*TW+(m?TW-1-px:px))*4;d[i]=c2[0];d[i+1]=c2[1];d[i+2]=c2[2];d[i+3]=255}}}});
 g.putImageData(im,0,0);return TINY[key]=c}
// n: how many of them. feet(z): the line this one walks on
function streetZ(g,im,x0,w,sx,feet,n){for(let i=0;i<n;i++){const z=HORD[i];let X=wrapX(z.x*SKYW+T*z.v*z.d)-sx;if(X<-TW)X+=SKYW;if(X>w+TW)continue;g.drawImage(im,((T*z.v*1.5+z.o)%12|0)*TW,(z.g+(z.d<0?4:0))*TH,TW,TH,Math.round(x0+X-TW/2),Math.round(feet(z)-TH),TW,TH)}}
let CB=[0,0,0,0];// the pane that is being drawn; everything is cut off at its edges
const cR=(x,y,w,h,c,a)=>{const x0=Math.max(CB[0],Math.round(x)),y0=Math.max(CB[1],Math.round(y)),x1=Math.min(CB[2],Math.round(x+w)),y1=Math.min(CB[3],Math.round(y+h));if(x1>x0&&y1>y0){ex.globalAlpha=a>1?1:a;ex.fillStyle=c;ex.fillRect(x0,y0,x1-x0,y1-y0)}};
function drawPanes(list,f,dx){
 const S0=sky(),C=CITY[SGI],v=skyY(f);
 for(const [x0,y0,w,h] of list){const x=x0+dx;if(x+w<0||x>GW)continue;const sx=wrapX(x+OX*.16+120)|0,sy=clamp(v+y0*.8,0,SKYH-h-1)|0,w1=Math.min(w,SKYW-sx);
  ex.drawImage(S0.cv,sx,sy,w1,h,x,y0,w1,h);if(w1<w)ex.drawImage(S0.cv,0,sy,w-w1,h,x+w1,y0,w-w1,h);CB=[x,y0,x+w,y0+h];
  if(sy+h>288){ex.save();ex.beginPath();ex.rect(x,y0,w,h);ex.clip();streetZ(ex,tiny('s'+SGI,mulc(C.l[2],.7),mixc(C.l[2],C.g,.16)),x,w,sx,q=>y0+306+q.y-sy,HORD.length);ex.restore()}
  glowOn();for(const q of S0.fr){let X=q.x-sx;if(X<-40)X+=SKYW;if(X>w+40)continue;const Y=y0+q.y-sy;if(Y<y0-20||Y>y0+h+40)continue;if(q.b){if(Math.sin(T*2.1+q.x)>.2)cR(x+X-1,Y-2,3,3,'#ff3a22',.95);continue}flames(x+X,Y+2,q.s*1.1,q.s*1.7,q.x,.95,cR,C.fc)}
  if(FE.ev.length||FE.he)farPane(x,y0,w,h,sy);glowOff();
  if(C.rain){if(flash>0)eR(x,y0,w,h,'#b9c8ff',flash*.6);ex.fillStyle='rgba(120,140,185,.3)';for(let i=0;i<w/3.4;i++){const r=RAIN[(i*7+x0)%60|0],yy=((r.y+T*r.s)%1)*(h+14)-14,a=Math.max(0,yy),b=Math.min(h,yy+r.l);if(b>a)ex.fillRect(x+((r.x*w+i*5)%w|0),y0+a|0,1,b-a|0)}}
  else for(let i=0;i<w/5;i++){const r=RAIN[(i*7+x0)%60|0],up=i%3===0,q=(r.y+T*r.s*(up?.11:.05))%1,X=x+((r.x*w+i*7+Math.sin(T*.9+i)*5+(up?0:T*5*r.s))%w+w)%w,Y=y0+(up?1-q:q)*h;cR(X,Y,1,1+(i%2),up?C.fc[1]:'#a89c90',up?.55+.4*Math.sin(T*9+i*3):.45)}ex.globalAlpha=1}}
// the light that falls in: fires flicker, lightning and far blasts jump, a searchlight sweeps past
function drawWins(list,f){const C=CITY[SGI],fl2=C.rain?flash*7:FE.k*2.4,he=FE.he;for(const w of list){if(w.bd)continue;const cx=w.x+w.w/2,X=PX(cx)-OX;if(X>GW+90||X<-90)continue;const i=C.i*(C.rain?1:flk(w.x))*(1+fl2);
  if(w.hole){if(!w.mk)continue;const m=w.mk;drawPanes([[m.x,m.y,m.c.width,m.c.height]],f,-OX);ex.globalCompositeOperation='destination-out';ex.drawImage(m.c,m.x-OX,m.y);ex.globalCompositeOperation='source-over';
   light(cx,w.y+w.h*.5,34,w.w*.5+88,C.w,1.25*i,{wr:.35,dk:.6});light(cx,w.y+w.h*.45,14,96,C.w,1.5*i,{dx:-.18,dy:.98,co:.25,ci:.9,dk:.6,wr:.2});haze(1,cx,w.y+w.h*.45,50,C.w,.13*i,[0,0,0]);haze(0,cx-3,w.y+w.h*.55,FY-w.y-w.h*.5,C.w,.2*i,[.34,-.2,0],{w:20})}
  else{if(!w.brk)w.pn=w.pn||panes(w);drawPanes(w.brk?[[PX(w.x),PX(w.y+TPM),w.w*RS,w.h*RS]]:w.pn,f,-OX);
   light(cx,w.y+w.h*.5,34,w.w*.5+64,C.w,.8*i,{wr:.3,dk:.6});light(cx-6,w.y+w.h*.5,16,74,C.w,.95*i,{dx:-.25,dy:.97,co:.35,ci:.9,dk:.6});haze(1,cx,w.y+w.h*.5,w.w*.5+14,C.w,.2*i,[0,0,0])}
  if(he){const d=X-he.X,k=Math.max(0,1-Math.abs(d)/150)*he.k;if(k>.02){light(cx,w.y+w.h*.35,30,w.w*.5+120,[.84,.92,1],2.8*k,{dx:clamp(d/190,-.6,.6),dy:.82,co:.45,ci:.96,dk:.4,wr:.35});haze(0,cx,w.y+4,FY-w.y,[.84,.92,1],.3*k,[.5,clamp(d/190,-.6,.6),0],{w:w.w*.3,dk:.4})}}}}
// ---- far away: things blow up, a helicopter looks for somebody else ----
const FE={ev:[],k:0,t:3.5,he:null,ht:6};
const skX=x=>wrapX(x-OX*.16-120+160)-160,skP=X=>wrapX(X+OX*.16+120),crP=(q,u)=>[skX(q.px)+q.s*lerp(-128,8,u),q.y+Math.pow(Math.max(0,u-.3)/.7,2)*78];// where a point of the panorama stands on the screen, and back; the way down
function farPane(x,y,w,h,sy){const C=CITY[SGI],q=FE.he;
 ex.save();ex.beginPath();ex.rect(x,y,w,h);ex.clip();
 for(const e of FE.ev){const k=e.t/e.d,X=skX(e.x),Y=y+e.y-sy;if(k<.2){glowOn();ex.globalAlpha=(1-k*5)*.2;ex.fillStyle=C.fc[1];ex.fillRect(x,y,w,h);ex.globalAlpha=1}if(X<x-70||X>x+w+70)continue;
  glowOff();for(let i=0;i<6;i++){const a=hsh(e.s+i*1.7);disc(ex,X+(a-.5)*e.r*(1.2+k),Y-k*46-i*e.r*.42*k-4,e.r*(.35+.5*k)*(.7+a*.5),css(C.s),.62*Math.min(1,k*5)*(1-k))}
  glowOn();for(let i=0;i<7;i++){const a=hsh(e.s+i),b=hsh(e.s+i*3.1),r=e.r*(.35+k*1.1),f=Math.max(0,1-k*1.5);disc(ex,X+(a-.5)*r*1.7,Y-b*r*1.2-k*18,e.r*(.26+.26*a)*(.5+k)*f,C.fc[0],.6*f);disc(ex,X+(a-.5)*r*1.5,Y-b*r-k*18,e.r*.22*f*f,C.fc[1],.6*f);if(k<.16)disc(ex,X+(a-.5)*r,Y-b*r*.8,e.r*.16,C.fc[2],.8)}}
 if(q){const cu=q.cr?q.t/q.d:0,X=Math.round(q.X),Y=Math.round(q.cr?q.Y:q.y+Math.sin(T*1.7)*2),d=cu>.34?(Math.sin(T*10)>0?1:-1):q.s;if(cu>.2){glowOff();for(let i=11;i>0;i--){const p=crP(q,cu-i*.021);disc(ex,p[0]+Math.sin(i*2.1)*2,p[1]-i*.9,2.5+i*.75,css(C.s),.62-i*.045)}glowOn();flames(X-d*4,Y+3,12,15,3,1,cR,C.fc)}if(X>x-60&&X<x+w+60){
  glowOn();ex.fillStyle='#cfdcff';for(let i=0;i<90;i+=2){const s=2+i*.3;ex.globalAlpha=.2*(1-i/90);ex.fillRect(Math.round(X+i*.3*Math.sin(T*.9)-s/2),Y+4+i,Math.round(s),2)}
  glowOff();ex.fillStyle='#08090c';ex.fillRect(X-8,Y-4,15,7);ex.fillRect(X-6,Y-5,10,9);ex.fillRect(d>0?X-24:X+6,Y-2-(cu>.3?2:0),18,2);ex.fillRect(d>0?X-26:X+23,Y-6-(cu>.3?4:0),3,6);ex.fillRect(X-5,Y+4,10,1);ex.globalAlpha=.6;ex.fillRect(X-19,Y-7,38,1);ex.globalAlpha=.3;ex.fillRect(X-22+(T*40|0)%8,Y-7,30,1);ex.globalAlpha=1;
  glowOn();eR(X-1,Y+4,3,2,'#f4f8ff');if(Math.sin(T*8)>.2)eR(d>0?X-26:X+24,Y-7,2,2,'#ff3a2a')}}
 ex.restore();glowOn()}
function farBoom(e,pl,low){if(!AU.b.far)AU.b.far=AU.b.boom;snd('far',null,{lp:e.big?1100:rnd(240,420),v:e.big?1.3:low?.35:.8,r:e.big?.8:rnd(.55,.75),pan:clamp((skX(e.x)/GW-.5)*1.4,-.8,.8)});if(!pl||low)return;shake(e.big?5:1.5);if(e.big&&!evBusy())say('THAT WAS THE LAST HELICOPTER.');
 for(let i=0;i<8;i++)PT.push({x:P.x+rnd(-VW/2,VW/2),y:9,vx:rnd(-4,4),vy:rnd(6,26),g:120,life:rnd(.7,1.4),s:pick([1,1,2]),c:'#a89c8a',a:.6});if(!room)for(const l of cur.lamps)if(l.lit&&Math.random()<.4){l.lit=false;l.t=rnd(.04,.16)}}
function updFar(dt){
 if(!cur||!P)return;const ti=onT(),pl=state==='play'&&!ti&&!P.dead,low=cur.type==='quiet'||cur.lul>0;FE.k=Math.max(0,FE.k-dt*1.7);
 for(let i=FE.ev.length;i--;){const e=FE.ev[i];e.t+=dt;if(!e.b&&e.t>=e.dl){e.b=1;farBoom(e,pl,low)}if(e.t>=e.d)FE.ev.splice(i,1)}
 if((FE.t-=dt)<=0){FE.t=ti?rnd(5,9):low?rnd(16,26):rnd(9,20);if(SGI!==1||Math.random()<.4){FE.k=1;FE.ev.push({x:skP(rnd(.1,.9)*GW),y:skyY(cur.f)+rnd(84,132),r:rnd(13,24),t:0,d:2.6,dl:rnd(.3,.8),s:Math.random()*99,b:0})}}
 if(FE.he){const q=FE.he;q.t+=dt;if(q.cr){const p=crP(q,Math.min(1,q.t/q.d));q.X=p[0];q.Y=p[1];q.k=.9;if(q.t>=q.d){FE.he=null;FE.ht=rnd(50,80);FE.k=1.7;FE.ev.push({x:skP(p[0]),y:p[1]-2+skyY(cur.f),r:32,t:0,d:3.6,dl:.1,s:7.3,b:0,big:1})}}else if(q.t>q.d)FE.he=null;else{const u=q.t/q.d;q.X=lerp(-170,GW+170,q.s>0?u:1-u);q.k=Math.sin(u*3.1416)}}
 else if((FE.ht-=dt)<=0){FE.ht=rnd(40,75);if(ti||pl)FE.he={t:0,d:rnd(9,12),s:Math.random()<.5?-1:1,X:-200,k:0,y:rnd(60,72)}}
 // the first minute: a siren over the roofs, and a helicopter that comes down right in front of the first hole
 if(pl&&cur.f===TOP&&!run.si){run.si=1;snd('siren',null,{lp:1200,v:1,pan:.35})}
 if(pl&&!room&&SGI===0&&cur.f===TOP&&!run.hc){const w=cur.wins.find(w=>w.hole&&Math.abs(w.x+29-P.x)<84);if(w){run.hc=1;FE.he={t:0,d:3.7,s:P.face,cr:1,px:skP(PX(w.x+29)-OX),X:-300,Y:0,k:0,y:52}}}
 // a radio on a table still talks when you walk past
 const r=cur.rdo;if(pl&&!room&&r&&!r.on&&Math.abs(P.x-r.x)<46){r.on=1;if(cur.props.includes(r)&&!evBusy()){S.radio(r.x);say('RADIO: "'+RADIO[(run.seed+cur.f*3)%RADIO.length]+'"')}}}
const RADIO=['...NO RESCUE BEFORE SUNRISE. STAY INSIDE.','...THE BRIDGES ARE GONE. DO NOT GO NORTH.','...IF YOU ARE BITTEN, STAY AWAY FROM THE GATE.','...THEY FOLLOW NOISE. REPEAT. THEY FOLLOW NOISE.','...THIS STATION RUNS ON ITS LAST TANK OF FUEL.','...IF YOU CAN HEAR THIS, YOU ARE NOT ALONE.','...THE LAST BOAT LEAVES AT DAWN. BE ON IT.'];
// ---- what the walls have been through ----
const BRKC=[[[128,68,48],[106,54,40],[146,84,60]],[[100,52,46],[84,42,40],[118,66,56]],[[116,118,110],[98,102,96],[134,136,126]],[[132,86,80],[112,70,68],[150,102,94]],[[70,64,94],[56,52,80],[86,80,112]]];
const BKW=14,BKH=7,PLK=[1,.62,1,.9,.5];
// one pixel of brickwork: colour and height into k
function brickAt(X,Y,sd,k,m=1){const r=Math.floor(Y/BKH),o=(r&1)*7,q=Math.floor((X+o)/BKW),u=X+o-q*BKW,v=Y-r*BKH,C=BRKC[SGI],h=hsh(q*7.1+r*13.7+sd),c=C[h<.55?0:h<.8?1:2],f=.86+.28*nn(NF,X*1.3,Y*1.3);
 if(u<1||v<1){const e=.62+.3*nn(NC,X*3,Y*3);k[0]=74*e*m;k[1]=68*e*m;k[2]=62*e*m;k[3]=-2.6;return}
 const g=f*(v<2?1.12:v>5?.84:1)*m;k[0]=c[0]*g;k[1]=c[1]*g;k[2]=c[2]*g;k[3]=-1.1+(h-.5)*.9}
// the plaster has come off and shows the bricks
function bricks(p,x,y,rx,ry){const sd=p.R()*200|0;p.fn(x-rx*1.3|0,y-ry*1.3|0,rx*2.6|0,ry*2.6|0,(X,Y,k)=>{const e=Math.hypot((X-x)/rx,(Y-y)/ry)+(nn(NC,X*2+sd,Y*2+sd*3)-.5)*1.1+(nn(NF,X,Y)-.5)*.1;if(e>1)return false;if(e>.9){const m=(e>.96?1.2:.62)*PLK[SGI];k[0]=150*m;k[1]=142*m;k[2]=126*m;k[3]=e>.96?.9:-.6;return}brickAt(X,Y,sd,k,e>.8?.72:1)})}
const soot=(p,x,y,rx,ry,a=.55)=>p.mul(x-rx|0,y-ry|0,rx*2|0,ry*2|0,(u,v,X,Y)=>{const d=Math.hypot(u*2-1,v*2-1)+(nn(NC,X*2.2,Y*1.7)-.5)*.5;return d>=1?1:1-a*(1-d)*(1.35-.35*d)});
// a hole blown through the wall. The sky behind it is drawn live: here only the ragged edge, and every pixel of the opening is marked with m = 2
function holePaint(p,w,th){
 const X0=PX(w.x),Y0=PX(w.y+TPM),W=w.w*RS,H=w.h*RS,cx=X0+W/2,cy=Y0+H*.44,R=p.R,sd=R()*200|0,PW=p.w,C=p.c,ed=mixc(CITY[SGI].g,[255,240,220],.2);
 const sk=(R()-.5)*.34,pw=1.55+R()*1.5,lp=(R()-.5)*.3,rs=(R()-.5)*.24,val=(x,y)=>{const u=(x-cx-(y-cy)*sk)/(W*.5*(1+(y-cy)/H*lp)),v=(y-cy)/(H*(y<cy?.46-u*rs*.3:.55+u*rs*.3));return Math.pow(Math.abs(u),pw+.3)+Math.pow(Math.abs(v),pw)},open=(X,Y)=>{const r=Math.floor(Y/BKH),o=(r&1)*7,q=Math.floor((X+o)/BKW);const x=q*BKW-o+7,y=r*BKH+3.5;return val(x,y)+(hsh(q*3.3+r*17.9+sd)-.5)*.42+(nn(NC,x*1.1+sd*3,y*1.1+sd)-.5)*.95<1};
 soot(p,cx,Y0-2,W*.95,54,.6);soot(p,cx,cy,W*.95,H*.8,.42);
 p.fn(X0-48,Math.max(9,Y0-34),W+96,WB-Math.max(9,Y0-34),(X,Y,k)=>{
  if(Y<Y0+H+4&&open(X,Y)){const i=(Y*PW+X)*4;// the thickness of the wall is seen on the upper and the left side
   if(!open(X,Y-5)||!open(X-4,Y)){brickAt(X,Y,sd+5,k,.42);k[3]=-5;return}
   C[i]=C[i+1]=C[i+2]=0;p.z[Y*PW+X]=-7;p.m[Y*PW+X]=2;return false}
  const e=val(X,Y)+(nn(NC,X*1.1+sd*3,Y*1.1+sd)-.5)*.8+(nn(NC,X*2+sd,Y*2+sd)-.5)*.6+(nn(NF,X,Y)-.5)*.08;if(e>1.78)return false;if(e>1.66){const m=(e>1.72?1.2:.6)*PLK[SGI];k[0]=152*m;k[1]=144*m;k[2]=128*m;k[3]=e>1.72?1:-.6;return}
  brickAt(X,Y,sd,k,e>1.5?.74:1);if(open(X+1,Y)||open(X,Y+1)||open(X-1,Y)||open(X,Y-1))for(let i=0;i<3;i++)k[i]=k[i]*.5+ed[i]*.42});
 // iron bars bent out of the concrete, a cable that has lost its lamp
 const bar=(x,y,dx,dy,n,c)=>{let vx=dx,vy=dy;for(let i=0;i<n;i++){p.rect(x,y,i>n*.6?1:2,2,c,{z:3,n:.1});x+=vx;y+=vy;vx+=(R()-.5)*.24;vy+=.02}};
 for(let i=0;i<4;i++)bar(cx+(R()-.5)*W*.72,Y0+4+R()*5,(R()-.5)*1.1,.8,9+R()*13|0,[40,28,24]);for(let i=0;i<3;i++)bar(cx+(R()-.5)*W*.7,Y0+H-4,(R()-.5)*1.2,-.85,9+R()*12|0,[46,32,26]);
 {const x=cx+(R()-.5)*W*.5;for(let i=0,q=x;i<34+R()*22;i++){p.rect(q,Y0+i,1,1,[18,17,20],{z:4,n:0});q+=Math.sin(i*.12+sd)*.3}}
 // bricks and dust at the foot of it
 for(let i=0;i<46;i++){const u=(R()+R()-1)*W*.62,x=cx+u,y=WB-1-R()*7*(1-Math.abs(u)/(W*.7))+R()*16;const b=R()<.55,c=mulc(BRKC[SGI][R()*3|0],.8+R()*.3);if(b)p.rect(x,y,4+R()*5,2+R()*3,c,{z:3,b:1,f:y>WB+2?FFL:FW});else p.rect(x,y,2+R()*4,1+R()*2,[120,112,100],{a:.85,f:y>WB+2?FFL:FW,n:.2})}}
// the part of a painted hole that has nothing in front of it
function holeMask(p,w){const x=Math.max(0,PX(w.x)-38),y=Math.max(0,PX(w.y+TPM)-20),W=w.w*RS+76,H=Math.min(GH-y,w.h*RS+40),c=mk(W,H),g=c.getContext('2d'),im=g.createImageData(W,H),d=im.data;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(y+j)*p.w+x+i;if(p.m[k]!==2)d[(j*W+i)*4+3]=255;else{p.m[k]=1;p.u[k]=p.v[k]=0;p.f[k]=FW}}g.putImageData(im,0,0);w.mk={c,x,y}}
// after the storm: patches of bare brick, black smoke marks under the ceiling
function ruinWall(p,fl,x0,x1){const R=p.R,safe=fl.type==='shop',n=safe?1:3+(R()*3|0);
 for(let i=0;i<n;i++){const x=x0+40+R()*(x1-x0-80),y=34+R()*96,r=14+R()*24;bricks(p,x,y,r*(1.1+R()*.7),r)}
 if(!safe)for(let i=0;i<3+(R()*3|0);i++)soot(p,x0+R()*(x1-x0),10+R()*20,40+R()*70,30+R()*50,.35+R()*.3)}
// spray paint and paper: who was here, who was looked for, who gave up counting
const SPR=[[226,96,40],[214,60,44],[230,190,60],[226,96,40],[236,130,60]];
function xcode(p,x,y,c,R){const s=11,ln=(a,b,d,e)=>p.line(x+a,y+b,x+d,y+e,c,{w:2,a:.82,n:.25});ln(-s,-s,s,s);ln(-s,s,s,-s);p.txt('D'+(18+R()*6|0),x+1,y-s-1,c,1,.85,1);p.txt(['NE','K9','A7','Z'][R()*4|0],x-s-9,y-2,c,1,.85);p.txt(['RAT','GAS','?','NE'][R()*4|0],x+s-2,y-2,c,1,.85);p.txt(String(R()*R()*9|0),x+1,y+s-3,c,2,.85,1);for(let i=0;i<3;i++)drip(p,x+(R()-.5)*18,y+s-2,5+R()*12,c,.5)}
function tally(p,x,y,c,R,n){for(let i=0,q=x;i<n;i++){if(i%5===4){p.line(q-13,y+11,q-1,y+2,c,{w:1,a:.8,n:.2});q+=4}else{p.line(q,y+R(),q+R()-.5,y+12,c,{w:1,a:.8,n:.2});q+=3}}}
Object.assign(WALLART,{
 // photographs of people somebody is still looking for
 missing(p,x){const R=p.R,sk=[[196,150,118],[150,104,78],[214,176,146],[112,76,58]],hr=[[40,30,26],[92,62,38],[150,116,70],[24,22,24],[130,126,122]];for(let i=0;i<11;i++){const w=11+(R()*4|0),h=14+(R()*4|0),a=x-34+(i%4)*17+(R()*7-3|0),y=42+(i/4|0)*19+(R()*7-3|0),c=[[208,200,180],[196,184,152],[186,194,198]][R()*3|0];p.ao(a,y,w,h,3,.42);p.rect(a,y,w,h,c,{z:1.4+i*.1,n:.05});p.rect(a+2,y+2,w-4,h-8,[92,98,104],{n:.1});const m=a+(w>>1),s=sk[R()*4|0],q=hr[R()*5|0];p.rect(m-2,y+h-9,5,3,[[70,86,110],[120,60,54],[80,96,70]][R()*3|0]);p.rect(m-1,y+4,3,4,s,{n:0});p.rect(m-1,y+3,3,1,q,{n:0});for(let k=0;k<2;k++)p.rect(a+2,y+h-4+k*2,w-4-(R()*3|0),1,[92,86,80],{a:.7});p.rect(m,y,1,1,[196,44,36],{n:0})}
  p.txt('MISSING',x,34,[196,60,44],2,.85,1,.06)},
 // the sign that means: too late
 bio(p,x){const R=p.R,y=50,w=40,h=44;p.ao(x-20,y,w,h,6,.5);p.rect(x-20,y,w,h,[34,34,36],{z:3,b:2});p.rect(x-18,y+2,w-4,h-4,[206,162,46],{z:3.4,t:NC,ta:.25});const ring=(cx,cy,r,t)=>p.fn(cx-r-1,cy-r-1,2*r+3,2*r+3,(X,Y,k)=>{const d=Math.hypot(X-cx,Y-cy);if(d>r||d<r-t)return false;k[0]=k[1]=30;k[2]=32;k[3]=3.6});const cy=y+17;for(let i=0;i<3;i++){const a=-1.571+i*2.094;ring(Math.round(x+Math.cos(a)*6),Math.round(cy+Math.sin(a)*6),6,2)}ring(x,cy,7,1);p.rect(x-1,cy-1,3,3,[206,162,46]);p.txt('INFECTED',x+1,y+34,[34,34,36],1,1,1);if(R()<.6)for(let i=0;i<3;i++)bulletHole(p,x-14+R()*28,y+5+R()*32)},
 curfew(p,x){const R=p.R,w=38,h=50,y=46;p.ao(x-19,y,w,h,4,.35);p.rect(x-19,y,w,h,[198,190,168],{z:1.2,t:NC,ta:.2});p.rect(x-19,y,w,10,[150,38,30],{z:1.3});p.txt(['CURFEW','BITTEN?','EVACUATE','WARNING'][R()*4|0],x+1,y+3,[232,224,204],1,1,1);p.txt(['STAY IN','REPORT','GO NORTH','NO NOISE'][R()*4|0],x+1,y+15,[40,36,34],1,.9,1);for(let i=0;i<6;i++)p.rect(x-14,y+25+i*3,28-R()*9,1,[70,66,62],{a:.7});if(R()<.5)p.line(x-15,y+44,x+16,y+12,[190,40,32],{w:2,a:.7});p.fn(x+6,y+h-13,13,13,(X,Y,q,i,j)=>{if(i+j<13)return false;q[0]=128;q[1]=120;q[2]=104;q[3]=0})}});
function ruinMarks(p,fl,x0,x1){const R=p.R,c=SPR[SGI],hit=(a,b)=>fl.wins.some(w=>b>PX(w.x)-16&&a<PX(w.x+w.w)+16)||fl.art.some(q=>b>PX(q.x)-44&&a<PX(q.x)+44)||fl.scr.some(q=>b>PX(q.x)-6&&a<PX(q.x)+tw(q.s,q.k)+6)||Math.abs((a+b)/2-PX(fl.elx))<74;
 for(const q of fl.doors){if(R()>.34||fl.type==='shop')continue;const s=R()<.5?1:-1,x=PX(q.x+11)+s*46;if(x-24<x0||x+24>x1||hit(x-22,x+22)||fl.doors.some(d=>d!==q&&Math.abs(PX(d.x+11)-x)<50))continue;xcode(p,x,58+R()*22,c,R);break}
 if(R()<.5&&fl.type!=='shop')for(let t=0;t<12;t++){const n=17+(R()*7|0),x=x0+30+R()*(x1-x0-150);if(hit(x,x+96)||fl.doors.some(d=>PX(d.x+22)>x-8&&PX(d.x)<x+92))continue;tally(p,x,70+R()*20,[214,206,188],R,n);p.txt('DAY '+n,x,58,[214,206,188],2,.7,0,.08);break}}
// the ceiling gives way: laths, wires, a black nothing above
function ceilRip(p,x,w){const R=p.R;let q=6;const L=[];for(let i=0;i<w;i++){if(i%4===0)q=clamp(q+(R()-.5)*9,3,17);L.push(Math.round(q*Math.min(1,Math.min(i,w-i)/9)))}p.gv(x-10,16,w+20,26,.62,1);for(let i=0;i<w;i++){p.rect(x+i,0,1,9+L[i],[7,7,9],{z:-4,n:0});p.rect(x+i,9+L[i],1,2,[156,148,132],{z:5})}for(let i=5;i<w-4;i+=8+R()*5|0){const l=5+R()*12|0;p.line(x+i,2,x+i+(R()-.5)*7,9+l,[96,72,48],{w:2,z:8})}
 for(let i=0;i<3;i++){let a=x+6+R()*(w-12);const l=26+R()*44|0;for(let j=0;j<l;j++){p.rect(a,6+j,1,1,i?[24,23,27]:[92,34,28],{z:9,n:0});a+=Math.sin(j*.11+i*2+x)*.34}if(!i)p.rect(a-1,5+l,2,2,[196,160,90],{z:9})}
 for(let i=0;i<16;i++)p.rect(x+(R()*1.4-.2)*w,WB+3+R()*24,3+R()*7,1+R()*3,[[150,142,126],[112,104,92],[78,60,44]][R()*3|0],{z:2,b:1,f:FFL})}
// ---- what a storey has been through. It has its own dice: doors, objectives and the dark stay where the floor plan put them ----
const LMK=[['drumf','camp','gen','candle','post'],['candle','camp','candle'],['gen','post','drumf','camp'],['candle','camp','drumf','candle'],['drumf','gen','post','camp']];
const RPR=[['stack','suit','cart3','rub','candle','sand'],['suit','stack','candle','rub'],['signq','jers','wire','crateM','sand','rub'],['stack','suit','rub','candle'],['rub','crateM','wire','sand']];
const RLB=[['sand','jers','suit'],['suit','stack'],['jers','wire','sand'],['suit','stack'],['wire','sand']],RSAFE=['sand','candle','camp','crateM'],RART=[['missing','curfew','missing'],['missing','curfew'],['bio','curfew','bio'],['missing','draw'],['bio','missing']];
function ruinGen(fl){
 const R=rng(fl.sd^0x2f6b),f=fl.f,ty=fl.type,safe=ty==='shop',lob=f===1,ttl=f===TOP&&ty==='normal',st=ty==='start',busy=BUSY.has(ty),dir=fl.er?1:-1,e0=fl.er?CX0:CX1,pk=a=>a[R()*a.length|0],inZ=(x,m)=>fl.dz&&x>fl.dz.x0-m&&x<fl.dz.x1+m;
 const free=(x,w)=>Math.abs(x-fl.elx)>w+26&&!(fl.tx&&Math.abs(x-fl.tx)<w+46)&&!fl.inter.some(i=>Math.abs(i.x-x)<w+12)&&!(fl.hts||[]).some(q=>Math.abs(q-x)<w+16)&&!(fl.egx!=null&&Math.abs(fl.egx-x)<w+30)&&!(busy&&Math.abs(x-MID)<w+46)&&x-w>CX0+8&&x+w<CX1-8;
 const slots=[0,1,2,3,4,5,6,7].map(i=>CX0+80+i*80),at=(l,x)=>l.find(q=>Math.abs(q.x+(q.w||0)/2-x)<30),clear=(x,w)=>{for(const k of ['scr','hz'])fl[k]=fl[k].filter(q=>q.x>x+w+4||q.x+tw(q.s,q.k)/RS<x-w-4)};
 // pictures give way to windows: the city stays in sight
 if(!safe&&!lob)for(const x of shuffle([...slots],R)){if(fl.wins.filter(w=>!w.bd).length> 2)break;const a=at(fl.art,x);if(!a||!free(x,14)||inZ(x,18))continue;fl.art=fl.art.filter(q=>q!==a);clear(x,18);fl.wins.push({x:x-14,y:24,w:28,h:36,cu:R()<.45?pk(CUR):null})}
 // and here and there the wall itself is gone. On the way in it opens up right in front of you
 for(let n=ttl?2:safe||lob?0:st||R()<[.95,.6,.8,.75,.8][SGI]?1+(R()<.3?1:0):0,k=0;k<n;k++){
  const ok=slots.filter(x=>{if(!free(x,29)||inZ(x,34)||fl.wins.some(w=>w.hole&&Math.abs(w.x+29-x)<100))return false;const d=at(fl.doors,x);return !d||!d.rm&&(ttl||ty!=='stamp'&&fl.doors.filter(q=>!q.bd).length>4)});if(!ok.length)break;
  const m=ttl?[480,240][k]:e0+dir*200,x=ttl||st?ok.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a):pk(ok);clear(x,34);for(const k2 of ['art','doors','wins'])fl[k2]=fl[k2].filter(q=>Math.abs(q.x+(q.w||0)/2-x)>30);
  fl.wins.push({x:x-29,y:12,w:58,h:61,hole:1})}
 // what people left behind
 const last=[],pool=safe?RSAFE:lob?RLB[SGI]:RPR[SGI];for(const q of fl.props){if(q.k==='desk'||R()>(safe?.5:.64))continue;let k=pk(pool);if(last.includes(k))k=pk(pool);if(last.includes(k)&&k==='stack')continue;last.push(k);q.k=k;q.flip=R()<.5}
 for(const w of fl.wins)if(w.hole){const q=fl.props.find(q=>Math.abs(q.x-w.x-29)<52&&q.k!=='desk');if(q)q.k='rub'}
 // one thing on every storey burns or glows
 {const m=ttl?430:e0+dir*(st?210:230+R()*280),c=fl.props.filter(q=>q.k!=='desk'&&!inZ(q.x,24));if(ttl&&!c.some(q=>Math.abs(q.x-m)<30)){const q={x:m,k:'drumf'};fl.props.push(q);c.push(q)}
  if(c.length&&!lob){const q=c.reduce((a,b)=>Math.abs(b.x-m)<Math.abs(a.x-m)?b:a);q.k=ttl?'drumf':safe?'camp':st?LMK[SGI][0]:pk(LMK[SGI])}}
 fl.rdo=fl.props.find(q=>q.k==='post')||null;
 for(const a of fl.art)if(a.k!=='ext'&&!lob&&R()<(safe?.3:.55))a.k=pk(RART[SGI]);
 // the ceiling comes down between two lamps
 fl.rip=[];if(!safe&&!lob)for(let i=0,n=1+(R()<.55?1:0);i<n;i++){const l=R()*6|0,x=(fl.lamps[l].x+fl.lamps[l+1].x)/2,w=48+(R()*36|0);if(busy&&Math.abs(x-MID)<70||Math.abs(x-fl.elx)<50||fl.wins.some(q=>q.hole&&Math.abs(q.x+29-x)<54)||fl.rip.some(q=>q.x===x)||fl.scr.some(q=>q.y<30&&q.x<x+w/4+6&&q.x+tw(q.s,q.k)/RS>x-w/4-6))continue;fl.rip.push({x,w,sp:R()<.6})}
}
// the same for homes: some have lost their outer wall
function ruinRoom(rm){if(rm.rg)return;rm.rg=1;const R=rng(rm.sd^0x71a3),w=rm.wins[0];if(!w||R()>.42)return;const x=Math.round(w.x+w.w/2),tall=['fridge','wardrobe','locker','shelf','curtain','medcab2','toyshelf','dollhouse'];if(x-34<rm.x0+8||x+34>rm.x1-8||Math.abs(x-rm.dc)<54||rm.art.some(a=>Math.abs(a.x-x)<54)||[...rm.props,...rm.inter].some(q=>(tall.includes(q.k)||tall.includes(q.kind))&&Math.abs(q.x-x)<40)||rm.msg&&rm.msg.x<x+34&&rm.msg.x+tw(rm.msg.s,2)/RS>x-34)return;rm.wins[0]={x:x-29,y:12,w:58,h:61,hole:1}}
// papers, brass, glass: painted on the floor
function ruinFloor(p,fl,x0,x1){const R=p.R,at=()=>x0+20+R()*(x1-x0-40);
 for(let i=0,n=fl.type==='shop'?3:12;i<n;i++){const x=at(),y=WB+7+R()*22,w=4+R()*5|0;p.rect(x,y,w,2+(R()<.4?1:0),[[176,170,152],[158,150,130],[150,156,160]][R()*3|0],{a:.9,f:FFL,n:.12});p.rect(x+1,y+1,w-2,1,[112,106,98],{a:.6,f:FFL})}
 if(fl.type!=='shop')for(let k=0;k<2;k++){const x=at();for(let i=0;i<14;i++)p.rect(x+(R()+R()-1)*46,WB+6+R()*24,2,1,R()<.6?[196,152,72]:[138,58,42],{f:FFL,n:.1})}
 for(const w of fl.wins)if(!w.bd&&!w.hole&&R()<.4){const x=PX(w.x+w.w/2);for(let i=0;i<22;i++)p.rect(x+(R()+R()-1)*40,WB+4+R()*20,1+R()*2,1,[150,172,190],{a:.8,f:FFL})}}
// ---- live: flames in the drums, sparks out of torn cables ----
function drawRuin(fl){
 for(const q of fl.props){if(q.k!=='drumf')continue;const X=sX(q.x),Y=WB-23,k=flk(q.x);if(X<-60||X>GW+60)continue;
  for(let i=0;i<5;i++){const u=(T*.22+i*.2+q.x*.01)%1;disc(ax,X+Math.sin(T*.9+i*2+q.x)*4+u*10,Y-34-u*70,4+u*11,'#1d1a1b',.3*(1-u)*Math.min(1,u*5))}
  glowOn();flames(X,Y,17,34,q.x,k*1.1,eR);for(let i=0;i<6;i++){const u=(T*(.5+i*.06)+i*.17+q.x*.013)%1;eR(X+Math.sin(T*2.3+i*2.4)*(5+u*9),Y-16-u*74,1,u<.4?2:1,'#ffb050',(1-u)*.95)}glowOff();
  haze(1,q.x,FY-24,40,[1,.46,.14],.42*k,[0,0,0],{dk:.4})}
 for(const r of fl.rip||[])if(r.sp){const c=(T*.31+r.x*.17)%1,X=sX(r.x);if(c<.07&&X>-40&&X<GW+40&&Math.sin(T*61)>-.3){const y=22+r.w*.2;glowOn();for(let i=0;i<7;i++)eR(X+rnd(-7,7),sY(0)+y*1.4+rnd(-2,18),1,2,i%3?'#cfe4ff':'#fff');glowOff();light(r.x,y,12,66,[.62,.8,1],2.2,{dk:.2})}}}
// ash and embers drift through every room of this city
const AIRC=['#ff9a40','#9ab0e8','#d2ea6a','#ffb49a','#8af2e2'],AIR=[];for(let i=0;i<46;i++)AIR.push({x:Math.random(),y:Math.random(),s:rnd(.5,1.5),p:rnd(.8,1.35),o:Math.random()*6.3});
function drawAir(){const n=Math.min(AIR.length,(room?.6:1)*GW/13|0),C=CITY[SGI];glowOff();
 for(let i=0;i<n;i++){const q=AIR[i],e=i%(C.rain?7:3)===0,w=GW+20,X=(((q.x*w*3-OX*q.p+Math.sin(T*.6*q.s+q.o)*11-T*7*q.s)%w)+w)%w-10,v=(q.y+T*q.s*(e?.05:.034))%1,Y=10+(e?1-v:v)*(GH-24),a=Math.min(1,v*8,(1-v)*8);
  if(e){glowOn();eR(X,Y,q.p>1.2?2:1,q.p>1.1?2:1,AIRC[SGI],a*(.55+.45*Math.sin(T*6*q.s+q.o)));glowOff()}else aR(X,Y,q.p>1.15?2:1,1,'#b4aca2',.55*a)}
 if(!room)for(let i=0;i<3;i++){const x=(cam.x+((i*.37+T*.006)%1)*(VW+160)-80);haze(1,x,20,74,C.w,.1*C.i,[0,0,0])}}
// ---- the title: the same city, wide, behind the name of the game ----
function cityBack(y0,h,sx,sy){const S0=sky(),g=bx;for(let x=0;x<UW;){const u=(sx+x)%SKYW,w=Math.min(UW-x,SKYW-u);g.drawImage(S0.cv,u,sy,w,h,x,y0,w,h);x+=w}
 for(const q of S0.fr){if(q.b)continue;const X=wrapX(q.x-sx+40)-40,Y=y0+q.y-sy;if(X>UW+20||Y<y0+6||Y>y0+h+8)continue;flames(X,Y+1,q.s*1.1,q.s*1.6,q.x,.8,(x,y,w,hh,c,a)=>{const t=Math.max(y0,y),b=Math.min(y0+h,y+hh);if(b<=t)return;g.globalAlpha=Math.min(1,a);g.fillStyle=c;g.fillRect(Math.round(x),Math.round(t),Math.round(w),Math.max(1,Math.round(b-t)));g.globalAlpha=1},CITY[SGI].fc)}}
const embersUp=(h,k)=>{for(let i=0;i<UW/k;i++){const q=AIR[i%46],v=(q.y+T*.07*q.s)%1;bx.globalAlpha=(1-v)*.9;R((q.x*UW*1.7+Math.sin(T+q.o)*6+i*3)%UW,h*(1-v),1,1,AIRC[SGI])}bx.globalAlpha=1};
function titleSky(){const h=Math.round(titleY()),C=CITY[SGI];if(h<12)return;const sx=Math.floor(T*2.4)%SKYW;cityBack(0,h,sx,h<56?176:clamp(258-h,0,SKYH-h));
 R(0,0,UW,h,PORT?'rgba(4,3,5,.26)':'rgba(4,3,5,.42)');{const n=Math.min(h>>1,PORT?54:22),c=mixc(C.s,C.g,.8);for(let i=0;i<n;i++)R(0,h-n+i,UW,1,css(c,Math.pow((i+1)/n,1.5)*.72))}R(0,h-1,UW,2,'#050406');
 // they are on the roof already
 streetZ(bx,tiny('t'+SGI,[6,5,7],mixc([8,7,9],C.g,.2)),0,UW,sx*3%SKYW,z=>h+1,PORT?62:80);embersUp(h,9)}
// down in the street, at last
function winSky(){const h=Math.min(UH,SKYH),y0=UH-h,C=CITY[SGI];if(y0>0)R(0,0,UW,y0+1,css(C.a));cityBack(y0,h,Math.floor(T*4)%SKYW,SKYH-h);if(y0>0)for(let i=0;i<40;i++)R(0,y0+i,UW,1,css(C.a,1-i/40));embersUp(UH,6)}
