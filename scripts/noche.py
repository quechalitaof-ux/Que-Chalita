"""
Chalita · variantes NOCTURNAS de las texturas de papel (modo oscuro).
Convierte cada textura clara a un dúo-tono sepia oscuro conservando relieve y alfa.
Genera public/brand/**/<nombre>-noche.webp; tokens.css las usa en [data-theme="dark"].
Uso:  python scripts/noche.py      (requiere Pillow + numpy)
"""
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(ROOT, 'public', 'brand')
SRC = ['colonial/etiqueta-papel', 'colonial/hoja-borde', 'colonial/btn-primary', 'colonial/btn-tertiary',
       'pergamino/pergamino-portrait', 'pergamino/pergamino-landscape']
# luminancia 0..1 → color (cuero oscuro / papel de noche)
STOPS = [(0.0, (7, 5, 4)), (0.45, (22, 17, 12)), (0.8, (36, 29, 21)), (1.0, (47, 38, 27))]

def ramp(l):
    out = np.zeros(l.shape + (3,), np.float32)
    for (a, ca), (b, cb) in zip(STOPS, STOPS[1:]):
        m = (l >= a) & (l <= b)
        t = ((l - a) / (b - a))[m][:, None]
        out[m] = np.array(ca) * (1 - t) + np.array(cb) * t
    return out

for name in SRC:
    im = Image.open(os.path.join(B, name + '.webp')).convert('RGBA')
    a = np.asarray(im).astype(np.float32)
    lum = (0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]) / 255
    lum = np.clip((lum - 0.12) / 0.88, 0, 1) ** 1.25      # más contraste: las grietas y arrugas se leen
    rgb = ramp(lum)
    out = Image.fromarray(np.dstack([rgb, a[..., 3]]).astype(np.uint8), 'RGBA')
    dst = os.path.join(B, name + '-noche.webp')
    out.save(dst, quality=86, method=6)
    print(name, os.path.getsize(dst) // 1024, 'KB')
