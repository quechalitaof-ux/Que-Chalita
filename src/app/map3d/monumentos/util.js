import { M, walls, cap, mixc } from '../mesh.js';
import { Frame } from '../kit.js';

/* Ayudas comunes a los monumentos: huellas, masas y piezas que se repiten en los templos blancos de Sucre. */
const area = (p) => 0.5 * p.reduce((s, [x, z], i) => { const [x2, z2] = p[(i + 1) % p.length]; return s + x * z2 - x2 * z; }, 0);
export const ccw = (p) => (area(p) < 0 ? p.slice().reverse() : p);
export const inPoly = (poly, x, z) => { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) ins = !ins; } return ins; };
export const mid = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
export const dark = (c, k = 0.3) => mixc(c, [0, 0, 0], k);

/** Muros + tapa de una huella. */
export function mass(B, poly, g, H, col, mat, capCol, capMat = M.AZOTEA) {
  const p = ccw(poly); B.set({ m: mat, top: g + H }); walls(B, p, g - 3, g + H, col, col); if (capCol) { B.set({ m: capMat }); cap(B, p, g + H + 0.03, capCol); } B.set({ top: 1e4 });
}
/** Rectángulo local de un Frame como huella en el mundo. */
export const rect = (F, u0, u1, d0, d1) => [F.xz(u0, d0), F.xz(u1, d0), F.xz(u1, d1), F.xz(u0, d1)];
export const frame = (B, A, C, ref, g) => Frame.edge(B, A, C, ref, g);

/** Cuerpo de campanas: muro hueco con n arcos por cara, pilastras, cornisa y campanas. */
export function belfry(F, u, d, y, hu, hd, h, C, { n = 1, w = 0.42, col = C.plaster, pil = col, pmat = M.PLASTER, bell = true, sill = 0.16, th = 0.6, corn = 0.5 } = {}) {
  F.sides(u, d, y, hu, hd, (f, hw) => {
    const bw = (2 * hw) / n, hs = []; for (let i = 0; i < n; i++) hs.push(Frame.hole(-hw + bw * (i + 0.5), h * sill, bw * w, h * (0.9 - sill), 1));
    f.prism([[-hw, 0], [hw, 0], [hw, h], [-hw, h]], -th, 0, col, M.PLASTER, hs);
    for (let i = 0; i < n; i++) { f.trim(-hw + bw * (i + 0.5), h * sill, bw * w, h * (0.9 - sill), 1, 0.16, 0, 0.1, pil, pmat, true); if (bell) { f.bell(-hw + bw * (i + 0.5), h * 0.36, -hd * 0.45, Math.min(1.3, bw * 0.38), C.bronze); f.box(-hw + bw * (i + 0.5) - bw * w * 0.5, -hw + bw * (i + 0.5) + bw * w * 0.5, h * 0.36 + Math.min(1.3, bw * 0.38), h * 0.36 + Math.min(1.3, bw * 0.38) + 0.14, -hd * 0.45 - 0.08, -hd * 0.45 + 0.08, C.wood, M.WOOD); } }
    for (const s of [-1, 1]) f.pil(s * (hw - 0.3), 0, h, 0.6, 0.18, pil, pmat);
  });
  F.box(u - hu + 0.1, u + hu - 0.1, y - 0.05, y + 0.12, d - hd + 0.1, d + hd - 0.1, C.tile2, M.FLAT); F.box(u - hu, u + hu, y + h - 0.2, y + h, d - hd, d + hd, col);
  if (corn) F.sides(u, d, y, hu, hd, (f, hw) => f.cornice(-hw, hw, h, 0.55, corn, col));
}
/** Espadaña: paño recto con huecos para campanas en 1 o 2 cuerpos, volutas y pináculos. */
export function espadana(F, u, y, d, C, { w = 5, h1 = 4.6, h2 = 3, n = 2, th = 0.9, col = C.plaster } = {}) {
  const hs = []; for (let i = 0; i < n; i++) hs.push(Frame.hole(u - w / 2 + (w * (i + 0.5)) / n, y + 0.6, (w / n) * 0.5, h1 - 1.2, 1));
  F.prism([[u - w / 2, y], [u + w / 2, y], [u + w / 2, y + h1], [u - w / 2, y + h1]], d - th / 2, d + th / 2, col, M.PLASTER, hs);
  hs.forEach((_, i) => { const x = u - w / 2 + (w * (i + 0.5)) / n; F.bell(x, y + 1.3, d, Math.min(0.95, (w / n) * 0.42), C.bronze); F.box(x - 0.6, x + 0.6, y + 1.3 + 0.95, y + 2.38, d - 0.07, d + 0.07, C.wood, M.WOOD); });
  for (let i = 0; i <= n; i++) F.pil(u - w / 2 + 0.25 + ((w - 0.5) * i) / n, y, y + h1, 0.42, 0.14, col, M.PLASTER, d + th / 2);
  F.cornice(u - w / 2, u + w / 2, y + h1, 0.45, 0.35, col, M.PLASTER, d + th / 2, th + 0.3);
  if (h2) { const w2 = w * 0.42, y2 = y + h1 + 0.45; F.prism([[u - w2 / 2, y2], [u + w2 / 2, y2], [u + w2 / 2, y2 + h2], [u - w2 / 2, y2 + h2]], d - th / 2, d + th / 2, col, M.PLASTER, [Frame.hole(u, y2 + 0.4, w2 * 0.45, h2 - 0.8, 1)]); F.bell(u, y2 + 0.9, d, 0.6, C.bronze);
    for (const s of [-1, 1]) { F.prism([[u + s * w2 / 2, y2], [u + s * w * 0.42, y2], [u + s * w * 0.36, y2 + h2 * 0.25], [u + s * w2 * 0.68, y2 + h2 * 0.42], [u + s * w2 / 2, y2 + h2 * 0.8]], d - th * 0.35, d + th * 0.35, col); F.pin(u + s * w * 0.45, y2, d, 0.8, col); }
    F.cornice(u - w2 / 2, u + w2 / 2, y2 + h2, 0.35, 0.25, col, M.PLASTER, d + th / 2, th + 0.2); F.prism([[u - w2 / 2, y2 + h2 + 0.35], [u + w2 / 2, y2 + h2 + 0.35], [u + w2 * 0.2, y2 + h2 + 1], [u - w2 * 0.2, y2 + h2 + 1]], d - th / 2, d + th / 2, col); F.cross(u, y2 + h2 + 1, d, 1.3, C.iron); return y2 + h2 + 1; }
  F.pin(u, y + h1 + 0.45, d, 1, col); return y + h1;
}
/** Cúpula blanca octogonal con techo de teja y linterna. */
export function cimborrio(F, u, d, y, r, C, { h = 3.6, roof = C.tile, cap: k = 2.4 } = {}) {
  F.sides(u, d, y, r, r, (f, hw, i) => { f.box(-hw, hw, 0, h, -0.4, 0, C.plaster); f.pil(-hw + 0.12, 0, h, 0.36, 0.12, C.plaster); if (i % 2 === 0) f.win(0, h * 0.25, 0.9, h * 0.5, { arch: 1, col: C.glass, frame: C.plaster, bars: 1, bar: C.iron }); f.cornice(-hw, hw, h, 0.4, 0.4, C.plaster); }, 8);
  F.spire(u, y + h + 0.4, d, r * 1.08, k, 8, roof, M.ROOF, 0); const y2 = y + h + 0.4 + k * 0.72;
  F.sides(u, d, y2, r * 0.3, r * 0.3, (f, hw, i) => { f.box(-hw, hw, 0, 1.5, -0.2, 0, C.plaster); if (i % 2 === 0) f.win(0, 0.35, hw * 0.9, 0.9, { arch: 1, col: C.dark }); }, 8); F.dome(u, y2 + 1.5, d, r * 0.36, r * 0.32, C.plaster, M.PLASTER, 8); F.cross(u, y2 + 1.5 + r * 0.3, d, 1.2, C.iron);
}
/** Farol de hierro de cuatro vidrios. */
export function farol(F, u, y, d, C, { h = 3.6, arms = 1 } = {}) {
  F.turn(u, y, d, [[0.2, 0], [0.2, 0.25], [0.11, 0.4], [0.09, 0.9], [0.055, 1.1], [0.045, h]], 7, C.iron, M.FLAT);
  const cab = (cu, cy, cd) => { F.box(cu - 0.14, cu + 0.14, cy, cy + 0.36, cd - 0.14, cd + 0.14, C.lamp, M.LAMP); F.pyr(cu, cy + 0.36, cd, 0.22, 0.22, 0.2, C.iron, M.FLAT); F.box(cu - 0.08, cu + 0.08, cy - 0.08, cy, cd - 0.08, cd + 0.08, C.iron, M.FLAT); };
  if (arms === 1) cab(u, y + h, d); else { F.box(u - 0.6, u + 0.6, y + h - 0.1, y + h - 0.04, d - 0.03, d + 0.03, C.iron, M.FLAT); cab(u - 0.58, y + h - 0.5, d); cab(u + 0.58, y + h - 0.5, d); cab(u, y + h, d); }
}
/** Posición u de un punto del mundo sobre una fachada. */
export const uDe = (F, [x, z]) => (x - F.c[0]) * F.ux + (z - F.c[1]) * F.uz;
/** Barra entre dos puntos 3D (celosías, rejas). */
export function beam(B, p, q, t, col) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1, a = d.map((v) => v / l), h = Math.abs(a[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; const x = [a[1] * h[2] - a[2] * h[1], a[2] * h[0] - a[0] * h[2], a[0] * h[1] - a[1] * h[0]], lx = Math.hypot(...x), e = x.map((v) => v / lx), f = [a[1] * e[2] - a[2] * e[1], a[2] * e[0] - a[0] * e[2], a[0] * e[1] - a[1] * e[0]]; B.set({ m: M.FLAT });
  for (const [n, s] of [[e, f], [f, e], [e.map((v) => -v), f], [f.map((v) => -v), e]]) { const P = (o, k) => [0, 1, 2].map((i) => o[i] + n[i] * t + s[i] * t * k); B.quad(P(p, -1), P(p, 1), P(q, 1), P(q, -1), n, col); }
}
/** Contorno corrido hacia adentro (esquinas a inglete). */
export function inset(poly, w) { const p = ccw(poly), n = p.length; return p.map((b, i) => { const a = p[(i + n - 1) % n], c = p[(i + 1) % n], u = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l]; }, n1 = u(a, b), n2 = u(b, c), m = [n1[0] + n2[0], n1[1] + n2[1]], l = Math.hypot(...m) || 1, k = w / Math.max(0.5, (m[0] * n1[0] + m[1] * n1[1]) / l); return [b[0] + (m[0] / l) * k, b[1] + (m[1] / l) * k]; }); }
/** Crujías con techo de teja alrededor de un patio: muros, faldones y patio empedrado. */
export function crujias(B, C, poly, g, H, w, { col = C.plaster, tile = C.tile, rise = 0.42, mat = M.PLASTER, over = 0.5, patio = C.paving } = {}) {
  const p = ccw(poly), r = inset(p, w / 2), q = inset(p, w), e = inset(p, -over), e2 = inset(p, w + over), n = p.length, Y = g + H, R = Y + (w / 2) * rise, lo = Y - over * rise; B.set({ top: Y }); 
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, L = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]) || 1, nn = [(p[j][1] - p[i][1]) / L, 0, -(p[j][0] - p[i][0]) / L], v = (a, y) => [a[0], y, a[1]]; B.set({ m: mat }); B.wall(p[i], p[j], g - 3, Y, nn, col); B.wall(q[j], q[i], g - 1, Y, nn.map((k) => -k), col);
    B.set({ m: M.ROOF }); for (const [a, b] of [[e, r], [e2, r]]) { const A = v(a[i], lo), D = v(a[j], lo), E = v(b[j], R), G = v(b[i], R), s = a === e ? 1 : -1, no = [nn[0] * s * rise, 1, nn[2] * s * rise], l = Math.hypot(...no); B.quad(A, D, E, G, no.map((k) => k / l), tile); } }
  B.set({ m: M.SLAB, top: 1e4 }); cap(B, q, g + 0.12, patio);
}
/** Bandera en mástil: franjas horizontales. */
export function bandera(F, u, y, d, C, cols, { h = 5, w = 2.2, f = 1.4 } = {}) { F.turn(u, y, d, [[0.07, 0], [0.04, h], [0, h + 0.1]], 6, C.white, M.FLAT); cols.forEach((c, i) => F.box(u + 0.05, u + w, y + h - f + (f / cols.length) * (cols.length - 1 - i), y + h - f + (f / cols.length) * (cols.length - i), d - 0.03, d + 0.03, c, M.FLAT)); }
/** Banca de hierro y madera. */
export function banca(F, u, d, y, C) { for (const s of [-0.75, 0.75]) { F.box(u + s - 0.04, u + s + 0.04, y, y + 0.45, d - 0.22, d + 0.22, C.iron, M.FLAT); F.box(u + s - 0.04, u + s + 0.04, y + 0.45, y + 0.95, d - 0.26, d - 0.18, C.iron, M.FLAT); } F.box(u - 0.9, u + 0.9, y + 0.43, y + 0.49, d - 0.2, d + 0.24, C.woodL, M.WOOD); F.box(u - 0.9, u + 0.9, y + 0.62, y + 0.95, d - 0.24, d - 0.19, C.woodL, M.WOOD); }
/** Fuente circular de piedra con platos. r = radio del estanque. */
export function fuente(F, u, d, C, { r = 4, col = C.stoneL, platos = [[1.9, 2.5], [0.8, 3.9]], gradas = 0, y = 0, baranda = false } = {}) {
  for (let i = 0; i < gradas; i++) F.turn(u, y - 1, d, [[r + 0.9 + (gradas - i) * 0.55, 0], [r + 0.9 + (gradas - i) * 0.55, 1 + 0.17 * (i + 1)], [r - 0.5, 1 + 0.17 * (i + 1)]], 16, col, M.STONE); const b = y + gradas * 0.17;
  F.turn(u, b - 0.6, d, [[r, 0], [r, 1.3], [r + 0.16, 1.35], [r + 0.16, 1.5], [r - 0.3, 1.5], [r - 0.3, 1]], 24, col, M.STONE); F.turn(u, b + 0.55, d, [[r - 0.28, 0], [0, 0.005]], 24, C.water, M.WATER); if (baranda) for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832; F.turn(u + Math.cos(a) * r, b + 0.1, d + Math.sin(a) * r, [[0.07, 0], [0.13, 0.25], [0.06, 0.5], [0.1, 0.75]], 5, col, M.STONE); }
  let y0 = b + 0.2, rr = 0.62; for (const [R, h] of platos) { const Y = b + h; F.turn(u, y0, d, [[rr, 0], [rr * 0.8, 0.3], [rr * 0.45, (Y - y0) * 0.45], [rr * 0.62, (Y - y0) * 0.7], [rr * 0.4, Y - y0]], 10, col, M.STONE); F.turn(u, Y, d, [[rr * 0.4, 0], [R * 0.6, 0.16], [R, 0.42], [R * 1.03, 0.55], [R * 0.88, 0.5], [0, 0.42]], 20, col, M.STONE); F.turn(u, Y + 0.46, d, [[R * 0.85, 0], [0, 0.004]], 16, C.water, M.WATER); y0 = Y + 0.4; rr *= 0.62; } F.turn(u, y0, d, [[rr, 0], [rr * 0.7, 0.5], [rr * 1.1, 0.8], [0, 1.2]], 8, col, M.STONE);
}
/** Estatua de bronce sobre pedestal. */
export function monumento(F, u, d, C, { h = 3, s = 2.2, w = 1.1, col = C.stoneL, g = 0 } = {}) { F.box(u - w * 1.5, u + w * 1.5, g - 1, g + 0.3, d - w * 1.5, d + w * 1.5, col, M.STONE); F.box(u - w * 1.15, u + w * 1.15, g + 0.3, g + 0.65, d - w * 1.15, d + w * 1.15, col, M.STONE); F.box(u - w * 0.8, u + w * 0.8, g + 0.65, g + h - 0.35, d - w * 0.8, d + w * 0.8, col, M.STONE); F.box(u - w, u + w, g + h - 0.35, g + h, d - w, d + w, col, M.STONE); F.statue(u, g + h, d, s, C.bronze); }
