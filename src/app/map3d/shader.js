import * as THREE from 'three';
import { token } from '../../config/categories.js';
import { sceneTextures } from './textures.js';

/* Material del 3D: MeshLambert + extensiones por código.
   1) "crece": los edificios suben desde su base (uGrow, lo anima GSAP).
   2) superficie por material (M.*): textura con relieve y rugosidad + vanos coloniales, tejas, sillería, adoquín.
   3) oclusión en esquinas, aleros y al pie de los muros; brillo según rugosidad; bruma por distancia real a la cámara.
   4) noche: ventanas y faroles encendidos, monumentos iluminados. Colores: tokens --scene-*. */

export const low = { value: false };                    // celular o equipo modesto: lo fija diorama.js antes de crear materiales
export const showEst = { value: 0 };
export const setShowEstimated = (on) => { showEst.value = on ? 1 : 0; };

const C = (n) => ({ value: new THREE.Color(token(n)) });
const TINTS = { uGlass: '--scene-glass', uShutter: '--scene-shutter', uWood: '--scene-wood', uIron: '--scene-iron', uLit: '--scene-lit', uFog: '--scene-fog', uSky: '--scene-sky-top', uSunCol: '--scene-sun', uBrick: '--scene-brick', uFlood: '--scene-flood' };
/** Uniforms compartidos por referencia entre todas las zonas: un cambio (tema, cámara, sol) se ve en todas a la vez. */
export const shared = {
  ...Object.fromEntries(Object.entries(TINTS).map(([k, t]) => [k, C(t)])), ...sceneTextures,
  uEstColor: C('--scene-estimated'), uShowEst: showEst, uNight: { value: 0 }, uCam: { value: new THREE.Vector3() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uFogD: { value: new THREE.Vector2(900, 15000) }, uPx: { value: 800 },
};
export function setFacadeTint(night) { for (const [k, t] of Object.entries(TINTS)) shared[k].value.set(token(t)); shared.uNight.value = night ? 1 : 0; }

export const sceneUniforms = () => ({ uGrow: { value: 3 }, ...shared });

const FOG = `
vec3 bruma(vec3 col, vec3 P){ vec3 alto = max(col - 0.62, 0.0); col = min(col, 0.62) + 0.38 * (1.0 - exp(-alto / 0.38));      /* hombro suave: los blancos al sol no se queman */
  vec3 v = P - uCam; float d = length(v), f = 1.0 - exp(-pow(max(d - uFogD.x, 0.0) / uFogD.y, 1.15) * 2.2);
  float s = pow(max(dot(v / d, uSunDir), 0.0), 6.0); return mix(col, uFog + uSunCol * s * 0.12 * (1.0 - uNight), f * 0.94); }`;
/** Para materiales propios (árboles, luces): uniforms + función bruma(color, posición). */
export const FOG_GLSL = `uniform vec3 uFog, uCam, uSunDir, uSunCol; uniform vec2 uFogD; uniform float uNight;${FOG}`;

const VERT_DECL = `uniform float uGrow; attribute vec4 aCol; attribute vec2 aA; attribute vec4 aB; attribute vec2 aW;
varying vec3 vWP; varying vec3 vWN; varying vec4 vCol; varying vec2 vWall; varying float vTop; flat varying vec4 vB; varying float vBase;`;
const VERT_BODY = `
  float rr = clamp((uGrow - aB.z / 50.0) / 0.9, 0.0, 1.0); rr = 1.0 - pow(1.0 - rr, 3.0);
  transformed.y = aA.x + (transformed.y - aA.x) * rr;
  vWP = transformed; vWN = normal; vCol = vec4(aCol.rgb * aCol.rgb, aCol.a); vWall = aW * 0.01; vTop = aA.y; vBase = aA.x; vB = vec4(aB.x, aB.y / 255.0, aB.z, aB.w);`;

const FRAG_DECL = `uniform vec3 uGlass, uShutter, uWood, uIron, uLit, uEstColor, uFog, uSky, uCam, uSunDir, uSunCol, uBrick, uFlood; uniform float uShowEst, uNight, uIsLm; uniform vec2 uFogD;
uniform mediump sampler2DArray uCol; uniform mediump sampler2DArray uRel;
varying vec3 vWP; varying vec3 vWN; varying vec4 vCol; varying vec2 vWall; varying float vTop; flat varying vec4 vB; varying float vBase;
vec3 sN, sE; float sR, sAO, sK;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
float bx(vec2 q, vec2 lo, vec2 hi, vec2 aa){ vec2 s = smoothstep(lo - aa, lo + aa, q) * (1.0 - smoothstep(hi - aa, hi + aa, q)); return s.x * s.y; }
float patina(vec2 p){ return vnoise(p * 0.11) * 0.5 + vnoise(p * 0.37) * 0.3 + vnoise(p * 1.3) * 0.2; }
/* Textura con relieve: uv en metros/tamaño (v hacia abajo), T = derecha y B = arriba en el mundo. */
vec3 tex(float layer, vec2 uv, vec3 T, vec3 B, vec3 col, float amt, float bump){
  vec3 t = texture(uCol, vec3(uv, layer)).rgb; t = pow(t, vec3(2.2)) * 2.0;
#ifdef RELIEVE
  vec3 r = texture(uRel, vec3(uv, layer)).rgb; vec2 nx = (r.xy * 2.0 - 1.0) * bump; sN = normalize(sN + T * nx.x + B * nx.y); sR = r.z;
#endif
  return col * mix(vec3(1.0), t, amt); }
void tangentes(vec3 n, out vec3 T, out vec3 B){ if (abs(n.y) > 0.75) { T = vec3(1,0,0); B = vec3(0,0,-1); } else { T = normalize(vec3(-n.z, 0, n.x)); B = normalize(cross(n, T)); if (B.y < 0.0) B = -B; } }
vec2 plano(vec3 n, vec3 P, vec3 T){ return abs(n.y) > 0.75 ? P.xz : vec2(dot(P, T), -P.y); }

vec3 fachada(vec3 base, vec3 n, vec3 P, vec3 T, vec3 B, bool moderna){
  float R = vB.y, u = vWall.x, L = vWall.y, v = P.y - vBase, H = max(vTop - vBase, 2.4);
  vec2 q = vec2(dot(P, T), -P.y); bool ladrillo = moderna && R > 0.8;
  float pisos = max(1.0, floor(H / 3.3 + 0.3)), ph = H / pisos;
  vec3 col = ladrillo ? tex(13.0, q / 1.6, T, B, uBrick, 0.75, 0.8) : tex(R < 0.5 ? 3.0 : 5.0, q / 2.6, T, B, base, 0.4, 0.4);
  if (!ladrillo) { float ch = patina(vec2(q.x * 3.0, q.y * 0.5) + R * 40.0);                       // chorreo de lluvia y humedad
    col *= 0.93 + 0.12 * ch; col = tex(4.0, q / 3.3, T, B, col, 0.3 * (1.0 - smoothstep(0.2, 1.6 + ch, v)) + 0.08, 0.3); }
  float zoc = 1.0 - smoothstep(0.75, 0.8, v); if (!moderna && R > 0.35) col = mix(col, col * (R > 0.7 ? vec3(0.62, 0.52, 0.42) : vec3(0.72)), zoc);   // zócalo
  float bays = floor(L / (moderna ? 3.6 : 3.0) + 0.35); vec3 lisa = col; float dist = length(P - uCam);
  vec2 aa = max(fwidth(vec2(u, v)), vec2(0.004));
  if (bays > 0.5 && v > 0.0 && dist < 1500.0) {
    float bw = L / bays, piso = min(floor(v / ph), pisos - 1.0), b = floor(u / bw), x = u - (b + 0.5) * bw, y = v - piso * ph;
    float r = h21(vec2(b, piso) + R * 91.0), re = h21(vec2(floor(R * 255.0), 7.0));
    if (!(moderna && r > 0.8) && !(L < 7.0 && moderna && r > 0.55)) {
    bool puerta = piso < 0.5 && (moderna ? r > 0.72 : r > 0.55), arco = !moderna && re > 0.55, balcon = !moderna && piso > 0.5 && r > 0.35 && vB.w < 1.5;
    float w = puerta ? (moderna ? 0.6 : 0.85) : moderna ? 0.85 : 0.55, y0 = puerta ? 0.0 : balcon ? 0.12 : piso < 0.5 ? 1.0 : 0.95, y1 = min(ph - 0.55, puerta ? 2.75 : moderna ? 2.2 : 2.65);
    float edge = arco ? sqrt(max(1.0 - pow(x / w, 2.0), 0.0)) * w * 0.55 - w * 0.55 : 0.0;
    float hueco = bx(vec2(x, y), vec2(-w, y0), vec2(w, y1 + edge), aa), marco = bx(vec2(x, y), vec2(-w - 0.17, y0 - (puerta ? 0.0 : 0.14)), vec2(w + 0.17, y1 + 0.17 + (arco ? edge * 0.8 : 0.0)), aa) - hueco;
    vec3 mk = re > 0.7 ? vec3(0.78, 0.68, 0.56) : re > 0.35 ? vec3(0.8, 0.82, 0.86) : vec3(1.0);                    // molduras: gris o pastel, como pide el reglamento
    col = mix(col, moderna ? col * 0.9 : base * mk, clamp(marco, 0.0, 1.0)); sN = normalize(mix(sN, n, hueco));
    float prof = clamp((y1 + edge - y) / 0.3, 0.0, 1.0) * clamp((w - abs(x)) / 0.12, 0.35, 1.0);                      // sombra del derrame
    vec3 mad = mix(uWood, uShutter, step(0.72, re)) * (0.75 + 0.5 * h21(vec2(floor(x * 9.0), R)));
    vec3 vid = uGlass * (0.8 + 0.5 * h21(vec2(b, piso))); float barra = max(1.0 - smoothstep(0.03, 0.05, abs(x)), 1.0 - smoothstep(0.03, 0.05, abs(fract(y / 0.62) - 0.5) * 0.62));
    vec3 dentro = puerta ? mad * (0.7 + 0.3 * smoothstep(0.02, 0.05, abs(x)) * smoothstep(0.03, 0.06, abs(fract(y * 1.1) - 0.5))) : mix(vid, moderna ? vec3(0.55) : mad, barra * 0.9);
    if (!puerta && !moderna && piso < 0.5) dentro = mix(dentro, uIron, (1.0 - smoothstep(0.012, 0.03, abs(fract(x * 6.0) - 0.5) / 6.0)) * 0.9);   // reja
    dentro *= 0.35 + 0.65 * prof; col = mix(col, dentro, hueco); if (!puerta) { sR = mix(sR, 0.12, hueco); sK = max(sK, hueco * 0.6); }
    float luz = step(0.5, h21(vec2(b * 3.0 + piso, R * 77.0))) * (puerta ? 0.0 : 1.0); sE += uLit * hueco * luz * uNight * (0.45 + 0.4 * r) * (1.0 - barra * 0.8);
    if (balcon) { float lo = bx(vec2(x, y), vec2(-0.95, -0.12), vec2(0.95, 0.06), aa), bl = bx(vec2(x, y), vec2(-0.95, 0.06), vec2(0.95, 0.98), aa), bar = 1.0 - smoothstep(0.02, 0.035, abs(fract(x * 7.0) - 0.5) / 7.0), pas = bx(vec2(x, y), vec2(-0.97, 0.93), vec2(0.97, 1.02), aa);
      vec3 bc = re > 0.5 ? uIron : uWood; col = mix(col, bc, max(max(lo, pas), bl * mix(0.45, bar, clamp(0.02 / aa.x, 0.0, 1.0)))); col *= 1.0 - 0.35 * bx(vec2(x, y), vec2(-0.9, -0.75), vec2(1.0, -0.12), vec2(0.2)); } }
  }
  col = mix(col, lisa * 0.86, smoothstep(700.0, 1500.0, dist));
  float al = vTop - P.y; sAO *= mix(0.62, 1.0, smoothstep(0.0, 1.5, v)) * mix(moderna ? 0.85 : 0.5, 1.0, smoothstep(0.0, 1.3, al));      // al pie y bajo el alero
  if (L > 0.0) sAO *= mix(0.72, 1.0, smoothstep(0.0, 1.2, min(u, L - u)));                                        // esquinas
  return col * mix(1.0, sAO, 0.45);
}

vec3 surface(vec3 base){
  float m = vB.x, R = vB.y; vec3 n = normalize(vWN), P = vWP, T, B; sN = n; sE = vec3(0.0); sR = 0.9; sAO = vCol.a; sK = 0.0;
  if (m < 0.5) return base;
  vec3 gn = n; if (m > 2.5) { vec3 c = cross(dFdx(P), dFdy(P)); float l = length(c); if (l > 1e-9) { c /= l; c *= sign(dot(c, n) + 1e-5); if (dot(c, n) < 0.998 && dot(c, n) > 0.5) gn = c; } }   // piezas curvas: textura plana por cara
  tangentes(gn, T, B); vec2 q = plano(gn, P, T);
  if (m < 1.5) return fachada(base, n, P, T, B, false);
  if (m < 2.5) {                                                                       // TEJA
    if (n.y > 0.995) return tex(12.0, q / 3.0, T, B, base * 0.9, 0.7, 0.5);
    vec2 hd = normalize(n.xz + vec2(1e-5)); vec3 lado = vec3(-hd.y, 0.0, hd.x), up = normalize(cross(lado, n)); if (up.y < 0.0) up = -up;
    float cc = dot(P.xz, lado.xz), s = dot(P.xz, hd) / max(n.y, 0.2), k = R < 0.45 ? 1.0 : R < 0.8 ? 0.0 : 2.0;
    vec2 uv = vec2(cc, s) / (k < 0.5 ? 2.0 : k < 1.5 ? 2.5 : 3.5); vec3 col = tex(k, uv, lado, up, base, 0.95, 1.1);
    float aa = fwidth(cc), canal = sin(cc * 6.2832 / 0.42); col *= 1.0 + 0.16 * canal * (1.0 - smoothstep(0.05, 0.25, aa)); sN = normalize(sN + lado * cos(cc * 6.2832 / 0.42) * 0.35 * (1.0 - smoothstep(0.05, 0.25, aa)));
    float age = patina(P.xz * 1.4 + R * 57.0), pan = h21(floor(vec2(cc / 5.0, R * 40.0)));
    col *= 1.12 * (0.7 + 0.52 * age) * (0.92 + 0.16 * pan); col = mix(col, vec3(dot(col, vec3(0.4))) * vec3(1.0, 0.95, 0.8), smoothstep(0.55, 0.8, patina(P.xz * 0.7 + 31.0)) * 0.55);
    return col;
  }
  if (m < 3.5) { if (abs(gn.y) > 0.5) { q = vec2(dot(P.xz, vec2(0.771, 0.637)), dot(P.xz, vec2(-0.637, 0.771))); } vec3 col = tex(7.0, q / vec2(2.6, 1.8), T, B, base, 0.85, 0.9); return col * (0.8 + 0.4 * patina(q * 1.5)); }           // SILLERÍA
  if (m < 4.5) { vec3 col = tex(3.0, q / 2.4, T, B, base, 0.3, 0.3); return col * (0.95 + 0.09 * patina(vec2(q.x * 2.0, q.y * 0.6))); }     // ENLUCIDO
  if (m < 5.5) return tex(8.0, q / 2.4, T, B, base, 0.9, 1.0) * (0.84 + 0.3 * patina(P.xz));                                                // EMPEDRADO
  if (m < 6.5) { vec2 g = abs(fract(P.xz / vec2(0.9, 0.6) + vec2(0.5 * mod(floor(P.z / 0.6), 2.0), 0.0)) - 0.5); float a = fwidth(P.x) + fwidth(P.z), j = max(smoothstep(0.47, 0.49, g.x), smoothstep(0.46, 0.485, g.y)) * (1.0 - smoothstep(0.08, 0.4, a)); sE = uLit * uNight * 0.03;
    return tex(5.0, q / 2.0, T, B, base, 0.6, 0.3) * (1.0 - 0.35 * j) * (0.86 + 0.24 * patina(P.xz)); }                                         // VEREDA de losas
  if (m < 7.5) {                                                                       // TERRENO: monte bajo, tierra y pasto seco
    float a = patina(P.xz * 0.35), b2 = vnoise(P.xz * 0.012 + 9.0), verde = smoothstep(0.35, 0.7, a * 0.6 + b2 * 0.5);
    vec3 tierra = tex(12.0, q / 7.0, T, B, base, 0.4, 0.35), losa = tex(5.0, q / 5.0, T, B, base * 1.08, 0.6, 0.3) * (0.85 + 0.25 * vnoise(P.xz * 0.2)), pasto = tex(11.0, q / 5.0, T, B, base * vec3(0.62, 0.8, 0.45), 0.8, 0.5);
    sE = uLit * uNight * R * 0.018; vec3 col = mix(mix(tierra, pasto, verde), losa, smoothstep(0.35, 0.75, R + (b2 - 0.5) * 0.3)); float mata = smoothstep(0.6, 0.72, vnoise(P.xz * 0.09)) * smoothstep(0.4, 0.6, vnoise(P.xz * 0.35)); return mix(col, col * vec3(0.42, 0.55, 0.34), mata * 0.75 * (1.0 - R)) * (0.82 + 0.36 * a);
  }
  if (m < 8.5) return tex(11.0, q / 3.0, T, B, base, 0.9, 0.8) * (0.78 + 0.42 * patina(P.xz * 1.5));                                          // PASTO
  if (m < 9.5) return fachada(base, n, P, T, B, true);
  if (m < 10.5) { sE = uLit * uNight * 0.035; vec3 col = tex(10.0, q / 5.0, T, B, base, 0.8, 0.5); return col * (0.8 + 0.4 * patina(P.xz * 1.2)); }                       // ASFALTO
  if (m < 11.5) return tex(14.0, (abs(n.y) < 0.75 ? q : q.yx) / 1.2, T, B, base, 0.85, 0.7);                                                 // MADERA
  if (m < 12.5) { sR = 0.1; sK = 0.7; sE = uLit * uNight * step(0.35, fract(R * 7.3 + floor(P.y / 3.0) * 0.37)) * 0.75; return base; }          // VIDRIO
  if (m < 13.5) return tex(6.0, q / 2.6, T, B, base, 0.95, 1.1) * (0.8 + 0.35 * patina(q * 1.5));                                              // MAMPOSTERÍA
  if (m < 14.5) { float f = abs(n.y) > 0.75 ? P.x : dot(P, T), a = fwidth(f), j = sin(f * 14.0) * (1.0 - smoothstep(0.03, 0.2, a)); sR = 0.35; sK = 0.35; sN = normalize(sN + T * j * 0.25); return base * (1.0 + 0.1 * j) * (0.8 + 0.4 * patina(P.xz + P.y)); }   // METAL
  if (m < 15.5) { sE = uLit * (0.15 + 2.2 * uNight); return base; }                                                                            // FAROL
  if (m < 16.5) { sR = 0.05; sK = 1.0; sN = normalize(n + vec3(vnoise(P.xz * 3.0) - 0.5, 0.0, vnoise(P.zx * 3.0) - 0.5) * 0.12); return base; }  // AGUA
  if (m < 17.5) { vec3 col = tex(3.0, q / 4.0, T, B, base, 0.8, 0.4); return col * (0.7 + 0.55 * patina(P.xz * 2.0 + R * 30.0)); }              // AZOTEA
  if (m > 19.5) { float v = patina(P.xz * 9.0 + P.y * 7.0), h = smoothstep(0.5, 0.75, v) * (0.35 + 0.65 * abs(n.y)); sR = 0.25; sK = 0.3; return mix(base * (0.7 + 0.6 * v), vec3(0.16, 0.22, 0.17), h * 0.35); }                // BRONCE con pátina
  if (m > 18.5) { vec2 e = vec2(dot(P.xz, vec2(0.771, 0.637)), dot(P.xz, vec2(-0.637, 0.771))) / vec2(0.9, 0.6); float fila = floor(e.y); e.x += 0.5 * mod(fila, 2.0); vec2 g = abs(fract(e) - 0.5); float a = fwidth(e.x) + fwidth(e.y), cerca = 1.0 - smoothstep(0.12, 0.7, a), t = h21(vec2(floor(e.x), fila) + 3.0), t2 = h21(vec2(fila, floor(e.x)) + 17.0);
    float j = max(smoothstep(0.485, 0.495, g.x), smoothstep(0.478, 0.492, g.y)) * cerca; vec3 c = base * mix(vec3(1.0), (0.84 + 0.3 * t) * mix(vec3(1.05, 0.98, 0.95), vec3(0.96, 1.0, 1.03), t2), cerca); sR = 0.55; sE = uLit * uNight * 0.02;
    return tex(5.0, q / 2.0, T, B, c, 0.45, 0.25) * (1.0 - 0.42 * j) * (0.84 + 0.28 * patina(P.xz * 1.3)); }                                // LOSAS de la plaza, a escuadra con ella
  return tex(9.0, q / 2.0, T, B, base, 0.85, 0.9) * (0.85 + 0.3 * patina(P.xz));                                                             // LOSAS / ADOQUÍN
}`;

/** Material con crecimiento + superficies. `uni` = sceneUniforms(). lm = monumento (iluminado de noche). */
export function sceneMaterial(uni, extra = {}, { lm = false, relieve = true } = {}) {
  const m = new THREE.MeshLambertMaterial({ fog: false, ...extra }), rel = relieve && !low.value;
  if (rel) m.defines = { RELIEVE: 1 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni, { uIsLm: { value: lm ? 1 : 0 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERT_DECL}`).replace('#include <begin_vertex>', `#include <begin_vertex>${VERT_BODY}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG_DECL}\n${FOG}`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb = surface(vCol.rgb); diffuseColor.rgb = mix(diffuseColor.rgb, uEstColor, uShowEst * (vB.w > 0.5 && vB.w < 1.5 ? 0.0 : 1.0) * 0.5);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = sN;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += sE + uIsLm * uNight * (vB.x == 19.0 || vB.x == 8.0 ? 0.22 : 1.0) * diffuseColor.rgb * uFlood * (0.35 + 0.9 * exp(-max(vWP.y - vBase, 0.0) * 0.05)) * (0.45 + 0.55 * abs(sN.x * 0.6 + sN.z * 0.4)) * sAO;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  reflectedLight.indirectDiffuse *= sAO; vec3 vv = normalize(uCam - vWP), hh = normalize(vv + uSunDir);
  vec3 irr = reflectedLight.directDiffuse / max(diffuseColor.rgb * 0.3183, vec3(0.02));
  float fr = pow(1.0 - max(dot(sN, vv), 0.0), 3.0);
  totalEmissiveRadiance += irr * pow(max(dot(sN, hh), 0.0), mix(90.0, 6.0, sR)) * (1.0 - sR) * 0.07 + mix(uFog, uSky, 0.5 + 0.5 * reflect(-vv, sN).y) * sK * (0.12 + 0.55 * fr) * (1.0 - 0.8 * uNight);`)
      .replace('#include <opaque_fragment>', 'outgoingLight = bruma(outgoingLight, vWP);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => `chalita-3d-v16${lm ? 'm' : ''}${rel ? 'r' : ''}`;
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
