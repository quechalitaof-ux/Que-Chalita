import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { token } from '../../config/categories.js';
import { MeshBuilder, M, rgb, mixc, hash, walls, cap, gable, hip, box } from './mesh.js';
import { sceneMaterial, sceneUniforms } from './shader.js';

/* Mundo de Sucre: suelo (diorama), edificios, calles, parques y árboles, todo armado por código desde los datos
   abiertos de scripts/zona3d/build.py. Los colores salen de tokens.css (--scene-*). Unidades: metros; x este, z sur, y arriba. */

export const DM = 10;
export const SLAB = 1500;            // medio lado del diorama (m)
const BASE = 18;                     // grosor mínimo de tierra bajo el punto más bajo (m)
const PLINTH = 7;                    // alto de la peana (m)

export const palette = () => {
  const c = (n) => new THREE.Color(token(n));
  return {
    wall: ['--scene-wall-a', '--scene-wall-b', '--scene-wall-c', '--scene-wall-d'].map(c), wallW: [0.52, 0.2, 0.2, 0.08],
    roof: ['--scene-roof-a', '--scene-roof-b', '--scene-roof-c'].map(c), flat: c('--scene-roof-flat'),
    road: ['--scene-road-main', '--scene-road-main', '--scene-road-minor', '--scene-road-minor', '--scene-paving', '--scene-paving'].map(c), sidewalk: c('--scene-sidewalk'),
    groundA: c('--scene-ground-a'), groundB: c('--scene-ground-b'), groundHigh: c('--scene-ground-high'),
    grass: c('--scene-grass'), pitch: c('--scene-pitch'), treeA: c('--scene-tree-a'), treeB: c('--scene-tree-b'), treeBloom: c('--scene-tree-bloom'), trunk: c('--scene-trunk'),
    sun: c('--scene-sun'), ambSky: c('--scene-amb-sky'), ambGround: c('--scene-amb-ground'),
    skyTop: c('--scene-sky-top'), skyBottom: c('--scene-sky-bottom'), fog: c('--scene-fog'),
    soil: ['--scene-soil-a', '--scene-soil-b', '--scene-soil-c'].map(c), plinth: c('--scene-plinth'), trim: c('--scene-trim'),
    stone: c('--scene-stone'), stoneL: c('--scene-stone-light'), plaster: c('--scene-plaster'), paving: c('--scene-paving'), water: c('--scene-water'),
    bronze: c('--scene-bronze'), iron: c('--scene-iron'), wood: c('--scene-wood'), metal: c('--scene-roof-metal'), shadow: c('--scene-pin-shadow'),
  };
};

/* ───────────── suelo en forma de pieza de diorama ───────────── */
export function buildSlab(t, pal) {
  const n = t.n, half = t.half, step = (2 * half) / (n - 1), DMv = DM;
  const c0 = Math.round((half - SLAB) / step), c1 = n - 1 - c0, m = c1 - c0 + 1;       // ventana ±SLAB dentro de la grilla de relieve
  let hmin = Infinity;
  for (let r = c0; r <= c1; r++) for (let c = c0; c <= c1; c++) hmin = Math.min(hmin, t.h[r * n + c] / DMv);
  const off = BASE + PLINTH - hmin;                                                      // relieve relativo → altura sobre el pergamino
  const H = new Float32Array(m * m);
  for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) H[r * m + c] = t.h[(r + c0) * n + (c + c0)] / DMv + off;
  const x0 = -half + c0 * step;
  const pos = new Float32Array(m * m * 3), col = new Float32Array(m * m * 3), idx = [];
  for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) { const k = r * m + c; pos[k * 3] = x0 + c * step; pos[k * 3 + 1] = H[k]; pos[k * 3 + 2] = x0 + r * step; }
  for (let r = 0; r < m - 1; r++) for (let c = 0; c < m - 1; c++) { const a = r * m + c, b = a + 1, d = a + m, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nor = g.attributes.normal, tmp = new THREE.Color();
  for (let k = 0; k < m * m; k++) {
    const x = pos[k * 3], z = pos[k * 3 + 2], y = pos[k * 3 + 1] - off, slope = 1 - nor.getY(k);
    const mix = 0.5 + 0.5 * Math.sin(x * 0.011 + Math.cos(z * 0.017) * 2.0);
    tmp.copy(pal.groundA).lerp(pal.groundB, mix * 0.6 + slope * 1.4).lerp(pal.groundHigh, THREE.MathUtils.smoothstep(y, 60, 260) * 0.8);
    tmp.multiplyScalar(1 - slope * 0.5);
    col[k * 3] = tmp.r; col[k * 3 + 1] = tmp.g; col[k * 3 + 2] = tmp.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = g.attributes.position.count, one = new Float32Array(mat);
  g.setAttribute('aBase', new THREE.BufferAttribute(new Float32Array(mat), 1)); g.setAttribute('aDelay', new THREE.BufferAttribute(new Float32Array(mat), 1));
  g.setAttribute('aMat', new THREE.BufferAttribute(one.fill(M.GROUND), 1)); g.setAttribute('aRnd', new THREE.BufferAttribute(new Float32Array(mat), 1));
  const top = new THREE.Mesh(g, sceneMaterial(sceneUniforms())); top.receiveShadow = true;

  // costados: capas de tierra y roca, filete dorado y peana de tinta (marca)
  const B = new MeshBuilder(), side = (fn) => { for (let i = 0; i < m - 1; i++) fn(i); };
  const cl = pal.soil.map((c) => rgb(c)), ink = rgb(pal.plinth), gold = rgb(pal.trim), BAND = 15;
  const strata = (y, i) => { const f = hash(Math.floor(y / BAND) * 31 + (i >> 3)) * 0.25 + y / (BASE + 520); return f < 0.45 ? cl[0] : f < 0.72 ? cl[1] : cl[2]; };
  const wallQuad = (p, q, hp, hq, n3) => {
    for (let y = PLINTH; y < Math.max(hp, hq); y += BAND) {
      const y1 = y + BAND, c = strata(y, p[2]);
      const a = [p[0], Math.min(y, hp), p[1]], b = [q[0], Math.min(y, hq), q[1]], d = [q[0], Math.min(y1, hq), q[1]], e = [p[0], Math.min(y1, hp), p[1]];
      B.quad(a, b, d, e, n3, mixc(c, [0, 0, 0], 0.18), mixc(c, [0, 0, 0], 0.18), c, c);
    }
  };
  const at = (r, c) => [x0 + c * step, x0 + r * step, c + r], hh = (r, c) => H[r * m + c], e = m - 1;
  side((i) => wallQuad(at(0, i), at(0, i + 1), hh(0, i), hh(0, i + 1), [0, 0, -1]));
  side((i) => wallQuad(at(e, i + 1), at(e, i), hh(e, i + 1), hh(e, i), [0, 0, 1]));
  side((i) => wallQuad(at(i + 1, 0), at(i, 0), hh(i + 1, 0), hh(i, 0), [-1, 0, 0]));
  side((i) => wallQuad(at(i, e), at(i + 1, e), hh(i, e), hh(i + 1, e), [1, 0, 0]));
  const S = SLAB, P = S + 18;
  box(B, 0, -3, 0, P, PLINTH + 3, P, 0, ink, mixc(ink, [1, 1, 1], 0.06));                  // peana de tinta
  for (const [A, Bp] of [[[-S, -S], [S, -S]], [[S, -S], [S, S]], [[S, S], [-S, S]], [[-S, S], [-S, -S]]]) {
    const dx = Bp[0] - A[0], dz = Bp[1] - A[1], L = Math.hypot(dx, dz);
    box(B, (A[0] + Bp[0]) / 2, PLINTH, (A[1] + Bp[1]) / 2, L / 2 + 1, 1.3, 1.1, Math.atan2(dz, dx), gold, gold);   // filete dorado
  }
  B.set({ m: M.FLAT });
  const sides = new THREE.Mesh(B.geometry(), sceneMaterial(sceneUniforms())); sides.receiveShadow = true; sides.castShadow = false;
  const group = new THREE.Group(); group.add(top, sides);

  const groundAt = (x, z) => {
    let u = (x - x0) / step, v = (z - x0) / step;
    u = Math.min(Math.max(u, 0), m - 1.001); v = Math.min(Math.max(v, 0), m - 1.001);
    const c = u | 0, r = v | 0, fu = u - c, fv = v - r, k = r * m + c;
    return H[k] * (1 - fu) * (1 - fv) + H[k + 1] * fu * (1 - fv) + H[k + m] * (1 - fu) * fv + H[k + m + 1] * fu * fv;
  };
  return { group, groundAt, off };
}

/** Domo de cielo: gradiente simple (horizonte → cenit) en una esfera enorme, sin texturas. Se pinta antes que
    todo lo demás (renderOrder muy negativo, sin test de profundidad) así que el resto siempre lo tapa encima. */
export function skyDome(pal) {
  const geo = new THREE.SphereGeometry(6000, 20, 14);
  const mat = new THREE.ShaderMaterial({
    uniforms: { top: { value: pal.skyTop }, bottom: { value: pal.skyBottom } },
    vertexShader: 'varying float vY; void main(){ vY = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying float vY; void main(){ gl_FragColor = vec4(mix(bottom, top, smoothstep(-0.05, 0.55, vY)), 1.0); }',
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = -20; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; return mesh;
}

/** Sombra suave de la peana sobre el pergamino (plano con alfa, dibujado en un canvas). */
export function shadowPlane(pal) {
  const S = SLAB + 18, R = S * 1.5, N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'), k = N / (2 * R), c = pal.shadow;
  g.filter = `blur(${Math.round(N * 0.028)}px)`; g.fillStyle = `rgb(${c.r * 255 | 0} ${c.g * 255 | 0} ${c.b * 255 | 0})`;
  const o = (S + 26) * k; g.fillRect(N / 2 - o + 3, N / 2 - o + 10, 2 * o - 6, 2 * o - 6);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
  mesh.position.y = 0.15; mesh.renderOrder = -1; return mesh;
}

/* ───────────── edificios ───────────── */
const pickWall = (pal, r) => { let a = 0; for (let i = 0; i < pal.wall.length; i++) { a += pal.wallW[i]; if (r < a) return pal.wall[i]; } return pal.wall[0]; };

function addBuilding(B, b, i, cx0, cz0, pal, off) {
  const [g10, h10, roofKind, ox10, oz10, hw10, hd10, ang1000, real, poly10] = b;
  const g = g10 / DM + off, Ht = g + h10 / DM, ox = ox10 / DM, oz = oz10 / DM, hw = hw10 / DM, hd = hd10 / DM, ang = ang1000 / 1000;
  const r1 = hash(i * 7 + g10), r2 = hash(i * 13 + h10 + 5), r3 = hash(i * 31 + 3);
  const wall = pickWall(pal, r1), wk = 0.94 + r2 * 0.1, dist = Math.hypot(ox - cx0, oz - cz0), delay = (dist / 360) * 0.7 + r3 * 0.35;
  const top = rgb(wall, wk), bot = rgb(wall, wk * 0.66), n = poly10.length / 2, poly = [];
  for (let k = 0; k < n; k++) poly.push([poly10[k * 2] / DM, poly10[k * 2 + 1] / DM]);
  B.set({ g, d: delay, m: M.FACADE, r: r2, est: real, top: Ht });
  const y0 = g - 2.5;
  for (let k = 0; k < n; k++) {
    const [x1, z1] = poly[k], [x2, z2] = poly[(k + 1) % n], dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz); if (L < 0.05) continue;
    const nn = [dz / L, 0, -dx / L];
    B.quad([x1, y0, z1], [x2, y0, z2], [x2, Ht, z2], [x1, Ht, z1], nn, bot, bot, top, top);
  }
  if (roofKind === 0) { B.set({ m: M.PLASTER }); cap(B, poly, Ht + 0.05, rgb(pal.flat, 0.92 + r2 * 0.12)); return; }
  const roofCol = rgb(pal.roof[Math.floor(r2 * 3) % 3], 0.9 + r3 * 0.2);
  const major = hw >= hd, L = Math.max(hw, hd) + 0.35, W = Math.min(hw, hd) + 0.35, rh = Math.min(Math.max(W * 0.55, 1.1), 3.2);
  const a = major ? ang : ang + Math.PI / 2;
  if (roofKind === 1) gable(B, ox, Ht, oz, L, W, rh, a, roofCol, top);
  else hip(B, ox, Ht, oz, L, W, rh, a, Math.max(L - W * 0.85, 0.4), roofCol);
}

function addRoads(B, roads, groundAt, pal) {
  const Wd = [10, 8.5, 7.5, 6, 5, 1.8], up = [0, 1, 0];
  B.set({ g: 0, d: 0, r: 0 });
  for (const [cls, flat] of roads) {
    const pts = []; for (let k = 0; k < flat.length; k += 2) pts.push([flat[k] / DM, flat[k + 1] / DM]);
    const dense = [pts[0]];
    for (let k = 1; k < pts.length; k++) { const [x0, z0] = pts[k - 1], [x1, z1] = pts[k]; const L = Math.hypot(x1 - x0, z1 - z0), s = Math.max(1, Math.ceil(L / 10)); for (let t = 1; t <= s; t++) dense.push([x0 + ((x1 - x0) * t) / s, z0 + ((z1 - z0) * t) / s]); }
    if (dense.length < 2) continue;
    const foot = cls >= 4, w = Wd[cls] / 2, c = rgb(pal.road[cls]), sc = rgb(pal.sidewalk), strip = (ww, y, col, mat) => {
      B.set({ m: mat }); const left = [], right = [];
      for (let k = 0; k < dense.length; k++) {
        const a = dense[Math.max(k - 1, 0)], b = dense[Math.min(k + 1, dense.length - 1)];
        let dx = b[0] - a[0], dz = b[1] - a[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
        const [x, z] = dense[k], gy = groundAt(x, z) + y;
        left.push([x + dz * ww, gy, z - dx * ww]); right.push([x - dz * ww, gy, z + dx * ww]);
      }
      for (let k = 0; k < dense.length - 1; k++) B.quad(left[k], right[k], right[k + 1], left[k + 1], up, col);
    };
    if (!foot) strip(w + 1.7, 0.22, sc, M.SIDEWALK);                // vereda
    strip(w, 0.5, c, foot ? M.PAVE : M.PLASTER);
  }
}

function addParks(B, parks, groundAt, pal, skip) {
  const up = [0, 1, 0]; B.set({ g: 0, d: 0, r: 0 });
  for (const [kind, flat] of parks) {
    const pts = []; for (let k = 0; k < flat.length; k += 2) pts.push(new THREE.Vector2(flat[k] / DM, flat[k + 1] / DM));
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cz = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    if (skip?.(cx, cz)) continue;
    B.set({ m: kind === 1 ? M.PLASTER : M.GRASS });
    const tris = THREE.ShapeUtils.triangulateShape(pts, []), c = rgb(kind === 1 ? pal.pitch : pal.grass);
    const v = (p) => [p.x, groundAt(p.x, p.y) + 0.32, p.y];
    for (const t of tris) B.tri(v(pts[t[0]]), v(pts[t[1]]), v(pts[t[2]]), up, c);
  }
}

/* Tres siluetas en vez de una sola copa repetida (lo que más se notaba "de juguete" de cerca):
   redondo (ficus/molle), cónico (conífera, tronco alto y delgado) y copa ancha aplanada (jacarandá de plaza). */
const paintGeo = (g, c) => { const a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); };
const treeGeoCache = {};
function buildTreeGeo(kind, pal) {
  if (treeGeoCache[kind]) return treeGeoCache[kind];
  const white = new THREE.Color(1, 1, 1);
  let trunk, crowns;
  if (kind === 1) {                                                   // cónico: araucaria/ciprés de los parques
    trunk = new THREE.CylinderGeometry(0.15, 0.26, 3.2, 6); trunk.translate(0, 1.6, 0);
    crowns = [[3.1, 1.55, 2.3], [4.35, 1.2, 1.9], [5.35, 0.85, 1.55], [6.1, 0.5, 1.15]]
      .map(([y, r, h]) => { const c = new THREE.ConeGeometry(r, h, 7); c.translate(0, y, 0); return c; });
  } else if (kind === 2) {                                            // copa ancha aplanada: jacarandá
    trunk = new THREE.CylinderGeometry(0.26, 0.4, 2.2, 5); trunk.translate(0, 1.1, 0);
    crowns = [[0, 3.5, 0, 3.0, 0.5], [1.5, 3.1, 0.6, 1.9, 0.55], [-1.4, 3.2, -0.5, 2.0, 0.55], [0.3, 2.7, -1.5, 1.7, 0.5]]
      .map(([x, y, z, r, sy]) => { const c = new THREE.IcosahedronGeometry(r, 1); c.scale(1, sy, 1); c.translate(x, y, z); return c; });
  } else {                                                             // redondo (por defecto)
    trunk = new THREE.CylinderGeometry(0.22, 0.34, 2.6, 5); trunk.translate(0, 1.3, 0);
    crowns = [[0, 4.6, 0, 2.5, 1.1], [1.3, 3.8, 0.5, 1.7, 1], [-1.2, 3.9, -0.6, 1.8, 1], [0.2, 5.6, -0.9, 1.5, 1]]
      .map(([x, y, z, r, sy]) => { const c = new THREE.IcosahedronGeometry(r, 1); c.scale(1, sy, 1); c.translate(x, y, z); return c; });
  }
  paintGeo(trunk, pal.trunk); crowns.forEach((c) => paintGeo(c, white));
  [trunk, ...crowns].forEach((g) => g.deleteAttribute('uv'));
  return (treeGeoCache[kind] = mergeGeometries([trunk, ...crowns].map((g) => (g.index ? g.toNonIndexed() : g))));
}

/** Árboles instanciados: reparte los puntos en 3 siluetas (redondo/cónico/jacarandá) e inclina un poco el tronco.
    pts = [[x,z,escala?]…]. Devuelve un grupo con un InstancedMesh por silueta presente (sin costo extra de red). */
export function treesMesh(pal, pts, groundAt, scale = 1) {
  const group = new THREE.Group();
  const buckets = [[], [], []];                                       // 0 redondo, 1 cónico, 2 jacarandá
  pts.forEach((pt, i) => { const r = hash(i * 29 + 3); buckets[r < 0.6 ? 0 : r < 0.82 ? 1 : 2].push([pt, i]); });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  buckets.forEach((bucket, kind) => {
    if (!bucket.length) return;
    const im = new THREE.InstancedMesh(buildTreeGeo(kind, pal), new THREE.MeshLambertMaterial({ vertexColors: true }), bucket.length);
    bucket.forEach(([[x, z, k], i], n) => {
      const r = hash(i * 17 + ((x * 10) | 0)), kk = (k ?? (0.75 + r * 0.8)) * scale;
      const tilt = (hash(i * 41 + 7) - 0.5) * (kind === 1 ? 0.05 : 0.12);                 // leve inclinación, no todos derechos
      e.set(tilt, r * 6.28, tilt * 0.7); q.setFromEuler(e); s.set(kk, kk * (0.9 + r * 0.3), kk); p.set(x, groundAt(x, z), z);
      im.setMatrixAt(n, m.compose(p, q, s));
      const base = kind === 2 ? pal.treeBloom : pal.treeA;
      im.setColorAt(n, col.copy(base).lerp(pal.treeB, hash(i * 5 + 1)));
    });
    im.frustumCulled = false; im.castShadow = true; group.add(im);
  });
  return group;
}

/** Arma una zona (chunk). */
export function buildChunk(data, meta, ctx) {
  const { pal, groundAt, off, skipBuilding, skipPark } = ctx, group = new THREE.Group(), uni = sceneUniforms(), grow = uni.uGrow;
  const BB = new MeshBuilder();
  data.b.forEach((b, i) => { if (!skipBuilding?.(b[3] / DM, b[4] / DM)) addBuilding(BB, b, i, meta.cx, meta.cz, pal, off); });
  const bm = new THREE.Mesh(BB.geometry(), sceneMaterial(uni)); bm.frustumCulled = false; bm.castShadow = bm.receiveShadow = true; group.add(bm);

  const FL = new MeshBuilder();
  if (data.r.length) addRoads(FL, data.r, groundAt, pal);
  if (data.p.length) addParks(FL, data.p, groundAt, pal, skipPark);
  if (FL.count) {
    const fm = new THREE.Mesh(FL.geometry(), sceneMaterial(sceneUniforms(), { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    fm.receiveShadow = true; fm.frustumCulled = false; group.add(fm);
  }
  if (data.t.length) {
    const pts = []; for (let i = 0; i < data.t.length; i += 2) pts.push([data.t[i] / DM, data.t[i + 1] / DM]);
    group.add(treesMesh(pal, pts, groundAt));
  }
  return { group, grow, buildings: data.b.length };
}
