sky(.62)
for k in R: hide(k,'Sword','Offhand','Crossbow','Knife','Throwable','Axe','Mug','Shield','Staff','Wand','Spellbook','Badge')
for k in R: pose(k,'Idle',1)
for o in (R['bram'][1].values()):   # the fur of the bear is a warmer brown
    for s in o.material_slots:
        for n in (s.material.node_tree.nodes if s.material and s.material.node_tree else []):
            if n.type=='HUE_SAT' and 'Hat' in o['part']: n.inputs['Saturation'].default_value=2.1; n.inputs['Value'].default_value=1.06
seat('rian',.505,.565,-1.0,1.40,0); seat('mori',.175,.37,.1,.96,.20); seat('sera',.475,.158,1.0,.98,.03); seat('bram',.858,.355,.0,.98,-.18)
turn('rian','head',-.20,0,0); turn('mori','head',-.08,-.10,.10); turn('bram','head',-.02,-.12,-.10); turn('sera','head',-.06,.06,.04)
reach('sera','r',at(.372,.300,.70),(-1,0,-.2),1.5); reach('sera','l',at(.590,.306,.70),(1,0,-.2),1.5)
T=at(.218,.812,-2.05); t=turf(.65); t.rotation_euler=(.20,0,math.radians(41)); t.location=T; hr=reach('rian','r',T+Vector((.06,.10,-.36)),(-1,0,-.6))
GP=at(.70,.885,-1.85); sw=sword(); D=Vector((.66,-.10,.76)).normalized(); hl=reach('rian','l',GP,(1,0,-.7)); put(sw,hl+D*.12,D,.22,.88); sf=scarf('rian',('7a0c1a','d42230'))
FRONT=['rian',t,sw,*sf]
lights(.90,.85)
