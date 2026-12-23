'use strict';
// Renders every sprite once and packs them into one deflated blob for the game (art.js).
const fs=require('fs'),zlib=require('zlib'),H=require('./human.js'),{render,crop,PRIO,sheet}=H,P=require('./player.js'),{T,build}=require('./types.js'),N=require('./npc.js'),PR=require('./props.js');
const WT=require('worker_threads'),t0=Date.now(),W=4;let groups={},A=[],NN=[],total=0;
const ONLY=WT.isMainThread?null:new Set(WT.workerData.only);const want=g=>ONLY&&ONLY.has(g);
const ALL=[];// filled below: [name, cost, fn]
const job=(n,cost,fn)=>ALL.push([n,cost,fn]);
const add=(g,f,x={})=>{groups[g].fr.push([f.w,f.h,f.ox,f.oy,...(x.e||[])]);A.push(f.a);NN.push(x.flat?new Uint8Array(f.n.length):f.n);total+=f.w*f.h;return groups[g].fr.length-1};
const grp=(g,o={})=>groups[g]={fr:[],an:{},...o};
const GP={...PRIO,[H.M.slime]:1.5,[H.M.white]:1.5,[H.M.blood]:1.5,[H.M.brow]:1.5,[H.M.red]:1.4,[H.M.wood]:1.2};
const shot=(m,o={})=>crop(render(m,{w:o.w||120,h:o.h||110,ox:o.ox||50,oy:o.oy||86,S:3,prio:o.prio||PRIO,sc:o.sc}));
const slim=p=>{const o={};for(const k in p)o[k]=p[k];return o};
// ---- player ----
const lo=(n,r)=>{const g=groups.pl;(g.an[n]=g.an[n]||[g.fr.length,0])[1]++;add('pl',shot(r.m));g.hip.push(Math.round(r.hip*20)/10)};
job('pl',30,()=>{grp('pl',{pal:slim(P.PAL),hip:[]});
for(let i=0;i<12;i++)lo('run',P.cycle('run',i/12));
for(let i=0;i<12;i++)lo('back',P.cycle('back',i/12));
lo('idle',P.lower({n:[7,5,10,3],f:[-9,5,8,4]}));
lo('turn',P.lower({n:[6,7,9,3],f:[-5,7,7,3],yaw:52}));lo('turn',P.lower({n:[5,8,8,3],f:[-3,8,6,3],yaw:84}));
lo('jump',P.lower({n:[50,4,82,8],f:[-6,4,44,-30],y:13}));lo('fall',P.lower({n:[30,5,40,-14],f:[-14,5,30,-26],y:12.2}));
lo('land',P.lower({n:[46,8,82,34],f:[14,8,74,34]}));lo('land',P.lower({n:[24,6,42,16],f:[0,6,36,16]}));
});
const GUNS=['pistol','smg','magnum','shotgun','ar','rifle','flamer','lmg','launcher'];
for(const g of GUNS)job('pu_'+g,34,()=>{const G='pu_'+g;grp(G);const up=o=>add(G,shot(P.upper({gun:g,...o}),{oy:62,h:104,ox:46,w:112,prio:GP}));
 groups[G].an.aim=[0,25];for(let i=0;i<25;i++)up({aim:72-i*6});
 groups[G].an.turn=[25,2];up({aim:0,yaw:60,gyaw:38});up({aim:0,yaw:90,gyaw:76});
 const q=P.G[g].mag,dn=[q[0]-.3,q[1]-1.7,q[2]],h2=P.G[g].h2;groups[G].an.rel=[27,4];
 up({aim:-12,nod:-10,hf:[1.0,.4,-2.7]});up({aim:-9,nod:-12,hf:dn,hfg:1,mag:1});up({aim:-6,nod:-10,hf:q,hfg:1,mag:1});up({aim:-3,nod:-4,hf:[h2[0]*.55,.9,-.3],hfg:1});
});
job('pd',10,()=>{grp('pd');groups.pd.an.die=[0,7];const L=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>Array.isArray(v)?mix(v,b[i],t):L(v,b[i],t));
 const K=[[0,[12,4,22,4],[-14,4,14,8],2,[-16,[[62,22,40],[74,22,52]],-16,0]],[.3,[34,6,66,18],[4,6,58,6],16,[-12,[[84,34,40],[96,30,46]],-22,0]],[.62,[58,8,66,0],[34,8,56,0],54,[-6,[[104,44,30],[126,36,30]],-14,8]],[1,[12,9,20,-18],[2,10,28,-16],91,[-2,[[-4,50,14],[168,34,10]],-6,18]]];
 for(let i=0;i<7;i++){const t=i/6;let k=0;while(k<K.length-2&&t>K[k+1][0])k++;const a=K[k],b=K[k+1],u=Math.pow((t-a[0])/(b[0]-a[0]),1.3),[n,f,body,q]=mix(a.slice(1),b.slice(1),u);
  add('pd',shot(P.full({n,f,body},{lean:q[0],arms:q[1],nod:q[2],hyaw:q[3]}),{w:140,ox:70}))}});
// ---- the dead ----
for(const id in T)job(id,Object.values(T[id].an).reduce((s,a)=>s+a[0],0)*(id==='queen'?5:id==='bteddy'?3:id==='rat'||id==='mouse'||id==='larva'||id==='egg'?.4:id==='boss'||id==='king'||id==='zero'?2.4:id==='brute'||id==='bloat'?1.5:1),()=>{grp(id);const an=T[id].an;for(const a in an){const n=an[a][0];groups[id].an[a]=[groups[id].fr.length,n];
 for(let i=0;i<n;i++){const m=build(id,a,i),f=shot(m,{w:240,h:230,ox:120,oy:a==='ceil'?80:185}),k=m.marks||{},e=[];for(const q of ['eye','eye2'])if(k[q])e.push(Math.round(k[q][0]*2),Math.round(-k[q][1]*2));add(id,f,{e})}}});
for(const id in N.NPC)job(id,8,()=>{grp(id,{pal:slim(N.NPC[id].pal)});const an=N.NPC[id].an;for(const a in an){const n=an[a][0];groups[id].an[a]=[groups[id].fr.length,n];for(let i=0;i<n;i++)add(id,shot(N.build(id,a,i),{w:120,ox:60}))}});
// ---- props: one frame each, own palette ----
// in four parts, so that every core has something to do; finish() joins them again
const NP=4,PL=Object.keys(PR.PROPS);for(let k=0;k<NP;k++)job('props'+k,60,()=>{const G='props'+k;grp(G,{names:[],pals:[]});
for(const n of PL.slice(Math.floor(PL.length*k/NP),Math.floor(PL.length*(k+1)/NP))){const o=PR.PROPS[n],{m,pal}=PR.make(n);add(G,shot(m,{w:o.w||190,h:o.h||150,ox:o.ox||95,oy:o.oy||130,sc:o.sc,prio:o.gun?GP:PRIO}),{flat:/^[bkmnt]_/.test(n)});groups[G].names.push(n);groups[G].pals.push(pal.join(','))}});
if(ONLY){const out=[];for(const [n,,fn] of ALL)if(ONLY.has(n)){A=[];NN=[];groups={};total=0;fn();out.push([n,groups[n],Buffer.concat(A.map(a=>Buffer.from(a))),Buffer.concat(NN.map(a=>Buffer.from(a))),total])}WT.parentPort.postMessage(out)}
else{const bins=Array.from({length:W},()=>({c:0,l:[]}));for(const [n,c] of [...ALL].sort((a,b)=>b[1]-a[1])){const b=bins.reduce((a,b)=>b.c<a.c?b:a);b.c+=c;b.l.push(n)}
Promise.all(bins.map(b=>new Promise((ok,no)=>{const w=new WT.Worker(__filename,{workerData:{only:b.l}});w.on('message',ok);w.on('error',no)}))).then(r=>{const by={};for(const o of r.flat())by[o[0]]=o;for(const [n] of ALL){const o=by[n];groups[n]=o[1];A.push(o[2]);NN.push(o[3]);total+=o[4]}finish()})}
function finish(){
const q0=groups.props0;for(let k=1;k<NP;k++){const q=groups['props'+k];for(const a of ['fr','names','pals'])q0[a].push(...q[a]);delete groups['props'+k]}delete groups.props0;groups.props=q0;
for(const g in groups){const q=groups[g];q.fr=q.fr.map(f=>f.join(' ')).join('|')}
const buf=Buffer.concat([...A.map(a=>Buffer.from(a)),...NN.map(a=>Buffer.from(a))]),z=zlib.deflateRawSync(buf,{level:9,memLevel:9});
const js='const ART='+JSON.stringify({groups,total,b:z.toString('base64')})+';\n';
fs.writeFileSync(process.argv[2]||'art.js',js);
const nf=Object.values(groups).reduce((s,g)=>s+g.fr.split('|').length,0);
console.log(nf,'frames',total,'px',(z.length/1024|0)+'KB deflated',(js.length/1024|0)+'KB js',Date.now()-t0,'ms');
}
