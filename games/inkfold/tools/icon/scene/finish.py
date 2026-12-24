# finish.py <name> [palette]: name.exr (linear) + name_m.png (who is in front) -> namen.png (wide) + namec.png (cut)
import sys, os, numpy as np, OpenEXR; from PIL import Image; from scipy.ndimage import gaussian_filter as G, zoom
p=os.environ.get('INKFOLD_ICON','/tmp/inkfold-icon/'); nm=sys.argv[1]; mode=sys.argv[2] if len(sys.argv)>2 else 'night'
ch=OpenEXR.File(p+nm+'.exr').channels(); a=ch['RGBA'].pixels if 'RGBA' in ch else np.stack([ch[c].pixels for c in 'RGBA'],-1); a=a.astype(np.float32); al=np.clip(a[...,3:],0,1); rgb=np.clip(a[...,:3],0,40); N=a.shape[0]
M=np.asarray(Image.open(p+nm+'_m.png').convert('RGBA').resize((N,N),Image.LANCZOS)).astype(np.float32)/255; fr=np.clip(M[...,0:1]*M[...,3:],0,1); fr=np.minimum(fr,al)
hx=lambda h: np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32); lin=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); srgb=lambda c: np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
v,u=np.mgrid[0:N,0:N].astype(np.float32)/N; rs=np.random.RandomState(4)
def fbm(seed,base=3,oct=5):
    r=np.random.RandomState(seed); o=np.zeros((N,N),np.float32); A=1; t=0
    for i in range(oct): n=base*2**i+3; g=r.rand(n,n).astype(np.float32); z=zoom(g,N/(n-3)+.02,order=3)[:N,:N]; o+=A*z; t+=A; A*=.5
    return o/t
PAL={'night':dict(c=('6f7df0','3b3fc0','201c78','0c0a34'),moon='fff0bd',crater='f6cf86',glow='ffd27a',atm='2b2f8c'),
 'dusk':dict(c=('ffb067','ef6a4a','9a2f6a','2c1048'),moon='fff0c0',crater='f5c080',glow='ffd48a',atm='6a2a6a'),
 'teal':dict(c=('7fe0e8','2f9fc4','15508c','0a1c48'),moon='fff0c4',crater='ecc890',glow='ffe6a8',atm='1a4a80'),
 'violet':dict(c=('c07af0','7a3cc8','40187c','180838'),moon='ffe9b4',crater='eab878',glow='ffcf90',atm='4a1f86')}[mode]
cx,cy,R=[float(q) for q in os.environ.get('MOON','.5,.36,.405').split(',')]; d=np.hypot(u-cx,v-cy); st=np.array([0,.36,.60,.95]); C=np.stack([lin(hx(q)) for q in PAL['c']]); bg=np.stack([np.interp(d,st,C[:,i]) for i in range(3)],-1).astype(np.float32); f=fbm(3,3)
an=np.arctan2(v-cy,u-cx); ray=(.5+.5*np.cos(an*14+.6))**2*np.clip((d-R)/.1,0,1)*np.clip(1-(d-R)/.42,0,1); bg=bg*(.80+.40*f)[...,None]+ray[...,None]*lin(hx(PAL['c'][0]))*.20
for i in range(60):
    x,y=rs.rand(2)
    if np.hypot(x-cx,y-cy)<R+.05: continue
    s=(.0012+.0026*rs.rand()**2); bg+=(np.exp(-((u-x)**2+(v-y)**2)/(2*s*s))*(.4+.8*rs.rand()))[...,None]*lin(hx('dfe6ff'))
o=np.maximum(0,d-R); bg=bg+(np.exp(-o/.085)*.42+np.exp(-o/.022)*.34)[...,None]*(d>R-.004)[...,None]*lin(hx(PAL['glow']))
m=np.clip((R-d)*N/1.6,0,1); cr=np.zeros((N,N),np.float32)
for (x,y,r,k) in ((-.17,-.12,.07,.55),(.14,-.19,.05,.45),(.22,.02,.075,.5),(-.24,.05,.05,.45),(.02,-.27,.035,.4),(-.07,.02,.05,.35),(.08,-.05,.03,.3)): q=np.hypot(u-cx-x,v-cy-y); cr=np.maximum(cr,k*np.clip((r-q)*34,0,1))
cr=np.clip(cr*(.7+.6*f),0,1)[...,None]; edge=np.clip(d/R,0,1)[...,None]**2.6; mo=(lin(hx(PAL['moon']))*(1-cr)+lin(hx(PAL['crater']))*cr)*(1.22-.10*edge)*(1-edge*(1-lin(hx('ffd98c')))*.8); bg=bg*(1-m[...,None])+mo*m[...,None]
# those behind stand a little in the blue of the night, and the one in front throws a soft dark on them
bk=np.clip(al-fr,0,1); out=rgb  # already multiplied with alpha
near=np.clip(G(fr[...,0],N*.030)*1.5,0,1)[...,None]; atm=lin(hx(PAL['atm'])); L=(out@np.array([.2126,.7152,.0722],np.float32))[...,None]
be=out*.86+atm*al*.055; fall=np.clip((v-.50)/.22,0,1)[...,None]; fall=fall*fall*(3-2*fall); be=be*(1-.55*near)*(1-.78*fall)+lin(hx(PAL['c'][3]))*al*fall*.75; w=np.where(al>1e-3,fr/np.maximum(al,1e-3),0); out=be*(1-w)+out*w
ha=np.clip((v-.60)/.17,0,1)[...,None]; ha=ha*ha*(3-2*ha); keep=1-(1-w)*ha; out=out*keep; al=al*keep
sh=np.clip(G(al[...,0],N*.018)*1.05,0,1)[...,None]; bg=bg*(1-.16*sh)
low=np.clip((v-.80)/.16,0,1)[...,None]; out=out*(1-.42*low*low*(3-2*low)); out=bg*(1-al)+out
# light that glows
hot=np.clip(out-1.05,0,1.1)*al; out=out+G(hot,(N*.010,N*.010,0))*.55+G(hot,(N*.035,N*.035,0))*.55
def tone(x,s=.62):
    k=lambda q: np.where(q<s,q,s+(1-s)*(1-np.exp(-(q-s)/(1-s)))); mx=np.maximum(x.max(-1,keepdims=True),1e-5); A=x*(k(mx)/mx); B=k(x); return A*.55+B*.45
out=srgb(tone(out*1.02)); L=(out@np.array([.3,.59,.11],np.float32))[...,None]; out=np.clip(L+(out-L)*1.13,0,1); out=out+(out-out*out)*(out-.46)*.62
vg=1-.30*np.clip((np.hypot(u-.5,v-.5)-.42)/.32,0,1)**1.5; out=np.clip(out*vg[...,None],0,1)
sp=out-G(out,(N*.0016,N*.0016,0)); out=np.clip(out+sp*.45,0,1); I=Image.fromarray((out*255+.5).astype(np.uint8)); I.save(p+nm+'n.png'); c=round(N*.07); I.crop((c,c,N-c,N-c)).save(p+nm+'c.png')
