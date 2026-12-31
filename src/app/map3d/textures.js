import * as THREE from 'three';

/* Texturas CC0 reales (Poly Haven, sin atribución obligatoria) para el diorama: teja, estuco, piedra,
   adoquín, vereda, pasto y tierra. Se muestrean con las coordenadas procedurales que cada material de
   shader.js ya calculaba para su ruido (sin UV nuevo en la geometría) — por eso no hace falta tocar
   mesh.js ni build.py. Se cargan una sola vez, perezoso, al entrar al 3D (7 WebP de 512px, ~185 KB en total). */

const NAMES = ['teja', 'pared', 'piedra', 'calle', 'vereda', 'pasto', 'tierra'];

function blank() {                                            // textura 1x1 mientras llega la real (sin parpadeo ni error de GL)
  const c = document.createElement('canvas'); c.width = c.height = 1;
  const g = c.getContext('2d'); g.fillStyle = '#888'; g.fillRect(0, 0, 1, 1);
  return new THREE.CanvasTexture(c);
}

export const sceneTextures = {};
NAMES.forEach((n) => { sceneTextures[`u${n[0].toUpperCase()}${n.slice(1)}Tex`] = { value: blank() }; });

let started = null;
/** Dispara la carga (una sola vez por sesión); no hace falta esperarla para seguir pintando. */
export function loadSceneTextures() {
  return (started ||= Promise.all(NAMES.map((n) => new Promise((res) => {
    new THREE.TextureLoader().load(`/brand/textures/${n}.webp`, (tex) => {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
      sceneTextures[`u${n[0].toUpperCase()}${n.slice(1)}Tex`].value = tex; res();
    }, undefined, () => res());
  }))));
}
