# Faces for the icon: big living eyes, brows and open mouths, laid onto the smooth heads of the four heroes.
from lib import *
import bmesh, numpy as np
from mathutils.bvhtree import BVHTree
def lin(h): return hexc(h)
def mat(name,col=None,rough=.5,spec=.4,metal=0,sss=0,emit=0,vcol=None,coat=0,sssr=(.09,.035,.02)):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]
    if col is not None: b.inputs['Base Color'].default_value=(*lin(col),1)
    if vcol: a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name=vcol; nt.links.new(a.outputs[0],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Metallic'].default_value=metal
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=sssr; b.inputs['Subsurface Scale'].default_value=1
    if emit: 
        b.inputs['Emission Strength'].default_value=emit
        if vcol: nt.links.new(a.outputs[0],b.inputs['Emission Color'])
        else: b.inputs['Emission Color'].default_value=(*lin(col),1)
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.06
    return m
def obj(name,V,F,mats,cols=None,mi=None,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V],[],F); 
    for m in (mats if isinstance(mats,(list,tuple)) else [mats]): me.materials.append(m)
    if cols is not None:
        ca=me.color_attributes.new('col','FLOAT_COLOR','POINT'); 
        for i,c in enumerate(cols): ca.data[i].color=(*c,1)
    for i,f in enumerate(me.polygons):
        f.use_smooth=smooth
        if mi: f.material_index=mi[i]
    me.update(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
def islands(bm):
    bm.faces.ensure_lookup_table(); seen=set(); out=[]
    for f in bm.faces:
        if f.index in seen: continue
        st=[f]; seen.add(f.index); g=[]
        while st:
            q=st.pop(); g.append(q)
            for e in q.edges:
                for r in e.link_faces:
                    if r.index not in seen: seen.add(r.index); st.append(r)
        out.append(g)
    return out
def box(g): P=np.array([v.co[:] for q in g for v in q.verts]); return P.min(0),P.max(0)
def smooth_creases(bm,limit=38):
    cl=bm.edges.layers.float.get('crease_edge') or bm.edges.layers.float.new('crease_edge')
    for e in bm.edges: a=e.calc_face_angle(0) if len(e.link_faces)==2 else 0; e[cl]=0.0 if a<math.radians(limit) else min(.85,(math.degrees(a)-30)/70); e.smooth=True
    for f in bm.faces: f.smooth=True
def baked(me,levels=2,name='q'):  # the mesh as it is after smoothing
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); m=o.modifiers.new('s','SUBSURF'); m.levels=levels; m.render_levels=levels; m.uv_smooth='PRESERVE_BOUNDARIES'; bpy.context.view_layer.update(); r=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return r
class Head:
    def __init__(s,o,rig,brow=True):
        s.o=o; s.rig=rig; me=o.data; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); kill=[]
        for g in islands(bm):
            lo,hi=box(g); w=hi[0]-lo[0]
            if hi[1]<-.2 and lo[2]>1.5 and w<.32 and abs((lo[0]+hi[0])/2)>.1: kill+=g   # eyes and brows
        bmesh.ops.delete(bm,geom=kill,context='FACES'); smooth_creases(bm); bm.to_mesh(me); 
        main=max(islands(bm),key=len); m2=bmesh.new(); mp={}
        for f in main:
            vs=[]
            for v in f.verts:
                if v not in mp: mp[v]=m2.verts.new(v.co)
                vs.append(mp[v])
            m2.faces.new(vs)
        smooth_creases(m2); t=bpy.data.meshes.new('t'); m2.to_mesh(t); m2.free(); bm.free(); q=baked(t); b=bmesh.new(); b.from_mesh(q); bmesh.ops.triangulate(b,faces=b.faces); s.bvh=BVHTree.FromBMesh(b); b.free()
        if me.has_custom_normals:
            bpy.context.view_layer.objects.active=o
            try: bpy.ops.mesh.customdata_custom_splitnormals_clear()
            except Exception as e: print('nrm',e)
    def y(s,x,z):
        h=s.bvh.ray_cast(Vector((x,-2,z)),Vector((0,1,0))); return h[0].y if h[0] else -.2
    def pt(s,x,z,off=0): return Vector((x,s.y(x,z)-off,z))
    def join(s,o):  # moves with the head
        h=s.o; o.parent=h.parent; o.matrix_parent_inverse=h.matrix_parent_inverse.copy(); o.matrix_basis=h.matrix_basis.copy(); g=o.vertex_groups.new(name='head'); g.add(range(len(o.data.vertices)),1,'REPLACE'); a=o.modifiers.new('arm','ARMATURE'); a.object=s.rig; o.name=s.o.name+'_'+o.name; return o
    # a rounded patch on the skin: edge(a) -> radius at that angle round (cx,cz)
    def patch(s,name,cx,cz,edge,off,dome,m,color,nr=10,na=48,flat=0):
        V=[];F=[];C=[]; y0=s.y(cx,cz)
        def add(x,z,f): Y=s.y(x,z); Y=Y*(1-flat)+y0*flat; V.append((x,Y-off-dome*(1-f*f),z)); C.append(color(x,z,f))
        add(cx,cz,0)
        for i in range(1,nr+1):
            f=i/nr
            for j in range(na): a=j/na*math.tau; r=edge(a)*f; add(cx+math.cos(a)*r,cz+math.sin(a)*r,f)
        for j in range(na): k=(j+1)%na; F.append((0,1+k,1+j))
        for i in range(nr-1):
            for j in range(na): k=(j+1)%na; A=1+i*na; B=A+na; F.append((A+j,A+k,B+k,B+j))
        # a skirt back into the skin
        n=len(V); 
        for j in range(na): v=V[1+(nr-1)*na+j]; V.append((v[0],v[1]+off+dome+.03,v[2])); C.append(C[1+(nr-1)*na+j])
        for j in range(na): k=(j+1)%na; A=1+(nr-1)*na; F.append((A+j,A+k,n+k,n+j))
        return s.join(obj(name,V,F,m,C))
    # a band along a line of points (x,z), w(t) half width in the face plane, d(t) half thickness
    def band(s,name,P,w,d,m,off=0,color=None,na=12,caps=True,follow=1):
        V=[];F=[];C=[]; n=len(P); Q=[s.pt(x,z,off) for x,z in P]
        for i,p in enumerate(Q):
            t=i/(n-1); T=(Q[min(n-1,i+1)]-Q[max(0,i-1)]).normalized(); N=Vector((0,-1,0)); B=T.cross(N).normalized(); N=B.cross(T).normalized()
            for j in range(na): a=j/na*math.tau; V.append(p+B*math.cos(a)*w(t)+N*math.sin(a)*d(t)); C.append(color(t) if color else (1,1,1))
        for i in range(n-1):
            for j in range(na): k=(j+1)%na; F.append((i*na+j,i*na+k,(i+1)*na+k,(i+1)*na+j))
        F.append(tuple(range(na-1,-1,-1))); F.append(tuple((n-1)*na+j for j in range(na))); o=obj(name,V,F,m,C); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return s.join(o)
def spline(P,n=8,closed=False):
    P=[Vector(p) for p in P]; L=len(P); out=[]; m=L if closed else L-1
    for i in range(m):
        a=P[(i-1)%L] if closed or i>0 else P[0]*2-P[1]; b=P[i]; c=P[(i+1)%L]; d=P[(i+2)%L] if closed or i+2<L else c*2-b
        for k in range(n): t=k/n; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: out.append(P[-1])
    return out
mixc=lambda a,b,t: tuple(x+(y-x)*max(0,min(1,t)) for x,y in zip(a,b))
def eye(H,side,spec,M):
    cx=side*spec.get('x',.205); cz=spec.get('z',1.60); w,h=spec.get('w',.105),spec.get('h',.125); lid=spec.get('lid',.055); sl=spec.get('slope',.45); low=spec.get('low',9)
    out=lambda x: (x-cx)*side   # + is away from the nose
    top=lambda x: cz+lid+sl*out(x)-spec.get('bow',.9)*max(0,abs(out(x))-w*.35)**2*6
    bot=lambda x: cz-low+0*x
    def edge(a,W=w,H_=h,g=0):
        c,q=math.cos(a),math.sin(a); r=1/((abs(c)/W)**2.4+(abs(q)/H_)**2.4)**(1/2.4)
        # cut by the lid
        lo,hi=0,r
        if cz+q*r>top(cx+c*r)-g:
            for _ in range(24):
                m=(lo+hi)/2
                if cz+q*m>top(cx+c*m)-g: hi=m
                else: lo=m
            r=lo
        return max(.002,r)
    W1,W2=lin('ffffff'),lin('b9c6e2'); H.patch('white',cx,cz,edge,.004,.006,M['white'],lambda x,z,f: mixc(W1,W2,(z-(top(x)-.055))/.055),nr=8)
    # iris: looks where told, cut by the white
    ix=cx+spec.get('look',(0,0))[0]; iz=cz+spec.get('look',(0,0))[1]; ri=spec.get('ri',.082); 
    def inside(x,z):
        dx,dz=x-cx,z-cz; r=math.hypot(dx,dz); return r<=edge(math.atan2(dz,dx))-.004
    def clip(R):
        def e(a):
            c,q=math.cos(a),math.sin(a); r=R
            if not inside(ix+c*r,iz+q*r):
                lo,hi=0,r
                for _ in range(22):
                    m=(lo+hi)/2
                    if inside(ix+c*m,iz+q*m): lo=m
                    else: hi=m
                r=lo
            return max(.002,r)
        return e
    c0,c1,c2=[lin(c) for c in spec['iris']]   # dark rim, middle, light below
    def icol(x,z,f):
        r=math.hypot(x-ix,z-iz)/ri; t=(iz-z)/ri; c=mixc(c1,c2,t*.9+.15); c=mixc(c,c0,(r-.80)/.16); return mixc(c,c0,(t*-1-.15)*.9)
    H.patch('iris',ix,iz,clip(ri),.0085,.010,M['iris'],icol,nr=12); H.patch('pupil',ix,iz-.002,clip(ri*.52),.0125,.010,M['pupil'],lambda x,z,f: (1,1,1),nr=6,na=32)
    # light in the eye, on the same side in both
    for dx,dz,rx,rz in ((-.030,.034,.026,.030),(.030,-.036,.012,.013)):
        X,Z=ix+dx,min(iz+dz,top(ix+dx)-rz*1.05); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1,matrix=Matrix.Translation(H.pt(X,Z,.024))@Matrix.Diagonal((rx,.006,rz,1))); me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); me.materials.append(M['shine']); o=bpy.data.objects.new('light',me); bpy.context.collection.objects.link(o); [setattr(f,'use_smooth',True) for f in me.polygons]; o.visible_shadow=False; H.join(o)
    # the lid: a dark line over the eye, longer at the outer end
    a0,a1=math.pi*.93,math.pi*spec.get('open',.10); A=[a0+(a1-a0)*i/22 for i in range(23)]; A=A if side>0 else [math.pi-a for a in A]; P=[]
    for a in A: r=edge(a)+.004; P.append((cx+math.cos(a)*r,cz+math.sin(a)*r))
    e,q=P[-1],P[-3]; dx,dz=e[0]-q[0],e[1]-q[1]; q=spec.get('lash',1); P.append((e[0]+side*.016*q,e[1]+.006*q)); P.append((e[0]+side*.034*q,e[1]+.020*q))
    P=[(v.x,v.y) for v in spline([(x,z,0) for x,z in P],2)]; k=spec.get('ink',1); H.band('lid',P,lambda t: k*(.005+.014*math.sin(min(1,t*1.12)*math.pi*.72)**1.3*(1-max(0,t-.86)/.14*.75)),lambda t: .010,M['line'],off=.010)
def brow(H,side,P,w,m,d=.030,off=.012):
    Q=[(side*q.x,q.y) for q in spline([(a,b,0) for a,b in P],8)]; n=len(Q); H.band('brow',Q,lambda t: w*(.55+.45*math.sin(min(1,t*2.2)*math.pi/2))*(1-.62*max(0,t-.35)/.65),lambda t: d*(1-.45*t),m,off=off,na=14)
# an open mouth: outline P (x,z) counter-clockwise from the left corner over the top; teeth, tongue
def mouth(H,P,M,skin,depth=.13,teeth=.045,lower=0,tongue=1,lip=.013,gap=None,tin=0,tup=0):
    O=spline([(a,b,0) for a,b in P],8,True); O=[(q.x,q.y) for q in O]; n=len(O); cx=sum(p[0] for p in O)/n; cz=sum(p[1] for p in O)/n
    # the hole
    V=[];F=[]; rings=[(1.0,-.25),(1.0,.01),(.97,depth*.55),(.80,depth*.9),(.45,depth)]
    for k,dy in rings:
        for x,z in O: X=cx+(x-cx)*k; Z=cz+(z-cz)*k; V.append((X,H.y(x,z)+dy,Z))
    for i in range(len(rings)-1):
        for j in range(n): q=(j+1)%n; F.append((i*n+j,i*n+q,(i+1)*n+q,(i+1)*n+j))
    F.append(tuple(range(n))[::-1]); F.append(tuple((len(rings)-1)*n+j for j in range(n))); c=obj('cut',V,F,M['deep'],None); bm=bmesh.new(); bm.from_mesh(c.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bm.to_mesh(c.data); bm.free()
    H.cuts=getattr(H,'cuts',[])+[c]
    # lips
    L=O+[O[0],O[1]]; H.band('lip',L,lambda t: lip,lambda t: lip*1.1,M['lip'],off=-.002,na=10)
    # teeth: a curved row under the upper edge
    xs=[p[0] for p in O]; x0,x1=min(xs),max(xs)
    def edge(x,up):
        b=None
        for i in range(n):
            a,q=O[i],O[(i+1)%n]
            if (a[0]-x)*(q[0]-x)<=0 and a[0]!=q[0]: z=a[1]+(q[1]-a[1])*(x-a[0])/(q[0]-a[0]); b=z if b is None else (max(b,z) if up else min(b,z))
        return b if b is not None else cz
    def row(up,h):
        V=[];F=[]; N=40
        for i in range(N+1):
            t=i/N; x=x0+.012+(x1-x0-.024)*t; e=edge(x,up); hh=h*(1-abs(2*t-1)**5)**.6 if h else 0; g=1-.10*(abs(math.sin(t*math.pi*7))<.16); s=-1 if up else 1; room=abs(edge(x,True)-edge(x,False)); hh=min(hh,room*.96); y=H.y(x,e)+.022+.03*abs(2*t-1)**2
            for a in range(9): q=a/8; V.append((x,y-.012*math.sin(q*math.pi)*g+(.010 if a in (0,8) else 0),e+s*(-.012+(hh+.012)*q)))
        for i in range(N):
            for a in range(8): A=i*9+a; F.append((A,A+1,A+10,A+9))
        o=obj('teeth',V,F,M['teeth']); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.modifiers.new('so','SOLIDIFY').thickness=.012; H.join(o)
    if teeth: row(True,teeth)
    if lower: row(False,lower)
    if tongue:
        zb=min(p[1] for p in O); w=(x1-x0)*.33; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1,matrix=Matrix.Translation((cx,H.y(cx,zb+.02)+.112+tin,zb+.040*tongue+tup))@Matrix.Rotation(.35,4,'X')@Matrix.Diagonal((w,.075,.040*tongue,1))); 
        for v in bm.verts: v.co.z-=.012*math.exp(-((v.co.x-cx)/.02)**2)*(v.co.z>zb)
        me=bpy.data.meshes.new('tongue'); bm.to_mesh(me); bm.free(); me.materials.append(M['tongue']); [setattr(f,'use_smooth',True) for f in me.polygons]; o=bpy.data.objects.new('tongue',me); bpy.context.collection.objects.link(o); H.join(o)
def finish(H):  # smooths the head and opens the mouth
    o=H.o; mw=o.matrix_world.copy(); vg=[g.name for g in o.vertex_groups]; q=baked(o.data.copy(),2,'hd'); 
    t=bpy.data.objects.new('hd2',q); bpy.context.collection.objects.link(t)
    for c in getattr(H,'cuts',[]): m=t.modifiers.new('b','BOOLEAN'); m.operation='DIFFERENCE'; m.object=c; m.solver='EXACT'; m.use_hole_tolerant=True; m.material_mode='TRANSFER'
    bpy.context.view_layer.update(); r=bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); n0,n1=len(q.polygons),len(r.polygons); bpy.data.objects.remove(t)
    for c in getattr(H,'cuts',[]): bpy.data.objects.remove(c)
    for m in list(o.modifiers):
        if m.type=='SUBSURF': o.modifiers.remove(m)
    o.data=r; print('head',o.name,n0,'->',n1,[m.name for m in r.materials]); return o

# a tube through points in space; r(t) radius, flat = height against width
def tube(name,Q,r,m,na=12,flat=1,up=None,closed=False,cap=True):
    Q=[Vector(q) for q in Q]; n=len(Q); V=[];F=[]; N=up or Vector((0,-1,0))
    for i,p in enumerate(Q):
        T=(Q[(i+1)%n]-Q[(i-1)%n]) if closed else (Q[min(n-1,i+1)]-Q[max(0,i-1)]); T.normalize(); B=T.cross(N)
        if B.length<1e-4: B=T.cross(Vector((1,0,0)))
        B.normalize(); N=B.cross(T).normalized(); R=r(i/(n-1)) if callable(r) else r
        for j in range(na): a=j/na*math.tau; V.append(p+B*math.cos(a)*R+N*math.sin(a)*R*flat)
    for i in range(n if closed else n-1):
        q=(i+1)%n
        for j in range(na): k=(j+1)%na; F.append((i*na+j,i*na+k,q*na+k,q*na+j))
    if not closed and cap: F.append(tuple(range(na-1,-1,-1))); F.append(tuple((n-1)*na+j for j in range(na)))
    o=obj(name,V,F,m); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
# The knight's helmet with an open front, so that the whole face shows, and a gold rim round the opening. Everything in the rest pose of the rig.
def open_helmet(o,rig,gold,lining):
    M=o.matrix_world.copy(); q=baked(o.data.copy(),2,'hl'); q.transform(M); b=bmesh.new(); b.from_mesh(q); bmesh.ops.triangulate(b,faces=b.faces); bv=BVHTree.FromBMesh(b); b.free()
    def Y(x,z): h=bv.ray_cast(Vector((x,-2,z)),Vector((0,1,0))); return h[0].y if h[0] else -.3
    side=[(0,1.800),(.20,1.822),(.33,1.812),(.408,1.765),(.420,1.60),(.398,1.46),(.358,1.32),(.300,1.20),(.235,1.08),(.16,.96)]; P=[(-x,z) for x,z in side[:0:-1]]+side; V=[];F=[]; n=len(P)
    for y in (-1.4,-.02):
        for x,z in P: V.append((x,y,z))
    F.append(tuple(range(n))); F.append(tuple(range(2*n-1,n-1,-1)))
    for i in range(n): k=(i+1)%n; F.append((i,n+i,n+k,k))
    c=obj('cutH',V,F,gold); bm=bmesh.new(); bm.from_mesh(c.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bmesh.ops.triangulate(bm,faces=bm.faces); bm.to_mesh(c.data); bm.free()
    t=bpy.data.objects.new('h2',q); bpy.context.collection.objects.link(t); m=t.modifiers.new('b','BOOLEAN'); m.operation='DIFFERENCE'; m.object=c; m.solver='EXACT'; m.use_hole_tolerant=True; m.material_mode='INDEX'; bpy.context.view_layer.update(); r=bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); bpy.data.objects.remove(c)
    out=[]; E=[(0,1.800),(.10,1.812),(.20,1.822),(.30,1.818),(.38,1.788),(.435,1.735)]; E=[(-x,z) for x,z in E[:0:-1]]+E; L=[(v.x,v.y) for v in spline([(x,z,0) for x,z in E],6)]; out.append(tube('rimV',[(x,Y(x,z+.022)-.006,z+.004) for x,z in L],lambda s: .030,gold,flat=.85)); out.append(tube('lining',[(x,Y(x,z+.022)+.040,z-.012) for x,z in L],lambda s: .030,lining,flat=1.3))
    for s in (-1,1):
        L=[(v.x,v.y) for v in spline([(x*s,z,0) for x,z in ((.428,1.745),(.436,1.60),(.418,1.46),(.376,1.32),(.318,1.20),(.262,1.13))],6)]; out.append(tube('rimC',[(x,Y(x,z)-.004,z) for x,z in L],lambda s: .024,gold,flat=.8))
    r.transform(M.inverted()); o.data=r; 
    for k in out: h=rig; k.data.transform(M.inverted()); k.parent=o.parent; k.parent_type=o.parent_type; k.parent_bone=o.parent_bone; k.matrix_parent_inverse=o.matrix_parent_inverse.copy(); k.matrix_basis=o.matrix_basis.copy()
    return out

def low_dome(o,z0=1.86,k=.80):
    M=o.matrix_world.copy(); I=M.inverted()
    for v in o.data.vertices:
        w=M@v.co
        if w.z>z0: w.z=z0+(w.z-z0)*k; v.co=I@w
def slits(o,rig,m,k=.80,z0=1.86):   # the three openings in the visor are dark inside
    M=o.matrix_world.copy(); b=bmesh.new(); b.from_mesh(o.data); b.transform(M); bmesh.ops.triangulate(b,faces=b.faces); bv=BVHTree.FromBMesh(b); b.free(); out=[]
    for x,a,za,zb in ((0,0,1.90,2.17),(-.215,.05,1.90,2.12),(.215,-.05,1.90,2.12)):
        Q=[]; W=[]
        for i in range(13):
            t=i/12; z=z0+((za+(zb-za)*t)-z0)*k; X=x+a*(t-.5); h=bv.ray_cast(Vector((X,-2,z)),Vector((0,1,0))); Q.append((X,h[0].y-.004,z))
        p=tube('slit',Q,lambda t: .004+.030*math.sin(t*math.pi)**.6,m,na=12,flat=.45); p.data.transform(M.inverted()); p.parent=o.parent; p.parent_type=o.parent_type; p.parent_bone=o.parent_bone; p.matrix_parent_inverse=o.matrix_parent_inverse.copy(); p.matrix_basis=o.matrix_basis.copy(); out.append(p)
    return out
