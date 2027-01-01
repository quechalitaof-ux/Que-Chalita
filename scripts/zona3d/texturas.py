"""Chalita · texturas del 3D (todas CC0: Poly Haven y ambientCG). Se ejecuta una vez, offline.
Baja color + normal + rugosidad a 1K, y arma dos láminas por calidad en public/brand/textures/:
  color_<n>.webp  = capas apiladas en vertical, color dividido por su promedio (0.5 = neutro): el tono lo pone tokens.css
  relieve_<n>.webp = normal x, normal y (OpenGL) y rugosidad en R, G, B
El navegador las corta en un sampler2DArray. n = 1024 (computadora) o 512 (celular).
Uso: python scripts/zona3d/texturas.py      (requiere pillow, numpy)"""
import concurrent.futures as cf, io, json, os, urllib.request, zipfile
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C = os.path.join(ROOT, '.cache', 'tex1k'); OUT = os.path.join(ROOT, 'public', 'brand', 'textures'); os.makedirs(C, exist_ok=True)
# (id, saturación que se conserva): el orden es el índice de capa en shader.js (T_*)
CAPAS = [('roof_tiles', .8), ('clay_roof_tiles_02', .55), ('ceramic_roof_01', .5), ('white_plaster_02', .6), ('white_plaster_rough_02', .6), ('painted_plaster_wall', .5),
         ('stone_wall_04', .8), ('large_sandstone_blocks', .7), ('cobblestone_floor_001', .8), ('ambientcg:PavingStones131', .8), ('asphalt_02', .5), ('leafy_grass', .4),
         ('dry_ground_01', .8), ('brick_wall_001', .45), ('rough_wood', 1)]
UA = {'User-Agent': 'generic-python-client/1.0'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()

def baja(cid):
    k = cid.split(':')[-1]; dst = [os.path.join(C, f'{k}_{m}.png') for m in ('diff', 'nor', 'rough')]
    if all(map(os.path.exists, dst)): return dst
    if cid.startswith('ambientcg:'):
        z = zipfile.ZipFile(io.BytesIO(get(f'https://ambientcg.com/get?file={k}_1K-JPG.zip')))
        src = [z.read(next(n for n in z.namelist() if n.endswith(s))) for s in ('_Color.jpg', '_NormalGL.jpg', '_Roughness.jpg')]
    else:
        f = json.loads(get(f'https://api.polyhaven.com/files/{k}'))
        pick = lambda *ns: get(next(f[n]['1k']['jpg']['url'] for n in ns if n in f))
        src = [pick('Diffuse', 'diffuse', 'col', 'col_1', 'col_01'), pick('nor_gl'), pick('Rough', 'rough')]
    for b, d in zip(src, dst): Image.open(io.BytesIO(b)).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(d)
    return dst

def main():
    with cf.ThreadPoolExecutor(5) as ex: F = list(ex.map(baja, [c for c, _ in CAPAS]))
    col, rel = [], []
    for (cid, sat), (d, n, r) in zip(CAPAS, F):
        caja = (0, 205, 1024, 916) if cid == 'large_sandstone_blocks' else (0, 0, 1024, 1024)          # sin las molduras de arriba y abajo
        ab = lambda f: Image.open(f).crop(caja).resize((1024, 1024), Image.LANCZOS)
        a = (np.asarray(ab(d), np.float32) / 255) ** 2.2
        m = a.mean((0, 1)); g = a.mean(2, keepdims=True) / m.mean(); q = (a / m) * sat + g * (1 - sat)      # promedio 1 por canal
        col.append((np.clip(q * .5, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))
        nn = np.asarray(ab(n)); rr = np.asarray(ab(r))
        rel.append(np.dstack([nn[..., 0], nn[..., 1], rr[..., 0]]))
    for n in (1024, 512):
        for name, L, q in (('color', col, 72), ('relieve', rel, 74)):
            s = np.concatenate([np.asarray(Image.fromarray(x).resize((n, n), Image.LANCZOS)) for x in L])
            p = os.path.join(OUT, f'{name}_{n}.webp'); Image.fromarray(s).save(p, quality=q, method=6); print(os.path.basename(p), s.shape, os.path.getsize(p) // 1024, 'KB')
main()
