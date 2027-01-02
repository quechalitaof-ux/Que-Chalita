import * as THREE from 'three';

/* Constructor de mallas para el 3D de Sucre. Cada vértice ocupa 36 bytes:
   posición (3 float), normal (int8), color (raíz cuadrada en uint8, alfa = oclusión), aA = base y alero (m),
   aB = material M.*, azar, retraso de aparición y altura real/estimada, aW = posición a lo largo del muro y largo del muro (cm).
   El shader (shader.js) usa M.* para poner texturas, ventanas, balcones, tejas y adoquines. */

export const M = { FLAT: 0, FACADE: 1, ROOF: 2, STONE: 3, PLASTER: 4, PAVE: 5, SIDEWALK: 6, GROUND: 7, GRASS: 8, FACADE2: 9, ASPHALT: 10, WOOD: 11, GLASS: 12, RUBBLE: 13, METAL: 14, LAMP: 15, WATER: 16, AZOTEA: 17, SLAB: 18, LOSA: 19, BRONCE: 20 };

const unit = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
export const rgb = (c, k = 1) => [c.r * k, c.g * k, c.b * k];
export const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };

/** Libera la copia en memoria de una geometría fija cuando ya está en la tarjeta gráfica. */
export const soltar = (g) => { for (const a of [...Object.values(g.attributes), g.index]) a?.onUpload(function () { this.array = null; }); return g; };

export class MeshBuilder {
  constructor(cap = 3000) { this.n = 0; this.alloc(cap); this.s = { g: 0, d: 0, m: 0, r: 0, est: 1, top: 1e4, ao: 1 }; }
  alloc(cap) {
    const old = this.cap ? this : null; const P = new Float32Array(cap * 3), N = new Int8Array(cap * 4), C = new Uint8Array(cap * 4), A = new Float32Array(cap * 2), Q = new Uint8Array(cap * 4), W = new Uint16Array(cap * 2);
    if (old) { P.set(this.P); N.set(this.N); C.set(this.C); A.set(this.A); Q.set(this.Q); W.set(this.W); }
    Object.assign(this, { cap, P, N, C, A, Q, W });
  }
  /** Estado de las siguientes caras: g (base), d (retraso), m (material), r (azar), est (1 = altura real), top (alero), ao (oclusión). */
  set(o) { Object.assign(this.s, o); return this; }
  v(p, n, c, w0 = 0, w1 = 0, ao = this.s.ao) {
    const i = this.n++, s = this.s; const { P, N, C, A, Q, W } = this;
    P[i * 3] = p[0]; P[i * 3 + 1] = p[1]; P[i * 3 + 2] = p[2];
    N[i * 4] = n[0] * 127; N[i * 4 + 1] = n[1] * 127; N[i * 4 + 2] = n[2] * 127;
    for (let k = 0; k < 3; k++) C[i * 4 + k] = Math.min(255, Math.sqrt(Math.max(c[k], 0)) * 255 + 0.5);
    C[i * 4 + 3] = ao * 255; A[i * 2] = s.g; A[i * 2 + 1] = s.top;
    Q[i * 4] = s.m; Q[i * 4 + 1] = s.r * 255; Q[i * 4 + 2] = Math.min(255, s.d * 50); Q[i * 4 + 3] = +s.est;
    W[i * 2] = Math.min(65535, w0 * 100); W[i * 2 + 1] = Math.min(65535, w1 * 100);
  }
  triN(a, b, c, na, nb, nc, ca, cb = ca, cc = ca, wa, wb, wc) {
    if (this.n + 3 > this.cap) this.alloc(this.cap * 2);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const gx = uy * vz - uz * vy, gy = uz * vx - ux * vz, gz = ux * vy - uy * vx;
    if (gx * (na[0] + nb[0] + nc[0]) + gy * (na[1] + nb[1] + nc[1]) + gz * (na[2] + nb[2] + nc[2]) < 0) { [b, c] = [c, b]; [nb, nc] = [nc, nb]; [cb, cc] = [cc, cb]; [wb, wc] = [wc, wb]; }
    this.v(a, na, ca, wa?.[0], wa?.[1]); this.v(b, nb, cb, wb?.[0], wb?.[1]); this.v(c, nc, cc, wc?.[0], wc?.[1]);
  }
  tri(a, b, c, n, ca, cb = ca, cc = ca) { this.triN(a, b, c, n, n, n, ca, cb, cc); }
  quad(a, b, c, d, n, ca, cb = ca, cc = cb, cd = ca) { this.tri(a, b, c, n, ca, cb, cc); this.tri(a, c, d, n, ca, cc, cd); }
  /** Muro vertical de P a Q (x,z) con la posición a lo largo del muro, para repartir vanos y oscurecer esquinas. */
  wall(p, q, y0, y1, n, cBot, cTop = cBot, u0 = 0, L = Math.hypot(q[0] - p[0], q[1] - p[1])) {
    const u1 = u0 + Math.hypot(q[0] - p[0], q[1] - p[1]), a = [p[0], y0, p[1]], b = [q[0], y0, q[1]], c = [q[0], y1, q[1]], d = [p[0], y1, p[1]];
    this.triN(a, b, c, n, n, n, cBot, cBot, cTop, [u0, L], [u1, L], [u1, L]); this.triN(a, c, d, n, n, n, cBot, cTop, cTop, [u0, L], [u1, L], [u0, L]);
  }
  get count() { return this.n / 3; }
  geometry() {
    const g = new THREE.BufferGeometry(), n = this.n, at = (name, arr, size, norm) => g.setAttribute(name, new THREE.BufferAttribute(arr.slice(0, n * size), size, norm));
    at('position', this.P, 3); at('normal', this.N, 4, true); at('aCol', this.C, 4, true); at('aA', this.A, 2); at('aB', this.Q, 4); at('aW', this.W, 2);
    g.computeBoundingSphere(); return soltar(g);
  }
}

/* ───────────── primitivas ───────────── */
const rot = (cx, cz, x, z, c, s) => [cx + x * c - z * s, cz + x * s + z * c];

/** Caja orientada: base en y0, semiejes hx/hz, alto h, giro `ang` (rad). */
export function box(B, cx, y0, cz, hx, h, hz, ang, col, colTop = col, { bottom = false } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), y1 = y0 + h;
  const P = (x, z) => rot(cx, cz, x, z, c, s);
  const [a, b, d, e] = [P(-hx, -hz), P(hx, -hz), P(hx, hz), P(-hx, hz)];
  const side = (p, q, n) => B.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], n, col, col, col, col);
  side(a, b, [s, 0, -c] ); side(b, d, [c, 0, s]); side(d, e, [-s, 0, c]); side(e, a, [-c, 0, -s]);
  B.quad([a[0], y1, a[1]], [b[0], y1, b[1]], [d[0], y1, d[1]], [e[0], y1, e[1]], [0, 1, 0], colTop);
  if (bottom) B.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [d[0], y0, d[1]], [e[0], y0, e[1]], [0, -1, 0], col);
}

/** Caja entre dos puntos del plano (muro, valla): de A a B, ancho w, base y0, alto h. */
export function wallBox(B, A, Bp, y0, h, w, col, colTop = col) {
  const dx = Bp[0] - A[0], dz = Bp[1] - A[1], L = Math.hypot(dx, dz); if (L < 0.01) return;
  box(B, (A[0] + Bp[0]) / 2, y0, (A[1] + Bp[1]) / 2, L / 2, h, w / 2, Math.atan2(dz, dx), col, colTop);
}

/** Muros extruidos de un contorno (polígono antihorario en x/z). Gradiente de oclusión: base más oscura. */
export function walls(B, poly, y0, y1, colBot, colTop = colBot) {
  const n = poly.length;
  for (let k = 0; k < n; k++) {
    const [x1, z1] = poly[k], [x2, z2] = poly[(k + 1) % n], dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz); if (L < 0.05) continue;
    const nn = [dz / L, 0, -dx / L];
    B.wall([x1, z1], [x2, z2], y0, y1, nn, colBot, colTop);
  }
}

/** Tapa horizontal de un polígono (con huecos opcionales). */
export function cap(B, poly, y, col, holes = []) {
  const pts = poly.map((p) => new THREE.Vector2(p[0], p[1]));
  const hs = holes.map((h) => h.map((p) => new THREE.Vector2(p[0], p[1])));
  const all = pts.concat(...hs);
  for (const t of THREE.ShapeUtils.triangulateShape(pts, hs)) B.tri([all[t[0]].x, y, all[t[0]].y], [all[t[1]].x, y, all[t[1]].y], [all[t[2]].x, y, all[t[2]].y], [0, 1, 0], col);
}

/** Techo a dos aguas: L/W semilargo y semiancho (con alero), alto h, giro ang (cumbrera a lo largo del eje local x). */
export function gable(B, cx, y, cz, L, W, h, ang, roof, gcol, { gableMat = M.PLASTER, roofMat = M.ROOF } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), P = (m, n, yy) => { const q = rot(cx, cz, m, n, c, s); return [q[0], yy, q[1]]; };
  const A = P(-L, -W, y), Bp = P(L, -W, y), C = P(L, W, y), D = P(-L, W, y), R1 = P(-L, 0, y + h), R2 = P(L, 0, y + h);
  const keep = B.s.m; B.set({ m: roofMat });
  B.quad(A, Bp, R2, R1, orientN(A, Bp, R2, [0, 1, 0]), roof);
  B.quad(C, D, R1, R2, orientN(C, D, R1, [0, 1, 0]), roof);
  B.set({ m: gableMat });
  B.tri(A, D, R1, orientN(A, D, R1, [-c, 0.1, -s]), gcol); B.tri(Bp, C, R2, orientN(Bp, C, R2, [c, 0.1, s]), gcol);
  B.set({ m: keep });
}
export function orientN(a, b, c, ref) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  let n = unit(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
  if (n[0] * ref[0] + n[1] * ref[1] + n[2] * ref[2] < 0) n = [-n[0], -n[1], -n[2]];
  return n;
}

/** Techo a cuatro aguas (cumbrera de largo 2*Lr). */
export function hip(B, cx, y, cz, L, W, h, ang, Lr, roof, { roofMat = M.ROOF } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), P = (m, n, yy) => { const q = rot(cx, cz, m, n, c, s); return [q[0], yy, q[1]]; };
  const A = P(-L, -W, y), Bp = P(L, -W, y), C = P(L, W, y), D = P(-L, W, y), R1 = P(-Lr, 0, y + h), R2 = P(Lr, 0, y + h);
  const keep = B.s.m; B.set({ m: roofMat });
  B.quad(A, Bp, R2, R1, orientN(A, Bp, R2, [0, 1, 0]), roof); B.quad(C, D, R1, R2, orientN(C, D, R1, [0, 1, 0]), roof);
  B.tri(A, D, R1, orientN(A, D, R1, [-c, 0.3, -s]), roof); B.tri(Bp, C, R2, orientN(Bp, C, R2, [c, 0.3, s]), roof);
  B.set({ m: keep });
}

/** Pirámide de base rectangular (remates de torre). */
export function pyramid(B, cx, y, cz, hx, hz, h, ang, col, mat = M.ROOF) {
  const c = Math.cos(ang), s = Math.sin(ang), P = (m, n, yy) => { const q = rot(cx, cz, m, n, c, s); return [q[0], yy, q[1]]; };
  const A = P(-hx, -hz, y), Bp = P(hx, -hz, y), C = P(hx, hz, y), D = P(-hx, hz, y), T = [cx, y + h, cz];
  const keep = B.s.m; B.set({ m: mat });
  for (const [p, q] of [[A, Bp], [Bp, C], [C, D], [D, A]]) B.tri(p, q, T, orientN(p, q, T, [(p[0] + q[0]) / 2 - cx, 0.2, (p[2] + q[2]) / 2 - cz]), col);
  B.set({ m: keep });
}

/** Sólido de revolución (cúpulas, columnas, fuentes, remates). perfil: [[radio, y], …] de abajo hacia arriba. */
export function lathe(B, cx, y0, cz, profile, seg, col, { mat } = {}) {
  const keep = B.s.m; if (mat !== undefined) B.set({ m: mat });
  const np = profile.length, nrm = [];
  for (let i = 0; i < np; i++) {
    const a = profile[Math.max(i - 1, 0)], b = profile[Math.min(i + 1, np - 1)];
    const tr = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tr, ty) || 1; nrm.push([ty / l, -tr / l]);   // (radial, y) hacia afuera
  }
  const at = (i, k) => { const a = (k / seg) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); return [cx + profile[i][0] * ca, y0 + profile[i][1], cz + profile[i][0] * sa]; };
  const nv = (i, k) => { const a = (k / seg) * Math.PI * 2; return unit(nrm[i][0] * Math.cos(a), nrm[i][1], nrm[i][0] * Math.sin(a)); };
  for (let i = 0; i < np - 1; i++) for (let k = 0; k < seg; k++) {
    const p00 = at(i, k), p01 = at(i, k + 1), p10 = at(i + 1, k), p11 = at(i + 1, k + 1);
    if (profile[i][0] > 1e-4) B.triN(p00, p01, p11, nv(i, k), nv(i, k + 1), nv(i + 1, k + 1), col);
    if (profile[i + 1][0] > 1e-4) B.triN(p00, p11, p10, nv(i, k), nv(i + 1, k + 1), nv(i + 1, k), col);
  }
  B.set({ m: keep });
}
export const arcProfile = (r, y, n = 7, squash = 1, from = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = from + (i / n) * (Math.PI / 2 - from); return [r * Math.cos(a), y + r * squash * Math.sin(a)]; });

/** Muro con huecos (arcos y vanos con grosor real): de A a B, y0..y1. holes: {u0,u1,v0,v1,arch}. */
export function perforated(B, A, Bp, y0, y1, thick, holes, col, mat = M.PLASTER) {
  const dx = Bp[0] - A[0], dz = Bp[1] - A[1], L = Math.hypot(dx, dz); if (L < 0.1) return;
  const ux = dx / L, uz = dz / L, nx = uz, nz = -ux, keep = B.s.m; B.set({ m: mat });
  const P = (u, v, t) => [A[0] + ux * u + nx * t, v, A[1] + uz * u + nz * t];
  const contour = [new THREE.Vector2(0, y0), new THREE.Vector2(L, y0), new THREE.Vector2(L, y1), new THREE.Vector2(0, y1)];
  const hs = [], rings = [];
  for (const h of holes) {
    const pts = [[h.u0, h.v0], [h.u1, h.v0]];
    if (h.arch) { const r = (h.u1 - h.u0) / 2, cu = (h.u0 + h.u1) / 2, vs = h.v1 - r; pts.push([h.u1, vs]); for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; pts.push([cu + r * Math.cos(a), vs + r * Math.sin(a)]); } pts.push([h.u0, vs]); }
    else pts.push([h.u1, h.v1], [h.u0, h.v1]);
    rings.push(pts); hs.push(pts.map((p) => new THREE.Vector2(p[0], p[1])));
  }
  const all = contour.concat(...hs), t2 = thick / 2;
  for (const t of THREE.ShapeUtils.triangulateShape(contour, hs)) {
    const [p, q, r] = t.map((i) => all[i]);
    B.tri(P(p.x, p.y, t2), P(q.x, q.y, t2), P(r.x, r.y, t2), [nx, 0, nz], col);
    B.tri(P(p.x, p.y, -t2), P(q.x, q.y, -t2), P(r.x, r.y, -t2), [-nx, 0, -nz], col);
  }
  B.quad(P(0, y1, t2), P(L, y1, t2), P(L, y1, -t2), P(0, y1, -t2), [0, 1, 0], col);
  const dark = col.map((v) => v * 0.78);
  for (const pts of rings) {
    const cu = pts.reduce((a, p) => a + p[0], 0) / pts.length, cv = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ev = q[1] - p[1], l = Math.hypot(ex, ev) || 1;
      let nu = ev / l, nv = -ex / l; if (nu * (cu - p[0]) + nv * (cv - p[1]) < 0) { nu = -nu; nv = -nv; }
      B.quad(P(p[0], p[1], t2), P(q[0], q[1], t2), P(q[0], q[1], -t2), P(p[0], p[1], -t2), [ux * nu, nv, uz * nu], dark);
    }
  }
  B.set({ m: keep });
}

/** Balaustrada / reja: línea de pasamanos + postes cada `gap` m. */
export function railing(B, pts, y0, h, col, post = col, gap = 2.6) {
  for (let i = 0; i < pts.length - 1; i++) {
    const A = pts[i], Bp = pts[i + 1], L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]); if (L < 0.05) continue;
    wallBox(B, A, Bp, y0 + h * 0.82, h * 0.18, 0.42, col);
    wallBox(B, A, Bp, y0, h * 0.34, 0.3, col);
    const n = Math.max(1, Math.round(L / gap));
    for (let k = 0; k <= n; k++) { const t = k / n; box(B, A[0] + (Bp[0] - A[0]) * t, y0, A[1] + (Bp[1] - A[1]) * t, 0.2, h * 0.98, 0.2, 0, post); }
  }
}
