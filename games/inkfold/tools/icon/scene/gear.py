# Weapons and blocks for the icon, built from scratch.
from face import *
import random
def glowmat(name,cols,st=1.0,facet=True):   # shining stone: light in the middle, deep at the rim
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]; lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.0; e[0].color=(*lin(cols[0]),1); e[1].position=.95; e[1].color=(*lin(cols[2]),1); q=e.new(.42); q.color=(*lin(cols[1]),1); nt.links.new(lw.outputs[1],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); nt.links.new(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=st; b.inputs['Roughness'].default_value=.08; b.inputs['Specular IOR Level'].default_value=.7; return m
def group(name,L):
    e=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(e)
    for o in L: o.parent=e
    return e
def ball(name,c,r,m,sub=3,flat=False):
    bm=bmesh.new(); r=(r,r,r) if not isinstance(r,(tuple,list)) else r; bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1,matrix=Matrix.Translation(c)@Matrix.Diagonal((*r,1))); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m); [setattr(f,'use_smooth',not flat) for f in me.polygons]; o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
def rbox(name,c,s,m,bev=.03,seg=3,rough=0,seed=1,cuts=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Translation(c)@Matrix.Diagonal((*s,1))); bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,profile=.6,affect='EDGES')
    if cuts: bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>bev*1.6],cuts=cuts,use_grid_fill=True)
    if rough:
        from mathutils import noise
        for v in bm.verts: n=noise.noise_vector(v.co*2.3+Vector((seed*7.1,seed*3.3,seed)))+.5*noise.noise_vector(v.co*5.1+Vector((seed*2.1,seed,seed*5))); v.co+=n*rough
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m); [setattr(f,'use_smooth',True) for f in me.polygons]; o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
_m={}
def MT(k):
    if k in _m: return _m[k]
    A=dict(steel=lambda: mat('steel','b9c8e2',rough=.24,spec=.6,metal=.75),edge=lambda: mat('edge','ffffff',rough=.16,spec=.8,metal=.6,emit=.05),gold=lambda: mat('gold2','ffb52e',rough=.24,spec=.6,metal=1),leather=lambda: mat('leather','8c2f22',rough=.55),wood=lambda: mat('woodd','8a5a30',rough=.6),woodl=lambda: mat('woodl','b98149',rough=.55),ruby=lambda: glowmat('ruby',('ff5a52','d01430','5a0212'),.25),rune=lambda: glowmat('rune',('8cf0ff','35c4ff','1068e0'),.75),cyan=lambda: glowmat('cyan',('7fe9ff','14a8f0','0830b0'),.55),amber=lambda: glowmat('amber',('ffe89a','ffb02a','c85a08'),.6),violet=lambda: glowmat('violet',('f6c8ff','b65cff','4a14b0'),.7),string=lambda: mat('string','f0ead8',rough=.6),iron=lambda: mat('iron','8f9db3',rough=.32,spec=.5,metal=1))
    _m[k]=A[k](); return _m[k]
def sword(L=1.62,w=.135,d=.036):
    rows=[(.14,.92),(.30,.94),(.62,.95),(.98,1.04),(1.22,1.04),(1.40,.80),(1.52,.46),(L,.02)]; V=[];F=[];mi=[]
    for z,k in rows:
        W=w*k; D=d*(1 if k>.5 else .55+.45*k); f=.0 if k<.6 else 1
        for s in (1,-1):
            q=[(-W,0),(-.68*W,D),(-.25*W,D),(-.17*W,D*(.35 if f else 1)),(.17*W,D*(.35 if f else 1)),(.25*W,D),(.68*W,D),(W,0)]; q=q if s==1 else [(-a,b) for a,b in q]
            for a,b in q[:-1]: V.append((a,-b*s,z))
    n=14
    for i in range(len(rows)-1):
        for j in range(n): k=(j+1)%n; F.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j)); mi.append(1 if j%7 in (0,6) else 2 if j%7==3 and i<5 else 0)
    F.append(tuple(range(n-1,-1,-1))); mi.append(0); F.append(tuple((len(rows)-1)*n+j for j in range(n))); mi.append(0); b=obj('blade',V,F,[MT('steel'),MT('edge'),MT('rune')],None,mi,False); bm=bmesh.new(); bm.from_mesh(b.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(b.data); bm.free()
    G=[(v.x,0,v.y) for v in spline([(-.36,.265,0),(-.25,.175,0),(-.12,.135,0),(0,.125,0),(.12,.135,0),(.25,.175,0),(.36,.265,0)],6)]; out=[b,tube('guard',G,lambda t: .050+.006*(abs(2*t-1)**4),MT('gold'),na=16),ball('g1',(-.375,0,.280),.082,MT('gold')),ball('g2',(.375,0,.280),.082,MT('gold')),ball('boss',(0,0,.13),(.115,.085,.10),MT('gold')),ball('ruby',(0,-.075,.13),(.058,.035,.058),MT('ruby')),tube('grip',[(0,0,-.30),(0,0,-.1),(0,0,.12)],.050,MT('leather'),na=16),ball('pommel',(0,0,-.35),(.085,.085,.085),MT('gold'))]
    for i in range(6): z=-.26+i*.062; out.append(tube('wrap',[(math.cos(a/16*math.tau)*.050,math.sin(a/16*math.tau)*.050,z+.012*math.cos(a/16*math.tau)) for a in range(16)],.013,MT('leather'),na=8,up=Vector((0,0,1)),closed=True))
    return group('sword',out)
def bladehalf(side,U,H0,H1,sag,z0,thick,pw=1.7):
    V=[];F=[];mi=[]; nu,nv=14,18
    for s in (-1,1):
        for i in range(nu+1):
            u=i/nu
            for j in range(nv+1): v=j/nv*2-1; h=H0+(H1-H0)*u**pw; x=side*(.05+U*u*(1-.13*v*v*u)); z=z0+v*h/2-sag*u*u; V.append((x,s*max(.0015,thick*(1-u)**.75),z))
    k=(nu+1)*(nv+1)
    for s in (0,1):
        for i in range(nu):
            for j in range(nv): a=s*k+i*(nv+1)+j; F.append((a,a+1,a+nv+2,a+nv+1)); mi.append(1 if i>=nu-3 else 2 if i in (3,4) else 0)
    for i in range(nu):
        for j in (0,nv): a=i*(nv+1)+j; F.append((a,a+nv+1,k+a+nv+1,k+a)); mi.append(0)
    for j in range(nv): a=nu*(nv+1)+j; F.append((a,a+1,k+a+1,k+a)); mi.append(1)
    o=obj('axeblade',V,F,[MT('iron'),MT('edge'),MT('gold')],None,mi,True); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def axe():
    out=[tube('haft',[(0,0,-.95),(.012,0,-.4),(-.008,0,.2),(0,0,.86)],.050,MT('wood'),na=16),bladehalf(1,.50,.24,.86,.03,.52,.075),bladehalf(-1,.30,.24,.52,.02,.52,.075),rbox('socket',(0,0,.52),(.17,.19,.30),MT('iron'),.03),ball('tip',(0,0,.90),(.066,.066,.075),MT('gold')),ball('end',(0,0,-.98),(.072,.072,.072),MT('gold'))]
    for z in (.33,.71): out.append(tube('ring',[(math.cos(a/16*math.tau)*.066,math.sin(a/16*math.tau)*.066,z) for a in range(16)],.020,MT('gold'),na=8,up=Vector((0,0,1)),closed=True))
    for i in range(7): z=-.62+i*.07; out.append(tube('wrap',[(math.cos(a/16*math.tau)*.052,math.sin(a/16*math.tau)*.052,z+.014*math.cos(a/16*math.tau)) for a in range(16)],.017,MT('leather'),na=8,up=Vector((0,0,1)),closed=True))
    return group('axe',out)
def crystal(name,c,r,h,m,n=6,tw=0,low=.45):
    V=[(0,0,h)]; F=[]; 
    for z,k in ((h*.42,1),(-h*low,.86)):
        for j in range(n): a=j/n*math.tau+tw; V.append((math.cos(a)*r*k,math.sin(a)*r*k,z))
    V.append((0,0,-h))
    for j in range(n): k=(j+1)%n; F+=[(0,1+j,1+k),(1+j,1+n+j,1+n+k,1+k),(1+n+j,2*n+1,1+n+k)]
    V=[Vector(v)+Vector(c) for v in V]; o=obj(name,V,F,m,smooth=False); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r*.05,segments=1,affect='EDGES'); bm.to_mesh(o.data); bm.free(); return o
def staff(col='cyan'):
    out=[tube('rod',[(v.x,0,v.y) for v in spline([(0,-1.3,0),(.02,-.7,0),(-.025,-.1,0),(.02,.45,0),(0,.82,0)],8)],lambda t: .046+.012*t,MT('wood'),na=16),crystal('gem',(0,0,1.20),.185,.36,MT(col),6,.3)]
    for i in range(4):
        a=i/4*math.tau+.78; c,s=math.cos(a),math.sin(a); out.append(tube('claw',[(v.x*c,v.x*s,v.y) for v in spline([(.02,.78,0),(.17,.90,0),(.235,1.10,0),(.185,1.32,0),(.09,1.44,0)],7)],lambda t: .046*(1-t)+.010,MT('gold'),na=10,up=Vector((-s,c,0))))
    out.append(tube('collar',[(math.cos(a/18*math.tau)*.062,math.sin(a/18*math.tau)*.062,.76) for a in range(18)],.030,MT('gold'),na=10,up=Vector((0,0,1)),closed=True)); return group('staff',out)
def crossbow():  # shoots along -y, the bow lies along x
    bow=[(v.x,v.y,0) for v in spline([(-.66,.20,0),(-.56,.02,0),(-.34,-.14,0),(0,-.20,0),(.34,-.14,0),(.56,.02,0),(.66,.20,0)],7)]; out=[tube('bow',bow,lambda t: .030+.050*math.sin(t*math.pi)**.7,MT('gold'),na=14,flat=1.25,up=Vector((0,0,1))),tube('string',[(-.655,.19,0),(0,.34,0.02),(.655,.19,0)],.011,MT('string'),na=8),rbox('stock',(0,.36,-.02),(.15,1.16,.16),MT('woodl'),.045),rbox('stock2',(0,.86,-.09),(.13,.30,.24),MT('wood'),.05),rbox('lock',(0,.36,.06),(.10,.16,.09),MT('iron'),.02),tube('bolt',[(0,.33,.085),(0,-.42,.085)],.021,MT('string'),na=10),crystal('head',(0,0,0),.060,.15,MT('rune'),4)]
    h=out[-1]; h.data.transform(Matrix.Translation((0,-.50,.085))@Matrix.Rotation(math.pi/2,4,'X')); return group('crossbow',out)
def tmat(name,ramp,scale=4,detail=5,bump=.4,dist=.03,rough=.85,spec=.2,vary=None):  # painted noise between a few colours
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]; b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec; co=nt.nodes.new('ShaderNodeTexCoord'); N=nt.nodes.new('ShaderNodeTexNoise'); N.inputs['Scale'].default_value=scale; N.inputs['Detail'].default_value=detail; nt.links.new(co.outputs['Object'],N.inputs['Vector']); R=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(N.outputs[0],R.inputs[0]); e=R.color_ramp.elements
    for i,(p,c) in enumerate(ramp):
        q=e[i] if i<2 else e.new(p); q.position=p; q.color=(*lin(c),1)
    nt.links.new(R.outputs[0],b.inputs['Base Color']); q=nt.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value=bump; q.inputs['Distance'].default_value=dist; nt.links.new(N.outputs[0],q.inputs['Height']); nt.links.new(q.outputs[0],b.inputs['Normal']); return m
def grassmat():
    m=bpy.data.materials.new('blade'); m.use_nodes=True; nt=m.node_tree; b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]; a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='col'; nt.links.new(a.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.5; b.inputs['Subsurface Weight'].default_value=.15; b.inputs['Subsurface Radius'].default_value=(.02,.05,.01); return m
def blades(n,seed,spot,lo=.12,hi=.26,w=.030,cols=('2f7a2a','6fc23c','c8f06a')):   # thick leaves of grass; spot(rnd) -> (x,y,z, lean x, lean y)
    rr=random.Random(seed); V=[];F=[];C=[]; K=5; A,B,D=[lin(c) for c in cols]
    for i in range(n):
        x,y,z,lx,ly=spot(rr); h=rr.uniform(lo,hi); a=rr.uniform(0,math.tau); W=w*rr.uniform(.75,1.25); dx,dy=math.cos(a)*W,math.sin(a)*W; bx,by=lx+rr.uniform(-.10,.10),ly+rr.uniform(-.10,.10); t0=len(V); sh=rr.uniform(-.12,.12)
        for k in range(K):
            t=k/(K-1); r=(1-t**1.6)*(.72+.6*t); cx,cy,cz=x+bx*t*t,y+by*t*t,z+h*t*(1-.18*t); c=mixc(A,B,min(1,t*1.7)) if t<.6 else mixc(B,D,(t-.6)/.4); c=tuple(max(0,q*(1+sh)) for q in c)
            for sx,sy in ((dx*r,dy*r),(-dy*.35*r,dx*.35*r),(-dx*r,-dy*r),(dy*.35*r,-dx*.35*r)): V.append((cx+sx,cy+sy,cz)); C.append(c)
        for k in range(K-1):
            for j in range(4): q=(j+1)%4; F.append((t0+k*4+j,t0+k*4+q,t0+k*4+4+q,t0+k*4+4+j))
    return obj('grass',V,F,grassmat(),C)
def turf(size=1.0,seed=3,ore='cyan',n=300,strata=True):   # a cut-out piece of ground: grass on top, earth, stone with crystals below; its middle at the origin
    from mathutils import noise
    rr=random.Random(seed); out=[]; earth=tmat('earth',[(.30,'5a3620'),(.52,'8a5a34'),(.72,'a9743f')],3.2,6,.55,.05); stone=tmat('rock',[(.30,'56607a'),(.55,'7f8ba4'),(.75,'a7b1c6')],2.6,5,.5,.05,.7,.3); peb=tmat('peb',[(.3,'8f8478'),(.7,'c9bda8')],4,3,.2,.02,.6,.3); green=tmat('green',[(.28,'3c942c'),(.52,'5fba36'),(.75,'98dd4c')],3.4,5,.6,.05)
    out.append(rbox('earth',(0,0,.06),(.97,.97,.80),earth,.07,4,.020,seed,10))
    if strata: out.append(rbox('stone',(0,0,-.34),(1.0,1.0,.34),stone,.08,4,.026,seed+3,10))
    # the turf hangs over the edge in rounded tongues
    N=160; V=[];F=[]; top=.50; h=.5+.022; rad=.12
    def rim(i,g=0):
        t=i/N*4; k=int(t)%4; f=t-int(t); L=h-rad; q=f*(2*L+rad*1.5708); 
        if q<2*L: x,y,nx,ny=h,-L+q,1,0
        else: a=(q-2*L)/rad; x,y,nx,ny=L+math.cos(a)*rad,L+math.sin(a)*rad,math.cos(a),math.sin(a)
        for _ in range(k): x,y,nx,ny=-y,x,-ny,nx
        return x,y,nx,ny
    prof=[(-.10,.030),(-.045,.024),(-.012,.004),(0,-.03),(.004,-.08)]; hang=[.15+.10*max(0,noise.noise(Vector((i/N*13.0+seed,seed*.7,0)))+.25)+.07*abs(math.sin(i/N*math.tau*11+seed))**1.5 for i in range(N)]; rows=[]
    for i in range(N):
        x,y,nx,ny=rim(i); c=[]
        for o,z in prof: c.append((x+nx*o,y+ny*o,top+z))
        H=hang[i]; bul=.018+.014*noise.noise(Vector((x*3,y*3,seed)))
        for t in (.25,.5,.75,.92,1.0): c.append((x+nx*(.006+bul*math.sin(t*math.pi*.9)-(.03 if t==1 else 0)),y+ny*(.006+bul*math.sin(t*math.pi*.9)-(.03 if t==1 else 0)),top-.08-(H)*t))
        c.append((x-nx*.07,y-ny*.07,top-.06-H)); rows.append(c)
    m=len(rows[0])
    for c in rows: V+=c
    for i in range(N):
        q=(i+1)%N
        for j in range(m-1): F.append((i*m+j,q*m+j,q*m+j+1,i*m+j+1))
    F.append(tuple(i*m for i in range(N))); o=obj('cap',V,F,green); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); out.append(o)
    def spot(r):
        if r.random()<.42: x,y,nx,ny=rim(r.randrange(N)); k=r.uniform(-.05,.015); return x+nx*k,y+ny*k,top+.0,nx*.10,ny*.10
        return r.uniform(-.44,.44),r.uniform(-.44,.44),top+.02,0,0
    out.append(blades(n,seed,spot,.09,.18,.036,('35902a','70c63c','ccee64')))
    # pebbles in the earth, crystals in the stone
    for s in range(4):
        for _ in range(5):
            u,z=rr.uniform(-.40,.40),rr.uniform(-.10,.18); r=rr.uniform(.028,.062); p=(.485,u,z); 
            for _ in range(s): p=(-p[1],p[0],p[2])
            q=(r*.6,r*1.2,r*.85) if s%2==0 else (r*1.2,r*.6,r*.85); out.append(ball('peb',p,q,peb,3))
        if ore and strata:
            for u0,z0,k in ((rr.uniform(-.30,-.12),rr.uniform(-.40,-.28),1),(rr.uniform(.12,.32),rr.uniform(-.36,-.22),.8)):
                for j in range(4):
                    a=rr.uniform(-.9,.9); L=rr.uniform(.13,.21)*k; g=crystal('ore',(0,0,L*.55),.045*k*rr.uniform(.8,1.25),L,MT(ore),6,rr.random()); R=Matrix.Rotation(math.pi/2,4,'Y')@Matrix.Rotation(a,4,'X')@Matrix.Rotation(rr.uniform(-.5,.5),4,'Y'); T=Matrix.Translation((.47,u0+rr.uniform(-.06,.06),z0+rr.uniform(-.03,.05))); g.data.transform(Matrix.Rotation(s*math.pi/2,4,'Z')@T@R); out.append(g)
    e=group('turf',out); e.scale=(size,)*3; return e
def brickblock(size=1.0,seed=5,kind='stone'):
    rr=random.Random(seed); out=[]; pal={'stone':[(.30,'6a7488'),(.55,'8f9ab0'),(.75,'b6c0d2')],'warm':[(.30,'8a4a34'),(.55,'b5674a'),(.75,'d48c66')]}[kind]; ms=[tmat('brick%d'%i,[(p,c) for p,c in pal],2.2+i*.4,5,.45,.04,.62,.35) for i in range(3)]; out.append(rbox('mortar',(0,0,0),(.93,.93,.93),mat('mortar','3f4760' if kind=='stone' else '5a3a34',rough=.9),.05))
    H=1/3
    for r in range(3):
        z=-.5+H*(r+.5)
        for s in range(4):
            a=[(-.5,.02),(.02,.5)] if (r+s)%2 else [(-.5,-.17),(-.17,.5)]
            for u0,u1 in a:
                w=u1-u0; o=rbox('b',(.5-.12,(u0+u1)/2,z),(.27,w-.036,H-.036),ms[rr.randrange(3)],.040,4,.007,rr.randrange(99),4); o.data.transform(Matrix.Rotation(s*math.pi/2,4,'Z')); out.append(o)
    out.append(rbox('lid',(0,0,.44),(.80,.80,.13),ms[0],.03)); e=group('bricks',out); e.scale=(size,)*3; return e
