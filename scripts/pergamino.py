"""
Chalita · prepara el pergamino del mapa colonial a partir de las imágenes de origen (design-src/pergamino/).
Genera en public/brand/pergamino/:
  pergamino-<modo>.webp   papel con alfa + sombra suave horneada (el color de la mesa lo pone el CSS: --stage-surface)
  mapmask-<modo>.webp     máscara alfa (media resolución): zona interior donde se ve el mapa vivo, con borde difuso

Uso:  python scripts/pergamino.py        (requiere Pillow + numpy)
Las medidas están pensadas en px de la imagen; el CSS estira imagen y máscara al 100 % de la misma caja, así que
siempre quedan alineadas. Para cambiar el papel: reemplaza los orígenes y vuelve a ejecutar.
"""
import math, os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, 'design-src', 'pergamino'), os.path.join(ROOT, 'public', 'brand', 'pergamino')
os.makedirs(OUT, exist_ok=True)

# modo: (origen, proporción destino ancho/alto, inset del mapa px, difuminado px)
MODES = {
    'portrait':  ('origen-movil.webp',      9 / 19.5, 22, 11),   # móvil: pantalla alta
    'landscape': ('origen-escritorio.webp', 4 / 3,    22, 11),   # escritorio: caja a la derecha del panel
}
KEEP = 0.15          # los bordes (arriba/abajo) no se estiran: solo el centro, que es calmo


def stretch_middle(img, ratio):
    """Lleva la imagen a la proporción `ratio` estirando solo la franja central (los bordes irregulares se conservan)."""
    w, h = img.size
    h1 = round(w / ratio)
    if h1 == h:
        return img
    t = round(h * KEEP)
    top, mid, bot = img.crop((0, 0, w, t)), img.crop((0, t, w, h - t)), img.crop((0, h - t, w, h))
    mid = mid.resize((w, h1 - 2 * t), Image.LANCZOS)
    out = Image.new('RGBA', (w, h1))
    out.paste(top, (0, 0)); out.paste(mid, (0, t)); out.paste(bot, (0, h1 - t))
    return out


def phi(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


for mode, (fname, ratio, inset, feather) in MODES.items():
    img = Image.open(os.path.join(SRC, fname)).convert('RGBA')
    img = stretch_middle(img, ratio)
    arr = np.array(img).astype(np.float32)
    w, h = img.size

    # papel totalmente opaco por dentro (el origen trae ~99 %); el borde conserva su suavidad
    a = np.clip(arr[..., 3] / 250.0, 0, 1)
    rgb = arr[..., :3]

    # sombra suave horneada, como alfa negro (funciona sobre cualquier color de mesa)
    A8 = Image.fromarray((a * 255).astype(np.uint8), 'L')
    sh = A8.transform(A8.size, Image.AFFINE, (1, 0, 0, 0, 1, -0.006 * w)).filter(ImageFilter.GaussianBlur(0.011 * w))
    sh = np.array(sh).astype(np.float32) / 255 * 0.42
    oa = a + sh * (1 - a)
    orgb = rgb * (a / np.maximum(oa, 1e-4))[..., None]
    out = np.dstack([np.clip(orgb, 0, 255), np.clip(oa * 255, 0, 255)]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(os.path.join(OUT, f'pergamino-{mode}.webp'), quality=82, alpha_quality=92, method=6)

    # máscara del mapa: papel erosionado `inset` px (aprox. con desenfoque + umbral) y borde difuso
    sigma = inset / 1.4
    binary = Image.fromarray(((a > 0.5) * 255).astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(sigma))
    b = np.array(binary).astype(np.float32) / 255
    lo, hi = phi((inset - feather) / sigma), phi((inset + feather) / sigma)
    m = smooth(lo, hi, b)
    mk = np.zeros((h, w, 4), np.uint8)
    mk[..., 3] = (m * 255).astype(np.uint8)
    Image.fromarray(mk, 'RGBA').resize((w // 2, h // 2), Image.LANCZOS).save(os.path.join(OUT, f'mapmask-{mode}.webp'), quality=92, alpha_quality=95, method=6)
    print(f'{mode}: {w}x{h}')
