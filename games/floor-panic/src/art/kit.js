'use strict';
// Building blocks for guns and items. Every part knows its place on the thing (x = along it, y = up, z = towards the camera), so that grain, tape and scratches stay
// where they are when the thing turns. col turns a colour into a number, K scales everything. A colour may also be a surface from tex.js.
const {RZ,RX}=require('./human.js');
module.exports=(m,f,col,K=1)=>{const s=a=>a.map(v=>v*K),I=f.m,o=f.o;
 const mt=(c,k)=>{if(typeof c!=='function')return col(c);const N=new Map(c.cols.map(q=>[q,col(q)])),id=q=>N.get(q);
  if(k===0)return(t,X,Y,Z)=>{const a=X-o[0],b=Y-o[1],d=Z-o[2];return id(c((I[0]*a+I[3]*b+I[6]*d)/K,(I[1]*a+I[4]*b+I[7]*d)/K,(I[2]*a+I[5]*b+I[8]*d)/K))};
  if(k==='x')return(x,y,z)=>id(c(-y/K,x/K,z/K));if(k==='n')return(x,y,z)=>id(c(y/K,-x/K,z/K));if(k==='z')return(x,y,z)=>id(c(x/K,-z/K,y/K));return(x,y,z)=>id(c(x/K,y/K,z/K))};
 return{G:(k=0)=>m.group(k),
  b:(x,y,z,a,b,c,q,r=.15,rot)=>m.box(f,s([x,y,z]),s([a,b,c]),r*K,mt(q,'b'),rot?{rot}:undefined),// box: middle, half sizes, colour, rounding
  cut:(x,y,z,a,b,c,q,rot)=>m.box(f,s([x,y,z]),s([a,b,c]),.05*K,mt(q,'b'),{sub:1,...(rot?{rot}:{})}),// cuts a box out of what the group holds so far
  c:(a,b,r1,q,r2=r1)=>m.cap(f.at(...s(a)),f.at(...s(b)),r1*K,r2*K,mt(q,0)),// a round bar from a to b
  x:(x,y,z,ra,h,q,r=.1)=>m.cyl(f,s([x,y,z]),ra*K,h*K,r*K,mt(q,'x'),{rot:RZ(90)}),// a disc or tube along x, y or z
  y:(x,y,z,ra,h,q,r=.1,rot)=>m.cyl(f,s([x,y,z]),ra*K,h*K,r*K,mt(q,'b'),rot?{rot}:undefined),
  z:(x,y,z,ra,h,q,r=.06)=>m.cyl(f,s([x,y,z]),ra*K,h*K,r*K,mt(q,'z'),{rot:RX(90)}),
  n:(x,y,z,h,r1,r2,q,r=.1)=>m.cone(f,s([x,y,z]),h*K,r1*K,r2*K,r*K,mt(q,'n'),{rot:RZ(-90)}),// a cone along x, r1 behind, r2 in front
  v:(x,y,z,h,r1,r2,q,r=.1,rot)=>m.cone(f,s([x,y,z]),h*K,r1*K,r2*K,r*K,mt(q,'b'),rot?{rot}:undefined),// a cone standing up, r1 below, r2 above
  e:(x,y,z,a,b,c,q,rot)=>m.ell(f,s([x,y,z]),s([a,b,c]),mt(q,'b'),rot?{rot}:undefined),
  t:(x,y,z,R,r,q,rot)=>m.tor(f,s([x,y,z]),R*K,r*K,mt(q,'b'),rot?{rot}:undefined)}};
