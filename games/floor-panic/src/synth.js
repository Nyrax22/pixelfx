// ================= the sound workshop: every sound is computed here, nothing is downloaded =================
// synthLib is self-contained: it runs in a worker in the browser and in node for test/sounds.js
function synthLib(){
 const SR=32000,TAU=6.283185307179586;let sd=1;
 const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,sd|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+R()*(b-a);
 const B=d=>new Float32Array(Math.max(16,Math.round(d*SR)));
 const glide=(a,b,d)=>{const k=Math.log(b/a);return t=>t<=0?a:t>=d?b:a*Math.exp(k*t/d)};
 const path=(...p)=>t=>{let i=2;while(i<p.length-2&&t>p[i])i+=2;const t0=p[i-2],t1=p[i],k=t1>t0?(t-t0)/(t1-t0):1;return p[i-1]+(p[i+1]-p[i-1])*(k<0?0:k>1?1:k)};
 const noise=d=>{const o=B(d);for(let i=0;i<o.length;i++)o[i]=R()*2-1;return o};
 const pink=d=>{const o=B(d);let a=0,b=0,c=0;for(let i=0;i<o.length;i++){const w=R()*2-1;a=.99765*a+w*.099046;b=.963*b+w*.2965164;c=.57*c+w*1.0526913;o[i]=(a+b+c+w*.1848)*.2}return o};
 const brown=d=>{const o=B(d);let v=0;for(let i=0;i<o.length;i++){v=(v+(R()*2-1)*.09)*.996;o[i]=v}return o};
 // filter with a cutoff that may move: 0 low, 1 band, 2 high
 const F=(s,ty,f,q=.707)=>{let a=0,b=0,g=0,a1=0,a2=0,a3=0;const k=1/q,dyn=typeof f==='function',set=v=>{g=Math.tan(Math.PI*Math.min(Math.max(v,8),SR*.46)/SR);a1=1/(1+g*(g+k));a2=g*a1;a3=g*a2};if(!dyn)set(f);
  for(let i=0;i<s.length;i++){if(dyn&&!(i&15))set(f(i/SR));const x=s[i],v3=x-b,v1=a1*a+a2*v3,v2=b+a2*a+a3*v3;a=2*v1-a;b=2*v2-b;s[i]=ty===0?v2:ty===1?v1*k:x-k*v1-v2}return s};
 const lp=(s,f,q)=>F(s,0,f,q),bp=(s,f,q)=>F(s,1,f,q),hp=(s,f,q)=>F(s,2,f,q);
 const env=(s,a,d,h=0)=>{const k=-6.9/(d*SR),A=Math.max(1,a*SR),H=A+h*SR;for(let i=0;i<s.length;i++)s[i]*=i<A?i/A:i<H?1:Math.exp(k*(i-H));return s};
 const amp=(s,f)=>{let v=f(0),w=v;for(let i=0;i<s.length;i++){if(!(i&31)){v=w;w=f((i+32)/SR)}s[i]*=v+(w-v)*(i&31)/32}return s};
 const blep=(p,q)=>{if(p<q){p/=q;return p+p-p*p-1}if(p>1-q){p=(p-1)/q;return p*p+p+p+1}return 0};
 // 0 sine, 1 saw, 2 square, 3 triangle
 const osc=(d,f,w=0,p=0)=>{const o=B(d),dyn=typeof f==='function';let q=dyn?0:f/SR;for(let i=0;i<o.length;i++){if(dyn&&!(i&7))q=f(i/SR)/SR;p+=q;if(p>=1)p-=1;
  o[i]=w===0?Math.sin(TAU*p):w===1?2*p-1-blep(p,q):w===2?(p<.5?1:-1)+blep(p,q)-blep((p+.5)%1,q):1-4*Math.abs(p-.5)}return o};
 const add=(o,s,at=0,g=1)=>{const k=Math.round(at*SR),n=Math.min(s.length,o.length-k);for(let i=Math.max(0,-k);i<n;i++)o[i+k]+=s[i]*g;return o};
 const gain=(s,g)=>{for(let i=0;i<s.length;i++)s[i]*=g;return s};
 const drv=(s,k)=>{const m=1/Math.tanh(k);for(let i=0;i<s.length;i++)s[i]=Math.tanh(s[i]*k)*m;return s};
 const peak=s=>{let m=1e-9;for(let i=0;i<s.length;i++){const a=Math.abs(s[i]);if(a>m)m=a}return m},unit=s=>gain(s,1/peak(s));
 // struck things: damped sines, [frequency, seconds to die away, level]
 const modes=(d,l,rp=1)=>{const o=B(d);for(const [f,t,g] of l){if(f>SR*.46)continue;const w=TAU*f/SR,r=Math.exp(-6.9/(t*SR)),c=2*r*Math.cos(w),r2=r*r,ph=rp?R()*TAU:0,n=Math.min(o.length,t*1.25*SR|0);let a=Math.sin(ph-w)/r*g,b=Math.sin(ph-2*w)/r2*g;for(let i=0;i<n;i++){const y=c*a-r2*b;b=a;a=y;o[i]+=y}}return o};
 // a hard, dark corridor: a few early bounces, then eight crossed delays
 const verb=(s,wet,t60,size=1,dark=2600,pre=.006)=>{
  const n=s.length+Math.round((pre+t60*.85)*SR),o=new Float32Array(n),L=[.0297,.0371,.0411,.0437,.053,.0613,.0679,.0757].map(v=>Math.max(8,Math.round(v*size*SR))),D=L.map(v=>new Float32Array(v)),I=new Int32Array(8),Z=new Float32Array(8),V=new Float32Array(8),G=L.map(v=>Math.pow(10,-3*v/(t60*SR))),c=1-Math.exp(-TAU*dark/SR),p0=Math.round(pre*SR);
  const T=[[.011,.5],[.017,-.42],[.0236,.34],[.0312,-.27]].map(([a,g])=>[Math.round(a*size*SR),g]);
  for(let i=0;i<n;i++){const x=i>=p0&&i-p0<s.length?s[i-p0]:0;let sum=0,out=0;
   for(let j=0;j<8;j++){Z[j]+=c*(D[j][I[j]]-Z[j]);V[j]=Z[j]*G[j];sum+=V[j]}sum*=.25;
   for(let j=0;j<8;j++){D[j][I[j]]=V[j]-sum+(j&1?-x:x)*.42;if(++I[j]>=L[j])I[j]=0;out+=j&2?-V[j]:V[j]}
   for(const [a,g] of T)if(i>=a&&i-a<s.length)out+=s[i-a]*g*.6;
   o[i]=out*wet+(i<s.length?s[i]:0)}
  return o};
 // a throat: pulses and breath through four moving resonances. v: [time, vowel, time, vowel, ...]
 const VW={a:[730,1090,2440,3400],o:[570,840,2410,3300],u:[310,870,2240,3200],U:[640,1190,2390,3300],r:[490,1350,1690,3100],e:[530,1840,2480,3500],i:[290,2290,3010,3700],h:[500,1500,2500,3500]};
 const FQ=[7,10,14,14],FGN=[1,-.75,.42,-.26];
 const voice=({d,f,v,k=1,jit=.015,shim=.12,br=.15,gr=0,gf=28,sub=0,a,w=1,tilt=0})=>{
  const n=Math.round(d*SR),src=new Float32Array(n);let p=0,q=0,jf=1,ja=1,cy=0,dr=0,lpz=0;
  for(let i=0;i<n;i++){const t=i/SR;if(!(i&15)){dr=dr*.985+(R()-.5)*.012;q=(typeof f==='function'?f(t):f)*jf*(1+dr)/SR}
   p+=q;if(p>=1){p-=1;cy++;jf=1+(R()-.5)*2*jit;ja=(1-R()*shim)*(cy&1?1-sub:1)}
   let x=(2*p-1-blep(p,q))*ja*w+(R()*2-1)*br*(1.25-p);if(tilt){lpz+=tilt*(x-lpz);x=lpz*1.6}
   if(gr)x*=1-gr*(.5+.5*Math.sin(TAU*gf*t+2.2*Math.sin(TAU*gf*.37*t)));src[i]=x}
  const o=new Float32Array(n),T=[],Q=[];for(let i=0;i<v.length;i+=2){T.push(v[i]);Q.push(VW[v[i+1]])}
  for(let m=0;m<4;m++){const pp=[];for(let i=0;i<T.length;i++)pp.push(T[i],Q[i][m]*k);if(pp.length<4)pp.push(9,pp[1]);const s=bp(src.slice(),path(...pp),FQ[m]);for(let i=0;i<n;i++)o[i]+=s[i]*FGN[m]}
  return a?amp(o,a):o};
 // wet: small bubbles that open and close
 const wet=(d,n,lo=350,hi=1500)=>{const o=B(d);for(let i=0;i<n;i++){const l=rr(.03,.08),a=rr(lo,hi),b=rr(lo,hi),s=env(bp(noise(l),glide(a,b,l),rr(3,7)),l*.3,l*.8);add(o,s,Math.pow(R(),1.5)*(d-l),rr(.4,1))}return lp(o,3200)};
 const grains=(d,n,f0,f1,l0=.004,l1=.02,q=2,pw=1.6)=>{const o=B(d);for(let i=0;i<n;i++){const l=rr(l0,l1);add(o,env(bp(noise(l*1.6),rr(f0,f1),q),.0004,l),Math.pow(R(),pw)*(d-l*1.6),rr(.25,1))}return o};
 const clack=(p=1,h=1)=>{const o=B(.1);add(o,env(hp(noise(.02),2400*p),.0002,.012),0,.75);add(o,modes(.09,[[1850*p,.035,.5],[2730*p,.028,.45],[3900*p,.022,.32],[5400*p,.015,.2],[620*p,.022,.6*h],[310*p,.03,.4*h]]),0,.6);return o};
 // band noise at an even level whatever its width
 const bn=(d,f,q=1)=>gain(bp(noise(d),f,q),.75*Math.sqrt(SR/2*q/(1.57*(typeof f==='function'?f(d*.3):f))));
 const thump=(f0,f1,d,g=1)=>{const o=B(d*1.1);add(o,env(drv(osc(d*1.1,glide(f0,f1,d*.45)),1.9),.0015,d),0,.62);add(o,env(bn(d*.7,f0*2.6,.8),.0008,d*.42),0,.5*g);add(o,env(bn(.07,f0*6.5,.8),.0005,.035),0,.55*g);return o};
 const gun=g=>{const d=g.bd*1.25+.04,o=B(Math.max(d,g.len||0)),bl=B(.007);for(let i=0;i<bl.length;i++){const t=i/SR;bl[i]=Math.exp(-t/g.bt)*(1-t/g.bt)}
  add(o,bl,0,1.5*g.cr);add(o,env(hp(noise(.035),2800),.0002,.022),0,.9*g.cr);
  add(o,env(lp(noise(d),glide(g.b0*rr(.92,1.08),g.b1*1.5,g.bd*1.5),.6),.0005,g.bd),0,1.5);add(o,env(bn(d,g.cf*rr(.95,1.05),g.cq*.8),.0006,g.bd*.9),0,g.ca*.95);
  add(o,env(osc(d,glide(g.t0,g.t1,g.td*.7)),.0008,g.td*1.5),0,g.ta*.62);drv(o,g.k);lp(o,g.top||8800);
  for(const [t,p,v] of g.mech||[]){const c=clack(p);if((t+.1)*SR<o.length)add(o,c,t,v);else add(o,c,Math.max(0,o.length/SR-.1),v)}
  const w=verb(o,g.wet,g.rt,g.sz||1,g.dk||2400);for(const [t,v,f] of g.echo||[]){const e=lp(o.slice(),f);add(w,e,t,v)}return w};
 const bell=(d,f,p=1)=>{const o=modes(d,[[f,d*.95,1],[f*2.003,d*.5,.4],[f*3.01,d*.3,.22],[f*4.23,d*.16,.16],[f*5.43,d*.1,.1]],0);add(o,env(hp(noise(.01),3000),.0002,.006),0,.16*p);return o};
 const pluck=(d,f)=>{const o=modes(d,[[f,d*.9,1],[f*2,d*.5,.42],[f*3,d*.32,.2],[f*4,d*.2,.1]],0);add(o,env(bp(noise(.02),f*3,1),.0003,.01),0,.25);return o};
 const creak=(d,f,g=1)=>{const s=osc(d,t=>f(t)*(1+.09*Math.sin(t*61)+.05*Math.sin(t*143)),1),n=noise(d);let h=0,m=0;for(let i=0;i<s.length;i++){if(!(i%180)){m=R()<.3?0:rr(.3,1)}h+=(m-h)*.012;s[i]=(s[i]+n[i]*.25)*h}
  const o=bp(s.slice(),880,5);add(o,bp(s.slice(),1650,6),0,.8);add(o,bp(s,2700,7),0,.55*g);return o};
 // cut the silence off the end, fade it, and bring every sound to the same loudness: the mix table does the rest
 const loudOf=o=>{let a=0,b=0,x1=0,y1=0,e=0,m=1e-9;const c=.955,k=1/(SR*.05);for(let i=0;i<o.length;i++){const y=c*(a+o[i]-x1);a=y;x1=o[i];const w=c*(b+y-y1);b=w;y1=y;e+=(w*w-e)*k;if(e>m)m=e}return Math.sqrt(m)};
 const fin=(o,fade=.012,cut=62)=>{hp(o,cut);let e=o.length-1;const m=peak(o)*.0016;while(e>400&&Math.abs(o[e])<m)e--;o=o.slice(0,Math.min(o.length,e+200));let dc=0;for(let i=0;i<o.length;i++)dc+=o[i];dc/=o.length;const n=Math.min(o.length>>1,fade*SR|0);for(let i=0;i<o.length;i++)o[i]-=dc;for(let i=0;i<24&&i<o.length;i++)o[i]*=i/24;for(let i=0;i<n;i++)o[o.length-1-i]*=i/n;
  gain(o,.2/loudOf(o));const p=peak(o);if(p>1.3)for(let i=0;i<o.length;i++)o[i]=1.5*Math.tanh(o[i]/1.5);return o};
 // a seamless loop: the tail is folded over the head
 const loop=(o,x=.4)=>{hp(o,70);const n=Math.round(x*SR),m=o.length-n,r=o.slice(0,m);for(let i=0;i<n;i++){const k=i/n;r[i]=o[i]*Math.sqrt(k)+o[m+i]*Math.sqrt(1-k)}gain(r,.2/loudOf(r));return r};
 const chord=(d,l,mk)=>{const o=B(d);for(const [t,f,g] of l)add(o,mk(d-t,f),t,g);return o};

 // ---------------- the sounds: name: [variants, how it is made] ----------------
 const zv=(i,o)=>fin(verb(lp(drv(voice(o),o.dr||1.8),o.lp||2600),o.wet==null?.3:o.wet,o.rt||.7,1,2000));
 const X={
  // guns
  pistol:[3,i=>fin(gun({cr:1,bt:.0005,bd:.1,b0:7200,b1:420,cf:1150,cq:1,ca:.9,t0:205,t1:66,td:.085,ta:.95,k:2.6,wet:.3,rt:.5,len:.16,mech:[[.05,1.15,.07]]}))],
  smg:[4,i=>fin(gun({cr:.8,bt:.0004,bd:.062,b0:6800,b1:700,cf:1550,cq:1.2,ca:1,t0:250,t1:95,td:.05,ta:.7,k:2.2,wet:.18,rt:.32,len:.1,mech:[[.034,1.5,.1]]}))],
  magnum:[2,i=>fin(gun({cr:1.3,bt:.0011,bd:.21,b0:7600,b1:210,cf:720,cq:.9,ca:1.1,t0:165,t1:41,td:.2,ta:1.3,k:4,wet:.46,rt:1.05,sz:1.2,dk:2100}))],
  shotgun:[2,i=>fin(gun({cr:1.2,bt:.0016,bd:.27,b0:5600,b1:150,cf:430,cq:.8,ca:1.4,t0:130,t1:36,td:.24,ta:1.4,k:4.4,wet:.44,rt:1,sz:1.2,dk:1800,top:7000,len:.64,mech:[[.36,.62,.16],[.385,.8,.1],[.5,.7,.2],[.52,.95,.1]]}))],
  ar:[4,i=>fin(gun({cr:1.1,bt:.0005,bd:.085,b0:8200,b1:480,cf:1750,cq:1.3,ca:1.15,t0:185,t1:60,td:.075,ta:1,k:3.1,wet:.26,rt:.42,len:.12,mech:[[.04,1.3,.08]]}))],
  rifle:[2,i=>fin(gun({cr:1.6,bt:.0006,bd:.15,b0:9000,b1:260,cf:1250,cq:.9,ca:1,t0:170,t1:46,td:.14,ta:1.15,k:3.6,wet:.42,rt:1.3,sz:1.35,dk:2600,len:.56,echo:[[.105,.2,1800],[.21,.11,1200]],mech:[[.3,.9,.11],[.33,1.2,.07],[.42,.85,.14],[.445,1.1,.08]]}))],
  lmg:[4,i=>fin(gun({cr:1.1,bt:.0009,bd:.095,b0:6400,b1:300,cf:900,cq:1,ca:1.2,t0:160,t1:50,td:.09,ta:1.25,k:3.6,wet:.22,rt:.4,len:.11,mech:[[.03,1,.12],[.055,1.7,.06]]}))],
  // what a strong gun leaves behind: the shot rolls through stairwells and empty halls
  tail:[2,i=>{const o=B(.55);add(o,env(lp(noise(.34),glide(2400,260,.22)),.006,.2),0,1);add(o,env(bn(.4,240,.7),.004,.26),0,.7);add(o,env(osc(.4,glide(92,38,.22)),.004,.24),0,.8);drv(o,1.6);const w=verb(o,1.1,2.3,2.2,1300,.045),q=lp(o.slice(),620);for(const [t,v] of [[.17+i*.035,.55],[.36+i*.02,.34],[.62,.18],[.93,.09]])add(w,q,t,v);return fin(w,.35,48)}],
  gl:[2,i=>{const o=B(.5);add(o,modes(.4,[[118,.2,1],[207,.15,.7],[334,.1,.45],[520,.05,.25]],0));add(o,env(lp(noise(.2),glide(1500,220,.14),1),.002,.15),0,.9);add(o,env(osc(.3,glide(240,78,.12)),.002,.2),0,.8);drv(o,1.8);add(o,clack(.55),.2,.12);return fin(verb(o,.4,.7,1.1,1500))}],
  flm:[1,i=>{const d=2.4,o=lp(noise(d),t=>900+520*Math.sin(t*37+2*Math.sin(t*13)),.8),h=hp(noise(d),4200),b=bp(brown(d),150,1);let k=1,g=1;for(let j=0;j<o.length;j++){if(!(j%700))g=rr(.5,1.25);k+=(g-k)*.004;o[j]=(o[j]*1.3+h[j]*.2+b[j]*.35)*k}return loop(drv(o,1.4),.4)}],
  ign:[1,i=>{const o=env(lp(noise(.5),path(0,400,.09,3200,.5,500),1),.05,.42);add(o,env(hp(noise(.05),3500),.001,.03),0,.4);return fin(o)}],
  empty:[2,i=>fin(clack(1.5,.3))],
  rel:[2,i=>{const o=B(.34);add(o,clack(1),0,.8);add(o,env(bp(noise(.12),glide(1400,2600,.12),1.6),.03,.08),.05,.35);add(o,clack(.6),.2,.5);return fin(o)}],
  reld:[2,i=>{const o=B(.36);add(o,clack(.72,1.4),0,1);add(o,thump(240,120,.05),0,.4);add(o,clack(1.15),.13,.7);add(o,env(bp(noise(.06),2400,1.5),.01,.04),.13,.25);add(o,clack(.95,1.2),.2,1);return fin(o)}],
  shell:[3,i=>{const o=B(.15);add(o,clack(.85,1.3),0,.7);add(o,env(bp(noise(.05),1500,1.4),.008,.03),.02,.4);add(o,clack(1.25),.055,.6);return fin(o)}],
  swap:[2,i=>{const o=env(bp(noise(.16),path(0,700,.08,1900,.16,900),1),.04,.1);gain(o,.55);add(o,clack(1.05),.075,.7);return fin(o)}],
  // what bullets do
  hit:[5,i=>{const o=B(.2);add(o,env(lp(noise(.09),glide(2600,380,.05),.9),.0006,.075),0,1);add(o,env(bp(noise(.06),rr(620,860),2.2),.0008,.05),0,.9);add(o,env(osc(.09,glide(190,75,.05)),.001,.08),0,.7);add(o,grains(.13,8,2400,6400,.002,.009,3,1.2),.008,.34);return fin(drv(o,1.7))}],
  hitp:[4,i=>{const f=rr(900,1150),o=modes(.16,[[f,.05,1],[f*1.83,.04,.7],[f*2.77,.03,.5],[f*4.1,.02,.35]]);add(o,env(hp(noise(.02),2600),.0003,.012),0,.7);add(o,grains(.14,5,2500,6500),.01,.3);return fin(o)}],
  hitc:[3,i=>{const o=env(lp(noise(.14),glide(1300,260,.08)),.002,.1);add(o,env(osc(.1,glide(140,70,.06)),.002,.09),0,.7);return fin(o)}],
  head:[4,i=>{const o=B(.42);add(o,grains(.07,12,1100,3600,.003,.012,2,1),0,1);add(o,env(osc(.12,glide(310,62,.07)),.0008,.1),0,1.1);add(o,env(lp(noise(.12),glide(5200,500,.07),.9),.0005,.1),0,.9);drv(o,2);add(o,grains(.34,22,2600,8200,.002,.014,4,1.1),.025,.42);add(o,modes(.2,[[2350,.1,.5],[3520,.08,.34],[5280,.06,.2]],0),0,.3);return fin(verb(o,.14,.35))}],
  zdie:[4,i=>{const f0=rr(92,128),d=rr(.5,.68),o=B(1);add(o,drv(voice({d,f:path(0,f0*1.25,.12,f0*1.4,d,f0*.6),v:[0,'U',.15,'a',d,'u'],k:rr(.84,.94),jit:.05,shim:.35,br:.35,gr:.35,gf:rr(24,34),sub:.35,a:path(0,0,.02,1,.2,.8,d,0)}),1.8),0,1);add(o,thump(110,48,.16),d*.75,.55);return fin(verb(lp(o,2900),.26,.6))}],
  // a body turning to dust: a breath of sand with a few bright specks in it
  fizz:[3,i=>{const d=rr(.8,.95),o=B(d);add(o,env(bp(noise(d),path(0,4600,.3,5600,d,2400),.6),.14,d*.75),0,.55);add(o,grains(d,40,2600,8600,.003,.018,5,.9),.04,.7);for(let k=0;k<5;k++)add(o,env(osc(.3,rr(1500,3100)),.004,.24),rr(.04,.5),.05);return fin(verb(o,.22,.6,1,5200))}],
  // today's rules: a bullet that bounces like a rubber ball, and a fuse that burns down
  ping:[4,i=>{const f=rr(480,660),o=env(osc(.11,glide(f,f*1.8,.05)),.0008,.075);add(o,env(bp(noise(.03),2400,1.2),.0004,.012),0,.3);return fin(o)}],
  fuse:[3,i=>{const d=rr(.4,.48),o=env(bp(noise(d),path(0,3200,d,6800),.8),.01,d*1.4);add(o,grains(d,34,2600,8200,.002,.012,4,1),0,.8);return fin(o)}],
  thk:[3,i=>{const o=thump(135,55,.13);add(o,env(bp(noise(.07),900,1.2),.001,.05),0,.45);return fin(o)}],
  // the dead
  groan:[6,i=>{const d=rr(1.15,1.75),f=rr(70,100),m=['o','a','U','u','r','o'][i%6],e=['u','o','r','a','u','U'][i%6];return zv(i,{d,f:path(0,f*.92,d*.3,f*rr(1.05,1.2),d*.7,f,d,f*.7),v:[0,'u',d*.35,m,d*.75,m,d,e],k:rr(.8,.9),jit:.03,shim:.3,br:.3,gr:rr(.15,.5),gf:rr(18,30),sub:rr(.1,.5),a:path(0,0,d*.18,.8,d*.45,1,d*.75,.7,d,0)})}],
  snarl:[4,i=>{const d=rr(.5,.8),f=rr(150,205);return zv(i,{d,f:path(0,f*.8,d*.25,f*1.35,d*.6,f*1.1,d,f*.6),v:[0,'r',d*.3,'e',d*.65,'a',d,'U'],k:rr(.9,1),jit:.06,shim:.45,br:.55,gr:.55,gf:rr(38,56),sub:.4,a:path(0,0,.05,1,d*.6,.85,d,0),dr:2.6,lp:3600,wet:.24,rt:.5})}],
  brute:[3,i=>{const d=rr(1.2,1.6),f=rr(46,56),o=B(d);add(o,voice({d,f:path(0,f,d*.35,f*1.25,d,f*.7),v:[0,'o',d*.4,'a',d,'u'],k:.7,jit:.04,shim:.4,br:.4,gr:.5,gf:rr(16,22),sub:.5}),0,1);add(o,voice({d,f:path(0,f*2.02,d*.35,f*2.4,d,f*1.4),v:[0,'u',d*.4,'o',d,'u'],k:.76,jit:.05,shim:.4,br:.5,gr:.6,gf:25,sub:.4}),0,.5);amp(o,path(0,0,.12,1,d*.6,.9,d,0));return fin(verb(lp(drv(o,2.6),1900),.34,.9,1.15,1600))}],
  gurg:[3,i=>{const d=rr(.9,1.3),f=rr(82,110),o=voice({d,f:path(0,f,d*.5,f*1.2,d,f*.8),v:[0,'u',d*.5,'r',d,'u'],k:.86,jit:.09,shim:.6,br:.5,gr:.85,gf:rr(13,19),sub:.5});add(o,wet(d,14,250,900),0,1.2);amp(o,path(0,0,.1,1,d*.7,.8,d,0));return fin(verb(lp(drv(o,1.9),2100),.24,.5))}],
  grr:[3,i=>{const d=rr(.9,1.25),f=rr(58,70),o=voice({d,f:path(0,f,d*.4,f*1.3,d,f*.8),v:[0,'u',d*.5,'o',d,'u'],k:.74,jit:.03,shim:.5,br:.25,gr:.75,gf:rr(24,30),sub:.6,a:path(0,0,.1,1,d*.7,.9,d,0)});lp(o,950);if(i<2)add(o,env(osc(.16,path(0,1250,.05,1900,.16,1050),3),.02,.11),d*.35,.05);return fin(verb(drv(o,2.2),.2,.5,1,1400))}],
  lurk:[3,i=>{const d=2.1,s=noise(d);amp(s,path(0,0,.35,.8,.75,.15,.95,.1,1.15,.9,1.5,.55,2.1,0));const o=bp(s.slice(),path(0,950,.7,1500,1,700,2.1,420),3);add(o,bp(s.slice(),path(0,2300,.7,2900,1,1900,2.1,1500),5),0,.45);const g=voice({d:.95,f:path(0,58,.95,40),v:[0,'o',.95,'u'],k:.8,jit:.12,shim:.8,br:.2,gr:.6,gf:17,sub:.6,a:path(0,0,.2,1,.95,0)});add(o,g,1.05,.75);return fin(verb(o,.35,.8))}],
  shade:[3,i=>{const d=.62,s=noise(d);amp(s,t=>t<.4?Math.pow(t/.4,2.4):Math.exp(-(t-.4)*16));const o=bp(s.slice(),path(0,900,.4,rr(2600,3400),d,1400),2.4);add(o,bp(s.slice(),path(0,3200,.4,5200,d,4200),4),0,.5);add(o,amp(osc(d,path(0,110,.4,190,d,80),3),path(0,0,.38,1,d,0)),0,.16);return fin(verb(o,.5,1,1.2,3400))}],
  wail:[2,i=>{const d=1.9,f=i?285:330,o=B(d);for(const [q,g] of [[1,1],[1.012,.8],[1.498,.35]])add(o,voice({d,f:t=>(path(0,f,.7,f*1.75,1.3,f*1.45,d,f*.9)(t))*q*(1+.022*Math.sin(TAU*5.3*t)*Math.min(1,t*1.6)),v:[0,'u',.7,'o',1.2,'a',d,'u'],k:1.06,jit:.006,shim:.08,br:.5,w:.8,tilt:.35}),0,g);add(o,bp(noise(d),path(0,700,.7,2100,d,800),6),0,.5);amp(o,path(0,0,.3,.7,.8,1,1.3,.7,d,0));return fin(verb(o,.75,1.7,1.5,2600))}],
  scream:[2,i=>{const d=1.05,f=i?560:640,o=B(d);for(const [q,g] of [[1,1],[1.34,.55],[.5,.4]])add(o,voice({d,f:path(0,f*.7*q,.12,f*1.5*q,.55,f*1.62*q,d,f*.8*q),v:[0,'e',.15,'a',.7,'e',d,'U'],k:1.05,jit:.05,shim:.4,br:.7,gr:.35,gf:62,sub:.3}),0,g);amp(o,path(0,0,.04,1,.65,.9,d,0));return fin(verb(lp(drv(o,3),4600),.42,1.1,1.2,3000))}],
  roar:[3,i=>{const d=1.5,f=[52,60,46][i],o=B(d);add(o,voice({d,f:path(0,f*.9,.3,f*1.7,.8,f*1.4,d,f*.6),v:[0,'o',.25,'a',.9,'a',d,'o'],k:.68,jit:.05,shim:.45,br:.6,gr:.4,gf:27,sub:.55}),0,1);add(o,voice({d,f:path(0,f*2.1,.3,f*3.9,.8,f*3.2,d,f*1.5),v:[0,'U',.3,'a',d,'o'],k:.78,jit:.07,shim:.5,br:.9,gr:.55,gf:41,sub:.4}),0,.6);add(o,env(osc(d,path(0,48,.3,78,d,38)),.06,d*1.1),0,.22);amp(o,path(0,0,.07,1,.8,.95,d,0));return fin(verb(lp(drv(o,3.6),3400),.42,1.3,1.4,2100))}],
  giggle:[3,i=>{const o=B(1.15),n=5+i%2,f=[455,505,420][i];for(let k=0;k<n;k++){const d=.105,t=k*rr(.115,.135),q=f*(1.18-k*.055)*(k%2?.96:1.04);add(o,voice({d,f:path(0,q*1.08,d*.4,q*1.16,d,q*.9),v:[0,'i',d,'e'],k:1.22,jit:.01,shim:.1,br:.45,a:path(0,0,.018,1,d*.6,.75,d,0)}),t,1-k*.07)}
   bp(o,1500,.8);let h=0;for(let j=0;j<o.length;j++){if(!(j%3))h=Math.round(o[j]*22)/22;o[j]=h}return fin(verb(hp(drv(o,1.5),480),.4,.9,1.1,3600))}],
  squeak:[4,i=>{const o=B(.4),n=2+i%3;for(let k=0;k<n;k++){const d=rr(.035,.075),f=rr(3000,4300);add(o,env(osc(d*1.3,path(0,f*.75,d*.35,f*1.25,d*1.2,f*.8),3),.006,d),k*rr(.07,.1),rr(.6,1))}return fin(verb(o,.22,.4,1,4500))}],
  horde:[2,i=>{const d=3.1,o=B(d);for(let k=0;k<11;k++){const l=rr(.9,1.7),run=k%3===0,f=run?rr(140,200):rr(62,105);add(o,voice({d:l,f:path(0,f*.85,l*.35,f*1.3,l,f*.7),v:[0,'u',l*.4,run?'e':'a',l,'o'],k:rr(.76,.96),jit:.05,shim:.4,br:.5,gr:.45,gf:rr(20,40),sub:.4,a:path(0,0,l*.25,1,l*.7,.8,l,0)}),rr(0,d-l),rr(.5,1))}lp(o,2300);for(let k=0;k<13;k++)add(o,thump(100,55,.12),.2+k*.2+rr(-.05,.05),rr(.25,.6)*(k/13+.3));add(o,amp(lp(brown(d),200),path(0,0,1.2,1,d,0)),0,.4);amp(o,path(0,.2,.5,1,2.2,1,d,0));return fin(verb(drv(o,2.2),.5,1.3,1.5,1900),.2)}],
  // you
  hurt:[4,i=>{const d=rr(.2,.27),f=rr(150,185),o=B(.36);add(o,voice({d,f:path(0,f*1.05,.05,f*1.3,d,f*.75),v:[0,'U',.08,'a',d,'U'],k:1.02,jit:.02,shim:.2,br:.4,gr:.2,gf:60,a:path(0,0,.012,1,d*.5,.8,d,0)}),.012,1);add(o,env(bp(noise(.12),glide(3600,900,.09),1.1),.002,.09),0,.55);add(o,thump(150,60,.08),0,.6);return fin(verb(drv(o,1.5),.12,.3))}],
  cough:[3,i=>{const o=B(.75);for(let k=0;k<2+i%2;k++){const d=.17,t=k*.21;add(o,voice({d,f:path(0,190,.03,150,d,95),v:[0,'U',d,'a'],k:1,jit:.06,shim:.4,br:1.5,gr:.3,gf:50,w:.6,a:path(0,0,.008,1,.06,.5,d,0)}),t,1-k*.18)}return fin(verb(lp(drv(o,1.6),4200),.14,.35))}],
  jump:[2,i=>{const o=env(bp(noise(.16),path(0,500,.1,1300),1.1),.03,.11);add(o,voice({d:.11,f:path(0,165,.11,205),v:[0,'U',.11,'h'],br:.9,w:.5,a:path(0,0,.02,1,.11,0)}),.01,.35);return fin(o)}],
  land:[3,i=>{const o=thump(125,58,.09);add(o,env(bp(noise(.09),1500,.8),.004,.06),.012,.35);return fin(o)}],
  beat:[1,i=>{const o=B(.5);add(o,thump(78,38,.15,.5),0,1);add(o,thump(66,34,.17,.4),.2,.75);return fin(drv(o,1.7))}],
  hbeat:[1,i=>{const o=B(.75);add(o,thump(66,30,.26,.6),0,1);add(o,thump(58,27,.28,.5),.27,.85);add(o,wet(.5,8,180,620),.04,.5);return fin(verb(drv(o,2.2),.3,.8,1.2,900))}],
  heal:[1,i=>{const o=B(1.1);add(o,clack(1.7,.2),0,.3);add(o,env(hp(noise(.3),3600),.05,.2),.03,.16);add(o,chord(1,[[0,523.25,.5],[.07,659.26,.5],[.14,783.99,.55]],pluck),.12,.6);add(o,env(bp(noise(.5),path(0,900,.5,500),1.6),.15,.4),.35,.3);return fin(verb(o,.3,.9))}],
  turn:[1,i=>{const d=2.9,o=B(d);for(const t of [0,.2,.62,.82,1.15,1.32])add(o,thump(72,36,.17),t,.9-t*.25);add(o,grains(1.5,20,700,2600,.004,.016,3,.8),.5,.65);add(o,voice({d:1.5,f:path(0,150,.5,118,1,82,1.5,58),v:[0,'U',.4,'a',1,'o',1.5,'u'],k:.94,jit:.05,shim:.4,br:.5,gr:.5,gf:24,sub:.35,a:path(0,0,.1,.8,.9,1,1.5,0)}),.35,.95);add(o,voice({d:1.2,f:path(0,55,.4,92,1.2,42),v:[0,'o',.4,'a',1.2,'o'],k:.7,jit:.05,shim:.5,br:.6,gr:.5,gf:25,sub:.6,a:path(0,0,.12,1,.7,.9,1.2,0)}),1.6,1.2);add(o,amp(osc(d,path(0,110,d,34),1),path(0,0,.4,.3,2.4,.25,d,0)),0,.25);return fin(verb(lp(drv(o,1.9),2800),.45,1.4,1.4,1700),.3)}],
  // the dog: he barks, growls, whines at you and yelps when a big one shakes him off
  bark:[4,i=>{const d=[.17,.15,.2,.16][i],f=[318,372,286,344][i],o=B(.36);add(o,voice({d,f:path(0,f*.78,d*.22,f*1.6,d*.55,f*1.2,d,f*.55),v:[0,'U',d*.28,'a',d*.8,'o',d,'u'],k:1.22,jit:.05,shim:.35,br:.55,gr:.35,gf:72,a:path(0,0,.01,1,d*.55,.85,d,0)}),.004,1);add(o,env(bp(noise(.11),glide(2600,700,.08),1),.002,.07),0,.5);add(o,thump(200,96,.07),0,.55);return fin(verb(drv(o,1.9),.28,.6,1.1,2700))}],
  whine:[4,i=>{const d=[.5,.66,.4,.58][i],f=[770,690,860,730][i],o=voice({d,f:path(0,f*.9,d*.3,f*1.24,d*.65,f*1.08,d,f*.76),v:[0,'i',d*.6,'e',d,'u'],k:1.5,jit:.01,shim:.1,br:.2,a:path(0,0,.07,.7,d*.5,1,d*.85,.5,d,0)});return fin(verb(hp(o,430),.2,.5,1,4000))}],
  growl:[3,i=>{const d=[1.05,.85,1.2][i],f=[88,101,80][i],o=voice({d,f:path(0,f*.94,d*.5,f*1.14,d,f*.9),v:[0,'r',d*.45,'U',d,'r'],k:1.08,jit:.08,shim:.5,br:.65,gr:.95,gf:27,a:path(0,0,.1,.8,d*.7,1,d,0)});add(o,amp(lp(brown(d),700),path(0,0,.15,.6,d*.7,.6,d,0)),0,.5);return fin(verb(lp(drv(o,2.1),2400),.14,.4))}],
  yelp:[2,i=>{const d=[.2,.26][i],f=[980,880][i],o=voice({d,f:path(0,f*.8,.03,f*1.25,d,f*.52),v:[0,'a',d*.5,'e',d,'u'],k:1.4,jit:.02,shim:.12,br:.3,a:path(0,0,.012,1,d*.6,.8,d,0)});return fin(verb(hp(o,380),.24,.5,1,4200))}],
  // a cat, and a machine from the arcade
  meow:[4,i=>{const d=rr(.42,.72),f=[520,610,470,680][i],o=voice({d,f:path(0,f*.82,d*.22,f*1.32,d*.55,f*1.18,d,f*.72),v:[0,'i',d*.25,'e',d*.6,'a',d,'u'],k:1.45,jit:.008,shim:.08,br:.22,a:path(0,0,.05,.8,d*.4,1,d*.8,.6,d,0)});return fin(verb(hp(o,320),.2,.5,1,4200))}],
  blip:[3,i=>{const f=[523.25,783.99,1046.5][i],o=env(lp(osc(.09,path(0,f,.045,f,.046,f*1.5,.09,f*1.5),2),5200),.002,.08);return fin(o)}],
  // money, things, menus
  cash:[4,i=>{const o=B(.4),f=rr(3000,3500);add(o,modes(.3,[[f,.16,.8],[f*1.49,.13,.6],[f*2.17,.09,.4],[f*2.83,.05,.2]]),0,.8);add(o,modes(.3,[[f*1.12,.22,1],[f*1.66,.16,.6],[f*2.4,.1,.35]]),.055,1);return fin(o)}],
  buy:[1,i=>{const o=B(1.15);add(o,clack(.55,1.6),0,.9);add(o,thump(170,90,.06),0,.5);add(o,bell(.95,2093),.1,.6);add(o,bell(.95,2637),.1,.42);for(let k=0;k<5;k++)add(o,modes(.16,[[rr(3600,5400),.1,.6],[rr(5600,7600),.06,.4]]),.2+k*.055+rr(0,.02),.3);return fin(verb(o,.14,.5))}],
  cock:[1,i=>{const o=B(.6);add(o,env(bp(noise(.12),glide(1200,2700,.12),1.4),.03,.08),0,.4);add(o,clack(.7,1.4),.11,1);add(o,clack(1,1.2),.27,1);add(o,thump(210,100,.05),.27,.4);return fin(verb(o,.22,.5))}],
  pick:[2,i=>{const o=B(.36);add(o,env(bp(noise(.07),2300,1),.012,.045),0,.25);add(o,pluck(.2,587.33),.012,.7);add(o,pluck(.28,880),.075,.8);return fin(o)}],
  deny:[1,i=>{const o=B(.26);for(const t of [0,.105])add(o,amp(lp(osc(.085,174,2),1700),path(0,0,.006,1,.07,.9,.085,0)),t,1);return fin(o)}],
  click:[2,i=>{const o=modes(.05,[[1500,.018,1],[2650,.012,.5],[640,.02,.5]],0);add(o,env(hp(noise(.008),2500),.0002,.004),0,.3);return fin(o,.004)}],
  tick:[3,i=>{const o=env(bp(noise(.025),rr(2300,3100),1.5),.0005,.012);return fin(o,.004)}],
  slot:[3,i=>fin(clack(rr(1.2,1.6),.4))],
  combo:[1,i=>fin(chord(.4,[[0,523.25,.8],[.05,783.99,1]],bell))],
  perk:[1,i=>fin(verb(chord(1.3,[[0,440,.6],[.07,554.37,.6],[.14,659.26,.65],[.21,830.61,.65],[.28,1108.73,.8]],bell),.35,1.2,1,5000))],
  toast:[1,i=>fin(verb(chord(.8,[[0,783.99,.7],[.1,1174.66,.9]],bell),.25,.8,1,4500))],
  win:[1,i=>{const o=chord(1.5,[[0,293.66,.7],[0,440,.5],[.11,587.33,.6],[.22,739.99,.6],[.33,880,.75],[.33,587.33,.5],[.33,1174.66,.35]],pluck);add(o,thump(110,55,.2),0,.7);add(o,thump(130,62,.22),.33,.8);return fin(verb(o,.35,1.1,1.1,4200))}],
  fan:[1,i=>{const br=(d,f)=>{const o=B(d);for(const q of [1,1.004,.997])add(o,osc(d,f*q,1,R()),0,.4);lp(o,t=>500+2600*Math.min(1,t*14)*Math.exp(-t*1.4),.9);return amp(o,path(0,0,.025,1,d*.55,.75,d,0))},o=B(3.4),n=(t,d,...l)=>{for(const f of l)add(o,br(d,f),t,.4)};n(0,.16,293.66,440);n(.18,.16,293.66,440);n(.36,.3,392,493.88);n(.72,.3,440,554.37);n(1.08,2,293.66,440,587.33,739.99);for(const t of [0,.18,.36,.72,1.08])add(o,thump(120,58,.22),t,.7);add(o,chord(2,[[0,1174.66,.3],[.1,1479.98,.3],[.2,1760,.3],[.3,2349.32,.3]],bell),1.1,.55);return fin(verb(o,.4,1.6,1.4,4000),.2)}],
  vial:[2,i=>{const o=B(.42);add(o,modes(.3,[[2620,.2,.8],[4130,.14,.5],[6350,.08,.3]]),0,.8);add(o,env(osc(.12,glide(480,1050,.09)),.012,.09),.05,.6);add(o,env(osc(.1,glide(620,1350,.07)),.01,.07),.12,.4);return fin(verb(o,.16,.5,1,4500))}],
  // doors, walls, machines
  door:[2,i=>{const o=B(.95);add(o,clack(.6,1.3),0,.7);add(o,creak(.5,path(0,rr(150,190),.25,rr(230,300),.5,170)),.07,1.1);add(o,thump(105,52,.18),.6,1);add(o,clack(.5,1.5),.61,.45);return fin(verb(o,.32,.8))}],
  open:[2,i=>{const o=B(.6);add(o,clack(.8,1.2),0,.7);add(o,creak(.26,path(0,320,.26,520),.7),.03,.7);add(o,thump(170,85,.09),.24,.8);add(o,env(bp(noise(.1),900,1),.002,.07),.24,.4);return fin(verb(o,.22,.5))}],
  creak:[3,i=>{const d=rr(.9,1.4),f=rr(95,150);return fin(verb(creak(d,path(0,f,d*.4,f*1.7,d*.8,f*1.2,d,f*1.5),.7),.5,1.1,1.2,2200))}],
  knock:[2,i=>{const o=B(1);for(let k=0;k<3+i;k++){const t=k*rr(.16,.2),v=rr(.7,1);add(o,thump(165,92,.09,1),t,v*.7);add(o,modes(.12,[[330,.07,.6],[545,.055,.6],[905,.04,.5],[1480,.02,.3]]),t,v*.8)}add(o,grains(.8,6,500,1200),0,.2);return fin(verb(o,.4,.8,1.2,1700))}],
  wood:[4,i=>{const f=rr(210,290),o=modes(.16,[[f,.09,1],[f*1.72,.07,.7],[f*2.9,.045,.5],[f*4.6,.03,.3]]);add(o,env(bp(noise(.05),1900,1),.0005,.03),0,.8);add(o,grains(.15,5,1500,4200),.01,.35);return fin(verb(drv(o,1.4),.16,.35))}],
  bar:[3,i=>{const o=thump(120,58,.17,1.3);add(o,modes(.25,[[230,.14,.6],[415,.1,.45],[760,.07,.3]]),0,.6);add(o,grains(.24,7,900,3000),.01,.35);return fin(verb(drv(o,1.8),.3,.6,1,1900))}],
  // a fire axe going into a door: the blade bites, the panel answers, splinters fall
  chop:[4,i=>{const f=rr(150,200),o=B(.55);add(o,env(bp(noise(.05),glide(5200,1500,.04),.8),.0004,.03),0,1);add(o,thump(168,58,.16),0,1.25);add(o,modes(.3,[[f,.13,1],[f*1.63,.1,.8],[f*2.71,.06,.55],[f*4.4,.035,.35]]),.002,1);add(o,grains(.34,12,900,4200,.003,.014,2,1.1),.03,.6);add(o,creak(.12,path(0,210,.12,330),.6),.12,.25);return fin(verb(drv(o,2.1),.3,.6,1.1,2300))}],
  thud:[3,i=>{const o=thump(112,42,.27,1.1);add(o,env(lp(noise(.3),500),.002,.2),0,.4);return fin(verb(drv(o,2),.35,.8,1.2,1300))}],
  smash:[3,i=>{const o=B(1);add(o,env(lp(noise(.4),glide(5200,260,.24),.8),.0008,.3),0,1.2);add(o,thump(105,36,.3),0,1.1);for(let k=0;k<12;k++){const f=rr(190,850);add(o,modes(.12,[[f,.07,.8],[f*1.9,.05,.5],[f*3.3,.03,.35]]),Math.pow(R(),1.8)*.5,rr(.25,.75))}add(o,grains(.95,34,700,4500,.004,.02),.02,.75);return fin(verb(drv(o,2.4),.38,.95,1.2,2200))}],
  crack:[2,i=>{const o=grains(.2,16,1800,6000,.002,.01,2,2);add(o,modes(.12,[[1450,.05,.7],[2380,.04,.6],[3900,.03,.4]]),0,.8);add(o,thump(260,120,.04),0,.5);return fin(verb(o,.16,.35,1,4000))}],
  crunch:[3,i=>{const o=grains(.32,26,500,2700,.005,.02,2,1.2);add(o,thump(130,60,.09),0,.6);return fin(verb(drv(o,1.6),.14,.35))}],
  glass:[2,i=>{const o=B(1.05);add(o,env(hp(noise(.12),2600),.0003,.07),0,.9);const sh=(t,g,n)=>{const l=[];for(let k=0;k<n;k++)l.push([rr(1900,9500),rr(.05,.32),rr(.2,1)]);add(o,modes(.42,l),t,g)};sh(0,.5,18);for(let k=0;k<20;k++)sh(.03+Math.pow(R(),1.4)*.62,rr(.1,.34),3);add(o,thump(170,80,.08),0,.5);return fin(verb(o,.26,.8,1.1,5200))}],
  squish:[4,i=>{const o=wet(.36,12,260,1300);add(o,env(osc(.16,glide(170,62,.12)),.006,.13),0,.5);return fin(drv(o,1.6))}],
  spit:[2,i=>{const o=B(.6);add(o,voice({d:.24,f:path(0,130,.24,185),v:[0,'r',.24,'e'],k:.95,jit:.1,shim:.6,br:1.1,gr:.7,gf:36,a:path(0,0,.05,.8,.2,1,.24,0)}),0,.7);add(o,env(bp(noise(.14),glide(2600,700,.1),1.4),.002,.1),.23,1);add(o,wet(.25,7,500,2000),.25,.8);return fin(verb(o,.24,.5))}],
  acid:[2,i=>{const o=hp(noise(.75),2600);let g=0,k=0;for(let j=0;j<o.length;j++){if(!(j%90))g=R()<.35?rr(.6,1):rr(.05,.3);k+=(g-k)*.03;o[j]*=k}env(o,.02,.8);add(o,wet(.5,8,500,1500),0,.35);return fin(o)}],
  burst:[2,i=>{const o=B(.9);add(o,env(lp(noise(.4),glide(3400,180,.22),.8),.001,.32),0,1.2);add(o,thump(125,34,.32),0,1.2);add(o,wet(.8,26,220,1700),.02,1.1);return fin(verb(drv(o,2.4),.34,.8,1.1,1900))}],
  boom:[3,i=>{const d=1.5,o=B(d),bl=B(.03);for(let j=0;j<bl.length;j++){const t=j/SR;bl[j]=Math.exp(-t/.0035)*(1-t/.0035)}add(o,bl,0,1.6);add(o,env(lp(noise(d),glide(8000,240,.7),.7),.0008,1),0,2.1);add(o,env(bn(d,310,.6),.002,.6),0,1);add(o,env(osc(d,glide(110,36,.45)),.002,.9),0,.8);drv(o,3.2);add(o,grains(1.2,38,500,3800,.005,.03,1.5,1.3),.09,.32);return fin(verb(o,.5,1.6,1.5,2100),.2,42)}],
  hiss:[1,i=>{const o=hp(pink(1.7),1700);add(o,bp(noise(1.7),path(0,5200,1.7,2800),1),0,.6);return fin(amp(o,path(0,0,.05,1,.5,.75,1.7,0)))}],
  gas:[1,i=>{const d=2.6,o=hp(pink(d),900);add(o,bp(noise(d),t=>2400+500*Math.sin(TAU*t*2/2.2),.8),0,.5);return loop(o,.4)}],
  valve:[2,i=>{const o=B(1);for(let k=0;k<2;k++)add(o,creak(.34,path(0,520,.17,760,.34,600),1),k*.42,1);add(o,clack(.5,1.5),.8,.5);return fin(verb(o,.35,.8,1,3600))}],
  zap:[3,i=>{const d=.3,o=noise(d);let g=0;for(let j=0;j<o.length;j++){if(!(j%130))g=R()<.5?0:rr(.4,1);o[j]*=g*(((j/SR*120)%1)<.55?1:.15)}hp(o,1500);add(o,amp(lp(osc(d,120,1),2400),path(0,1,d,0)),0,.4);env(o,.0006,.26);return fin(verb(drv(o,2),.18,.4,1,4500))}],
  power:[1,i=>{const d=1.5,o=B(d);add(o,clack(.45,1.8),0,1);add(o,thump(140,60,.14),0,.9);const h=osc(d,path(0,26,.5,60,d,60),1);add(h,osc(d,path(0,52,.5,120.4,d,120),1),0,.6);amp(lp(h,path(0,200,.6,1500,d,600)),path(0,0,.35,1,.9,.45,d,0));add(o,h,.05,.55);for(const t of [.34,.43,.6])add(o,modes(.12,[[3400,.06,.5],[5100,.04,.4]]),t,.35);return fin(verb(o,.3,.8))}],
  pdown:[1,i=>{const d=1.3,o=B(d),h=osc(d,path(0,120,.9,34,d,24),1);add(h,osc(d,path(0,241,.9,69,d,48),2),0,.4);amp(lp(h,path(0,1900,.9,220,d,90)),path(0,1,.7,.7,d,0));add(o,h,.02,.7);add(o,clack(.42,1.9),0,1);add(o,thump(130,48,.2),.02,1);return fin(verb(o,.38,1.1,1.2,1800))}],
  freeze:[2,i=>{const l=[];for(let k=0;k<14;k++)l.push([rr(2600,8200),rr(.08,.4),rr(.2,.8)]);const o=modes(.5,l);amp(o,path(0,0,.03,1,.5,.6));add(o,env(hp(noise(.1),5000),.02,.08),0,.3);return fin(verb(o,.4,.9,1,6000))}],
  // the perks: a spark that jumps, a wall of air, ice going to pieces, a floor that answers
  arc:[3,i=>{const d=.36,o=B(d),z=noise(d);let g=0;for(let j=0;j<z.length;j++){if(!(j%70))g=R()<.45?0:rr(.5,1);z[j]*=g}add(o,env(hp(noise(.03),2800),.0003,.02),0,1.4);add(o,env(bp(z,glide(5200*rr(.9,1.1),1500,.2),.9),.001,.26),0,1.1);add(o,amp(lp(osc(d,118,1),3000),path(0,.9,.05,.5,d,0)),0,.32);add(o,thump(190,70,.07),0,.6);return fin(verb(drv(o,2.2),.22,.5,1,5200))}],
  gust:[2,i=>{const d=.6,o=bp(noise(d),path(0,420,.06,1700,.3,700,d,300),.7);amp(o,path(0,0,.02,1,.18,.55,d,0));add(o,thump(140,42,.26),0,1.1);add(o,env(lp(noise(.2),500),.002,.14),0,.8);return fin(verb(o,.26,.6,1.1,2400))}],
  shat:[3,i=>{const o=B(.85),l=[];for(let k=0;k<16;k++)l.push([rr(2200,8800),rr(.04,.22),rr(.2,1)]);add(o,modes(.3,l),0,.8);add(o,env(hp(noise(.08),3200),.0003,.05),0,.8);for(let k=0;k<14;k++)add(o,modes(.16,[[rr(2600,7600),rr(.03,.14),1],[rr(5000,9800),rr(.02,.08),.6]]),.03+Math.pow(R(),1.5)*.5,rr(.1,.3));add(o,thump(210,90,.06),0,.5);return fin(verb(o,.26,.7,1,6200))}],
  quak:[2,i=>{const o=B(1);add(o,thump(92,30,.4,1.2),0,1.5);add(o,env(lp(noise(.3),glide(1400,180,.2)),.001,.22),0,1);add(o,grains(.85,26,220,2200,.005,.02,2,1.3),.05,.8);return fin(verb(drv(o,2.2),.32,.7,1.1,1500))}],
  imm:[2,i=>{const o=modes(.12,[[1180,.05,.8],[1770,.04,.5],[430,.05,.6]]);add(o,env(bp(noise(.03),1500,1),.0004,.02),0,.4);return fin(o)}],
  rise:[2,i=>{const o=B(1.1);add(o,grains(.7,40,300,2200,.006,.03,1.5,.9),0,.9);add(o,thump(95,45,.22),0,.8);add(o,voice({d:.85,f:path(0,62,.5,96,.85,80),v:[0,'u',.5,'a',.85,'o'],k:.82,jit:.06,shim:.5,br:.5,gr:.6,gf:22,sub:.5,a:path(0,0,.35,1,.85,0)}),.2,.9);return fin(verb(lp(drv(o,1.8),2600),.3,.7))}],
  tv:[1,i=>{const d=1.3,o=bp(noise(d),2300,.6);add(o,hp(noise(d),5000),0,.3);let g=1,k=1;for(let j=0;j<o.length;j++){if(!(j%900))g=rr(.45,1);k+=(g-k)*.01;o[j]*=k}add(o,osc(d,118,2),0,.02);return fin(amp(o,path(0,0,.01,1,.9,.8,d,0)))}],
  phone:[1,i=>{const d=1.5,o=B(d);for(let k=0;k<24;k++)add(o,modes(.5,k&1?[[1185,.42,.6],[2960,.2,.35],[4620,.1,.2]]:[[1475,.42,.6],[3560,.2,.35],[5400,.1,.2]]),k*.04,.5);return fin(verb(o,.32,.9,1.1,4200),.1)}],
  alarm:[1,i=>{const d=1.15,o=B(d);for(const t of [0,.55]){const s=osc(.42,path(0,560,.05,640,.42,610),2);add(s,osc(.42,path(0,421,.05,482,.42,459),1),0,.7);add(o,amp(lp(s,2300,1.1),path(0,0,.02,1,.36,.95,.42,0)),t,.8)}return fin(verb(drv(o,1.5),.5,1.2,1.4,2200),.1)}],
  elev:[1,i=>{const d=2.7,o=lp(brown(d),260);gain(o,.5);const m=osc(d,path(0,34,.6,58,2.1,58,d,30),1);add(o,lp(m,900),0,.4);add(o,lp(osc(d,path(0,136,.6,232.4,2.1,232.4,d,120),1),1300),0,.2);add(o,grains(d,22,400,1900,.006,.02,2,1),0,.3);return fin(verb(amp(o,path(0,0,.35,1,2.1,.9,d,0)),.2,.5),.1)}],
  ding:[1,i=>fin(verb(bell(1.5,1318.5),.25,1,1,5000),.1)],
  thunder:[2,i=>{const d=4.2,o=brown(d);lp(o,path(0,2200,.5,900,d,320));const g=[];for(let t=0;t<=d;t+=.18)g.push(t,rr(.25,1)*Math.exp(-t*.75)*Math.min(1,t*6+.15));amp(o,path(...g));gain(o,3);if(i)add(o,env(lp(noise(.5),glide(4200,500,.3)),.004,.4),.03,.55);return fin(verb(drv(o,1.7),.5,2,1.9,1400),.4,55)}],
  flare:[2,i=>{const o=B(.85);add(o,grains(.1,12,3000,7500,.002,.008,1.5,1),0,.8);add(o,env(lp(noise(.75),path(0,700,.09,4200,.3,1700,.75,700),.8),.05,.62),.05,1);add(o,env(bp(noise(.6),260,1),.06,.5),.05,.8);return fin(verb(o,.18,.5))}],
  fire:[1,i=>{const d=3.4,o=lp(brown(d),600);gain(o,.32);add(o,bp(noise(d),700,.6),0,.3);add(o,grains(d,90,900,6500,.001,.007,1.4,1),0,.95);return loop(o,.4)}],
  crank:[2,i=>{const o=B(.16);add(o,clack(1.45,.5),0,.8);add(o,clack(1.2,.7),.07,.7);return fin(o)}],
  boing:[1,i=>{const d=1.05,o=osc(d,t=>(205+150*Math.min(1,t*3))*(1+.42*Math.exp(-t*3.4)*Math.sin(TAU*12.5*t)),3);add(o,osc(d,t=>(613+450*Math.min(1,t*3))*(1+.42*Math.exp(-t*3.4)*Math.sin(TAU*12.5*t)),0),0,.4);env(o,.004,1);add(o,clack(.7,1.4),0,.8);add(o,env(bp(noise(.2),1800,1),.002,.12),0,.5);return fin(verb(o,.24,.6))}],
  ambush:[4,i=>{const d=1.05,o=B(d),b=[830.6,739.99,932.33,783.99][i],cl=[[1,1.0595,1.4142,1.4983,2.1189],[1,1.0595,1.1225,1.5874,2],[1,1.122,1.4142,1.6818,2.2449],[1,1.0595,1.3348,1.4142,1.8877]][i];for(const q of cl)for(const u of [1,1.007])add(o,osc(d,t=>b*q*u*(t<.045?.62+.38*t/.045:1)*(1+.012*Math.sin(TAU*(8+q)*t)),1,R()),0,.2);bp(o,t=>2200-700*t,.55);amp(o,t=>Math.min(1,t/.006)*Math.exp(-t*2.6)*(1+.35*Math.sin(TAU*15*t)));add(o,env(bp(noise(.5),glide(5200,1500,.35),1.6),.001,.4),0,.5);add(o,thump(120,34,.45,1.2),0,1.5);return fin(verb(drv(o,2.4),.45,1.3,1.3,3000),.15)}],
  banner:[2,i=>{const d=1.7,o=B(d);add(o,thump(96,44,.9,.8),0,1);add(o,env(lp(noise(.7),glide(2600,240,.4)),.001,.55),0,1.1);for(const q of [1,1.005,1.498,2.003,2.12])add(o,env(lp(osc(d,65.4*q,1,R()),path(0,1900,d,320)),.004,1.4),0,.3);return fin(verb(drv(o,2.4),.45,1.6,1.6,1800),.3)}],
  drip:[4,i=>{const f=rr(900,1500),o=env(osc(.1,t=>f*(1+.9*Math.min(1,t/.03))),.002,.06);add(o,env(bp(noise(.02),3500,2),.0004,.01),0,.25);return fin(verb(o,.8,1.4,1.4,3600))}],
  drag:[2,i=>{const d=1.5,o=lp(noise(d),700);let g=0,k=0;for(let j=0;j<o.length;j++){if(!(j%2600))g=R()<.4?.15:rr(.5,1);k+=(g-k)*.0016;o[j]*=k}add(o,creak(d,path(0,70,d,95),.3),0,.35);return fin(verb(amp(o,path(0,0,.15,1,1.2,.8,d,0)),.5,1.1,1.3,1400))}],
  // feet: hard floor, boards, puddles, moss
  st0:[5,i=>{const o=B(.16);add(o,modes(.05,[[185*rr(.9,1.1),.028,.45],[430,.024,.55],[790,.016,.4]]),0,.8);add(o,env(bn(.03,rr(1700,2500),1.2),.0006,.015),0,.42);add(o,env(bp(noise(.09),rr(900,1500),.8),.02,.05),.035,.28);return fin(verb(o,.2,.35,1,2600))}],
  st1:[5,i=>{const f=rr(102,128),o=B(.18);add(o,modes(.14,[[f,.08,.6],[f*1.93,.07,.7],[f*3.1,.045,.6],[f*5.2,.03,.35]]),0,1);add(o,env(bn(.03,1200,1),.0008,.018),0,.4);if(i===2)add(o,creak(.12,path(0,240,.12,300),.4),.03,.3);return fin(verb(o,.18,.35,1,1800))}],
  st2:[5,i=>{const o=B(.2);add(o,modes(.05,[[170,.03,.7]]),0,.7);add(o,env(bp(noise(.1),glide(4200,1700,.08),.9),.006,.07),0,.6);add(o,env(osc(.05,glide(420,900,.04)),.006,.035),rr(.03,.06),.35);return fin(verb(o,.26,.5,1,3400))}],
  st3:[5,i=>{const o=wet(.16,5,220,800);add(o,thump(105,60,.06),0,.5);return fin(o)}],
  // ---- instruments and beds ----
  mbx:[1,i=>{const f=783.99,o=modes(2.1,[[f,1.9,1],[f*2.003,.8,.22],[f*3.01,.4,.1],[f*5.38,.14,.16],[f*8.9,.05,.1]],0);add(o,env(bp(noise(.012),4200,1),.0002,.006),0,.3);return fin(verb(o,.22,1.2,1,5200),.1)}],
  key:[1,i=>{const f=329.63,l=[];for(let n=1;n<=11;n++)for(const q of [1,1.0013]){const w=n*f*q*Math.sqrt(1+.00042*n*n);l.push([w,3.4/Math.pow(n,.75),Math.pow(n,-1.55)*(n===7?.3:1)*.5])}const o=modes(3.3,l,0);for(let j=0;j<160;j++)o[j]*=j/160;add(o,env(lp(noise(.05),750),.002,.035),0,.35);lp(o,2300);return fin(verb(o,.42,2.1,1.4,2600),.3)}],
  bas:[1,i=>{const d=.95,o=osc(d,55,1);add(o,osc(d,55,2,.25),0,.4);add(o,osc(d,110.3,1),0,.6);lp(o,t=>260+1900*Math.exp(-t*11),1.1);env(o,.004,.85);return fin(drv(o,2.2),.05,45)}],
  kik:[1,i=>{const o=thump(150,46,.27,.35);add(o,env(bp(noise(.012),2600,1),.0003,.007),0,.3);return fin(drv(o,2.1),.012,45)}],
  tom:[1,i=>{const o=env(osc(.5,glide(150,82,.18)),.002,.42);add(o,env(lp(noise(.12),900),.001,.08),0,.4);return fin(verb(drv(o,1.8),.35,.9,1.3,1500))}],
  snr:[2,i=>{const o=env(bp(noise(.26),1900,.6),.0006,.17);add(o,env(osc(.12,glide(260,170,.05)),.001,.09),0,.7);return fin(verb(drv(o,1.8),.3,.5,1.2,2600))}],
  hat:[2,i=>fin(env(hp(noise(.07),6800),.0004,.045))],
  ank:[2,i=>{const f=i?395:330,o=modes(1,[[f,.5,.7],[f*1.51,.42,.7],[f*2.33,.35,.6],[f*3.17,.25,.5],[f*4.71,.16,.4],[f*6.9,.09,.3]]);add(o,env(bp(noise(.05),2400,.8),.0004,.03),0,.8);return fin(verb(drv(o,1.6),.4,1.3,1.4,2400),.1)}],
  str:[1,i=>{const d=.72,o=B(d);for(const q of [.994,.998,1,1.003,1.007])add(o,osc(d,t=>220*q*(1+.004*Math.sin(TAU*6*t)),1,R()),0,.3);lp(o,t=>700+2300*Math.exp(-t*7),1);amp(o,path(0,0,.018,1,.2,.55,d,0));return fin(verb(o,.42,1.2,1.3,2600),.1)}],
  rsr:[1,i=>{const d=2.4,o=bp(noise(d),glide(260,5200,d),1.6);for(const q of [1,1.0595,1.4142])add(o,osc(d,t=>110*q*Math.pow(2,t/d*1.6),1,R()),0,.16);amp(o,t=>Math.pow(t/d,2.2));return fin(verb(o,.3,.9),.03)}],
  // eight-second beds: every partial fits the loop a whole number of times
  pad:[1,i=>{const d=8,o=B(d*2),q=f=>Math.round(f*d)/d;for(const [f,g] of [[55,.7],[55.25,.6],[54.75,.6],[82.5,.5],[82.75,.45],[110.25,.5],[109.75,.5],[164.75,.3],[220.25,.16]])add(o,osc(d*2,q(f),1,R()),0,g*.3);lp(o,t=>560+300*Math.sin(TAU*t/8)+120*Math.sin(TAU*t*3/8+1),.9);hp(o,60);const r=o.slice(d*SR);return gain(r,.2/loudOf(r))}],
  chr:[1,i=>{const d=8,s=B(d*2),q=f=>Math.round(f*d)/d;for(const f of [110,110.5,109.625,165,164.5,220.25,219.75,130.875])add(s,osc(d*2,q(f),1,R()),0,.2);const n=pink(d*2);for(let j=0;j<s.length;j++)s[j]+=n[j]*.06;const o=bp(s.slice(),t=>420+110*Math.sin(TAU*t/8),5);add(o,bp(s.slice(),t=>860+120*Math.sin(TAU*t/4+1),7),0,.6);add(o,bp(s,2500,8),0,.12);amp(o,t=>.72+.28*Math.sin(TAU*t/4));const r=o.slice(d*SR);return gain(r,.2/loudOf(r))}],
  rain:[1,i=>{const d=5.4,o=bp(noise(d),1500,.35);add(o,hp(noise(d),3500),0,.3);add(o,lp(brown(d),320),0,.12);add(o,grains(d,150,1800,6000,.001,.005,2,1),0,.5);return loop(o,.4)}],
  // the end of the world, some streets away: a siren nobody turns off, a helicopter, a voice in the static
  siren:[1,i=>{const d=5.4,f=path(0,170,1.8,500,3.3,520,d,200),o=osc(d,f,1);add(o,osc(d,t=>f(t)*1.009,1,.3),0,.7);add(o,osc(d,t=>f(t)*.5,3),0,.5);lp(o,1050,.8);amp(o,path(0,0,.6,1,3.7,.9,d,0));return fin(verb(o,.8,2.4,2,1300),.3,55)}],
  radio:[2,i=>{const d=1.9,o=bp(noise(d),2300,.9);amp(o,t=>.34+.26*Math.sin(TAU*3.1*t+i)*Math.sin(TAU*7.3*t));const w=bp(voice({d:1.4,f:t=>(i?128:108)+14*Math.sin(t*9+i),v:[0,'a',.2,'e',.42,'o',.6,'i',.85,'a',1.05,'u',1.4,'e'],br:.3,a:path(0,0,.05,1,.3,.4,.42,1,.7,.2,.8,1,1.15,.6,1.4,0)}),1500,1.4);add(o,drv(gain(w,2),3),.2,.8);add(o,env(osc(.1,1180),.003,.09),0,.3);return fin(hp(lp(o,3400),500),.05)}],
  heli:[1,i=>{const d=2.4,o=brown(d);gain(o,1.2);add(o,bp(noise(d),900,.8),0,.35);amp(o,t=>{const p=(t*11)%1;return .16+.95*Math.exp(-p*7)});add(o,osc(d,88,1),0,.07);return loop(lp(o,1500),.4)}],
  hum:[1,i=>{const d=4,o=B(d*2);for(const [f,g] of [[60,.8],[120,1],[180,.35],[240,.45],[360,.25],[480,.12],[720,.07]])add(o,osc(d*2,f,0,R()),0,g);const n=bp(noise(d*2),2900,2);for(let j=0;j<o.length;j++)o[j]+=n[j]*.05*(.5+.5*Math.sin(TAU*120*j/SR));amp(o,t=>.86+.14*Math.sin(TAU*t*3/4));const r=o.slice(d*SR);return gain(r,.2/loudOf(r))}],
  wind:[1,i=>{const d=8.4,s=pink(d),o=bp(s.slice(),t=>330+170*Math.sin(TAU*t/8)+90*Math.sin(TAU*t*3/8+2),2.2);add(o,bp(s,t=>760+260*Math.sin(TAU*t/4+1),5),0,.3);amp(o,t=>.65+.35*Math.sin(TAU*t/4+.6));return loop(o,.4)}],
  flsh:[1,i=>{const d=5.4,o=lp(brown(d),260);gain(o,.35);add(o,wet(d,40,170,800),0,.6);for(let t=.1;t<d-.6;t+=1.25){add(o,thump(58,30,.24,.5),t,1);add(o,thump(52,27,.24,.4),t+.27,.7)}return loop(lp(o,1300),.4)}],
 };
 const names=Object.keys(X);
 // same name and number: always the same sound
 const make=(n,i)=>{let h=7+i*7919;for(const c of n)h=Math.imul(h,31)+c.charCodeAt(0)|0;sd=h;return X[n][1](i)};
 return{SR,names,count:n=>X[n][0],make};
}
