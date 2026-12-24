import bpy, math, sys, time, os
from mathutils import Vector, Matrix, Euler, Quaternion
ADV='/home/user/kaykit-game-assets/kaykit-character-pack-adventures-1.0/addons/kaykit_character_pack_adventures/'
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.use_denoising=True
    try: sc.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception as e: print('denoiser',e)
    sc.cycles.max_bounces=5; sc.cycles.diffuse_bounces=3; sc.cycles.glossy_bounces=3; sc.cycles.transmission_bounces=4; sc.cycles.transparent_max_bounces=12
    sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
    return sc
def world(col,s=1):
    n=bpy.context.scene.world.node_tree.nodes; bg=[x for x in n if x.type=='BACKGROUND'][0]; bg.inputs[0].default_value=(*col,1); bg.inputs[1].default_value=s
def hexc(h):
    if isinstance(h,int): h='%06x'%h
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
# one character: keep = names of parts to keep, action + frame
def char(name, keep=None, drop=(), action='Idle', frame=1.0, loc=(0,0,0), rz=0, s=1):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=ADV+'Characters/gltf/'+name+'.glb'); new=[o for o in bpy.data.objects if o not in before]
    rig=[o for o in new if o.type=='ARMATURE'][0]; parts={}
    for o in list(new):
        if o.name.startswith('Icosphere') or (o.type=='MESH' and ((keep is not None and not any(k in o.name for k in keep)) or any(d in o.name for d in drop))): bpy.data.objects.remove(o,do_unlink=True); continue
        if o.type=='MESH': parts[o.name.split('.0')[0]]=o
    ad=rig.animation_data
    if ad:
        for t in ad.nla_tracks: t.mute=True
        acts=[a for a in bpy.data.actions if a.name.split('.0')[0]==action or a.name==action]
        if acts:
            a=acts[-1]; ad.action=a
            try:
                if getattr(ad,'action_slot',None) is None and a.slots: ad.action_slot=a.slots[0]
            except Exception as e: print('slot',e)
    bpy.context.scene.frame_set(int(frame), subframe=frame%1)
    root=rig
    while root.parent: root=root.parent
    root.location=loc; root.rotation_mode='XYZ'; root.rotation_euler=(0,0,rz); root.scale=(s,s,s)
    return rig,parts
def freeze(rig):  # keep the pose, drop the action so that bones can be turned by hand
    pb={b.name:(b.location.copy(), b.rotation_quaternion.copy(), b.scale.copy()) for b in rig.pose.bones}
    ad=rig.animation_data
    if ad: ad.action=None; [ad.nla_tracks.remove(t) for t in list(ad.nla_tracks)]
    for b in rig.pose.bones: l,q,s=pb[b.name]; b.rotation_mode='QUATERNION'; b.location=l; b.rotation_quaternion=q; b.scale=s
def area(loc,target,size,power,col,shape='DISK',spec=1):
    d=bpy.data.lights.new('a','AREA'); d.shape=shape; d.size=size; d.energy=power; d.color=col; d.specular_factor=spec if hasattr(d,'specular_factor') else 1; o=bpy.data.objects.new('a',d); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,target,fov=30,res=512,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.angle=math.radians(fov); c.shift_x,c.shift_y=shift; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc=bpy.context.scene; sc.camera=o; sc.render.resolution_x=sc.render.resolution_y=res; return o
def render(path,samples=48,alpha=False,fmt='PNG'):
    sc=bpy.context.scene; sc.cycles.samples=samples; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=0.03; sc.render.film_transparent=alpha; sc.render.image_settings.file_format=fmt; sc.render.image_settings.color_mode='RGBA' if alpha else 'RGB'; sc.render.filepath=path; t=time.time(); bpy.ops.render.render(write_still=True); print('render',path,round(time.time()-t,1),'s')
