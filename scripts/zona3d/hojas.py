"""Atlas de follaje para los árboles y jardines: hojas, flores y corteza fotografiadas de Poly Haven (CC0), más palmas y rejas dibujadas aquí.
Entrada: .cache/hojas (se bajan de api.polyhaven.com). Salida: public/brand/textures/follaje_{1024,512}.webp y corteza.webp."""
import math, os, random
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); H = os.path.join(R, '.cache', 'hojas'); OUT = os.path.join(R, 'public', 'brand', 'textures'); random.seed(5)
def foto(n): return Image.open(os.path.join(H, n)).convert('RGB')
def sobre_negro(im, caja, u=26):                                    # recorta una hoja fotografiada sobre fondo negro
    c = im.crop(caja); a = np.asarray(c).astype(int).max(2); al = Image.fromarray(((a - u) * 9).clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)); c = c.convert('RGBA'); c.putalpha(al); return c.crop(al.point(lambda v: 255 if v > 90 else 0).getbbox())
def pon(L, im, x, y, largo, ang, luz=1.0, sat=1.0):
    k = largo / max(im.size); q = im.resize((max(2, round(im.width * k)), max(2, round(im.height * k))), Image.LANCZOS); r, g, b, a = q.split(); f = lambda c, s: c.point(lambda v: min(255, int(v * luz * s))); q = Image.merge('RGBA', (f(r, sat), f(g, 1), f(b, sat), a)).rotate(ang, expand=True, resample=Image.BICUBIC); L.alpha_composite(q, (max(0, min(L.width - q.width, round(x - q.width / 2))), max(0, min(L.height - q.height, round(y - q.height / 2)))))
jac = foto('jacaranda_tree__jacaranda_tree_leaves_diff_1k.jpg'); fr = [sobre_negro(jac, b) for b in ((160, 20, 1020, 490), (0, 330, 440, 700), (250, 600, 1024, 1010))]
luc = foto('searsia_lucida__searsia_lucida_diff_1k.jpg'); hj = [sobre_negro(luc, b) for b in ((40, 70, 185, 190), (225, 70, 345, 170), (510, 25, 600, 205), (285, 140, 460, 250), (30, 205, 180, 400), (180, 235, 330, 400), (365, 225, 520, 395))]
gaz = foto('flower_gazania__flower_gazania_diff_1k.jpg'); fl = [sobre_negro(gaz, (15, 720, 345, 1024), 40), sobre_negro(gaz, (395, 790, 650, 1024), 40)]; gh = [sobre_negro(gaz, (280, 590, 760, 750)), sobre_negro(gaz, (610, 130, 930, 330))]
gr = foto('grass_medium_01__grass_medium_01_diff_1k.jpg'); mat = [sobre_negro(gr, b, 18) for b in ((690, 815, 930, 950), (925, 815, 1024, 915), (700, 950, 930, 1024))]
S = 1024; A = Image.new('RGBA', (S, S))
# 1) ramillete de hoja compuesta (molle, tipa, jacarandá): de atrás hacia adelante, cada vez más claro
c = Image.new('RGBA', (512, 512))
for i in range(58):
    t = i / 58; a = random.random() * 6.283; d = random.random() ** .42 * 196; pon(c, fr[i % 3], 256 + math.cos(a) * d, 256 + math.sin(a) * d, 88 + random.random() * 48, random.random() * 360, .5 + .62 * t)
A.paste(c, (0, 0))
# 2) ramillete de hoja ancha y brillante (ligustro podado)
c = Image.new('RGBA', (512, 512))
for i in range(330):
    t = i / 330; a = random.random() * 6.283; d = math.sqrt(random.random()) * 205; pon(c, hj[i % 7], 256 + math.cos(a) * d, 256 + math.sin(a) * d, 50 + random.random() * 24, random.random() * 360, .42 + .62 * t)
A.paste(c, (512, 0))
# 3) palma pinnada (canaria), de la base (izquierda) a la punta
k = 2; c = Image.new('RGBA', (512 * k, 256 * k)); d = ImageDraw.Draw(c)
for i in range(92):
    t = i / 92; x = (16 + t * 470) * k
    for s in (-1, 1):
        L = (112 * math.sin(min(1, t * 1.05 + .16) * math.pi) ** .5 + 8) * k; v = random.randint(105, 190); w = (5.2 + 2 * random.random()) * k; dx = (34 + 30 * t) * k; y1 = 128 * k + s * L
        d.polygon([(x - w * .5, 128 * k), (x + w * .5, 128 * k), (x + dx * .6 + w * .55, 128 * k + (y1 - 128 * k) * .55), (x + dx, y1), (x + dx * .6 - w * .45, 128 * k + (y1 - 128 * k) * .55)], fill=(int(v * .72), v, int(v * .42), 255))
d.line([(4, 128 * k), (500 * k, 128 * k)], fill=(176, 168, 104, 255), width=4 * k); A.paste(c.resize((512, 256), Image.LANCZOS), (0, 512))
# 4) hoja en abanico (palmera alta)
c = Image.new('RGBA', (1024, 1024)); d = ImageDraw.Draw(c)
for i in range(38):
    a = math.radians(-162 + i * (324 / 37)) - math.pi / 2 + math.pi; L = 440 - 60 * abs(i - 18.5) / 18.5 + random.random() * 30; v = random.randint(120, 200); ex, ey = 512 + math.cos(a - math.pi / 2) * L, 560 + math.sin(a - math.pi / 2) * L; nx, ny = -math.sin(a - math.pi / 2), math.cos(a - math.pi / 2); mx, my = 512 + (ex - 512) * .55, 560 + (ey - 560) * .55
    d.polygon([(512, 560), (mx + nx * 20, my + ny * 20), (ex, ey), (mx - nx * 20, my - ny * 20)], fill=(int(v * .78), v, int(v * .48), 255)); d.line([(512, 560), (ex, ey)], fill=(int(v * .55), int(v * .72), int(v * .3), 255), width=5)
d.line([(512, 560), (512, 1020)], fill=(150, 140, 80, 255), width=14); A.paste(c.resize((256, 256), Image.LANCZOS), (512, 512))
# 5) mata de flores naranjas y amarillas
c = Image.new('RGBA', (256, 256))
for i in range(34): pon(c, gh[i % 2], 30 + random.random() * 196, 150 + random.random() * 70, 62, random.random() * 360, .6 + i / 60)
for i in range(17): pon(c, fl[i % 2], 24 + (i * 47) % 208, 36 + random.random() * 120, 40 + random.random() * 14, random.random() * 360, 1.1, 1.05)
A.paste(c, (768, 512))
# 6) mata de pasto
c = Image.new('RGBA', (1024, 512)); d = ImageDraw.Draw(c)
for i in range(150): x = 40 + random.random() * 944; L = 200 + random.random() * 270; b = (random.random() - .5) * 190; v = random.randint(95, 185); d.polygon([(x - 7, 512), (x + 7, 512), (x + b * .4 + 5, 512 - L * .6), (x + b, 512 - L), (x + b * .4 - 5, 512 - L * .6)], fill=(int(v * .74), v, int(v * .36), 255))
c = c.resize((256, 128), Image.LANCZOS)
A.paste(c, (512, 896))
# 7) reja negra de hierro con volutas y puntas doradas (un módulo de 1,2 m, se repite a lo largo)
k = 4; c = Image.new('RGBA', (256 * k, 128 * k)); d = ImageDraw.Draw(c); N, O = (24, 25, 27, 255), (176, 136, 58, 255); w = 5 * k
def arco(x0, y0, x1, y1, a, b): d.arc([x0 * k, y0 * k, x1 * k, y1 * k], a, b, fill=N, width=w)
d.rectangle([0, 104 * k, 256 * k, 109 * k], fill=N); d.rectangle([0, 46 * k, 256 * k, 50 * k], fill=N)
for i in range(4):
    x = i * 64
    for o in (8, 40): d.rectangle([(x + o) * k, 18 * k, (x + o + 5) * k, 128 * k], fill=N); d.polygon([((x + o - 4) * k, 20 * k), ((x + o + 2.5) * k, 3 * k), ((x + o + 9) * k, 20 * k)], fill=O if o == 8 else N)
    arco(x + 8, 30, x + 44, 66, 180, 360); arco(x + 13, 62, x + 27, 78, 0, 330); arco(x + 26, 62, x + 40, 78, 210, 540); arco(x + 13, 82, x + 40, 104, 0, 180)
A.paste(c.resize((256, 128), Image.LANCZOS), (768, 768))
# 8) hoja de arbusto/seto: recorte opaco y tupido para bordes podados
c = Image.new('RGBA', (256, 128), (34, 46, 22, 255))
for i in range(300): pon(c, hj[i % 7], random.random() * 256, random.random() * 128, 26 + random.random() * 10, random.random() * 360, .5 + .6 * i / 300)
c.putalpha(255); A.paste(c, (768, 896))
# sangrado: el color de las hojas se extiende bajo lo transparente para que no salgan bordes negros a lo lejos
a = A.split()[3]; rgb = A.convert('RGB'); base = Image.composite(rgb, Image.new('RGB', (S, S), (0, 0, 0)), a); m = a
for r in (2, 4, 8, 16, 32):
    b, bm = base.filter(ImageFilter.BoxBlur(r)), m.filter(ImageFilter.BoxBlur(r)); nb, nm = np.asarray(b).astype(float), np.asarray(bm).astype(float)[..., None] / 255; q = Image.fromarray(np.where(nm > .004, nb / np.maximum(nm, .004), 0).clip(0, 255).astype('uint8')); rgb = Image.composite(rgb, q, m.point(lambda v: 255 if v > 200 else 0)) if r == 2 else Image.composite(rgb, q, lleno); lleno = bm.point(lambda v: 255 if v > 2 else 0) if r == 2 else ImageChops.lighter(lleno, bm.point(lambda v: 255 if v > 2 else 0))
A = Image.merge('RGBA', (*rgb.split(), a))
for n, qk in ((1024, 82), (512, 80)): p = os.path.join(OUT, f'follaje_{n}.webp'); A.resize((n, n), Image.LANCZOS).save(p, quality=qk, alpha_quality=90, exact=True, method=6); print(p, os.path.getsize(p) // 1024, 'KB')
b = foto('jacaranda_tree__jacaranda_tree_branches_diff_1k.jpg').resize((512, 512), Image.LANCZOS); p = os.path.join(OUT, 'corteza.webp'); b.save(p, quality=78, method=6); print(p, os.path.getsize(p) // 1024, 'KB')
v = Image.new('RGBA', (S, S), (120, 150, 210, 255)); v.alpha_composite(A); v.convert('RGB').save(os.path.join(R, '.cache', 'hojas', 'atlas.jpg'), quality=88)
