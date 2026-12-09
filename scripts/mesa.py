"""
Chalita · textura de la mesa del mapa colonial (madera de café oscuro con veta y juntas visibles, discreta junto al pergamino, hecha por código).
Genera public/brand/pergamino/mesa.webp (tablones verticales con veta, juntas, vigas y viñeta).
Colores base = tinta de marca (#1C1C1C) con un tinte del rojo Chalita (#A70200) muy oscurecido.

Uso:  python scripts/mesa.py      (requiere Pillow + numpy)
"""
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'brand', 'pergamino', 'mesa.webp')
W, H = 1400, 1800
rng = np.random.default_rng(1825)          # 1825: fundación de la República (semilla fija = resultado reproducible)


def stretched(h, w, ky, kx):
    """Ruido alargado: se genera en baja resolución y se amplía (veta vertical si ky >> kx)."""
    a = rng.random((max(h // ky, 2), max(w // kx, 2))).astype(np.float32)
    return np.array(Image.fromarray((a * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255


grain = 0.45 * stretched(H, W, 90, 3) + 0.30 * stretched(H, W, 40, 2) + 0.15 * stretched(H, W, 14, 1) + 0.10 * stretched(H, W, 6, 1)
grain = (grain - grain.min()) / (grain.max() - grain.min())

# tablones
PW = 230
x = np.arange(W)[None, :].repeat(H, 0)
pid = x // PW
tone = rng.uniform(-0.09, 0.09, pid.max() + 1)[pid]
shift = rng.uniform(0, 1, pid.max() + 1)[pid]
seam = np.minimum(x % PW, PW - (x % PW)).astype(np.float32)
dark = np.clip(1 - seam / 3.2, 0, 1)                     # junta oscura
hi = np.clip(1 - np.abs((x % PW) - 5) / 2.2, 0, 1) * 0.5  # filo de luz junto a la junta

# nudos suaves
yy = np.arange(H)[:, None].astype(np.float32)
xx = np.arange(W)[None, :].astype(np.float32)
knots = np.zeros((H, W), np.float32)
for _ in range(9):
    cx, cy, r = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(28, 60)
    d2 = ((xx - cx) / 0.55) ** 2 + (yy - cy) ** 2
    knots += np.exp(-d2 / (2 * r * r)) * rng.uniform(0.25, 0.5)

v = np.clip((grain * 0.85 + shift * 0.15 + tone + knots * 0.35 - 0.5) * 1.5 + 0.5, 0, 1)      # +contraste: la veta se lee

# rampa de color: tinta -> madera muy oscura con tinte rojo de marca
c0 = np.array([46, 28, 18], np.float32)        # café oscuro (poro)
c1 = np.array([84, 53, 35], np.float32)         # café medio
c2 = np.array([132, 90, 62], np.float32)        # veta clara (se ve el detalle)
t = v[..., None]
col = np.where(t < 0.5, c0 + (c1 - c0) * (t / 0.5), c1 + (c2 - c1) * ((t - 0.5) / 0.5))
col = col * (1 - dark[..., None] * 0.6) + hi[..., None] * 16       # juntas marcadas

# viñeta: el centro recibe más luz (la lámpara sobre la mesa)
vx, vy = (xx / W - 0.5) * 2, (yy / H - 0.5) * 2
vig = np.clip(1 - 0.3 * (vx ** 2 * 0.9 + vy ** 2 * 0.7), 0.62, 1)
col = col * vig[..., None]

Image.fromarray(np.clip(col, 0, 255).astype(np.uint8), 'RGB').save(OUT, quality=80, method=6)
print('mesa.webp', os.path.getsize(OUT) // 1024, 'KB')
