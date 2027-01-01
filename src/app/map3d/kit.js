import * as THREE from 'three';
import { M, hash, mixc, lathe, orientN } from './mesh.js';

/* Kit de arquitectura para los monumentos. Un Frame es una fachada: u = metros hacia la derecha de quien la mira,
   y = altura sobre la base, d = metros hacia afuera del muro. Todo se dibuja en esas coordenadas. */

export class Frame {
  constructor(B, c, n, y0) { const l = Math.hypot(n[0], n[1]); this.B = B; this.c = c; this.nx = n[0] / l; this.nz = n[1] / l; this.ux = this.nz; this.uz = -this.nx; this.y0 = y0; }
  /** Fachada sobre el lado A-B de una huella, mirando hacia afuera de `ref`. hw = medio largo. */
  static edge(B, A, C, ref, y0) { const c = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2]; let n = [C[1] - A[1], A[0] - C[0]]; if ((c[0] - ref[0]) * n[0] + (c[1] - ref[1]) * n[1] < 0) n = [-n[0], -n[1]]; const f = new Frame(B, c, n, y0); f.hw = Math.hypot(C[0] - A[0], C[1] - A[1]) / 2; return f; }
  xz(u, d = 0) { return [this.c[0] + this.ux * u + this.nx * d, this.c[1] + this.uz * u + this.nz * d]; }
  p(u, y, d = 0) { return [this.c[0] + this.ux * u + this.nx * d, this.y0 + y, this.c[1] + this.uz * u + this.nz * d]; }
  dir(u, y, d) { return [this.ux * u + this.nx * d, y, this.uz * u + this.nz * d]; }
  /** Otro marco con origen en (u, d) y girado k cuartos de vuelta (0 = igual, 1 = mira a la derecha…). */
  sub(u, d, y = 0, k = 0) { const a = (k * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a); return new Frame(this.B, this.xz(u, d), [this.nx * c + this.ux * s, this.nz * c + this.uz * s], this.y0 + y); }
  /** Repite algo en las caras de un cuerpo rectangular (o de n lados): f(marco, medio ancho, índice). */
  sides(u, d, y, hu, hd, f, n = 4) { if (n !== 4) { const ap = hu * Math.cos(Math.PI / n), hw = hu * Math.sin(Math.PI / n); for (let k = 0; k < n; k++) { const g = this.sub(u, d, y, (k * 4) / n); g.c = g.xz(0, ap); f(g, hw, k); } return this; }
    for (let k = 0; k < 4; k++) { const g = this.sub(u, d, y, k), dep = k % 2 ? hu : hd; g.c = g.xz(0, dep); f(g, k % 2 ? hd : hu, k); } return this; }
  m(mat) { this.B.set({ m: mat }); return this; }

  box(u0, u1, y0, y1, d0, d1, col, mat = M.PLASTER, top = col) {
    const B = this.B, P = (u, y, d) => this.p(u, y, d); B.set({ m: mat });
    B.quad(P(u0, y0, d1), P(u1, y0, d1), P(u1, y1, d1), P(u0, y1, d1), this.dir(0, 0, 1), col); B.quad(P(u0, y0, d0), P(u1, y0, d0), P(u1, y1, d0), P(u0, y1, d0), this.dir(0, 0, -1), col);
    B.quad(P(u0, y0, d0), P(u0, y0, d1), P(u0, y1, d1), P(u0, y1, d0), this.dir(-1, 0, 0), col); B.quad(P(u1, y0, d0), P(u1, y0, d1), P(u1, y1, d1), P(u1, y1, d0), this.dir(1, 0, 0), col);
    B.quad(P(u0, y1, d0), P(u1, y1, d0), P(u1, y1, d1), P(u0, y1, d1), [0, 1, 0], top); const k = B.s.ao; B.set({ ao: k * 0.6 }); B.quad(P(u0, y0, d0), P(u1, y0, d0), P(u1, y0, d1), P(u0, y0, d1), [0, -1, 0], col); B.set({ ao: k }); return this;
  }
  /** Prisma: silueta [[u,y]…] extruida de d0 a d1, con huecos opcionales. */
  prism(pts, d0, d1, col, mat = M.PLASTER, holes = []) {
    const B = this.B, V = (a) => a.map((p) => new THREE.Vector2(p[0], p[1])), c = V(pts), h = holes.map(V); B.set({ m: mat });
    if (THREE.ShapeUtils.isClockWise(c)) c.reverse(); h.forEach((x) => { if (!THREE.ShapeUtils.isClockWise(x)) x.reverse(); });
    const all = c.concat(...h), nf = this.dir(0, 0, 1), nb = this.dir(0, 0, -1);
    for (const t of THREE.ShapeUtils.triangulateShape(c, h)) { const [a, b, e] = t.map((i) => all[i]); B.tri(this.p(a.x, a.y, d1), this.p(b.x, b.y, d1), this.p(e.x, e.y, d1), nf, col); B.tri(this.p(a.x, a.y, d0), this.p(b.x, b.y, d0), this.p(e.x, e.y, d0), nb, col); }
    for (const r of [c, ...h]) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b.x - a.x, b.y - a.y); if (l < 1e-3) continue; const n = this.dir((b.y - a.y) / l, -(b.x - a.x) / l, 0), k = B.s.ao; if (r !== c) B.set({ ao: k * 0.7 }); B.quad(this.p(a.x, a.y, d1), this.p(b.x, b.y, d1), this.p(b.x, b.y, d0), this.p(a.x, a.y, d0), n, col); B.set({ ao: k }); }
    return this;
  }
  /** Contorno de un vano: rectángulo, medio punto (arch 1), rebajado (0.4) u ojival (2). */
  static hole(u, y0, w, h, arch = 0, n = 10) {
    const r = w / 2, pts = [[u - r, y0], [u + r, y0]]; if (!arch) return [...pts, [u + r, y0 + h], [u - r, y0 + h]];
    const k = arch === 2 ? 1.45 : arch, ys = y0 + h - r * k; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; pts.push([u + r * Math.cos(a), ys + (arch === 2 ? Math.pow(Math.sin(a), 0.8) * r * k * (1 - 0.12 * Math.abs(Math.cos(a))) : Math.sin(a) * r * k)]); } return pts;
  }
  shape(pts, d, col, mat) { const c = pts.map((p) => new THREE.Vector2(p[0], p[1])); this.B.set({ m: mat }); for (const t of THREE.ShapeUtils.triangulateShape(c, [])) this.B.tri(...t.map((i) => this.p(pts[i][0], pts[i][1], d)), this.dir(0, 0, 1), col); return this; }
  /** Banda que sigue el contorno de un vano (marco, arquivolta). */
  trim(u, y0, w, h, arch, t, d0, d1, col, mat = M.PLASTER, sill = false) {
    const a = Frame.hole(u, y0, w, h, arch).slice(1), o = Frame.hole(u, y0, w + 2 * t, h + t, arch).slice(1); a.push([u - w / 2, y0]); o.push([u - w / 2 - t, y0]); if (!arch) { /* recto */ }
    for (let i = 0; i < a.length - 1; i++) this.strip([a[i], a[i + 1], o[i + 1], o[i]], d0, d1, col, mat); if (sill) this.box(u - w / 2 - t * 1.4, u + w / 2 + t * 1.4, y0 - t, y0, d0, d1 + 0.12, col, mat); return this;
  }
  strip(q, d0, d1, col, mat) {
    const B = this.B, P = (p, d) => this.p(p[0], p[1], d); B.set({ m: mat }); B.quad(P(q[0], d1), P(q[1], d1), P(q[2], d1), P(q[3], d1), this.dir(0, 0, 1), col);
    for (const [i, j, s] of [[0, 1, -1], [3, 2, 1]]) { const dx = q[j][0] - q[i][0], dy = q[j][1] - q[i][1], l = Math.hypot(dx, dy) || 1; let n = [dy / l, -dx / l]; const c = [q[3][0] - q[0][0], q[3][1] - q[0][1]]; if ((n[0] * c[0] + n[1] * c[1]) * s < 0) n = [-n[0], -n[1]]; B.quad(P(q[i], d0), P(q[j], d0), P(q[j], d1), P(q[i], d1), this.dir(n[0], n[1], 0), col); } return this;
  }
  /** Ventana o puerta sobre un muro macizo: paño + marco + travesaños. o = { arch, t, col, mat, frame, bars, d, sill } */
  win(u, y0, w, h, o = {}) {
    const { arch = 0, t = 0.18, col, mat = M.GLASS, frame, fmat = M.PLASTER, bars = 0, bar, d = 0, sill = false, dep = 0.16 } = o;
    this.B.set({ r: hash(((u * 31 + y0 * 17 + this.c[0] * 7) | 0) + 5) }); this.shape(Frame.hole(u, y0, w, h, arch), d + 0.03, col, mat);
    if (frame) this.trim(u, y0, w, h, arch, t, d, d + dep, frame, fmat, sill);
    if (bars) { for (let i = 1; i <= bars; i++) this.box(u - w / 2 + (w * i) / (bars + 1) - 0.035, u - w / 2 + (w * i) / (bars + 1) + 0.035, y0, y0 + h - (arch ? w * 0.18 : 0), d + 0.03, d + 0.08, bar, M.FLAT); const n = Math.round(h / 0.8); for (let i = 1; i < n; i++) this.box(u - w / 2, u + w / 2, y0 + (h * i) / n - 0.03, y0 + (h * i) / n + 0.03, d + 0.03, d + 0.07, bar, M.FLAT); } return this;
  }
  /** Puerta de madera de dos hojas con tableros. */
  door(u, y0, w, h, arch, col, o = {}) { this.win(u, y0, w, h, { arch, col, mat: M.WOOD, ...o }); const d = (o.d || 0) + 0.03, H = h - (arch ? w * 0.4 : 0.2), dk = mixc(col, [0, 0, 0], 0.45); this.box(u - 0.03, u + 0.03, y0, y0 + h * 0.96, d, d + 0.05, dk, M.WOOD); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) this.box(u + s * w * 0.25 - w * 0.17, u + s * w * 0.25 + w * 0.17, y0 + 0.2 + (H * i) / 3, y0 + (H * (i + 1)) / 3 - 0.1, d, d + 0.06, mixc(col, [1, 1, 1], 0.05), M.WOOD); return this; }
  /** Sólido de revolución con centro en (u, d). */
  turn(u, y, d, prof, seg, col, mat) { const [x, z] = this.xz(u, d); lathe(this.B, x, this.y0 + y, z, prof, seg, col, { mat }); return this; }
  column(u, y, h, r, d, col, mat = M.PLASTER, { seg = 12, twist = false, base = 1 } = {}) {
    const b = r * 1.9; if (base) this.box(u - b * 0.8, u + b * 0.8, y, y + r * 0.7, d - b * 0.8, d + b * 0.8, col, mat);
    const pr = [[r * 1.4, r * 0.7], [r * 1.35, r * 1.2], [r, r * 1.5]]; if (twist) { const n = Math.round(h / (r * 2.2)); for (let i = 0; i <= n * 2; i++) pr.push([r * (i % 2 ? 1.13 : 0.86), r * 1.6 + ((h - r * 3.6) * i) / (n * 2)]); } else pr.push([r * 1.02, h * 0.35], [r * 0.86, h - r * 1.7]);
    pr.push([r * 1.05, h - r * 1.6], [r * 0.95, h - r * 1.3], [r * 1.45, h - r * 0.6]); this.turn(u, y, d, pr, seg, col, mat); this.box(u - b * 0.82, u + b * 0.82, y + h - r * 0.6, y + h, d - b * 0.82, d + b * 0.82, col, mat); return this;
  }
  pil(u, y0, y1, w, d, col, mat = M.PLASTER, d0 = 0) { this.box(u - w / 2, u + w / 2, y0, y1, d0, d0 + d, col, mat); this.box(u - w * 0.62, u + w * 0.62, y0, y0 + 0.35, d0, d0 + d + 0.08, col, mat); this.box(u - w * 0.6, u + w * 0.6, y1 - 0.4, y1 - 0.12, d0, d0 + d + 0.07, col, mat); this.box(u - w * 0.68, u + w * 0.68, y1 - 0.12, y1, d0, d0 + d + 0.12, col, mat); return this; }
  /** Cornisa de tres escalones entre u0 y u1. */
  cornice(u0, u1, y, h, out, col, mat = M.PLASTER, d = 0, back = 0.3) { for (let i = 0; i < 3; i++) { const e = out * (0.35 + 0.325 * i); this.box(u0 - e, u1 + e, y + (h * i) / 3, y + (h * (i + 1)) / 3, d - back, d + e, col, mat); } return this; }
  dentils(u0, u1, y, gap, w, h, out, col, d = 0) { const n = Math.max(1, Math.round((u1 - u0) / gap)); for (let i = 0; i <= n; i++) { const u = u0 + ((u1 - u0) * i) / n; this.box(u - w / 2, u + w / 2, y, y + h, d, d + out, col, M.PLASTER); } return this; }
  /** Balaustrada: zócalo, balaústres torneados, pasamanos y pilastras cada `post` m (con urna opcional). */
  balus(u0, u1, y, d, h, col, { mat = M.PLASTER, gap = 0.42, post = 3.2, w = 0.3, urn, ucol, seg = 5, pw = 0.5 } = {}) {
    const L = u1 - u0, np = Math.max(1, Math.round(L / post)); this.box(u0, u1, y, y + h * 0.16, d - w / 2, d + w / 2, col, mat); this.box(u0, u1, y + h * 0.84, y + h, d - w * 0.6, d + w * 0.6, col, mat);
    for (let k = 0; k <= np; k++) { const u = u0 + (L * k) / np; this.box(u - pw / 2, u + pw / 2, y, y + h * 1.06, d - pw / 2, d + pw / 2, col, mat); if (urn) this.urn(u, y + h * 1.06, d, urn, ucol || col); if (k === np) break; const s = L / np - pw, n = Math.max(1, Math.round(s / gap)); for (let i = 0; i < n; i++) this.turn(u + pw / 2 + (s * (i + 0.5)) / n, y + h * 0.16, d, [[w * 0.2, 0], [w * 0.42, h * 0.2], [w * 0.16, h * 0.42], [w * 0.3, h * 0.6], [w * 0.2, h * 0.68]], seg, col, mat); } return this;
  }
  urn(u, y, d, s, col, mat = M.PLASTER) { this.box(u - s * 0.28, u + s * 0.28, y, y + s * 0.18, d - s * 0.28, d + s * 0.28, col, mat); this.turn(u, y + s * 0.18, d, [[s * 0.1, 0], [s * 0.1, s * 0.14], [s * 0.3, s * 0.4], [s * 0.3, s * 0.52], [s * 0.12, s * 0.7], [s * 0.17, s * 0.82], [s * 0.05, s * 1.02], [0, s * 1.2]], 8, col, mat); return this; }
  /** Pináculo piramidal sobre dado (típico de los templos blancos de Sucre). */
  pin(u, y, d, s, col, mat = M.PLASTER) { this.box(u - s * 0.4, u + s * 0.4, y, y + s * 0.7, d - s * 0.4, d + s * 0.4, col, mat); this.box(u - s * 0.52, u + s * 0.52, y + s * 0.7, y + s * 0.84, d - s * 0.52, d + s * 0.52, col, mat); this.pyr(u, y + s * 0.84, d, s * 0.42, s * 0.42, s * 0.9, col, mat); this.turn(u, y + s * 1.6, d, [[s * 0.07, 0], [s * 0.16, s * 0.14], [0, s * 0.3]], 6, col, mat); return this; }
  /** Figura de pie con capa: piernas, torso, brazo extendido y cabeza. */
  statue(u, y, d, h, col, mat = M.FLAT) {
    for (const s of [-1, 1]) this.turn(u + s * h * 0.055, y, d + s * h * 0.02, [[h * 0.055, 0], [h * 0.035, h * 0.05], [h * 0.05, h * 0.25], [h * 0.06, h * 0.48]], 6, col, mat);
    this.turn(u, y + h * 0.42, d, [[h * 0.1, 0], [h * 0.085, h * 0.12], [h * 0.125, h * 0.33], [h * 0.1, h * 0.41], [h * 0.035, h * 0.43], [h * 0.035, h * 0.45], [h * 0.06, h * 0.49], [h * 0.06, h * 0.54], [0, h * 0.58]], 8, col, mat);
    this.prism([[u - h * 0.13, y + h * 0.08], [u + h * 0.13, y + h * 0.08], [u + h * 0.1, y + h * 0.82], [u - h * 0.1, y + h * 0.82]], d - h * 0.13, d - h * 0.07, col, mat);
    this.prism([[u + h * 0.08, y + h * 0.74], [u + h * 0.27, y + h * 0.6], [u + h * 0.25, y + h * 0.55], [u + h * 0.08, y + h * 0.66]], d, d + h * 0.06, col, mat); this.prism([[u - h * 0.09, y + h * 0.8], [u - h * 0.15, y + h * 0.78], [u - h * 0.15, y + h * 0.5], [u - h * 0.11, y + h * 0.5]], d - h * 0.03, d + h * 0.04, col, mat); return this;
  }
  cross(u, y, d, h, col, mat = M.FLAT, t = 0.07) { this.box(u - t, u + t, y, y + h, d - t, d + t, col, mat); this.box(u - h * 0.27, u + h * 0.27, y + h * 0.6, y + h * 0.6 + 2 * t, d - t, d + t, col, mat); return this; }
  pyr(u, y, d, hu, hd, h, col, mat = M.ROOF, over = 0) { const T = this.p(u, y + h, d), a = hu + over, b = hd + over, c = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([x, z]) => this.p(u + x, y, d + z)), O = this.p(u, y - 1, d); this.B.set({ m: mat }); for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4]; this.B.tri(p, q, T, orientN(p, q, T, [(p[0] + q[0]) / 2 - O[0], 0.3, (p[2] + q[2]) / 2 - O[2]]), col); } return this; }
  /** Pirámide/cono de n lados (chapiteles, techos de torres). */
  spire(u, y, d, r, h, n, col, mat = M.ROOF, flare = 0) { const prof = flare ? [[r * 1.12, 0], [r * 0.62, h * 0.3], [r * 0.28, h * 0.65], [0, h]] : [[r, 0], [0, h]]; return this.turn(u, y, d, prof, n, col, mat); }
  dome(u, y, d, r, h, col, mat = M.METAL, seg = 20) { const p = []; for (let i = 0; i <= 9; i++) { const a = (i / 9) * Math.PI / 2; p.push([r * Math.cos(a), h * Math.sin(a)]); } return this.turn(u, y, d, p, seg, col, mat); }
  /** Techo a dos aguas con cumbrera paralela a u (axis 0) o a d (axis 1). */
  gable(u0, u1, d0, d1, y, h, col, gcol, { axis = 0, over = 0.5, mat = M.ROOF, gmat = M.PLASTER, tk = 0.16 } = {}) {
    const B = this.B, U0 = u0 - over, U1 = u1 + over, D0 = d0 - over, D1 = d1 + over, P = (u, v, w) => this.p(u, v, w), k = axis ? h * over / ((u1 - u0) / 2) : h * over / ((d1 - d0) / 2), yy = y - k;
    const um = (u0 + u1) / 2, dm = (d0 + d1) / 2; B.set({ m: mat }); const f = (a, b, c, e, r) => { B.quad(a, b, c, e, orientN(a, b, c, r), col); const dn = (p) => [p[0], p[1] - tk, p[2]], ao = B.s.ao; B.set({ ao: ao * 0.5, m: M.WOOD }); B.quad(dn(a), dn(b), dn(c), dn(e), orientN(a, b, c, [-r[0], -1, -r[2]]), col.map((v) => v * 0.55)); B.set({ ao, m: mat }); B.quad(a, b, dn(b), dn(a), this.dir(axis ? Math.sign(r[3]) : 0, 0, axis ? 0 : Math.sign(r[3])), col.map((v) => v * 0.8)); };
    if (!axis) { f(P(U0, yy, D1), P(U1, yy, D1), P(U1, y + h, dm), P(U0, y + h, dm), [0, 1, 0, 1]); f(P(U0, yy, D0), P(U1, yy, D0), P(U1, y + h, dm), P(U0, y + h, dm), [0, 1, 0, -1]); if (gcol) { B.set({ m: gmat }); for (const [u, s] of [[u0, -1], [u1, 1]]) B.tri(P(u, y, d0), P(u, y, d1), P(u, y + h, dm), this.dir(s, 0, 0), gcol); } }
    else { f(P(U1, yy, D0), P(U1, yy, D1), P(um, y + h, D1), P(um, y + h, D0), [0, 1, 0, 1]); f(P(U0, yy, D0), P(U0, yy, D1), P(um, y + h, D1), P(um, y + h, D0), [0, 1, 0, -1]); if (gcol) { B.set({ m: gmat }); for (const [d, s] of [[d0, -1], [d1, 1]]) B.tri(P(u0, y, d), P(u1, y, d), P(um, y + h, d), this.dir(0, 0, s), gcol); } } return this;
  }
  /** Arquería exenta: n arcos sobre pilares o columnas entre u0 y u1. */
  arcade(u0, u1, y, h, n, d0, d1, col, { mat = M.PLASTER, pier = 0.55, spring = 0, arch = 1, cols, ccol } = {}) {
    const bw = (u1 - u0) / n, hs = []; for (let i = 0; i < n; i++) hs.push(Frame.hole(u0 + bw * (i + 0.5), y + spring, bw - pier, h - spring - Math.max(0.35, bw * 0.12), arch));
    if (spring) { for (let i = 0; i < n; i++) hs[i] = hs[i].map(([u, v]) => [u, v]); }
    this.prism([[u0, y + spring - (spring ? 0.001 : 0.001)], [u1, y + spring - 0.001], [u1, y + h], [u0, y + h]], d0, d1, col, mat, hs.map((q) => q.map(([u, v]) => [u, Math.max(v, y + spring + 0.02)])));
    if (cols) for (let i = 0; i <= n; i++) this.column(u0 + bw * i, y, spring || h * 0.6, cols, (d0 + d1) / 2, ccol || col, mat, { seg: 10 }); return this;
  }
  clock(u, y, d, r, face, dark) { const ring = (R, dd, c) => this.shape(Array.from({ length: 24 }, (_, i) => [u + R * Math.cos((i / 24) * 6.2832), y + R * Math.sin((i / 24) * 6.2832)]), dd, c, M.FLAT); ring(r * 1.12, d + 0.04, dark); ring(r, d + 0.07, face); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, c = Math.cos(a), s = Math.sin(a), n = [-s * 0.05 * r, c * 0.05 * r]; this.shape([[u + c * r * 0.72 - n[0], y + s * r * 0.72 - n[1]], [u + c * r * 0.93 - n[0], y + s * r * 0.93 - n[1]], [u + c * r * 0.93 + n[0], y + s * r * 0.93 + n[1]], [u + c * r * 0.72 + n[0], y + s * r * 0.72 + n[1]]], d + 0.09, dark, M.FLAT); }
    for (const [a, l, w] of [[2.2, 0.5, 0.07], [0.9, 0.78, 0.05]]) { const c = Math.cos(a), s = Math.sin(a), n = [-s * w * r, c * w * r]; this.shape([[u - n[0], y - n[1]], [u + c * r * l, y + s * r * l], [u + n[0], y + n[1]]], d + 0.1, dark, M.FLAT); } return this; }
  bell(u, y, d, s, col) { return this.turn(u, y, d, [[s * 0.5, 0], [s * 0.42, s * 0.12], [s * 0.3, s * 0.5], [s * 0.24, s * 0.85], [0, s]], 10, col, M.FLAT); }
  /** Banda en voluta (frontones barrocos): curva de puntos con grosor. */
  curve(pts, t, d0, d1, col, mat = M.PLASTER) { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(-(b[1] - a[1]) / l) * t, ((b[0] - a[0]) / l) * t]; this.strip([a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], d0, d1, col, mat); } return this; }
  steps(u0, u1, d0, n, tr, h, col, mat = M.STONE, wrap = true, baja = false) { for (let i = 0; i < n; i++) { const e = tr * (n - i), w = wrap ? e : 0, y = h * (i + 1 - (baja ? n : 0)); this.box(u0 - w, u1 + w, baja ? y - 1.5 : -1.5, y, d0 - 0.5, d0 + e, mixc(col, [0, 0, 0], 0.18), mat); this.box(u0 - w - 0.03, u1 + w + 0.03, y - 0.05, y, d0 - 0.5, d0 + e + 0.04, mixc(col, [1, 1, 1], 0.22), mat); } return this; }
  tree() { return this; }
}
