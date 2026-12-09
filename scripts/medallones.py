"""Medallones de categoría: recorta el fondo blanco y exporta WebP.
Uso: python scripts/medallones.py <carpeta_con_5_imagenes_en_orden>  (gastronomia, entretenimiento, turismo, deporte, eventos)"""
import sys, numpy as np
from collections import deque
from PIL import Image, ImageFilter
NAMES = ['gastronomia', 'entretenimiento', 'turismo', 'deporte', 'eventos']

def cutout(im):
    a = np.asarray(im.convert('RGB')).astype(int)
    bg = (a.min(axis=2) > 232)                      # casi blanco
    h, w = bg.shape
    out = np.zeros_like(bg); q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if bg[y, x] and not out[y, x]: out[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if bg[y, x] and not out[y, x]: out[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and bg[ny, nx] and not out[ny, nx]:
                out[ny, nx] = True; q.append((ny, nx))
    alpha = Image.fromarray(((~out) * 255).astype('uint8'))
    alpha = alpha.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))  # quita halo/sombra y suaviza
    r = im.convert('RGBA'); r.putalpha(alpha)
    return r.crop(r.getbbox())

def main(src_files):
    for n, f in zip(NAMES, src_files):
        im = Image.open(f)
        im.convert('RGB').save(f'design-src/colonial/medallon-{n}-a.png')
        c = cutout(im); side = max(c.size)
        sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(c, ((side - c.width) // 2, (side - c.height) // 2))
        sq.resize((256, 256), Image.LANCZOS).save(f'public/brand/colonial/medallon-{n}.webp', quality=88, method=6)
        print(n, 'ok')

if __name__ == '__main__':
    main(sys.argv[1:])
