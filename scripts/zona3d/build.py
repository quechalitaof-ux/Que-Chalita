"""
Chalita · datos para la Vista 3D de Sucre (Three.js) — se ejecuta una sola vez, offline.
Entradas (datos abiertos, todas con licencia que permite este uso):
  · Overture Maps (edificios, calles, usos del suelo, árboles). Edificios de Google Open Buildings, Microsoft ML y OSM.
        Atribución: © Overture Maps Foundation / © OpenStreetMap contributors (ODbL) / Google Open Buildings / Microsoft.
  · Terrain Tiles (Mapzen/AWS, formato Terrarium) para el relieve.
Salida: public/data/zona/  →  index.json, terrain.json y un JSON por zona (chunk) de 500 m x 500 m.
La Vista 3D los carga zona por zona (lazy) y construye la geometría en el navegador, así el estilo se cambia en código/tokens.

Uso:  python scripts/zona3d/build.py            (requiere: pip install overturemaps pillow numpy)
"""
import json, math, os, subprocess, sys, urllib.request, io
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = os.path.join(ROOT, '.cache', 'zona3d')
OUT = os.path.join(ROOT, 'public', 'data', 'zona')
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)

LAT0, LON0 = -19.0478, -65.2596           # Plaza 25 de Mayo (origen de la escena)
RE = 6378137.0
KX = math.pi / 180 * RE * math.cos(math.radians(LAT0))   # m por grado de longitud
KZ = math.pi / 180 * RE                                   # m por grado de latitud
CH = 500                                                  # tamaño de zona (m)
HALF = 1500                                               # medio lado del área con edificios (m)
T_HALF, T_N = 1700, 171                                   # relieve: medio lado (m) y nº de puntos por lado (20 m)
DM = 10                                                   # decímetros por metro (enteros compactos)


def xy(lon, lat):                                         # x este, z sur (el norte es -z, como en Three.js)
    return (lon - LON0) * KX, -(lat - LAT0) * KZ


def bbox_deg(half):
    return (LON0 - half / KX, LAT0 - half / KZ, LON0 + half / KX, LAT0 + half / KZ)


def overture(kind, half):
    path = os.path.join(CACHE, f'{kind}.geojson')
    if not os.path.exists(path):
        w, s, e, n = bbox_deg(half)
        print('descargando', kind)
        subprocess.run([sys.executable, '-m', 'overturemaps', 'download', f'--bbox={w},{s},{e},{n}', '-f', 'geojson', f'--type={kind}', '-o', path], check=True)
    return json.load(open(path, encoding='utf-8'))['features']


# ───────────────────────── relieve (Terrarium) ─────────────────────────
Z = 13


def merc(lon, lat):
    n = 256 * 2 ** Z
    return (lon + 180) / 360 * n, (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n


def build_terrain():
    w, s, e, n = bbox_deg(T_HALF + 120)
    x0, y1 = merc(w, s); x1, y0 = merc(e, n)
    tx0, tx1, ty0, ty1 = int(x0 // 256), int(x1 // 256), int(y0 // 256), int(y1 // 256)
    mos = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            p = os.path.join(CACHE, f'terr_{Z}_{tx}_{ty}.png')
            if not os.path.exists(p):
                urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{tx}/{ty}.png', p)
            a = np.array(Image.open(p).convert('RGB')).astype(np.float32)
            mos[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

    def sample(lon, lat):
        px, py = merc(lon, lat); px -= tx0 * 256; py -= ty0 * 256
        i, j = int(py), int(px); fy, fx = py - i, px - j
        return (mos[i, j] * (1 - fx) * (1 - fy) + mos[i, j + 1] * fx * (1 - fy) + mos[i + 1, j] * (1 - fx) * fy + mos[i + 1, j + 1] * fx * fy)

    g = np.zeros((T_N, T_N), np.float32)
    for r in range(T_N):
        for c in range(T_N):
            x = -T_HALF + 2 * T_HALF * c / (T_N - 1); z = -T_HALF + 2 * T_HALF * r / (T_N - 1)
            g[r, c] = sample(LON0 + x / KX, LAT0 - z / KZ)
    k = np.pad(g, 1, mode='edge')                                    # suaviza el ruido del DEM (3x3)
    g = (k[:-2, 1:-1] + k[2:, 1:-1] + k[1:-1, :-2] + k[1:-1, 2:] + 4 * k[1:-1, 1:-1]) / 8
    base = float(g[T_N // 2, T_N // 2])
    rel = g - base
    json.dump({'half': T_HALF, 'n': T_N, 'base': round(base, 1), 'h': [int(round(v * DM)) for v in rel.ravel()]}, open(os.path.join(OUT, 'terrain.json'), 'w'), separators=(',', ':'))
    print('relieve: base %.0f m, rango %.0f..%.0f m' % (base, rel.min(), rel.max()))
    return rel


def ground(rel, x, z):                                                # altura relativa del terreno (m), bilinear
    u = (x + T_HALF) / (2 * T_HALF) * (T_N - 1); v = (z + T_HALF) / (2 * T_HALF) * (T_N - 1)
    u = min(max(u, 0), T_N - 1.001); v = min(max(v, 0), T_N - 1.001)
    c, r = int(u), int(v); fu, fv = u - c, v - r
    return float(rel[r, c] * (1 - fu) * (1 - fv) + rel[r, c + 1] * fu * (1 - fv) + rel[r + 1, c] * (1 - fu) * fv + rel[r + 1, c + 1] * fu * fv)


# ───────────────────────── geometría ─────────────────────────
def rings(geom):
    if geom['type'] == 'Polygon':
        return [geom['coordinates'][0]]
    if geom['type'] == 'MultiPolygon':
        return [p[0] for p in geom['coordinates']]
    return []


def shoelace(p):
    x, z = p[:, 0], p[:, 1]
    return 0.5 * np.sum(x * np.roll(z, -1) - np.roll(x, -1) * z)


def obb(p):                                                           # rectángulo mínimo orientado
    best = None
    for i in range(len(p)):
        d = p[(i + 1) % len(p)] - p[i]; L = math.hypot(*d)
        if L < 1e-6: continue
        a = math.atan2(d[1], d[0]); c, s = math.cos(a), math.sin(a)
        u = p[:, 0] * c + p[:, 1] * s; v = -p[:, 0] * s + p[:, 1] * c
        area = (u.max() - u.min()) * (v.max() - v.min())
        if best is None or area < best[0]:
            best = (area, a, (u.max() + u.min()) / 2, (v.max() + v.min()) / 2, (u.max() - u.min()) / 2, (v.max() - v.min()) / 2)
    _, a, cu, cv, hw, hd = best
    c, s = math.cos(a), math.sin(a)
    return cu * c - cv * s, cu * s + cv * c, hw, hd, a


def pip(poly, pts):                                                   # punto en polígono (numpy, vectorizado)
    x, z = pts[:, 0], pts[:, 1]; inside = np.zeros(len(pts), bool); n = len(poly)
    for i in range(n):
        x1, z1 = poly[i]; x2, z2 = poly[(i + 1) % n]
        cond = ((z1 > z) != (z2 > z)) & (x < (x2 - x1) * (z - z1) / (z2 - z1 + 1e-12) + x1)
        inside ^= cond
    return inside


def ints(arr):
    return [int(round(v * DM)) for v in np.asarray(arr).ravel()]


def main():
    rel = build_terrain()
    rng = np.random.default_rng(2026)
    chunks = {}

    def chunk_of(x, z):
        i, j = int(math.floor((x + HALF) / CH)), int(math.floor((z + HALF) / CH))
        return (i, j) if 0 <= i < 2 * HALF // CH and 0 <= j < 2 * HALF // CH else None

    def bag(ij):
        return chunks.setdefault(ij, {'b': [], 'r': [], 'p': [], 't': []})

    # edificios
    n_all = 0
    for f in overture('building', HALF + 150):
        pr = f['properties']
        for ring in rings(f['geometry']):
            p = np.array([xy(lon, lat) for lon, lat in ring[:-1]], np.float64)
            if len(p) < 3: continue
            area = abs(shoelace(p))
            if area < 14: continue
            if shoelace(p) < 0: p = p[::-1]
            cx, cz = p.mean(axis=0); ij = chunk_of(cx, cz)
            if ij is None: continue
            n_all += 1
            ox, oz, hw, hd, a = obb(p)
            q = area / max(4 * hw * hd, 1e-6)
            if q > 0.82 and len(p) <= 10: roof = 1 if area < 800 else 2                # techo a dos aguas / cuatro aguas
            else: roof = 0                                                               # techo plano
            d = math.hypot(cx, cz)                                                       # pisos: casco colonial más bajo y homogéneo
            wts = [.35, .5, .15, 0] if d < 350 else [.5, .4, .1, 0] if d < 800 else [.7, .27, .03, 0]
            floors = int(rng.choice([1, 2, 3, 4], p=wts)) + (1 if area > 450 and rng.random() < .4 else 0)
            if pr.get('num_floors'): floors = int(pr['num_floors'])
            h = float(pr['height']) if pr.get('height') else floors * 3.1 + 0.4
            gz = min(ground(rel, px, pz) for px, pz in p)
            bag(ij)['b'].append([int(gz * DM), int(h * DM), roof, int(ox * DM), int(oz * DM), int(hw * DM), int(hd * DM), int(a * 1000), ints(p)])
    print('edificios:', n_all)

    # calles
    code = {'primary': 0, 'trunk': 0, 'secondary': 1, 'tertiary': 2, 'residential': 3, 'service': 3, 'unclassified': 3, 'pedestrian': 4, 'footway': 5, 'steps': 5, 'path': 5, 'living_street': 3}
    for f in overture('segment', HALF + 150):
        if f['geometry']['type'] != 'LineString': continue
        c = code.get(f['properties'].get('class'))
        if c is None: continue
        p = np.array([xy(lon, lat) for lon, lat in f['geometry']['coordinates']])
        mid = p[len(p) // 2]; ij = chunk_of(*mid)
        if ij is None: continue
        bag(ij)['r'].append([c, ints(p)])

    # parques/canchas y árboles
    tree_n = 0
    for f in overture('land_use', HALF + 150):
        cls = f['properties'].get('class')
        if cls not in ('park', 'grass', 'garden', 'pitch', 'playground'): continue
        kind = 1 if cls == 'pitch' else 0
        for ring in rings(f['geometry']):
            p = np.array([xy(lon, lat) for lon, lat in ring[:-1]])
            if len(p) < 3 or abs(shoelace(p)) < 120: continue
            cx, cz = p.mean(axis=0); ij = chunk_of(cx, cz)
            if ij is None: continue
            b = bag(ij); b['p'].append([kind, ints(p)])
            if kind == 0:                                                   # árboles en malla con jitter
                xs = np.arange(p[:, 0].min(), p[:, 0].max(), 11); zs = np.arange(p[:, 1].min(), p[:, 1].max(), 11)
                gx, gz = np.meshgrid(xs, zs); pts = np.stack([gx.ravel(), gz.ravel()], 1) + rng.uniform(-3.5, 3.5, (gx.size, 2))
                pts = pts[pip(p, pts) & (rng.random(len(pts)) < .7)]
                for tx, tz in pts: bag(chunk_of(tx, tz) or ij)['t'] += [int(tx * DM), int(tz * DM)]; tree_n += 1
    for f in overture('land', HALF + 150):
        cls = f['properties'].get('class'); g = f['geometry']
        if cls == 'tree' and g['type'] == 'Point':
            x, z = xy(*g['coordinates']); ij = chunk_of(x, z)
            if ij: bag(ij)['t'] += [int(x * DM), int(z * DM)]; tree_n += 1
        elif cls == 'tree_row' and g['type'] == 'LineString':
            p = np.array([xy(lon, lat) for lon, lat in g['coordinates']])
            for a_, b_ in zip(p[:-1], p[1:]):
                L = float(np.hypot(*(b_ - a_))); k = max(int(L // 8), 1)
                for t in range(k + 1):
                    q = a_ + (b_ - a_) * t / k; ij = chunk_of(*q)
                    if ij: bag(ij)['t'] += [int(q[0] * DM), int(q[1] * DM)]; tree_n += 1
    print('árboles:', tree_n)

    idx = []
    total = 0
    for (i, j), d in sorted(chunks.items()):
        name = f'c_{i}_{j}.json'
        s = json.dumps(d, separators=(',', ':'))
        open(os.path.join(OUT, name), 'w').write(s); total += len(s)
        idx.append({'id': name[:-5], 'i': i, 'j': j, 'cx': -HALF + (i + .5) * CH, 'cz': -HALF + (j + .5) * CH, 'b': len(d['b'])})
    json.dump({'origin': {'lat': LAT0, 'lon': LON0}, 'ch': CH, 'half': HALF, 'dm': DM, 'chunks': idx,
               'attribution': 'Edificios © Overture Maps (Google Open Buildings, Microsoft, OpenStreetMap contributors – ODbL); relieve: Mapzen Terrain Tiles'},
              open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'))
    print('zonas:', len(idx), '| %.1f MB sin comprimir' % (total / 1e6))


if __name__ == '__main__':
    main()
