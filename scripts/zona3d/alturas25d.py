"""Alturas de edificio desde Google Open Buildings 2.5D Temporal (2023, CC BY 4.0), sin cuenta: el depósito es público.
Baja solo la ventana de Sucre (bandas altura y presencia) a 2 m por píxel. Son estimaciones de un modelo con imágenes Sentinel-2
(error medio publicado: 1,5 m), no mediciones. Guarda .cache/ob25/alturas.npz; build.py las usa si existe."""
import json, math, os, urllib.request
import numpy as np, rasterio
from rasterio.enums import Resampling
from rasterio.warp import transform
from rasterio.windows import Window
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MERGE_CONSECUTIVE_RANGES='YES', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', GDAL_NUM_THREADS='4')
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); D = os.path.join(ROOT, '.cache', 'ob25'); os.makedirs(D, exist_ok=True)
URL = 'https://storage.googleapis.com/open-buildings-temporal-data/v1/'; EP = 'EPSG:32720'; LAT, LON = -19.0478, -65.2596; PX = 2.0; R = int(os.environ.get('RADIO', 6300))
(cx,), (cy,) = transform('EPSG:4326', EP, [LON], [LAT]); N = int(2 * R / PX); X0, Y1 = cx - R, cy + R
H = np.full((N, N), np.nan, np.float32); P = np.full((N, N), np.nan, np.float32)
for c in ('93', '95'):
    f = os.path.join(D, c + '.json')
    if not os.path.exists(f): urllib.request.urlretrieve(f'{URL}manifests/{c}_EPSG_32720_2023_06_30.json', f)
    m = json.load(open(f)); base = m['uriPrefix'].split('/v1/')[-1]
    for s in m['tilesets'][0]['sources']:
        t, d = s['affineTransform'], s['dimensions']; x0, y1, x1, y0 = t['translateX'], t['translateY'], t['translateX'] + d['width'] * .5, t['translateY'] - d['height'] * .5
        ax, bx, ay, by = max(x0, X0), min(x1, X0 + 2 * R), max(y0, Y1 - 2 * R), min(y1, Y1)
        if ax >= bx or ay >= by: continue
        c0, c1, r0, r1 = [int(round(v)) for v in ((ax - X0) / PX, (bx - X0) / PX, (Y1 - by) / PX, (Y1 - ay) / PX)]
        if c1 <= c0 or r1 <= r0: continue
        with rasterio.open('/vsicurl/' + URL + base.replace('v1/', '') + s['uris'][0]) as ds:
            print(c, s['uris'][0], ds.count, ds.dtypes[0], 'vistas', ds.overviews(1)[:4], (r1 - r0, c1 - c0), flush=True)
            a = ds.read([2, 3], window=Window((ax - x0) / .5, (y1 - by) / .5, (bx - ax) / .5, (by - ay) / .5), out_shape=(2, r1 - r0, c1 - c0), resampling=Resampling.average, masked=True).astype(np.float32).filled(np.nan)
        for G, b in ((H, a[0]), (P, a[1])): q = G[r0:r1, c0:c1]; np.copyto(q, b[:q.shape[0], :q.shape[1]], where=np.isnan(q))
ok = ~np.isnan(H); print('cobertura %.1f %%' % (100 * ok.mean())); e = ok & (P > .5); print('con edificio', int(e.sum()), 'alturas p10/50/90/99', np.percentile(H[e], [10, 50, 90, 99]) if e.any() else '-')
if R > 5000: np.savez_compressed(os.path.join(D, 'alturas.npz'), h=np.nan_to_num(H).astype(np.float16), p=(np.nan_to_num(P) * 255).clip(0, 255).astype(np.uint8), x0=X0, y1=Y1, px=PX)
