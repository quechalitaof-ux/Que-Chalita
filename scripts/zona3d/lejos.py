"""Resumen de toda la ciudad para dibujarla de lejos: 12 bytes por casa (caja orientada + techo). Se corre después de build.py y cada vez que cambia hitos.json:
antes de resumir quita de las zonas las casas que pisan un monumento.
lejos.bin = para cada zona de index.json, en orden, sus casas. index.json recibe "lejos": [cantidad por zona].
Registro: x, z (int16, dm desde el centro de la zona) · base (int16, dm) · medio largo, medio fondo (uint8, dm/2) · alto (uint8, dm) · giro (uint8) · color/techo (uint8) · libre."""
import json, math, os, struct
from shapely import prepare
from shapely.geometry import Polygon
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
for name, cx, cz, _ in idx['chunks']:
    f = os.path.join(D, name + '.json'); d = json.load(open(f, encoding='utf-8')); k = 0; n0 = len(d['b']) + len(d['l'])
    if math.hypot(cx, cz) < 5500: d['b'] = [b for b in d['b'] if not pisa(b[9], .25)]; d['l'] = [l for l in d['l'] if not pisa(l[3], .06) and not verde(l[3]) and not (l[2] and CERCA.intersects(Polygon([(l[3][i] / 10, l[3][i + 1] / 10) for i in range(0, 8, 2)])))]
    if len(d['b']) + len(d['l']) < n0: quitadas += n0 - len(d['b']) - len(d['l']); open(f, 'w', encoding='utf-8').write(json.dumps(d, separators=(',', ':')))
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
idx['lejos'] = cnt; open(os.path.join(D, 'lejos.bin'), 'wb').write(out); json.dump(idx, open(os.path.join(D, 'index.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
print('quitadas por monumentos:', quitadas, '· casas lejanas:', sum(cnt), '%.2f MB' % (len(out) / 1e6))
