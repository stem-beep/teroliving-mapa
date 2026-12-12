# Contexto de ciudad para el «modo foto» (render completo): mismos edificios, agua, verde y calles que el mapa (volcados con /tmp/w/dump2.js)
# Diseño de render arquitectónico: torres de vidrio que reflejan el cielo, fachadas blancas con franjas de ventanas, mar con reflejos, árboles cuidados.
CD = json.load(open('/tmp/w/escena2.json'))
for o in list(sc.objects):
    if o.name.startswith('vecinas') or o.name.startswith('Plane') or o in CALLE: bpy.data.objects.remove(o, do_unlink=True)
def fachada(seed, tono):
    m, nt, out = nodes_mat('fachada%d' % seed)
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], sp.inputs[0])
    fv = M(nt, 'FRACT', M(nt, 'DIVIDE', sp.outputs[2], 3.3)); ven = M(nt, 'MULTIPLY', M(nt, 'GREATER_THAN', fv, 0.30), M(nt, 'LESS_THAN', fv, 0.92))
    gl = nt.nodes.new('ShaderNodeBsdfPrincipled'); gl.inputs['Base Color'].default_value = (0.04, 0.09, 0.16, 1); gl.inputs['Roughness'].default_value = 0.04; gl.inputs['IOR'].default_value = 1.6
    if NOCHE:
        wn = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '3D'; cm = nt.nodes.new('ShaderNodeCombineXYZ')
        L(nt, M(nt, 'FLOOR', M(nt, 'DIVIDE', M(nt, 'ADD', sp.outputs[0], sp.outputs[1]), 4.0)), cm.inputs[0]); L(nt, M(nt, 'FLOOR', M(nt, 'DIVIDE', sp.outputs[2], 3.3)), cm.inputs[1]); cm.inputs[2].default_value = seed
        L(nt, cm.outputs[0], wn.inputs['Vector']); on = M(nt, 'GREATER_THAN', wn.outputs['Value'], 0.72)
        em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (1.0, 0.50, 0.20, 1); L(nt, M(nt, 'MULTIPLY', on, 0.32), em.inputs[1])
        ad = nt.nodes.new('ShaderNodeAddShader'); L(nt, gl.outputs[0], ad.inputs[0]); L(nt, em.outputs[0], ad.inputs[1]); gls = ad.outputs[0]
    else: gls = gl.outputs[0]
    cc = nt.nodes.new('ShaderNodeBsdfPrincipled'); cc.inputs['Base Color'].default_value = tono + (1,); cc.inputs['Roughness'].default_value = 0.45
    mx = nt.nodes.new('ShaderNodeMixShader'); L(nt, ven, mx.inputs[0]); L(nt, cc.outputs[0], mx.inputs[1]); L(nt, gls, mx.inputs[2]); L(nt, mx.outputs[0], out.inputs[0])
    return m
MATS = [cortina(0.22 if NOCHE else 0, 0.35, 31), cortina(0.18 if NOCHE else 0, 0.3, 32), fachada(1, (0.86, 0.85, 0.82)), fachada(2, (0.78, 0.77, 0.74)), fachada(3, (0.90, 0.89, 0.87))]
techo = principled('techo', (0.62, 0.62, 0.62), 0.7)
bms = [bmesh.new() for _ in MATS]; bmT = bmesh.new()
# Edificios bajos (< 9 m) que el mapa omite de lejos: en la foto sí van (de cerca la ciudad no queda vacía)
BJ = json.load(open('/mnt/project-files/prototipos/mapa-2080/data/bld.json')); BAJOS = []
for r0 in BJ['b']:
    if r0[0] >= 9: continue
    x, y = r0[1], r0[2]; ring = [[BJ['x0'] + x/BJ['q'], BJ['y0'] + y/BJ['q']]]
    for j in range(3, len(r0), 2): x += r0[j]; y += r0[j+1]; ring.append([BJ['x0'] + x/BJ['q'], BJ['y0'] + y/BJ['q']])
    if math.hypot(*loc(ring[0])) < 1500: BAJOS.append({'geometry': {'coordinates': [ring + [ring[0]]]}, 'properties': {'h': max(4, r0[0])}})
print('BAJOS', len(BAJOS))
for i, f in enumerate(BAJOS + CD['bld'] + [g for g in CD['t'] if g['properties'].get('id') != 'dieci']):
    r = [loc(p) for p in f['geometry']['coordinates'][0][:-1]]
    if len(r) < 3: continue
    cxm = sum(q[0] for q in r)/len(r); cym = sum(q[1] for q in r)/len(r)
    if math.hypot(cxm - 5, cym + 5) < 48: continue  # el lote de Dieci
    # Como en los renders de arquitectura: se quitan los edificios que quedan entre la cámara y Dieci (en el mapa se aclaran al elegirla)
    vx, vy = 5 - cam.location.x, -5 - cam.location.y; Lv = math.hypot(vx, vy); tt = ((cxm - cam.location.x)*vx + (cym - cam.location.y)*vy) / (Lv*Lv)
    if 0 < tt < 1 and abs((cxm - cam.location.x)*vy - (cym - cam.location.y)*vx) / Lv < 30 + 70*tt: continue
    h = f['properties'].get('h', 10); k = (0 if h > 45 and (i * 7919) % 100 < 55 else 2 + (i % 3)) if h > 15 else 2 + (i % 3)
    if f['properties'].get('id'): k = 0
    try: prisma(bms[k], r, 0, h, False, False); prisma(bmT, r, h - 0.05, h, True, False)
    except Exception: pass
for k, b in enumerate(bms): objeto('ciu%d' % k, b, MATS[k])
objeto('ciuT', bmT, techo)
# Suelo: pavimento claro de render; verde de parques; mar con oleaje fino que refleja el cielo
pav = principled('pav', (0.12, 0.12, 0.13) if NOCHE else (0.20, 0.195, 0.185), 0.8)
bpy.ops.mesh.primitive_plane_add(size=30000, location=(0, 0, -0.02)); bpy.context.object.data.materials.append(pav)
verde = principled('verde', (0.05, 0.10, 0.04) if NOCHE else (0.16, 0.28, 0.10), 0.85)
mar = bpy.data.materials.new('mar'); mar.use_nodes = True; nt = mar.node_tree; bs = nt.nodes['Principled BSDF']
bs.inputs['Base Color'].default_value = (0.005, 0.02, 0.04, 1) if NOCHE else (0.02, 0.09, 0.13, 1); bs.inputs['Roughness'].default_value = 0.05; bs.inputs['IOR'].default_value = 1.33
nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.35; nz.inputs['Detail'].default_value = 6
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.08; L(nt, nz.outputs['Fac'], bp.inputs['Height']); L(nt, bp.outputs['Normal'], bs.inputs['Normal'])
def ngon(bm, ring, z):
    vs = [bm.verts.new((x, y, z)) for (x, y) in ring]
    try: bm.faces.new(vs)
    except Exception: pass
bmW = bmesh.new(); bmI = bmesh.new()
for f in CD['water']:
    rings = f['geometry']['coordinates']
    ngon(bmW, [loc(p) for p in rings[0][:-1]], 0.03)
    for h in rings[1:]: ngon(bmI, [loc(p) for p in h[:-1]], 0.05)
objeto('mar', bmW, mar); objeto('islas', bmI, verde)
bmV = bmesh.new()
for f in CD['land']:
    if f['properties'].get('s') in ('forest', 'grass', 'shrub', 'tree', 'wetland'): ngon(bmV, [loc(p) for p in f['geometry']['coordinates'][0][:-1]], 0.01)
objeto('verde', bmV, verde)
asf = principled('asfalto', (0.025, 0.025, 0.028), 0.12 if NOCHE else 0.6)
acera2 = principled('acera2', (0.20, 0.19, 0.18) if NOCHE else (0.55, 0.53, 0.50), 0.6)
AN = {'motorway': 22, 'trunk': 18, 'primary': 14, 'secondary': 11, 'tertiary': 9}
bmR = bmesh.new(); bmA = bmesh.new(); arbs = []
def tira(bm, pts, w, z):
    for (a, b) in zip(pts, pts[1:]):
        dx, dy = b[0]-a[0], b[1]-a[1]; Lg = math.hypot(dx, dy)
        if Lg < 0.1: continue
        nx, ny = -dy/Lg*w/2, dx/Lg*w/2
        bm.faces.new([bm.verts.new((a[0]+nx, a[1]+ny, z)), bm.verts.new((b[0]+nx, b[1]+ny, z)), bm.verts.new((b[0]-nx, b[1]-ny, z)), bm.verts.new((a[0]-nx, a[1]-ny, z))])
for f in CD['roads']:
    w = AN.get(f['properties'].get('c'), 8); pts = [loc(p) for p in f['geometry']['coordinates']]
    tira(bmA, pts, w + 7, 0.04); tira(bmR, pts, w, 0.06)
    acc = 0
    for (a, b) in zip(pts, pts[1:]):
        dx, dy = b[0]-a[0], b[1]-a[1]; Lg = math.hypot(dx, dy)
        if Lg < 0.1: continue
        t = (12 - acc) % 12
        while t < Lg:
            px, py = a[0] + dx*t/Lg, a[1] + dy*t/Lg
            if math.hypot(px, py) < 1100:
                for s in (1, -1): arbs.append((px - dy/Lg*s*(w/2+2.2), py + dx/Lg*s*(w/2+2.2)))
            t += 12
        acc = (acc + Lg) % 12
objeto('aceras2', bmA, acera2); objeto('calles2', bmR, asf)
# Árboles: copa de follaje irregular (icoesfera con ruido) + tronco, como instancias que comparten malla
hojaA = principled('hojaA', (0.06, 0.12, 0.04) if NOCHE else (0.09, 0.20, 0.05), 0.7)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=3.2, location=(0, 0, 0)); copa = bpy.context.object
for v in copa.data.vertices: v.co *= 0.8 + 0.4*random.random()
copa.data.materials.append(hojaA); bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.25, depth=4, location=(0, 0, 0)); tron = bpy.context.object; tron.data.materials.append(principled('tronco2', (0.2, 0.16, 0.12), 0.8))
for (x, y) in arbs:
    if any(abs(x-qx) < 2 and abs(y-qy) < 2 for qx, qy in []): continue
    s = 0.85 + 0.35*random.random()
    c = bpy.data.objects.new('a', copa.data); c.location = (x, y, 5.2*s); c.scale = (s, s, s*0.9); c.rotation_euler = (0, 0, random.random()*6.28); sc.collection.objects.link(c)
    t2 = bpy.data.objects.new('tr', tron.data); t2.location = (x, y, 2*s); sc.collection.objects.link(t2)
copa.location = (0, 0, -100); tron.location = (0, 0, -100)
print('CIUDAD', len(CD['bld']), len(arbs))
if not NOCHE:
    sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.15
    for n in sc.world.node_tree.nodes:
        if n.type == 'BACKGROUND': n.inputs[1].default_value = 0.16
    for o in sc.objects:
        if o.type == 'LIGHT' and o.data.type == 'SUN': o.data.energy = 5.5; o.data.color = (1.0, 0.95, 0.88)
if NOCHE:
    for mm in bpy.data.materials:
        if mm.name == 'concreto':
            for nn in mm.node_tree.nodes:
                if nn.type == 'BSDF_PRINCIPLED': nn.inputs['Base Color'].default_value = (0.42, 0.42, 0.44, 1)
        if mm.name == 'led':
            for nn in mm.node_tree.nodes:
                if nn.type == 'BSDF_PRINCIPLED': nn.inputs['Emission Strength'].default_value = 22
    for mm in bpy.data.materials:
        for nn in (mm.node_tree.nodes if mm.node_tree else []):
            if nn.type != 'BSDF_PRINCIPLED': continue
            if mm.name in ('planta', 'hoja'): nn.inputs['Base Color'].default_value = (0.03, 0.07, 0.025, 1)
            if mm.name == 'plafon': nn.inputs['Emission Strength'].default_value = 2.2; nn.inputs['Emission Color'].default_value = (1.0, 0.70, 0.40, 1)
            if mm.name == 'baranda': nn.inputs['Transmission Weight'].default_value = 0.9; nn.inputs['Emission Strength'].default_value = 0.05; nn.inputs['Roughness'].default_value = 0.03
        if mm.name.startswith('cortina') and mm.name in ('cortina3', 'cortina4', 'cortina9'):
            for nn in mm.node_tree.nodes:
                if nn.type == 'VALTORGB': nn.color_ramp.elements[0].color = (1.0, 0.36, 0.08, 1); nn.color_ramp.elements[1].color = (1.0, 0.55, 0.22, 1)
    sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.look = 'None'; sc.view_settings.exposure = -0.2
    luz = principled('farol', (1, 1, 1), 0.5, em=(1.0, 0.62, 0.30), emf=80)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.35, location=(0, 0, -100)); fs = bpy.context.object; fs.data.materials.append(luz)
    for i, (x, y) in enumerate(arbs):
        if i % 4 == 0 and math.hypot(x, y) < 900:
            o2 = bpy.data.objects.new('fl', fs.data); o2.location = (x, y, 8); sc.collection.objects.link(o2)
# Pie de la torre como el render: palmeras alrededor del podio y luz cálida que las ilumina desde abajo
borde = rr(PODR, 5); random.seed(4)
for i in range(0, len(borde), max(1, len(borde)//40)):
    x, y = borde[i]; palma(x, y, 0.85 + random.random()*0.35)
    if NOCHE:
        ld = bpy.data.lights.new('up', 'SPOT'); ld.energy = 900; ld.color = (1.0, 0.72, 0.42); ld.spot_size = math.radians(70); lo = bpy.data.objects.new('up', ld); lo.location = (x, y, 0.4); lo.rotation_euler = (math.pi, 0, 0); sc.collection.objects.link(lo)
# Podio más iluminado de noche (lamas y lobby cálidos, como el render)
if NOCHE:
    for mm in bpy.data.materials:
        if mm.name == 'lama':
            for nn in mm.node_tree.nodes:
                if nn.type == 'BSDF_PRINCIPLED': nn.inputs['Emission Strength'].default_value = 5.0; nn.inputs['Emission Color'].default_value = (1.0, 0.70, 0.40, 1)
# Frente de la torre: plaza con césped, caminos claros y palmeras (paisajismo de render; ILUSTRATIVO, no es el diseño oficial del lote)
cesped = principled('cesped', (0.03, 0.06, 0.025) if NOCHE else (0.10, 0.22, 0.06), 0.9)
camino = principled('camino', (0.25, 0.22, 0.19) if NOCHE else (0.72, 0.68, 0.62), 0.6)
bmC = bmesh.new(); bmK = bmesh.new()
for (x0, y0, x1, y1) in [(-40, -95, -4, -26), (4, -95, 40, -26)]:
    ngon(bmC, [rot(x0, y0), rot(x1, y0), rot(x1, y1), rot(x0, y1)], 0.08)
ngon(bmK, [rot(-4, -95), rot(4, -95), rot(4, -24), rot(-4, -24)], 0.07)
ngon(bmK, [rot(-44, -26), rot(44, -26), rot(44, -22), rot(-44, -22)], 0.07)
objeto('cesped', bmC, cesped); objeto('camino', bmK, camino)
random.seed(7)
for yy in range(-90, -28, 11):
    for xx in (-7, 7):
        x, y = rot(xx, yy); palma(x, y, 0.95 + random.random()*0.25)
        if NOCHE:
            ld = bpy.data.lights.new('upc', 'SPOT'); ld.energy = 700; ld.color = (1.0, 0.75, 0.45); ld.spot_size = math.radians(60); lo = bpy.data.objects.new('upc', ld); lo.location = (x + 0.8, y, 0.3); lo.rotation_euler = (math.pi, 0, 0); sc.collection.objects.link(lo)
for k in range(26):
    x, y = rot(random.uniform(-38, -10) if k % 2 else random.uniform(10, 38), random.uniform(-90, -32))
    c = bpy.data.objects.new('a', copa.data); s = 0.6 + 0.3*random.random(); c.location = (x, y, 3.4*s); c.scale = (s, s, s*0.85); sc.collection.objects.link(c)
    t2 = bpy.data.objects.new('tr', tron.data); t2.location = (x, y, 1.6*s); t2.scale = (1, 1, 0.8*s); sc.collection.objects.link(t2)
