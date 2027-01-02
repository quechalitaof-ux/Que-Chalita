import * as THREE from 'three';
import { pedir } from './datos.js';

/* Follaje (atlas de hojas, flores y reja; scripts/zona3d/hojas.py) y esculturas de la plaza (scripts/zona3d/esculturas.py).
   Celular: atlas de 512 px y esculturas de menos caras. Si algo no llega, el 3D se arma igual (`esc` queda vacío). */
const px = (r, g, b, a) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
export const arte = { hojas: { value: px(110, 125, 70, 255) }, corteza: { value: px(90, 75, 60, 255) }, esc: {} };

async function textura(url, repite) {
  const r = await pedir(url);
  const bmp = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = new THREE.Texture(bmp);
  t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; if (repite) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}
async function esculturas(l) {
  const [meta, bin] = await Promise.all([pedir('/data/zona/esculturas.json').then((r) => r.json()), pedir(`/data/zona/esculturas_${l}.bin`).then((r) => r.arrayBuffer())]);
  for (const [k, { e, v, t, o }] of Object.entries(meta[l])) arte.esc[k] = { e: e / 32767, p: new Int16Array(bin, o, v * 3), f: new Uint16Array(bin, o + v * 6, t * 3), n: new Int8Array(bin, o + v * 6 + t * 6, v * 3) };
}
let pedido = null;
export function cargarArte(low) {
  return (pedido ||= Promise.allSettled([textura(`/brand/textures/follaje_${low ? 512 : 1024}.webp`).then((t) => { arte.hojas.value = t; }), textura('/brand/textures/corteza.webp', true).then((t) => { arte.corteza.value = t; }), esculturas(low ? 1 : 0)])
    .then((r) => { if (r.some((x) => x.status === 'rejected')) { pedido = null; console.warn('3D: faltó parte del arte', r.find((x) => x.status === 'rejected').reason); } }));
}
/** Pone una escultura en un marco: k = escala, giro en radianes. Devuelve false si no está cargada. */
export function escultura(F, nombre, u, y, d, k, col, mat, giro = 0) {
  const s = arte.esc[nombre]; if (!s) return false; const { B } = F, c = Math.cos(giro), q = Math.sin(giro), e = s.e * k; B.set({ m: mat });
  const P = (i) => { const x = s.p[i * 3] * e, z = s.p[i * 3 + 2] * e; return F.p(u + x * c + z * q, y + s.p[i * 3 + 1] * e, d + z * c - x * q); }, N = (i) => { const x = s.n[i * 3] / 127, z = s.n[i * 3 + 2] / 127; return F.dir(x * c + z * q, s.n[i * 3 + 1] / 127, z * c - x * q); };
  for (let i = 0; i < s.f.length; i += 3) { const [a, b, g] = [s.f[i], s.f[i + 1], s.f[i + 2]]; B.triN(P(a), P(b), P(g), N(a), N(b), N(g), col); } return true;
}
