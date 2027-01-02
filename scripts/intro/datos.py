"""Intro de la landing, paso 1: edificios, árboles y pergamino con las calles reales, listos para Blender.
Uso: python scripts/intro/datos.py CARPETA_DE_TRABAJO   (Pillow + numpy)
Datos: public/data/zona (© OpenStreetMap contributors, Overture Maps; ODbL)."""
import glob, json, math, re, sys
import numpy as np
from PIL import Image, ImageDraw
OUT = sys.argv[1]
PW, PH = 1120, 840                                   # el pergamino mide 1120 × 840 m, con la plaza en el centro
inside = lambda x, z: (x / 455) ** 2 + (z / 320) ** 2 < 1

B, T = [], []
for f in sorted(glob.glob('public/data/zona/c_*.json')):
    d = json.load(open(f, encoding='utf8'))
    for b in d['b']:
        p = np.array(b[9], float).reshape(-1, 2) / 10
        if not inside(*p.mean(0)): continue
        best = None                                  # rectángulo mínimo: sirve para el techo a cuatro aguas
        for e in np.roll(p, -1, 0) - p:
            a = math.atan2(e[1], e[0]); c, s = math.cos(a), math.sin(a); q = p @ np.array([[c, -s], [s, c]])
            lo, hi = q.min(0), q.max(0); A = np.prod(hi - lo)
            if best is None or A < best[0]: m = (lo + hi) / 2; best = (A, [m[0] * c - m[1] * s, m[0] * s + m[1] * c], ((hi - lo) / 2).tolist(), a)
        B.append({'p': p.round(2).tolist(), 'h': b[1] / 10, 'roof': b[2], 'c': best[1], 'e': best[2], 'a': best[3]})
    t = np.array(d['t'], float).reshape(-1, 2) / 10
    T += [q.tolist() for q in t if inside(*q)]
js = open('src/landing/streets.js', encoding='utf8').read()
def poly(name):
    out = []
    for m in re.findall(r'M[^M]+', re.search(name + r" = '([^']+)'", js)[1]):
        n = [float(v) for v in re.findall(r'-?\d+', m)]; q = np.array(n).reshape(-1, 2).cumsum(0) - [800, 500]; out.append(q.tolist())
    return out
json.dump({'b': B, 't': T, 'route': poly('ROUTE')[0]}, open(f'{OUT}/escena.json', 'w'))
print(len(B), 'edificios', len(T), 'árboles')

S = 2; W, H = 1536 * S, 1152 * S; im = Image.open('public/brand/pergamino/pergamino-landscape.webp').convert('RGBA').resize((W, H), Image.LANCZOS)
ink = Image.new('RGBA', (W, H)); g = ImageDraw.Draw(ink); k = W / PW
def draw(lines, w, col):
    for q in lines:
        q = [((x + PW / 2) * k, (y + PH / 2) * k) for x, y in q]; g.line(q, fill=col, width=round(w * k), joint='curve')
        for x, y in (q[0], q[-1]): r = w * k / 2; g.ellipse((x - r, y - r, x + r, y + r), fill=col)
thin, wide = poly('THIN'), poly('WIDE')
draw(thin, 8, (120, 84, 48, 255)); draw(wide, 13, (120, 84, 48, 255)); draw(thin, 6.4, (246, 234, 206, 255)); draw(wide, 11, (246, 234, 206, 255))
m = np.array(im); i = np.array(ink).astype(float); y, x = np.mgrid[0:H, 0:W]
fade = np.clip((1.0 - ((x / W - .5) / .455) ** 4 - ((y / H - .5) / .44) ** 4) * 2.2, 0, 1)      # las calles se pierden antes del borde quemado
a = (i[..., 3] / 255 * fade * .82)[..., None]; m[..., :3] = m[..., :3] * (1 - a) + i[..., :3] * a
Image.fromarray(m).save(f'{OUT}/papel.png'); Image.open('public/brand/pergamino/mesa.webp').convert('RGB').save(f'{OUT}/mesa.png')
