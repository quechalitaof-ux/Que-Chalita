"""
Chalita · datos para la Vista 3D de Sucre (Three.js) — se ejecuta una sola vez, offline.
Entradas (datos abiertos, todas con licencia que permite este uso):
  · Overture Maps (edificios, calles, usos del suelo, árboles). Edificios de Google Open Buildings, Microsoft ML y OSM.
        Atribución: © Overture Maps Foundation / © OpenStreetMap contributors (ODbL) / Google Open Buildings / Microsoft.
  · Copernicus GLO-30 (Copernicus DEM, vía AWS Open Data, sin cuenta) para el relieve.
Centro histórico (radio estimado): los frentes de manzana se dividen en lotes alineados a la vereda; son ESTIMADOS (real = 0).
Alturas de edificio: el atributo `height`/`num_floors` de Overture cuando existe (real); si no, una estimación
  según el reglamento del centro histórico + distancia a la plaza (marcada como estimada, campo `real` del JSON).
Salida: public/data/zona/  →  index.json, terrain.json y un JSON por zona (chunk) de 500 m x 500 m.
La Vista 3D los carga zona por zona (lazy) y construye la geometría en el navegador, así el estilo se cambia en código/tokens.

Uso:  python scripts/zona3d/build.py        (requiere: pip install overturemaps pillow numpy rasterio shapely)
"""
import json, math, os, subprocess, sys
import numpy as np
import pickle
import time
import rasterio
import shapely
from rasterio.windows import from_bounds
from shapely import STRtree, prepare
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = os.path.join(ROOT, '.cache', 'zona6')
OUT = os.environ.get('OUT3D') or os.path.join(ROOT, 'public', 'data', 'zona')
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)

LAT0, LON0 = -19.0478, -65.2596           # Plaza 25 de Mayo (origen de la escena)
RE = 6378137.0
KX = math.pi / 180 * RE * math.cos(math.radians(LAT0))   # m por grado de longitud
KZ = math.pi / 180 * RE                                   # m por grado de latitud
CH = 500                                                  # tamaño de zona (m)
HALF = int(os.environ.get('HALF3D', 6000))                                               # medio lado del área con edificios (m): toda la mancha urbana
T_HALF, T_N = 6000, 401                                   # relieve cercano: ±6 km cada 30 m (resolución real de GLO-30)
F_HALF, F_N = 24000, 161                                  # relieve lejano (cerros del horizonte): ±24 km cada 300 m
R_INT, R_TRA = 620, 1050                                  # radios aproximados (m) de preservación intensiva y de transición: ESTIMADOS,
                                                          # el plano oficial de zonas no está publicado como datos abiertos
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


# ───────────────────────── relieve (Copernicus GLO-30, AWS Open Data) ─────────────────────────
COP_BUCKET = 'https://copernicus-dem-30m.s3.amazonaws.com'


def cop_grid(half, n):                                               # malla n×n de alturas (m), uniendo las teselas de 1° que hagan falta
    cache = os.path.join(CACHE, f'cop_{half}_{n}.npy')
    if os.path.exists(cache): return np.load(cache)
    ax = np.linspace(-half, half, n); lon = LON0 + ax / KX; lat = LAT0 - ax / KZ; g = np.full((n, n), np.nan, np.float32); m = 0.01
    for la in range(math.floor(lat.min()), math.floor(lat.max()) + 1):
        for lo in range(math.floor(lon.min()), math.floor(lon.max()) + 1):
            t = f"{'S' if la < 0 else 'N'}{abs(la):02d}_00_{'W' if lo < 0 else 'E'}{abs(lo):03d}_00"
            ci = np.where((lon >= lo) & (lon < lo + 1))[0]; ri = np.where((lat >= la) & (lat < la + 1))[0]
            if not len(ci) or not len(ri): continue
            with rasterio.open(f'/vsicurl/{COP_BUCKET}/Copernicus_DSM_COG_10_{t}_DEM/Copernicus_DSM_COG_10_{t}_DEM.tif') as ds:
                w = from_bounds(max(lo, lon[ci].min() - m), max(la, lat[ri].min() - m), min(lo + 1, lon[ci].max() + m), min(la + 1, lat[ri].max() + m), ds.transform).round_offsets().round_lengths()
                k = 1 if n * 30 >= 2 * half - 100 else 4; a = ds.read(1, window=w, out_shape=(int(w.height // k), int(w.width // k)), resampling=rasterio.enums.Resampling.average).astype(np.float32)
                tr = ds.window_transform(w); c = np.clip((lon[ci] - tr.c) / (tr.a * w.width / a.shape[1]) - .5, 0, a.shape[1] - 1.001); r = np.clip((lat[ri] - tr.f) / (tr.e * w.height / a.shape[0]) - .5, 0, a.shape[0] - 1.001)
                c0, r0 = c.astype(int), r.astype(int); fc, fr = c - c0, (r - r0)[:, None]
                g[np.ix_(ri, ci)] = (a[np.ix_(r0, c0)] * (1 - fc) + a[np.ix_(r0, c0 + 1)] * fc) * (1 - fr) + (a[np.ix_(r0 + 1, c0)] * (1 - fc) + a[np.ix_(r0 + 1, c0 + 1)] * fc) * fr
    np.save(cache, g); return g


def nb(g, f):                                                         # filtro 3x3
    k = np.pad(g, 1, mode='edge'); return f(np.stack([k[1 + a:k.shape[0] - 1 + a, 1 + b:k.shape[1] - 1 + b] for a in (-1, 0, 1) for b in (-1, 0, 1)]), axis=0)


def build_terrain():
    """GLO-30 es un modelo de superficie: incluye techos y copas. Apertura morfológica (mínimo y luego máximo) + suavizado para no
    levantar las casas dos veces."""
    g = cop_grid(T_HALF, T_N); g = nb(nb(g, np.min), np.max)
    for _ in range(3): g = nb(g, np.mean)
    base = float(g[T_N // 2, T_N // 2]); rel = g - base; far = nb(cop_grid(F_HALF, F_N), np.mean) - base
    enc = lambda a: np.diff(np.round(a * DM).astype(int), axis=1, prepend=0).ravel().tolist()      # diferencias por fila: pesa la mitad
    json.dump({'half': T_HALF, 'n': T_N, 'base': round(base, 1), 'h': enc(rel), 'far': {'half': F_HALF, 'n': F_N, 'h': enc(far)}}, open(os.path.join(OUT, 'terrain.json'), 'w', encoding='utf-8'), separators=(',', ':'))
    print('relieve: plaza %.0f m, cerca %.0f..%.0f, horizonte %.0f..%.0f' % (base, rel.min(), rel.max(), far.min(), far.max()))
    return rel


def ground(rel, x, z):                                                # altura sobre los mismos triángulos que dibuja el cliente
    u = min(max((x + T_HALF) / (2 * T_HALF) * (T_N - 1), 0), T_N - 1.001); v = min(max((z + T_HALF) / (2 * T_HALF) * (T_N - 1), 0), T_N - 1.001)
    c, r = int(u), int(v); fu, fv = u - c, v - r; a, b, d, e = rel[r, c], rel[r, c + 1], rel[r + 1, c], rel[r + 1, c + 1]
    return float(a + (b - a) * fu + (d - a) * fv if fu + fv <= 1 else e + (d - e) * (1 - fu) + (b - e) * (1 - fv))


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


def inradio(p, top=12):                                               # radio del mayor círculo que cabe en el polígono
    return min(top, shapely.length(shapely.maximum_inscribed_circle(p, tolerance=.25)))


def simple(g):                                                        # el polígono más grande, sin huecos
    if g.is_empty: return None
    if g.geom_type != 'Polygon':
        ps = [q for q in getattr(g, 'geoms', []) if q.geom_type == 'Polygon']
        if not ps: return None
        g = max(ps, key=lambda q: q.area)
    return Polygon(g.exterior)


def pisos(rng, d, area):                                              # plantas ESTIMADAS según reglamento: arts. 31 y 63 (máximo 2 y 3) y, afuera, mezcla de barrio
    r = rng.random()
    if d < R_INT: return 1 if r < .3 else 2
    if d < R_TRA: return 1 if r < .25 else 2 if r < .82 else 3
    if d < 3000: return 1 if r < .5 else 2 if r < .84 else 3 if r < .97 else 4
    return 1 if r < .62 else 2 if r < .92 else 3


def alto(n, d, rng):                                                  # alero: 2 plantas ≤ 8 m, 3 plantas ≤ 10 m
    return {1: 4.1, 2: 7.0, 3: 9.3}.get(n, n * 3) + rng.uniform(-.3, .6) if d < R_TRA else n * 2.9 + .4 + rng.uniform(0, .4)


def main():
    T0 = time.time()
    rel = build_terrain(); rng = np.random.default_rng(2026); chunks = {}; N = 2 * HALF // CH

    def chunk_of(x, z):
        i, j = int(math.floor((x + HALF) / CH)), int(math.floor((z + HALF) / CH)); return (i, j) if 0 <= i < N and 0 <= j < N else None

    def bag(ij): return chunks.setdefault(ij, {'b': [], 'l': [], 'r': [], 'p': [], 't': []})

    hitos = [Polygon(p) for p in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hitos.json'), encoding='utf-8'))]; hitU = unary_union([h.buffer(.5) for h in hitos]); prepare(hitU)
    # edificios (huellas de Overture)
    limpias = os.path.join(CACHE, 'huellas.pkl')                          # caché de huellas ya saneadas (borrar si cambia building.geojson)
    if os.path.exists(limpias): wkb, prs = pickle.load(open(limpias, 'rb')); G = shapely.from_wkb(wkb)
    else:
        prs, crd, idg = [], [], []
        for f in overture('building', HALF + 700):
            for ring in rings(f['geometry']):
                if len(ring) < 4: continue
                idg += [len(prs)] * len(ring); crd += [q[:2] for q in ring]; prs.append({k: f['properties'].get(k) for k in ('height', 'num_floors')})
        crd = np.array(crd, np.float64); crd = np.stack([(crd[:, 0] - LON0) * KX, (LAT0 - crd[:, 1]) * KZ], 1)
        G = shapely.polygons(shapely.linearrings(crd, indices=np.array(idg))); mal = np.where(~shapely.is_valid(G))[0]
        for q in mal: G[q] = simple(G[q].buffer(0)) or Polygon()
        pickle.dump((shapely.to_wkb(G), prs), open(limpias, 'wb'))
    ar = shapely.area(G); cen = shapely.centroid(G); cx, cz = shapely.get_x(cen), shapely.get_y(cen)
    with np.errstate(invalid='ignore'): ok = (ar >= 14) & (np.abs(cx) < HALF) & (np.abs(cz) < HALF)
    toca = np.where(ok & shapely.intersects(hitU, G))[0]; ok[toca[(shapely.area(shapely.intersection(G[toca], hitU)) > .25 * ar[toca]) | shapely.contains(hitU, cen[toca])]] = False
    E = [(G[q], prs[q]) for q in np.where(ok)[0]]; print('huellas útiles:', len(E), '%.0f s' % (time.time() - T0), flush=True)
    # calles
    code = {'primary': 0, 'trunk': 0, 'motorway': 0, 'secondary': 1, 'tertiary': 2, 'residential': 3, 'service': 3, 'unclassified': 3, 'pedestrian': 4, 'footway': 5, 'steps': 5, 'path': 5, 'living_street': 3, 'track': 6}
    vias, ejes = [], []
    for f in overture('segment', HALF + 700):
        c = code.get(f['properties'].get('class'))
        if f['geometry']['type'] != 'LineString' or c is None: continue
        L = LineString([xy(lon, lat) for lon, lat in f['geometry']['coordinates']])
        if L.length < 2: continue
        q = L.interpolate(.5, normalized=True); ij = chunk_of(q.x, q.y)
        if ij is None: continue
        L = L.simplify(.25); bag(ij)['r'].append([c, ints(np.array(L.coords))])
        if c < 5 and math.hypot(q.x, q.y) < R_TRA + 300: ejes.append(L)
    # plazas, parques, canchas, bosques
    verdes = []
    for kind in ('land_use', 'land'):
        for f in overture(kind, HALF + 700):
            cls = f['properties'].get('class')
            k = {'park': 0, 'grass': 0, 'garden': 0, 'recreation_ground': 0, 'playground': 0, 'pitch': 1, 'cemetery': 3, 'forest': 4, 'wood': 4, 'scrub': 5}.get(cls)
            if k is None: continue
            for ring in rings(f['geometry']):
                g = Polygon([xy(lon, lat) for lon, lat in ring[:-1]]) if len(ring) > 3 else None
                if g is None: continue
                if not g.is_valid: g = simple(g.buffer(0))
                if g is not None and g.area > 120: verdes.append((k, g))
    plazas = unary_union([g for k, g in verdes if k in (0, 1, 3)]); prepare(plazas)
    # manzanas del centro: lo que queda entre calles. El frente se divide en lotes alineados a la vereda (ESTIMADO) solo donde
    # las huellas abiertas muestran construcción; lo demás es muro. Adentro quedan las huellas reales.
    calle = unary_union([L.buffer(5.1, cap_style='flat', join_style='mitre') for L in ejes]); region = Point(0, 0).buffer(R_TRA, 32)
    prepare(calle); libre = region.difference(calle); mz = [m for m in (simple(q.buffer(-1).buffer(1, join_style='mitre').simplify(1.2)) for q in getattr(libre, 'geoms', [libre])) if m and m.area > 500]
    mz = [m for m in mz if m.area < 90000 and m.intersection(plazas).area < .3 * m.area]
    print('manzanas: %.0f s' % (time.time() - T0), flush=True); EG = np.array([e[0] for e in E], dtype=object); tree = STRtree(EG); internos = []; gr = (np.arange(4) + .5) / 4; gu, gv = (q.ravel() for q in np.meshgrid(gr, gr)); n_lot = n_muro = 0
    for m in mz:
        P = np.array(m.exterior.coords)[:-1]
        if shoelace(P) < 0: P = P[::-1]
        ir = inradio(m, 40); D = min(9.0, ir * .8)
        if D < 3.5: continue
        idx = tree.query(m, predicate='intersects'); U = unary_union(shapely.buffer(EG[idx], .8, quad_segs=2)) if len(idx) else Polygon(); prepare(U)
        k = len(P); inn = []
        for i in range(k):
            a, b, c = P[i - 1], P[i], P[(i + 1) % k]; d1 = (b - a) / np.hypot(*(b - a)); d2 = (c - b) / np.hypot(*(c - b)); n1 = np.array([-d1[1], d1[0]]); n2 = np.array([-d2[1], d2[0]])
            bi = n1 + n2; l = np.hypot(*bi); bi = bi / l if l > .05 else n1; co = max(bi @ n1, .45); inn.append(b + bi * D / co)
        for i in range(k):
            a, b, a2, b2 = P[i], P[(i + 1) % k], inn[i], inn[(i + 1) % k]; L = float(np.hypot(*(b - a)))
            if L < 2.5: continue
            if (b2 - a2) @ (b - a) < 0: a2 = b2 = (a2 + b2) / 2
            n = max(1, int(round(L / rng.uniform(10, 15)))); w = rng.uniform(.75, 1.25, n); cut = np.concatenate([[0], np.cumsum(w) / w.sum()]); fl = None
            for t0, t1 in zip(cut[:-1], cut[1:]):
                q = [a + (b - a) * t0, a + (b - a) * t1, a2 + (b2 - a2) * t1, a2 + (b2 - a2) * t0]; Q = Polygon([tuple(v) for v in q])
                if not Q.is_valid or Q.area < 6: continue
                if Q.intersects(hitU): continue
                c = Q.centroid; d = math.hypot(c.x, c.y); sx, sz = ((q[0][t] * (1 - gu) + q[1][t] * gu) * (1 - gv) + (q[3][t] * (1 - gu) + q[2][t] * gu) * gv for t in (0, 1)); cov = shapely.contains_xy(U, sx, sz).mean() if not U.is_empty else 0; casa = cov > .22
                f0 = pisos(rng, d, Q.area); fl = f0 if fl is None or rng.random() < .6 else fl; h = alto(fl, d, rng) if casa else rng.uniform(2.6, 3.4)
                gz = min(ground(rel, x, z) for x, z in q); ij = chunk_of(c.x, c.y)
                bag(ij)['l'].append([int(gz * DM), int(h * DM), 0 if casa else 1, ints(np.array(q))]); n_lot += int(casa); n_muro += int(not casa)
        I = Polygon(inn)
        I = I if I.is_valid else I.buffer(0); internos.append((m, I, I.buffer(-.15)))
    print('lotes: %.0f s' % (time.time() - T0), flush=True); mt = STRtree([q[0] for q in internos]); en = {}; ce = shapely.centroid(EG)
    for a, b in zip(*mt.query(ce, predicate='within')): en.setdefault(int(a), int(b))
    n_all = n_real = 0
    for ie, (g, pr) in enumerate(E):
        c = ce[ie]; d = math.hypot(c.x, c.y); hit = en.get(ie); real = 1 if (pr.get('height') or pr.get('num_floors')) else 0
        if hit is not None:
            g = simple(g.intersection(internos[hit][2]))
            if g is None or g.area < 22: continue
        elif d < R_TRA and calle.contains(c): continue
        g = simple(g.simplify(.35))
        if g is None or g.area < 12: continue
        p = np.array(g.exterior.coords)[:-1]
        if len(p) < 3: continue
        if shoelace(p) < 0: p = p[::-1]
        ij = chunk_of(c.x, c.y); area = g.area; ox, oz, hw, hd, a = obb(p); q = area / max(4 * hw * hd, 1e-6); ins = []
        zona = 0 if d < R_INT else 1 if d < R_TRA else 2
        if q > .85 and min(hw, hd) < 8.5: roof = 1 if rng.random() < .75 else 2
        elif zona < 2 or rng.random() < .45:
            ir = inradio(g); dd = min(4.4, ir * .62); r2 = simple(g.buffer(-dd, join_style='mitre').simplify(.3)) if dd > 1 else None; roof = 0
            if r2 is not None and r2.area > 2: roof = 3; ins = ints(np.array(r2.exterior.coords)[:-1])
        else: roof = 0
        n = int(pr['num_floors']) if pr.get('num_floors') else pisos(rng, d, area); h = float(pr['height']) if pr.get('height') else n * 3.0 + .4 if pr.get('num_floors') else alto(n, d, rng) - (.8 if hit is not None else 0)
        n_all += 1; n_real += real; gz = min(ground(rel, x, z) for x, z in p)
        bag(ij)['b'].append([int(gz * DM), int(h * DM), roof, int(ox * DM), int(oz * DM), int(hw * DM), int(hd * DM), int(a * 1000), real, ints(p), zona] + ([ins] if ins else []))
    print('%.0f s' % (time.time() - T0))
    print('huellas: %d (%d con altura real) · lotes de frente estimados: %d · muros: %d · manzanas: %d' % (n_all, n_real, n_lot, n_muro, len(internos)))

    tn = 0; E2 = STRtree([e[0] for e in E])
    def arbol(x, z):
        nonlocal tn
        ij = chunk_of(x, z)
        if ij: bag(ij)['t'] += [int(x * DM), int(z * DM)]; tn += 1
    for k, g in verdes:
        g2 = g.intersection(box(-HALF, -HALF, HALF, HALF)); g2 = simple(g2) if not g2.is_empty else None
        if g2 is None: continue
        g2 = simple(g2.simplify(.4)); c = g2.centroid; ij = chunk_of(c.x, c.y)
        if ij is None: continue
        if k < 4: bag(ij)['p'].append([k, ints(np.array(g2.exterior.coords)[:-1])])
        if k == 1: continue
        st = {0: 10, 3: 9, 4: 15, 5: 24}[k]; x0, z0, x1, z1 = g2.bounds; xs, zs = np.arange(x0, x1, st), np.arange(z0, z1, st)
        if len(xs) * len(zs) > 60000 or not len(xs) or not len(zs): continue
        gx, gz = np.meshgrid(xs, zs); pts = np.stack([gx.ravel(), gz.ravel()], 1) + rng.uniform(-st * .4, st * .4, (gx.size, 2)); P = np.array(g2.exterior.coords)[:-1]; pts = pts[pip(P, pts) & (rng.random(len(pts)) < .72)]
        for x, z in pts: arbol(x, z)
    for m, I, _ in internos:                                                 # patios arbolados
        if I.is_empty: continue
        x0, z0, x1, z1 = I.bounds
        for _ in range(int(I.area / 260)):
            q = Point(rng.uniform(x0, x1), rng.uniform(z0, z1))
            if I.contains(q) and not hitU.contains(q) and not len(E2.query(q, predicate='dwithin', distance=1)): arbol(q.x, q.y)
    for f in overture('land', HALF + 700):
        g = f['geometry']; cls = f['properties'].get('class')
        if cls == 'tree' and g['type'] == 'Point': arbol(*xy(*g['coordinates']))
        elif cls == 'tree_row' and g['type'] == 'LineString':
            L = LineString([xy(*q) for q in g['coordinates']]); [arbol(L.interpolate(t).x, L.interpolate(t).y) for t in np.arange(0, L.length, 8)]
    for f in overture('water', HALF + 700):
        for ring in rings(f['geometry']):
            g = Polygon([xy(*q) for q in ring]); g = g if g.is_valid else simple(g.buffer(0))
            if g is None or g.area < 60 or g.area > 4e5: continue
            c = g.centroid; ij = chunk_of(c.x, c.y)
            if ij: bag(ij)['p'].append([2, ints(np.array(g.simplify(.5).exterior.coords)[:-1])])
    print('árboles:', tn, '%.0f s' % (time.time() - T0))

    chunks.pop(None, None)                                                # lo que cae fuera del área
    for f in os.listdir(OUT):
        if f.startswith('c_'): os.remove(os.path.join(OUT, f))
    idx, total = [], 0
    for (i, j), d in sorted(chunks.items()):
        name = f'c_{i}_{j}.json'; t = json.dumps(d, separators=(',', ':')); open(os.path.join(OUT, name), 'w', encoding='utf-8').write(t); total += len(t)
        idx.append([name[:-5], int(-HALF + (i + .5) * CH), int(-HALF + (j + .5) * CH), len(d['b']) + len(d['l'])])
    json.dump({'origin': {'lat': LAT0, 'lon': LON0}, 'ch': CH, 'half': HALF, 'dm': DM, 'chunks': idx,
               'heights': {'n': n_all + n_lot, 'real': n_real, 'frentes': n_lot, 'realPct': round(100 * n_real / max(n_all + n_lot, 1), 1)},
               'attribution': 'Edificios © Overture Maps (Google Open Buildings, Microsoft, OpenStreetMap contributors – ODbL); relieve © Copernicus DEM GLO-30 (Unión Europea / Copernicus)'},
              open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'), separators=(',', ':'))
    print('zonas:', len(idx), '| %.1f MB sin comprimir' % (total / 1e6))


if __name__ == '__main__':
    main()
