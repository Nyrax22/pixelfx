// ================= sprites: inflate the art blob, colour it per palette, pack it into atlases =================
function inflate(src,out){// raw deflate
 let p=0,bit=0,bn=0,op=0;const need=n=>{while(bn<n){bit|=src[p++]<<bn;bn+=8}},bits=n=>{need(n);const v=bit&(1<<n)-1;bit>>>=n;bn-=n;return v};
 const mkT=ls=>{const c=new Uint16Array(16),o=new Uint16Array(16),s=new Uint16Array(ls.length);for(const l of ls)c[l]++;c[0]=0;for(let i=1;i<16;i++)o[i]=o[i-1]+c[i-1];for(let i=0;i<ls.length;i++)if(ls[i])s[o[ls[i]]++]=i;return{c,s}};
 const sym=t=>{let code=0,first=0,idx=0;for(let l=1;l<16;l++){need(1);code|=bit&1;bit>>>=1;bn--;const c=t.c[l];if(code-c<first)return t.s[idx+(code-first)];idx+=c;first+=c;first<<=1;code<<=1}return -1};
 // fast path: 9-bit lookup tables
 const mkF=ls=>{const t=mkT(ls),F=new Int32Array(512).fill(-1);let code=0;const cnt=new Uint16Array(16),nx=new Uint16Array(16);for(const l of ls)cnt[l]++;cnt[0]=0;for(let i=1;i<16;i++){code=code+cnt[i-1]<<1;nx[i]=code}
  for(let i=0;i<ls.length;i++){const l=ls[i];if(!l)continue;const c=nx[l]++;if(l<=9){let r=0;for(let k=0;k<l;k++)r|=(c>>k&1)<<l-1-k;for(let k=r;k<512;k+=1<<l)F[k]=l<<16|i}}t.F=F;return t};
 const S=t=>{need(9);const e=t.F[bit&511];if(e>=0){const l=e>>16;bit>>>=l;bn-=l;return e&65535}return sym(t)};
 const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX2=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 let fin=0;while(!fin){fin=bits(1);const ty=bits(2);
  if(ty===0){const k=bn&7;bits(k);const n=bits(16);bits(16);for(let i=0;i<n;i++)out[op++]=bits(8);continue}
  let L,D;if(ty===1){const l=new Uint8Array(288);l.fill(8,0,144);l.fill(9,144,256);l.fill(7,256,280);l.fill(8,280,288);L=mkF(l);D=mkF(new Uint8Array(30).fill(5))}
  else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,cl=new Uint8Array(19),O=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];for(let i=0;i<hc;i++)cl[O[i]]=bits(3);const C=mkF(cl),ls=new Uint8Array(hl+hd);
   for(let i=0;i<hl+hd;){const s=S(C);if(s<16)ls[i++]=s;else{let v=0,n;if(s===16){v=ls[i-1];n=3+bits(2)}else if(s===17)n=3+bits(3);else n=11+bits(7);while(n--)ls[i++]=v}}L=mkF(ls.subarray(0,hl));D=mkF(ls.subarray(hl))}
  for(;;){const s=S(L);if(s<256)out[op++]=s;else if(s===256)break;else{const a=s-257,n=LB[a]+bits(LX2[a]),d=S(D),q=DB[d]+bits(DX[d]);for(let i=0;i<n;i++){out[op]=out[op-q];op++}}}}
 return op}
const SPB=new Uint8Array(ART.total*2);
(function(){const s=atob(ART.b),u=new Uint8Array(s.length+4);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);inflate(u,SPB);ART.b=null})();
// frame table: offset into the blob for every frame
const GR=ART.groups;{let o=0;for(const g in GR){const q=GR[g];q.F=q.fr.split('|').map(s=>{const v=s.split(' ').map(Number),f={w:v[0],h:v[1],ox:v[2],oy:v[3],e:v.slice(4),o};o+=v[0]*v[1];return f})}}
const hex=h=>{h=h.replace(/^[*^]/,'');return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]};
const RM=[.36,.48,.6,.72,.85,.98,1.1,1.24],RMM=[.24,.37,.52,.7,.86,1.02,1.34,1.8];
// ^ in front of a colour: bare metal, with deeper shadows and a hard cold shine
function ramp(h){const c=hex(h),o=[];if(h[0]==='^'){const w=c[0]>c[2]+40?[255,238,190]:[236,244,255];for(const m of RMM){const l=Math.max(0,m-1)*.5,d=Math.max(0,1-m)*.2;for(let i=0;i<3;i++)o.push(clamp(Math.round((c[i]*m*(1-d)+[14,18,34][i]*d)*(1-l)+w[i]*l),0,255))}return o}for(const m of RM){const d=Math.max(0,1-m)*.22,l=Math.max(0,m-1)*.35;for(let i=0;i<3;i++)o.push(clamp(Math.round((c[i]*m*(1-d)+[16,14,40][i]*d)*(1-l)+[255,242,212][i]*l),0,255))}return o}
const LE=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
// pack one group: positions are shared by the colour, normal and glow sheets
function layout(q){if(q.W)return;let x=0,y=0,rh=0;const W=q.W=Math.min(1024,Math.max(256,Math.ceil(Math.sqrt(q.F.reduce((s,f)=>s+(f.w+1)*(f.h+1),0))*1.15)));for(const f of q.F){if(x+f.w>W){x=0;y+=rh+1;rh=0}f.x=x;f.y=y;x+=f.w+1;rh=Math.max(rh,f.h)}q.H=y+rh+1}
function sheet(q,fn){layout(q);const c=mk(q.W,q.H),g=c.getContext('2d'),im=g.createImageData(q.W,q.H),d=im.data;for(let k=0;k<q.F.length;k++){const f=q.F[k];for(let j=0;j<f.h;j++){let s=f.o+j*f.w,t=((f.y+j)*q.W+f.x)*4;for(let i=0;i<f.w;i++,s++,t+=4){const v=SPB[s];if(v)fn(d,t,v,SPB[ART.total+s],k)}}}g.putImageData(im,0,0);return c}
const colSheet=(q,pal)=>{const R3={};return sheet(q,(d,t,v)=>{const m=v>>3,r=R3[m]||(R3[m]=ramp(pal[m]||'#ff00ff')),s=(v&7)*3;d[t]=r[s];d[t+1]=r[s+1];d[t+2]=r[s+2];d[t+3]=255})};
const nrmSheet=(q,flip,flag)=>sheet(q,(d,t,v,n)=>{const x=n>>4;d[t]=(flip?15-x:x)*17;d[t+1]=(n&15)*17;d[t+2]=flag;d[t+3]=255});
// FLAG values in the blue channel of the normal buffer
const FW=0,FFL=64,FPR=128,FPL=230,FZ=255;
const AT={};
function atlas(g,pal,key,flag){const q=GR[g];let n=AT[g];if(!n)n=AT[g]={q,A:{},R:nrmSheet(q,0,flag),L:nrmSheet(q,1,flag)};if(!n.A[key])n.A[key]=colSheet(q,pal);return n}
// props have one palette per frame; colours marked * also go to a glow sheet
const PQ=GR.props,PID={};PQ.names.forEach((n,i)=>PID[n]=i);
let PAT=null;
function propAtlas(){const cols=PQ.pals.map(p=>['#000',...p.split(',')]),ra=cols.map(c=>c.map(h=>h.length>4?ramp(h):[])),em=cols.map(c=>c.map(h=>h[0]==='*'?hex(h):null));
 PQ.F.forEach((f,i)=>{f.em=em[i].some(e=>e)});
 return PAT={q:PQ,A:{0:sheet(PQ,(d,t,v,n,k)=>{const r=ra[k][v>>3],s=(v&7)*3;d[t]=r[s];d[t+1]=r[s+1];d[t+2]=r[s+2];d[t+3]=255})},R:nrmSheet(PQ,0,FPR),L:nrmSheet(PQ,1,FPR),
  E:sheet(PQ,(d,t,v,n,k)=>{const e=em[k][v>>3];if(!e)return;const s=.55+(v&7)*.07;d[t]=e[0]*s;d[t+1]=e[1]*s;d[t+2]=e[2]*s;d[t+3]=255})}}
const pf=n=>PQ.F[PID[n]];
