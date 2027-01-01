"""Hojas «antes | ahora | foto real» para revisar el 3D. Uso: python scripts/zona3d/comparar.py <antes> <ahora> <carpeta-de-fotos> <salida>
Las fotos no se publican: la salida está en .gitignore. Autor y licencia salen de design-src/fotos-sucre/CREDITOS.md."""
import os, re, sys
from PIL import Image, ImageDraw, ImageFont
A, B, F, O = sys.argv[1:5]; R = os.path.join(os.path.dirname(__file__), '..', '..'); cred = open(os.path.join(R, 'design-src/fotos-sucre/CREDITOS.md'), encoding='utf-8').read().splitlines()
L = [('Plaza 25 de Mayo', 'plaza_arriba', 'plaza_arriba_01'), ('Catedral Metropolitana', 'catedral_lado', 'catedral_torre_01'), ('Casa de la Libertad', 'casa', 'casa-libertad_frente_01'), ('Gobernación', 'gober', 'gobernacion_frente_01'),
     ('San Felipe Neri', 'felipe_arriba', 'san-felipe-neri_arriba_01'), ('San Francisco', 'francisco_torre', 'san-francisco_torre_01'), ('Santo Domingo', 'domingo_c', 'santo-domingo_frente_01'), ('La Recoleta', 'recoleta', 'recoleta_arriba_01'),
     ('Mirador de La Recoleta', 'recoleta_mirador', 'recoleta_mirador_01'), ('San Lázaro', 'lazaro', 'san-lazaro_frente_01'), ('San Miguel', 'miguel', 'san-miguel_frente_01'), ('La Merced', 'merced', 'merced_frente_01'), ('Corte Suprema', 'corte_arriba', 'corte-suprema_frente_01'), ('Teatro Gran Mariscal', 'teatro', 'teatro_lado_01'),
     ('Universidad', 'usfx', 'universidad_frente_01'), ('Parque Bolívar', 'parque', 'parque-bolivar_torre_01'), ('Arco del parque', 'arco', 'parque-bolivar_arco_01'), ('Cementerio General', 'cementerio', 'cementerio_frente_01'),
     ('La Glorieta', 'glorieta_arriba', 'glorieta_frente_01'), ('Calle del centro', 'calle_a', None), ('Mapa de cerca', 'app_cerca', None), ('Vista general', 'app_inicio', None)]
files = {f[:-4]: os.path.join(d, f) for d, _, fs in os.walk(F) for f in fs if f.endswith('.jpg')}
H, font, small = 440, ImageFont.truetype('arial.ttf', 22), ImageFont.truetype('arial.ttf', 15); os.makedirs(O, exist_ok=True)
for i, (t, v, ph) in enumerate(L, 1):
    cells = []
    for lab, p in (('Antes', f'{A}/{v}.jpg'), ('Ahora', f'{B}/{v}.jpg'), ('Foto real', files.get(ph) if ph else None)):
        if not p or not os.path.exists(p):
            if lab != 'Foto real': im = Image.new('RGB', (440, H), '#ddd'); ImageDraw.Draw(im).text((110, 200), 'no existía en el 3D', fill='#444', font=font); cells.append((lab, im))
            continue
        im = Image.open(p).convert('RGB'); im = im.resize((round(im.width * H / im.height), H)); cells.append((lab, im))
    W = sum(c.width + 6 for _, c in cells); S = Image.new('RGB', (W, H + 64), 'white'); d = ImageDraw.Draw(S); x = 0; d.text((8, 4), t, fill='black', font=font)
    for lab, im in cells: S.paste(im, (x, 62)); d.text((x + 8, 36), lab, fill='#555', font=small); x += im.width + 6
    if ph: row = next((l for l in cred if ph in l), ''); d.text((W - cells[-1][1].width + 80, 36), re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', ' · '.join(c.strip() for c in row.strip('| ').split('|')[1:4]))[:90], fill='#555', font=small)
    S.save(f'{O}/{i:02d}-{v}.jpg', quality=88)
print(len(L), 'hojas')
