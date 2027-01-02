import * as THREE from 'three';
import { token } from '../../config/categories.js';
import { MeshBuilder, soltar, M, rgb, hash, cap, gable, hip, orientN } from './mesh.js';
import { sceneMaterial, sceneUniforms, shared, low, FOG_GLSL } from './shader.js';
import { treesMesh } from './trees.js';
import { PLAZA } from './monumentos/plaza25.js';
import { inPoly } from './monumentos/util.js';

/* Mundo de Sucre: relieve hasta los cerros del horizonte, casas, calles, parques, árboles y faroles, armado por código desde
   los datos abiertos de scripts/zona3d/build.py. Colores: tokens.css (--scene-*). Unidades: metros; x este, z sur, y arriba. */

export const DM = 10;

export const palette = () => {
  const c = (n) => new THREE.Color(token(n));
  return {
    wall: ['--scene-wall-a', '--scene-wall-b', '--scene-wall-c', '--scene-wall-d'].map(c), wallW: [0.52, 0.2, 0.2, 0.08],
    roof: ['--scene-roof-a', '--scene-roof-b', '--scene-roof-c'].map(c), flat: c('--scene-roof-flat'),
    road: ['--scene-road-main', '--scene-road-main', '--scene-road-minor', '--scene-road-minor', '--scene-paving', '--scene-paving'].map(c), sidewalk: c('--scene-sidewalk'),
    groundA: c('--scene-ground-a'), groundB: c('--scene-ground-b'), groundHigh: c('--scene-ground-high'),
    grass: c('--scene-grass'), pitch: c('--scene-pitch'), treeA: c('--scene-tree-a'), treeB: c('--scene-tree-b'), treeDark: c('--scene-tree-dark'), treePalm: c('--scene-tree-palm'),
    sun: c('--scene-sun'), ambSky: c('--scene-amb-sky'), ambGround: c('--scene-amb-ground'),
    skyTop: c('--scene-sky-top'), skyBottom: c('--scene-sky-bottom'), fog: c('--scene-fog'),
    soil: ['--scene-soil-a', '--scene-soil-b', '--scene-soil-c'].map(c), plinth: c('--scene-plinth'), trim: c('--scene-trim'),
    stone: c('--scene-stone'), stoneL: c('--scene-stone-light'), plaster: c('--scene-plaster'), paving: c('--scene-paving'), water: c('--scene-water'),
    bronze: c('--scene-bronze'), iron: c('--scene-iron'), wood: c('--scene-wood'), metal: c('--scene-roof-metal'), shadow: c('--scene-pin-shadow'), asphalt: c('--scene-asphalt'),
    lm: Object.fromEntries(Object.entries({ white: 'white', stoneD: 'stone-dark', rose: 'stone-rose', vault: 'vault', verdin: 'urn', gober: 'gober', dome: 'dome', domeB: 'dome-blue', green: 'green', losa: 'slab', losaR: 'slab-red', losaG: 'slab-dark', losaA: 'slab-blue', amarillo: 'curb-yellow', oro: 'gold-stone', bronceO: 'bronze-dark', banca: 'bench', cal: 'lime', basura: 'bin', glorieta: 'glorieta', theatre: 'theatre', eiffel: 'eiffel', woodL: 'wood-light', lamp: 'lamp', flagR: 'flag-red', flagY: 'flag-yellow', flagG: 'flag-green', glass: 'glass' }).map(([k, t]) => [k, c(`--scene-${t}`)])),
  };
};

/* ───────────── relieve ───────────── */
const undiff = (h, n) => { const a = new Float32Array(n * n); for (let r = 0; r < n; r++) { let v = 0; for (let c = 0; c < n; c++) { v += h[r * n + c]; a[r * n + c] = v / DM; } } return a; };
/** t = terrain.json. densidad(x, z) → 0..1 (suelo de ciudad). Devuelve { group, groundAt, lift }. */
export function buildTerrain(t, pal, densidad) {
  const H = undiff(t.h, t.n), F = undiff(t.far.h, t.far.n), group = new THREE.Group(), uni = sceneUniforms(), mat = sceneMaterial(uni), tmp = new THREE.Color(), city = pal.asphalt.clone().lerp(pal.groundA, 0.45);
  const make = (A, n, half, c0, r0, cells, step, skirt, skip) => {
    const s = (2 * half) / (n - 1), m = cells / step + 1, e = skirt ? 1 : 0, w = m + 2 * e, nv = w * w, P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4).fill(255), Q = new Uint8Array(nv * 4), A2 = new Float32Array(nv * 2), W = new Uint16Array(nv * 2), I = [];
    const h = (r, c) => A[Math.min(Math.max(r, 0), n - 1) * n + Math.min(Math.max(c, 0), n - 1)];
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i, a = Math.min(Math.max(i - e, 0), m - 1), b = Math.min(Math.max(j - e, 0), m - 1), c = c0 + a * step, r = r0 + b * step, falda = e && (i === 0 || j === 0 || i === w - 1 || j === w - 1), x = -half + c * s, z = -half + r * s, y = h(r, c) - (skip && Math.max(Math.abs(x), Math.abs(z)) < t.half - 1 ? 260 : 0);          // el anillo lejano se mete por debajo del terreno de la ciudad: sin rendijas
      P[k * 3] = x; P[k * 3 + 1] = y - (falda ? skirt : 0); P[k * 3 + 2] = z;
      const gx = (h(r, c + step) - h(r, c - step)) / (2 * s * step), gz = (h(r + step, c) - h(r - step, c)) / (2 * s * step), l = Math.hypot(gx, 1, gz); N[k * 4] = (-gx / l) * 127; N[k * 4 + 1] = 127 / l; N[k * 4 + 2] = (-gz / l) * 127;
      const slope = 1 - 1 / l, mix = 0.5 + 0.5 * Math.sin(x * 0.011 + Math.cos(z * 0.017) * 2); tmp.copy(pal.groundA).lerp(pal.groundB, Math.min(1, mix * 0.6 + slope * 2)).lerp(pal.groundHigh, THREE.MathUtils.smoothstep(y, 60, 420) * 0.8); const d = Math.abs(x) < 6000 && Math.abs(z) < 6000 ? densidad(x, z) : 0; if (d > 0) tmp.lerp(city, d * 0.75);
      C[k * 4] = Math.sqrt(tmp.r) * 255; C[k * 4 + 1] = Math.sqrt(tmp.g) * 255; C[k * 4 + 2] = Math.sqrt(tmp.b) * 255; Q[k * 4] = M.GROUND; Q[k * 4 + 1] = d * 255; Q[k * 4 + 3] = 1;
    }
    for (let j = 0; j < w - 1; j++) for (let i = 0; i < w - 1; i++) { if (skip?.(i, j)) continue; const a = j * w + i, b = a + 1, d = a + w; I.push(a, d, b, b, d, d + 1); }
    const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aCol', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aA', new THREE.BufferAttribute(A2, 2)); g.setAttribute('aB', new THREE.BufferAttribute(Q, 4)); g.setAttribute('aW', new THREE.BufferAttribute(W, 2)); g.computeBoundingSphere(); soltar(g);
    const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; return mesh;
  };
  const T = 40, tiles = [], step = (2 * t.half) / (t.n - 1);
  for (let r = 0; r + T < t.n; r += T) for (let c = 0; c + T < t.n; c += T) {
    const fine = make(H, t.n, t.half, c, r, T, 1, 30), coarse = make(H, t.n, t.half, c, r, T, 4, 30); coarse.visible = false; group.add(fine, coarse); tiles.push({ fine, coarse, x: -t.half + (c + T / 2) * step, z: -t.half + (r + T / 2) * step });
  }
  const fs = low.value ? 2 : 1, fst = (2 * t.far.half) / (t.far.n - 1), inner = t.half - 1; const far = make(F, t.far.n, t.far.half, 0, 0, t.far.n - 1, fs, 0, (i, j) => { const x = -t.far.half + (i + 0.5) * fs * fst, z = -t.far.half + (j + 0.5) * fs * fst; return Math.abs(x) < inner - 2 * fs * fst && Math.abs(z) < inner - 2 * fs * fst; }); far.receiveShadow = false; group.add(far);
  const n = t.n, groundAt = (x, z) => {                                    // misma triangulación que se dibuja
    const u = Math.min(Math.max((x + t.half) / step, 0), n - 1.001), v = Math.min(Math.max((z + t.half) / step, 0), n - 1.001), c = u | 0, r = v | 0, fu = u - c, fv = v - r, k = r * n + c, a = H[k], b = H[k + 1], d = H[k + n], e = H[k + n + 1];
    return fu + fv <= 1 ? a + (b - a) * fu + (d - a) * fv : e + (d - e) * (1 - fu) + (b - e) * (1 - fv);
  };
  const lift = (x, z) => { let s = 0, w = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const k = 1 / (1 + i * i + j * j); s += groundAt(x + i * 25, z + j * 25) * k; w += k; } return s / w; };   // altura suavizada que sigue la cámara
  const lod = (x, z, R) => { for (const q of tiles) { const near = Math.hypot(q.x - x, q.z - z) < R; q.fine.visible = near; q.coarse.visible = !near; } };
  return { group, groundAt, lift, lod };
}

/* ───────────── cielo: degradado, sol, nubes y estrellas ───────────── */
export function skyDome(pal) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { top: { value: pal.skyTop }, bottom: { value: pal.skyBottom }, uCam: shared.uCam, uSunDir: shared.uSunDir, uSunCol: shared.uSunCol, uNight: shared.uNight },
    vertexShader: 'uniform vec3 uCam; varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * vec4(position * 15000.0 + uCam, 1.0); }',
    fragmentShader: `uniform vec3 top, bottom, uSunDir, uSunCol; uniform float uNight; varying vec3 vD;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.07 + 17.3; a *= 0.5; } return s; }
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0), s = max(dot(d, uSunDir), 0.0); vec3 c = mix(bottom, top, 1.0 - exp(-y * 3.4));
        c += uSunCol * (pow(s, 3500.0) * 2.5 + pow(s, 24.0) * 0.16) * (1.0 - uNight);
        if (d.y > 0.02) { vec2 p = d.xz / (d.y + 0.12); float q = fbm(p * 0.75 + 3.0), k = smoothstep(0.5, 0.74, q) * smoothstep(0.02, 0.22, d.y); float luz = clamp((q - fbm(p * 0.75 + 3.0 + uSunDir.xz * 0.12)) * 3.0 + 0.75, 0.45, 1.0);
          c = mix(c, mix(vec3(luz) * vec3(1.0, 0.985, 0.96), top * 1.8 + 0.01, uNight), k * mix(0.85, 0.5, uNight));
          vec2 g = d.xz / (1.0 + d.y) * 160.0, e = fract(g) - 0.5; float r = h(floor(g)); c += uNight * step(0.965, r) * smoothstep(0.16, 0.0, length(e)) * (1.0 - k) * smoothstep(0.05, 0.3, d.y) * (0.4 + r * 0.6) * 0.8; }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide, depthWrite: false, depthTest: false, fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat); mesh.renderOrder = -20; mesh.frustumCulled = false; return mesh;
}

/* ───────────── casas ───────────── */
const up = [0, 1, 0], down = [0, -1, 0];
const pick = (cols, w, r) => { let a = 0; for (let i = 0; i < cols.length; i++) { a += w[i]; if (r < a) return cols[i]; } return cols[0]; };
const CENTRO = [0.62, 0.34, 0.04, 0], BARRIO = [0.44, 0.24, 0.22, 0.1];
const roofTone = (pal, r, q) => rgb(pick(pal.roof, [0.4, 0.35, 0.25], r), 0.86 + q * 0.24);

/** Faldón de teja visto desde abajo y desde arriba: teja, canto y cielo raso de madera del alero. */
function faldon(B, e0, e1, r1, r0, tono, mad) {
  B.set({ m: M.ROOF }); B.quad(e0, e1, r1, r0, orientN(e0, e1, r1, up), tono); const t = 0.13, d = (p) => [p[0], p[1] - t, p[2]];
  B.set({ m: M.FLAT }); const n = orientN(e0, e1, d(e1), [e0[0] - r0[0], 0, e0[2] - r0[2]]); B.quad(e0, e1, d(e1), d(e0), n, tono.map((v) => v * 0.75));
  B.set({ m: M.WOOD }); const k = 0.16, q0 = d(e0), q1 = d(e1), s0 = [e0[0] + (r0[0] - e0[0]) * k, e0[1] + (r0[1] - e0[1]) * k - t, e0[2] + (r0[2] - e0[2]) * k], s1 = [e1[0] + (r1[0] - e1[0]) * k, e1[1] + (r1[1] - e1[1]) * k - t, e1[2] + (r1[2] - e1[2]) * k]; B.quad(q0, q1, s1, s0, down, mad);
}
/** Lote de frente de manzana del centro: casa de teja alineada a la vereda (o muro con albardilla de teja). Alturas y división: ESTIMADAS. */
function addLot(B, D, l, i, meta, pal) {
  const [g10, h10, muro, q10] = l, g = g10 / DM, H = g + h10 / DM, q = [0, 1, 2, 3].map((k) => [q10[k * 2] / DM, q10[k * 2 + 1] / DM]), r = (n) => hash(i * 97 + n * 31 + g10 + q10[0]);
  const [a, b, c, d] = q, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, t = [dx / L, dz / L], o = [t[1], -t[0]], cx = (a[0] + c[0]) / 2, cz = (a[1] + c[1]) / 2, delay = (Math.hypot(cx - meta.cx, cz - meta.cz) / 360) * 0.7 + r(1) * 0.35;
  const col = rgb(pick(pal.wall, CENTRO, r(2)), 0.97 + r(3) * 0.05), tono = roofTone(pal, r(4), r(5)), mad = rgb(pal.wood, 0.55), P = (p, y, off = 0) => [p[0] + o[0] * off, y, p[1] + o[1] * off];
  if (muro) { const w = 0.4, e = P(a, 0, -w), f = P(b, 0, -w), A2 = [e[0], e[2]], B2 = [f[0], f[2]]; B.set({ g, d: delay, r: r(6), est: 0, top: H, m: M.PLASTER }); B.wall(a, b, g - 2, H, [o[0], 0, o[1]], col, col, 0, 0); B.wall(B2, A2, g - 2, H, [-o[0], 0, -o[1]], col, col, 0, 0); B.set({ m: M.ROOF }); const m0 = P(a, H + 0.32, -w / 2), m1 = P(b, H + 0.32, -w / 2), f0 = P(a, H, 0.18), f1 = P(b, H, 0.18), b0 = P(a, H, -w - 0.18), b1 = P(b, H, -w - 0.18); B.quad(f0, f1, m1, m0, orientN(f0, f1, m1, up), tono); B.quad(b0, b1, m1, m0, orientN(b0, b1, m1, up), tono); return; }
  const fondo = (Math.hypot(d[0] - a[0], d[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 2, pend = 0.38 + r(7) * 0.2, rise = (fondo / 2) * pend, al = 0.6 + r(8) * 0.2, R1 = H + rise, m0 = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], m1 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
  const dos = h10 > 60, corrido = dos && L > 7 && r(9) < 0.42; B.set({ g, d: delay, r: r(6), est: corrido ? 2 : 0, top: H, m: M.FACADE });
  B.wall(a, b, g - 2, H, [o[0], 0, o[1]], col); B.set({ est: 0 }); B.wall(c, d, g - 2, H, [-o[0], 0, -o[1]], col);
  B.set({ m: M.PLASTER }); for (const [p, s, k, m] of [[b, c, 1, m1], [d, a, -1, m0]]) { const l2 = Math.hypot(s[0] - p[0], s[1] - p[1]) || 1, n = [(s[1] - p[1]) / l2, 0, -(s[0] - p[0]) / l2]; B.wall(p, s, g - 2, H, n, col, col, 0, 0); B.tri([p[0], H, p[1]], [s[0], H, s[1]], [m[0], R1, m[1]], n, col); }
  const M0 = [m0[0], R1, m0[1]], M1 = [m1[0], R1, m1[1]]; faldon(B, P(a, H - al * pend, al), P(b, H - al * pend, al), M1, M0, tono, mad); faldon(B, P(d, H - 0.4 * pend, -0.4), P(c, H - 0.4 * pend, -0.4), M1, M0, tono, mad);
  const bx = (T, u0, u1, y0, y1, d0, d1, cc, m, caras = 'fabs') => { const p = (u, y, e) => [a[0] + t[0] * u + o[0] * e, y, a[1] + t[1] * u + o[1] * e]; T.set({ m }); if (caras.includes('f')) T.quad(p(u0, y0, d1), p(u1, y0, d1), p(u1, y1, d1), p(u0, y1, d1), [o[0], 0, o[1]], cc); if (caras.includes('a')) T.quad(p(u0, y1, d0), p(u1, y1, d0), p(u1, y1, d1), p(u0, y1, d1), up, cc); if (caras.includes('b')) T.quad(p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1), down, cc); if (caras.includes('s')) { T.quad(p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0), [-t[0], 0, -t[1]], cc); T.quad(p(u1, y0, d0), p(u1, y0, d1), p(u1, y1, d1), p(u1, y1, d0), [t[0], 0, t[1]], cc); } };
  if (corrido) {                                                          // balcón corrido de madera con tejadillo
    const w = Math.min(L - 1.6, 4 + r(10) * 6), u0 = (L - w) * (0.25 + r(11) * 0.5), u1 = u0 + w, y = g + (H - g) / 2, mc = rgb(r(12) < 0.6 ? pal.wood : pal.lm.woodL), prof = 0.95;
    bx(B, u0, u1, y - 0.14, y, 0, prof, mc, M.WOOD); bx(B, u0, u1, y + 0.9, y + 1.0, prof - 0.1, prof, mc, M.WOOD); bx(B, u0, u1, y, y + 0.42, prof - 0.06, prof - 0.02, mc, M.WOOD, 'fa');
    const n = Math.max(2, Math.round(w / 2)); for (let k = 0; k <= n; k++) { const u = u0 + 0.06 + ((w - 0.12) * k) / n; bx(B, u - 0.06, u + 0.06, y, y + 2.5, prof - 0.12, prof, mc, M.WOOD, 'fs'); bx(D, u - 0.07, u + 0.07, y - 0.42, y - 0.14, 0, prof * 0.7, mc, M.WOOD, 'fbs'); }
    const nb = Math.floor(w / 0.2); D.set({ g, d: delay, r: 0.5, est: 0, top: H }); for (let k = 1; k < nb; k++) { const u = u0 + (w * k) / nb; bx(D, u - 0.025, u + 0.025, y + 0.42, y + 0.9, prof - 0.07, prof - 0.02, mc, M.WOOD, 'fs'); }
    const e0 = P([a[0] + t[0] * (u0 - 0.15), a[1] + t[1] * (u0 - 0.15)], y + 2.45, prof + 0.25), e1 = P([a[0] + t[0] * (u1 + 0.15), a[1] + t[1] * (u1 + 0.15)], y + 2.45, prof + 0.25); faldon(B, e0, e1, [e1[0] - o[0] * 1.2, y + 2.95, e1[2] - o[1] * 1.2], [e0[0] - o[0] * 1.2, y + 2.95, e0[2] - o[1] * 1.2], tono, mad);
  }
  D.set({ g, d: delay, r: r(13), est: 0, top: H }); const nc = Math.floor(L / 0.62); for (let k = 0; k <= nc; k++) { const u = 0.1 + ((L - 0.2) * k) / nc; bx(D, u - 0.06, u + 0.06, H - al * pend - 0.1, H - 0.14, 0, al - 0.08, mad, M.WOOD, 'fbs'); }   // canes
  bx(D, 0, L, H - 0.62, H - 0.42, 0, 0.1, col, M.PLASTER, 'fab');                                                                         // cornisa bajo los canes
}
/** Huella real (Overture): interiores de manzana y barrios. */
function addBuilding(B, b, i, meta, pal) {
  const [g10, h10, kind, ox10, oz10, hw10, hd10, ang1000, real, poly10, zona, ins] = b, g = g10 / DM, H = g + h10 / DM, ox = ox10 / DM, oz = oz10 / DM, hw = hw10 / DM, hd = hd10 / DM, ang = ang1000 / 1000;
  const r1 = hash(i * 7 + g10), r2 = hash(i * 13 + h10 + 5), r3 = hash(i * 31 + 3), moderna = zona === 2, col = rgb(pick(pal.wall, moderna ? BARRIO : CENTRO, r1), 0.94 + r2 * 0.08), n = poly10.length / 2, poly = []; for (let k = 0; k < n; k++) poly.push([poly10[k * 2] / DM, poly10[k * 2 + 1] / DM]);
  const mat = moderna ? M.FACADE2 : M.FACADE; B.set({ g, d: (Math.hypot(ox - meta.cx, oz - meta.cz) / 360) * 0.7 + r3 * 0.35, m: mat, r: r2, est: real === 1 ? 1 : 0, top: H }); const par = kind === 0 ? 0.35 : 0;
  for (let k = 0; k < n; k++) { const p = poly[k], q = poly[(k + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); if (L > 0.05) B.wall(p, q, g - 2.5, H + par, [dz / L, 0, -dx / L], col); }
  const tono = roofTone(pal, r2, r3);
  if (kind === 0) { B.set({ m: M.AZOTEA }); cap(B, poly, H, rgb(pal.flat, 0.9 + r2 * 0.14)); return; }
  if (kind === 3 && ins?.length >= 6) {                                       // crujías de teja alrededor de un patio (o techo truncado si es chico)
    const inn = []; for (let k = 0; k < ins.length; k += 2) inn.push([ins[k] / DM, ins[k + 1] / DM]); const v2 = (p) => new THREE.Vector2(p[0], p[1]), A = poly.map(v2), I = inn.map(v2), all = A.concat(I); let ar = 0; inn.forEach((p, k) => { const q = inn[(k + 1) % inn.length]; ar += p[0] * q[1] - q[0] * p[1]; }); ar = Math.abs(ar / 2);
    let dd = 1e9; for (const p of inn) for (let k = 0; k < n; k++) { const a = poly[k], c = poly[(k + 1) % n], ex = c[0] - a[0], ez = c[1] - a[1], tt = Math.min(1, Math.max(0, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ez) / (ex * ex + ez * ez || 1))); dd = Math.min(dd, Math.hypot(p[0] - a[0] - ex * tt, p[1] - a[1] - ez * tt)); } const Y = H + Math.min(dd, 5) * 0.45, y = (k) => (k < n ? H : Y); B.set({ m: M.ROOF });
    for (const t of THREE.ShapeUtils.triangulateShape(A, [I])) { const p = t.map((k) => [all[k].x, y(k), all[k].y]); if (t.every((k) => k >= n)) continue; B.tri(p[0], p[1], p[2], orientN(p[0], p[1], p[2], up), tono); }
    if (ar > 30) { B.set({ m: mat }); for (let k = 0; k < inn.length; k++) { const q = inn[k], p = inn[(k + 1) % inn.length], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), c2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (L < 0.05) continue; let nn = [dz / L, 0, -dx / L]; const cc = inn.reduce((s, w) => [s[0] + w[0] / inn.length, s[1] + w[1] / inn.length], [0, 0]); if (nn[0] * (cc[0] - c2[0]) + nn[2] * (cc[1] - c2[1]) < 0) nn = nn.map((w) => -w); B.wall(p, q, g - 1, Y, nn, col); } B.set({ m: M.SLAB }); cap(B, inn, g + 0.3, rgb(pal.paving)); }
    else { B.set({ m: M.ROOF }); cap(B, inn, Y, tono); }
    return;
  }
  const major = hw >= hd, al = 0.4, L = Math.max(hw, hd) + al, W = Math.min(hw, hd) + al, rh = W * (0.36 + r3 * 0.18), a = major ? ang : ang + Math.PI / 2, y0 = H - 0.08;
  if (kind === 2) hip(B, ox, y0, oz, L, W, rh, a, Math.max(L - W * 0.85, 0.4), tono); else gable(B, ox, y0, oz, L, W, rh, a, tono, col);
}

/* ───────────── calles, parques y faroles ───────────── */
function addRoads(B, D, roads, groundAt, pal, lamps, meta) {
  const ancho = [10, 8.5, 7.5, 6.6, 6, 2.2, 3.5]; B.set({ g: 0, d: 0, est: 1 }); D.set({ g: 0, d: 0, est: 1, top: 1e4 }); let ln = 0;
  for (const [cls, flat] of roads) {
    const pts = []; for (let k = 0; k < flat.length; k += 2) pts.push([flat[k] / DM, flat[k + 1] / DM]); const dense = [pts[0]];
    for (let k = 1; k < pts.length; k++) { const [x0, z0] = pts[k - 1], [x1, z1] = pts[k], L = Math.hypot(x1 - x0, z1 - z0), s = Math.max(1, Math.ceil(L / 8)); for (let t = 1; t <= s; t++) dense.push([x0 + ((x1 - x0) * t) / s, z0 + ((z1 - z0) * t) / s]); }
    if (dense.length < 2) continue; const mid = dense[dense.length >> 1], centro = Math.hypot(mid[0], mid[1]) < 1050, w = (centro && cls < 4 ? 6.8 : ancho[cls]) / 2, foot = cls >= 4; if (foot && dense.some(([x, z]) => inPoly(PLAZA, x, z))) continue; B.set({ r: hash((mid[0] * 7) | 0) });      // la Plaza 25 de Mayo trae sus propios pisos
    const side = dense.map((p, k) => { const a = dense[Math.max(k - 1, 0)], b = dense[Math.min(k + 1, dense.length - 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; });
    const row = (o, y) => dense.map(([x, z], k) => { const X = x + side[k][0] * o, Z = z + side[k][1] * o; return [X, groundAt(X, Z) + y, Z]; }), strip = (A, C, col, m, n = up) => { B.set({ m }); for (let k = 0; k < A.length - 1; k++) B.quad(A[k], C[k], C[k + 1], A[k + 1], Array.isArray(n[0]) ? n[k] : n, col); };
    if (!foot) { const v = w + (centro ? 1.75 : 1.5), sc = rgb(pal.sidewalk), bo = rgb(pal.sidewalk, 0.7); for (const s of [-1, 1]) { const a = row(s * w, 0.2), b = row(s * v, 0.2), c = row(s * w, 0.04), e = row(s * v, -0.3); strip(a, b, sc, M.SIDEWALK); strip(a, c, bo, M.FLAT, side.map((q) => [-q[0] * s, 0, -q[1] * s])); strip(b, e, bo, M.FLAT, side.map((q) => [q[0] * s, 0, q[1] * s])); } }
    strip(row(w, foot ? 0.16 : 0.24), row(0, foot ? 0.16 : 0.27), rgb(cls === 6 ? pal.groundB : foot ? pal.paving : pal.asphalt), cls === 6 ? M.GROUND : foot ? M.PAVE : M.ASPHALT); strip(row(0, foot ? 0.16 : 0.27), row(-w, foot ? 0.16 : 0.24), rgb(cls === 6 ? pal.groundB : foot ? pal.paving : pal.asphalt), cls === 6 ? M.GROUND : foot ? M.PAVE : M.ASPHALT);
    if (cls < 4 && dense.length > 3) for (let k = 2; k < dense.length - 1; k += 4) {                    // alumbrado público cada ~30 m (posición estimada)
      const s = ln++ % 2 ? 1 : -1, [x, z] = dense[k], X = x + side[k][0] * s * (w + 0.35), Z = z + side[k][1] * s * (w + 0.35), y = groundAt(X, Z), h = 5.6, ix = -side[k][0] * s, iz = -side[k][1] * s, c = rgb(pal.iron);
      const post = (x0, y0, z0, x1, y1, z1, e) => { for (const [nx, nz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const tx = -nz * e, tz = nx * e; D.quad([x0 + nx * e + tx, y0, z0 + nz * e + tz], [x0 + nx * e - tx, y0, z0 + nz * e - tz], [x1 + nx * e - tx, y1, z1 + nz * e - tz], [x1 + nx * e + tx, y1, z1 + nz * e + tz], [nx, 0, nz], c); } };
      D.set({ m: M.FLAT }); post(X, y, Z, X, y + h, Z, 0.055); D.quad([X, y + h, Z], [X + ix * 1.2, y + h + 0.25, Z + iz * 1.2], [X + ix * 1.2, y + h + 0.33, Z + iz * 1.2], [X, y + h + 0.1, Z], [-iz, 0, ix], c); D.quad([X, y + h, Z], [X + ix * 1.2, y + h + 0.25, Z + iz * 1.2], [X + ix * 1.2, y + h + 0.33, Z + iz * 1.2], [X, y + h + 0.1, Z], [iz, 0, -ix], c);
      const lx = X + ix * 1.25, lz = Z + iz * 1.25, ly = y + h + 0.2; D.set({ m: M.LAMP }); for (const [q, nn] of [[0, down], [0.12, up]]) D.quad([lx - 0.28, ly + q, lz - 0.16], [lx + 0.28, ly + q, lz - 0.16], [lx + 0.28, ly + q, lz + 0.16], [lx - 0.28, ly + q, lz + 0.16], nn, rgb(pal.lm.lamp)); lamps.push(lx, ly, lz, y);
    }
  }
}
function addParks(B, parks, groundAt, pal, skip) {
  B.set({ g: 0, d: 0, r: 0.5, est: 1 });
  for (const [kind, flat] of parks) {
    const pts = []; for (let k = 0; k < flat.length; k += 2) pts.push(new THREE.Vector2(flat[k] / DM, flat[k + 1] / DM)); const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cz = pts.reduce((a, p) => a + p.y, 0) / pts.length; if (pts.length < 3 || (kind !== 1 && skip?.(cx, cz))) continue;
    B.set({ m: kind === 2 ? M.WATER : kind === 1 ? M.PLASTER : M.GRASS }); const c = rgb(kind === 2 ? pal.water : kind === 1 ? pal.pitch : pal.grass), h = kind === 2 ? 0.12 : 0.15, v = (p) => [p[0], groundAt(p[0], p[1]) + h, p[1]];
    const sub = (a, b, d, n) => { const l = [[a, b], [b, d], [d, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1])), m = Math.max(...l); if (m < 24 || n > 9) return B.tri(v(a), v(b), v(d), up, c); const k = l.indexOf(m), [p, q, r] = k === 0 ? [a, b, d] : k === 1 ? [b, d, a] : [d, a, b], e = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; sub(p, e, r, n + 1); sub(e, q, r, n + 1); };
    for (const t of THREE.ShapeUtils.triangulateShape(pts, [])) sub(...t.map((k) => [pts[k].x, pts[k].y]), 0);
  }
}
let haloMat = null, charcoMat = null;
/** Luz de los faroles de noche: halo (punto) y charco en el piso. lamps = [x, y, z, suelo, …]. */
export function lampGlow(lamps) {
  const n = lamps.length / 4, g = new THREE.Group(), U = { uCam: shared.uCam, uNight: shared.uNight, uLit: shared.uLit, uPx: shared.uPx };
  haloMat ||= new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'uniform vec3 uCam; uniform float uPx; varying float vK; void main(){ float d = distance(position, uCam); gl_Position = projectionMatrix * vec4(position, 1.0); gl_PointSize = clamp(uPx * 2.6 / d, 5.0, 220.0); vK = min(1.0, 2600.0 / d) * 0.6; }', fragmentShader: 'uniform vec3 uLit; uniform float uNight; varying float vK; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(uLit * (exp(-r * 4.5) * 1.1 + exp(-r * r * 90.0)) * (1.0 - smoothstep(0.75, 1.0, r)) * vK * uNight, 0.0); }', transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthWrite: false });
  charcoMat ||= new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uLit; uniform float uNight; varying vec2 vU; void main(){ float r = length(vU); gl_FragColor = vec4(uLit * pow(max(1.0 - r, 0.0), 1.8) * 0.42 * uNight, 0.0); }', transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  const P = new Float32Array(n * 3), Q = new Float32Array(n * 18), W = new Float32Array(n * 12), k4 = [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]];
  for (let i = 0; i < n; i++) { const [x, y, z, s] = lamps.slice(i * 4, i * 4 + 4); P.set([x, y, z], i * 3); k4.forEach(([a, b], j) => { Q.set([x + a * 8, s + 0.5, z + b * 8], i * 18 + j * 3); W.set([a * 0.5 + 0.5, b * 0.5 + 0.5], i * 12 + j * 2); }); }
  const a = new THREE.BufferGeometry(); a.setAttribute('position', new THREE.BufferAttribute(P, 3)); const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(Q, 3)); b.setAttribute('uv', new THREE.BufferAttribute(W, 2));
  const pts = new THREE.Points(a, haloMat), pis = new THREE.Mesh(b, charcoMat); pts.renderOrder = 6; pis.renderOrder = 5; g.add(pis, pts); return g;
}

/** Arma una zona con todo su detalle. Devuelve { group, detail, glow, trees, grow }. */
export function buildChunk(data, meta, ctx) {
  const { pal, groundAt, skipPark, skipTree } = ctx, group = new THREE.Group(), uni = sceneUniforms(), B = new MeshBuilder(20000), D = new MeshBuilder(6000), FL = new MeshBuilder(8000), lamps = [];
  data.l.forEach((l, i) => addLot(B, D, l, i, meta, pal)); data.b.forEach((b, i) => addBuilding(B, b, i, meta, pal));
  const mat = sceneMaterial(uni), add = (b, m, cast) => { if (!b.count) return null; const q = new THREE.Mesh(b.geometry(), m); q.castShadow = cast; q.receiveShadow = true; group.add(q); return q; }; add(B, mat, true);
  addParks(FL, data.p, groundAt, pal, skipPark); addRoads(FL, D, data.r, groundAt, pal, lamps, meta); add(FL, sceneMaterial(sceneUniforms(), { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), false);
  const detail = add(D, mat, true), glow = lamps.length ? lampGlow(lamps) : null; if (glow) group.add(glow);
  let trees = null; if (data.t.length) { const pts = []; for (let i = 0; i < data.t.length; i += 2) { const x = data.t[i] / DM, z = data.t[i + 1] / DM; if (!skipTree?.(x, z)) pts.push([x, z]); } if (pts.length) { trees = treesMesh(pal, pts, groundAt); group.add(trees.group); } }
  return { group, detail, glow, trees, grow: uni.uGrow };
}

/* ───────────── ciudad lejana: una caja con techo por casa, instanciada ───────────── */
let farGeo = null, farMat = null;
function farParts(pal) {
  if (farGeo) return; const p = [], n = [], f = (a, b, c, d, N) => { for (const v of d ? [a, b, c, a, c, d] : [a, b, c]) { p.push(...v); n.push(...N); } };      // y: 0 piso · 1 alero · 2 cumbrera
  f([-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1], [0, 0, 1]); f([1, 0, -1], [-1, 0, -1], [-1, 1, -1], [1, 1, -1], [0, 0, -1]); f([1, 0, 1], [1, 0, -1], [1, 1, -1], [1, 1, 1], [1, 0, 0]); f([-1, 0, -1], [-1, 0, 1], [-1, 1, 1], [-1, 1, -1], [-1, 0, 0]);
  f([-1, 1, 1], [1, 1, 1], [1, 2, 0], [-1, 2, 0], [0, 1, 1]); f([1, 1, -1], [-1, 1, -1], [-1, 2, 0], [1, 2, 0], [0, 1, -1]); f([1, 1, 1], [1, 1, -1], [1, 2, 0], null, [1, 0, 0]); f([-1, 1, -1], [-1, 1, 1], [-1, 2, 0], null, [-1, 0, 0]);
  farGeo = { p: new THREE.Float32BufferAttribute(p, 3), n: new THREE.Float32BufferAttribute(n, 3) };
  farMat = new THREE.MeshLambertMaterial({ fog: false }); const U = { ...shared, uW0: { value: pal.wall[0] }, uW1: { value: pal.wall[1] }, uW2: { value: pal.wall[2] }, uT0: { value: pal.roof[0] }, uT1: { value: pal.roof[1] }, uT2: { value: pal.roof[2] }, uFlat: { value: pal.flat } };
  farMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iA, iB; attribute vec3 iO; varying vec3 vWP; varying vec2 vF; varying float vT; flat varying vec4 vI;')
      .replace('#include <beginnormal_vertex>', 'float an = iB.x * 3.14159265, co = cos(an), si = sin(an), teja = mod(iB.z, 2.0); vec2 hx = iA.xy; float rh = teja * min(hx.y * 0.42, 3.0); vec3 nn = normal; if (nn.y > 0.5) nn = normalize(vec3(0.0, hx.y, nn.z * max(rh, 0.001))); vec3 objectNormal = vec3(nn.x * co - nn.z * si, nn.y, nn.x * si + nn.z * co);')
      .replace('#include <begin_vertex>', 'vec3 q = position; float yy = q.y < 0.5 ? -2.5 : iA.z + (q.y > 1.5 ? rh : 0.0); vec2 e = hx + (normal.y > 0.5 ? 0.35 * teja : 0.0); vec3 transformed = iO + vec3(q.x * e.x * co - q.z * e.y * si, yy, q.x * e.x * si + q.z * e.y * co); vWP = transformed; vF = vec2(abs(normal.x) > 0.5 ? q.z * hx.y : q.x * hx.x, yy); vT = normal.y > 0.5 ? (teja > 0.5 ? 1.0 : 2.0) : 0.0; vI = vec4(iB.y, iB.z, iA.z, iB.w);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uW0, uW1, uW2, uT0, uT1, uT2, uFlat, uBrick, uGlass, uLit; uniform mediump sampler2DArray uCol; varying vec3 vWP; varying vec2 vF; varying float vT; flat varying vec4 vI;\n${FOG_GLSL}`)
      .replace('#include <color_fragment>', `float R = vI.x, lit = 0.0; vec3 c; bool barrio = vI.y > 3.5;
  if (vT > 1.5) c = uFlat * (0.82 + 0.3 * R); else if (vT > 0.5) { c = (R < 0.4 ? uT0 : R < 0.75 ? uT1 : uT2) * (0.78 + 0.35 * fract(R * 7.0)); c *= 0.72 + pow(texture(uCol, vec3(vWP.xz / 9.0, 1.0)).g, 2.2) * 2.0 * 0.45; }
  else { c = barrio && R > 0.8 ? uBrick : R < 0.45 ? uW0 : R < 0.75 || !barrio ? uW1 : uW2; float aa = max(fwidth(vF.x), fwidth(vF.y)), k = 1.0 - smoothstep(0.25, 1.2, aa); vec2 w = abs(fract(vec2(vF.x / 3.1, vF.y / 3.1)) - vec2(0.5, 0.52)); float v = step(w.x, 0.2) * step(w.y, 0.27) * step(0.0, vF.y); c = mix(c * 0.93, mix(c, uGlass, v * 0.85), k); c *= mix(0.72, 1.0, smoothstep(0.0, 2.0, vF.y)); vec2 id = floor(vF / 3.1); lit = v * step(0.62, fract(sin(dot(id, vec2(12.9, 78.2)) + R * 91.0) * 43758.5)) * mix(0.35, 1.0, k); }
  diffuseColor.rgb = c;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += uLit * lit * uNight * 0.8;').replace('#include <opaque_fragment>', 'outgoingLight = bruma(outgoingLight, vWP);\n#include <opaque_fragment>');
  };
  farMat.customProgramCacheKey = () => 'chalita-lejos-v2';
}
/** buf = lejos.bin, metas = zonas con su cantidad. Devuelve un mallado por zona. */
export function buildFar(buf, metas, pal) {
  farParts(pal); const dv = new DataView(buf); let o = 0; const out = new Map();
  for (const m of metas) {
    const n = m.lejos; if (!n) continue; const A = new Float32Array(n * 4), Bb = new Float32Array(n * 4), O = new Float32Array(n * 3); let y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n; i++, o += 12) { const g = dv.getInt16(o + 4, true) / 10; O.set([m.cx + dv.getInt16(o, true) / 10, g, m.cz + dv.getInt16(o + 2, true) / 10], i * 3); A.set([dv.getUint8(o + 6) / 5, dv.getUint8(o + 7) / 5, dv.getUint8(o + 8) / 10, 0], i * 4); Bb.set([dv.getUint8(o + 9) / 256, hash(o * 7 + 3), dv.getUint8(o + 10), 0], i * 4); y0 = Math.min(y0, g); y1 = Math.max(y1, g); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', farGeo.p); g.setAttribute('normal', farGeo.n); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(Bb, 4)); g.setAttribute('iO', new THREE.InstancedBufferAttribute(O, 3)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(m.cx, (y0 + y1) / 2, m.cz), 420 + (y1 - y0) / 2);
    const mesh = new THREE.Mesh(g, farMat); mesh.receiveShadow = false; out.set(m.id, { mesh, O });
  }
  return out;
}
