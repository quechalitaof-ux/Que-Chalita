import * as THREE from 'three';
import { hash } from './mesh.js';
import { shared, FOG_GLSL, low } from './shader.js';
import { arte } from './arte.js';

/* Árboles de Sucre, instanciados. Cada copa son ramilletes de hojas (tarjetas con alfa; atlas de hojas fotografiadas CC0, ver arte.js)
   con normales de esfera para que la luz la envuelva. A lo lejos se cambia por una copa de pocos triángulos.
   Tipos: 0 ligustro podado en sombrilla (tronco encalado), 1 árbol grande (molle/ceibo), 2 ciprés, 3 palmera canaria, 4 palmera alta, 5 jacarandá.
   Plaza 25 de Mayo: 6 árbol grande muy ramificado, 7 podado en hongo, 8 arbusto redondo. aLeaf.a: 0 corteza, 1 hoja teñida, 2 color propio. */

/** Casillas del atlas [x0, y0, x1, y1], y hacia abajo. */
export const HOJA = { pluma: [0, 0, 0.5, 0.5], ancha: [0.5, 0, 1, 0.5], palma: [0, 0.5, 0.5, 0.75], abanico: [0.5, 0.5, 0.75, 0.75], flor: [0.75, 0.5, 1, 0.75], pasto: [0.5, 0.876, 0.75, 1], reja: [0.751, 0.751, 1, 0.873], seto: [0.755, 0.88, 0.995, 0.995] };

class T {                                                    // mini constructor: posición, normal, uv, color y bandera de hoja
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  tri(P, N, U, C) { for (let i = 0; i < 3; i++) { this.p.push(...P[i]); this.n.push(...N[i]); this.u.push(...U[i]); this.c.push(...C); } }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aLeaf', new THREE.Float32BufferAttribute(this.c, 4)); return g; }
  /** rama o tronco entre dos puntos. col = gris lineal; leaf = 0 */
  limb(a, b, r0, r1, col, seg = 6) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), x = new THREE.Vector3(1, 0, 0.3).cross(d).normalize(), z = d.clone().cross(x), q = (c, r, k) => { const t = (k / seg) * 6.2832, e = [x.x * Math.cos(t) + z.x * Math.sin(t), x.y * Math.cos(t) + z.y * Math.sin(t), x.z * Math.cos(t) + z.z * Math.sin(t)]; return [[c[0] + e[0] * r, c[1] + e[1] * r, c[2] + e[2] * r], e]; }; const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), w = Math.max(1, Math.round(r0 * 7)), uv = (k, t) => [(k / seg) * w, t * L * 0.9 + 0.01];
    for (let k = 0; k < seg; k++) { const A = q(a, r0, k), B = q(a, r0, k + 1), C = q(b, r1, k + 1), D = q(b, r1, k); this.tri([A[0], C[0], B[0]], [A[1], C[1], B[1]], [uv(k, 0), uv(k + 1, 1), uv(k + 1, 0)], [...col, 0]); this.tri([A[0], D[0], C[0]], [A[1], D[1], C[1]], [uv(k, 0), uv(k, 1), uv(k + 1, 1)], [...col, 0]); } }
  card(c, n, s, rot, sh, cel = HOJA.pluma, cen = null) { const N = new THREE.Vector3(...n).normalize(), x = new THREE.Vector3(Math.cos(rot), 0.35 * Math.sin(rot * 3), Math.sin(rot)).cross(N).normalize(), y = N.clone().cross(x), P = (i, j) => [c[0] + (x.x * i + y.x * j) * s, c[1] + (x.y * i + y.y * j) * s, c[2] + (x.z * i + y.z * j) * s], nn = [N.x, N.y, N.z], V = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], M = V.map((v) => { if (!cen) return nn; const o = [v[0] - cen[0], (v[1] - cen[1]) * 1.3, v[2] - cen[2]], l = Math.hypot(...o) || 1; return o.map((q) => q / l); }), C = [sh, sh, sh, 1], [x0, y0, x1, y1] = cel; this.tri([V[0], V[1], V[2]], [M[0], M[1], M[2]], [[x0, y1], [x1, y1], [x1, y0]], C); this.tri([V[0], V[2], V[3]], [M[0], M[2], M[3]], [[x0, y1], [x1, y0], [x0, y0]], C); }
  /** cara con una casilla del atlas: a-b abajo, c-d arriba. */
  quad(a, b, c, d, n, [x0, y0, x1, y1], C) { const N = [n, n, n]; this.tri([a, b, c], N, [[x0, y1], [x1, y1], [x1, y0]], C); this.tri([a, c, d], N, [[x0, y1], [x1, y0], [x0, y0]], C); }
  /** núcleo opaco y oscuro para que la copa no se vea hueca */
  nucleo(c, r, ry, sh) { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { const V = [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]); this.tri(V.map((v) => [c[0] + v[0] * r, c[1] + v[1] * ry, c[2] + v[2] * r]), V, [[-1, -1], [-1, -1], [-1, -1]], [sh, sh, sh, 1]); } }
  /** copa: tarjetas repartidas en un elipsoide, orientadas hacia afuera; más oscuras abajo y adentro. */
  crown(c, r, ry, n, s, seed, cel = HOJA.pluma, kmin = 0.72) { for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + seed, k = kmin + (1 - kmin) * hash(seed * 77 + i), q = Math.sqrt(1 - y * y), d = [q * Math.cos(a), y, q * Math.sin(a)], o = [d[0] + (hash(i + seed * 9) - 0.5) * 0.9, d[1] * 1.1 + 0.25, d[2] + (hash(i * 3 + seed) - 0.5) * 0.9]; this.card([c[0] + d[0] * r * k, c[1] + d[1] * ry * k, c[2] + d[2] * r * k], o, s * (0.8 + 0.4 * hash(i * 5 + seed)), a * 1.7, 0.45 + 0.35 * (y * 0.5 + 0.5) + 0.2 * k, cel, [c[0], c[1] - ry * 0.3, c[2]]); } }
  frond(c, a, up, L, w, droop, sh) { const n = 5; let p = c.slice(), e = up; const dir = [Math.cos(a), Math.sin(a)], sd = [-Math.sin(a) * w, 0, Math.cos(a) * w]; for (let i = 0; i < n; i++) { const l = L / n, q = [p[0] + dir[0] * Math.cos(e) * l, p[1] + Math.sin(e) * l, p[2] + dir[1] * Math.cos(e) * l], nn = [-dir[0] * Math.sin(e) * 0.5, 0.9, -dir[1] * Math.sin(e) * 0.5]; const V = (b, s) => [b[0] + sd[0] * s, b[1] - 0.12 * w * Math.abs(s), b[2] + sd[2] * s], u0 = (i / n) * 0.5, u1 = ((i + 1) / n) * 0.5, N = [nn, nn, nn], C = [sh, sh, sh, 1]; for (const s of [-1, 1]) { const v = 0.625 + s * 0.118; this.tri([p, q, V(q, s)], N, [[u0, 0.625], [u1, 0.625], [u1, v]], C); this.tri([p, V(q, s), V(p, s)], N, [[u0, 0.625], [u1, v], [u0, v]], C); } p = q; e -= droop / n; } }
}
const BARK = [0.16, 0.12, 0.09], CAL = [0.75, 0.73, 0.68], PALM = [0.2, 0.16, 0.12];
function near(kind) {
  const t = new T(), q = low.value ? (kind < 3 || kind === 5 ? 0.36 : 0.55) : kind < 3 || kind === 5 ? 0.6 : 1;
  if (kind === 0) { t.limb([0, 0, 0], [0.05, 1.1, 0], 0.16, 0.13, CAL); for (let i = 0; i < 5; i++) { const a = i * 1.257; t.limb([0.05, 1.1, 0], [Math.cos(a) * 1.1, 2.5, Math.sin(a) * 1.1], 0.1, 0.05, BARK, 4); } t.crown([0, 2.95, 0], 1.95, 0.85, 70 * q | 0, 0.66 / Math.sqrt(q), 1, HOJA.ancha, 0.85); }
  else if (kind === 1 || kind === 5) { const h = kind === 5 ? 2.6 : 3.2; t.limb([0, 0, 0], [0.2, h, 0.1], 0.42, 0.28, BARK, 7); const bs = [[2.1, 6.2, 0.6, 2.3], [-1.9, 6.6, 1.1, 2.4], [0.3, 6, -2.2, 2.2], [0.2, 8.2, 0.2, 2.5], [-0.9, 5.6, 2.3, 1.7]]; bs.forEach(([x, y, z, r], i) => { const yy = kind === 5 ? 3.2 + (y - 5.6) * 0.75 + 1 : y; t.limb([0.2, h, 0.1], [x * 0.8, yy - 0.6, z * 0.8], 0.2, 0.07, BARK, 5); t.crown([x * (kind === 5 ? 1.25 : 1), yy, z * (kind === 5 ? 1.25 : 1)], r, r * (kind === 5 ? 0.6 : 0.78), 34 * q | 0, 0.82 / Math.sqrt(q), i + 2); }); }
  else if (kind === 2) { t.limb([0, 0, 0], [0, 2, 0], 0.22, 0.16, BARK); const n = 78 * q | 0; for (let i = 0; i < n; i++) { const k = i / n, a = i * 2.4, r = 1.15 * Math.pow(Math.sin(Math.min(1, k * 0.93 + 0.1) * Math.PI), 0.6) * (1 - k * 0.45); t.card([Math.cos(a) * r, 0.9 + k * 9.6, Math.sin(a) * r], [Math.cos(a), 0.45, Math.sin(a)], 0.62 / Math.sqrt(q), a, 0.4 + 0.3 * k); } }
  else if (kind === 3) {                                        // palmera canaria: tronco grueso y corona enorme
    const H = 5.6; t.limb([0, 0, 0], [0.05, 0.9, 0], 0.62, 0.46, PALM, 9); t.limb([0.05, 0.9, 0], [0.1, H - 0.9, 0.05], 0.46, 0.42, PALM, 9); t.limb([0.1, H - 0.9, 0.05], [0.05, H, 0], 0.5, 0.72, PALM, 9); const n = 64 * (q < 1 ? 0.6 : 1) | 0;
    for (let i = 0; i < n; i++) { const k = i / n; t.frond([0.05, H, 0], i * 2.4, 1.45 - k * 1.95, 3.9 * (0.85 + 0.25 * hash(i + 3)), 0.55 / (q < 1 ? 0.8 : 1), 1.25, 0.24 + 0.3 * (1 - k)); } }
  else if (kind === 4) {                                        // palmera alta de abanico con falda de hojas secas
    const H = 11.5; t.limb([0, 0, 0], [0.08, 1, 0], 0.36, 0.24, PALM, 7); t.limb([0.08, 1, 0], [0.22, H * 0.55, 0.08], 0.24, 0.2, PALM, 7); t.limb([0.22, H * 0.55, 0.08], [0.1, H, 0], 0.2, 0.2, PALM, 7); const c = [0.1, H, 0], n = 34 * (q < 1 ? 0.6 : 1) | 0;
    const aba = (a, e, L, s, C) => { const d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], u = [-Math.sin(a) * s, 0, Math.cos(a) * s], up = [-Math.cos(a) * Math.sin(e), Math.cos(e), -Math.sin(a) * Math.sin(e)], P = (i, j) => [c[0] + d[0] * j + u[0] * i, c[1] + d[1] * j + u[1] * i - 0.1 * j * j * Math.cos(e), c[2] + d[2] * j + u[2] * i]; t.quad(P(-1, L * 0.02), P(1, L * 0.02), P(1, L), P(-1, L), up, HOJA.abanico, C); };
    for (let i = 0; i < n; i++) { const k = i / n, sh = 0.28 + 0.3 * (1 - k); aba(i * 2.4, 1.4 - k * 1.9, 2 + 0.3 * hash(i), 0.95, [sh, sh, sh, 1]); }
    for (let i = 0; i < n; i++) { const k = i / n, a = i * 2.4 + 0.5, s = 0.55 + 0.5 * hash(i + 9), y = H - 0.3 - k * 2.6, r = 0.3 + 0.28 * (1 - k); t.quad([0.1 + Math.cos(a) * r * 1.6 + Math.sin(a) * 0.62, y - 1.5, Math.sin(a) * r * 1.6 - Math.cos(a) * 0.62], [0.1 + Math.cos(a) * r * 1.6 - Math.sin(a) * 0.62, y - 1.5, Math.sin(a) * r * 1.6 + Math.cos(a) * 0.62], [0.1 + Math.cos(a) * 0.2 - Math.sin(a) * 0.62, y + 0.2, Math.sin(a) * 0.2 + Math.cos(a) * 0.62], [0.1 + Math.cos(a) * 0.2 + Math.sin(a) * 0.62, y + 0.2, Math.sin(a) * 0.2 - Math.cos(a) * 0.62], [Math.cos(a), 0.2, Math.sin(a)], [0.5, 0.75, 0.75, 0.5], [2.9 * s, 1.75 * s, 2.3 * s, 2]); } }
  else if (kind === 6) {                                        // árbol grande de la plaza: tronco encalado que se abre en muchas ramas
    t.limb([0, 0, 0], [0.02, 0.5, 0], 0.85, 0.56, CAL, 9); t.limb([0.02, 0.5, 0], [0.05, 1.7, 0.03], 0.56, 0.5, CAL, 9); t.limb([0.05, 1.7, 0.03], [0.1, 3, 0.1], 0.5, 0.44, BARK, 9);
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3, r = 2.1 + hash(i + 2) * 0.9, y = 5.6 + hash(i + 7) * 1.8, m = [Math.cos(a) * r, y, Math.sin(a) * r]; t.limb([0.1, 2.85, 0.1], m, 0.27, 0.16, BARK, 6);
      for (let j = 0; j < 3; j++) { const b = a + (j - 1) * 0.75, R = 3.9 + hash(i * 5 + j) * 1.5 - (j === 1 ? 2 : 0), e = [Math.cos(b) * R, y + 1.9 + hash(i * 3 + j * 7) * 2 + (j === 1 ? 2 : 0), Math.sin(b) * R]; t.limb(m, e, 0.14, 0.05, BARK, 4); t.crown(e, 2, 1.3, 30 * q | 0, 0.66 / Math.sqrt(q), i * 3 + j, HOJA.pluma, 0.4); } t.crown([m[0] * 1.25, m[1] + 0.9, m[2] * 1.25], 1.7, 0.95, 16 * q | 0, 0.66 / Math.sqrt(q), i + 31, HOJA.pluma, 0.4); } }
  else if (kind === 7) {                                        // podado en hongo: tronco encalado, abanico de ramas y copa lisa
    t.limb([0, 0, 0], [0.04, 1.05, 0], 0.19, 0.15, CAL, 7); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i % 2 ? 1.25 : 0.75; t.limb([0.04, 1.0, 0], [Math.cos(a) * r * 0.5, 1.6, Math.sin(a) * r * 0.5], 0.09, 0.07, BARK, 4); t.limb([Math.cos(a) * r * 0.5, 1.6, Math.sin(a) * r * 0.5], [Math.cos(a) * r, 2.5, Math.sin(a) * r], 0.07, 0.04, BARK, 4); }
    t.nucleo([0, 2.75, 0], 1.75, 0.66, 0.3); t.crown([0, 2.75, 0], 1.98, 0.86, 150 * q | 0, 0.4 / Math.sqrt(q), 1, HOJA.ancha, 0.9); }
  else if (kind === 8) { t.nucleo([0, 0.7, 0], 0.92, 0.78, 0.32); t.crown([0, 0.72, 0], 1.04, 0.9, 70 * q | 0, 0.33 / Math.sqrt(q), 2, HOJA.ancha, 0.9); }
  return t.geo();
}
function far(kind) {                                            // silueta barata: < 60 triángulos
  const t = new T(), blob = (c, r, ry) => { const g = new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { const V = [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]); t.tri(V.map((v) => [c[0] + v[0] * r, c[1] + v[1] * ry, c[2] + v[2] * r]), V, [[-1, -1], [-1, -1], [-1, -1]], [0.62, 0.62, 0.62, 1]); } };
  if (kind === 6) { t.limb([0, 0, 0], [0, 1.7, 0], 0.6, 0.5, CAL, 4); t.limb([0, 1.7, 0], [0.3, 6, 0], 0.5, 0.25, BARK, 4); blob([0.4, 8.6, 0.2], 5.4, 2.4); blob([-0.6, 10, -0.4], 3.8, 2); } else if (kind === 8) blob([0, 0.7, 0], 1.05, 0.9); else if (kind === 0 || kind === 7) { t.limb([0, 0, 0], [0, 2.3, 0], 0.15, 0.1, CAL, 3); blob([0, 2.95, 0], 2.2, 0.95); } else if (kind === 1) { t.limb([0, 0, 0], [0, 4.5, 0], 0.4, 0.25, BARK, 3); blob([0.9, 6.3, 0.3], 3, 2.2); blob([-1.1, 6.8, 0.2], 2.8, 2.4); } else if (kind === 5) { t.limb([0, 0, 0], [0, 3.4, 0], 0.35, 0.2, BARK, 3); blob([0.2, 4.6, 0], 3.8, 1.6); }
  else if (kind === 2) { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832, b = ((i + 1) / 5) * 6.2832, A = [Math.cos(a) * 1.1, 1.2, Math.sin(a) * 1.1], B = [Math.cos(b) * 1.1, 1.2, Math.sin(b) * 1.1], m = [Math.cos(a + 0.6), 0.3, Math.sin(a + 0.6)]; t.tri([A, [0, 10.6, 0], B], [m, m, m], [[-1, -1], [-1, -1], [-1, -1]], [0.6, 0.6, 0.6, 1]); } }
  else { const H = kind === 4 ? 11.5 : 5.6; t.limb([0, 0, 0], [0, H, 0], kind === 4 ? 0.22 : 0.42, 0.25, PALM, 3); for (let i = 0; i < 7; i++) { const a = i * 0.9, L = kind === 4 ? 1.7 : 3, n = [0, 1, 0], p = [Math.cos(a) * L, H - 0.5 - (i % 2) * 0.5, Math.sin(a) * L]; const s = [-Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55], m = [p[0] * 0.55, H + 0.55, p[2] * 0.55]; t.tri([[0, H, 0], [m[0] + s[0], m[1], m[2] + s[2]], p], [n, n, n], [[-1, -1], [-1, -1], [-1, -1]], [0.7, 0.7, 0.7, 1]); t.tri([[0, H, 0], p, [m[0] - s[0], m[1], m[2] - s[2]]], [n, n, n], [[-1, -1], [-1, -1], [-1, -1]], [0.7, 0.7, 0.7, 1]); } }
  return t.geo();
}
const cache = {}, geo = (kind, lod) => (cache[`${kind}${lod}`] ||= lod ? far(kind) : near(kind));
let mat = null, depth = null;
function material() {
  if (mat) return mat; mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, fog: false }); const tex = arte.hojas;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uLeaf: tex, uBark: arte.corteza, uFog: shared.uFog, uCam: shared.uCam, uSunDir: shared.uSunDir, uSunCol: shared.uSunCol, uFogD: shared.uFogD, uNight: shared.uNight });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aLeaf; varying vec2 vUv2; varying vec4 vLeaf; varying vec3 vWP, vWN; varying vec3 vTint;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUv2 = uv; vLeaf = aLeaf; vTint = instanceColor; vec4 wp = instanceMatrix * vec4(transformed, 1.0); vWP = wp.xyz; vWN = normalize(mat3(instanceMatrix) * normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vUv2; varying vec4 vLeaf; varying vec3 vWP, vWN, vTint; uniform sampler2D uLeaf, uBark;\n${FOG_GLSL}`)
      .replace('#include <color_fragment>', `vec4 tx = texture2D(uLeaf, vUv2); vec3 bk = texture2D(uBark, vUv2).rgb; float lv = log2(max(length(dFdx(vUv2)), length(dFdy(vUv2))) * 1024.0);
  if (vLeaf.a < 0.5) diffuseColor.rgb = vLeaf.rgb * mix(vec3(1.0), mix(vec3(dot(bk, vec3(0.45))), bk, 0.45) * 19.0, vLeaf.r > 0.5 ? 0.22 : 0.75);
  else { bool hay = vUv2.x >= 0.0; if (hay && tx.a * (1.0 + max(lv, 0.0) * 0.16) < 0.42) discard;
    float mota = 0.72 + 0.56 * fract(sin(dot(floor(vWP * 2.2), vec3(12.9, 78.2, 37.7))) * 43758.5);
    diffuseColor.rgb = vLeaf.a > 1.5 ? tx.rgb * vLeaf.rgb : hay ? tx.rgb * (0.62 + 2.2 * vTint) * vLeaf.rgb * vec3(1.22, 1.24, 1.1) : vTint * vLeaf.rgb * mota; }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = normalize(vWN + vec3(0.0, 0.25, 0.0) * min(vLeaf.a, 1.0));')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n  float tr = min(vLeaf.a, 1.0) * pow(max(dot(normalize(vWP - uCam), uSunDir), 0.0), 2.0) * (1.0 - uNight); reflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * tr * 0.35;')
      .replace('#include <opaque_fragment>', 'outgoingLight = bruma(outgoingLight, vWP);\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'chalita-arbol-v3';
  depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); depth.onBeforeCompile = (s) => { s.uniforms.uLeaf = tex; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aLeaf; varying float vL; varying vec2 vUv2;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vUv2 = uv; vL = aLeaf.a;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vL; varying vec2 vUv2; uniform sampler2D uLeaf;').replace('#include <map_fragment>', 'if (vL > 0.5 && vUv2.x >= 0.0 && texture2D(uLeaf, vUv2).a < 0.4) discard;'); };
  return mat;
}
/** pts = [[x, z, escala, tipo], …]. Devuelve { group, lod(cerca) }: el diorama alterna el detalle según la distancia. */
export function treesMesh(pal, pts, groundAt, onlyNear = false) {
  const group = new THREE.Group(), sets = [new THREE.Group(), new THREE.Group()], by = {}; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  pts.forEach((pt, i) => { const r = hash(i * 29 + ((pt[0] * 3) | 0)), k = pt[3] ?? (r < 0.52 ? 1 : r < 0.72 ? 0 : r < 0.84 ? 2 : r < 0.9 ? 3 : r < 0.94 ? 4 : 5); (by[k] ||= []).push([pt, i]); });
  for (const [kind, L] of Object.entries(by)) for (const lod of onlyNear ? [0] : [0, 1]) {
    const im = new THREE.InstancedMesh(geo(+kind, lod), material(), L.length); im.customDepthMaterial = depth; im.castShadow = true; im.receiveShadow = true;
    L.forEach(([[x, z, k], i], n) => { const r = hash(i * 17 + ((x * 10) | 0)), kk = k ?? 0.8 + r * 0.5; e.set((hash(i * 41) - 0.5) * 0.06, r * 6.28, (hash(i * 43) - 0.5) * 0.06); q.setFromEuler(e); s.set(kk, kk * (0.9 + r * 0.25), kk); p.set(x, groundAt(x, z) - 0.1, z); im.setMatrixAt(n, m.compose(p, q, s)); const pal2 = +kind === 2 ? pal.treeDark : +kind >= 3 && +kind < 5 ? pal.treePalm : pal.treeA; col.copy(pal2).lerp(pal.treeB, hash(i * 5 + 1) * 0.8); if (+kind === 3 || +kind === 4) col.multiplyScalar(0.42); im.setColorAt(n, col); });
    im.computeBoundingSphere(); sets[lod].add(im);
  }
  group.add(sets[0], sets[1]); sets[1].visible = false; return { group, lod(nearby) { if (onlyNear) return; sets[0].visible = nearby; sets[1].visible = !nearby; } };
}
/** Plantas bajas, setos y rejas de un sitio: caras sueltas con el atlas (una sola llamada de dibujo). */
export const follaje = () => new T();
export function follajeMesh(t) {
  const im = new THREE.InstancedMesh(t.geo(), material(), 1); im.customDepthMaterial = depth; im.setMatrixAt(0, new THREE.Matrix4()); im.setColorAt(0, new THREE.Color(0.14, 0.14, 0.14)); im.receiveShadow = true; im.computeBoundingSphere(); return im;
}
