sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.use_denoising=True; sc.view_settings.view_transform='Standard'
def sky(st=.8,stops=((0,'1a1c3e'),(.42,'23295a'),(.5,'f0b888'),(.57,'7d95ea'),(.78,'4f68cc'),(1,'cfdcff'))):
    nt=sc.world.node_tree; bg=[x for x in nt.nodes if x.type=='BACKGROUND'][0]; g=nt.nodes.new('ShaderNodeTexCoord'); s=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Generated'],s.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); m=nt.nodes.new('ShaderNodeMapRange'); m.inputs['From Min'].default_value=-1; nt.links.new(s.outputs[2],m.inputs['Value']); nt.links.new(m.outputs[0],r.inputs[0]); e=r.color_ramp.elements
    for i,(p,c) in enumerate(stops): q=e[0] if i==0 else e[-1] if i==len(stops)-1 else e.new(p); q.position=p; q.color=(*lin(c),1)
    nt.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=st
def point(p,power,col,r=.12): d=bpy.data.lights.new('p','POINT'); d.energy=power; d.color=col; d.shadow_soft_size=r; o=bpy.data.objects.new('p',d); bpy.context.collection.objects.link(o); o.location=p; return o
def lights(k=1,rim=1,fill=1):
    area((-3.0,-7.0,5.0),(0,0,1.8),2.2,1060*k,(1,.87,.70)); area((4.5,-5,2.6),(0,0,1.7),3.5,200*k,(.66,.74,1)); area((0.2,-8,0.4),(0,0,1.6),4,250*k*fill,(1,.86,.76))
    area((5.2,3.2,4.6),(0,0,1.8),2.2,1500*rim,(.45,.66,1)); area((-5.2,3.4,4.6),(0,0,1.8),2.2,950*rim,(1,.74,.48)); area((0,4.5,6.5),(0,0,2.2),2.5,240*rim,(.86,.90,1))
