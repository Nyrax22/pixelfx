// ================= environment painter: albedo + height -> normals =================
const NF=new Float32Array(65536),NC=new Float32Array(65536),NVV=new Float32Array(65536),NHH=new Float32Array(65536);
(function(){const R0=rng(4242);
 const oct=(d,gx,gy,a)=>{const g=new Float32Array(gx*gy);for(let i=0;i<g.length;i++)g[i]=R0()*a;const X0=new Uint16Array(256),X1=new Uint16Array(256),FX=new Float32Array(256);for(let i=0;i<256;i++){const u=i*gx/256,k=u|0,f=u-k;X0[i]=k%gx;X1[i]=(k+1)%gx;FX[i]=f*f*(3-2*f)}
  for(let y=0;y<256;y++){const u=y*gy/256,k=u|0,f=u-k,s=f*f*(3-2*f),a0=(k%gy)*gx,a1=((k+1)%gy)*gx;for(let x=0;x<256;x++){const i=X0[x],j=X1[x],t=FX[x],p=g[a0+i]+(g[a0+j]-g[a0+i])*t,q=g[a1+i]+(g[a1+j]-g[a1+i])*t;d[y*256+x]+=p+(q-p)*s}}};
 oct(NF,128,128,.6);oct(NF,64,64,.4);oct(NC,4,4,.42);oct(NC,8,8,.28);oct(NC,16,16,.18);oct(NC,32,32,.12);oct(NVV,128,3,.55);oct(NVV,48,6,.45);oct(NHH,4,128,.5);oct(NHH,10,48,.3);oct(NHH,3,20,.2);
 const st=d=>{let a=1,b=0;for(const v of d){if(v<a)a=v;if(v>b)b=v}for(let i=0;i<d.length;i++)d[i]=(d[i]-a)/(b-a)};st(NC);st(NVV);st(NHH);st(NF)})();
const nn=(T2,x,y)=>T2[((y|0)&255)<<8|(x|0)&255];
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],mulc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
class Paint{
 constructor(w,h,R){this.w=w;this.h=h;this.R=R||Math.random;this.im=new ImageData(w,h);this.c=this.im.data;this.z=new Float32Array(w*h);this.f=new Uint8Array(w*h);this.m=new Uint8Array(w*h);this.u=new Float32Array(w*h);this.v=new Float32Array(w*h);for(let i=3;i<this.c.length;i+=4)this.c[i]=255}
 rect(x,y,w,h,c,o={}){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);const {n=.07,t=null,ta=.22,z=null,b=0,a=1,f=-1,add=0,sx=0}=o,W=this.w,C=this.c;
  for(let j=Math.max(0,-y);j<h&&y+j<this.h;j++)for(let i=Math.max(0,-x);i<w&&x+i<W;i++){const X=x+i,Y=y+j,k=Y*W+X,q=k*4;let m=1+(NF[(Y&255)<<8|X&255]-.5)*2*n;if(t)m*=1+(t[(Y&255)<<8|(X+sx)&255]-.5)*2*ta;
   if(a>=1){C[q]=c[0]*m;C[q+1]=c[1]*m;C[q+2]=c[2]*m}else{C[q]+=(c[0]*m-C[q])*a;C[q+1]+=(c[1]*m-C[q+1])*a;C[q+2]+=(c[2]*m-C[q+2])*a}
   if(z!=null){let hh=z;if(b){const e=Math.min(i,w-1-i,j,h-1-j);if(e<b)hh-=(b-e)*1.1}this.z[k]=hh;this.m[k]=0}else if(add)this.z[k]+=add;
   if(f>=0)this.f[k]=f}return this}
 // per-pixel painter: fn(x,y) fills cc=[r,g,b,height] or returns false to skip
 fn(x,y,w,h,fn){x|=0;y|=0;const W=this.w,C=this.c,cc=[0,0,0,0];for(let Y=Math.max(0,y);Y<y+h&&Y<this.h;Y++)for(let X=Math.max(0,x);X<x+w&&X<W;X++){cc[3]=NaN;if(fn(X,Y,cc,X-x,Y-y)===false)continue;const k=Y*W+X,q=k*4;C[q]=cc[0];C[q+1]=cc[1];C[q+2]=cc[2];if(cc[3]===cc[3]){this.z[k]=cc[3];this.m[k]=0}}return this}
 mul(x,y,w,h,fn){x|=0;y|=0;const W=this.w,C=this.c;for(let Y=Math.max(0,y);Y<y+h&&Y<this.h;Y++)for(let X=Math.max(0,x);X<x+w&&X<W;X++){const k=fn((X-x+.5)/w,(Y-y+.5)/h,X,Y);if(k===1)continue;const q=(Y*W+X)*4;C[q]*=k;C[q+1]*=k;C[q+2]*=k}return this}
 gv(x,y,w,h,a,b){return this.mul(x,y,w,h,(u,v)=>a+(b-a)*v)}gh(x,y,w,h,a,b){return this.mul(x,y,w,h,u=>a+(b-a)*u)}
 // soft contact shadow around a box
 ao(x,y,w,h,r,k){return this.mul(x-r,y-r,w+2*r,h+2*r,(u,v,X,Y)=>{const dx=Math.max(x-X,0,X-(x+w-1)),dy=Math.max(y-Y,0,Y-(y+h-1)),d=Math.hypot(dx,dy);return d<=0?1:d>=r?1:1-k*(1-d/r)*(1-d/r)})}
 line(x0,y0,x1,y1,c,o={}){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)this.rect(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,o.w||1,o.h||o.w||1,c,o)}
 cable(x0,y0,x1,y1,sag,c,w=1,z=4){const n=Math.ceil(Math.abs(x1-x0));for(let i=0;i<=n;i++){const t=i/n;this.rect(x0+(x1-x0)*t,y0+(y1-y0)*t+sag*4*t*(1-t),1,w,c,{z,n:0})}}
 txt(s,x,y,c,k=1,a=1,al=0,rg=0){s=String(s).toUpperCase();if(al===1)x-=tw(s,k)>>1;for(let i=0;i<s.length;i++){const g=FG[s[i]];if(!g)continue;for(let r=0;r<5;r++)for(const q of SEG[g.charCodeAt(r)-48])for(let j=0;j<k;j++)for(let e=0;e<q[1]*k;e++)if(!rg||this.R()>rg)this.rect(x+i*4*k+q[0]*k+e,y+r*k+j,1,1,c,{a,n:.15})}}
 stamp(n,x,y,o={}){const i=typeof n==='string'?PID[n]:n,f=PQ.F[i],W=this.w,C=this.c,pal=PQ.R[i],fl=o.flip,dk=o.k||1;for(let j=0;j<f.h;j++){const Y=y-f.oy+j;if(Y<0||Y>=this.h)continue;for(let e=0;e<f.w;e++){const s=f.o+j*f.w+e,v=SPB[s];if(!v)continue;const X=fl?x+f.ox-1-e:x-f.ox+e;if(X<0||X>=W)continue;const k=Y*W+X,q=k*4,r=pal[v>>3],b=(v&7)*3,m=SPB[ART.total+s],a=(m>>4)/7.5-1;C[q]=r[b]*dk;C[q+1]=r[b+1]*dk;C[q+2]=r[b+2]*dk;this.u[k]=fl?-a:a;this.v[k]=(m&15)/7.5-1;this.m[k]=1;this.f[k]=o.f==null?FPR:o.f}}return this}
 finish(K=.55){const w=this.w,h=this.h,A2=mk(w,h),N2=mk(w,h),g=A2.getContext('2d'),g2=N2.getContext('2d'),I=new ImageData(w,h),D=I.data,z=this.z,F=this.f;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x,q=k*4;let a,b;if(this.m[k]){a=this.u[k];b=this.v[k]}else{const l=z[x?k-1:k],r=z[x<w-1?k+1:k],u=z[y?k-w:k],d=z[y<h-1?k+w:k];a=(l-r)*K;b=(d-u)*K;if(F[k]===FFL)b+=2.1;const e=Math.sqrt(a*a+b*b+1);a/=e;b/=e}
   D[q]=(a*.5+.5)*255;D[q+1]=(b*.5+.5)*255;D[q+2]=F[k];D[q+3]=255}
  g.putImageData(this.im,0,0);g2.putImageData(I,0,0);return{cv:A2,nv:N2,g,g2}}
}
PQ.R=PQ.pals.map(p=>['#000000',...p.split(',')].map(ramp));
const WB=FY0,FT=GH;// wall base and front edge of the floor in strip pixels
// ---- palettes per storey theme ----
const TX3={
 APARTMENTS:{w1:[126,112,88],w2:[139,125,99],ac:[99,84,62],pl:[158,148,128],wd:[88,60,40],wd2:[66,45,31],tr:[134,106,72],fl:[96,69,48],lamp:[1,.8,.55],amb:[.17,.165,.18],gloss:.1,tint:[1.03,1,.95]},
 OFFICES:{w1:[116,128,140],w2:[126,138,150],ac:[84,96,108],pl:[150,152,150],wd:[74,84,96],wd2:[52,60,70],tr:[142,152,162],fl:[66,73,83],lamp:[.82,.93,1],amb:[.15,.17,.2],gloss:.12,tint:[.97,1.01,1.03]},
 HOTEL:{w1:[112,46,50],w2:[140,66,60],ac:[84,32,38],pl:[150,132,112],wd:[80,46,32],wd2:[56,32,24],tr:[172,134,74],fl:[98,32,36],lamp:[1,.72,.44],amb:[.18,.15,.165],gloss:.06,tint:[1.05,.98,.93]},
 CLINIC:{w1:[158,168,158],w2:[148,172,164],ac:[108,134,126],pl:[176,176,166],wd:[92,130,124],wd2:[70,98,94],tr:[172,184,178],fl:[126,138,132],lamp:[.84,1,.93],amb:[.15,.18,.175],gloss:.26,tint:[.97,1.03,.99]},
 LOBBY:{w1:[130,121,108],w2:[164,153,134],ac:[92,85,76],pl:[150,142,128],wd:[72,68,64],wd2:[50,48,46],tr:[178,144,82],fl:[122,113,101],lamp:[1,.88,.66],amb:[.16,.165,.18],gloss:.34,tint:[1.02,1,.97]},
};
function wallpaper(p,x0,x1,y0,y1,th,o={}){// y1 = wall base
 const c=TX3[th.n],R=p.R,W=x1-x0,sx=R()*256|0,sy=R()*256|0,wear=o.wear==null?1:o.wear,wt=th.pt==='tile'?y1-78:th.pt==='marble'?y1-20:y1-64;
 const stain=(X,Y)=>{const a=NC[((Y*1.3+sy)&255)<<8|(X*.8+sx)&255],b=NVV[((Y+sy)&255)<<8|(X+sx*3)&255];return(1.1-.34*a*wear)*(1-.17*Math.max(0,b-.55)*2*wear)};
 const plz=(X,Y)=>NC[((Y*2+sy*5)&255)<<8|(X*1.5+sx*7)&255]+.35*NC[((Y*5+sy)&255)<<8|(X*5+sx)&255];
 if(th.pt==='stripe')p.fn(x0,y0,W,wt-y0,(X,Y,k,i,j)=>{const u=i%26,e=u<13;let q=e?c.w1:c.w2,m=stain(X,Y)*(1+(NF[(Y&255)<<8|X&255]-.5)*.12),h=0;if(u===0||u===13){m*=.86}const v=(j+(e?0:16))%32,du=Math.abs((u%13)-6),dv=Math.abs(v-16);if(du+dv*.7<4.2&&(du+dv*.7>2.4||du+dv<1.5)){q=c.ac;m*=1.08}
   const pp=plz(X,Y);if(wear&&pp>1.02){q=c.pl;m*=.92+.25*NF[(Y&255)<<8|(X*2)&255];h=-1.6;if(pp<1.045){m*=1.14;h=.5}}else if(pp>1.0&&wear)m*=.8;k[0]=q[0]*m;k[1]=q[1]*m;k[2]=q[2]*m;k[3]=h});
 else if(th.pt==='panel')p.fn(x0,y0,W,wt-y0,(X,Y,k,i,j)=>{const u=i%104;let m=stain(X,Y)*(1+(NF[(Y&255)<<8|X&255]-.5)*.07),h=1;if(u===0){m*=.55;h=-1}else if(u===1){m*=1.12}else if(u===103)h=.2;if(j===30||j===31){m*=.8;h=0}const q=j<30?c.w2:c.w1;k[0]=q[0]*m;k[1]=q[1]*m;k[2]=q[2]*m;k[3]=h});
 else if(th.pt==='damask')p.fn(x0,y0,W,wt-y0,(X,Y,k,i,j)=>{const col=i/36|0,u=(i%36-18)/18,v=((j+(col&1?24:0))%48-24)/24,r=Math.hypot(u,v),an=Math.atan2(v,u);let q=c.w1,m=stain(X,Y)*(1+(NF[(Y&255)<<8|X&255]-.5)*.12),h=0;const pet=.5+.27*Math.cos(an*4)+.1*Math.cos(an*8);if((r<pet&&r>pet-.17)||r<.13||(Math.abs(u)<.05&&Math.abs(v)>.62)||(Math.abs(Math.abs(u)+Math.abs(v)-1)<.05)){q=c.w2;h=.35}
   const pp=plz(X,Y);if(wear&&pp>1.1){q=c.pl;m*=.7;h=-1.4;if(pp<1.12){m*=1.2;h=.5}}k[0]=q[0]*m;k[1]=q[1]*m;k[2]=q[2]*m;k[3]=h});
 else if(th.pt==='toy')p.fn(x0,y0,W,wt-y0,(X,Y,k,i,j)=>{const u=i%36,e=u<18;let q=e?c.w1:c.w2,m=stain(X,Y)*(1+(NF[(Y&255)<<8|X&255]-.5)*.12),h=0;if(u===0||u===18)m*=.84;
   const a=(i/18|0),v=(j+(a&1?22:0))%44,du=(u%18)-9,dv=v-22,r=Math.hypot(du,dv),k3=(a*7+((j+(a&1?22:0))/44|0)*3)%3;
   if(k3===0){const an=Math.atan2(dv,du);if(r<3.4+2.3*Math.cos(an*5+1.57)){q=c.ac;h=.4}}else if(k3===1){if(r<6&&Math.hypot(du-2.6,dv+1.4)>5){q=c.ac;h=.4}}else if(Math.hypot(du,(dv+2)*.85)<4.6||Math.abs(du)<1&&dv>2&&dv<12){q=mixc(c.ac,c.w1,.35);m*=dv>3?.8:1;h=.3}
   const pp=plz(X,Y);if(wear&&pp>1.06){q=c.pl;m*=.8;h=-1.5;if(pp<1.08){m*=1.15;h=.5}}k[0]=q[0]*m;k[1]=q[1]*m;k[2]=q[2]*m;k[3]=h});
 else if(th.pt==='vine')p.fn(x0,y0,W,wt-y0,(X,Y,k,i,j)=>{const u=i%44;let q=u<22?c.w1:mixc(c.w1,c.w2,.45),m=stain(X,Y)*(.9+(NF[(Y&255)<<8|X&255]-.5)*.2),h=0;if(u===0||u===22)m*=.8;const pp=plz(X,Y);if(pp>.86){q=c.pl;m*=.5+.3*NF[(Y&255)<<8|(X*2)&255];h=-2;if(pp<.885){m*=1.3;h=.5}}k[0]=q[0]*m;k[1]=q[1]*m;k[2]=q[2]*m;k[3]=h});
 else if(th.pt==='tile'){p.fn(x0,y0,W,wt-y0,(X,Y,k,i,j)=>{let m=stain(X,Y)*(1+(NF[(Y&255)<<8|X&255]-.5)*.08),q=c.w1,h=0;const pp=plz(X,Y);if(wear&&pp>1.06){q=c.pl;m*=.72;h=-1.5;if(pp<1.08){m*=1.2;h=.4}}k[0]=q[0]*m;k[1]=q[1]*m;k[2]=q[2]*m;k[3]=h});
  const S3=15;p.fn(x0,wt,W,y1-wt,(X,Y,k,i,j)=>{const tx=i%S3,ty=j%S3,id=(i/S3|0)*31+(j/S3|0)*17,v=nn(NF,id*7,id*3);let m=(.86+.2*v)*stain(X,Y),q=c.w2,h=1.4;if(tx===0||ty===0){q=c.ac;m*=.62;h=0}else if(tx===1||ty===1)h=.8;else if(tx===S3-1||ty===S3-1)h=.9;if(wear&&v>.94&&tx&&ty){q=c.pl;m*=.55;h=-.8}k[0]=q[0]*m;k[1]=q[1]*m;k[2]=q[2]*m;k[3]=h});}
 else p.fn(x0,y0,W,wt-y0,(X,Y,k,i,j)=>{const row=j/62|0,bx2=i+(row&1?44:0),tx=bx2%88,ty=j%62,id=(bx2/88|0)*13+row*7;const wp=(nn(NC,X*.9+id*40,Y*.9+id*20)-.5)*9;let v=Math.abs(Math.sin(X*.021+Y*.034+wp+id)),v2=Math.abs(Math.sin(X*.05-Y*.03+wp*1.7+id*2)),m=(.88+.16*nn(NF,id*9,id*5))*(1.06-.2*nn(NC,X*.7+sx,Y*.7+sy)),q=c.w1,h=1.2;q=mixc(q,c.w2,Math.max(0,1-v*7)*.8+Math.max(0,1-v2*11)*.4);if(tx===0||ty===0){m*=.5;h=-.4}else if(tx===1||ty===1)m*=1.1;k[0]=q[0]*m;k[1]=q[1]*m;k[2]=q[2]*m;k[3]=h});
 // lower wall
 const pw=th.pt==='damask'?54:46;
 if(['stripe','damask','toy','vine'].includes(th.pt)){p.rect(x0,wt,W,y1-wt,c.wd,{z:1,t:NVV,ta:.2,sx});
  for(let x=x0+((W%pw)>>1)-pw;x<x1;x+=pw){const a=Math.max(x0,x+6),b=Math.min(x1,x+pw-6);if(b-a<8)continue;p.rect(a,wt+11,b-a,y1-wt-25,mulc(c.wd,.74),{z:-1.2,b:0,t:NVV,sx});p.rect(a+4,wt+15,b-a-8,y1-wt-33,mulc(c.wd,1.06),{z:1.2,b:3,t:NVV,sx:sx+x})}
  p.rect(x0,wt-5,W,7,c.tr,{z:4,b:2,t:NHH,ta:.12});p.rect(x0,wt+2,W,2,mulc(c.wd2,.7),{z:0});p.gv(x0,wt+4,W,7,.62,1)}
 else if(th.pt==='panel'){p.rect(x0,wt,W,y1-wt,c.wd,{z:0,t:NC,ta:.1});p.rect(x0,wt-3,W,5,c.tr,{z:3,b:2,n:.04});p.gv(x0,wt+2,W,8,.6,1);for(let x=x0+52;x<x1;x+=104)p.rect(x,wt+2,1,y1-wt-2,mulc(c.wd,.6),{z:-1})}
 else if(th.pt==='tile'){p.rect(x0,wt-9,W,10,c.wd,{z:4,b:3,n:.04});p.rect(x0,wt-6,W,2,mulc(c.wd,1.25),{z:4.5});p.gv(x0,wt+1,W,8,.66,1)}
 else{p.rect(x0,wt-2,W,3,c.tr,{z:3,b:1,n:.05})}
 p.rect(x0,y1-(th.pt==='marble'?18:11),W,th.pt==='marble'?18:11,c.wd2,{z:3,b:2,t:NHH,ta:.15});
 // crown
 if(!o.noCrown){p.rect(x0,y0,W,5,mulc(c.tr,.8),{z:5,b:2,t:NHH,ta:.1});p.rect(x0,y0+5,W,3,mulc(c.tr,.58),{z:2.5,b:1});p.gv(x0,y0+8,W,13,.55,1)}
 p.gv(x0,y1-26,W,26,1,.74);
}
function floorPaint(p,x0,x1,th){const c=TX3[th.n],W=x1-x0,R=p.R,H=FT-WB,o=R()*200|0;
 const rows=[0,3,7,13,21,34];
 if(['stripe','toy','vine'].includes(th.pt)){for(let r=0;r<5;r++){let x=x0-(R()*90|0);while(x<x1){const w=70+R()*80|0,v=.8+R()*.34;p.rect(Math.max(x0,x),WB+rows[r],Math.min(x1,x+w)-Math.max(x0,x),rows[r+1]-rows[r],mulc(c.fl,v),{z:1,t:NHH,ta:.3,sx:o+r*50+x,f:FFL,n:.06});p.rect(Math.max(x0,x+w-1),WB+rows[r],1,rows[r+1]-rows[r],mulc(c.fl,.4),{f:FFL});x+=w}p.rect(x0,WB+rows[r],W,1,mulc(c.fl,.42),{f:FFL})}
  // foam play mats
  if(th.pt==='toy')for(let x=x0+40+R()*120;x<x1-120;x+=230+R()*160){const mc=[[176,86,78],[92,140,150],[196,156,78],[122,150,96]];for(let i=0;i<4;i++)for(let r=1;r<4;r++)p.rect(x+i*26-r*3,WB+rows[r]+1,25,rows[r+1]-rows[r]-1,mulc(mc[(i+r)%4],.72),{z:2,b:1,n:.12,t:NC,ta:.25,f:FFL})}}
 else if(th.pt==='panel'){p.rect(x0,WB,W,H,c.fl,{z:1,n:.2,t:NC,ta:.1,f:FFL});for(let r=1;r<5;r++)p.rect(x0,WB+rows[r],W,1,mulc(c.fl,.8),{f:FFL});for(let r=0;r<5;r++)for(let x=x0;x<x1;x+=52)if((x/52+r&1)===0)p.rect(x,WB+rows[r],52,rows[r+1]-rows[r],[0,0,0],{a:.12,f:FFL,n:0})}
 else if(th.pt==='damask')p.fn(x0,WB,W,H,(X,Y,k,i,j)=>{const t=Math.pow(j/H,.75),u=(i%60-30)/30,v=(t*2.4%1-.5)*2;let m=.85+.3*NF[(Y&255)<<8|X&255],q=c.fl;const d=Math.abs(u)+Math.abs(v);if(Math.abs(d-.8)<.09||d<.2)q=[150,106,62];if(t<.1||t>.93)q=[128,92,56];k[0]=q[0]*m;k[1]=q[1]*m;k[2]=q[2]*m;k[3]=1+NF[(Y&255)<<8|X&255]*.5}),p.rect(x0,WB,W,H,[0,0,0],{a:0,f:FFL});
 else if(th.pt==='tile'){p.rect(x0,WB,W,H,c.fl,{z:1,n:.05,t:NC,ta:.2,sx:o,f:FFL});for(let r=1;r<5;r++)p.rect(x0,WB+rows[r],W,1,mulc(c.fl,.72),{f:FFL});for(let x=x0+20;x<x1;x+=44)p.rect(x,WB,1,H,mulc(c.fl,.76),{f:FFL});for(let r=0;r<5;r++)for(let x=x0+20,i=0;x<x1;x+=44,i++)if((i+r)%2)p.rect(x+1,WB+rows[r]+1,43,rows[r+1]-rows[r]-1,[60,92,88],{a:.24,f:FFL,n:0})}
 else{for(let r=0;r<5;r++)for(let x=x0,i=0;x<x1;x+=48,i++){const d=(i+r)%2;p.rect(x,WB+rows[r],Math.min(48,x1-x),rows[r+1]-rows[r],d?[58,55,53]:c.fl,{z:1,n:.05,t:NC,ta:.3,sx:o+i*37+r*61,f:FFL})}for(let r=1;r<5;r++)p.rect(x0,WB+rows[r],W,1,[40,38,36],{f:FFL})}
 p.gv(x0,WB,W,9,.42,1);p.mul(x0,WB,W,H,(u,v,X,Y)=>1.06-.3*NC[((Y*3+o)&255)<<8|(X+o*2)&255]);
 p.rect(x0,FT-3,W,1,mulc(c.fl,1.2),{a:.5,f:FFL});
}
// ---- wear and tear ----
// per building: damp and mould on the walls, the colour of the writing, the dust on people's hands
const MOLD=[[[56,60,42],[42,46,36]],[[44,38,46],[34,30,38]],[[78,98,44],[54,72,36]],[[196,120,140],[110,160,176]],[[72,150,150],[96,72,140]]],SPRAY=[[206,198,176],[214,190,140],[212,184,72],[236,160,196],[120,214,204]],DUSTY=[[186,176,150],[190,176,158],[196,200,170],[232,190,120],[150,196,196]];
function crack(p,x,y,n){const R=p.R;let a=R()*6.28;for(let i=0;i<n;i++){p.rect(x,y,1,1,[28,24,22],{a:.75,n:0,z:-1.6});if(R()<.3)p.rect(x+1,y+1,1,1,[200,190,170],{a:.16,n:0});x+=Math.cos(a)*1.1;y+=Math.sin(a)*.9+.35;a+=(R()-.5)*1.1;if(R()<.05&&n>20)crack(p,x,y,n>>1)}}
function drip(p,x,y,l,c,a,w=1){const R=p.R;for(let i=0;i<l;i++)p.rect(x+Math.sin(i*.11+x)*.7,y+i,w,1,c,{a:a*(1-i/l*.75),n:.2})}
function mould(p,x,y,r){const R=p.R,[a,b]=MOLD[SGI];for(let i=0;i<r*r*.8;i++){const t=R()*6.28,d=Math.pow(R(),.62)*r;p.rect(x+Math.cos(t)*d*1.15,y+Math.sin(t)*d*.85,1+(R()<.3?1:0),1+(R()<.3?1:0),R()<.5?a:b,{a:.42*(1-d/r*.6),n:.2})}for(let i=0;i<r*.5;i++){const t=R()*6.28,d=r*(1+R()*.7);p.rect(x+Math.cos(t)*d*1.15,y+Math.sin(t)*d*.85,1,1,a,{a:.4})}}
function handprint(p,x,y){const c=DUSTY[SGI],o={a:.34,n:.3};p.rect(x,y,6,6,c,o);for(let i=0;i<4;i++)p.rect(x+i*2-1,y-5+(i%3?0:2),1,6-(i%3?0:2),c,o);p.rect(x+6,y+1,2,2,c,o)}
// four long scratches: something tried this door
function claw(p,x,y){const R=p.R,l=26+R()*12|0,s=-.32-R()*.2;for(let k=0;k<4;k++)for(let i=0,q=k%3?0:3;i<l-q;i++){const X=x+k*4+i*s,Y=y+q+i;p.rect(X,Y,i>3&&i<l-6?2:1,1,[34,28,26],{a:.62,z:-1.4,n:0});p.rect(X+2,Y,1,1,[214,204,180],{a:.22,n:0})}}
function bulletHole(p,x,y){p.rect(x-2,y-2,5,5,[150,140,124],{a:.35,n:.3});p.rect(x-1,y-1,3,3,[18,16,16],{z:-3,n:0})}
function wear(p,x0,x1,y0,y1,n,o={}){const R=p.R,W=x1-x0,at=()=>x0+R()*W;
 for(let i=0;i<n*3;i++){const x=at(),y=y0+R()*(y1-y0)*.75,w=16+R()*70,h=14+R()*60;p.mul(x-w/2,y-h/2,w,h,(u,v,X,Y)=>{const d=Math.hypot(u-.5,v-.5)*2;return d>=1?1:1-(1-d)*(1-d)*.42*(.5+nn(NC,X*3,Y*3))})}
 for(let i=0;i<n*2;i++)drip(p,at(),y0+R()*30,20+R()*90,[30,24,18],.26,1+(R()*3|0));
 for(let i=0;i<n;i++)crack(p,at(),y0+8+R()*70,14+R()*46|0);
 if(o.mould)for(let i=0;i<n*o.mould;i++){const x=at(),y=y0+40+R()*(y1-y0-60);R()<.62?mould(p,x,y,5+R()*12):handprint(p,x,y)}
 if(R()<.5)for(let i=0,x=at(),y=y0+50+R()*40;i<4+R()*6;i++)bulletHole(p,x+=5+R()*9,y+(R()-.5)*18)}
// ---- things that hang on walls ----
function frameBox(p,x,y,w,h,c,z=5,b=2,t=3){p.ao(x,y,w,h,7,.5);p.rect(x,y,w,h,c,{z,b,t:NHH,ta:.12});return[x+t,y+t,w-2*t,h-2*t]}
const WALLART={
 paint(p,x,th){const R=p.R,c=TX3[th.n],w=46+(R()*22|0),h=32+(R()*14|0),y=52+(R()*8|0),[a,b,u,v]=frameBox(p,x-w/2|0,y,w,h,th.pt==='damask'||th.pt==='marble'?c.tr:c.wd2,5,3,4),k=R();
  if(k<.4){p.rect(a,b,u,v,[60,74,88],{z:0,t:NC,ta:.3});p.gv(a,b,u,v*.6|0,.7,1.4);p.fn(a,b,u,v,(X,Y,q,i,j)=>{const m=v*.62-10*nn(NC,X*2.4,9)-3*Math.sin(i*.2);if(j<m)return false;const s=.6+.5*nn(NF,X,Y);q[0]=46*s;q[1]=58*s;q[2]=44*s});p.rect(a+u*.7,b+4,4,4,[214,200,150])}
  else if(k<.75){p.rect(a,b,u,v,[52,40,34],{z:0,t:NC,ta:.3});const m=a+u/2|0;p.rect(m-5,b+v-13,11,13,[34,30,40]);p.rect(m-3,b+v-21,7,9,[176,136,108]);p.rect(m-4,b+v-23,9,4,[40,30,24]);p.rect(m-2,b+v-17,2,1,[30,20,18]);p.rect(m+2,b+v-17,1,1,[30,20,18]);if(R()<.4)for(let i=0;i<9;i++)p.rect(m-4+R()*7,b+v-19+R()*4,3,1,[18,16,18],{a:.85})}
  else{p.rect(a,b,u,v,[150,138,116],{z:0});for(let i=0;i<7;i++)p.rect(a+R()*u*.8,b+R()*v*.8,4+R()*12,3+R()*10,[[120,52,40],[48,74,92],[184,140,60],[44,44,50]][R()*4|0],{a:.85});}
  p.gv(a,b,u,4,.55,1)},
 board(p,x){const R=p.R,w=60,h=42,y=54,[a,b,u,v]=frameBox(p,x-30|0,y,w,h,[84,60,38],5,2,3);p.rect(a,b,u,v,[142,106,66],{z:0,n:.22});for(let i=0;i<8;i++){const q=a+2+R()*(u-15),s=b+2+R()*(v-15),e=8+R()*6|0,g=9+R()*5|0;p.ao(q,s,e,g,3,.35);p.rect(q,s,e,g,[[206,200,184],[196,180,140],[186,196,204],[204,170,160]][R()*4|0],{z:1.5,n:.05});for(let k=2;k<g-2;k+=2)p.rect(q+1,s+k,e-3-(R()*3|0),1,[90,86,84],{a:.55});p.rect(q+(e>>1),s,1,1,[190,40,34])}if(R()<.5)p.txt('MISSING',a+u/2,b+v/2-2,[120,20,20],1,.9,1)},
 wboard(p,x){const R=p.R,w=88,h=48,y=52,[a,b,u,v]=frameBox(p,x-44|0,y,w,h,[132,140,148],4,2,3);p.rect(a,b,u,v,[196,202,204],{z:0,t:NC,ta:.06});const c=[[40,66,140],[150,40,36],[44,46,52]];for(let i=0;i<5;i++)p.rect(a+5,b+5+i*7,14+R()*30,1,c[i%3],{a:.75,n:.3});for(let i=0;i<4;i++)p.rect(a+56+i*6,b+v-6-R()*18,4,30,c[i%2],{a:.55});p.rect(a+54,b+v-6,28,1,[44,46,52],{a:.7});p.rect(a,b+v-6,u,6,[196,202,204],{a:0});if(R()<.7)p.txt(['THEY LEARN','QUARANTINE','EXITS SEALED'][R()*3|0],a+6,b+34,[150,40,36],1,.85);p.rect(x-30,y+h,60,3,[120,128,136],{z:5,b:1})},
 medcab(p,x){const y=52;p.ao(x-20,y,40,42,7,.5);p.rect(x-20,y,40,42,[186,190,184],{z:7,b:3,n:.05});p.rect(x-1,y+3,1,36,[110,114,110],{z:3});p.rect(x-4,y+12,8,20,[44,142,92],{z:7.5});p.rect(x-10,y+18,20,8,[44,142,92],{z:7.5});p.rect(x+4,y+30,2,5,[96,100,98],{z:9})},
 poster(p,x,th){const R=p.R,w=34,h=46,y=48;p.ao(x-17,y,w,h,4,.3);const c=[[136,52,42],[52,84,96],[150,120,58],[70,90,62]][R()*4|0];p.rect(x-17,y,w,h,c,{z:1.2,t:NC,ta:.3});p.rect(x-13,y+5,26,20,mulc(c,.5));p.rect(x-7,y+9,14,14,mulc(c,1.5));p.txt(['EVACUATE','STAY IN','CALL 911','NO ENTRY'][R()*4|0],x,y+30,[216,206,184],1,.9,1);for(let i=0;i<3;i++)p.rect(x-11,y+37+i*3,22-R()*8,1,[200,190,170],{a:.5});if(R()<.6)p.fn(x+4,y+h-14,14,14,(X,Y,q,i,j)=>{if(i+j<14)return false;q[0]=150;q[1]=140;q[2]=124;q[3]=0})},
 clock(p,x){const y=60;p.ao(x-9,y,18,18,6,.45);p.fn(x-9,y,19,19,(X,Y,q,i,j)=>{const r=Math.hypot(i-9,j-9);if(r>9.2)return false;const m=r>7.4?.35:1;q[0]=196*m;q[1]=190*m;q[2]=172*m;q[3]=r>7.4?5:1});p.line(x,y+9,x-3,y+5,[30,28,28],{n:0});p.line(x,y+9,x+5,y+11,[30,28,28],{n:0})},
 // crayon drawings taped to the wall
 draw(p,x){const R=p.R;for(let k=0;k<2+(R()<.5?1:0);k++){const w=22+(R()*8|0),h=17+(R()*6|0),a=x-32+k*24+(R()*4|0),y=50+(R()*24|0);p.ao(a,y,w,h,4,.35);p.rect(a,y,w,h,[214,206,186],{z:1.4,n:.06});p.rect(a+(w>>1)-3,y-2,6,4,[190,176,120],{a:.7});const q=R()*4|0,L=(x0,y0,x1,y1,c)=>p.line(a+x0,y+y0,a+x1,y+y1,c,{a:.85,n:.2});
   if(q===0){L(4,h-4,4,8,[170,50,46]);L(4,8,9,4,[170,50,46]);L(9,4,14,8,[170,50,46]);L(14,8,14,h-4,[170,50,46]);L(4,h-4,14,h-4,[170,50,46]);p.rect(a+w-6,y+3,3,3,[222,170,50])}
   else if(q===1){for(const [m,s] of [[6,1],[14,1.35]]){const c=s>1?[96,64,40]:[60,80,150];p.rect(a+m-1,y+h-12*s|0,3*s,3*s,c);L(m,h-9*s+2,m,h-5,c);L(m,h-5,m-2,h-2,c);L(m,h-5,m+2,h-2,c);L(m-3,h-8,m+3,h-8,c)}}
   else if(q===2){for(let i=0;i<34;i++)p.rect(a+w/2+(R()-.5)*13,y+h/2+(R()-.5)*10,3,1,[30,26,30],{a:.8});p.rect(a+w/2-3,y+h/2-1,1,2,[200,40,36]);p.rect(a+w/2+2,y+h/2-1,1,2,[200,40,36])}
   else{for(let i=0;i<9;i++)L(3+i*2,4+(i%2)*3,5+i*2,h-4-(i%3)*2,[[60,120,70],[170,60,120],[210,150,50]][i%3])}}},
 // pods in the wall, lit from the inside
 growth(p,x){const R=p.R;for(let k=0;k<7;k++){const r=5+R()*11,a=x+(R()-.5)*64,y=52+R()*66,g=R()<.5?[96,236,214]:[255,196,104];p.ao(a-r,y-r,2*r,2*r,5,.5);p.fn(a-r-1,y-r-1,2*r+2,2*r+2,(X,Y,q)=>{const dx=(X-a)/r,dy=(Y-y)/r*1.12,d=dx*dx+dy*dy;if(d>1)return false;const h=Math.sqrt(1-d),n=nn(NC,X*4,Y*4),t=.5+.5*h,c=Math.pow(h,5)*.75;q[0]=lerp((96+30*n)*t,g[0],c);q[1]=lerp((70+26*n)*t,g[1],c);q[2]=lerp((142+34*n)*t,g[2],c);q[3]=3+h*r*.8});if(R()<.5)drip(p,a,y+r*.6,14+R()*30,[66,52,104],.8,2)}},
 vent(p,x){const y=30;p.ao(x-18,y,36,20,5,.4);p.rect(x-18,y,36,20,[112,116,118],{z:4,b:2});for(let i=0;i<5;i++)p.rect(x-15,y+3+i*3,30,2,[34,35,38],{z:-1,n:0})},
};
function pipes(p,x0,x1,th){const R=p.R,q=th.pt;
 if(q==='stripe'||q==='tile'){const c=q==='tile'?[128,142,138]:[112,84,62];p.gv(x0,24,x1-x0,8,.55,1);p.rect(x0,16,x1-x0,7,c,{z:9,b:3,t:NHH,ta:.2});p.rect(x0,18,x1-x0,1,[220,210,190],{a:.22});for(let x=x0+40;x<x1;x+=110+R()*30){p.rect(x,13,4,14,mulc(c,.6),{z:11,b:1});if(R()<.4)drip(p,x+2,26,20+R()*60,[60,40,26],.4,2)}}
 else if(q==='panel'){for(let x=x0+70;x<x1-60;x+=210)WALLART.vent(p,x+(R()*20|0))}
 else if(q==='toy'){// paper bunting
  let x=x0+6;while(x<x1-80){const l=Math.min(x1-x-8,120+R()*70|0),sg=9+R()*6;p.cable(x,14,x+l,14,sg,[206,196,176],1,6);for(let i=5,n=0;i<l-8;i+=13,n++){if(R()<.12)continue;const t=(i+4)/l,y=14+sg*4*t*(1-t)+1,cc=[[196,86,78],[222,184,92],[96,150,158],[150,110,168]][n%4];for(let j=0;j<9;j++)p.rect(x+i+(j>>1),y+j,Math.max(1,9-j),1,mulc(cc,1-j*.03),{z:5,n:.08})}x+=l+10}}
 // sagging cables
 let x=x0;while(x<x1-60){const l=70+R()*80;p.cable(x,9,Math.min(x1,x+l),9,5+R()*9,[22,21,24],1,7);if(R()<.35)p.cable(x+12,9,Math.min(x1,x+l*.8),9,12+R()*10,[30,26,24],1,7);x+=l}
}
// building 5: roots and moss creep in from the ceiling and the floor, thick where the noise is high
function vein(p,x,y,n,w=3){const R=p.R;let a=R()*6.28;for(let i=0;i<n;i++){const k=Math.max(1,w*(1-i/n)+.6);p.rect(x-k/2,y-k/2,k+1,k+1,[84+R()*26,62+R()*14,126+R()*20],{z:7*k/3+3,b:1,n:.1});x+=Math.cos(a)*1.5;y+=Math.sin(a)*1.2;a+=(R()-.5)*.8;if(y<12||y>WB-6)a=-a;if(R()<.03&&n>24)vein(p,x,y,n*.5|0,k*.7)}}
function overgrow(p,x0,x1,y0,y1,k=1){const sx=p.R()*256|0,sy=p.R()*256|0,H=y1-y0;
 const cov=(X,Y)=>{const v=(Y-y0)/H,e=Math.max(0,1-v*3)*.4+Math.max(0,(v-.72)/.28)*.26,c=1-Math.abs(nn(NC,X*.9+sy*3,Y*.7+sx*2)*2-1);return nn(NC,X*.55+sx,Y*.8+sy)*.62+nn(NC,X*1.7+sy,Y*1.9+sx)*.18+Math.pow(c,7)*.3+e-.76+.1*k};
 for(let i=0;i<(x1-x0)/90*k;i++)vein(p,x0+p.R()*(x1-x0),y0+p.R()*H*.8,60+p.R()*110|0,2+p.R()*3);
 p.fn(x0,y0,x1-x0,y1-y0,(X,Y,q)=>{const d=cov(X,Y);if(d<0)return false;const t=Math.min(1,d*5.5),r=nn(NC,X*3.4+sx,Y*3.4+sy),f=nn(NF,X,Y),wet=r>.66&&f>.45?1.35:1,m=(.62+.5*t)*(.72+.5*r)*(.92+.16*f)*wet;const gl=r>.8&&f>.72?1:0;q[0]=lerp(38,92,t)*m+gl*30;q[1]=lerp(40,96,t)*m+gl*110;q[2]=lerp(62,150,t)*m+gl*90;q[3]=2+11*Math.sqrt(t)+4*r});}
function column(p,x,w,th){const c=TX3[th.n];p.ao(x,10,w,WB-10,8,.4);const q=th.pt==='marble'?c.w2:th.pt==='tile'?c.w1:c.pl;p.rect(x,10,w,WB-10,mulc(q,th.pt==='vine'?.55:.74),{z:8,b:3,t:NC,ta:.22,sx:x});p.rect(x-3,10,w+6,7,c.tr,{z:10,b:2});p.rect(x-3,WB-13,w+6,13,c.wd2,{z:10,b:2});p.gv(x,17,w,18,.55,1);p.gv(x,WB-60,w,47,1,.7)}
function beam(p,x,w){p.rect(x,0,w,19,[27,26,30],{z:12,b:2,t:NC,ta:.25});p.gv(x-4,19,w+8,9,.5,1)}
// ---- windows, doors ----
function windowFrame(p,w,th,Rr){if(w.hole){holePaint(p,w,th);return}const c=TX3[th.n],x=w.x*RS,y=(w.y+TPM)*RS,W=w.w*RS,H=w.h*RS;
 p.ao(x-5,y-5,W+10,H+12,8,.45);p.rect(x-5,y-5,W+10,H+10,mulc(c.tr,.86),{z:5,b:2,t:NHH,ta:.1});p.rect(x-8,y+H+3,W+16,5,mulc(c.tr,1.05),{z:9,b:2});p.gv(x-6,y+H+8,W+12,8,.6,1);
 p.rect(x,y,W,H,[7,8,11],{z:-3,n:0});
 if(w.bd){for(let k=0,m=H>70?4:3;k<m;k++)p.stamp(k&1?'plank2':'plank',x+W/2+(Rr()*6-3|0),y+8+k*(H-10)/(m-1)|0,{f:FW});return}
 const mx=x+W/2|0,mc=mulc(c.tr,.62);p.rect(mx-1,y,3,H,mc,{z:2,b:1});if(H>50)p.rect(x,y+H*.45,W,3,mc,{z:2,b:1});
 w.gl=1;if(Rr()<.4){const L=Rr()<.5,cw=w.cu?14:4,xa=L?x+cw:mx+2,xb=L?mx-2:x+W-cw,ya=y,yb=H>50?y+H*.45-1:y+H-1,a0=lerp(xa,xb,.25+Rr()*.5),b0=lerp(ya,yb,.3+Rr()*.4),n=6+(Rr()*3|0);for(let k=0;k<n;k++){let an=k/n*6.283+Rr()*.6,a=a0,b=b0;const l=7+Rr()*13,tu=l*(.35+Rr()*.3)|0;for(let i=0;i<l;i++){a+=Math.cos(an);b+=Math.sin(an);if(i===tu)an+=(Rr()-.5)*1.1;if(a<xa||a>xb||b<ya||b>yb)break;p.rect(Math.round(a),Math.round(b),1,1,[176,196,222],{a:.62*(1-i/l*.55),n:0})}}p.rect(a0,b0,2,2,[214,228,244],{a:.8,n:0})}
 if(w.cu){const cc=w.cu,cw=Math.min(24,W*.36)|0;p.rect(x-12,y-13,W+24,3,[52,44,40],{z:12,b:1});for(const s of [0,1]){const a=s?x+W-cw+9:x-9,h=H+26+(s?0:4);p.ao(a,y-11,cw,h,5,.35);p.fn(a,y-11,cw,h,(X,Y,q,i,j)=>{const f=Math.sin((i+(s?2:0))*1.05+Math.sin(j*.03)*.8),e=NF[(Y&255)<<8|X&255];if(j>h-3-(i%4)&&e>.4)return false;const m=(.66+.3*f+.12*e)*(1-.25*j/h);q[0]=cc[0]*m;q[1]=cc[1]*m;q[2]=cc[2]*m;q[3]=9+f*1.6});if(Rr()<.25)mould(p,a+cw/2,y+H*.6,6)}}
}
const CUR=[[74,98,92],[112,72,60],[96,88,112],[120,104,72],[66,82,104]];
function doorFrame(p,x,y,w,h,th){const c=TX3[th.n];p.ao(x-6,y-6,w+12,h+6,9,.5);p.rect(x-6,y-7,w+12,h+7,mulc(c.tr,.8),{z:6,b:3,t:NVV,ta:.12});p.rect(x-1,y-2,w+2,h+2,[10,9,11],{z:-2,n:0})}
const DLF={};
function doorLeaf(th){if(DLF[th.n])return DLF[th.n];const w=44,h=88,p=new Paint(w,h,rng(77)),c=TX3[th.n],q=DOORC[th.n],wood=!['panel','tile','marble'].includes(th.pt);
 p.rect(0,0,w,h,q,{z:1,b:1,t:wood?NVV:NC,ta:wood?.22:.1,n:.05});
 if(wood)for(const [a,b,u,v] of [[6,7,14,30],[24,7,14,30],[6,46,14,34],[24,46,14,34]]){p.rect(a,b,u,v,mulc(q,.66),{z:-.8,t:NVV});p.rect(a+2,b+2,u-4,v-4,mulc(q,1.04),{z:1,b:2,t:NVV,sx:a*9})}
 else if(th.pt==='panel'){p.rect(28,10,8,42,[30,38,46],{z:-1,n:.03});p.rect(28,10,1,42,[170,180,190],{a:.5});p.rect(0,72,w,16,mulc(q,.72),{z:2,b:1})}
 else if(th.pt==='tile'){p.fn(12,12,20,20,(X,Y,k,i,j)=>{const r=Math.hypot(i-9.5,j-9.5);if(r>10)return false;const m=r>7.6?1:.2;k[0]=140*m;k[1]=156*m;k[2]=160*m;k[3]=r>7.6?4:-1});p.rect(0,66,w,22,[128,136,136],{z:2,b:1});p.rect(6,42,32,6,[150,60,52],{z:1.2})}
 else{p.rect(5,6,34,56,[22,26,32],{z:-1,n:.04});for(let i=0;i<34;i++)p.rect(5+i,62-i*1.6-1,3,1,[120,130,140],{a:.12});p.rect(0,66,w,22,mulc(q,.8),{z:2,b:1})}
 p.rect(37,45,4,5,[176,146,80],{z:5,b:1});p.rect(34,46,5,2,[196,166,96],{z:6,b:1});if(th.pt!=='marble')p.rect(21,22,2,2,[24,20,18]);p.gv(0,0,w,5,.6,1);p.gv(0,h-20,w,20,1,.72);
 for(let i=0;i<3;i++)p.rect(p.R()*w,p.R()*h,1,4+p.R()*10,[20,16,14],{a:.35});
 return DLF[th.n]=p.finish()}
let ELF=null;function elevLeaf(){if(ELF)return ELF;const p=new Paint(28,98,rng(5));p.fn(0,0,28,98,(X,Y,q,i,j)=>{const m=.86+.3*nn(NVV,X*3,Y*.4)+.06*(NF[(Y&255)<<8|X&255]);q[0]=122*m;q[1]=127*m;q[2]=133*m;q[3]=i<1||i>26?0:1.5});p.rect(4,8,20,80,[136,141,147],{z:2.4,b:2,t:NVV,ta:.16});p.rect(0,86,28,12,[92,96,102],{z:1.5,b:1});p.rect(6,40,1,30,[60,62,66],{a:.4});for(let i=0;i<4;i++)p.rect(p.R()*24,50+p.R()*40,1,6+p.R()*14,[60,40,30],{a:.35});return ELF=p.finish()}
