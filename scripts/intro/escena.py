"""Intro de la landing, paso 2: el pergamino se desenrolla sobre la mesa y el centro de Sucre se levanta detrás.
Uso: blender -b --factory-startup -P scripts/intro/escena.py -- CARPETA h|v [fotograma ...]   (sin fotogramas: todos)
h = 1280×720, v = 720×1280; 30 fps. El logo NO va en el video: lo pone la página encima (src/landing/intro.js)."""
import bpy, json, math, os, random, sys
import numpy as np
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; DIR, MODE = A[0], A[1]; V = MODE == 'v'
FPS, DUR, HIT = 30, 5.0, 3.4                          # HIT: el logo cae sobre la ciudad (mismo valor en intro.js)
random.seed(7); D = json.load(open(f'{DIR}/escena.json')); U = .1; ZK = 1.75   # 1 unidad = 10 m; alturas exageradas
TOK = {}
for line in open('src/styles/tokens.css', encoding='utf8'):                     # colores: los de la marca
    s = line.strip()
    if s.startswith('--') and ':' in s:
        k, v = s.split(':', 1); v = v.strip().split(';')[0]
        if v.startswith('#') and len(v) == 7: TOK.setdefault(k, v)
def lin(h): return tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
C = lambda n: lin(TOK['--' + n])

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def material(name, color=None, rough=.8, image=None, vcol=False, alpha=False, spec=.25):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']
    p.inputs['Roughness'].default_value = rough; p.inputs['Specular IOR Level'].default_value = spec
    if color: p.inputs['Base Color'].default_value = color
    if image:
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{DIR}/{image}'); t.extension = 'MIRROR'; l.new(t.outputs['Color'], p.inputs['Base Color'])
        if alpha: l.new(t.outputs['Alpha'], p.inputs['Alpha'])
    if vcol: a = n.new('ShaderNodeVertexColor'); a.layer_name = 'col'; l.new(a.outputs['Color'], p.inputs['Base Color'])
    return m
def add(name, v, f, mat, col=None, uv=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(v, float).tolist(), [], f); me.materials.append(mat)
    if col is not None: me.attributes.new('col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.asarray(col, 'f').ravel())
    if uv is not None:
        ix = np.empty(len(me.loops), 'i'); me.loops.foreach_get('vertex_index', ix); me.uv_layers.new().data.foreach_set('uv', np.asarray(uv, 'f')[ix].ravel())
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
def move(o, v): o.data.vertices.foreach_set('co', np.asarray(v, 'f').ravel()); o.data.update()

# ── Mesa y pergamino ──
s = 420; add('mesa', [(-s, -s, -.35), (s, -s, -.35), (s, s, -.35), (-s, s, -.35)], [(0, 1, 2, 3)], material('mesa', image='mesa.png', rough=.5), uv=[(0, 0), (10, 0), (10, 8), (0, 8)])
PX, PY, NX, NY = 56., 42., 420, 6
gx, gy = np.meshgrid(np.linspace(-PX, PX, NX + 1), np.linspace(-PY, PY, NY + 1)); gx, gy = gx.ravel(), gy.ravel()
papel = add('papel', np.c_[gx, gy, gx * 0], [(a, a + 1, a + NX + 2, a + NX + 1) for r in range(NY) for a in range(r * (NX + 1), r * (NX + 1) + NX)], material('papel', image='papel.png', rough=.85, alpha=True), uv=np.c_[(gx + PX) / (2 * PX), (gy + PY) / (2 * PY)], smooth=True)
ease = lambda x: np.where(x < .5, 2 * x * x, 1 - (2 - 2 * x) ** 2 / 2)
T0, T1, L0, L1 = .05, 2.0, -47., 58.
roll = lambda t: L0 + (L1 - L0) * float(ease(np.clip((t - T0) / (T1 - T0), 0, 1)))
ts = np.linspace(0, DUR, 1500); rl = np.array([roll(t) for t in ts])
def paper(t):
    L = roll(t); a = np.maximum(gx - L, 0) / 3.4; r = 3.4 - .075 * a; k = gx > L       # lo que falta va enrollado, en espiral
    lift = .25 * np.exp(-np.abs(gx - L) / 3) * (L < L1 - .5)
    return np.c_[np.where(k, L + r * np.sin(a), gx), gy, np.where(k, 3.4 - r * np.cos(a), 0) + lift * (~k)]

# ── Ciudad: una sola malla; cada edificio sube cuando pasa el rollo ──
v, f, col, cen = [], [], [], []
W = [C('scene-wall-a')] * 5 + [C('scene-wall-b')] * 2 + [C('scene-wall-c'), C('scene-wall-d')]; R = [C('scene-roof-a'), C('scene-roof-b'), C('scene-roof-c')]
def put(vs, fs, cs, c):
    n = len(v); v.extend(vs); col.extend(cs); cen.extend([c] * len(vs)); f.extend([tuple(n + i for i in q) for q in fs])
def box(c, hx, hy, a, z0, z1, color, key=None, top=1.):
    q = [(c[0] + sx * hx * k * math.cos(a) - sy * hy * k * math.sin(a), c[1] + sx * hx * k * math.sin(a) + sy * hy * k * math.cos(a), z) for z, k in ((z0, 1), (z1, top)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    put(q, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], [color] * 8, key or c)
for b in D['b']:
    w, r = random.choice(W), random.choice(R); j = random.uniform(.86, 1.08); r = tuple(x * j for x in r[:3]) + (1,); h = b['h'] * U * ZK; c = (b['c'][0] * U, -b['c'][1] * U); a = -b['a']; ex, ey = b['e'][0] * U, b['e'][1] * U
    if b['roof']:
        box(c, ex, ey, a, 0, h, w)
        if ey > ex: ex, ey, a = ey, ex, a + math.pi / 2
        o = .09; X, Y = ex + o, ey + o; rd = max(X - Y, 0); up = min(Y * .55, .95); q = [(-X, -Y, h), (X, -Y, h), (X, Y, h), (-X, Y, h), (-rd, 0, h + up), (rd, 0, h + up)]
        put([(c[0] + x * math.cos(a) - y * math.sin(a), c[1] + x * math.sin(a) + y * math.cos(a), z) for x, y, z in q], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], [r] * 6, c)
    else:
        p = [(x * U, -y * U) for x, y in b['p']]; n = len(p); q = [(x, y, 0) for x, y in p] + [(x, y, h) for x, y in p]
        if sum(p[i][0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * p[i][1] for i in range(n)) < 0: fs = [(i + n, (i + 1) % n + n, (i + 1) % n, i) for i in range(n)]
        else: fs = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
        put(q, fs, [w] * (2 * n), c); put([(x, y, h) for x, y in p], [tuple(range(n))], [r] * n, c)
def tower(x, z, h, w=.5, ang=.7, body='scene-plaster'):                          # torres del centro, esquemáticas
    c = (x * U, -z * U); zz = 0
    for i, (k, s) in enumerate(((.46, 1), (.24, .86), (.18, .7))):
        box(c, w * s, w * s, -ang, zz, zz + h * k, C(body if i == 0 else 'scene-plaster')); box(c, w * s * 1.14, w * s * 1.14, -ang, zz + h * k - .09, zz + h * k, C('scene-stone-light')); zz += h * k
    box(c, w * .6, w * .6, -ang, zz, zz + h * .12, C('scene-plaster'), top=.1)
tower(-20.9, 105.5, 6.8, .78); tower(70, -216, 4.8, .6); tower(90, -202, 4, .6); tower(-168, 242, 4.8, .6, body='scene-stone'); tower(-148, 258, 4.8, .6, body='scene-stone')
for x, z in D['t']:
    c = (x * U, -z * U); r = random.uniform(.24, .42); h = random.uniform(.55, 1.05); g = C('scene-tree-a' if random.random() < .6 else 'scene-tree-b')
    q = [(c[0] + r * m * math.cos(i * 1.0472), c[1] + r * m * math.sin(i * 1.0472), h * y) for m, y in ((.5, .15), (1, .5), (.62, .95)) for i in range(6)] + [(c[0], c[1], h * 1.15)]
    put(q, [(a * 6 + i, a * 6 + (i + 1) % 6, a * 6 + 6 + (i + 1) % 6, a * 6 + 6 + i) for a in (0, 1) for i in range(6)] + [(12 + i, 12 + (i + 1) % 6, 18) for i in range(6)], [g] * 19, c)
v = np.array(v, 'f'); cen = np.array(cen, 'f'); ciudad = add('ciudad', v, f, material('ciudad', vcol=True, rough=.9), col=col)
born = np.interp(cen[:, 0] + 1.5, rl, ts) + .1 + np.abs(np.sin(cen[:, 0] * 91.7 + cen[:, 1] * 47.3)) * .16; rad = np.hypot(cen[:, 0], cen[:, 1])
def back(x): x = np.clip(x, 0, 1); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2
def city(t):
    g = back((t - born) / .55); on = t > born
    w = np.clip((t - HIT - rad / 75) / .5, 0, 1); g = g * (1 + .75 * np.sin(w * math.pi * 2) * (1 - w) * np.exp(-rad / 32))       # onda del golpe del logo
    q = v.copy(); q[:, :2] = cen + (v[:, :2] - cen) * np.where(on, .55 + .45 * np.minimum(g, 1), 0)[:, None]; q[:, 2] = np.where(on, v[:, 2] * g, -.2); return q

# ── Ruta roja que llega a la plaza ──
P = np.array(D['route']) * [U, -U]; sg = np.hypot(*np.diff(P, axis=0).T); cum = np.r_[0, sg.cumsum()]; N = 260; q = np.linspace(0, cum[-1], N)
path = np.c_[np.interp(q, cum, P[:, 0]), np.interp(q, cum, P[:, 1])]; d = np.gradient(path, axis=0); d /= np.hypot(*d.T)[:, None]; nor = np.c_[-d[:, 1], d[:, 0]] * .42
mr = material('ruta', C('brand-red'), .5); mr.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = C('brand-red'); mr.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .5
ruta = add('ruta', np.zeros((2 * N, 3)), [(i, i + 1, N + i + 1, N + i) for i in range(N - 1)], mr)
def red(t):
    e = float(ease(np.clip((t - 1.0) / 1.7, 0, 1))) * (N - 1); i = np.minimum(np.arange(N), e).astype(int); return np.r_[np.c_[path[i] - nor[i], np.full(N, .07)], np.c_[path[i] + nor[i], np.full(N, .07)]]

# ── Cinco pines de categoría ──
prof = [(0, 0), (.35, .8), (.85, 1.9), (1.35, 2.9), (1.55, 3.7), (1.4, 4.5), (.9, 5.05), (0, 5.25)]; SEG = 28
pv = [(r * math.cos(i / SEG * 6.2832), r * math.sin(i / SEG * 6.2832), z) for r, z in prof for i in range(SEG)]; pf = [(a * SEG + i, a * SEG + (i + 1) % SEG, (a + 1) * SEG + (i + 1) % SEG, (a + 1) * SEG + i) for a in range(len(prof) - 1) for i in range(SEG)]
white = material('blanco', lin('#FFFFFF'), .4); pins = []
SP = [(-15, -9), (17, 8), (-4, 17), (25, -11), (5, -19)] if not V else [(-6, -10), (8, 7), (-8, 15), (9, -10), (1, -21)]
for (x, y), cat in zip(SP, ('gastronomia', 'entretenimiento', 'turismo', 'deporte', 'eventos')):
    o = add(cat, pv, pf, material(cat, C('cat-' + cat), .32, spec=.5), smooth=True); mod = o.modifiers.new('s', 'SUBSURF'); mod.levels = mod.render_levels = 1
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=.72); b = bpy.context.object; b.data.materials.append(white); b.data.polygons.foreach_set('use_smooth', [True] * len(b.data.polygons)); b.parent = o; b.scale = (1, .3, 1); pins.append((o, b, x, y))

# ── Luz y cámara ──
def light(kind, e, rot, color, ang=.05):
    l = bpy.data.lights.new(kind, 'SUN'); l.energy = e; l.angle = ang; l.color = color[:3]; o = bpy.data.objects.new(kind, l); o.rotation_euler = rot; sc.collection.objects.link(o)
light('sol', 3.5, (math.radians(56), 0, math.radians(-58)), (1, .84, .62), .06)
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.42, .5, .68, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = .55
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.dof.use_dof = True; cam.data.clip_end = 900; cam.data.sensor_fit = 'VERTICAL' if V else 'HORIZONTAL'; cam.data.lens = 38
KT = [0, 1.0, 2.0, 3.2, DUR]
KEY = [((-80, -44, 36), (-32, 3, 0)), ((-54, -38, 19), (-16, 1, 0)), ((-20, -50, 25), (3, 0, 0)), ((12, -58, 46), (2, 0, 0)), ((21, -60, 52), (2, 0, 0))]
if V: KEY = [((-84, -46, 58), (-36, 2, 0)), ((-58, -36, 32), (-20, 0, 0)), ((-22, -50, 40), (0, 0, 0)), ((6, -48, 58), (0, 1, 0)), ((11, -46, 61), (0, 1, 0))]
K = np.array([a + b for a, b in KEY], float); Mk = np.gradient(K, KT, axis=0); Mk[0] *= .6; Mk[-1] = (K[-1] - K[-2]) / (KT[-1] - KT[-2]) * .6
def camera(t):
    i = min(max(int(np.searchsorted(KT, t, 'right')) - 1, 0), len(KT) - 2); h = KT[i + 1] - KT[i]; s = (t - KT[i]) / h
    k = (2 * s**3 - 3 * s**2 + 1) * K[i] + (s**3 - 2 * s**2 + s) * h * Mk[i] + (3 * s**2 - 2 * s**3) * K[i + 1] + (s**3 - s**2) * h * Mk[i + 1]
    d = max(0, t - HIT); k[2] += .9 * math.exp(-d * 7) * math.sin(d * 34) if d else 0                                                # sacudida del golpe
    p, q = Vector(k[:3]), Vector(k[3:]); cam.location = p; cam.rotation_euler = (q - p).to_track_quat('-Z', 'Y').to_euler(); cam.data.dof.focus_distance = (q - p).length; cam.data.dof.aperture_fstop = .035
    return p

r = sc.render; r.engine = 'BLENDER_EEVEE'; r.resolution_x, r.resolution_y = (720, 1280) if V else (1280, 720); r.fps = FPS; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.eevee.taa_render_samples = 20
try: sc.eevee.use_raytracing = False; sc.eevee.use_fast_gi = True; sc.eevee.fast_gi_method = 'AMBIENT_OCCLUSION_ONLY'; sc.eevee.fast_gi_distance = 4
except AttributeError as e: print('eevee', e)
frames = [int(x) for x in A[2:]] or range(int(FPS * DUR))
os.makedirs(f'{DIR}/{MODE}', exist_ok=True)
for n in frames:
    out = f'{DIR}/{MODE}/{n:04d}.jpg'
    if len(A) == 2 and os.path.exists(out): continue                              # se puede interrumpir y seguir
    t = n / FPS; move(papel, paper(t)); move(ciudad, city(t)); move(ruta, red(t)); p = camera(t)
    for i, (o, b, x, y) in enumerate(pins):
        s = float(np.clip((t - 2.15 - i * .15) / .5, 0, 1)); z = (1 - s) ** 2 * 46 + (abs(math.sin(min(max(t - 2.65 - i * .15, 0), .6) / .6 * math.pi)) * 2.2 if s == 1 else 0)
        w = min(max((t - HIT - math.hypot(x, y) / 75) / .55, 0), 1); z += math.sin(w * math.pi) * 4
        o.location = (x, y, .1 + z); o.hide_render = s == 0; b.hide_render = s == 0; q = (p - Vector((x, y, 3.6 + z))).normalized(); b.location = Vector((0, 0, 3.6)) + q * 1.5; b.rotation_euler = q.to_track_quat('Y', 'Z').to_euler()
    r.filepath = out; bpy.ops.render.render(write_still=True)
