"""Resumen de toda la ciudad para dibujarla de lejos: 12 bytes por casa (caja orientada + techo). Se corre después de build.py y cada vez que cambia hitos.json:
antes de resumir quita de las zonas las casas que pisan un monumento.
lejos.bin = para cada zona de index.json, en orden, sus casas. index.json recibe "lejos": [cantidad por zona].
Registro: x, z (int16, dm desde el centro de la zona) · base (int16, dm) · medio largo, medio fondo (uint8, dm/2) · alto (uint8, dm) · giro (uint8) · color/techo (uint8) · libre."""
import json, math, os, struct
import numpy as np
from rasterio.warp import transform
from shapely import contains_xy, prepare
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); D = os.environ.get('OUT3D') or os.path.join(ROOT, 'public', 'data', 'zona')
idx = json.load(open(os.path.join(D, 'index.json'), encoding='utf-8')); out, cnt = bytearray(), []
u8 = lambda v: max(0, min(255, int(round(v)))); i16 = lambda v: max(-32768, min(32767, int(v)))
U = unary_union([Polygon(p).buffer(.3) for p in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hitos.json'), encoding='utf-8'))]); prepare(U); quitadas = 0
CERCA = U.buffer(22); prepare(CERCA)                                      # sin muros estimados delante de un monumento
def pisa(q, tope):
    p = Polygon([(q[i] / 10, q[i + 1] / 10) for i in range(0, len(q), 2)]).buffer(0); return U.intersects(p) and U.intersection(p).area > tope * p.area
V = []                                                                    # plazas y parques: ahí no van casas estimadas
for name, cx, cz, _ in idx['chunks']:
    if math.hypot(cx, cz) < 1700:
        for k, q in json.load(open(os.path.join(D, name + '.json'), encoding='utf-8'))['p']:
            if k in (0, 1): V.append(Polygon([(q[i] / 10, q[i + 1] / 10) for i in range(0, len(q), 2)]).buffer(0))
V = unary_union(V); prepare(V)
def verde(q):
    p = Polygon([(q[i] / 10, q[i + 1] / 10) for i in range(0, 8, 2)]).buffer(0); return V.intersects(p) and V.intersection(p).area > .12 * p.area
# Alturas de Google Open Buildings 2.5D (alturas25d.py): se aplican a todo lo que no tiene altura etiquetada en OSM.
OB = os.path.join(ROOT, '.cache', 'ob25', 'alturas.npz'); ob = np.load(OB) if os.path.exists(OB) else None; n25 = nt = topes = 0; LA, LO = idx['origin']['lat'], idx['origin']['lon']
if ob is not None: oh, op, ox0, oy1, opx = ob['h'].astype(np.float32), ob['p'], float(ob['x0']), float(ob['y1']), float(ob['px']); KZ = math.pi / 180 * 6378137; KX = KZ * math.cos(math.radians(LA))
if ob is not None:                                                        # metros locales → píxel: ajuste único (error < 1 píxel), proyectar casa por casa era lentísimo
    gx, gz = [q.ravel() for q in np.meshgrid(np.linspace(-6000, 6000, 25), np.linspace(-6000, 6000, 25))]; e, n = transform('EPSG:4326', 'EPSG:32720', LO + gx / KX, LA - gz / KZ)
    M_ = np.stack([np.ones_like(gx), gx, gz, gx * gz], 1); T_ = np.stack([(np.array(e) - ox0) / opx, (oy1 - np.array(n)) / opx], 1); AF = np.linalg.lstsq(M_, T_, rcond=None)[0]; print('error del ajuste (px): %.2f' % np.abs(M_ @ AF - T_).max())
def altura25(pts):                                                        # altura típica (percentil 60) de los píxeles con edificio dentro de la huella
    c = [AF[0, 0] + AF[1, 0] * x + AF[2, 0] * z + AF[3, 0] * x * z for x, z in pts]; r = [AF[0, 1] + AF[1, 1] * x + AF[2, 1] * z + AF[3, 1] * x * z for x, z in pts]
    c0, c1, r0, r1 = int(min(c)), int(max(c)) + 1, int(min(r)), int(max(r)) + 1
    if c0 < 0 or r0 < 0 or c1 >= oh.shape[1] or r1 >= oh.shape[0]: return None
    gx, gy = np.meshgrid(np.arange(c0, c1) + .5, np.arange(r0, r1) + .5); m = contains_xy(Polygon(list(zip(c, r))), gx, gy) & (op[r0:r1, c0:c1] > 90)
    return float(np.percentile(oh[r0:r1, c0:c1][m], 60)) if m.sum() >= 2 else None
def tope(h, d):                                                           # reglamento: 8 m en preservación intensiva, 10 m en transición
    global topes
    t = 8 if d < 620 else 10 if d < 1050 else 45; topes += h > t; return min(max(h, 2.8), t)
for name, cx, cz, _ in idx['chunks']:
    f = os.path.join(D, name + '.json'); d = json.load(open(f, encoding='utf-8')); k = 0; n0 = n1 = len(d['b']) + len(d['l'])
    if math.hypot(cx, cz) < 5500: d['b'] = [b for b in d['b'] if not pisa(b[9], .25)]; d['l'] = [l for l in d['l'] if not pisa(l[3], .06) and not verde(l[3]) and not (l[2] and CERCA.intersects(Polygon([(l[3][i] / 10, l[3][i + 1] / 10) for i in range(0, 8, 2)])))]
    for b in d['b']:                                                      # quioscos y depósitos dentro de plazas: una planta
        if not b[8] and b[1] > 36 and b[5] * b[6] * 4 < 9000 and math.hypot(cx, cz) < 1700 and V.contains(Point(b[3] / 10, b[4] / 10)): b[1] = 32; n0 += 1
    if ob is not None:
        for b in d['b']:
            nt += 1
            if b[8] == 1: continue
            h = altura25([(b[9][i] / 10, b[9][i + 1] / 10) for i in range(0, len(b[9]), 2)])
            if h: b[1] = int(tope(h, math.hypot(b[3], b[4]) / 10) * 10); b[8] = 2; n25 += 1
        for l in d['l']:
            if l[2]: continue
            nt += 1; h = altura25([(l[3][i] / 10, l[3][i + 1] / 10) for i in range(0, 8, 2)])
            if h: l[1] = int(max(tope(h, math.hypot(l[3][0], l[3][1]) / 10), 3.6) * 10); n25 += 1
        n0 += 1
    quitadas += n1 - len(d['b']) - len(d['l'])
    if len(d['b']) + len(d['l']) < n0: open(f, 'w', encoding='utf-8').write(json.dumps(d, separators=(',', ':')))
    for b in d['b']:
        g, h, roof, x, z, hw, hd, a = b[:8]
        if hw * hd * 4 < 3000: continue                                    # menos de 30 m²: no se nota de lejos
        if hw < hd: hw, hd, a = hd, hw, a + 1571
        out += struct.pack('<hhhBBBBBx', i16(x - cx * 10), i16(z - cz * 10), i16(g), u8(hw / 2), u8(hd / 2), u8(h), u8((a / 1000) % math.pi / math.pi * 256) % 256, (0 if roof == 0 else 1) | (b[10] << 1)); k += 1
    for g, h, t, q in d['l']:
        if t: continue
        P = [(q[i], q[i + 1]) for i in range(0, 8, 2)]; x = sum(p[0] for p in P) / 4; z = sum(p[1] for p in P) / 4; dx, dz = P[1][0] - P[0][0], P[1][1] - P[0][1]
        L = math.hypot(dx, dz); f = math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]); a = math.atan2(dz, dx)
        out += struct.pack('<hhhBBBBBx', i16(x - cx * 10), i16(z - cz * 10), i16(g), u8(L / 4), u8(f / 4), u8(h), u8(a % math.pi / math.pi * 256) % 256, 1); k += 1
    cnt.append(k)
idx['lejos'] = cnt
if ob is not None: idx['heights'].update(n=nt, modelo=n25, modeloPct=round(100 * n25 / nt, 1)); print('alturas 2.5D: %d de %d (recortadas por reglamento: %d)' % (n25, nt, topes)); idx['attribution'] = idx['attribution'].split('; alturas')[0] + '; alturas estimadas: Google Open Buildings 2.5D Temporal (CC BY 4.0)'
open(os.path.join(D, 'lejos.bin'), 'wb').write(out); json.dump(idx, open(os.path.join(D, 'index.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
print('quitadas por monumentos:', quitadas, '· casas lejanas:', sum(cnt), '%.2f MB' % (len(out) / 1e6))
