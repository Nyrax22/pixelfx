// ================= WebGL: deferred lights, shadows, haze, bloom and the final upscale =================
let gl=null,G2=false,HF=0,LSC=1,PG={},TX={},FBO={},glLost=false;
const LT=[],VO=[];// lights and haze shapes collected each frame, in art pixels
const DK={x0:0,x1:0,s:1,k:0};// pitch-black stretch
const GX={amb:[.2,.2,.24],amb2:[.1,.1,.12],exp:1,gloss:.05,hurt:0,hot:0,low:0,tint:[1,1,1],sat:1,fade:0,zoom:1,sub:0,t:0,side:.085,flash:0,ab:0,pl:[0,0,1,0],fx:0,py:0,gas:[0,0,1,0],fire:[0,0,0,0]};
const A=mk(8,8),N=mk(8,8),E=mk(8,8),ax=A.getContext('2d',{alpha:false}),nx=N.getContext('2d',{alpha:false}),ex=E.getContext('2d',{alpha:false});
const VS0='attribute vec2 q;uniform vec4 R,Q;varying vec2 v;void main(){gl_Position=vec4(R.xy+q*R.zw,0.,1.);v=Q.xy+q*Q.zw;}';
const HD='precision highp float;varying vec2 v;uniform vec2 S;uniform vec4 Z;\nfloat dz(float x){return Z.w*smoothstep(Z.x-Z.z,Z.x+Z.z,x)*(1.-smoothstep(Z.y-Z.z,Z.y+Z.z,x));}\nfloat h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}\nfloat vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n';
const FY0=(CH+TPM-5)*RS;// wall meets floor
const FSL=HD+`uniform sampler2D N;uniform vec4 L,C,D,K;uniform float LS;
void main(){vec4 g=texture2D(N,v*S);float f=g.b;vec3 n;n.xy=g.rg*2.-1.;n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));
 float fl=step(abs(f-.25),.06),ch=step(.8,f),pr=step(abs(f-.5),.1);
 float z=ch*22.+pr*7.+fl*max(0.,v.y-${FY0}.)*1.9;vec3 w=vec3(v,z)-L.xyz;float d=length(w)+.001;w/=d;float a=d/L.w;if(a>=1.)discard;
 float at=1.-a*a;at=at*at/(1.+7.*a*a);float nl=dot(n,vec3(-w.x,w.y,-w.z)),wr=ch*.3+pr*.12+K.w;nl=max(0.,(nl+wr)/(1.+wr));
 float c=1.;if(D.z>-1.5)c=smoothstep(D.z,D.w,dot(w.xy,D.xy));
 float s=0.;if(K.x>0.&&ch<.5){vec2 q=L.xy-v;float r=.7+.3*h2(v);for(int i=0;i<7;i++){float k=K.x*(.28+.12*float(i)*r);float m=texture2D(N,(v+q*k)*S).b;float o=step(.85,m);if(K.y>.5)o*=1.-step(abs(m-.9),.035);s+=o;}s=s/7.;
  float m=texture2D(N,(v+q*.075)*S).b;s=max(s,(1.-pr)*step(abs(m-.5),.1)*.55);}
 vec3 o=C.rgb*at*nl*c*(1.-s*C.w)*(1.-dz(v.x)*K.z);gl_FragColor=vec4(o*LS,1.);}`;
const FAM=`uniform vec4 U,U2;uniform vec4 PL;
vec3 amb(vec4 g,vec2 p){float ny=g.g*2.-1.;float ch=step(.8,g.b);vec3 a=mix(U2.rgb,U.rgb,.5+.5*ny)*(1.+ch*.35);float k=dz(p.x);a*=1.-k*.97;vec2 q=(p-PL.xy)/PL.z;a+=PL.w*exp(-dot(q,q))*vec3(.9,.95,1.)*(1.-k*.45)*(.75+.25*ny);return a;}\n`;
const FSC=HD+FAM+`uniform sampler2D A,N,L,E;uniform float LS;void main(){vec2 u=v*S;vec3 a=texture2D(A,u).rgb;a*=a;vec4 g=texture2D(N,u);vec3 l=texture2D(L,u).rgb/LS,e=texture2D(E,u).rgb;vec3 c=a*(amb(g,v)+l)+e*e*2.2;gl_FragColor=vec4(sqrt(c*.2),1.);}`;
const FSV=HD+`uniform vec4 L,C,D;uniform float T;void main(){vec2 p=v-L.xy;float i=0.;
 if(D.w<.5){float t=p.y/L.w;if(t<0.||t>1.)discard;float w=L.z+t*D.x*L.w;float e=abs(p.x-t*D.y*L.w)/w;i=smoothstep(1.,.0,e);i*=i*(1.4-.4*i);i*=pow(1.-t,1.35)*(.72+.28/(1.+t*9.));i*=.72+.5*vn(vec2(v.x*.03+T*.22,v.y*.022-T*.12));}
 else if(D.w<1.5){float a=length(p)/L.w;if(a>=1.)discard;i=1.-a;i=i*i*(.35+.65*i);i*=.8+.35*vn(v*.045+vec2(T*.3,-T*.5));}
 else{float d=length(p);float a=d/L.w;if(a>=1.)discard;vec2 w=p/(d+.01);float c=smoothstep(D.z,1.,dot(w,D.xy));i=c*c*(1.-a)*(1.-a)*smoothstep(0.,.06,a)*(.75+.5*vn(v*.04+vec2(-T*.5,T*.2)));}
 gl_FragColor=vec4(C.rgb*i*(1.-dz(v.x)*C.w)*.5,1.);}`;
const FSB=HD+`uniform sampler2D A;uniform float TH;void main(){vec2 u=v*S,o=S*1.;vec3 c=texture2D(A,u).rgb*2.;c+=texture2D(A,u+vec2(-o.x,-o.y)).rgb+texture2D(A,u+vec2(o.x,-o.y)).rgb+texture2D(A,u+vec2(-o.x,o.y)).rgb+texture2D(A,u+o).rgb;c/=6.;if(TH>0.){c=c*c*5.;float m=max(c.r,max(c.g,c.b));c*=smoothstep(TH,TH*2.6,m);c=sqrt(c*.2);}gl_FragColor=vec4(c,1.);}`;
const FSU=HD+`uniform sampler2D A,B;uniform float MX;void main(){vec2 u=v*S,o=S*1.2;vec3 c=texture2D(A,u+vec2(-o.x*2.,0.)).rgb+texture2D(A,u+vec2(o.x*2.,0.)).rgb+texture2D(A,u+vec2(0.,o.y*2.)).rgb+texture2D(A,u+vec2(0.,-o.y*2.)).rgb;c+=2.*(texture2D(A,u+vec2(-o.x,o.y)).rgb+texture2D(A,u+o).rgb+texture2D(A,u+vec2(o.x,-o.y)).rgb+texture2D(A,u-o).rgb);c/=12.;gl_FragColor=vec4(c*MX+texture2D(B,v*S).rgb*(1.-MX),1.);}`;
const FSF=HD+FAM+`uniform sampler2D A,N,L,E,V,B,C;uniform float LS,SC,T,GLS;uniform vec4 X,Y,W,GS,FI;uniform vec3 TN;
vec2 sh(vec2 p){vec2 i=floor(p),f=p-i,c=f-.5;float r=.5-.5/SC;return i+(c-clamp(c,-r,r))*SC+.5;}
void main(){vec2 p=v;if(p.y<0.||p.y>${GH}.){gl_FragColor=vec4(0,0,0,1);return;}
 float ub=X.x;vec2 q=sh(p)*S;vec3 a=texture2D(A,q).rgb,e=texture2D(E,q).rgb;
 if(ub>0.){vec2 o=vec2(ub*2.5,0.)*S;a.r=texture2D(A,q+o).r;a.b=texture2D(A,q-o).b;}
 a*=a;vec4 g=texture2D(N,(floor(p)+.5)*S);vec3 l=texture2D(L,p*S).rgb/LS;vec3 c=a*(amb(g,p)+l);
 if(abs(g.b-.25)<.06){float t=(p.y-${FY0}.)/34.;float y=${(CH+TPM)*RS-2}.-(p.y-${(CH+TPM)*RS-2}.)*1.5-3.;y=min(y,${FY0}.+7.);float j=(vn(vec2(p.x*.35,p.y*1.1))-.5)*2.5;vec3 r=texture2D(C,vec2(p.x+j,y)*S).rgb,r2=texture2D(C,vec2(p.x-j,y-3.)*S).rgb;r=(r*r+r2*r2)*2.5;c+=r*GLS*(.35+.65*t);}
 c+=e*e*2.2;c+=texture2D(V,p*S).rgb*2.*Y.w;vec3 b=texture2D(B,p*S).rgb;c+=b*b*5.*Y.z;
 if(GS.w>0.){vec2 g=p*vec2(.013,.021);float b1=vn(g+vec2(-T*.24,T*.08)),b2=vn(g*2.3+vec2(T*.33,-T*.17)),b3=vn(g*5.3+vec2(-T*.45,T*.24)),n=b1*.46+b2*.34+b3*.2,wx=(n-.5)*120.;float e=smoothstep(GS.x-GS.z,GS.x+GS.z*.3,p.x+wx)*(1.-smoothstep(GS.y-GS.z*.6,GS.y+GS.z,p.x+wx));
  if(e>0.){float d=e*GS.w*clamp((n*2.3-.52)*(.5+.6*p.y/${GH}.)+.16,0.,.84);vec3 gc=vec3(.05,.1,.012)*(.35+1.5*b2)+l*vec3(.13,.21,.04);c=mix(c,gc,d);c+=vec3(.012,.028,.002)*e*GS.w*(b3+.3);}}
 if(FI.w>0.){float e=smoothstep(FI.x-26.,FI.x+10.,p.x)*(1.-smoothstep(FI.y-10.,FI.y+26.,p.x));if(e>0.){float fr=exp(-abs(p.x-FI.z)*.02);float h=(${FY0}.+16.-p.y)/(46.+78.*fr);float n=vn(vec2(p.x*.045,p.y*.03+T*3.4))*.6+vn(vec2(p.x*.11,p.y*.07+T*5.2))*.3+vn(vec2(p.x*.25,p.y*.16+T*7.))*.12;float q=clamp((n*1.5+.28-h)*step(-.2,h),0.,1.)*e*FI.w;vec3 fc=mix(vec3(.75,.07,.004),vec3(1.5,.4,.035),smoothstep(.12,.55,q));fc=mix(fc,vec3(1.9,1.15,.32),smoothstep(.6,1.,q)*.8);c=mix(c,fc,smoothstep(.04,.34,q)*.94);}}
 c*=X.w;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=sqrt(clamp(c,0.,1.));
 float lu=dot(c,vec3(.3,.59,.11));c=mix(vec3(lu),c,Y.y);c*=mix(vec3(.93,1.,1.07),TN,smoothstep(.05,.6,lu));
 vec2 s=gl_FragCoord.xy*W.xy;float sx=smoothstep(0.,W.z,s.x)*smoothstep(0.,W.z,1.-s.x);c*=sx*sx*.96+.04*sx;
 c*=smoothstep(0.,5.,p.y)*(1.-smoothstep(${GH-15}.,${GH-1}.,p.y));
 vec2 vg=vec2((s.x-.5)*1.5,(p.y/${GH}.-.5)*.9);c*=1.-dot(vg,vg)*.42;
 // the flash of a bite and the green of the infection are a soft ring inside the picture: they fade out before its border
 float wn=smoothstep(0.,30.,p.y)*(1.-smoothstep(${GH-38}.,${GH-5}.,p.y))*smoothstep(0.,.09,s.x)*smoothstep(0.,.09,1.-s.x);
 float ed=wn*smoothstep(.15,.75,length(vec2((s.x-.5)*1.7,(p.y/${GH}.-.5)*1.05)));c=mix(c,mix(vec3(c.r*.6+.21,c.g*.72+.25,c.b*.25+.02),vec3(c.r*.7+.36,c.g*.55+.13,c.b*.25),W.w),ed*min(1.,X.y));float ev=wn*smoothstep(.2,.8,length(vec2((s.x-.5)*1.75,(p.y/${GH}.-.5)*1.1))+.07*sin(p.x*.11+sin(p.y*.17+T*.7)*2.)+.05*sin(p.y*.23-p.x*.07));c=mix(c,vec3(c.r*.45+.05,c.g*.72+.15,c.b*.3+.02),ev*min(1.,X.z));
 c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)*(.012+.035*(1.-lu)*lu*2.);
 gl_FragColor=vec4(c*Y.x,1.);}`;
function glInit(){
 const ok=glTry();if(!ok){gl=null;if(!(g2d=glc.getContext('2d'))){const n=glc.cloneNode();glc.replaceWith(n);glc=n;g2d=n.getContext('2d')}}return ok}
function glTry(){
 const o={alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'};
 try{gl=glc.getContext('webgl2',o);G2=!!gl;if(!gl)gl=glc.getContext('webgl',o)}catch(e){gl=null}
 if(!gl)return false;
 glc.addEventListener('webglcontextlost',e=>{e.preventDefault();glLost=true});
 glc.addEventListener('webglcontextrestored',()=>{glLost=false;glSetup();glSize()});
 try{return glSetup()}catch(e){console.warn(e);gl=null;return false}
}
function glSetup(){
 HF=0;if(G2){if(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))HF=gl.HALF_FLOAT}
 else{const x=gl.getExtension('OES_texture_half_float');gl.getExtension('OES_texture_half_float_linear');if(x&&gl.getExtension('EXT_color_buffer_half_float'))HF=x.HALF_FLOAT_OES}
 const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q)+s.slice(0,80));return q};
 const vs=sh(gl.VERTEX_SHADER,VS0);
 for(const [k,s] of Object.entries({L:FSL,C:FSC,V:FSV,B:FSB,U:FSU,F:FSF})){const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,sh(gl.FRAGMENT_SHADER,s));gl.bindAttribLocation(p,0,'q');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}PG[k]={p,u}}
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.disable(gl.DEPTH_TEST);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 TX={};FBO={};for(const k of ['A','N','E']){TX[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,TX[k]);const f=k==='N'?gl.NEAREST:gl.LINEAR;par(f)}
 return true;
}
const par=f=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)};
function target(k,w,h,hf){const o=FBO[k];if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);par(gl.LINEAR);
 if(hf&&HF)gl.texImage2D(gl.TEXTURE_2D,0,G2?gl.RGBA16F:gl.RGBA,w,h,0,gl.RGBA,HF,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE&&hf&&HF){HF=0;gl.deleteTexture(t);gl.deleteFramebuffer(f);return target(k,w,h,false)}
 FBO[k]={t,f,w,h}}
function glSize(){
 for(const c of [A,N,E]){c.width=GW;c.height=GH}for(const c of [ax,nx,ex])c.imageSmoothingEnabled=false;
 if(!gl||glLost)return;
 target('L',GW,GH,true);LSC=HF?1:.25;target('C',GW,GH,true);const w=GW>>1,h=GH>>1;for(const [k,q] of [['V',0],['b1',0],['b2',1],['b3',2],['b4',3],['u3',2],['u2',1],['u1',0]])target(k,w>>q,h>>q,true);
}
window.glSize=glSize;
const use=(k,t,w,h)=>{const p=PG[k];gl.useProgram(p.p);if(t===undefined){gl.bindFramebuffer(gl.FRAMEBUFFER,null)}else{gl.bindFramebuffer(gl.FRAMEBUFFER,FBO[t].f);gl.viewport(0,0,FBO[t].w,FBO[t].h)}return p.u};
const bind=(u,i,n,t)=>{if(!u[n])return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u[n],i)};
const full=(u,w,h)=>{gl.uniform4f(u.R,-1,-1,2,2);gl.uniform4f(u.Q,0,0,w,h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
const ambU=u=>{gl.uniform4f(u.U,...GX.amb,1);gl.uniform4f(u.U2,...GX.amb2,1);gl.uniform4f(u.PL,...GX.pl)};
function glDraw(){
 if(!gl){softDraw();return}
 if(glLost)return;
 gl.disable(gl.BLEND);
 for(const [k,c] of [['A',A],['N',N],['E',E]]){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k==='E');gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,TX[k]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)}
 const zz=u=>{gl.uniform2f(u.S,1/GW,1/GH);gl.uniform4f(u.Z,DK.x0,DK.x1,DK.s,DK.k)};
 // lights
 let u=use('L','L');gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);zz(u);bind(u,0,'N',TX.N);gl.uniform1f(u.LS,LSC);
 for(const l of LT){const r=l.r,x0=Math.max(0,l.x-r),y0=Math.max(0,l.y-r),x1=Math.min(GW,l.x+r),y1=Math.min(GH,l.y+r);if(x1<=x0||y1<=y0)continue;
  gl.uniform4f(u.R,x0/GW*2-1,y0/GH*2-1,(x1-x0)/GW*2,(y1-y0)/GH*2);gl.uniform4f(u.Q,x0,y0,x1-x0,y1-y0);
  gl.uniform4f(u.L,l.x,l.y,l.z,r);gl.uniform4f(u.C,l.c[0]*l.i,l.c[1]*l.i,l.c[2]*l.i,l.sh);gl.uniform4f(u.D,l.dx,l.dy,l.co,l.ci);gl.uniform4f(u.K,l.k,l.ip?1:0,l.dk,l.wr);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 // haze
 u=use('V','V');gl.clear(gl.COLOR_BUFFER_BIT);zz(u);gl.uniform1f(u.T,GX.t%1000);
 for(const l of VO){const x0=Math.max(0,l.x-l.bw),x1=Math.min(GW,l.x+l.bw),y0=Math.max(0,l.y-l.bt),y1=Math.min(GH,l.y+l.bb);if(x1<=x0||y1<=y0)continue;
  gl.uniform4f(u.R,x0/GW*2-1,y0/GH*2-1,(x1-x0)/GW*2,(y1-y0)/GH*2);gl.uniform4f(u.Q,x0,y0,x1-x0,y1-y0);gl.uniform4f(u.L,l.x,l.y,l.w||0,l.r);gl.uniform4f(u.C,l.c[0]*l.i,l.c[1]*l.i,l.c[2]*l.i,l.dk);gl.uniform4f(u.D,...l.d);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 gl.disable(gl.BLEND);
 // art-resolution composite feeds bloom and reflections
 u=use('C','C');zz(u);bind(u,0,'A',TX.A);bind(u,1,'N',TX.N);bind(u,2,'L',FBO.L.t);bind(u,3,'E',TX.E);gl.uniform1f(u.LS,LSC);ambU(u);full(u,GW,GH);
 const down=(s,d,th)=>{const u=use('B',d),q=FBO[s];gl.uniform2f(u.S,1/q.w,1/q.h);bind(u,0,'A',q.t);gl.uniform1f(u.TH,th);full(u,q.w,q.h)};
 down('C','b1',.42);down('b1','b2',0);down('b2','b3',0);down('b3','b4',0);
 const up=(s,b,d,m)=>{const u=use('U',d),q=FBO[s];gl.uniform2f(u.S,1/q.w,1/q.h);bind(u,0,'A',q.t);bind(u,1,'B',FBO[b].t);gl.uniform1f(u.MX,m);full(u,q.w,q.h)};
 up('b4','b3','u3',.6);up('u3','b2','u2',.6);up('u2','b1','u1',.6);
 // final pass at screen resolution
 u=use('F');const w=glc.width,h=glc.height,z=GX.zoom,ws=WS*Q*z,cy=STY*Q+GX.py*Q;gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);
 const y0=Math.max(0,Math.floor(cy-SH/2*ws)),y1=Math.min(h,Math.ceil(cy+SH/2*ws));gl.enable(gl.SCISSOR_TEST);gl.scissor(0,h-y1,w,Math.max(0,y1-y0));
 zz(u);const ap=ws/RS;gl.uniform4f(u.R,-1,1,2,-2);gl.uniform4f(u.Q,GX.sub+VW*RS/2+GX.fx-w/2/ap,GH/2-cy/ap,w/ap,h/ap);
 bind(u,0,'A',TX.A);bind(u,1,'N',TX.N);bind(u,2,'L',FBO.L.t);bind(u,3,'E',TX.E);bind(u,4,'V',FBO.V.t);bind(u,5,'B',FBO.u1.t);bind(u,6,'C',FBO.C.t);
 gl.uniform1f(u.LS,LSC);gl.uniform1f(u.SC,Math.max(1,ap));gl.uniform1f(u.T,GX.t%97);gl.uniform1f(u.GLS,GX.gloss);gl.uniform4f(u.X,GX.ab,GX.hurt,GX.low,GX.exp);gl.uniform4f(u.Y,1-GX.fade,GX.sat,1,1);gl.uniform4f(u.W,1/w,1/h,GX.side,GX.hot);gl.uniform3f(u.TN,...GX.tint);gl.uniform4f(u.GS,...GX.gas);gl.uniform4f(u.FI,...GX.fire);ambU(u);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.SCISSOR_TEST);
}

// ---- no WebGL: the same buffers, lit with a plain light map ----
var g2d,LMc;
function softDraw(){
 const g=g2d;if(!g)return;const w=GW>>1,h=GH>>1,W=glc.width,H=glc.height,sq=v=>Math.round(255*Math.min(1,Math.sqrt(Math.max(0,v))));if(!LMc)LMc=mk(w,h);if(LMc.width!==w){LMc.width=w;LMc.height=h}
 const m=LMc.getContext('2d');m.globalCompositeOperation='source-over';m.fillStyle='rgb('+GX.amb.map(v=>sq(v*1.2)).join()+')';m.fillRect(0,0,w,h);
 if(DK.k>.02){m.fillStyle='rgba(0,0,0,'+DK.k*.92+')';m.fillRect(DK.x0/2,0,(DK.x1-DK.x0)/2,h)}
 m.globalCompositeOperation='lighter';
 for(const l of LT){const x=l.x/2,y=l.y/2,r=l.r/2,k=Math.min(1,Math.sqrt(l.i)*.5),c=l.c.map(v=>Math.round(255*Math.min(1,v))).join(),q=m.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${c},${k})`);q.addColorStop(.5,`rgba(${c},${k*.4})`);q.addColorStop(1,`rgba(${c},0)`);m.fillStyle=q;m.beginPath();if(l.co>-1){const a=Math.atan2(l.dy,l.dx),s=Math.acos(clamp(l.co,-1,1));m.moveTo(x,y);m.arc(x,y,r,a-s,a+s)}else m.arc(x,y,r,0,6.284);m.fill()}
 const ap=WS*Q*GX.zoom/RS,cy=(STY+GX.py)*Q,dx=Math.round(-(GX.sub+VW*RS/2+GX.fx-W/2/ap)*ap),dy=Math.round(cy-GH/2*ap),dw=Math.round(GW*ap),dh=Math.round(GH*ap),im=c=>g.drawImage(c,dx,dy,dw,dh);
 g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,W,H);g.imageSmoothingEnabled=false;im(A);g.imageSmoothingEnabled=true;g.globalCompositeOperation='multiply';im(LMc);g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=false;im(E);g.globalCompositeOperation='source-over';
 const band=(a,b,s,c0,c1)=>{const x0=dx+a*ap,x1=dx+b*ap,q=g.createLinearGradient(x0,0,x1,0),e=clamp(s*ap/Math.max(1,x1-x0),0,.5);q.addColorStop(0,c0);q.addColorStop(e,c1);q.addColorStop(1-e,c1);q.addColorStop(1,c0);g.fillStyle=q;g.fillRect(x0,dy,x1-x0,dh)};
 if(GX.gas[3]>0)band(GX.gas[0],GX.gas[1]+40,60,'rgba(70,110,20,0)',`rgba(70,110,20,${GX.gas[3]*.6})`);
 if(GX.fire[3]>0){band(GX.fire[0],GX.fire[1],20,'rgba(200,70,10,0)','rgba(200,70,10,.45)');g.fillStyle='#ff9a30';for(let x=Math.max(0,GX.fire[0]);x<Math.min(GW,GX.fire[1]);x+=10){const f=(40+30*Math.sin(x*.31+GX.t*9)+24*Math.sin(x*.77-GX.t*13))*ap;g.globalAlpha=.75;g.fillRect(dx+x*ap,dy+dh-f-24*ap,8*ap,f)}g.globalAlpha=1}
 for(const [a,b] of [[0,.1],[1,.9]]){const q=g.createLinearGradient(W*a,0,W*b,0);q.addColorStop(0,'#000');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}
 if(GX.hurt>.02){g.fillStyle=`rgba(${GX.hot?'200,90,10':'120,140,20'},${GX.hurt*.5})`;g.fillRect(0,dy,W,dh)}
 if(GX.low>.02){const q=g.createRadialGradient(W/2,dy+dh/2,dh*.3,W/2,dy+dh/2,W*.6);q.addColorStop(0,'rgba(60,110,30,0)');q.addColorStop(1,`rgba(60,110,30,${Math.min(.6,GX.low)})`);g.fillStyle=q;g.fillRect(0,dy,W,dh)}
 if(GX.fade>0){g.fillStyle=`rgba(0,0,0,${GX.fade})`;g.fillRect(0,0,W,H)}}
