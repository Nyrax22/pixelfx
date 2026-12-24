# builds the four heroes with their icon faces and keeps them in heroes.blend;  prep.py [picture.png]
from face import *
sc=reset(); world((.6,.65,.75),.8)
M=dict(white=mat('white',rough=.22,spec=.5,vcol='col',sss=.05),iris=mat('iris',rough=.12,spec=.6,vcol='col',emit=.22),pupil=mat('pupil','07060d',rough=.1,spec=.6),shine=None,line=mat('line','1d1216',rough=.45),teeth=mat('teeth','fffaf0',rough=.25,spec=.5,sss=.12,sssr=(.05,.04,.03)),tongue=mat('tongue','e2515c',rough=.32,spec=.5,sss=.25),deep=mat('deep','3d0b14',rough=.7,spec=.2))
def glow(name,col,st):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=st; u=n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0],u.inputs[0]); return m
M['shine']=glow('shine',(1,1,1),1.3)
def dress(o,kind,sat=1.18,val=1.0):
    for i,mt in enumerate(o.data.materials):
        if not mt or not mt.node_tree or not any(n.type=='TEX_IMAGE' for n in mt.node_tree.nodes): continue
        m=mt.copy(); o.data.materials[i]=m; nt=m.node_tree; b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]; img=[n for n in nt.nodes if n.type=='TEX_IMAGE'][0]
        h=nt.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; nt.links.new(img.outputs[0],h.inputs['Color'])
        for k in ('Base Color','Metallic','Roughness'):
            for l in list(b.inputs[k].links): nt.links.remove(l)
        nt.links.new(h.outputs[0],b.inputs['Base Color']); b.inputs['Metallic'].default_value=0; b.inputs['Roughness'].default_value=.52; b.inputs['Specular IOR Level'].default_value=.38
        if kind=='metal':
            s=nt.nodes.new('ShaderNodeSeparateColor'); s.mode='HSV'; nt.links.new(img.outputs[0],s.inputs[0]); r=nt.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.16; r.inputs['From Max'].default_value=.24; r.inputs['To Min'].default_value=1; r.inputs['To Max'].default_value=0; nt.links.new(s.outputs[1],r.inputs['Value'])
            q=nt.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=.8; nt.links.new(r.outputs[0],q.inputs[0]); nt.links.new(q.outputs[0],b.inputs['Metallic']); w=nt.nodes.new('ShaderNodeMapRange'); w.inputs['To Min'].default_value=.55; w.inputs['To Max'].default_value=.27; nt.links.new(r.outputs[0],w.inputs['Value']); nt.links.new(w.outputs[0],b.inputs['Roughness'])
        if kind=='head': b.inputs['Subsurface Weight'].default_value=.2; b.inputs['Subsurface Radius'].default_value=(.10,.036,.02); b.inputs['Subsurface Scale'].default_value=1; b.inputs['Roughness'].default_value=.46
def polish(o):
    me=o.data; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); smooth_creases(bm); bm.to_mesh(me); bm.free()
    if me.has_custom_normals:
        bpy.context.view_layer.objects.active=o
        try: bpy.ops.mesh.customdata_custom_splitnormals_clear()
        except Exception as e: print('nrm',e)
    m=o.modifiers.new('ss','SUBSURF'); m.levels=2; m.render_levels=2; m.uv_smooth='PRESERVE_BOUNDARIES'
SPEC={
 'rian':dict(file='Knight',eye=dict(iris=('0a2560','1f6fe0','86e2ff'),lid=.066,slope=.30,w=.120,h=.143,ri=.098,x=.212,z=1.590,look=(-.004,-.002),lash=0,ink=1.1),brow=('c98628',[(.070,1.712),(.16,1.738),(.28,1.800),(.385,1.796)],.046),mouth=dict(P=[(-.180,1.390),(-.09,1.414),(0,1.406),(.09,1.414),(.180,1.390),(.150,1.300),(.062,1.232),(-.062,1.232),(-.150,1.300)],teeth=.054,lip=.008,tin=.022,tup=.016)),
 'sera':dict(file='Rogue',eye=dict(iris=('0a4634','1fae66','c6ff8e'),lid=.056,slope=.22,w=.108,h=.128,ri=.088,look=(.004,0),ink=1.15),brow=('8f2c10',[(.075,1.708),(.16,1.742),(.28,1.782),(.365,1.762)],.030),mouth=dict(P=[(-.100,1.350),(-.03,1.358),(.07,1.378),(.175,1.424),(.150,1.352),(.07,1.296),(-.03,1.306)],teeth=.046,tongue=.6)),
 'mori':dict(file='Mage',eye=dict(iris=('3a1268','9446ee','f2b0ff'),lid=.080,slope=.12,w=.108,h=.130,ri=.088,look=(.0,.0),lash=.7),brow=('1c1524',[(.075,1.742),(.16,1.772),(.28,1.800),(.365,1.770)],.030),mouth=dict(P=[(-.130,1.396),(-.05,1.402),(.05,1.402),(.130,1.396),(.108,1.312),(.040,1.252),(-.040,1.252),(-.108,1.312)],teeth=.042)),
 'bram':dict(file='Barbarian',eye=dict(iris=('123050','3f97cf','c6f4ff'),lid=.052,slope=.30,w=.100,h=.118,ri=.080,look=(.0,0),lash=.2),brow=('85858f',[(.060,1.702),(.16,1.742),(.28,1.806),(.39,1.800)],.058),mouth=dict(P=[(-.175,1.404),(-.08,1.414),(0,1.404),(.08,1.414),(.175,1.404),(.182,1.326),(.10,1.254),(0,1.242),(-.10,1.254),(-.182,1.326)],teeth=.074,lower=.056,tongue=.7,lip=.012))}
HE={}; X=0
for k,s in SPEC.items():
    old=set(bpy.data.actions); rig,parts=char(s['file'],action='Idle',frame=1); mm=dict(M)
    for a in bpy.data.actions:
        if a not in old: a['hero']=k; a.use_fake_user=True; mm['lip']=mat('lip_'+k,'dd9b78' if k!='bram' else '6d6d75',rough=.4,spec=.45,sss=.2); hd=[o for n,o in parts.items() if 'Head' in n][0]
    H=Head(hd,rig); e=s['eye']
    for side in (-1,1): eye(H,side,e,mm); brow(H,side,s['brow'][1],s['brow'][2],mat('brow_'+k,s['brow'][0],rough=.6))
    mouth(H,mm and s['mouth']['P'],mm,None,**{a:b for a,b in s['mouth'].items() if a!='P'}); finish(H); g=hd.vertex_groups.get('head'); [v.remove(range(len(hd.data.vertices))) for v in hd.vertex_groups]; g.add(range(len(hd.data.vertices)),1,'REPLACE'); dress(hd,'head',1.12)
    if k=='rian':
        rig.data.pose_position='REST'; bpy.context.view_layer.update(); hm=[o for n,o in parts.items() if 'Helmet' in n][0]; polish(hm); [hm.modifiers.remove(m) for m in list(hm.modifiers)]; GOLD=mat('gold','ffbe3c',rough=.24,spec=.6,metal=1); low_dome(hm); Mh=hd.matrix_world.copy(); Ih=Mh.inverted(); w_=[(v,Mh@v.co) for v in hd.data.vertices]; [setattr(v,'co',Ih@Vector((w.x*(1-.10*min(1,(w.z-1.84)/.2)),w.y*(1-.10*min(1,(w.z-1.84)/.2)),1.84+(w.z-1.84)*.52))) for v,w in w_ if w.z>1.84]; EX=open_helmet(hm,rig,GOLD,mat('lining','3a2620',rough=.8))+slits(hm,rig,mat('slit','0b1022',rough=.5)); rig.data.pose_position='POSE'; dress(hm,'metal',1.7,.80)
    for n,o in parts.items():
        if o is hd or 'Helmet' in n: continue
        polish(o); metal=not any(q in n for q in ('Body','Arm','Leg','Cape','Hat')) or k=='rian' and 'Cape' not in n; dress(o,'metal' if metal else 'cloth')
    r=rig
    while r.parent: r=r.parent
    r.name='root_'+k; rig.name='rig_'+k
    for n,o in parts.items(): o['part']=n; o['hero']=k
    HE[k]=(rig,parts,r)
bpy.ops.file.pack_all(); import os; bpy.ops.wm.save_as_mainfile(filepath=os.environ.get('INKFOLD_ICON','/tmp/inkfold-icon/')+'heroes.blend')
if len(sys.argv)>1:
    show=len(sys.argv)>2 and sys.argv[2]=='gear'
    for k,(rig,parts,r) in HE.items():
        r.location=(X,0,0); X+=1.5
        for n,o in parts.items(): o.hide_render=not any(q in n for q in (('Head','Body','Hat','Helmet') if show else ('Head','Body')))
    area((-1,-6,5),(2.2,0,1.5),2.5,620,(1,.95,.9)); area((6,-5,3),(2.2,0,1.5),3,260,(.8,.9,1)); c=cam((2.25,-12,1.55),(2.25,0,1.62),30,1400); c.data.angle=math.radians(28); sc.render.resolution_y=420; render(sys.argv[1],20)
