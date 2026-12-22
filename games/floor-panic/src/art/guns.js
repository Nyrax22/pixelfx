'use strict';
const {M,RX,RY,RZ}=require('./human.js');
// at = grip distance from the shoulder pivot, h1/h2 = near/far hand in gun space, mag = where the magazine goes, k = size.
// Every gun has its own outline and its own colour, so one glance is enough to tell them apart.
const G={
 pistol:{at:6.8,z:0,k:1.12,h1:[-.1,-.9,0],h2:[.35,-1.25,-.35],mag:[-.4,-2.2,0]},
 magnum:{at:6.3,z:0,k:1.15,h1:[-.2,-.9,0],h2:[.3,-1.3,-.35],mag:[.7,-.6,.4]},
 smg:{at:5.4,z:0,k:1.12,h1:[-.1,-1.0,0],h2:[5.0,-.6,-.2],mag:[2.7,-3.2,0]},
 shotgun:{at:4.5,z:0,k:1.1,h1:[-.1,-.7,0],h2:[6.3,-.65,-.2],mag:[1.0,-.9,0]},
 ar:{at:4.4,z:0,k:1.1,h1:[-.1,-1.0,0],h2:[6.0,-.75,-.2],mag:[2.9,-2.9,0]},
 rifle:{at:4.2,z:0,k:1.08,h1:[-.1,-.8,0],h2:[6.2,-.6,-.2],mag:[.5,.4,.9]},
 flamer:{at:4.8,z:0,k:1.06,h1:[-.1,-1.0,0],h2:[6.6,-1.2,-.2],mag:[2.4,-2.2,-.2]},
 lmg:{at:4.2,z:0,k:1.08,h1:[-.1,-1.1,0],h2:[6.6,-1.0,-.2],mag:[1.9,-3.2,.2]},
 launcher:{at:4.2,z:0,k:1.06,h1:[-.1,-1.1,0],h2:[6.6,-1.2,-.2],mag:[2.2,-1.8,0]},
};
// gun colours borrow slots of the survivor palette that nothing else uses
const TEAL=M.slime,CHROME=M.white,ORANGE=M.blood,OLIVE=M.brow;
const DR={
 // short and square: a bright steel slide on a black frame, light blue grip plate
 pistol(g){g.G();g.B(1.75,.86,0,2.85,.72,.62,.16,CHROME);for(let i=0;i<3;i++)g.B(-.55+i*.5,.9,.62,.11,.5,.12,.03,M.gun);g.B(2.1,1.0,.6,.62,.24,.14,.04,M.gun);g.B(1.5,.02,0,2.3,.38,.5,.12,M.black);g.B(-.35,-1.2,0,.78,1.4,.56,.2,M.black,RZ(-12));g.B(-.38,-1.25,.52,.42,.85,.14,.08,M.bone,RZ(-12));g.B(4.45,.95,0,.3,.26,.28,.05,M.black);g.B(-.75,1.66,0,.24,.22,.34,.05,M.black);g.B(4.1,1.66,0,.2,.2,.2,.05,ORANGE);g.C([1.7,-.35,0],[1.25,-1.2,0],.2,.2,M.black);g.C([1.2,-1.2,0],[.4,-1.1,0],.18,.18,M.black)},
 // polished revolver: long barrel, fat drum, curved wooden grip
 magnum(g){g.G();g.C([1.4,.95,0],[7.4,.95,0],.62,.62,CHROME);g.B(4.6,.25,0,2.7,.36,.36,.1,M.metal);g.Y(.9,.45,0,1.35,1.12,.2,M.metal,RZ(90));for(const q of [-.75,0,.75])g.B(.9,.45+q,1.15,.9,.16,.25,.05,M.gun);g.B(-.75,.85,0,.95,.72,.5,.15,CHROME);g.B(-1.7,1.5,0,.5,.24,.24,.05,M.gun);g.G(.2);g.C([-.7,-.1,0],[-1.7,-2.2,0],.62,.85,M.wood);g.G();g.B(7.0,1.72,0,.42,.3,.18,.05,M.red);g.C([.5,-.75,0],[.0,-1.5,0],.18,.18,M.metal)},
 // stubby teal box, very long straight magazine, wire stock, fat silencer
 smg(g){g.G();g.B(1.6,.6,0,3.0,.95,.68,.2,TEAL);g.B(1.6,1.3,0,2.4,.26,.4,.08,M.black);g.C([4.4,.65,0],[8.6,.65,0],.74,.74,M.black);g.Y(5.2,.65,0,.8,.16,.05,M.gun2,RZ(90));g.Y(7.9,.65,0,.8,.16,.05,M.gun2,RZ(90));g.B(-.2,-1.1,0,.68,1.2,.55,.2,M.black,RZ(-12));g.B(2.8,-2.3,0,.66,2.6,.5,.12,M.gun2,RZ(5));g.B(2.8,-4.6,0,.76,.3,.56,.08,M.black,RZ(5));g.C([-1.3,1.1,0],[-4.6,1.1,0],.22,.22,M.gun2);g.C([-1.3,.1,0],[-4.4,-.5,0],.22,.22,M.gun2);g.C([-4.6,1.1,0],[-4.6,-1.2,0],.32,.32,M.black)},
 // two thick barrels, chunky orange wood pump and stock, red shells on the side
 shotgun(g){g.G();g.C([1.6,.95,0],[11.8,.95,0],.66,.66,M.gun2);g.C([2.2,-.2,0],[10.4,-.2,0],.54,.54,M.gun);g.B(.7,.45,0,1.9,1.0,.68,.2,M.gun);for(let i=0;i<4;i++)g.B(-.5+i*.75,.55,.75,.24,.62,.22,.08,M.red);g.G(.2);g.B(6.4,-.2,0,1.9,.86,.86,.3,M.wood);g.G();for(let i=0;i<4;i++)g.B(5.1+i*.85,-.2,.78,.12,.8,.14,.04,M.leather);g.G(.3);g.C([-.8,.15,0],[-4.4,-1.0,0],.74,1.32,M.wood);g.G();g.B(-5.35,-1.25,0,.28,1.35,.62,.12,M.black)},
 // olive rifle: curved magazine, carry handle, tall front sight, boxy stock
 ar(g){g.G();g.B(1.2,.5,0,2.7,.92,.64,.18,OLIVE);g.B(6.0,.6,0,2.4,.78,.68,.2,OLIVE);for(let i=0;i<3;i++)g.B(4.8+i*1.2,.62,.66,.22,.42,.12,.05,M.black);g.C([8.2,.65,0],[12.6,.65,0],.38,.38,M.gun2);g.B(12.6,.65,0,.75,.55,.48,.12,M.black);g.B(-.2,-1.1,0,.62,1.2,.52,.2,M.black,RZ(-14));g.B(2.5,-1.3,0,.82,1.15,.48,.15,M.gun2,RZ(8));g.B(3.0,-2.9,0,.82,1.15,.48,.15,M.gun2,RZ(24));g.B(-3.3,.35,0,2.0,.44,.42,.15,M.black);g.B(-4.8,-.05,0,1.0,1.25,.56,.2,OLIVE);g.B(1.2,2.35,0,2.2,.26,.3,.08,M.black);g.B(-.6,1.75,0,.26,.5,.28,.05,M.black);g.B(3.0,1.75,0,.26,.5,.28,.05,M.black);g.B(9.0,1.6,0,.24,.75,.22,.05,M.black)},
 // long thin barrel over dark red wood, with a huge scope
 rifle(g){g.G(.25);g.C([-.6,.0,0],[-4.6,-.95,0],.64,1.15,M.red);g.B(3.4,.15,0,4.6,.62,.6,.3,M.red);g.G();g.C([1.0,.95,0],[14.6,.95,0],.42,.36,M.gun2);g.B(.7,.95,0,1.7,.55,.5,.15,M.gun);g.C([-1.4,2.55,0],[4.4,2.55,0],.72,.72,M.black);g.Y(4.7,2.55,0,1.15,.75,.15,M.black,RZ(90));g.Y(5.55,2.55,0,.95,.16,.05,M.bone,RZ(90));g.Y(-1.7,2.55,0,.95,.55,.12,M.black,RZ(90));g.B(.4,1.75,0,.3,.45,.3,.05,M.gun2);g.B(2.6,1.75,0,.3,.45,.3,.05,M.gun2);g.B(-5.5,-1.15,0,.26,1.25,.56,.1,M.black);g.C([.6,.8,.4],[.2,.0,1.3],.24,.36,M.metal);g.B(14.4,1.5,0,.2,.35,.14,.04,M.black)},
 // red fuel bottle under a wide nozzle, blue pilot flame
 flamer(g){g.G();g.C([.2,.75,0],[9.2,.75,0],.6,.6,M.gun2);g.N(10.6,.75,0,1.5,1.5,.75,.12,M.yellow,RZ(90));g.B(9.7,.75,0,.3,1.05,1.05,.1,M.black);g.G(.2);g.C([.6,-1.35,0],[4.6,-1.35,0],1.35,1.35,M.red);g.G();g.Y(2.6,-1.35,0,1.45,.36,.08,M.white,RZ(90));g.B(1.2,.85,0,1.9,.75,.72,.2,M.black);g.B(-.6,-1.1,0,.6,1.2,.54,.2,M.black,RZ(-12));g.B(6.6,-.7,0,.5,1.15,.5,.2,M.black);g.G(.1);g.C([-.9,.5,0],[-3.2,-1.6,-.3],.42,.42,M.black);g.C([-3.2,-1.6,-.3],[-6.6,-1.6,-.8],.42,.42,M.black);g.G();g.B(9.5,2.0,0,1.2,.22,.22,.08,M.black);g.B(10.9,2.0,0,.35,.34,.3,.1,M.bone)},
 // heavy: ammo box, brass belt, vented barrel, bipod
 lmg(g){g.G();g.B(1.2,.55,0,3.2,1.15,.8,.22,M.gun);g.B(1.2,1.55,0,2.6,.22,.6,.08,M.black);g.C([4.2,.8,0],[14.4,.8,0],.5,.46,M.gun2);g.B(7.2,.8,0,2.7,.78,.72,.2,M.gun);for(let i=0;i<4;i++)g.B(5.4+i*1.2,.8,.7,.3,.42,.14,.08,M.black);g.B(1.9,-2.5,.1,2.0,1.75,1.15,.25,OLIVE);g.B(1.9,-2.5,1.2,1.2,.9,.1,.05,M.yellow);for(let i=0;i<4;i++)g.B(.9+i*.6,-.35+Math.abs(i-1.5)*.18,.95,.2,.62,.22,.08,M.yellow);g.B(-.8,-1.1,0,.62,1.2,.54,.2,M.black,RZ(-12));g.G(.2);g.B(-3.6,.2,0,1.9,.95,.56,.3,M.black);g.G();g.B(3.6,2.3,0,1.3,.2,.26,.08,M.black);g.B(4.6,1.8,0,.2,.6,.24,.05,M.black);g.C([12.2,.4,.4],[10.4,-2.4,1.2],.26,.26,M.gun2);g.C([12.2,.4,-.4],[13.4,-2.4,-1.0],.26,.26,M.gun2);g.B(14.6,.8,0,.5,.68,.6,.1,M.black)},
 // fat orange drum, wide tube with a yellow lip
 launcher(g){g.G();g.C([2.4,.85,0],[10.8,.85,0],1.22,1.22,ORANGE);g.Y(11.4,.85,0,1.62,.62,.15,M.yellow,RZ(90));g.Y(12.0,.85,0,1.05,.1,.03,M.black,RZ(90));g.Y(6.8,.85,0,1.34,.24,.06,M.black,RZ(90));g.Y(2.2,.3,0,2.5,1.85,.4,M.gun,RZ(90));for(let i=0;i<3;i++)g.Y(2.2,.3+1.5*Math.cos(i*1.15-.5),1.5*Math.sin(i*1.15-.5)+.95,.62,1.95,.12,M.yellow,RZ(90));g.B(-.5,-1.2,0,.62,1.25,.55,.2,M.black,RZ(-12));g.B(-2.5,.7,0,2.3,.62,.55,.2,M.black);g.B(-4.8,.2,0,.42,1.3,.62,.15,M.black);g.B(6.6,-.85,0,.55,1.05,.55,.2,M.black);g.B(4.8,2.6,0,.2,.75,.2,.05,M.black)},
};
module.exports=Object.assign(G,{draw(m,id,f){const K=G[id].k,s=a=>a.map(v=>v*K);DR[id]({G:(k=0)=>m.group(k),B:(x,y,z,a,b,c,r,q,rot)=>m.box(f,s([x,y,z]),s([a,b,c]),r*K,q,rot?{rot}:undefined),C:(a,b,r1,r2,q)=>m.cap(f.at(...s(a)),f.at(...s(b)),r1*K,r2*K,q),Y:(x,y,z,ra,hh,r,q,rot)=>m.cyl(f,s([x,y,z]),ra*K,hh*K,r*K,q,rot?{rot}:undefined),N:(x,y,z,hh,r1,r2,r,q,rot)=>m.cone(f,s([x,y,z]),hh*K,r1*K,r2*K,r*K,q,rot?{rot}:undefined)})}});
