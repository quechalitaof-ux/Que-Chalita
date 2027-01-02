import * as THREE from 'three';
import { pedir } from './datos.js';

/* Materiales CC0 (Poly Haven y ambientCG; lista en scripts/zona3d/texturas.py) en dos láminas: color y relieve
   (normal x, normal y, rugosidad). Se cortan en un sampler2DArray: una sola unidad de textura por lámina.
   Computadora: 1K (5,7 MB). Celular: 512 px (1,3 MB). Se piden después del primer dibujo. */

export const LAYERS = 15;
const blank = (rgba) => { const d = new Uint8Array(4 * LAYERS); for (let i = 0; i < LAYERS; i++) d.set(rgba, i * 4); const t = new THREE.DataArrayTexture(d, 1, 1, LAYERS); t.needsUpdate = true; return t; };
export const sceneTextures = { uCol: { value: blank([188, 188, 188, 255]) }, uRel: { value: blank([128, 128, 200, 255]) } };

let started = null;
async function sheet(url, n) {
  const bmp = await createImageBitmap(await (await pedir(url)).blob(), { colorSpaceConversion: 'none' });
  const cv = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width: n, height: n }) : new OffscreenCanvas(n, n), g = cv.getContext('2d', { willReadFrequently: true }), data = new Uint8Array(n * n * 4 * LAYERS);
  for (let i = 0; i < LAYERS; i++) { g.drawImage(bmp, 0, i * n, n, n, 0, 0, n, n); data.set(g.getImageData(0, 0, n, n).data, i * n * n * 4); await new Promise((r) => setTimeout(r)); }
  bmp.close?.();
  const t = new THREE.DataArrayTexture(data, n, n, LAYERS);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  t.onUpdate = () => { t.image.data = null; };                                  // ya está en la GPU: suelta la copia en memoria
  return t;
}
/** Carga una sola vez por sesión. `low` = celular o equipo modesto. */
export function loadSceneTextures(low) {
  return (started ||= (async () => {
    const n = low ? 512 : 1024;
    const [c, r] = await Promise.all([sheet(`/brand/textures/color_${n}.webp`, n), sheet(`/brand/textures/relieve_${n}.webp`, n)]);
    c.anisotropy = low ? 2 : 6; r.anisotropy = low ? 1 : 4; sceneTextures.uCol.value = c; sceneTextures.uRel.value = r;
  })().catch(() => {}));
}
