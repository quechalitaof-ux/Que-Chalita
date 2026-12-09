"""Chalita · procesa los assets coloniales de design-src/colonial/ → public/brand/colonial/ (WebP).
  · papeles: se vuelven tileable (mezcla con la imagen desplazada) y se reducen a 512 px
  · lacre / sello postal: se quita el fondo blanco (relleno desde los bordes) → PNG/WebP con alfa
  · líneas (skyline, reja, balcón): el negro pasa a ALFA, así el color lo pone el CSS (mask-image + --text)
Uso: python scripts/assets.py   (Pillow + numpy)"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

SRC = Path(__file__).resolve().parent.parent / 'design-src' / 'colonial'
OUT = Path(__file__).resolve().parent.parent / 'public' / 'brand' / 'colonial'
OUT.mkdir(parents=True, exist_ok=True)


def load(name):
    return Image.open(SRC / f'{name}.webp').convert('RGB')


def tileable(img, size=512):
    a = np.asarray(img.resize((size * 2, size * 2), Image.LANCZOS), dtype=np.float32)
    h, w = a.shape[:2]
    sh = np.roll(a, (h // 2, w // 2), axis=(0, 1))
    y, x = np.linspace(0, 1, h)[:, None], np.linspace(0, 1, w)[None, :]
    m = (np.sin(np.pi * x) * np.sin(np.pi * y))[..., None] ** 0.6
    out = a * m + sh * (1 - m)
    out = out[h // 4: h // 4 + size, w // 4: w // 4 + size]           # recorte central: ya sin costura visible
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def cutout(img, thr=238, feather=1.2):
    """Quita el fondo casi blanco conectado con el borde (no toca brillos del interior)."""
    a = np.asarray(img)
    near = a.min(axis=2) >= thr
    bg = np.zeros_like(near)                                            # fondo = casi blanco conectado con el borde
    bg[0, :], bg[-1, :], bg[:, 0], bg[:, -1] = near[0, :], near[-1, :], near[:, 0], near[:, -1]
    while True:
        n = bg.copy()
        n[1:] |= bg[:-1]; n[:-1] |= bg[1:]; n[:, 1:] |= bg[:, :-1]; n[:, :-1] |= bg[:, 1:]
        n &= near
        if (n == bg).all(): break
        bg = n
    alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(feather))
    out = img.convert('RGBA'); out.putalpha(alpha)
    return out.crop(out.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())


def line_art(img, width, ink=(28, 28, 28)):
    """Líneas negras sobre blanco → tinta con alfa (recolorable con CSS mask)."""
    g = np.asarray(img.convert('L'), dtype=np.float32) / 255
    alpha = np.clip((1 - g) * 1.25, 0, 1)
    alpha = np.clip((alpha - 0.06) / 0.94, 0, 1)
    rgba = np.zeros(g.shape + (4,), np.uint8); rgba[..., :3] = ink; rgba[..., 3] = (alpha * 255).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def fit(img, size):
    img = img.copy(); img.thumbnail((size, size), Image.LANCZOS); return img


def save(img, name, q=82):
    p = OUT / f'{name}.webp'; img.save(p, 'WEBP', quality=q, method=6)
    print(f'{name:18s} {img.size}  {p.stat().st_size / 1024:.0f} KB')


def retint(rgba, target):
    """Conserva el grano del papel pero lo lleva al tono del panel (--paper), para que no se note el empalme."""
    a = np.asarray(rgba, dtype=np.float32)
    lum = (a[..., :3] @ np.array([.299, .587, .114], np.float32)) / 255
    k = lum / lum[a[..., 3] > 200].mean()
    rgb = np.clip(np.array(target, np.float32) * k[..., None], 0, 255)
    out = np.dstack([rgb, a[..., 3]]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def edge_strip(img, band=150, height=64, target=(251, 247, 236)):
    """Borde superior de papel rasgado: recorta la franja del borde, la tiñe y la espeja para repetirla sin costura."""
    c = retint(cutout(img, 244, 0.8), target)
    a = np.asarray(c.getchannel('A'))
    cols = np.where(a[:, 60:-60].max(axis=0) > 0)[0]
    top = int(np.argmax(a[:, 60:-60].max(axis=1) > 128))
    strip = c.crop((60, max(0, top - 2), c.width - 60, top + band))
    both = Image.new('RGBA', (strip.width * 2, strip.height)); both.paste(strip, (0, 0)); both.paste(strip.transpose(Image.FLIP_LEFT_RIGHT), (strip.width, 0))
    return both.resize((round(both.width * height / both.height), height), Image.LANCZOS)


if __name__ == '__main__':
    save(tileable(load('papel-algodon')), 'papel-algodon', 78)
    save(tileable(load('papel-envejecido')), 'papel-envejecido', 78)
    save(fit(cutout(load('lacre-base')), 384), 'lacre-base', 88)
    save(fit(cutout(load('sello-postal'), 244), 384), 'sello-postal', 88)
    save(line_art(load('skyline-sucre'), 1400), 'skyline-sucre', 85)
    save(line_art(load('reja-patron'), 1200), 'reja-patron', 85)
    save(line_art(load('balcon-sucre'), 700), 'balcon-sucre', 85)
    save(edge_strip(load('hoja-borde')), 'hoja-borde', 85)
    lab = retint(cutout(load('etiqueta-papel'), 244, 0.8), (253, 249, 238))
    save(lab.resize((900, round(lab.height * 900 / lab.width)), Image.LANCZOS), 'etiqueta-papel', 85)
