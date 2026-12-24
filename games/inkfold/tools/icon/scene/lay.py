# The picture for the app icon, rendered with Blender (python 3.13, pip install bpy OpenEXR numpy scipy pillow). All of it is made here from the heroes of the game.
#   export INKFOLD_ICON=/some/folder/ ; python prep.py ; python lay.py J $INKFOLD_ICON/Z.png 1240 56 ; python finish.py Z ; python ../cut.py $INKFOLD_ICON/Zn.png
# lay.py <layout> <out.png> <res> <samples>:  loads the heroes, runs the layout, renders with a clear background
import sys, os, json; from gear import *
LAY,OUT,RES,SPP=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); P0=os.environ.get('INKFOLD_ICON','/tmp/inkfold-icon/')
bpy.ops.wm.open_mainfile(filepath=P0+'heroes.blend'); sc=bpy.context.scene; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type in ('LIGHT','CAMERA')]
R={k:(bpy.data.objects['rig_'+k],{o['part']:o for o in bpy.data.objects if o.get('hero')==k and o.type=='MESH' and 'part' in o},bpy.data.objects.get('root_'+k) or bpy.data.objects['rig_'+k]) for k in ('rian','sera','mori','bram')}
CAMK=dict(camloc=(0,-9,2.35),target=(0,0,1.88),fov=20.2); WIDE=.86
def at(u,v,y):  # world point under u,v of the cropped picture on the plane y
    q=(Vector(CAMK['target'])-Vector(CAMK['camloc'])).to_track_quat('-Z','Y').to_matrix(); t=math.tan(math.radians(CAMK['fov'])/2); d=q@Vector(((u-.5)*2*t,-(v-.5)*2*t,-1)); return Vector(CAMK['camloc'])+d*((y-CAMK['camloc'][1])/d.y)
def upd(): bpy.context.view_layer.update()
def hide(k,*names):
    for n,o in R[k][1].items():
        if any(q in n for q in names): o.hide_render=True; o.hide_viewport=True
def pose(k,act,fr):
    rig=R[k][0]; a=[a for a in bpy.data.actions if a.get('hero')==k and a.name.split('.0')[0]==act][0]; ad=rig.animation_data; [setattr(t,'mute',True) for t in ad.nla_tracks]; ad.action=a
    if getattr(ad,'action_slot',None) is None and a.slots: ad.action_slot=a.slots[0]
    sc.frame_set(int(fr),subframe=fr%1); upd(); freeze(rig); upd()
def bw(k,bone): return R[k][0].matrix_world@R[k][0].pose.bones[bone].matrix
def setw(k,bone,M): R[k][0].pose.bones[bone].matrix=R[k][0].matrix_world.inverted()@M; upd()
def turn(k,bone,ax=0,ay=0,az=0): M=bw(k,bone); p=M.to_translation(); setw(k,bone,Matrix.Translation(p)@Euler((ax,ay,az),'XYZ').to_matrix().to_4x4()@Matrix.Translation(-p)@M)
def aim(k,bone,d): M=bw(k,bone); p=M.to_translation(); q=(M.to_3x3()@Vector((0,1,0))).normalized().rotation_difference(Vector(d).normalized()); setw(k,bone,Matrix.Translation(p)@q.to_matrix().to_4x4()@Matrix.Translation(-p)@M)
def head(k): M=bw(k,'head'); return M.to_translation()+M.to_3x3()@Vector((0,.50,0))
def seat(k,u,v,y,s=1,rz=0,mir=1):  # the middle of the head comes to u,v
    r=R[k][2]; r.rotation_mode='XYZ'; r.rotation_euler=(0,0,rz); r.scale=(s*mir,s,s); r.location=(0,0,0); upd(); r.location=at(u,v,y)-head(k); upd()
def hand(k,side): return bw(k,'handslot.'+side).to_translation()
def put(e,p,d,roll=0,s=1):  # its z axis points along d
    d=Vector(d).normalized(); q=Vector((0,0,1)).rotation_difference(d); M=Matrix.Translation(p)@Matrix.Rotation(roll,4,d)@q.to_matrix().to_4x4()@Matrix.Scale(s,4); e.matrix_world=M; upd(); return e
def reach(k,s,T,hint=(0,0,-1),mx=1.35):  # the hand goes to T; the arm grows a little where it is too short
    T=Vector(T); U,L,H=('upperarm.'+s,'lowerarm.'+s,'handslot.'+s); A=bw(k,U).to_translation(); B=bw(k,L).to_translation(); C=bw(k,H).to_translation(); a=(B-A).length; b=(C-B).length; d=(T-A).length; f=max(1,min(mx,d/(a+b)*1.02)); a*=f; b*=f; d=min(d,(a+b)*.999); w=(T-A).normalized(); q=(a*a-b*b+d*d)/(2*d); h=math.sqrt(max(0,a*a-q*q)); n=Vector(hint); n=(n-w*n.dot(w)).normalized(); E=A+w*q+n*h
    if f>1: R[k][0].pose.bones[U].scale.y*=f; upd()
    aim(k,U,E-A); aim(k,L,T-bw(k,L).to_translation()); print('reach',k,s,'stretch %.2f'%f,'off %.3f'%(bw(k,H).to_translation()-T).length); return bw(k,H).to_translation()
def scarf(k,cols=('6a0f1c','c4202e'),r=.30,z=1.10,th=.085):  # a twisted cloth round the neck, over the armour
    m=tmat('scarf',[(.3,cols[0]),(.65,cols[1])],5,5,.30,.02,.8,.15); M=R[k][2].matrix_world; s=R[k][2].scale[2]; out=[]; n,na=140,40
    for j,(rr,zz,t,tw,ph) in enumerate(((r,z+.01,th*.92,2,0),(r*1.10,z-.085,th*1.05,-2,1.3),(r*1.06,z-.175,th*.80,3,2.1))):
        V=[];F=[]
        for i in range(n):
            a=i/n*math.tau; c=Vector((math.cos(a)*rr*1.06,math.sin(a)*rr*.95-.02,zz+.02*math.sin(a*2+ph)+.045*math.sin(a))); e=Vector((math.cos(a),math.sin(a),0)); u=Vector((0,0,1)); W=t*(1+.10*math.sin(a*3+ph))
            for q in range(na): b=q/na*math.tau; f=1+.17*math.sin(4*b+tw*a+ph)+.07*math.sin(9*b-tw*2*a+ph*2); V.append(M@(c+(e*math.cos(b)+u*math.sin(b))*W*f))
        for i in range(n):
            o=(i+1)%n
            for q in range(na): w=(q+1)%na; F.append((i*na+q,i*na+w,o*na+w,o*na+q))
        o=obj('scarf',V,F,m); b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free(); out.append(o)
    return out
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; exec(open(HERE+'env.py').read())
exec(open(HERE+LAY+'.py').read())
f=2*math.degrees(math.atan(math.tan(math.radians(CAMK['fov'])/2)/WIDE)); cam(CAMK['camloc'],CAMK['target'],f,RES); sc.cycles.sample_clamp_indirect=6
sc.render.image_settings.file_format='OPEN_EXR'; sc.render.image_settings.color_depth='32'; render(OUT.replace('.png','.exr'),SPP,alpha=True,fmt='OPEN_EXR')
# who stands in front, who behind: red and green, for the finishing
def kids(o): return [o]+[q for c in o.children for q in kids(c)]
F_=set(o for k in FRONT if k in R for o in R[k][1].values())|set(q for o in bpy.data.objects if o.get('hero') is None and o.parent in [R[k][0] for k in FRONT if k in R] for q in kids(o))|set(q for o in FRONT if not isinstance(o,str) for q in kids(o))
for k in FRONT:
    if k in R: F_|=set(q for o in R[k][1].values() for q in kids(o)); F_|=set(o for o in bpy.data.objects if o.parent==R[k][0] or (o.parent_type=='BONE' and o.parent==R[k][0]))
def em(c):
    m=bpy.data.materials.new('id'); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); u=n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0],u.inputs[0]); return m
A,B=em((1,0,0)),em((0,1,0))
for o in bpy.data.objects:
    if o.type=='LIGHT': o.hide_render=True
    if o.type=='MESH' and not o.hide_render:
        m=A if o in F_ else B
        if len(o.material_slots)==0: o.data.materials.append(m)
        for s in o.material_slots: s.link='OBJECT'; s.material=m
sc.cycles.use_denoising=False; sc.view_settings.view_transform='Raw'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_depth='8'; [setattr(x.inputs[1],'default_value',0) for x in sc.world.node_tree.nodes if x.type=='BACKGROUND']; render(OUT.replace('.png','_m.png'),12,alpha=True)
