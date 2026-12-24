// cap.js <texts.js> [ids]: paints lines of words the way the game paints its own name: worn steel, or red neon. One see-through picture for every text (cap/<id>.png), one of the light it throws (cap/<id>_g.png)
// texts.js: { id: [[ 'WORDS', style, unit ], ...lines] }  style: s steel, n neon; unit: screen pixels of a seventh of the letter's height (default: as large as fits, at most 19)
const path = require('path'), fs = require('fs'), { openGame } = require('./page.js');
const [, , file, ids] = process.argv, T = require(path.resolve(file)), OUT = path.join(__dirname, 'cap'); fs.mkdirSync(OUT, { recursive: true });
const HELP = `
window.twS=s=>{let w=-1;for(const c of s)w+=c===' '?2.2:(W7[c]||3)+1;return w};GLY['v']='20 26|04 26 44';W7.v=5;GLY['<']='30 03 36';W7['<']=4;for(const c of '.!:')W7[c]=1.56;W7["'"]=1.56;window.signC=(()=>{let s=String(logoC);const r=(a,b)=>{if(!s.includes(a))throw new Error('logo changed: '+a);s=s.split(a).join(b)};
r('function logoC(k){','(function(A,B,k,D){const J=A.length;');r("const D=DPU(),key=k+'|'+HR;let L=LGC.get(key);if(L)return L;","let L;");r("A='FLOOR',B='PANIC',","");r('gp=8*D,wA=29*u,wB=27*u,','gp=0,wA=A?twS(A)*u:0,wB=B?twS(B)*u:0,');
r('for(const ch of s){const w=(W7[ch])*u,q=segs(ch,x,m,w,7*u,sw);','for(const ch of s){if(ch===" "){ls.push({x:-99,w:0,q:[]});x+=2.2*u;continue}const w=(W7[ch]||3)*u,q=ch===","?[[[x+w*.62,m+6.1*u],[x+w*.2,m+7.7*u]]]:segs(ch,x,m,w,7*u,sw);for(const l of q)if(l.length===1)l.push([l[0][0]+.01,l[0][1]]);');
r('m=Math.ceil(D*4)','m=Math.ceil(D*7)');r('g.rect(x,m,w,7*u)','g.rect(x,m,w,ch===","?8.8*u:7*u)');r('I[i-e*W]>4','I[i-e*W]>=J');r('pn=I[i]>4','pn=I[i]>=J');r('for(let j=5;j<10;j++){const l=ls[j],','for(let j=J;j<J+B.length;j++){const l=ls[j];if(!l.w)continue;const ');r('nr=clamp(1-(m+wA+gp-x)/(u*7),0,1)','nr=0');
r('const o2=ls[3];','');r(',ar:[(o2.x+o2.w/2-m)/D,(3.5*u)/D]','');r('LGC.set(key,L);','');s=s.trim().replace(/;$/,'')+')';return (0,eval)(s)})();
window.capC=(L,P)=>{const R=L.map(([t,st,un])=>{const n=st==='n',w=twS(t),U=un||Math.min(19,880/w),u=U/P,k=u/2,q=signC(n?'':t,n?t:'',k,2);return{q,U,n}});
 const pad=70,gap=.95,W=Math.max(...R.map(r=>(r.q.W)*P))+pad*2;let H=pad*2;R.forEach((r,i)=>{r.y=H-pad;H+=(r.q.H-r.q.m*2)*P+(i<R.length-1?gap*2.2*r.U:0)});H=Math.ceil(H)+30;
 const A=mk(Math.ceil(W),H),G=mk(Math.ceil(W),H),a=A.getContext('2d'),g=G.getContext('2d');a.imageSmoothingEnabled=false;g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';
 for(const r of R){const q=r.q,x=Math.round((W-q.W*P)/2),y=Math.round(r.y-q.m*P),dr=(c,m,ox,oy,sm)=>{m.imageSmoothingEnabled=!!sm;m.drawImage(c,x+ox*P,y+oy*P,c.width*P,c.height*P)};
  // a soft dark cloud behind the letters, so that they stand out from any wall
  a.save();a.filter='blur('+Math.round(r.U*.8)+'px)';a.globalAlpha=.85;const S=mk(q.W,q.H),z=S.getContext('2d');z.drawImage(q.base,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#000';z.fillRect(0,0,q.W,q.H);for(let i=0;i<2;i++)a.drawImage(S,x,y+4,q.W*P,q.H*P);a.restore();
  dr(q.base,a,0,0);for(const o of q.on)dr(o.c,a,o.x,0);q.hal.forEach((h,i)=>{if(q.on[i].c.width>r.U/P*3)dr(h.c,g,h.x,h.y,1)})}
 return[A.toDataURL(),R.some(r=>r.n)?G.toDataURL():null,A.width,A.height]}
`;
(async () => {
  const { b, p } = await openGame({ w: 540, h: 495, ws: 4.5, us: 2.5 }); await p.evaluate(HELP);
  for (const id of ids ? ids.split(',') : Object.keys(T)) {
    const [a, g, w, h] = await p.evaluate(([L, P]) => capC(L, P), [T[id], 3]).catch(e => { console.log(id, String(e.stack || e).slice(0, 500)); return [] }); if (!a) continue;
    fs.writeFileSync(path.join(OUT, id + '.png'), Buffer.from(a.split(',')[1], 'base64')); const f = path.join(OUT, id + '_g.png'); if (g) fs.writeFileSync(f, Buffer.from(g.split(',')[1], 'base64')); else if (fs.existsSync(f)) fs.unlinkSync(f); console.log(id, w + 'x' + h, g ? 'glow' : '')
  }
  await b.close();
})();
