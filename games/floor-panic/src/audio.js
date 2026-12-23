// ================= sound: playing, mixing, the beds and the music (synth.js makes the raw sounds) =================
let AC=null,adOn=false;
const AU={b:{},q:{},lp:{},n:0,k:0,mt:0,mi:0,fl:0,fi:0,ring:0,far:6,cgh:9,fr:18000,left:-1};
// how loud, how much the pitch wanders, seconds before the same sound may come again, how many at once
const MIXT={_:[.35,.04,.05,3],
 pistol:[.32,.03,.02,5],smg:[.3,.05,.02,6],magnum:[.78,.03,.05,3],shotgun:[.96,.03,.05,3],ar:[.5,.04,.02,6],rifle:[.94,.03,.05,3],lmg:[.6,.04,.02,6],gl:[1,.04,.05,3],tail:[.3,.05,.2,3],ign:[.35,.06,.3,1],empty:[.22,.05,.1,2],rel:[.26,.04,.1,2],reld:[.3,.04,.1,2],shell:[.24,.05,.08,4],swap:[.2,.05,.05,2],cock:[.4,.02,.1,1],
 hit:[.36,.09,.028,5],hitp:[.3,.09,.028,4],hitc:[.42,.09,.028,4],head:[.6,.05,.035,4],zdie:[.42,.08,.05,4],fizz:[.16,.1,.07,4],thk:[.35,.08,.04,4],ping:[.12,.1,.035,4],fuse:[.2,.08,.06,4],
 bark:[.46,.06,.12,2],whine:[.24,.05,.3,2],growl:[.34,.05,.3,2],yelp:[.36,.05,.3,1],
 groan:[.32,.07,.25,3],snarl:[.38,.08,.2,3],brute:[.44,.05,.3,2],gurg:[.32,.08,.25,2],grr:[.4,.06,.3,2],lurk:[.4,.06,.8,2],shade:[.38,.08,.15,3],wail:[.5,.05,.4,2],scream:[.6,.04,.4,1],roar:[.85,.05,.4,2],giggle:[.34,.06,.35,2],squeak:[.16,.12,.06,4],horde:[.8,.03,1.5,1],
 hurt:[.5,.06,.12,2],cough:[.3,.05,2,1],jump:[.12,.08,.08,2],land:[.24,.08,.05,2],beat:[.62,.02,.4,1],hbeat:[.5,.03,.25,2],heal:[.42,0,.2,1],turn:[.85,0,1,1],
 cash:[.12,.05,.045,4],buy:[.34,0,.1,2],pick:[.22,.02,.06,2],deny:[.22,0,.15,1],click:[.15,.04,.03,2],tick:[.035,.1,.02,3],slot:[.1,.1,.03,3],combo:[.13,0,.05,3],perk:[.34,0,.2,1],toast:[.3,0,.3,1],win:[.4,0,.3,1],fan:[.55,0,1,1],vial:[.2,.04,.06,3],
 door:[.42,.05,.15,2],open:[.4,.06,.08,3],creak:[.32,.08,.3,2],knock:[.45,.06,.3,2],wood:[.45,.07,.03,4],bar:[.42,.07,.06,3],thud:[.52,.07,.07,3],smash:[.72,.05,.12,3],crack:[.42,.06,.05,3],crunch:[.42,.08,.05,3],glass:[.55,.05,.15,2],squish:[.4,.09,.06,4],spit:[.4,.07,.1,3],acid:[.18,.08,.12,3],burst:[.72,.06,.08,3],boom:[1,.05,.06,3],hiss:[.3,.04,.2,2],valve:[.26,.05,.25,2],zap:[.26,.08,.08,3],power:[.55,0,.3,1],pdown:[.55,0,.3,1],freeze:[.18,.06,.2,2],imm:[.26,.05,.06,2],rise:[.5,.06,.12,3],tv:[.28,.02,.3,1],phone:[.34,0,.3,2],alarm:[.34,0,.4,1],elev:[.42,0,1,1],ding:[.24,0,.3,1],thunder:[.4,.08,1,1],flare:[.42,.05,.1,2],crank:[.24,.06,.08,3],boing:[.5,.04,.3,1],ambush:[.92,.04,.35,1],banner:[.55,.02,.4,1],drip:[.12,.1,.1,3],drag:[.3,.06,.5,1],chop:[.7,.06,.05,3],meow:[.26,.07,.4,2],arc:[.4,.07,.05,3],gust:[.5,.05,.2,2],shat:[.42,.08,.05,4],quak:[.66,.05,.2,2],blip:[.16,.02,.03,4],kik:[.5,0,0,6],snr:[.28,0,0,4],hat:[.14,0,0,6],bas:[.36,0,0,6],key:[.3,0,0,14],str:[.26,0,0,6],tom:[.4,.02,0,4],
 st0:[.1,.06,.05,3],st1:[.13,.06,.05,3],st2:[.1,.07,.05,3],st3:[.13,.07,.05,3],mbx:[.34,0,0,8],ank:[.2,.05,.2,2],rsr:[.3,0,1,1],siren:[.2,.05,4,1],radio:[.24,.05,1,1],far:[.55,.08,.5,2]};
const S={};for(const n in MIXT)S[n]=(q,o)=>snd(n,q,o);
// ---- making the sounds in the background, the ones you hear first come first ----
function sndMake(){
 if(AU.left>=0)return;const L=synthLib(),A='click st0 pistol door banner key pad bas kik rain hum groan hit head zdie fizz thk cash pick hurt empty rel reld wind chr thud glass ambush smash snarl swap jump land beat heal win toast shell horde open creak buy cock smg shotgun magnum hat snr str'.split(' '),J=[];
 for(const n of A)J.push([n,0]);for(const n of L.names)if(!A.includes(n))J.push([n,0]);for(const n of [...A,...L.names.filter(n=>!A.includes(n))])for(let i=1;i<L.count(n);i++)J.push([n,i]);
 AU.left=J.length;AU.b.far=AU.b.boom=[];const got=(n,i,a)=>{(AU.b[n]||(AU.b[n]=[])).push(a);AU.left--};
 const here=()=>{const t=performance.now();while(J.length&&performance.now()-t<5){const j=J.shift();try{got(j[0],j[1],L.make(j[0],j[1]))}catch(e){AU.left--}}if(J.length)setTimeout(here,24)};
 try{const w=new Worker(URL.createObjectURL(new Blob(['const L=('+synthLib+')();let J=[];const go=()=>{const j=J.shift();if(!j){close();return}try{const a=L.make(j[0],j[1]);postMessage([j[0],j[1],a],[a.buffer])}catch(e){postMessage([j[0],j[1]])}setTimeout(go,0)};onmessage=e=>{J=e.data;go()}'],{type:'text/javascript'})));
  let n=0;w.onmessage=e=>{n++;const [a,b,c]=e.data;if(c)got(a,b,c);else AU.left--;if(n>=J.length)w.terminate()};w.onerror=()=>{w.terminate();J.splice(0,n);here()};w.postMessage(J)}catch(e){here()}}
const sbuf=(n,i=0)=>{const l=AU.b[n];if(!l||!l.length)return null;let a=l[i];if(a&&!a.duration){const b=AC.createBuffer(1,a.length,32000);b.getChannelData(0).set(a);l[i]=a=b}return a};
// ---- the desk: sounds, beds and music, a filter for a muffled head, a limiter ----
function initAudio(){
 if(AC){if(AC.state!=='running'&&!document.hidden){const p=AC.resume();if(p&&p.catch)p.catch(()=>{})}return}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{AC=new C()}catch(e){return}
 const g=(v,to)=>{const n=AC.createGain();n.gain.value=v;n.connect(to);return n},c=AC.createDynamicsCompressor(),f=AC.createBiquadFilter();
 AU.out=g(0,AC.destination);c.threshold.value=-9;c.knee.value=6;c.ratio.value=12;c.attack.value=.0015;c.release.value=.14;c.connect(AU.out);
 f.type='lowpass';f.frequency.value=18000;f.Q.value=.3;f.connect(c);AU.flt=f;AU.ui=g(1,c);AU.sfx=g(1,f);AU.amb=g(1,f);AU.dk=g(1,f);AU.mus=g(1,AU.dk);setVol()}
const VOLC=[0,.12,.27,.48,.72,1],volOf=(k,d)=>VOLC[clamp(SV[k]==null?d:SV[k],0,5)];
function setVol(){if(!AC||!AU.out)return;const t=AC.currentTime,s=(n,v)=>{n.gain.cancelScheduledValues(t);n.gain.setValueAtTime(v,t)},v=volOf('vs',5);s(AU.out,SV.mute||adOn?0:.8);s(AU.sfx,v);s(AU.ui,v);s(AU.amb,v);s(AU.mus,volOf('vm',4)*1.35)}
document.addEventListener('visibilitychange',()=>{if(AC){if(document.hidden)AC.suspend();else initAudio()}});
for(const e of ['pointerup','touchend','click'])addEventListener(e,()=>initAudio());// touch screens only allow sound from here
// q: where it comes from, an x or anything that has one. o: v loudness, r pitch, dl delay, lp muffled, pan, ui
function snd(n,q,o){
 if(!AC||SV.mute||adOn||AC.state!=='running')return 0;const l=AU.b[n];if(!l||!l.length)return 0;o=o||{};
 const m=MIXT[n]||MIXT._,t=AC.currentTime+(o.dl||0),k=AU.q[n]||(AU.q[n]={t:-9,c:0,i:-1});if(!o.dl&&t-k.t<m[2]||k.c>=m[3]+(o.dl?3:0)||AU.n>36)return 0;k.t=t;
 let i=Math.random()*l.length|0,v=m[0]*(o.v||1)*rnd(.9,1.1),pan=o.pan||0,fr=o.lp||0;if(l.length>1&&i===k.i)i=(i+1)%l.length;k.i=i;
 const x=q==null?null:typeof q==='number'?q:q.x;if(x!=null&&P){const d=x-P.x,a=Math.abs(d);pan=clamp(d/135,-.8,.8);v*=a<50?1:Math.max(.14,1-(a-50)/250);if(a>150&&!fr)fr=Math.max(1600,9500-(a-150)*45)}
 if(!o.ui&&onT()){v*=.28;fr=Math.min(fr||1300,1300)}// the title: a fight somewhere behind the wall
 if(v<.006)return 0;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=sbuf(n,i);s.playbackRate.value=(o.r||1)*(1+(Math.random()*2-1)*m[1]);g.gain.value=v;s.connect(g);let e=g;
 if(fr){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=fr;e.connect(f);e=f}
 if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;e.connect(p);e=p}
 e.connect(o.ui?AU.ui:AU.sfx);k.c++;AU.n++;s.onended=()=>{k.c--;AU.n--;e.disconnect()};s.start(t);return 1}
// big sounds push the music down for a moment
function duck(v=.35,h=.3){if(!AC||!AU.dk||onT())return;const g=AU.dk.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.015);g.setTargetAtTime(1,t+h,.45)}
// ---- who sounds like what ----
const ZV={walk:['groan',1],haz:['groan',.84],spit:['gurg',1.12],bloat:['gurg',.74],shld:['groan',.9],run:['snarl',1],gold:['snarl',1.3],cling:['snarl',1.16],scream:['snarl',1.22],crawl:['gurg',1],brute:['brute',1],stalk:['brute',.88],boss:['brute',.82],zero:['brute',.92],king:['shade',.62],bteddy:['grr',.7],teddy:['grr',1],doll:['giggle',1,.6],pupp:['giggle',.8,.6],rat:['squeak',1],ghost:['wail',1.12,.6],shade:['shade',1],queen:['gurg',.58],egg:['squish',1],heart:['hbeat',1],tent:['squish',.8]};
const FEET=['st0','st1','st2','st1','st3'],SOFT=new Set(['heart','egg','tent','queen']),CLOTH=new Set(['teddy','bteddy']),PLAST=new Set(['doll','pupp','mann']),AIRY=new Set(['shade','ghost','king']);
Object.assign(S,{
 groan(z){const v=ZV[z&&z.type]||ZV.walk;snd(v[0],z,{r:v[1],v:v[2]||1})},
 hit(z){const y=z&&z.type;if(PLAST.has(y))snd('hitp',z);else if(CLOTH.has(y))snd('hitc',z);else{snd('hit',z,AIRY.has(y)?{r:1.35,v:.7}:0);if(SOFT.has(y))snd('squish',z,{v:.5})}},
 head(z){snd('head',z,PLAST.has(z&&z.type)?{r:1.25}:0);if(z&&PLAST.has(z.type))snd('hitp',z,{r:.8})},
 zdie(z){const y=z&&z.type,big=z&&z.t&&z.t.m>=2.6&&z.t.m<90;if(y==='rat')snd('squeak',z,{r:.72,v:1.6});else if(PLAST.has(y)){snd('crack',z,{v:.8});snd('giggle',z,{r:.58,v:.7})}else if(CLOTH.has(y)){snd('hitc',z,{r:.6,v:1.3});snd('grr',z,{r:.8})}else if(AIRY.has(y))snd('shade',z,{r:.62,v:1.3});else if(SOFT.has(y)){snd('squish',z,{r:.7,v:1.5});snd('burst',z,{v:.5,r:1.2})}else snd('zdie',z,{r:big?.68:y==='run'||y==='cling'||y==='gold'?1.22:y==='crawl'?1.1:1,v:big?1.4:1})},
 roar(z){const y=z&&z.type;duck(.3,.7);snd('roar',z,{r:{bteddy:.76,zero:.88,queen:1.12,king:1.2,stalk:1.05}[y]||1});if(y==='bteddy')snd('grr',z,{r:.6,v:1.2});else if(y==='king')snd('shade',z,{r:.6,v:1.2});else if(y==='queen')snd('gurg',z,{r:.6,v:1.3})},
 scream(z){duck(.4,.4);snd('scream',z)},
 horde(){duck(.3,1.6);snd('horde')},
 ambush(q){duck(.12,.5);snd('ambush',q)},
 banner(){duck(.45,.5);snd('banner')},
 boom(q){duck(.2,.5);snd('boom',q);const x=q==null?0:Math.abs((typeof q==='number'?q:q.x)-P.x);if(x<95)AU.ring=Math.max(AU.ring,1.1-x/140)},
 smash(q){duck(.45,.3);snd('smash',q)},
 step(){const n=ST?'st0':room?(SGI===4?'st3':'st1'):FEET[SGI];AU.ft=!AU.ft;snd(n,null,{r:AU.ft?.96:1.05,pan:AU.ft?-.1:.1})},
 combo(n){snd('combo',null,{r:Math.pow(2,Math.min(9,n-2)*2/12)})},
 note(f,k=1,dl=0){snd('mbx',null,{r:f/783.99,v:k,dl})},
 flame(){if(AU.fl<=0)snd('ign');AU.fl=.26},
 tail(l){snd('tail',null,{v:[0,0,0,.45,.85,1.1][l]});if(l>3)duck(.5,.12)},
 fire(){AU.fi=.8},
 rel(){const g=P&&P.g,t=P?P.rlMax:1;if(g==='shotgun'||g==='launcher')for(let i=0;i<4;i++)snd('shell',null,{dl:.12+i*t*.2,r:g==='launcher'?.72:1});else snd('rel',null,{r:g==='lmg'||g==='flamer'?.76:g==='pistol'||g==='magnum'?1.1:1})},
 reld(){const g=P&&P.g;if(g==='shotgun'||g==='launcher')snd('cock',null,{v:.75});else snd('reld',null,{r:g==='lmg'||g==='flamer'?.78:g==='pistol'?1.12:1})},
 buy(gun){snd('buy',null,{ui:1});if(gun)snd('cock',null,{dl:.32,ui:1})},
 win(){duck(.4,.7);snd('win',null,{ui:1})},fan(){duck(.05,3);snd('fan',null,{ui:1})},perk(){snd('perk',null,{ui:1})},toast(){snd('toast',null,{ui:1})},deny(){snd('deny',null,{ui:1})},click(){snd('click',null,{ui:1})},slot(){snd('slot',null,{ui:1})},pick(){snd('pick',null,{ui:1})},
 ring(q){snd('tv',q)},turn(){duck(0,3);snd('turn')},
});
// ---- the beds: weather, wires, breathing walls. They fade in and out on their own ----
function bed(n,v,tc=.5,r=1,bus='amb'){
 let l=AU.lp[n];if(!l){if(v<.003)return;const b=sbuf(n);if(!b)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=r;g.gain.value=0;s.connect(g);g.connect(AU[bus]);s.start(0,Math.random()*b.duration);l=AU.lp[n]={s,g,v:0,r,z:0}}
 const t=AC.currentTime;if(v<.003)v=0;if(Math.abs(l.v-v)>.004||!v&&l.v){l.v=v;l.g.gain.setTargetAtTime(v,t,tc);l.z=t}
 if(l.r!==r){l.r=r;l.s.playbackRate.setTargetAtTime(r,t,.3)}
 if(!l.v&&t-l.z>tc*7+1){try{l.s.stop()}catch(e){}l.g.disconnect();delete AU.lp[n]}}
// ---- the music listens to how close the dead are ----
// letters are semitones, m is the root of the building. m: the tune, c: a chord root per bar, b: bass when they come, k n: drums
const SONG=[
 {r:0,q:.37,f:.218,m:'m..p..o.h.......m..p..r.s...r...t..p..o.m...i...k.....l.m.......',c:'mhmrpikm',b:'m.mm.m.k',k:'x..x.x..',n:'....x...',d:'kik',s:'snr'},
 {r:-2,q:.46,f:.24,m:'m.......n.......m.....h.........m.......s.......r.......n.......',c:'mmnnmmsn',b:'m...m..n',k:'x...x.x.',n:'..x...x.',d:'kik',s:'tom'},
 {r:-3,q:.33,f:.2,m:'m.m.....s...r...m.m.....n.......m.m.....s...t...v...s...n.......',c:'mmsrmmnn',b:'mmmmsmmr',k:'x.x.x.x.',n:'..x...x.',d:'kik',s:'ank'},
 {r:-1,q:.35,f:.215,m:'t...q...m...q...r...o...l.......t...q...m...p...o.......m.......',c:'mmkhmmhm',b:'m..m..t.',k:'x..x..x.',n:'...x...x',d:'tom',s:'hitp'},
 {r:-5,q:.45,f:.235,m:'m...........n...m...........l...m.......p.......o.......n.......',c:'mmnnmmln',b:'m..mm..n',k:'x...x...',n:'.x...x..',d:'hbeat',s:'tom'}];
// behind a locked door with a trader: warm, slow, somebody left a radio on
const REST={c:[[3,7,10,14],[0,3,7,10],[5,8,12,15],[-2,2,5,8],[3,7,10,14],[0,3,7,12],[5,8,12,17],[7,11,14,17]],a:[0,-1,1,2,-1,3,2,-1],m:'t..w..y.t...r.p.r..u..w.r.......t..w..y.w...t.w.u..r..t.q.......'};
const nt=c=>c.charCodeAt(0)-109;
const mus=(n,st,v,t)=>{if(v<.004)return;const b=sbuf(n,AU.b[n]?Math.random()*AU.b[n].length|0:0);if(!b)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=Math.pow(2,st/12);g.gain.value=v;s.connect(g);g.connect(AU.mus);s.start(Math.max(t,AC.currentTime));s.onended=()=>g.disconnect()};
const resting=()=>!onT()&&!room&&cur.type==='shop'&&state!=='dead'&&!P.dead;
function musStep(i,t,boss){
 const g=SONG[SGI],k=AU.k,b=i>>3,s=i&7,sf=(a,z)=>clamp((k-a)/(z-a),0,1);
 if(resting()){const c=REST.c[b],n=REST.a[s],w=t+(s&1?.035:0);if(n>=0)mus('key',c[n]-7,.075,w);if(s===0)mus('bas',c[0]>4?c[0]-12:c[0],.1,t);const q=REST.m[i];if(q!=='.')mus('key',nt(q)+5,.12,w);return .3}
 const dead=P.dead||state==='dead'||state==='win',t1=dead||onT()?0:sf(.1,.34),t2=sf(.38,.68),t3=sf(.66,.94),calm=1-t1,ch=nt(g.c[b]),q=g.m[i],lul=cur.lul>0&&!onT();
 const d=onT()||dead?.44:boss?.188:lerp(g.q,g.f,k);
 if(lul||P.dead&&state==='play')return d;
 if(q!=='.'&&calm>.05)mus('key',nt(q)+g.r+5,(onT()?.17:.13)*calm,t+rnd(0,.012));
 if(s===0&&calm>.2)mus('bas',g.r+ch,.09*calm,t);
 if(t1>0){const n=g.b[s];if(n!=='.')mus('bas',g.r+ch+nt(n),.15*t1,t);if(g.k[s]==='x')mus(g.d,0,(g.d==='hbeat'?.17:.2)*t1,t)}
 if(t1>0&&t2>0){if(g.n[s]==='x')mus(g.s,0,.12*t2,t);mus('hat',s&1?3:0,.036*t2*(s&1?.6:1),t);if(t3>0)mus('hat',5,.02*t3,t+d/2)}
 if(t1>0&&t3>0&&(s===0||s===3||s===6&&b&1)){mus('str',g.r+ch,.075*t3,t);mus('str',g.r+ch+(s?6:1),.055*t3,t)}
 if(boss){mus('str',g.r+ch+12+(s&1),.03,t);if(s===4)mus('ank',b&1?-5:-7,.1,t);if(i%32===28)for(let j=0;j<4;j++)mus('tom',j*-2,.14,t+j*d)}
 return d}
// far away: somebody upstairs, pipes, things you cannot place
const FARS=[['knock','creak','feet','groan','door','drag','glass','siren','guns','guns'],['creak','feet','drip','shade','knock','lurk','drag','siren'],['drip','valve','ank','gurg','thud','drip','creak','siren','guns','guns'],['creak','feet','squeak','knock','giggle','drag','door','siren'],['squish','drip','gurg','creak','hbeat','brute','drip','guns']];
function farOff(){const n=pick(FARS[SGI]),pan=rnd(-.75,.75);if(n==='feet'){const k=ri(4,7),r=rnd(.75,.9),g=rnd(.42,.6);for(let i=0;i<k;i++)snd('thk',null,{dl:i*g+.01,lp:420,v:.8,r,pan:clamp(pan+(i-k/2)*.12,-.9,.9)})}else if(n==='guns'){const k=ri(4,11),r=rnd(.7,.85),g=rnd(.09,.16);for(let i=0;i<k;i++)snd('ar',null,{dl:i*g+.01+(i>k*.6?.35:0),lp:520,v:.32,r,pan})}else if(n==='siren')snd(n,null,{lp:900,v:.8,pan});else snd(n,null,{lp:n==='drip'?3200:rnd(420,760),v:n==='drip'?1:.55,r:rnd(.78,.92),pan})}
// every frame
function sndTick(dt){
 if(!AC||AC.state!=='running'||!cur||!P)return;const t=AC.currentTime,ti=onT(),on=!ti&&(state==='play'||state==='stairs'||state==='ride'),pl=state==='play'&&!ti;
 AU.fl-=dt;AU.fi-=dt;AU.ring=Math.max(0,AU.ring-dt);
 const boss=pl&&!room&&cur.ev.boss&&cur.ev.aw&&!cur.ev.done,hot=pl&&!P.dead?Z.reduce((n,z)=>n+(z.dead||z.slp||['idle','lurk','down','ceil','zzz'].includes(z.st)||Math.abs(z.x-P.x)>240?0:z.type==='rat'?.3:1),0):0;
 const k=boss?1:P.dead?0:Math.min(1,Math.max(hot/5,pl?thrill():0));AU.k+=(k-AU.k)*Math.min(1,dt*(k>AU.k?1.7:.42));
 // your head: menus, blasts and the infection close the filter
 const q=ti?0:infP(),mn=!ti&&['pause','opt','pad','bag'].includes(state),fr=mn?620:P.dead&&state==='play'?420:AU.ring>.12?560:pl&&q>=70?lerp(7000,2400,Math.min(1,(q-70)/28)):18000;
 if(fr!==AU.fr){AU.flt.frequency.setTargetAtTime(fr,t,fr>AU.fr?.35:.05);AU.fr=fr}
 // beds
 let nf=0;if(!room)for(const q of cur.props)if(q.k==='drumf')nf=Math.max(nf,.4-Math.abs(q.x-P.x)/260);
 const o=room?1.25:1,g=cur.gas,gn=on&&g&&g.on&&!g.off?clamp(1.1-Math.abs(P.x-g.x)/220,.12,1):0,fb=AU.fi>0?1:Math.max(on&&FLA.length?.45:0,on||ti?nf:0,on||ti?[.13,0,.04,.07,.03][SGI]:0),rs=resting();
 bed('rain',[.008,.1,.01,.008,.006][SGI]*o*(ti?1.2:1),1);bed('heli',FE.he&&(on||ti)?FE.he.k*.13:0,.3);bed('wind',[.075,.07,.085,.075,.1][SGI],1);bed('hum',on&&SGI<4&&!room?.022*(cur.pwA==null?1:cur.pwA):0,.25);bed('flsh',!ti&&SGI===4?.18:0,1);
 bed('gas',gn*.2,.4);bed('fire',fb*.2,.35);bed('flm',AU.fl>0?.22:0,.04,1,'sfx');
 bed('pad',rs?.03:P.dead?.05:(.085+.03*AU.k)*[1,1,1.35,1,1.4][SGI],.8,Math.pow(2,SONG[SGI].r/12),'mus');bed('chr',rs?0:ti?.045:boss?.085:P.dead||state==='dead'?.05:.015+.05*AU.k,1.2,Math.pow(2,SONG[SGI].r/12),'mus');
 // far away noises, only while it is quiet; coughing when it gets bad
 if(pl&&!P.dead&&AU.k<.3&&!rs&&!evBusy()&&(AU.far-=dt)<=0){AU.far=rnd(7,15);farOff()}
 if(pl&&!P.dead&&q>=55&&(AU.cgh-=dt)<=0){AU.cgh=rnd(9,16)-q*.05;S.cough()}
 if(state==='busy')return;if(AU.mt<t-.25)AU.mt=t+.05;while(AU.mt<t+.14){AU.mt+=musStep(AU.mi,AU.mt,boss);AU.mi=(AU.mi+1)%64}}
function toggleMute(){SV.mute=SV.mute?0:1;initAudio();setVol();save()}
