# Carving kit for the pieces of the interface: rounded plates of painted wood, leather, parchment, brass and wax,
# lit from the upper left like the world and seen from straight above (or a little from the front). 1 unit = 1% of the short side of the screen.
import bpy, bmesh, math, os, sys, time, random
from mathutils import Vector, noise
TEX = os.environ['INKFOLD_UI']  # where tex.mjs wrote its pictures, and where the renders go
PX = float(os.environ.get('PX', 12))
def lin(h): h = h.lstrip('#'); return tuple(((c/12.92) if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2], 16)/255 for i in (0, 2, 4)))
def reset(amb=.40, key=2.45, fill=.5):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = [n for n in w.node_tree.nodes if n.type == 'BACKGROUND'][0]; bg.inputs[0].default_value = (.86, .92, 1, 1); bg.inputs[1].default_value = amb
    def sun(rot, e, col, ang): d = bpy.data.lights.new('s', 'SUN'); d.energy = e; d.color = col; d.angle = ang; o = bpy.data.objects.new('s', d); bpy.context.collection.objects.link(o); o.rotation_euler = rot
    sun((math.radians(-38), math.radians(-30), 0), key, (1, .93, .80), .35); sun((math.radians(50), math.radians(34), 0), fill, (.70, .82, 1), .8)
    _M.clear(); return sc
_M = {}
def mat(key, hexv, tex=None, scale=.05, rot=0, k=1.0, bump=.35, rough=.6, spec=.3, metal=0, edge=.35, ao=.55, ramp=None, emit=0, aod=1.4, off=(0, 0), light='fff3d6'):
    if key in _M: return _M[key]
    m = bpy.data.materials.new(key); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = [n for n in N if n.type == 'BSDF_PRINCIPLED'][0]; new = lambda t: N.new('ShaderNode'+t)
    def mix(kind, fac, a, c):
        q = new('Mix'); q.data_type = 'RGBA'; q.blend_type = kind; q.clamp_result = False
        for s, v in ((q.inputs[0], fac), (q.inputs[6], a), (q.inputs[7], c)):
            if hasattr(v, 'node'): L.new(v, s)
            elif isinstance(v, tuple): s.default_value = (*v, 1) if len(v) == 3 else v
            else: s.default_value = v
        return q.outputs[2]
    col = lin(hexv)
    if ramp:  # colour by the distance from the rim
        at = new('Attribute'); at.attribute_name = 'e'; r = new('ValToRGB'); e = r.color_ramp.elements; mx = ramp[-1][0]
        for i, (p, c) in enumerate(ramp): q = e[0] if i == 0 else e[-1] if i == len(ramp)-1 else e.new(p/mx); q.position = p/mx; q.color = (*lin(c), 1)
        d = new('Math'); d.operation = 'DIVIDE'; d.inputs[1].default_value = mx; L.new(at.outputs['Fac'], d.inputs[0])
        nz = new('TexNoise'); nz.inputs['Scale'].default_value = .5; nz.inputs['Detail'].default_value = 4; tc0 = new('TexCoord'); L.new(tc0.outputs['Object'], nz.inputs['Vector']); a2 = new('Math'); a2.operation = 'MULTIPLY_ADD'; a2.inputs[1].default_value = .5; L.new(nz.outputs[0], a2.inputs[0]); s2 = new('Math'); s2.operation = 'SUBTRACT'; s2.inputs[1].default_value = .25; L.new(a2.outputs[0], s2.inputs[0]); m2 = new('Math'); m2.operation = 'MULTIPLY'; L.new(s2.outputs[0], m2.inputs[0]); L.new(d.outputs[0], m2.inputs[1]); a3 = new('Math'); a3.operation = 'ADD'; L.new(d.outputs[0], a3.inputs[0]); L.new(m2.outputs[0], a3.inputs[1]); a2.inputs[2].default_value = 0; L.new(a3.outputs[0], r.inputs[0]); col = r.outputs[0]
    if tex:
        tc = new('TexCoord'); mp = new('Mapping'); mp.inputs['Scale'].default_value = (scale, scale, scale); mp.inputs['Rotation'].default_value = (0, 0, rot); mp.inputs['Location'].default_value = (*off, 0); L.new(tc.outputs['Object'], mp.inputs[0])
        def im(s): q = new('TexImage'); q.image = bpy.data.images.load(TEX+'/'+tex+s+'.png', check_existing=True); q.image.colorspace_settings.name = 'Non-Color'; L.new(mp.outputs[0], q.inputs[0]); return q.outputs[0]
        g = new('Math'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = 2; L.new(im('_c'), g.inputs[0]); p = new('Math'); p.operation = 'POWER'; p.inputs[1].default_value = k*1.7; L.new(g.outputs[0], p.inputs[0]); cc = new('CombineColor'); [L.new(p.outputs[0], cc.inputs[i]) for i in range(3)]; col = mix('MULTIPLY', 1.0, col, cc.outputs[0])
        if bump: bp = new('Bump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .35; L.new(im('_h'), bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    if edge: geo = new('NewGeometry'); mr = new('MapRange'); mr.inputs['From Min'].default_value = .51; mr.inputs['From Max'].default_value = .60; L.new(geo.outputs['Pointiness'], mr.inputs[0]); f = new('Math'); f.operation = 'MULTIPLY'; f.inputs[1].default_value = edge; L.new(mr.outputs[0], f.inputs[0]); col = mix('MIX', f.outputs[0], col, lin(light))
    if ao: q = new('AmbientOcclusion'); q.inputs['Distance'].default_value = aod; q.samples = 8; i = new('Math'); i.operation = 'SUBTRACT'; i.inputs[0].default_value = 1; L.new(q.outputs['AO'], i.inputs[1]); f = new('Math'); f.operation = 'MULTIPLY'; f.inputs[1].default_value = ao; L.new(i.outputs[0], f.inputs[0]); col = mix('MULTIPLY', f.outputs[0], col, (.28, .16, .14))
    if hasattr(col, 'node'): L.new(col, b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Metallic'].default_value = metal
    if emit: (L.new(col, b.inputs['Emission Color']) if hasattr(col, 'node') else None); b.inputs['Emission Strength'].default_value = emit
    _M[key] = m; return m
def ring_pts(w, h, r, n=8, step=1.4, wob=0, seed=0, cut=0):
    r = max(.02, min(r, w/2-.01, h/2-.01)); P = []
    def edge(a, b):
        L = math.dist(a, b); k = max(1, round(L/step)); [P.append((a[0]+(b[0]-a[0])*i/k, a[1]+(b[1]-a[1])*i/k)) for i in range(k)]
    C = [(w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)]
    for i, (cx, cy, a0) in enumerate(C):
        for j in range(n): a = math.radians(a0+90*j/n); P.append((cx+r*math.cos(a), cy+r*math.sin(a)))
        a = math.radians(a0+90); p = (cx+r*math.cos(a), cy+r*math.sin(a)); q = C[(i+1) % 4]; b = math.radians(q[2]); edge(p, (q[0]+r*math.cos(b), q[1]+r*math.sin(b)))
    if wob:
        out = []; m = len(P)
        for i, (x, y) in enumerate(P):
            a, b = P[i-1], P[(i+1) % m]; tx, ty = b[0]-a[0], b[1]-a[1]; l = math.hypot(tx, ty) or 1; d = (noise.noise(Vector((x*.16+seed*9.7, y*.16, seed)))*1.2+noise.noise(Vector((x*.55, y*.55+seed*3.1, seed+4)))*.45)*wob; out.append((x+ty/l*d, y-tx/l*d))
        P = out
    return P
def obj(name, V, F, m, smooth=True, attr=None, mi=None):
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); [me.materials.append(q) for q in (m if isinstance(m, (list, tuple)) else [m])]
    if attr is not None: a = me.attributes.new('e', 'FLOAT', 'POINT'); a.data.foreach_set('value', attr)
    if mi: [setattr(f, 'material_index', mi[i]) for i, f in enumerate(me.polygons)]
    for f in me.polygons: f.use_smooth = smooth and len(f.vertices) == 4
    me.update(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def plate(m, w, h, r=2, z0=0, z1=1, bev=.35, at=(0, 0), wob=0, seed=0, ins=(), hole=None, dome=0, rot=0, seg=4, step=1.4, n=8):
    """A rounded plate. ins: more rings inwards (for colour by distance); hole=(w, h, r, bevel) cuts an opening; dome lifts the middle."""
    rings = [(0, z0), (0, z1-bev)] + [(bev*(1-math.cos(math.radians(90*i/seg))), z1-bev+bev*math.sin(math.radians(90*i/seg))) for i in range(1, seg+1)]
    mx = min(w, h)/2; [rings.append((i, z1+dome*(1-(1-min(1, i/mx))**2))) for i in ins if i < mx-.05]
    base = ring_pts(w, h, r, n, step, 0, seed); wo = ring_pts(w, h, r, n, step, wob, seed); V = []; E = []; F = []; K = len(base)
    for i, z in rings:
        q = ring_pts(w-2*i, h-2*i, max(.05, r-i), n, step) if i else base
        if len(q) != K:  # the edges have lost a point or two: walk along the outer ring instead
            q = [(x*(w-2*i)/w, y*(h-2*i)/h) for x, y in base]
        fade = max(0, 1-i/4); V += [(q[j][0]+(wo[j][0]-base[j][0])*fade+at[0], q[j][1]+(wo[j][1]-base[j][1])*fade+at[1], z) for j in range(K)]; E += [i]*K
    R = len(rings)
    for a in range(R-1):
        for j in range(K): k = (j+1) % K; F.append((a*K+j, a*K+k, (a+1)*K+k, (a+1)*K+j))
    if hole:
        hw, hh, hr, hb = hole; H = ring_pts(hw, hh, hr, n, step); T = [(0, z1-0), (-hb*.5, z1), (0, z1-hb*.3), (hb*.3, z1-hb*.75), (hb*.35, z0)]; b0 = len(V); KH = len(H)
        hr_ = [(hb, z1), (hb*.55, z1-hb*.12), (hb*.2, z1-hb*.45), (0, z1-hb), (0, z0)]
        for g, z in hr_: q = ring_pts(hw+2*g, hh+2*g, hr+g, n, step); q = q if len(q) == KH else [(x*(hw+2*g)/hw, y*(hh+2*g)/hh) for x, y in H]; V += [(x+at[0], y+at[1], z) for x, y in q]; E += [9]*KH
        for a in range(len(hr_)-1):
            for j in range(KH): k = (j+1) % KH; F.append((b0+a*KH+j, b0+(a+1)*KH+j, b0+(a+1)*KH+k, b0+a*KH+k)[::-1])
        o = obj('p', V, F, m, attr=E); bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); A = [bm.verts[(R-1)*K+j] for j in range(K)]; B = [bm.verts[b0+j] for j in range(KH)]; ea = [bm.edges.get((A[j], A[(j+1) % K])) for j in range(K)]; eb = [bm.edges.get((B[j], B[(j+1) % KH])) for j in range(KH)]; bmesh.ops.bridge_loops(bm, edges=[e for e in ea+eb if e]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); [setattr(f, 'use_smooth', True) for f in o.data.polygons]
    else: F.append(tuple((R-1)*K+j for j in range(K))); o = obj('p', V, F, m, attr=E)
    if rot: o.rotation_euler = (0, 0, rot)
    return o
def slab(m, pts, z0, z1, bev=.3, seg=3, at=(0, 0), top=None):
    """Any outline (counter-clockwise or not) as a plate with a rounded upper edge."""
    a = sum(p[0]*q[1]-q[0]*p[1] for p, q in zip(pts, pts[1:]+pts[:1])); pts = pts if a > 0 else pts[::-1]; bm = bmesh.new(); V = [bm.verts.new((x+at[0], y+at[1], z0)) for x, y in pts]; f = bm.faces.new(V); r = bmesh.ops.extrude_face_region(bm, geom=[f]); up = [v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]; [setattr(v.co, 'z', z1) for v in up]; bm.normal_update(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    tops = [e for e in bm.edges if all(abs(v.co.z-z1) < 1e-5 for v in e.verts)]; bmesh.ops.bevel(bm, geom=tops, offset=bev, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True); me = bpy.data.meshes.new('slab'); bm.to_mesh(me); bm.free(); me.materials.append(m)
    for q in me.polygons: q.use_smooth = len(q.vertices) <= 4
    o = bpy.data.objects.new('slab', me); bpy.context.collection.objects.link(o); return o
def dome(m, x, y, r, z=0, k=.6, n=24, seg=6, ry=None):
    V = [(x, y, z+r*k)]; F = []
    for i in range(1, seg+1):
        a = math.pi/2*i/seg
        for j in range(n): t = 2*math.pi*j/n; V.append((x+r*math.sin(a)*math.cos(t), y+(ry or r)*math.sin(a)*math.sin(t), z+r*k*math.cos(a)))
    for j in range(n): F.append((0, 1+j, 1+(j+1) % n))
    for i in range(seg-1):
        for j in range(n): F.append((1+i*n+j, 1+(i+1)*n+j, 1+(i+1)*n+(j+1) % n, 1+i*n+(j+1) % n))
    o = obj('d', V, F, m); [setattr(f, 'use_smooth', True) for f in o.data.polygons]; return o
def tube(m, P, r, n=10, closed=False, z=None):
    Q = [Vector((*p, z)) if len(p) == 2 else Vector(p) for p in P]; V = []; F = []; K = len(Q)
    for i, p in enumerate(Q):
        a, b = (Q[i-1], Q[(i+1) % K]) if closed else (Q[max(0, i-1)], Q[min(K-1, i+1)]); t = (b-a).normalized(); s = t.cross(Vector((0, 0, 1))); s = s.normalized() if s.length > 1e-4 else Vector((1, 0, 0)); u = s.cross(t); rr = r(i/(K-1)) if callable(r) else r
        for j in range(n): c = 2*math.pi*j/n; V.append(tuple(p+s*math.cos(c)*rr+u*math.sin(c)*rr))
    for i in range(K if closed else K-1):
        for j in range(n): F.append((i*n+j, i*n+(j+1) % n, ((i+1) % K)*n+(j+1) % n, ((i+1) % K)*n+j))
    if not closed: F.append(tuple(range(n))[::-1]); F.append(tuple((K-1)*n+j for j in range(n)))
    return obj('t', V, F, m)
def stitches(m, P, z, length=1.0, gap=.7, r=.16, closed=True):
    """A thread going in and out along a line of points."""
    Q = P+[P[0]] if closed else P; D = [0]; [D.append(D[-1]+math.dist(Q[i], Q[i+1])) for i in range(len(Q)-1)]; T = D[-1]; n = max(1, round(T/(length+gap))); s = T/n
    def at(d):
        d = d % T if closed else min(max(d, 0), T); i = max(0, min(len(Q)-2, next((j for j in range(len(D)-1) if D[j+1] >= d), len(D)-2))); k = (d-D[i])/((D[i+1]-D[i]) or 1); return (Q[i][0]+(Q[i+1][0]-Q[i][0])*k, Q[i][1]+(Q[i+1][1]-Q[i][1])*k)
    for i in range(n): a = i*s+gap/2; L = s-gap; pts = [(*at(a+L*t/5), z+r*.5*math.sin(math.pi*t/5)-(.12 if t in (0, 5) else 0)) for t in range(6)]; tube(m, pts, r, 7)
def outline(d, k=1.0, ox=0, oy=0, step=.35, flip=True):
    """The lines of an SVG path as lists of points; y turned up, scaled by k round the middle of a 24 x 24 box."""
    from svgelements import Path
    out = []
    for sp in Path(d).as_subpaths():
        sp = Path(sp); L = sp.length(error=1e-3); n = max(8, round(L/step)); P = [sp.point(i/n) for i in range(n)]; Q = []
        for p in P:
            q = ((p.x-12)*k+ox, ((12-p.y) if flip else (p.y-12))*k+oy)
            if not Q or math.dist(q, Q[-1]) > 1e-3: Q.append(q)
        if math.dist(Q[0], Q[-1]) < 1e-3: Q.pop()
        out.append(Q)
    return out
def puff(m, shape, z0=0, h=1.2, w=2.0, k=1.0, at=(0, 0), rot=0, area=.12, holes=True, pw=2.0, lift=0, bend=None):
    """A soft cushion over an outline (SVG path in a 24 x 24 box, or points): it rises over the width w to the height h."""
    import triangle as tri, numpy as np
    from scipy.spatial import cKDTree
    R = outline(shape, k) if isinstance(shape, str) else [list(q) for q in (shape if isinstance(shape[0][0], (list, tuple)) else [shape])]
    ar = lambda P: sum(p[0]*q[1]-q[0]*p[1] for p, q in zip(P, P[1:]+P[:1]))/2
    def inside(p, P):
        c = False
        for a, b in zip(P, P[1:]+P[:1]):
            if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: c = not c
        return c
    def core(P):  # a point inside
        i = max(range(len(P)), key=lambda q: P[q][0]*1.0+P[q][1]*.01); a, b, c = P[i-1], P[i], P[(i+1) % len(P)]; q = ((a[0]+b[0]+c[0])/3, (a[1]+b[1]+c[1])/3)
        for t in (.5, .3, .1, .05, .02): q = (b[0]-t, b[1]); 
        for t in (.02, .05, .1, .2, .4):
            for dy in (0, .05, -.05): q = (b[0]-t, b[1]+dy); 
            if inside(q, P): return q
        return ((a[0]+b[0]+c[0])/3, (a[1]+b[1]+c[1])/3)
    V = []; Sg = []; H = []; lv = [sum(inside(P[0], Q) for Q in R if Q is not P) for P in R]
    for P, l in zip(R, lv):
        b = len(V); V += P; Sg += [(b+i, b+(i+1) % len(P)) for i in range(len(P))]
        if l % 2 and holes: H.append(core(P))
    D = dict(vertices=np.array(V), segments=np.array(Sg)); H and D.update(holes=np.array(H)); T = tri.triangulate(D, f'pq28a{area*k*k:.4f}'); X = T['vertices']; Fc = T['triangles']
    fine = np.concatenate([np.linspace(P[i], P[(i+1) % len(P)], 6, endpoint=False) for P in R for i in range(len(P))]); d = cKDTree(fine).query(X)[0]; t = np.clip(d/w, 0, 1); z = z0+h*(1-(1-t)**pw)**(1/pw)+lift
    c, s = math.cos(rot), math.sin(rot); X2 = [(x*c-y*s+at[0], x*s+y*c+at[1], q+(bend(x, y) if bend else 0)) for (x, y), q in zip(X.tolist(), z.tolist())]; n = len(X2); on = d < 1e-6
    from collections import Counter
    E = Counter(tuple(sorted((f[i], f[(i+1) % 3]))) for f in Fc.tolist() for i in range(3)); rim = {e for e, q in E.items() if q == 1}; low = {}; F = []
    for f in Fc.tolist():
        F.append(tuple(f))
        for i in range(3):
            a, b = f[i], f[(i+1) % 3]
            if tuple(sorted((a, b))) in rim:
                for q in (a, b):
                    if q not in low: low[q] = len(X2); X2.append((X2[q][0], X2[q][1], z0-.02 if not bend else X2[q][2]-.12))
                F.append((b, a, low[a], low[b]))
    o = obj('puff', X2, F, m, attr=d.tolist()+[0.0]*(len(X2)-n)); void = on; [setattr(f, 'use_smooth', len(f.vertices) == 3) for f in o.data.polygons]; return o
def turned(m, pts, x=0, y=0, n=64, s=1.0, smooth=True):  # a body of revolution seen from above: (radius, height) from the outside in
    V = []; F = []
    for r, z in pts: V += [(x+math.cos(2*math.pi*i/n)*r*s, y+math.sin(2*math.pi*i/n)*r*s, z*s) for i in range(n)]
    for a in range(len(pts)-1):
        for i in range(n): j = (i+1) % n; F.append((a*n+i, a*n+j, (a+1)*n+j, (a+1)*n+i))
    F.append(tuple((len(pts)-1)*n+i for i in range(n))); return obj('l', V, F, m, smooth)
def shadow():
    bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 0, 0)); o = bpy.context.object; o.is_shadow_catcher = True; return o
def shoot(name, w, h, tilt=0, samples=40, alpha=True, px=None, at=(0, 0)):
    sc = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.clip_end = 500; c.ortho_scale = max(w, h); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); t = math.radians(tilt); o.location = (at[0], at[1]-math.sin(t)*100, math.cos(t)*100); o.rotation_euler = (t, 0, 0); sc.camera = o
    p = px or PX; sc.render.resolution_x = round(w*p); sc.render.resolution_y = round(h*p); sc.render.resolution_percentage = 100; sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .02; sc.render.film_transparent = alpha; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if alpha else 'RGB'; sc.render.filepath = f'{TEX}/{name}.png'; a = time.time(); bpy.ops.render.render(write_still=True); print('done', name, round(time.time()-a, 1), 's', flush=True)
