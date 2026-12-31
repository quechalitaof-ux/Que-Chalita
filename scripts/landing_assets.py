"""Recursos de la landing: calles reales de Sucre (datos abiertos ya descargados en public/data/zona),
corona y manos del isotipo en capas separadas, y fotos libres optimizadas.
Uso: python scripts/landing_assets.py   (Pillow + numpy)
Calles: © OpenStreetMap contributors, Overture Maps (ODbL)."""
import json, glob, heapq, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = 'public/brand/landing'; os.makedirs(OUT, exist_ok=True)
W, H = 1600, 1000                     # lienzo en metros, con la Plaza 25 de Mayo en el centro

# ── Calles ───────────────────────────────────────────────────────────────
segs = []
for f in sorted(glob.glob('public/data/zona/c_*.json')):
    for k, p in json.load(open(f, encoding='utf8'))['r']:
        pts = [(p[i] / 10 + W / 2, p[i + 1] / 10 + H / 2) for i in range(0, len(p), 2)]
        if any(-60 < x < W + 60 and -60 < y < H + 60 for x, y in pts): segs.append((k, pts))

def simplify(pts, tol=2.2):
    if len(pts) < 3: return pts
    (ax, ay), (bx, by) = pts[0], pts[-1]; L = math.hypot(bx - ax, by - ay) or 1
    d = [abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / L for x, y in pts]; i = int(np.argmax(d))
    return simplify(pts[:i + 1], tol)[:-1] + simplify(pts[i:], tol) if d[i] > tol else [pts[0], pts[-1]]

def path(pts):
    q = [(round(x), round(y)) for x, y in pts]; s = f'M{q[0][0]} {q[0][1]}'
    for (a, b), (c, d) in zip(q, q[1:]):
        if (a, b) != (c, d): s += f'l{c - a} {d - b}'.replace(' -', '-')
    return s

kinds = sorted({k for k, _ in segs}); print('clases', {k: sum(1 for a, _ in segs if a == k) for k in kinds})
wide = ''.join(path(simplify(p)) for k, p in segs if k <= 1); thin = ''.join(path(simplify(p)) for k, p in segs if k in (2, 3))

# ── Ruta real hasta la plaza (Dijkstra sobre la red de calles) ───────────
key = lambda p: (round(p[0] / 3), round(p[1] / 3)); G, pos = {}, {}
for k, pts in segs:
    for a, b in zip(pts, pts[1:]):
        A, B = key(a), key(b); pos[A], pos[B] = a, b; d = math.dist(a, b)
        G.setdefault(A, []).append((B, d)); G.setdefault(B, []).append((A, d))
near = lambda x, y: min(pos, key=lambda n: math.dist(pos[n], (x, y)))
def route(a, b):
    D, P, Q = {a: 0}, {}, [(0, a)]
    while Q:
        d, u = heapq.heappop(Q)
        if u == b: break
        if d > D[u]: continue
        for v, w in G[u]:
            if d + w < D.get(v, 1e9): D[v] = d + w; P[v] = u; heapq.heappush(Q, (d + w, v))
    r = [b]
    while r[-1] in P: r.append(P[r[-1]])
    return [pos[n] for n in reversed(r)]
goal = near(W / 2, H / 2); best = []
for s in [(120, 860), (90, 700), (200, 900), (300, 930), (60, 500), (150, 150)]:
    r = route(near(*s), goal)
    if len(r) > len(best) and math.dist(r[0], s) < 60: best = r
print('ruta', len(best), best[0], best[-1])
open('src/landing/streets.js', 'w', encoding='utf8', newline='\n').write(
    '// Generado por scripts/landing_assets.py: calles reales de Sucre alrededor de la Plaza 25 de Mayo.\n'
    '// © OpenStreetMap contributors, Overture Maps Foundation (ODbL). 1 unidad = 1 m.\n'
    f"export const VIEW = '0 0 {W} {H}';\nexport const WIDE = '{wide}';\nexport const THIN = '{thin}';\nexport const ROUTE = '{path(simplify(best, 1))}';\n")
print('streets.js', os.path.getsize('src/landing/streets.js') // 1024, 'KB')

# ── Isotipo en capas (mismo lienzo: superpuestas dan el isotipo original) ──
im = Image.open('public/brand/isotipo.png').convert('RGBA'); a = np.array(im)
solid = Image.fromarray(np.where(a[:, :, 3] > 40, 255, 0).astype('uint8')).copy()
for y in range(20, 330, 6):                        # pinta la corona (y sus piezas sueltas) empezando por arriba
    for x in range(0, 720, 6):
        if solid.getpixel((x, y)) == 255: ImageDraw.floodfill(solid, (x, y), 128)
core = Image.fromarray(np.where(np.array(solid) == 128, 255, 0).astype('uint8'))
rest = np.array(solid) == 255
crown = (np.array(core.filter(ImageFilter.MaxFilter(9))) > 0) & ~rest
for name, m in (('corona', crown), ('manos', ~crown)):
    b = a.copy(); b[:, :, 3] = np.where(m, b[:, :, 3], 0); Image.fromarray(b).save(f'{OUT}/{name}.webp', quality=88)

# ── Fotos ────────────────────────────────────────────────────────────────
f = Image.open('design-src/fotos-sucre/01-plaza-25-de-mayo/plaza_arriba_01.jpg').convert('RGB')
f.resize((1920, 1080), Image.LANCZOS).save(f'{OUT}/sucre-aerea.webp', quality=74); f.resize((960, 540), Image.LANCZOS).save(f'{OUT}/sucre-aerea-m.webp', quality=74)
CATS = {k: f'design-src/fotos-landing/{k}.jpg' for k in ('gastronomia', 'entretenimiento', 'deporte', 'eventos')}
CATS['turismo'] = 'design-src/fotos-sucre/02-catedral-metropolitana/catedral_lado_01.jpg'
for k, src in CATS.items():                        # autores y licencias: docs/CREDITOS-FOTOS.md
    f = Image.open(src).convert('RGB'); f.thumbnail((1280, 1280), Image.LANCZOS); f.save(f'{OUT}/foto-{k}.webp', quality=70)
for n in sorted(os.listdir(OUT)): print(n, os.path.getsize(f'{OUT}/{n}') // 1024, 'KB')
