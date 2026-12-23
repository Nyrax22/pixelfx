'use strict';
// Tiny orthographic SDF renderer: builds 3D figures from soft primitives and bakes them to pixel sprites.
// Output per pixel: material index, shade level (0-7), screen-space normal. Lighting happens in the game.
const {sin,cos,sqrt,abs,max,min,PI}=Math,DEG=PI/180;
const mul=(a,b)=>{const r=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)r[i*3+j]=a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j];return r};
const I3=[1,0,0,0,1,0,0,0,1];
const RX=a=>{a*=DEG;const c=cos(a),s=sin(a);return[1,0,0,0,c,-s,0,s,c]};
const RY=a=>{a*=DEG;const c=cos(a),s=sin(a);return[c,0,s,0,1,0,-s,0,c]};
const RZ=a=>{a*=DEG;const c=cos(a),s=sin(a);return[c,-s,0,s,c,0,0,0,1]};
class Fr{
 constructor(o,m){this.o=o||[0,0,0];this.m=m||I3}
 at(x,y,z){const o=this.o,m=this.m;return[o[0]+m[0]*x+m[1]*y+m[2]*z,o[1]+m[3]*x+m[4]*y+m[5]*z,o[2]+m[6]*x+m[7]*y+m[8]*z]}
 sub(x,y,z,...ms){let m=this.m;for(const q of ms)m=mul(m,q);return new Fr(this.at(x,y,z),m)}
}
// smooth value noise
const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function noise3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 const l=(a,b,t)=>a+(b-a)*t;
 return l(l(l(hash(X,Y,Z),hash(X+1,Y,Z),x),l(hash(X,Y+1,Z),hash(X+1,Y+1,Z),x),y),l(l(hash(X,Y,Z+1),hash(X+1,Y,Z+1),x),l(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),x),y),z)}
const P0=()=>({t:0,g:0,k:0,sub:0,m:0,mf:null,cx:0,cy:0,cz:0,R:0,a:null,b:null,l2:0,il2:0,rr:0,a2:0,r1:0,r2:0,o:null,M:null,hx:0,hy:0,hz:0,r:0,dn:0,df:null,ds:0,pr:1});
class Model{
 constructor(){this.p=[];this.g=0;this.k=0}
 group(k=0){this.g++;this.k=k;return this}
 _(p,mat,o={}){p.g=this.g;p.k=o.k!=null?o.k:this.k;p.sub=o.sub?1:0;if(typeof mat==='function'){p.mf=mat;p.m=0}else p.m=mat;p.dn=o.dn||0;p.df=o.df||[1,1,1];p.ds=o.ds||0;p.R+=abs(p.dn)+p.k*.3;this.p.push(p);return this}
 cap(a,b,r1,r2,mat,o){const p=P0();p.t=0;p.a=a;p.b=b;const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];p.l2=max(1e-6,x*x+y*y+z*z);p.il2=1/p.l2;p.rr=r1-r2;p.a2=p.l2-p.rr*p.rr;p.r1=r1;p.r2=r2;p.o=[x,y,z];
  p.cx=(a[0]+b[0])/2;p.cy=(a[1]+b[1])/2;p.cz=(a[2]+b[2])/2;p.R=sqrt(p.l2)/2+max(r1,r2);if(p.a2<=0){p.a2=1e-6}return this._(p,mat,o)}
 _f(t,fr,c,mat,o,R){const p=P0();p.t=t;p.o=fr.at(c[0],c[1],c[2]);p.M=o&&o.rot?mul(fr.m,o.rot):fr.m;p.cx=p.o[0];p.cy=p.o[1];p.cz=p.o[2];p.R=R;return p}
 ell(fr,c,r,mat,o){const p=this._f(1,fr,c,mat,o,max(r[0],r[1],r[2]));p.hx=r[0];p.hy=r[1];p.hz=r[2];return this._(p,mat,o)}
 box(fr,c,h,r,mat,o){const p=this._f(2,fr,c,mat,o,sqrt(h[0]*h[0]+h[1]*h[1]+h[2]*h[2]));p.hx=h[0];p.hy=h[1];p.hz=h[2];p.r=min(r,h[0],h[1],h[2]);return this._(p,mat,o)}
 cyl(fr,c,ra,hh,r,mat,o){const p=this._f(3,fr,c,mat,o,sqrt(ra*ra+hh*hh));p.hx=ra;p.hy=hh;p.r=min(r,ra,hh);return this._(p,mat,o)}// axis: local y
 tor(fr,c,ra,r,mat,o){const p=this._f(4,fr,c,mat,o,ra+r);p.hx=ra;p.r=r;return this._(p,mat,o)}// axis: local y
 cone(fr,c,hh,r1,r2,r,mat,o){const p=this._f(5,fr,c,mat,o,sqrt(hh*hh+max(r1,r2)**2)+r);p.hy=hh;p.r1=r1;p.r2=r2;p.r=r;return this._(p,mat,o)}// r1 bottom, r2 top
}
function dist(p,x,y,z){
 let d,lx=0,ly=0,lz=0;
 if(p.t===0){
  const ax=x-p.a[0],ay=y-p.a[1],az=z-p.a[2],bx=p.o[0],by=p.o[1],bz=p.o[2],l2=p.l2,yy=ax*bx+ay*by+az*bz,zz=yy-l2,
   qx=ax*l2-bx*yy,qy=ay*l2-by*yy,qz=az*l2-bz*yy,x2=qx*qx+qy*qy+qz*qz,y2=yy*yy*l2,z2=zz*zz*l2,k=(p.rr<0?-1:1)*p.rr*p.rr*x2;
  if((zz<0?-1:1)*p.a2*z2>k)d=sqrt(x2+z2)*p.il2-p.r2;
  else if((yy<0?-1:1)*p.a2*y2<k)d=sqrt(x2+y2)*p.il2-p.r1;
  else d=(sqrt(x2*p.a2*p.il2)+yy*p.rr)*p.il2-p.r1;
  if(p.dn){lx=x;ly=y;lz=z}
 }else{
  const ax=x-p.o[0],ay=y-p.o[1],az=z-p.o[2],m=p.M;
  lx=m[0]*ax+m[3]*ay+m[6]*az;ly=m[1]*ax+m[4]*ay+m[7]*az;lz=m[2]*ax+m[5]*ay+m[8]*az;
  if(p.t===1){const a=lx/p.hx,b=ly/p.hy,c=lz/p.hz,k0=sqrt(a*a+b*b+c*c),e=a/p.hx,f=b/p.hy,g=c/p.hz,k1=sqrt(e*e+f*f+g*g);d=k1<1e-6?-min(p.hx,p.hy,p.hz):k0*(k0-1)/k1}
  else if(p.t===2){const r=p.r,qx=abs(lx)-p.hx+r,qy=abs(ly)-p.hy+r,qz=abs(lz)-p.hz+r,ux=max(qx,0),uy=max(qy,0),uz=max(qz,0);d=sqrt(ux*ux+uy*uy+uz*uz)+min(max(qx,qy,qz),0)-r}
  else if(p.t===3){const r=p.r,qx=sqrt(lx*lx+lz*lz)-p.hx+r,qy=abs(ly)-p.hy+r,ux=max(qx,0),uy=max(qy,0);d=sqrt(ux*ux+uy*uy)+min(max(qx,qy),0)-r}
  else if(p.t===4){const qx=sqrt(lx*lx+lz*lz)-p.hx;d=sqrt(qx*qx+ly*ly)-p.r}
  else{const h=p.hy,r1=p.r1,r2=p.r2,qx=sqrt(lx*lx+lz*lz),qy=ly,k1x=r2,k1y=h,k2x=r2-r1,k2y=2*h,cax=qx-min(qx,qy<0?r1:r2),cay=abs(qy)-h,
   t=clamp(((k1x-qx)*k2x+(k1y-qy)*k2y)/(k2x*k2x+k2y*k2y),0,1),cbx=qx-k1x+k2x*t,cby=qy-k1y+k2y*t,s=(cbx<0&&cay<0)?-1:1;d=s*sqrt(min(cax*cax+cay*cay,cbx*cbx+cby*cby))-p.r}
 }
 if(p.dn)d+=p.dn*(noise3(lx*p.df[0]+p.ds,ly*p.df[1],lz*p.df[2])*2-1);
 return d;
}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
let hitP=null;
function scene(L,n,x,y,z){
 let best=1e9,bp=null,g=-1,gd=1e9,gp=null;
 for(let i=0;i<n;i++){const p=L[i],d=dist(p,x,y,z);
  if(p.g!==g){if(gd<best){best=gd;bp=gp}g=p.g;gd=p.sub?1e9:d;gp=p}
  else if(p.sub){if(-d>gd){gd=-d;gp=p}}
  else{const k=p.k;if(k>0){const h=max(k-abs(gd-d),0)/k;if(d<gd)gp=p;gd=min(gd,d)-h*h*k*.25}else if(d<gd){gd=d;gp=p}}}
 if(gd<best){best=gd;bp=gp}
 hitP=bp;return best;
}
// what bare metal mirrors, by how far the surface looks up: a lamp above, a dark horizon, a weak glow from the floor
const ENV=[[-1,.44],[-.62,.58],[-.3,.46],[-.06,.66],[.14,.76],[.38,.86],[.6,1.04],[.8,.98],[1.01,.84]];
const env=y=>{let i=1;while(i<ENV.length-1&&y>ENV[i][0])i++;const a=ENV[i-1],b=ENV[i],t=clamp((y-a[0])/(b[0]-a[0]),0,1);return a[1]+(b[1]-a[1])*t};
// PRIO: materials that must survive downsampling (eyes, teeth ...). met: numbers of the materials that are bare metal. grad: how much a flat face brightens towards its top
function render(model,o){
 const W=o.w,H=o.h,ox=o.ox,oy=o.oy,S=o.S||3,sc=o.sc||2,prio=o.prio||{},P=model.p,cov=o.cov||.42;
 const met=o.met,grad=o.grad||0,gv=new Float32Array(W*H),mat=new Uint8Array(W*H),nx=new Float32Array(W*H),ny=new Float32Array(W*H),ao=new Float32Array(W*H),zz=new Float32Array(W*H).fill(-1e9);
 const L=new Array(P.length),K=[-.22,.86,.46];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const px=(i+.5-ox)/sc,py=(oy-(j+.5))/sc,mg=.75/sc;let n=0,z1=-1e9,z0=1e9;
  for(const p of P){const dx=p.cx-px,dy=p.cy-py,r=p.R+mg;if(dx*dx+dy*dy<r*r){L[n++]=p;if(!p.sub){z1=max(z1,p.cz+p.R);z0=min(z0,p.cz-p.R)}}}
  if(!n||z1<-1e8)continue;
  let hits=0;const vote={},ss=[];
  for(let b=0;b<S;b++)for(let a=0;a<S;a++){
   const x=px+((a+.5)/S-.5)/sc,y=py+((b+.5)/S-.5)/sc;let z=z1+.05,hit=false;
   for(let q=0;q<90;q++){const d=scene(L,n,x,y,z);if(d<.02){hit=true;break}z-=max(d*.8,.03);if(z<z0-.1)break}
   if(!hit)continue;hits++;
   const pr=hitP,e=.05;
   let gx=scene(L,n,x+e,y,z)-scene(L,n,x-e,y,z),gy=scene(L,n,x,y+e,z)-scene(L,n,x,y-e,z),gz=scene(L,n,x,y,z+e)-scene(L,n,x,y,z-e);const gl=sqrt(gx*gx+gy*gy+gz*gz)||1;gx/=gl;gy/=gl;gz/=gl;
   let m=pr.m;
   if(pr.mf){if(pr.t===0){const ax=x-pr.a[0],ay=y-pr.a[1],az=z-pr.a[2];m=pr.mf(clamp((ax*pr.o[0]+ay*pr.o[1]+az*pr.o[2])*pr.il2,0,1),x,y,z,gx,gy,gz)}
    else{const ax=x-pr.o[0],ay=y-pr.o[1],az=z-pr.o[2],M=pr.M;m=pr.mf(M[0]*ax+M[3]*ay+M[6]*az,M[1]*ax+M[4]*ay+M[7]*az,M[2]*ax+M[5]*ay+M[8]*az,x,y,z)}}
   let oc=0;for(const [h,w] of [[.35,.5],[.8,.32],[1.6,.2],[3,.1]]){const d=scene(L,n,x+gx*h,y+gy*h,z+gz*h);oc+=max(0,h-d)*w}
   vote[m]=(vote[m]||0)+(prio[m]||1);ss.push([m,gx,gy,gz,clamp(1-oc*.9,0,1),z,grad&&pr.t===2?clamp((y-pr.o[1])/(abs(pr.M[3])*pr.hx+abs(pr.M[4])*pr.hy+abs(pr.M[5])*pr.hz),-1,1):0]);
  }
  if(hits<S*S*cov){// keep tiny high-priority details
   continue}
  let bm=0,bv=0;for(const k in vote)if(vote[k]>bv){bv=vote[k];bm=+k}
  let sx=0,sy=0,sz=0,sa=0,sd=0,sg=0,c=0;for(const s of ss)if(s[0]===bm){sx+=s[1];sy+=s[2];sz+=s[3];sa+=s[4];sd+=s[5];sg+=s[6];c++}
  const l=sqrt(sx*sx+sy*sy+sz*sz)||1,k=j*W+i;mat[k]=bm;nx[k]=sx/l;ny[k]=sy/l;ao[k]=sa/c;zz[k]=sd/c;gv[k]=sg/c;
 }
 // shade: soft top light, cavity darkening, crisp inner lines at depth jumps
 const sh=new Uint8Array(W*H),thr=o.thr||.85;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(!mat[k])continue;
  const X=nx[k],Y=ny[k],Z=sqrt(max(0,1-X*X-Y*Y));const mt=met&&met.has(mat[k]);let v=mt?env(Y-X*.12):.56+.44*max(0,X*K[0]+Y*K[1]+Z*K[2]);if(grad)v+=grad*gv[k]*Z;v*=mt?.62+.38*ao[k]:.5+.5*ao[k];
  let e=0;const z=zz[k];
  if(i>0&&mat[k-1]&&zz[k-1]>z+thr)e=1;if(i<W-1&&mat[k+1]&&zz[k+1]>z+thr)e=1;if(j>0&&mat[k-W]&&zz[k-W]>z+thr)e=1.25;if(j<H-1&&mat[k+W]&&zz[k+W]>z+thr)e=max(e,.6);
  v*=1-.24*e;
  if(j>0&&!mat[k-W]&&Y>.35)v+=.07;// top rim
  if((j<H-1&&!mat[k+W])||(j===H-1))v*=.88;
  sh[k]=clamp(Math.round((v-.3)/.095),0,7);
 }
 return{W,H,ox,oy,mat,sh,nx,ny,ao,zz};
}
// crop to content; origin stays the anchor point
function crop(f){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let j=0;j<f.H;j++)for(let i=0;i<f.W;i++)if(f.mat[j*f.W+i]){x0=min(x0,i);x1=max(x1,i);y0=min(y0,j);y1=max(y1,j)}
 if(x1<0)return{w:1,h:1,ox:0,oy:0,a:new Uint8Array(1),n:new Uint8Array(1)};
 const w=x1-x0+1,h=y1-y0+1,a=new Uint8Array(w*h),n=new Uint8Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const s=(j+y0)*f.W+i+x0,d=j*w+i;if(!f.mat[s])continue;a[d]=f.mat[s]<<3|f.sh[s];n[d]=(clamp(Math.round(f.nx[s]*7.5+7.5),0,15)<<4)|clamp(Math.round(f.ny[s]*7.5+7.5),0,15)}
 return{w,h,ox:f.ox-x0,oy:f.oy-y0,a,n}}
// colour ramp per material: darker steps drift cool, lighter steps drift warm
const MUL=[.36,.48,.6,.72,.85,.98,1.1,1.24];
const MET=[.24,.37,.52,.7,.86,1.02,1.34,1.8];// bare metal: deeper shadows, a hard cold shine
function ramp(hex){const mt=hex[0]==='^';hex=hex.replace(/^[*^!]+/,'');const c=[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)],o=[];
 if(mt){const w=c[0]>c[2]+40?[255,238,190]:[236,244,255];for(const m of MET){const l=max(0,m-1)*.5,d=max(0,1-m)*.2;o.push(c.map((v,i)=>clamp(Math.round((v*m*(1-d)+[14,18,34][i]*d)*(1-l)+w[i]*l),0,255)))}}
 else for(const m of MUL){const q=c.map(v=>v*m),d=max(0,1-m)*.22,l=max(0,m-1)*.35;o.push([q[0]*(1-d)+16*d,q[1]*(1-d)+14*d,q[2]*(1-d)+40*d].map((v,i)=>clamp(Math.round(v*(1-l)+[255,242,212][i]*l),0,255)))}return o}
// ---- preview ----
const zlib=require('zlib'),fs=require('fs');
const CT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^c>>>1:c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=0xffffffff;for(const v of b)c=CT[(c^v)&255]^c>>>8;return(c^0xffffffff)>>>0};
function png(w,h,rgba,file){const ch=(t,d)=>{const b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length,0);b.write(t,4,'latin1');d.copy(b,8);b.writeUInt32BE(crc(b.subarray(4,8+d.length)),8+d.length);return b};
 const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++){raw[y*(w*4+1)]=0;Buffer.from(rgba.buffer,rgba.byteOffset+y*w*4,w*4).copy(raw,y*(w*4+1)+1)}
 fs.writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw,{level:6})),ch('IEND',Buffer.alloc(0))]))}
// frames: [{f:cropped frame, pal:{mat:hex}}], lit preview with an optional side light
function sheet(list,file,{cols=8,k=4,cw=72,ch=64,bg=[58,56,60],light=null,base=6}={}){
 const rows=Math.ceil(list.length/cols),W=cols*cw*k,H=rows*ch*k,out=new Uint8Array(W*H*4);
 for(let i=0;i<W*H;i++){out[i*4]=bg[0];out[i*4+1]=bg[1];out[i*4+2]=bg[2];out[i*4+3]=255}
 list.forEach((it,q)=>{const f=it.f,X0=(q%cols)*cw+(cw>>1),Y0=((q/cols|0)+1)*ch-base,rp={};
  for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const v=f.a[j*f.w+i];if(!v)continue;const m=v>>3,s=v&7;if(!rp[m])rp[m]=ramp(it.pal[m]||'#ff00ff');let c=rp[m][s];
   if(light){const nv=f.n[j*f.w+i],a=(nv>>4)/7.5-1,b=(nv&15)/7.5-1,z=sqrt(max(0,1-a*a-b*b)),d=max(0,a*light[0]+b*light[1]+z*light[2]);c=[c[0]*(.35+light[3][0]*d),c[1]*(.35+light[3][1]*d),c[2]*(.4+light[3][2]*d)]}
   const x=X0-f.ox+i,y=Y0-f.oy+j;for(let b=0;b<k;b++)for(let a=0;a<k;a++){const X=x*k+a,Y=y*k+b;if(X<0||Y<0||X>=W||Y>=H)continue;const p=(Y*W+X)*4;out[p]=min(255,c[0]);out[p+1]=min(255,c[1]);out[p+2]=min(255,c[2])}}});
 png(W,H,out,file)}
module.exports={mul,I3,RX,RY,RZ,Fr,Model,render,crop,ramp,png,sheet,noise3,hash,clamp,DEG};
