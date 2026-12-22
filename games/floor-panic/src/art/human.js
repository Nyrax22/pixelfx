'use strict';
const {RX,RY,RZ,Fr,Model,render,crop,sheet,noise3,clamp,DEG}=require('./sdf.js');
// material slots shared by every character
const M={skin:1,skin2:2,hair:3,shirt:4,shirt2:5,pants:6,shoe:7,sole:8,blood:9,eye:10,mouth:11,bone:12,pack:13,pack2:14,gun:15,gun2:16,wood:17,red:18,glove:19,leather:20,black:21,white:22,yellow:23,slime:24,under:25,metal:26,hair2:27,brow:28,vest:29,scarf:30,band:31};
const PRIO={[M.eye]:3.2,[M.bone]:2.4,[M.mouth]:1.8,[M.brow]:2.5,[M.yellow]:1.6,[M.gun]:1.5,[M.gun2]:1.5,[M.band]:1.2};
const V=RX(9);// the camera looks down a touch
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// two-bone reach: shoulder S, target T, lengths a,b, pole direction for the elbow
function reach(S,T,a,b,pole){let d=sub(T,S),l=len(d);const m=a+b-.05;if(l>m){T=add(S,nrm(d),m);d=sub(T,S);l=m}const u=nrm(d),x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x));let p=sub(pole,[u[0]*dot(pole,u),u[1]*dot(pole,u),u[2]*dot(pole,u)]);p=nrm(p);return{E:add(add(S,u,x),p,h),H:T}}
// frame whose -y axis runs from A to B, +x stays as close to `fwd` as possible
function along(A,B,fwd){const y=nrm(sub(A,B));let x=sub(fwd,[y[0]*dot(fwd,y),y[1]*dot(fwd,y),y[2]*dot(fwd,y)]);x=nrm(x);const z=cross(x,y);return new Fr(A,[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]])}
// leg chain; returns frames
function leg(pf,side,D,p){// p=[hip,abduct,knee,ankle]
 const h=pf.sub(0,-.2,side*D.hipW,RX(-side*(p[1]||0)),RZ(p[0])),k=h.sub(0,-D.thigh,0,RZ(-p[2])),a=k.sub(0,-D.shin,0,RZ(p[3]||0));return{h,k,a}}
const FOOT=[[-1.3,-1.35,0],[2.9,-1.35,0]];
function lowest(ls,D){let y=1e9;for(const l of ls)for(const q of FOOT){const f=D.fs||1;y=Math.min(y,l.a.at(q[0]*f,q[1]*f,0)[1])}return y}
module.exports={M,PRIO,V,add,sub,len,nrm,dot,cross,reach,along,leg,lowest,RX,RY,RZ,Fr,Model,render,crop,sheet,noise3,clamp,DEG};
