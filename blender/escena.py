import bpy, bmesh, json, math, random, sys
from mathutils import Vector
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
NOCHE = (args[0] if args else 'noche') == 'noche'
OUT = args[1] if len(args) > 1 else '/tmp/bl/r.png'
W, H, SPP = (int(args[2]), int(args[3]), int(args[4])) if len(args) > 4 else (720, 900, 32)
CAM = json.loads(args[5]) if len(args) > 5 else None
O = (-79.46749, 9.01161); kx = 111320*math.cos(math.radians(O[1])); ky = 110570
loc = lambda p: ((p[0]-O[0])*kx, (p[1]-O[1])*ky)
D = json.load(open('/tmp/w/escena.json'))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
random.seed(7)

def nodes_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); return m, nt, out
def L(nt, a, b): nt.links.new(a, b)
def math_(nt, op, a, b=None, v=None):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = op
    for i, x in enumerate([a, b]):
        if x is None: continue
        if isinstance(x, (int, float)): n.inputs[i].default_value = x
        else: L(nt, x, n.inputs[i])
    return n.outputs[0]

def fachada(name, frame, lit, fh, ww, fuerza, seed, vidrio=(0.02,0.025,0.035), banda=0.1, rough=0.04, dia_interior=0.25, grupo=2.0):
    m, nt, out = nodes_mat(name)
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], sp.inputs[0])
    u = math_(nt, 'DIVIDE', math_(nt, 'ADD', sp.outputs[0], sp.outputs[1]), ww); v = math_(nt, 'DIVIDE', sp.outputs[2], fh)
    fu = math_(nt, 'FRACT', u); fv = math_(nt, 'FRACT', v)
    cu = math_(nt, 'FLOOR', math_(nt, 'DIVIDE', u, grupo)); cv = math_(nt, 'FLOOR', v)
    cmb = nt.nodes.new('ShaderNodeCombineXYZ'); L(nt, cu, cmb.inputs[0]); L(nt, cv, cmb.inputs[1]); cmb.inputs[2].default_value = seed
    wn = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '3D'; L(nt, cmb.outputs[0], wn.inputs['Vector'])
    on = math_(nt, 'GREATER_THAN', wn.outputs['Value'], 1-lit)
    # marco: parantes y banda de losa
    mx = math_(nt, 'MAXIMUM', math_(nt, 'LESS_THAN', fu, 0.05), math_(nt, 'GREATER_THAN', fu, 0.95))
    my = math_(nt, 'LESS_THAN', fv, banda)
    marco = math_(nt, 'MAXIMUM', mx, my)
    # interior: luz de techo cálida, varía por departamento
    ramp = nt.nodes.new('ShaderNodeValToRGB'); L(nt, wn.outputs['Color'], ramp.inputs[0])
    sep = nt.nodes.new('ShaderNodeSeparateColor'); L(nt, wn.outputs['Color'], sep.inputs[0]); L(nt, sep.outputs[1], ramp.inputs[0])
    ramp.color_ramp.elements[0].color = (1.0, 0.42, 0.14, 1); ramp.color_ramp.elements[1].color = (1.0, 0.72, 0.42, 1)
    techo = math_(nt, 'POWER', fv, 2.2)
    uc = math_(nt, 'FRACT', math_(nt, 'DIVIDE', u, grupo))
    centro = math_(nt, 'SUBTRACT', 1.0, math_(nt, 'MINIMUM', 1.0, math_(nt, 'MULTIPLY', math_(nt, 'ABSOLUTE', math_(nt, 'SUBTRACT', uc, 0.5)), 1.6)))
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 3.0
    cmb2 = nt.nodes.new('ShaderNodeCombineXYZ'); L(nt, u, cmb2.inputs[0]); L(nt, cv, cmb2.inputs[1]); cmb2.inputs[2].default_value = seed
    L(nt, cmb2.outputs[0], n2.inputs['Vector'])
    mueble = math_(nt, 'MULTIPLY', math_(nt, 'LESS_THAN', fv, 0.38), math_(nt, 'GREATER_THAN', n2.outputs['Fac'], 0.5))
    sombra = math_(nt, 'SUBTRACT', 1.0, math_(nt, 'MULTIPLY', mueble, 0.8))
    fu0 = math_(nt, 'ADD', math_(nt, 'MULTIPLY', techo, 1.4), math_(nt, 'ADD', 0.18, math_(nt, 'MULTIPLY', centro, 0.55)))
    fu_ = math_(nt, 'MULTIPLY', fu0, sombra)
    st = math_(nt, 'MULTIPLY', math_(nt, 'MULTIPLY', on, fu_), fuerza if NOCHE else fuerza*dia_interior*0.15)
    em = nt.nodes.new('ShaderNodeEmission'); L(nt, ramp.outputs[0], em.inputs[0]); L(nt, st, em.inputs[1])
    gl = nt.nodes.new('ShaderNodeBsdfPrincipled'); gl.inputs['Base Color'].default_value = (*vidrio, 1); gl.inputs['Roughness'].default_value = rough
    gl.inputs['Metallic'].default_value = 0.0; gl.inputs['IOR'].default_value = 1.52
    if 'Specular IOR Level' in gl.inputs: gl.inputs['Specular IOR Level'].default_value = 1.0
    add = nt.nodes.new('ShaderNodeAddShader'); L(nt, gl.outputs[0], add.inputs[0]); L(nt, em.outputs[0], add.inputs[1])
    fr = nt.nodes.new('ShaderNodeBsdfPrincipled'); fr.inputs['Base Color'].default_value = (*frame, 1); fr.inputs['Roughness'].default_value = 0.55
    mix = nt.nodes.new('ShaderNodeMixShader'); L(nt, marco, mix.inputs[0]); L(nt, add.outputs[0], mix.inputs[1]); L(nt, fr.outputs[0], mix.inputs[2])
    L(nt, mix.outputs[0], out.inputs[0]); return m

def simple(name, col, rough=0.5, em=None, emf=0.0, metal=0.0):
    m, nt, out = nodes_mat(name); p = nt.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if em: p.inputs['Emission Color'].default_value = (*em, 1); p.inputs['Emission Strength'].default_value = emf
    L(nt, p.outputs[0], out.inputs[0]); return m

def malla(name, polys, mat):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    for ring, b, h, hole in polys:
        r = [loc(p) for p in ring[:-1]]
        if len(r) < 3: continue
        bot = [bm.verts.new((x, y, b)) for x, y in r]; top = [bm.verts.new((x, y, h)) for x, y in r]
        n = len(r)
        for i in range(n):
            j = (i+1) % n
            try: bm.faces.new((bot[i], bot[j], top[j], top[i]))
            except Exception: pass
        if hole:
            hr = [loc(p) for p in hole[:-1]]; hb = [bm.verts.new((x, y, b)) for x, y in hr]; ht = [bm.verts.new((x, y, h)) for x, y in hr]
            for i in range(len(hr)):
                j = (i+1) % len(hr)
                try: bm.faces.new((hb[i], hb[j], ht[j], ht[i]))
                except Exception: pass
            if len(hr) == n:
                for i in range(n):
                    j = (i+1) % n
                    for A, B in ((top, ht), (bot, hb)):
                        try: bm.faces.new((A[i], A[j], B[j], B[i]))
                        except Exception: pass
        else:
            try: bm.faces.new(top)
            except Exception: pass
            try: bm.faces.new(list(reversed(bot)))
            except Exception: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); ob.data.materials.append(mat); sc.collection.objects.link(ob); return ob

FH = 2.8
mats = {
 'n': fachada('dieci_vidrio', (0.75, 0.73, 0.70), 0.8, FH, 1.6, 2.2, 3.0, vidrio=(0.015, 0.02, 0.028), banda=0.0, rough=0.03, dia_interior=1.0),
 'b': simple('losa', (0.80, 0.76, 0.68), 0.45),
 'c': None,
 'w': simple('piscina', (0.1, 0.45, 0.6), 0.05, em=(0.2, 0.6, 1.0), emf=(2.0 if NOCHE else 0.0)),
 'v': simple('jardin', (0.08, 0.2, 0.07), 0.9),
 'p': fachada('podio', (0.78, 0.74, 0.68), 0.95, 4.2, 2.4, 1.8, 9.0, vidrio=(0.02, 0.02, 0.02), banda=0.15, dia_interior=1.0),
}
def corona():
    m, nt, out = nodes_mat('corona'); p = nt.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (0.72, 0.62, 0.45, 1); p.inputs['Roughness'].default_value = 0.3; p.inputs['Metallic'].default_value = 0.6
    g = nt.nodes.new('ShaderNodeNewGeometry'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); L(nt, g.outputs['Normal'], sp.inputs[0])
    abajo = math_(nt, 'LESS_THAN', sp.outputs[2], -0.5)
    p.inputs['Emission Color'].default_value = (1.0, 0.6, 0.25, 1); L(nt, math_(nt, 'MULTIPLY', math_(nt, 'ADD', math_(nt, 'MULTIPLY', abajo, 6.0), 0.35), 1.0 if NOCHE else 0.0), p.inputs['Emission Strength'])
    L(nt, p.outputs[0], out.inputs[0]); return m
mats['c'] = corona()
grp = {}
for f in D['modelo']['features']:
    k = f['properties']['k']; c = f['geometry']['coordinates']
    grp.setdefault(k, []).append((c[0], f['properties']['b'], f['properties']['h'], c[1] if len(c) > 1 else None))
for k, ps in grp.items(): malla('dieci_'+k, ps, mats[k])

# Ciudad vecina: cada edificio con su paleta (vidrio y marco), ventanas encendidas al azar
paleta = [((0.55, 0.55, 0.53), (0.03, 0.04, 0.05)), ((0.62, 0.58, 0.52), (0.04, 0.045, 0.05)), ((0.35, 0.36, 0.38), (0.02, 0.03, 0.04)), ((0.7, 0.7, 0.68), (0.03, 0.05, 0.06))]
fm = [fachada('ciudad%d' % i, fr, 0.33, 3.4, 1.5, 1.1, 11.0+i, vidrio=vi, banda=0.16, rough=0.06, grupo=1.0) for i, (fr, vi) in enumerate(paleta)]
techo = simple('techo', (0.12, 0.12, 0.13) if NOCHE else (0.6, 0.6, 0.58), 0.8)
vec = [[] for _ in fm]
cerca = lambda ring: math.hypot(*loc(ring[0])) < 1500
for i, f in enumerate(D['bld']):
    r = f['geometry']['coordinates'][0]
    if cerca(r): vec[i % len(fm)].append((r, f['properties'].get('b', 0) or 0, f['properties']['h'], None))
for f in D['t']['features']:
    if f['properties']['id'] == 'dieci': continue
    r = f['geometry']['coordinates'][0]
    if cerca(r): vec[0].append((r, 0, f['properties']['h'], None))
for i, ps in enumerate(vec): malla('ciudad%d' % i, ps, fm[i])

# Suelo mojado, calles, agua
suelo = simple('suelo', (0.10, 0.095, 0.09) if NOCHE else (0.55, 0.53, 0.5), 0.6)
bpy.ops.mesh.primitive_plane_add(size=6000, location=(0, 0, 0)); bpy.context.object.data.materials.append(suelo)
asf = simple('asfalto', (0.012, 0.012, 0.014) if NOCHE else (0.12, 0.12, 0.13), 0.06 if NOCHE else 0.4)
roads = json.load(open('/mnt/project-files/prototipos/mapa-2080/data/roads.geojson'))
ancho = {'trunk': 22, 'primary': 16, 'secondary': 12, 'tertiary': 9, 'residential': 7}
me = bpy.data.meshes.new('calles'); bm = bmesh.new(); faroles = []; palmas = []
for f in roads['features']:
    c = f['properties'].get('c'); w = ancho.get(c)
    if not w: continue
    g = f['geometry']; ls = [g['coordinates']] if g['type'] == 'LineString' else g['coordinates'] if g['type'] == 'MultiLineString' else []
    for l in ls:
        pts = [loc(p) for p in l]; acc = 0
        for a, b in zip(pts, pts[1:]):
            if min(math.hypot(*a), math.hypot(*b)) > 1300: continue
            dx, dy = b[0]-a[0], b[1]-a[1]; Lg = math.hypot(dx, dy)
            if Lg < 0.5: continue
            nx, ny = -dy/Lg*w/2, dx/Lg*w/2
            vs = [bm.verts.new((a[0]+nx, a[1]+ny, 0.03)), bm.verts.new((b[0]+nx, b[1]+ny, 0.03)), bm.verts.new((b[0]-nx, b[1]-ny, 0.03)), bm.verts.new((a[0]-nx, a[1]-ny, 0.03))]
            bm.faces.new(vs)
            d = (30 - acc) % 30
            while d < Lg:
                px, py = a[0]+dx*d/Lg, a[1]+dy*d/Lg
                if math.hypot(px, py) < 600:
                    for s in (1, -1): faroles.append((px + nx/ (w/2) * (w/2+2) * s, py + ny/(w/2)*(w/2+2)*s))
                if math.hypot(px, py) < 450:
                    for s in (1, -1):
                        for e in (0, 15):
                            qx, qy = a[0]+dx*(d+e)/Lg, a[1]+dy*(d+e)/Lg
                            palmas.append((qx + nx/(w/2)*(w/2+4.5)*s, qy + ny/(w/2)*(w/2+4.5)*s))
                d += 30
            acc = (acc + Lg) % 30
bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('calles', me); ob.data.materials.append(asf); sc.collection.objects.link(ob)
agua = simple('agua', (0.01, 0.02, 0.03) if NOCHE else (0.2, 0.35, 0.4), 0.03)
wat = json.load(open('/mnt/project-files/prototipos/mapa-2080/data/water.geojson'))
wp = []
for f in wat['features']:
    g = f['geometry']; polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'] if g['type'] == 'MultiPolygon' else []
    for pc in polys:
        r = pc[0]
        if any(math.hypot(*loc(p)) < 3000 for p in r[::max(1, len(r)//50)]): wp.append((r, 0.05, 0.06, None))
if wp: malla('agua', wp, agua)

# Faroles: luz cálida real (ilumina el suelo mojado y las palmeras)
fl = simple('foco', (1, 0.8, 0.5), 0.5, em=(1.0, 0.78, 0.5), emf=15 if NOCHE else 0)
poste = simple('poste', (0.05, 0.05, 0.05), 0.4)
for i, (x, y) in enumerate(faroles[:220]):
    if NOCHE:
        ld = bpy.data.lights.new('l%d' % i, 'POINT'); ld.energy = 120; ld.color = (1.0, 0.72, 0.45); ld.shadow_soft_size = 0.4
        lo = bpy.data.objects.new('l%d' % i, ld); lo.location = (x, y, 7.6); sc.collection.objects.link(lo)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.08, depth=8, location=(x, y, 4)); bpy.context.object.data.materials.append(poste)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.3, location=(x, y, 8)); bpy.context.object.data.materials.append(fl)

# Palmeras
tronco = simple('tronco', (0.18, 0.13, 0.09), 0.8); hoja = simple('hoja', (0.05, 0.16, 0.05), 0.55)
def palma(x, y, s):
    h = 9 * s
    bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=0.25*s, radius2=0.16*s, depth=h, location=(x, y, h/2)); bpy.context.object.data.materials.append(tronco)
    me = bpy.data.meshes.new('h'); bm = bmesh.new(); c = bm.verts.new((x, y, h))
    for k in range(16):
        a = k/16*2*math.pi + random.random()*0.3; ca, sa = math.cos(a), math.sin(a); cae = 0.6 + random.random()*0.8
        prev = None
        for j in range(6):
            t = (j+1)/6; r = 5.0*s*t; z = h + (1.4*t - cae*2.6*t*t)*s; wd = 0.7*s*math.sin(math.pi*min(1, t*1.1))
            px, py = -sa*wd, ca*wd
            L1 = bm.verts.new((x+ca*r+px, y+sa*r+py, z)); R1 = bm.verts.new((x+ca*r-px, y+sa*r-py, z-0.15*s))
            if prev is None: bm.faces.new((c, L1, R1))
            else: bm.faces.new((prev[0], L1, R1, prev[1]))
            prev = (L1, R1)
    bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('h', me); ob.data.materials.append(hoja); sc.collection.objects.link(ob)
for x, y in palmas[:260]: palma(x, y, 0.9 + random.random()*0.35)

# Cielo, luna / sol
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
o = nt.nodes.new('ShaderNodeOutputWorld'); bg = nt.nodes.new('ShaderNodeBackground'); tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ')
L(nt, tc.outputs['Generated'], sp.inputs[0])
ramp = nt.nodes.new('ShaderNodeValToRGB'); L(nt, sp.outputs[2], ramp.inputs[0])
el = ramp.color_ramp.elements
if NOCHE:
    el[0].position = 0.5; el[0].color = (0.10, 0.06, 0.08, 1); el[1].position = 0.75; el[1].color = (0.005, 0.012, 0.045, 1)
    e = el.new(0.53); e.color = (0.12, 0.07, 0.10, 1); bg.inputs[1].default_value = 1.0
else:
    el[0].position = 0.5; el[0].color = (0.85, 0.82, 0.78, 1); el[1].position = 0.8; el[1].color = (0.25, 0.45, 0.8, 1); bg.inputs[1].default_value = 1.0
if NOCHE:
    nz = nt.nodes.new('ShaderNodeTexVoronoi'); nz.inputs['Scale'].default_value = 400; L(nt, tc.outputs['Generated'], nz.inputs['Vector'])
    st = nt.nodes.new('ShaderNodeMath'); st.operation = 'LESS_THAN'; L(nt, nz.outputs['Distance'], st.inputs[0]); st.inputs[1].default_value = 0.02
    alto = nt.nodes.new('ShaderNodeMath'); alto.operation = 'GREATER_THAN'; L(nt, sp.outputs[2], alto.inputs[0]); alto.inputs[1].default_value = 0.6
    m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L(nt, st.outputs[0], m2.inputs[0]); L(nt, alto.outputs[0], m2.inputs[1])
    mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'ADD'; L(nt, m2.outputs[0], mx.inputs[0]); L(nt, ramp.outputs[0], mx.inputs[1]); mx.inputs[2].default_value = (0.5, 0.5, 0.6, 1)
    L(nt, mx.outputs[0], bg.inputs[0])
    lm = simple('luna', (1, 1, 1), 0.5, em=(1.0, 0.95, 0.85), emf=8)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=45, location=(1400, 4200, 2600)); bpy.context.object.data.materials.append(lm)
else:
    L(nt, ramp.outputs[0], bg.inputs[0])
L(nt, bg.outputs[0], o.inputs[0])
sd = bpy.data.lights.new('sol', 'SUN'); so = bpy.data.objects.new('sol', sd); sc.collection.objects.link(so)
if NOCHE: sd.energy = 0.05; sd.color = (0.6, 0.7, 1.0); so.rotation_euler = (math.radians(50), 0, math.radians(200))
else: sd.energy = 4.5; sd.color = (1.0, 0.95, 0.88); so.rotation_euler = (math.radians(48), 0, math.radians(150)); sd.angle = math.radians(1.5)

# Cámara
cd = bpy.data.cameras.new('cam'); cd.lens = 24; cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cp = CAM or {'pos': [-60, -260, 10], 'mira': [10, 0, 85]}
cam.location = cp['pos']; d = Vector(cp['mira']) - Vector(cp['pos']); cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
if 'lens' in cp: cd.lens = cp['lens']
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2
sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.filepath = OUT
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0
sc.render.image_settings.file_format = 'PNG'
print('faroles', len(faroles), 'palmas', len(palmas))
bpy.ops.render.render(write_still=True)
print('OK', OUT)
