import * as THREE from 'three';
import { hash } from './mesh.js';
import { shared, FOG_GLSL, low } from './shader.js';

/* Árboles de Sucre, instanciados. Cada copa son ramilletes de hojas (tarjetas con alfa, textura dibujada por código)
   con normales de esfera para que la luz la envuelva. A lo lejos se cambia por una copa de pocos triángulos.
   Tipos: 0 ligustro podado en sombrilla (tronco encalado), 1 árbol grande (molle/ceibo), 2 ciprés, 3 palmera canaria, 4 palmera alta, 5 jacarandá. */

let leafTex = null;
function leaves() {
  if (leafTex) return leafTex; const N = 256, cv = document.createElement('canvas'); cv.width = N * 2; cv.height = N; const g = cv.getContext('2d'); let s = 7; const r = () => hash(s++ * 131 + 9);
  for (let i = 0; i < 190; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, v = 120 + r() * 135 | 0; g.save(); g.translate(x, y); g.rotate(r() * 6.28); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(0, 0, 13 + r() * 9, 5 + r() * 4, 0, 0, 7); g.fill(); g.restore(); }
  g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const t = i / 46, x = N + 14 + t * 228; for (const k of [-1, 1]) { const v = 140 + r() * 110 | 0, L = 104 * Math.pow(Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI), 0.55) + 8; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 5.5; g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 22, 128 + k * L); g.stroke(); } } g.strokeStyle = 'rgb(190,180,140)'; g.lineWidth = 7; g.beginPath(); g.moveTo(N + 4, 128); g.lineTo(2 * N - 10, 128); g.stroke();
  leafTex = new THREE.CanvasTexture(cv); leafTex.anisotropy = 4; return leafTex;
}

class T {                                                    // mini constructor: posición, normal, uv, color y bandera de hoja
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  tri(P, N, U, C) { for (let i = 0; i < 3; i++) { this.p.push(...P[i]); this.n.push(...N[i]); this.u.push(...U[i]); this.c.push(...C); } }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aLeaf', new THREE.Float32BufferAttribute(this.c, 4)); return g; }
  /** rama o tronco entre dos puntos. col = gris lineal; leaf = 0 */
  limb(a, b, r0, r1, col, seg = 6) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), x = new THREE.Vector3(1, 0, 0.3).cross(d).normalize(), z = d.clone().cross(x), q = (c, r, k) => { const t = (k / seg) * 6.2832, e = [x.x * Math.cos(t) + z.x * Math.sin(t), x.y * Math.cos(t) + z.y * Math.sin(t), x.z * Math.cos(t) + z.z * Math.sin(t)]; return [[c[0] + e[0] * r, c[1] + e[1] * r, c[2] + e[2] * r], e]; }; const U = [[-1, -1], [-1, -1], [-1, -1]];
    for (let k = 0; k < seg; k++) { const A = q(a, r0, k), B = q(a, r0, k + 1), C = q(b, r1, k + 1), D = q(b, r1, k); this.tri([A[0], C[0], B[0]], [A[1], C[1], B[1]], U, [...col, 0]); this.tri([A[0], D[0], C[0]], [A[1], D[1], C[1]], U, [...col, 0]); } }
  card(c, n, s, rot, sh, leaf = 1) { const N = new THREE.Vector3(...n).normalize(), x = new THREE.Vector3(Math.cos(rot), 0.35 * Math.sin(rot * 3), Math.sin(rot)).cross(N).normalize(), y = N.clone().cross(x), P = (i, j) => [c[0] + (x.x * i + y.x * j) * s, c[1] + (x.y * i + y.y * j) * s, c[2] + (x.z * i + y.z * j) * s], nn = [N.x, N.y, N.z]; const a = P(-1, -1), b = P(1, -1), d = P(1, 1), e = P(-1, 1); this.tri([a, b, d], [nn, nn, nn], [[0, 0], [0.5, 0], [0.5, 1]], [sh, sh, sh, leaf]); this.tri([a, d, e], [nn, nn, nn], [[0, 0], [0.5, 1], [0, 1]], [sh, sh, sh, leaf]); }
  /** copa: tarjetas repartidas en un elipsoide, orientadas hacia afuera; más oscuras abajo y adentro. */
  crown(c, r, ry, n, s, seed) { for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + seed, k = 0.72 + 0.28 * hash(seed * 77 + i), q = Math.sqrt(1 - y * y), d = [q * Math.cos(a), y, q * Math.sin(a)], o = [d[0] + (hash(i + seed * 9) - 0.5) * 0.9, d[1] * 1.1 + 0.25, d[2] + (hash(i * 3 + seed) - 0.5) * 0.9]; this.card([c[0] + d[0] * r * k, c[1] + d[1] * ry * k, c[2] + d[2] * r * k], o, s * (0.8 + 0.4 * hash(i * 5 + seed)), a * 1.7, 0.45 + 0.35 * (y * 0.5 + 0.5) + 0.2 * k); } }
  frond(c, a, up, L, w, droop, sh) { const n = 5; let p = c.slice(), e = up; const dir = [Math.cos(a), Math.sin(a)], sd = [-Math.sin(a) * w, 0, Math.cos(a) * w]; for (let i = 0; i < n; i++) { const l = L / n, q = [p[0] + dir[0] * Math.cos(e) * l, p[1] + Math.sin(e) * l, p[2] + dir[1] * Math.cos(e) * l], nn = [-dir[0] * Math.sin(e) * 0.5, 0.9, -dir[1] * Math.sin(e) * 0.5]; const V = (b, s) => [b[0] + sd[0] * s, b[1] - 0.12 * w * Math.abs(s), b[2] + sd[2] * s], u0 = 0.5 + (i / n) * 0.5, u1 = 0.5 + ((i + 1) / n) * 0.5, N = [nn, nn, nn], C = [sh, sh, sh, 1]; for (const s of [-1, 1]) { const v = 0.5 + s * 0.48; this.tri([p, q, V(q, s)], N, [[u0, 0.5], [u1, 0.5], [u1, v]], C); this.tri([p, V(q, s), V(p, s)], N, [[u0, 0.5], [u1, v], [u0, v]], C); } p = q; e -= droop / n; } }
}
const BARK = [0.16, 0.12, 0.09], CAL = [0.75, 0.73, 0.68], PALM = [0.2, 0.16, 0.12];
function near(kind) {
  const t = new T(), q = low.value ? 0.55 : 1;
  if (kind === 0) { t.limb([0, 0, 0], [0.05, 1.1, 0], 0.16, 0.13, CAL); for (let i = 0; i < 5; i++) { const a = i * 1.257; t.limb([0.05, 1.1, 0], [Math.cos(a) * 1.1, 2.5, Math.sin(a) * 1.1], 0.1, 0.05, BARK, 4); } t.crown([0, 2.95, 0], 1.95, 0.85, 64 * q | 0, 0.72 / Math.sqrt(q), 1); }
  else if (kind === 1 || kind === 5) { const h = kind === 5 ? 2.6 : 3.2; t.limb([0, 0, 0], [0.2, h, 0.1], 0.42, 0.28, BARK, 7); const bs = [[2.1, 6.2, 0.6, 2.3], [-1.9, 6.6, 1.1, 2.4], [0.3, 6, -2.2, 2.2], [0.2, 8.2, 0.2, 2.5], [-0.9, 5.6, 2.3, 1.7]]; bs.forEach(([x, y, z, r], i) => { const yy = kind === 5 ? 3.2 + (y - 5.6) * 0.75 + 1 : y; t.limb([0.2, h, 0.1], [x * 0.8, yy - 0.6, z * 0.8], 0.2, 0.07, BARK, 5); t.crown([x * (kind === 5 ? 1.25 : 1), yy, z * (kind === 5 ? 1.25 : 1)], r, r * (kind === 5 ? 0.6 : 0.78), 22 * q | 0, 1.05 / Math.sqrt(q), i + 2); }); }
  else if (kind === 2) { t.limb([0, 0, 0], [0, 2, 0], 0.22, 0.16, BARK); const n = 78 * q | 0; for (let i = 0; i < n; i++) { const k = i / n, a = i * 2.4, r = 1.15 * Math.pow(Math.sin(Math.min(1, k * 0.93 + 0.1) * Math.PI), 0.6) * (1 - k * 0.45); t.card([Math.cos(a) * r, 0.9 + k * 9.6, Math.sin(a) * r], [Math.cos(a), 0.45, Math.sin(a)], 0.62 / Math.sqrt(q), a, 0.5 + 0.4 * k); } }
  else { const tall = kind === 4, H = tall ? 9.5 : 4.6, r = tall ? 0.2 : 0.42; t.limb([0, 0, 0], [0.1, H * 0.5, 0.05], r * 1.25, r, PALM, 7); t.limb([0.1, H * 0.5, 0.05], [0.05, H, 0], r, r * 1.05, PALM, 7); if (!tall) t.crown([0.05, H + 0.1, 0], 0.6, 0.5, 10, 0.4, 3); const n = (tall ? 26 : 44) * (q < 1 ? 0.6 : 1) | 0, c = [0.05, H, 0]; for (let i = 0; i < n; i++) { const k = i / n; t.frond(c, i * 2.4, 1.35 - k * (tall ? 2 : 1.75), (tall ? 2 : 3.7) * (0.85 + 0.3 * hash(i + 3)), (tall ? 0.5 : 0.5), tall ? 1.1 : 1.25, 0.55 + 0.4 * (1 - k)); } if (tall) for (let i = 0; i < 12; i++) t.card([0.05 + Math.cos(i) * 0.35, H - 0.5 - (i % 4) * 0.45, Math.sin(i) * 0.35], [Math.cos(i), -0.3, Math.sin(i)], 0.5, i, 0.35); }
  return t.geo();
}
function far(kind) {                                            // silueta barata: < 60 triángulos
  const t = new T(), blob = (c, r, ry) => { const g = new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { const V = [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]); t.tri(V.map((v) => [c[0] + v[0] * r, c[1] + v[1] * ry, c[2] + v[2] * r]), V, [[-1, -1], [-1, -1], [-1, -1]], [0.62, 0.62, 0.62, 1]); } };
  if (kind === 0) { t.limb([0, 0, 0], [0, 2.3, 0], 0.15, 0.1, CAL, 3); blob([0, 2.95, 0], 2.2, 0.95); } else if (kind === 1) { t.limb([0, 0, 0], [0, 4.5, 0], 0.4, 0.25, BARK, 3); blob([0.9, 6.3, 0.3], 3, 2.2); blob([-1.1, 6.8, 0.2], 2.8, 2.4); } else if (kind === 5) { t.limb([0, 0, 0], [0, 3.4, 0], 0.35, 0.2, BARK, 3); blob([0.2, 4.6, 0], 3.8, 1.6); }
  else if (kind === 2) { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832, b = ((i + 1) / 5) * 6.2832, A = [Math.cos(a) * 1.1, 1.2, Math.sin(a) * 1.1], B = [Math.cos(b) * 1.1, 1.2, Math.sin(b) * 1.1], m = [Math.cos(a + 0.6), 0.3, Math.sin(a + 0.6)]; t.tri([A, [0, 10.6, 0], B], [m, m, m], [[-1, -1], [-1, -1], [-1, -1]], [0.6, 0.6, 0.6, 1]); } }
  else { const H = kind === 4 ? 9.5 : 4.6; t.limb([0, 0, 0], [0, H, 0], kind === 4 ? 0.22 : 0.42, 0.25, PALM, 3); for (let i = 0; i < 7; i++) { const a = i * 0.9, L = kind === 4 ? 1.7 : 3, n = [0, 1, 0], p = [Math.cos(a) * L, H - 0.5 - (i % 2) * 0.5, Math.sin(a) * L]; const s = [-Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55], m = [p[0] * 0.55, H + 0.55, p[2] * 0.55]; t.tri([[0, H, 0], [m[0] + s[0], m[1], m[2] + s[2]], p], [n, n, n], [[-1, -1], [-1, -1], [-1, -1]], [0.7, 0.7, 0.7, 1]); t.tri([[0, H, 0], p, [m[0] - s[0], m[1], m[2] - s[2]]], [n, n, n], [[-1, -1], [-1, -1], [-1, -1]], [0.7, 0.7, 0.7, 1]); } }
  return t.geo();
}
const cache = {}, geo = (kind, lod) => (cache[`${kind}${lod}`] ||= lod ? far(kind) : near(kind));
let mat = null, depth = null;
function material() {
  if (mat) return mat; mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, fog: false }); const tex = { value: leaves() };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uLeaf: tex, uFog: shared.uFog, uCam: shared.uCam, uSunDir: shared.uSunDir, uSunCol: shared.uSunCol, uFogD: shared.uFogD, uNight: shared.uNight });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aLeaf; varying vec2 vUv2; varying vec4 vLeaf; varying vec3 vWP, vWN; varying vec3 vTint;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUv2 = uv; vLeaf = aLeaf; vTint = instanceColor; vec4 wp = instanceMatrix * vec4(transformed, 1.0); vWP = wp.xyz; vWN = normalize(mat3(instanceMatrix) * normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vUv2; varying vec4 vLeaf; varying vec3 vWP, vWN, vTint; uniform sampler2D uLeaf;\n${FOG_GLSL}`)
      .replace('#include <color_fragment>', `vec3 lc = vec3(1.0); if (vUv2.x >= 0.0) { vec4 tx = texture2D(uLeaf, vUv2); float lv = log2(max(length(dFdx(vUv2)), length(dFdy(vUv2))) * 512.0); if (tx.a * (1.0 + max(lv, 0.0) * 0.3) < 0.45) discard; lc = vec3(tx.r / max(tx.a, 0.3)) * 1.25; }
  diffuseColor.rgb = vLeaf.a > 0.5 ? vTint * vLeaf.rgb * lc * 1.25 : vLeaf.rgb;`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = normalize(vWN + vec3(0.0, 0.25, 0.0) * vLeaf.a);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n  float tr = vLeaf.a * pow(max(dot(normalize(vWP - uCam), uSunDir), 0.0), 2.0) * (1.0 - uNight); reflectedLight.directDiffuse += diffuseColor.rgb * uSunCol * tr * 0.35;')
      .replace('#include <opaque_fragment>', 'outgoingLight = bruma(outgoingLight, vWP);\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'chalita-arbol-v2';
  depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); depth.onBeforeCompile = (s) => { s.uniforms.uLeaf = tex; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vUv2;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vUv2 = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vUv2; uniform sampler2D uLeaf;').replace('#include <map_fragment>', 'if (vUv2.x >= 0.0 && texture2D(uLeaf, vUv2).a < 0.4) discard;'); };
  return mat;
}
/** pts = [[x, z, escala, tipo], …]. Devuelve { group, lod(cerca) }: el diorama alterna el detalle según la distancia. */
export function treesMesh(pal, pts, groundAt, onlyNear = false) {
  const group = new THREE.Group(), sets = [new THREE.Group(), new THREE.Group()], by = {}; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  pts.forEach((pt, i) => { const r = hash(i * 29 + ((pt[0] * 3) | 0)), k = pt[3] ?? (r < 0.52 ? 1 : r < 0.72 ? 0 : r < 0.84 ? 2 : r < 0.9 ? 3 : r < 0.94 ? 4 : 5); (by[k] ||= []).push([pt, i]); });
  for (const [kind, L] of Object.entries(by)) for (const lod of onlyNear ? [0] : [0, 1]) {
    const im = new THREE.InstancedMesh(geo(+kind, lod), material(), L.length); im.customDepthMaterial = depth; im.castShadow = true; im.receiveShadow = true;
    L.forEach(([[x, z, k], i], n) => { const r = hash(i * 17 + ((x * 10) | 0)), kk = k ?? 0.8 + r * 0.5; e.set((hash(i * 41) - 0.5) * 0.06, r * 6.28, (hash(i * 43) - 0.5) * 0.06); q.setFromEuler(e); s.set(kk, kk * (0.9 + r * 0.25), kk); p.set(x, groundAt(x, z) - 0.1, z); im.setMatrixAt(n, m.compose(p, q, s)); const pal2 = +kind === 2 ? pal.treeDark : +kind >= 3 && +kind < 5 ? pal.treePalm : pal.treeA; im.setColorAt(n, col.copy(pal2).lerp(pal.treeB, hash(i * 5 + 1) * 0.8)); });
    im.computeBoundingSphere(); sets[lod].add(im);
  }
  group.add(sets[0], sets[1]); sets[1].visible = false; return { group, lod(nearby) { if (onlyNear) return; sets[0].visible = nearby; sets[1].visible = !nearby; } };
}
