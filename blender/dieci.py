# Dieci (Pininfarina, Costa del Este) modelado según el render oficial: losas curvas con borde LED, barandas de vidrio,
# jardineras, muro cortina con cuartos iluminados, podio con lamas verticales iluminadas y azotea con palmeras.
# Medidas: MODELOS.dieci del mapa (T1 20x36 r6, 56 pisos; T2 36x19 r3.5 con onda, 49 pisos; 2,8 m por piso; eje 5°). ESTIMADO salvo pisos y 2,8 m.
import bpy, bmesh, json, math, random, sys
from mathutils import Vector
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
MODO = args[0] if args else 'tarde'
OUT = args[1] if len(args) > 1 else '/tmp/bl/d.png'
W, H, SPP = (int(args[2]), int(args[3]), int(args[4])) if len(args) > 4 else (540, 1170, 24)
CAM = json.loads(args[5]) if len(args) > 5 else None
NOCHE = MODO != 'dia'
EXPORTAR = len(args) > 6 and args[6] == 'exportar'
random.seed(10)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
FH = 2.8; EJE = math.radians(5)
TORRES = [dict(cx=25.7, cy=-2, w=20, d=36, r=6, pisos=56, onda=False), dict(cx=-11, cy=-11.5, w=36, d=19, r=3.5, pisos=49, onda=True)]
def rot(x, y): return (x*math.cos(EJE) - y*math.sin(EJE), x*math.sin(EJE) + y*math.cos(EJE))
def rr(t, o, fase=None, seg=8):
    Wd, D = t['w']/2 + o, t['d']/2 + o; r = min(t['r'] + o, Wd, D); pts = []
    for (x, y, a0) in [(Wd-r, D-r, 0), (-Wd+r, D-r, 90), (-Wd+r, -D+r, 180), (Wd-r, -D+r, 270)]:
        for k in range(seg+1):
            a = math.radians(a0 + 90*k/seg); pts.append((t['cx'] + x + r*math.cos(a), t['cy'] + y + r*math.sin(a)))
        if fase is not None and a0 in (0, 180):
            s = 1 if a0 == 0 else -1
            for i in range(1, 16):
                u = i/16; x2 = s*(Wd - r - 2*(Wd - r)*u)
                pts.append((t['cx'] + x2, t['cy'] + s*(D + 1.3*max(0, math.sin(math.pi*(2*u + fase))))))
    return [rot(*p) for p in pts]

def L(nt, a, b): nt.links.new(a, b)
def nodes_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')
def principled(name, col, rough=0.5, metal=0.0, em=None, emf=0.0, trans=0.0, alpha=1.0):
    m, nt, out = nodes_mat(name); p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if em: p.inputs['Emission Color'].default_value = (*em, 1); p.inputs['Emission Strength'].default_value = emf
    if trans: p.inputs['Transmission Weight'].default_value = trans
    L(nt, p.outputs[0], out.inputs[0]); return m
def M(nt, op, a, b=None):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = op
    for i, x in enumerate([a, b]):
        if x is None: continue
        if isinstance(x, (int, float)): n.inputs[i].default_value = x
        else: L(nt, x, n.inputs[i])
    return n.outputs[0]

# Muro cortina: vidrio reflejante + cuarto iluminado detrás (techo claro, lámpara, muebles), parantes cada 1,6 m
def cortina(lit, fuerza, seed):
    m, nt, out = nodes_mat('cortina%d' % seed)
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], sp.inputs[0])
    ang = nt.nodes.new('ShaderNodeMath'); ang.operation = 'ARCTAN2'; L(nt, sp.outputs[1], ang.inputs[0]); L(nt, sp.outputs[0], ang.inputs[1])
    u = M(nt, 'DIVIDE', M(nt, 'ADD', M(nt, 'MULTIPLY', sp.outputs[0], 0.7071), M(nt, 'MULTIPLY', sp.outputs[1], 0.7071)), 1.6)
    u = M(nt, 'ADD', u, M(nt, 'MULTIPLY', ang.outputs[0], 6.0))
    v = M(nt, 'DIVIDE', sp.outputs[2], FH); fu = M(nt, 'FRACT', u); fv = M(nt, 'FRACT', v)
    cu = M(nt, 'FLOOR', M(nt, 'DIVIDE', u, 3.0)); cv = M(nt, 'FLOOR', v)
    cmb = nt.nodes.new('ShaderNodeCombineXYZ'); L(nt, cu, cmb.inputs[0]); L(nt, cv, cmb.inputs[1]); cmb.inputs[2].default_value = seed
    wn = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '3D'; L(nt, cmb.outputs[0], wn.inputs['Vector'])
    on = M(nt, 'GREATER_THAN', wn.outputs['Value'], 1 - lit)
    par = M(nt, 'MAXIMUM', M(nt, 'LESS_THAN', fu, 0.035), M(nt, 'GREATER_THAN', fu, 0.965))
    techo = M(nt, 'POWER', fv, 3.0)
    uc = M(nt, 'FRACT', M(nt, 'DIVIDE', u, 3.0)); ctr = M(nt, 'SUBTRACT', 1.0, M(nt, 'MINIMUM', 1.0, M(nt, 'MULTIPLY', M(nt, 'ABSOLUTE', M(nt, 'SUBTRACT', uc, 0.5)), 2.2)))
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.5; cm2 = nt.nodes.new('ShaderNodeCombineXYZ'); L(nt, u, cm2.inputs[0]); L(nt, cv, cm2.inputs[1]); L(nt, cm2.outputs[0], nz.inputs['Vector'])
    mueble = M(nt, 'MULTIPLY', M(nt, 'LESS_THAN', fv, 0.33), M(nt, 'GREATER_THAN', nz.outputs['Fac'], 0.52))
    inten = M(nt, 'MULTIPLY', M(nt, 'ADD', M(nt, 'ADD', 0.15, M(nt, 'MULTIPLY', techo, 1.3)), M(nt, 'MULTIPLY', ctr, M(nt, 'MULTIPLY', techo, 2.5))), M(nt, 'SUBTRACT', 1.0, M(nt, 'MULTIPLY', mueble, 0.85)))
    st = M(nt, 'MULTIPLY', M(nt, 'MULTIPLY', M(nt, 'ADD', M(nt, 'MULTIPLY', on, 1.0), 0.02), inten), fuerza)
    sep = nt.nodes.new('ShaderNodeSeparateColor'); L(nt, wn.outputs['Color'], sep.inputs[0])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); L(nt, sep.outputs[1], ramp.inputs[0]); ramp.color_ramp.elements[0].color = (1.0, 0.55, 0.25, 1); ramp.color_ramp.elements[1].color = (1.0, 0.82, 0.6, 1)
    em = nt.nodes.new('ShaderNodeEmission'); L(nt, ramp.outputs[0], em.inputs[0]); L(nt, st, em.inputs[1])
    gl = nt.nodes.new('ShaderNodeBsdfPrincipled'); gl.inputs['Base Color'].default_value = (0.05, 0.10, 0.20, 1); gl.inputs['Roughness'].default_value = 0.02; gl.inputs['IOR'].default_value = 1.6
    ad = nt.nodes.new('ShaderNodeAddShader'); L(nt, gl.outputs[0], ad.inputs[0]); L(nt, em.outputs[0], ad.inputs[1])
    fr = nt.nodes.new('ShaderNodeBsdfPrincipled'); fr.inputs['Base Color'].default_value = (0.55, 0.56, 0.57, 1); fr.inputs['Roughness'].default_value = 0.35; fr.inputs['Metallic'].default_value = 0.8
    mx = nt.nodes.new('ShaderNodeMixShader'); L(nt, par, mx.inputs[0]); L(nt, ad.outputs[0], mx.inputs[1]); L(nt, fr.outputs[0], mx.inputs[2]); L(nt, mx.outputs[0], out.inputs[0])
    return m

concreto = principled('concreto', (0.88, 0.87, 0.85), 0.4)
led = principled('led', (1, 1, 1), 0.5, em=(1.0, 0.93, 0.82), emf=(14 if NOCHE else 0.5))
baranda = principled('baranda', (0.85, 0.9, 0.95), 0.02, trans=1.0)
marco = principled('marco', (0.35, 0.36, 0.38), 0.3, metal=0.9)
planta = principled('planta', (0.06, 0.16, 0.05), 0.7)
maceta = principled('maceta', (0.55, 0.5, 0.45), 0.6)
piedra = principled('piedra', (0.74, 0.70, 0.63), 0.5)
lama = principled('lama', (0.80, 0.76, 0.68), 0.4, em=(1.0, 0.75, 0.45), emf=(1.4 if NOCHE else 0))
agua = principled('agua', (0.1, 0.4, 0.55), 0.03, em=(0.1, 0.5, 0.9), emf=(1.5 if NOCHE else 0))

def prisma(bm, pts, z0, z1, top=True, bottom=True):
    b = [bm.verts.new((x, y, z0)) for x, y in pts]; t = [bm.verts.new((x, y, z1)) for x, y in pts]; n = len(pts)
    for i in range(n):
        j = (i+1) % n; bm.faces.new((b[i], b[j], t[j], t[i]))
    if top: bm.faces.new(t)
    if bottom: bm.faces.new(list(reversed(b)))
def anillo(bm, pa, pb, z0, z1):
    # cinta vertical delgada (baranda / banda LED) siguiendo el borde exterior pa, con grosor hasta pb
    n = len(pa)
    for (A, zz0, zz1) in [(pa, z0, z1)]:
        b = [bm.verts.new((x, y, zz0)) for x, y in A]; t = [bm.verts.new((x, y, zz1)) for x, y in A]
        for i in range(n):
            j = (i+1) % n; bm.faces.new((b[i], b[j], t[j], t[i]))
def objeto(name, bm, mat):
    me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); ob.data.materials.append(mat); sc.collection.objects.link(ob)
    for p in me.polygons: p.use_smooth = False
    return ob

PODIO = 3
bmL, bmB, bmC, bmP, bmLed, bmMac = bmesh.new(), bmesh.new(), bmesh.new(), bmesh.new(), bmesh.new(), bmesh.new()
plantas = []
for ti, t in enumerate(TORRES):
    Htot = t['pisos'] * FH
    # muro cortina (núcleo retirado 1,8 m del borde de losa)
    prisma(bmC, rr(t, -1.8), PODIO*FH, Htot, top=False, bottom=False)
    for i in range(PODIO, t['pisos'] + 1):
        z = i * FH; fase = (i % 2) * 0.5 if t['onda'] else None
        borde = rr(t, 0.0, fase)
        prisma(bmL, borde, z - 0.45, z)                       # losa
        anillo(bmLed, rr(t, 0.02, fase), None, z - 0.24, z - 0.18)  # línea LED en el canto
        if i < t['pisos']: anillo(bmB, rr(t, -0.12, fase), None, z, z + 1.05)   # baranda de vidrio
        # jardineras: tramos al borde de algunas losas (patrón del render)
        for k, (x, y) in enumerate(borde[::5]):
            if random.random() < 0.4: plantas.append((x, y, z, ti))
    # azotea: losa de piscina, marco abierto curvo, baranda, palmeras
    prisma(bmL, rr(t, 0), Htot, Htot + 0.9)
    anillo(bmB, rr(t, -0.15), None, Htot + 0.9, Htot + 2.0)
    prisma(bmMac, rr(t, -7), Htot + 0.9, Htot + 1.1)
    prisma(bmL, rr(t, 0.6), Htot + 5.0, Htot + 5.5, True, True)
    for (x, y) in rr(t, -0.6)[::6]: prisma(bmL, [(x-0.2, y-0.2), (x+0.2, y-0.2), (x+0.2, y+0.2), (x-0.2, y+0.2)], Htot + 0.9, Htot + 5.0)
    for k in range(16):
        a = random.random()*6.28; rx = math.cos(a)*(t['w']/2 - 5)*random.random(); ry = math.sin(a)*(t['d']/2 - 5)*random.random()
        plantas.append((*rot(t['cx'] + rx, t['cy'] + ry), Htot + 1.2, 9))
# podio con lamas verticales iluminadas
pod = [rot(x, y) for x, y in [(-35.5, -21), (35.5, -21), (35.5, 21), (-35.5, 21)]]
prisma(bmP, [rot(x, y) for x, y in [(-35.2, -20.7), (35.2, -20.7), (35.2, 20.7), (-35.2, 20.7)]], 0, PODIO*FH, True, False)
bmLa = bmesh.new()
for (a, b) in zip(pod, pod[1:] + pod[:1]):
    Lg = math.hypot(b[0]-a[0], b[1]-a[1]); n = int(Lg/0.9)
    for i in range(n):
        x = a[0] + (b[0]-a[0])*i/n; y = a[1] + (b[1]-a[1])*i/n
        prisma(bmLa, [(x-0.12, y-0.12), (x+0.12, y-0.12), (x+0.12, y+0.12), (x-0.12, y+0.12)], 0, PODIO*FH)
objeto('losas', bmL, concreto); objeto('barandas', bmB, baranda); objeto('led', bmLed, led); objeto('lamas', bmLa, lama); objeto('macetas', bmMac, planta)
for ti, t in enumerate(TORRES):
    bm = bmesh.new(); prisma(bm, rr(t, -1.8), PODIO*FH, t['pisos']*FH, False, False); ob = objeto('cortina%d' % ti, bm, cortina(0.2 if NOCHE else 0.0, 2.2 if NOCHE else 0.4, 3+ti))
bm = bmesh.new(); prisma(bm, [rot(x, y) for x, y in [(-35, -20.5), (35, -20.5), (35, 20.5), (-35, 20.5)]], 0, PODIO*FH, False, False); objeto('lobby', bm, cortina(0.95 if NOCHE else 0.0, 2.5, 9))

# plantas: matas redondeadas (jardineras de balcón) y palmeras en la azotea
bm = bmesh.new()
for (x, y, z, ti) in plantas:
    r = 0.45 + random.random()*0.5 if ti != 9 else 1.0
    res = bmesh.ops.create_icosphere(bm, subdivisions=(0 if EXPORTAR else 1), radius=r)
    for v in res['verts']: v.co.x += x; v.co.y += y; v.co.z += z + r*0.6; v.co.x += (random.random()-0.5)*0.4
objeto('plantas', bm, planta)

# Vecinas del mapa (contexto) y suelo
D = json.load(open('/tmp/w/escena.json')); O = (-79.46749, 9.01161); kx = 111320*math.cos(math.radians(O[1])); ky = 110570
loc = lambda p: ((p[0]-O[0])*kx, (p[1]-O[1])*ky)
vec = principled('vecina', (0.55, 0.57, 0.6), 0.25, metal=0.2)
vecL = cortina(0.3 if NOCHE else 0, 1.6, 21)
bm = bmesh.new()
for f in D['bld']:
    r = [loc(p) for p in f['geometry']['coordinates'][0][:-1]]
    if len(r) < 3 or math.hypot(*r[0]) > 1400 or math.hypot(*r[0]) < 45: continue
    cxm = sum(q[0] for q in r)/len(r); cym = sum(q[1] for q in r)/len(r)
    if cym < -20 and abs(cxm - 8) < 0.55*abs(cym) + 50: continue  # despeja la vista de la cámara
    try: prisma(bm, r, 0, f['properties']['h'], True, False)
    except Exception: pass
objeto('vecinas', bm, vecL)
suelo = principled('suelo', (0.05, 0.09, 0.04) if NOCHE else (0.2, 0.3, 0.15), 0.8)
calle = principled('calle', (0.03, 0.03, 0.035), 0.12)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -38, 0.02)); bpy.context.object.scale = (2000, 18, 1); bpy.context.object.data.materials.append(calle)
acera = principled('acera', (0.5, 0.48, 0.45), 0.5)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -26, 0.03)); bpy.context.object.scale = (2000, 6, 1); bpy.context.object.data.materials.append(acera)
bpy.ops.mesh.primitive_plane_add(size=8000); bpy.context.object.data.materials.append(suelo)
# palmeras de calle al frente (como en el render)
tronco = principled('tronco', (0.25, 0.2, 0.15), 0.8); hoja = principled('hoja', (0.06, 0.18, 0.05), 0.6)
def palma(x, y, s):
    h = 10*s; bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.28*s, radius2=0.18*s, depth=h, location=(x, y, h/2)); bpy.context.object.data.materials.append(tronco)
    bm = bmesh.new(); c = bm.verts.new((x, y, h))
    for k in range(18):
        a = k/18*6.283 + random.random()*0.3; ca, sa = math.cos(a), math.sin(a); cae = 0.5 + random.random()*0.9; prev = None
        for j in range(7):
            tt = (j+1)/7; r = 5.2*s*tt; z = h + (1.5*tt - cae*2.8*tt*tt)*s; wd = 0.75*s*math.sin(math.pi*min(1, tt*1.1)); px, py = -sa*wd, ca*wd
            L1 = bm.verts.new((x+ca*r+px, y+sa*r+py, z)); R1 = bm.verts.new((x+ca*r-px, y+sa*r-py, z-0.15*s))
            bm.faces.new((c, L1, R1) if prev is None else (prev[0], L1, R1, prev[1])); prev = (L1, R1)
    objeto('h', bm, hoja)
for i in range(9): palma(-40 + i*11 + random.random()*3, -30 - random.random()*3, 0.9 + random.random()*0.3)
# faroles
for i in range(8):
    x = -45 + i*14; ld = bpy.data.lights.new('f%d' % i, 'POINT'); ld.energy = 250 if NOCHE else 0; ld.color = (1, 0.8, 0.55); lo = bpy.data.objects.new('f', ld); lo.location = (x, -36, 7); sc.collection.objects.link(lo)

# Cielo de atardecer azul (como el render oficial) o día
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
o = nt.nodes.new('ShaderNodeOutputWorld')
if NOCHE:
    sky = nt.nodes.new('ShaderNodeBackground'); tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Generated'], sp.inputs[0])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); L(nt, sp.outputs[2], ramp.inputs[0]); el = ramp.color_ramp.elements
    el[0].position = 0.5; el[0].color = (0.30, 0.34, 0.50, 1); el[1].position = 0.85; el[1].color = (0.04, 0.10, 0.32, 1)
    e = el.new(0.56); e.color = (0.12, 0.20, 0.45, 1)
    L(nt, ramp.outputs[0], sky.inputs[0]); sky.inputs[1].default_value = 0.85; L(nt, sky.outputs[0], o.inputs[0])
else:
    sk = nt.nodes.new('ShaderNodeTexSky'); bg = nt.nodes.new('ShaderNodeBackground'); L(nt, sk.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 0.35; L(nt, bg.outputs[0], o.inputs[0])
    sd = bpy.data.lights.new('sol', 'SUN'); sd.energy = 4; sd.angle = math.radians(1); so = bpy.data.objects.new('sol', sd); so.rotation_euler = (math.radians(45), 0, math.radians(140)); sc.collection.objects.link(so)

cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cp = CAM or {'pos': [5, -330, 40], 'mira': [5, 0, 80], 'lens': 32}
cam.location = cp['pos']; d = Vector(cp['mira']) - Vector(cp['pos']); cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); cd.lens = cp.get('lens', 32)
cd.shift_y = cp.get('shift', 0.0)
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.cycles.max_bounces = 6; sc.cycles.transmission_bounces = 4; sc.cycles.glossy_bounces = 3; sc.cycles.diffuse_bounces = 2
sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.filepath = OUT
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Base Contrast'; sc.view_settings.exposure = 0.0
if not EXPORTAR:
    bpy.ops.render.render(write_still=True); print('OK', OUT)
else:
    import struct, numpy as np
    vl = bpy.context.view_layer
    for o in sc.objects: o.select_set(False)
    ops = [sc.objects[n] for n in ('losas', 'lamas', 'plantas', 'macetas')]
    for o in ops: o.select_set(True)
    vl.objects.active = ops[0]; bpy.ops.object.join(); op = vl.objects.active; op.name = 'opaco'
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.002)
    bpy.ops.object.mode_set(mode='OBJECT')
    TX = int(args[7]) if len(args) > 7 else 2048
    img = bpy.data.images.new('horneado', TX, TX)
    for m in op.data.materials:
        nt = m.node_tree; n = nt.nodes.new('ShaderNodeTexImage'); n.image = img; nt.nodes.active = n
    sc.cycles.samples = SPP; sc.render.bake.margin = 3
    bpy.ops.object.bake(type='COMBINED')
    img.filepath_raw = OUT; img.file_format = 'PNG'; img.save()
    me = op.data; me.calc_loop_triangles()
    uvl = me.uv_layers.active.data
    V = {}; pos = []; uv = []; idx = []
    for tri in me.loop_triangles:
        for li in tri.loops:
            vi = me.loops[li].vertex_index; u = uvl[li].uv; key = (vi, round(u[0]*65535), round(u[1]*65535))
            if key not in V:
                V[key] = len(pos); co = me.vertices[vi].co; pos.append((co.x, co.y, co.z)); uv.append((u[0], u[1]))
            idx.append(V[key])
    pos = np.array(pos, dtype=np.float32); uv = np.array(uv, dtype=np.float32)
    # Rings del muro cortina, LED y barandas como polígonos (el mapa los levanta con sus materiales en vivo)
    salida = {'n': len(pos), 'i': len(idx), 'cortina': [], 'led': [], 'baranda': []}
    for ti, t in enumerate(TORRES):
        salida['cortina'].append({'r': [list(map(lambda v: round(v, 2), p)) for p in rr(t, -1.8)], 'b': PODIO*FH, 'h': t['pisos']*FH})
        for i in range(PODIO, t['pisos'] + 1):
            z = i*FH; fase = (i % 2)*0.5 if t['onda'] else None
            salida['led'].append({'r': [list(map(lambda v: round(v, 2), p)) for p in rr(t, 0.02, fase)], 'b': round(z - 0.24, 2), 'h': round(z - 0.18, 2)})
            if i < t['pisos']: salida['baranda'].append({'r': [list(map(lambda v: round(v, 2), p)) for p in rr(t, -0.12, fase)], 'b': round(z, 2), 'h': round(z + 1.05, 2)})
    salida['lobby'] = {'r': [list(map(lambda v: round(v, 2), rot(x, y))) for x, y in [(-35, -20.5), (35, -20.5), (35, 20.5), (-35, 20.5)]], 'b': 0, 'h': PODIO*FH}
    q = np.round(pos * 50).astype(np.int16)  # 2 cm
    quv = np.round(uv * 65535).astype(np.uint16)
    ii = np.array(idx, dtype=np.uint32)
    with open(OUT.replace('.png', '.bin'), 'wb') as f: f.write(q.tobytes()); f.write(quv.tobytes()); f.write(ii.tobytes())
    json.dump(salida, open(OUT.replace('.png', '.json'), 'w'), separators=(',', ':'))
    print('EXPORT', len(pos), len(idx)//3)
