import * as THREE from 'three';
import { token } from '../../config/categories.js';
import { sceneTextures } from './textures.js';

/* Material del diorama: MeshLambert + dos extensiones por código (sin texturas):
   1) "crece": los edificios suben desde su base (uniform uGrow, lo anima GSAP)
   2) superficie por material (aMat): ventanas, portones y balcones coloniales, tejas, sillería, adoquines, tierra.
   El detalle se desvanece con la distancia (fwidth) para no parpadear. Colores: tokens --scene-*. */

/* Alturas reales vs. estimadas: un único objeto compartido (por referencia) entre todos los materiales del
   diorama, así un cambio desde la UI (setShowEstimated) se ve en todas las zonas ya cargadas sin reconstruirlas. */
export const showEst = { value: 0 };
export const setShowEstimated = (on) => { showEst.value = on ? 1 : 0; };

/* Modo noche: ventanas/postigos/madera/herrajes son uniforms (no color de vértice horneado), así que SÍ se
   pueden retintar en vivo al cambiar de tema sin reconstruir ninguna zona ya cargada. Lo que sí queda fijo
   (color de pared/techo/suelo, horneado por zona) se explica en PROGRESO.md. */
const nightTint = {
  uGlass: { value: new THREE.Color(token('--scene-glass')) },
  uShutter: { value: new THREE.Color(token('--scene-shutter')) },
  uWood: { value: new THREE.Color(token('--scene-wood')) },
  uIron: { value: new THREE.Color(token('--scene-iron')) },
};
/** Vuelve a leer los tokens --scene-glass/-shutter/-wood/-iron (la cascada ya resuelve el tema actual). */
export function setFacadeTint() {
  nightTint.uGlass.value.set(token('--scene-glass'));
  nightTint.uShutter.value.set(token('--scene-shutter'));
  nightTint.uWood.value.set(token('--scene-wood'));
  nightTint.uIron.value.set(token('--scene-iron'));
}

export const sceneUniforms = () => ({
  uGrow: { value: 3 },
  ...nightTint,
  ...sceneTextures,
  uEstColor: { value: new THREE.Color(token('--scene-estimated')) },
  uShowEst: showEst,
});

const VERT_DECL = `uniform float uGrow; attribute float aBase; attribute float aDelay; attribute float aMat; attribute float aRnd; attribute float aEst; attribute float aTop;
varying vec3 vWP; varying vec3 vWN; varying float vMat; varying float vRnd; varying float vBase; varying float vEst; varying float vTop;`;
const VERT_BODY = `
  float rr = clamp((uGrow - aDelay) / 0.9, 0.0, 1.0); rr = 1.0 - pow(1.0 - rr, 3.0);
  transformed.y = aBase + (transformed.y - aBase) * rr;
  vWP = transformed; vWN = normal; vMat = aMat; vRnd = aRnd; vBase = aBase; vEst = aEst; vTop = aTop;`;

const FRAG_DECL = `uniform vec3 uGlass; uniform vec3 uShutter; uniform vec3 uWood; uniform vec3 uIron; uniform vec3 uEstColor; uniform float uShowEst;
uniform sampler2D uTejaTex; uniform sampler2D uParedTex; uniform sampler2D uPiedraTex; uniform sampler2D uCalleTex; uniform sampler2D uVeredaTex; uniform sampler2D uPastoTex; uniform sampler2D uTierraTex;
varying vec3 vWP; varying vec3 vWN; varying float vMat; varying float vRnd; varying float vBase; varying float vEst; varying float vTop;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
float bx(vec2 q, vec2 lo, vec2 hi, float aa){ vec2 s = smoothstep(lo - aa, lo + aa, q) * (1.0 - smoothstep(hi - aa, hi + aa, q)); return s.x * s.y; }
vec3 detail(sampler2D tex, vec2 uv, vec3 col, float amt){                  // contraste respecto al promedio de la textura (mipmap más chico)
  vec3 t = texture2D(tex, uv).rgb, avg = texture2D(tex, uv, 16.0).rgb; float k = dot(t, vec3(0.333)) / max(dot(avg, vec3(0.333)), 0.02);
  vec3 tint = mix(vec3(1.0), clamp(t / max(avg, vec3(0.02)), 0.6, 1.6), 0.35);
  return col * mix(vec3(1.0), tint * clamp(k, 0.35, 1.8), amt); }
float patina(vec2 p){ return vnoise(p * 0.11) * 0.5 + vnoise(p * 0.37) * 0.3 + vnoise(p * 1.3) * 0.2; }   // manchas de 1 a 9 m: se ven desde la cámara normal

vec3 surface(vec3 base){
  float m = vMat; if (m < 0.5) return base;
  vec3 n = normalize(vWN), P = vWP;
  if (m < 1.5) {                                   // FACHADA: planta baja con portón, pisos con ventanas y balcón colonial
    if (n.y > 0.6) return base * (0.8 + 0.4 * patina(P.xz));
    vec2 t = vec2(-n.z, n.x);
    float u = dot(P.xz, t), v = P.y - vBase;
    vec2 q = vec2(u / 3.4, v / 3.3), c = floor(q), f = fract(q);
    float aa = clamp(fwidth(q.x) + fwidth(q.y), 0.003, 1.0);
    float lod = 1.0 - smoothstep(0.22, 0.85, aa);                          // ventanas visibles desde más lejos
    float r = h21(c + vRnd * 91.0), r2 = h21(c.yx + vRnd * 13.0 + 7.0);
    float zoc = (1.0 - step(0.5, c.y)) * (1.0 - smoothstep(0.0, 0.85, v));  // zócalo oscuro de planta baja (reglamento colonial)
    base = mix(base, base * 0.6, zoc);
    vec3 shutterTone = mix(uShutter, uWood * 1.15, step(0.5, h21(vec2(vRnd * 3.0, 11.0))));  // la mitad de los edificios con postigos de madera, la otra mitad verdes
    vec3 col = base * (0.95 + 0.1 * h21(floor(vec2(u, v) * 0.8)));          // enlucido con manchas suaves
    col = detail(uParedTex, vec2(u, v) / 3.0, col, 0.9);
    col *= 0.86 + 0.28 * patina(vec2(u, v * 2.0) + vRnd * 40.0);           // humedad y desgaste del enlucido
    vec3 mix0 = col;
    if (c.y < 0.5) {
      if (r > 0.45) { float d = bx(f, vec2(0.2, 0.0), vec2(0.8, 0.74), aa); col = mix(col, uWood * (0.8 + 0.3 * fract(f.x * 7.0)), d); float lt = bx(f, vec2(0.24, 0.55), vec2(0.76, 0.72), aa); col = mix(col, uGlass, lt * 0.8); }
      else { float w = bx(f, vec2(0.3, 0.3), vec2(0.7, 0.66), aa); float g = step(0.5, fract(f.x * 9.0)) * 0.35; col = mix(col, uGlass, w); col = mix(col, uIron, w * g); float fr = bx(f, vec2(0.27, 0.27), vec2(0.73, 0.69), aa) - w; col = mix(col, base * 0.82, clamp(fr, 0.0, 1.0)); }
    } else if (c.y > 0.5 && c.y < 1.5 && r2 > 0.4) {                        // primer piso con balcón de madera
      float w = bx(f, vec2(0.28, 0.2), vec2(0.72, 0.82), aa), fr = bx(f, vec2(0.24, 0.16), vec2(0.76, 0.86), aa) - w;
      col = mix(col, uGlass, w * 0.9); col = mix(col, vec3(1.0), clamp(fr, 0.0, 1.0) * 0.4);
      float slab = bx(f, vec2(0.04, 0.1), vec2(0.96, 0.2), aa), rail = bx(f, vec2(0.04, 0.2), vec2(0.96, 0.46), aa) * (0.45 + 0.5 * step(0.5, fract(f.x * 12.0)));
      col = mix(col, uWood, slab); col = mix(col, uWood * 0.8, rail * 0.8);
    } else {
      float w = bx(f, vec2(0.3, 0.26), vec2(0.7, 0.8), aa), fr = bx(f, vec2(0.26, 0.22), vec2(0.74, 0.84), aa) - w;
      float sh = (bx(f, vec2(0.16, 0.24), vec2(0.28, 0.82), aa) + bx(f, vec2(0.72, 0.24), vec2(0.84, 0.82), aa)) * step(0.45, r);
      col = mix(col, uGlass * (0.9 + 0.3 * f.y), w); col = mix(col, vec3(1.0), clamp(fr, 0.0, 1.0) * 0.45); col = mix(col, shutterTone, sh);
    }
    vec3 outc = mix(mix0 * (1.0 - 0.12 * smoothstep(0.1, 0.6, aa)), col, lod);
    outc *= mix(0.68, 1.0, smoothstep(0.0, 2.6, v));                        // oclusión al pie del muro
    float alero = 1.0 - smoothstep(0.0, 1.1, vTop - P.y);                   // sombra del alero justo bajo el techo
    return mix(outc, outc * 0.72, alero * 0.85);
  }
  if (m < 2.5) {                                   // TEJA árabe: columnas curvas y filas desfasadas
    vec2 hd = normalize(n.xz + vec2(1e-4)), side = vec2(-hd.y, hd.x);
    float s = dot(P.xz, hd) / 0.45 + P.y * 0.2, cc = dot(P.xz, side) / 0.3;
    float aa = clamp(fwidth(cc) + fwidth(s), 0.003, 2.0), lod = 1.0 - smoothstep(0.25, 0.8, aa);
    float tile = 0.5 + 0.5 * sin(cc * 6.2832), row = fract(s + 0.5 * floor(cc));
    vec3 col = base * (0.78 + 0.22 * tile) * (0.9 + 0.1 * smoothstep(0.0, 0.25, row)) * (0.9 + 0.2 * h21(floor(vec2(cc, s))));
    col = mix(base * 0.95, col, lod);
    col = detail(uTejaTex, vec2(cc, s) * 0.22, col, 0.9);
    float band = sin(cc * 1.5708) * (1.0 - smoothstep(0.5, 1.6, aa * 0.25));   // canales gruesos (cada 1,2 m) a media distancia
    float age = patina(P.xz + vRnd * 57.0);
    col *= (0.72 + 0.56 * age) * (1.0 + 0.14 * band);
    return mix(col, col * vec3(0.62, 0.66, 0.55), smoothstep(0.58, 0.8, patina(P.xz * 0.6 + 31.0)) * 0.7);   // musgo y tejas viejas
  }
  if (m < 3.5) {                                   // SILLERÍA ocre: hiladas con juntas y bloques desiguales
    vec2 uv = n.y > 0.6 ? P.xz : vec2(dot(P.xz, vec2(-n.z, n.x)), P.y - vBase);
    float row = floor(uv.y / 0.55), x = uv.x / 1.15 + 0.5 * mod(row, 2.0), bl = floor(x);
    vec2 g = vec2(fract(x), fract(uv.y / 0.55));
    float aa = clamp(fwidth(uv.x) + fwidth(uv.y), 0.003, 3.0), lod = 1.0 - smoothstep(0.4, 1.6, aa);
    float mort = 1.0 - smoothstep(0.0, 0.07, min(min(g.x, 1.0 - g.x) * 1.15, min(g.y, 1.0 - g.y) * 0.55));
    vec3 col = base * (0.84 + 0.3 * h21(vec2(bl, row) + vRnd)) * (1.0 - 0.28 * mort);
    col = mix(base * 0.95, col, lod);
    return detail(uPiedraTex, uv / 2.4, col, 0.85) * (0.86 + 0.28 * patina(uv));
  }
  if (m < 4.5) {                                   // ENLUCIDO / grava de azotea
    vec3 col = base * (0.95 + 0.1 * vnoise(P.xz * 1.3 + P.y * 0.7));
    if (n.y > 0.6) col = detail(uTierraTex, P.xz / 7.0, col, 0.35) * (0.76 + 0.48 * patina(P.xz));
    return col;
  }
  if (m < 5.5) {                                   // ADOQUÍN de calles y plazas
    vec2 uv = P.xz / vec2(1.5, 0.75); float row = floor(uv.y); uv.x += 0.5 * mod(row, 2.0);
    vec2 g = fract(uv), id = vec2(floor(uv.x), row);
    float aa = clamp(fwidth(P.x) + fwidth(P.z), 0.003, 3.0), lod = 1.0 - smoothstep(0.5, 2.0, aa);
    float mort = 1.0 - smoothstep(0.0, 0.06, min(min(g.x, 1.0 - g.x), min(g.y, 1.0 - g.y)) * 0.9);
    vec3 col = base * (0.88 + 0.22 * h21(id)) * (1.0 - 0.3 * mort);
    col = mix(base * 0.96, col, lod);
    return detail(uCalleTex, P.xz / 4.5, col, 0.85) * (0.84 + 0.32 * patina(P.xz));
  }
  if (m < 6.5) {                                   // VEREDA: losas de piedra clara
    vec2 uv = P.xz / vec2(1.0, 1.0); float row = floor(uv.y); uv.x += 0.5 * mod(row, 2.0);
    vec2 g = fract(uv);
    float aa = clamp(fwidth(P.x) + fwidth(P.z), 0.003, 3.0), lod = 1.0 - smoothstep(0.5, 2.0, aa);
    float mort = 1.0 - smoothstep(0.0, 0.05, min(min(g.x, 1.0 - g.x), min(g.y, 1.0 - g.y)) * 0.9);
    vec3 col = base * (1.0 - 0.22 * mort);
    col = mix(base * 0.97, col, lod);
    return detail(uVeredaTex, P.xz / 3.0, col, 0.85) * (0.88 + 0.24 * patina(P.xz));
  }
  if (m < 7.5) {                                   // TIERRA: suelo del diorama (relieve + estratos)
    float nz = vnoise(P.xz * 0.045) * 0.55 + vnoise(P.xz * 0.19) * 0.3 + vnoise(P.xz * 0.9) * 0.15;
    vec3 col = base * (0.86 + 0.28 * nz);
    col *= 0.72 + 0.56 * patina(P.xz);                                        // patios: manchas de tierra y sombra
    col = mix(col, col * vec3(0.72, 0.9, 0.6), smoothstep(0.55, 0.75, patina(P.xz * 0.8 + 77.0)));
    return detail(uTierraTex, P.xz / 9.0, col, 0.8);
  }
  vec3 col = base * (0.92 + 0.12 * vnoise(P.xz * 0.6));                    // PASTO: parques y jardines
  return detail(uPastoTex, P.xz / 4.0, col, 0.85) * (0.8 + 0.4 * patina(P.xz));
}`;

/** Material con crecimiento + superficies. `shared` = sceneUniforms(). */
export function sceneMaterial(shared, extra = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...extra });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERT_DECL}`).replace('#include <begin_vertex>', `#include <begin_vertex>${VERT_BODY}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG_DECL}`).replace('#include <color_fragment>',
      `#include <color_fragment>\n  diffuseColor.rgb = surface(diffuseColor.rgb);\n  diffuseColor.rgb = mix(diffuseColor.rgb, uEstColor, uShowEst * (1.0 - vEst) * 0.5);`);
  };
  m.customProgramCacheKey = () => 'chalita-diorama-v6';
  return m;
}

/** Pines de marca: cartel de tamaño fijo en píxeles anclado a un punto 3D (siempre visible, nunca tapado). */
export function pinMaterial(map, uniforms) {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: { value: map }, uView: uniforms.uView, uPx: { value: new THREE.Vector2(40, 52) }, uAnchor: { value: new THREE.Vector3() }, uLift: { value: 0 }, uK: { value: 1 }, uAlpha: { value: 1 } },
    vertexShader: `uniform vec2 uView; uniform vec2 uPx; uniform vec3 uAnchor; uniform float uK; uniform float uLift; varying vec2 vUv;
      void main(){ vUv = uv; vec4 p = projectionMatrix * vec4(uAnchor + vec3(0.0, uLift, 0.0), 1.0);
        vec2 off = (position.xy - vec2(0.5, 0.0)) * uPx * uK; p.xy += off / uView * 2.0 * p.w; gl_Position = p; }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uAlpha; varying vec2 vUv;
      void main(){ vec4 c = texture2D(uMap, vUv); if (c.a < 0.02) discard; gl_FragColor = vec4(c.rgb, c.a * uAlpha);
      #include <colorspace_fragment>
      }`,
    transparent: true, depthTest: false, depthWrite: false,
  });
}
