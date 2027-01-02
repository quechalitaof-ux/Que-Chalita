"""Carrusel «Todo Sucre, en una vuelta»: junta las 15 fotos en una sola imagen (1 petición) de 5 × 3.
Uso: python scripts/carrusel.py   (Pillow). El orden es el de la lista de index.html (#vuelta): 3 por categoría.
Autores y licencias: docs/CREDITOS-FOTOS.md"""
import os
from PIL import Image, ImageEnhance
A, B = 'design-src/fotos-landing/', 'design-src/fotos-sucre/'
# archivo, centro del recorte (x, y de 0 a 1), zoom
F = [(A + 'chorizos.jpg', .5, .5, 1), (A + 'gastronomia.jpg', .5, .5, 1), (A + 'tawa-tawas.jpg', .5, .5, 1),
     (B + '15-teatro-gran-mariscal/teatro_frente_02.jpg', .6, .5, 1), (A + 'cueca.jpg', .5, .55, 1.16), (B + '02-catedral-metropolitana/catedral_noche_01.jpg', .2, .5, 1),
     (B + '07-la-recoleta/recoleta_mirador_02.jpg', .5, .62, 1), (B + '06-san-felipe-neri/san-felipe-neri_arriba_01.jpg', .5, .5, 1), (A + 'cal-orcko.jpg', .5, .8, 1),
     (A + 'deporte.jpg', .5, .5, 1), (B + '07-la-recoleta/recoleta_arriba_01.jpg', .48, .45, 1), (B + '13-parque-bolivar/parque-bolivar_torre_01.jpg', .3, .5, 1),
     (A + 'morenada.jpg', .5, .45, 1), (A + 'eventos.jpg', .5, .5, 1), (A + 'tarabuco.jpg', .7, .5, 1)]
W, H = 480, 736; atlas = Image.new('RGB', (W * 5, H * 3))
for n, (f, cx, cy, z) in enumerate(F):
    im = Image.open(f); im.draft('RGB', (1600, 1600)); im = im.convert('RGB'); w, h = im.size; k = min(w / W, h / H) / z; cw, ch = W * k, H * k
    x = min(max(w * cx - cw / 2, 0), w - cw); y = min(max(h * cy - ch / 2, 0), h - ch)
    atlas.paste(ImageEnhance.Color(im.crop((round(x), round(y), round(x + cw), round(y + ch))).resize((W, H), Image.LANCZOS)).enhance(1.06), (n % 5 * W, n // 5 * H))
atlas.save('public/brand/landing/vuelta.webp', quality=62, method=6); atlas.resize((1280, 1178), Image.LANCZOS).save('public/brand/landing/vuelta-m.webp', quality=72, method=6)
for f in ('vuelta', 'vuelta-m'): print(f, os.path.getsize(f'public/brand/landing/{f}.webp') // 1024, 'KB')
