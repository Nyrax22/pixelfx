'use strict';
// surfaces for guns and items: things that were carried through three weeks of the end of the world. Every function gets the place on the part (x,y,z in its own space)
// and answers with a colour. tx() keeps the list of colours beside it, so that colour numbers do not depend on what is drawn first.
const {noise3}=require('./sdf.js'),{abs,max,cos,sin,PI}=Math;
const tx=(cols,fn)=>{fn.cols=[...new Set(cols)];return fn};
// paint on steel (hx, hy = half size of the part): bare along the edges, with a few long scratches and dull patches
const worn=(paint,dull,bare,hx,hy,{e=.26,n=.6,s=0,sc=.86,cx=0,cy=0}={})=>tx([paint,dull,bare],(x,y,z)=>{x-=cx;y-=cy;const d=max(abs(x)-(hx-e),abs(y)-(hy-e));if(d>0&&noise3(x*1.4+s*3,y*1.7+s,7)>n)return bare;if(noise3(x*1.1+y*2.2+s,y*1.3-x*.5,3+s)>sc)return bare;return noise3(x*.7+s,y*.9,z*.8+s*2)<.33?dull:paint});
// wood: long grain along x (or along another direction, a in degrees), dark lines, a worn light spot now and then
const grain=(base,dark,light,a=0,s=0)=>{const c=cos(a*PI/180),q=sin(a*PI/180);return tx([base,dark,light||base],(x,y,z)=>{const u=x*c+y*q,v=-x*q+y*c,n=noise3(u*.22+s,v*2.1+z*.5,4+s);return n>.68?dark:n<.24?light||base:base})};
// cloth or tape wound around something: slanted turns, every second one a shade darker, with a frayed edge
const wrap=(a,b,w=.7,sl=.35,s=0)=>tx([a,b],(x,y,z)=>{const u=(x+y*sl+(noise3(x*2+s,y*2,z*2)-.5)*.35)/w;return ((u%2)+2)%2<1.18?a:b});
// two colours in slanted bands
const band=(a,b,w=.8,sl=1)=>tx([a,b],(x,y,z)=>{const u=(x+y*sl)/w;return ((u%2)+2)%2<1?a:b});
// patches of dirt or rust: t = how much of it stays clean
const grime=(a,b,t=.62,f=.9,s=0)=>tx([a,b],(x,y,z)=>noise3(x*f+s,y*f*1.2,z*f+s)>t?b:a);
// rust that creeps in from the edges
const rusty=(a,b,c,hx,hy,s=0)=>tx([a,b,c],(x,y,z)=>{const d=max(abs(x)-hx+.7,abs(y)-hy+.6),n=noise3(x*1.1+s,y*1.3,z+s);return d>0&&n>.52?(noise3(x*2.4,y*2.4+s,1)>.55?c:b):n>.8?b:a});
module.exports={tx,worn,grain,wrap,band,grime,rusty};
