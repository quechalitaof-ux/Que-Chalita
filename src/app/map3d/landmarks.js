import * as THREE from 'three';
import { MeshBuilder, M, rgb, mixc, hash, box, wallBox, walls, cap, gable, hip, pyramid, lathe, arcProfile, perforated, railing } from './mesh.js';
import { sceneMaterial, sceneUniforms } from './shader.js';
import { treesMesh } from './world.js';

/* Puntos clave de Sucre modelados por código sobre sus huellas reales de OpenStreetMap (© colaboradores de OSM, ODbL)
   y las proporciones que se ven en fotografías: Plaza 25 de Mayo, Catedral con su torre de cuatro cuerpos, Casa de la
   Libertad con patio y arcadas, San Felipe Neri en sillería con terraza y dos torres, Mercado Central, torre de La
   Recoleta y la mini Torre Eiffel del Parque Bolívar. Coordenadas locales en metros (x este, z sur; origen = plaza). */

const PLAZA = { c: [9.4, 13.3], ang: 0.68, hw: 49, hd: 45.5 };
const CATEDRAL = [[-94.8, 92.5], [-87.7, 98.5], [-85.2, 100.7], [-77.2, 91.2], [-40.7, 122.0], [-34.7, 114.8], [-28.0, 120.5], [-19.8, 110.9], [-15.4, 105.6], [-22.0, 100.1], [-50.3, 76.2], [-42.5, 66.9], [-59.9, 51.7], [-68.3, 61.8], [-91.0, 88.0]];
const TORRE = { c: [-20.9, 105.5], ang: 0.703, hx: 4.3, hz: 3.4 };
const CASA = [[-114.0, -55.8], [-99.4, -43.9], [-105.1, -37.0], [-100.9, -33.6], [-104.1, -29.7], [-99.4, -25.9], [-101.0, -23.9], [-78.4, -5.4], [-49.3, -41.0], [-74.9, -61.9], [-80.2, -55.4], [-88.8, -62.4], [-95.2, -54.6], [-101.2, -59.5], [-96.5, -65.3], [-104.3, -71.7], [-110.1, -64.7], [-111.9, -63.0], [-109.6, -61.1]];
const SANFELIPE = [[-191.8, 247.4], [-152.5, 283.5], [-150.3, 285.5], [-124.6, 255.2], [-133.4, 247.7], [-131.0, 245.1], [-164.4, 214.0], [-179.1, 229.8], [-187.3, 238.6], [-185.4, 240.4]];
const MERCADO = [[-18.2, -267.7], [-7.5, -259.6], [2.8, -272.6], [38.0, -244.5], [60.9, -272.4], [77.9, -294.7], [79.2, -296.9], [128.5, -258.0], [133.7, -264.6], [121.8, -273.9], [109.8, -293.4], [99.6, -306.0], [93.8, -299.1], [81.0, -309.1], [93.8, -326.4], [87.7, -331.6], [55.3, -357.4], [34.3, -331.8]];
const RECOLETA_TORRE = { c: [622, 776], ang: 0.5 };
const EIFFEL = [-489, -663];
const SANFRANCISCO = [[60.2, -202.3], [74.1, -190.5], [108.6, -233.1], [95.0, -244.7], [61.4, -203.8]];   // huella real OSM/Overture (ODbL)

const area = (p) => 0.5 * p.reduce((s, [x, z], i) => { const [x2, z2] = p[(i + 1) % p.length]; return s + x * z2 - x2 * z; }, 0);
const ccw = (p) => (area(p) < 0 ? p.slice().reverse() : p);
const inPoly = (poly, x, z) => { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) ins = !ins; } return ins; };
function obb(p) {
  let best = null;
  for (let i = 0; i < p.length; i++) {
    const [x1, z1] = p[i], [x2, z2] = p[(i + 1) % p.length], a = Math.atan2(z2 - z1, x2 - x1), c = Math.cos(a), s = Math.sin(a);
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const [x, z] of p) { const u = x * c + z * s, v = -x * s + z * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const ar = (u1 - u0) * (v1 - v0); if (!best || ar < best.ar) { const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; best = { ar, a, c: [cu * c - cv * s, cu * s + cv * c], hu: (u1 - u0) / 2, hv: (v1 - v0) / 2 }; }
  }
  return best;
}
const R = (c, a, u, v) => { const ca = Math.cos(a), sa = Math.sin(a); return [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca]; };

/** Huellas que reemplazan a los edificios genéricos (centroide dentro = se omite). */
export const footprints = [CATEDRAL, CASA, SANFELIPE, MERCADO, SANFRANCISCO].map(ccw);
export const skipBuilding = (x, z) => footprints.some((p) => inPoly(p, x, z)) || (Math.hypot(x - RECOLETA_TORRE.c[0], z - RECOLETA_TORRE.c[1]) < 6);
export const skipPark = (x, z) => { const l = R([0, 0], 0, x - PLAZA.c[0], z - PLAZA.c[1]); return Math.hypot(l[0], l[1]) < 70; };
export const LANDMARKS = [
  { id: 'plaza', name: 'Plaza 25 de Mayo', at: [9.4, 13.3] }, { id: 'catedral', name: 'Catedral Metropolitana', at: [-55, 90] },
  { id: 'casa', name: 'Casa de la Libertad', at: [-80, -38] }, { id: 'sanfelipe', name: 'San Felipe Neri', at: [-158, 250] },
  { id: 'sanfrancisco', name: 'San Francisco', at: [80, -210] },
];

/** Construye todos los monumentos en una malla. ctx = { pal, groundAt }. Devuelve { group, grow }. */
export function buildLandmarks(ctx) {
  const { pal, groundAt } = ctx, B = new MeshBuilder(), uni = sceneUniforms(), group = new THREE.Group();
  const C = { plaster: rgb(pal.plaster), stone: rgb(pal.stone), stoneL: rgb(pal.stoneL), paving: rgb(pal.paving), tile: rgb(pal.roof[0], 0.95), tile2: rgb(pal.roof[1]), iron: rgb(pal.iron), dark: rgb(pal.iron, 1.2), bronze: rgb(pal.bronze), wood: rgb(pal.wood), grass: rgb(pal.grass), water: rgb(pal.water), metal: rgb(pal.metal), white: rgb(pal.wall[0]) };
  const gmin = (pts) => Math.min(...pts.map(([x, z]) => groundAt(x, z)));
  let seq = 1;
  const start = (g, c = [0, 0]) => B.set({ g, d: Math.hypot(c[0], c[1]) / 360 * 0.7 + 0.2 + (seq++ % 5) * 0.05, r: hash(seq * 7), m: M.FLAT });

  /* parche horizontal que sigue el terreno (adoquín, césped, agua) */
  function patch(c, a, hu, hv, dy, col, mat, n = 8) {
    B.set({ m: mat });
    const P = (u, v) => { const q = R(c, a, u, v); return [q[0], groundAt(q[0], q[1]) + dy, q[1]]; };
    const nu = Math.max(2, Math.ceil((2 * hu) / n)), nv = Math.max(2, Math.ceil((2 * hv) / n));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const u0 = -hu + (2 * hu * i) / nu, u1 = -hu + (2 * hu * (i + 1)) / nu, v0 = -hv + (2 * hv * j) / nv, v1 = -hv + (2 * hv * (j + 1)) / nv;
      B.quad(P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), [0, 1, 0], col);
    }
  }
  const poleLamp = (x, z, y) => { box(B, x, y, z, 0.12, 4.6, 0.12, 0, C.iron); box(B, x, y + 4.4, z, 0.38, 0.7, 0.38, 0, C.stoneL, C.stoneL); };

  /* ───────── Plaza 25 de Mayo ───────── */
  const trees = [];
  {
    const { c, ang, hw, hd } = PLAZA, g0 = groundAt(c[0], c[1]);
    start(g0, c); patch(c, ang, hw, hd, 0.5, C.paving, M.PAVE, 7);
    const gy = (u, v) => { const q = R(c, ang, u, v); return groundAt(q[0], q[1]); };
    // cuatro jardines con reja y senderos en cruz
    for (const [su, sv] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const hu = (hw - 13) / 2, hv = (hd - 13) / 2, cu = su * (4 + hu + 2), cv = sv * (4 + hv + 2), qc = R(c, ang, cu, cv);
      start(g0, c); patch(qc, ang, hu - 0.6, hv - 0.6, 1.15, C.grass, M.PLASTER, 6);
      const corners = [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv], [-hu, -hv]].map(([u, v]) => R(qc, ang, u, v));
      const yb = Math.max(...corners.map(([x, z]) => groundAt(x, z)));
      start(g0, c); railing(B, corners, yb + 0.55, 1.05, C.iron, C.iron, 2.2);
      for (let i = 0; i < 4; i++) wallBox(B, corners[i], corners[i + 1], yb + 0.5, 0.75, 0.9, C.stoneL);        // sardinel de piedra del jardín
      const n = 7 + ((su + 2) * (sv + 3)) % 3;
      for (let i = 0; i < n; i++) { const q = R(qc, ang, (hash(i * 5 + su * 9 + sv * 4) - 0.5) * (hu * 1.6), (hash(i * 11 + su * 3 - sv * 6) - 0.5) * (hv * 1.6)); trees.push([q[0], q[1], 1.55 + hash(i * 3 + su * 17 + sv) * 0.8]); }
    }
    // monumento central: gradas, pedestal con relieve y estatua de bronce
    start(g0, c); const gc = g0 + 0.55;
    lathe(B, c[0], gc, c[1], [[0, 0], [7.5, 0], [7.5, 0.35], [6.2, 0.35], [6.2, 0.7], [0, 0.7]], 28, C.stoneL, { mat: M.PAVE });
    box(B, c[0], gc + 0.7, c[1], 2.6, 1.4, 2.6, ang, C.stone, C.stoneL); box(B, c[0], gc + 2.1, c[1], 1.7, 5.4, 1.7, ang, C.stoneL, C.stone);
    box(B, c[0], gc + 7.5, c[1], 2.1, 0.6, 2.1, ang, C.stone, C.stoneL);
    lathe(B, c[0], gc + 8.1, c[1], [[0.0, 0], [0.8, 0], [0.9, 1.4], [0.55, 2.4], [0.7, 3.1], [0.4, 3.6], [0.0, 3.9]], 10, C.bronze);
    for (const [u, v] of [[8.2, 8.2], [-8.2, 8.2], [8.2, -8.2], [-8.2, -8.2], [hw - 3, hd - 3], [-(hw - 3), hd - 3], [hw - 3, -(hd - 3)], [-(hw - 3), -(hd - 3)]]) { const q = R(c, ang, u, v); poleLamp(q[0], q[1], groundAt(q[0], q[1]) + 0.55); }
    // fuente circular y pérgola de bancas no se modelan; el borde exterior lleva un sardinel de piedra
    const rim = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [-hw, -hd]].map(([u, v]) => R(c, ang, u, v));
    for (let i = 0; i < 4; i++) wallBox(B, rim[i], rim[i + 1], gmin([rim[i], rim[i + 1]]) + 0.2, 0.5, 0.7, C.stoneL);
  }

  /* ───────── Catedral Metropolitana ───────── */
  {
    const poly = ccw(CATEDRAL), g = gmin(poly), H = g + 13, o = obb(poly);
    start(g, [-55, 90]);
    B.set({ m: M.PLASTER });
    walls(B, poly, g - 2.5, H, mixc(C.plaster, [0, 0, 0], 0.22), C.plaster);
    B.set({ m: M.ROOF }); cap(B, poly, H + 0.05, C.tile2);
    const L = Math.max(o.hu, o.hv) * 0.86, W = Math.min(o.hu, o.hv) * 0.78, ang = o.hu >= o.hv ? o.a : o.a + Math.PI / 2;
    gable(B, o.c[0], H, o.c[1], L, W, 5.2, ang, C.tile, C.plaster);
    B.set({ m: M.PLASTER });
    const loop = poly.concat([poly[0]]); railing(B, loop, H + 0.05, 1.0, C.plaster, C.plaster, 2.4);
    // cornisa y contrafuertes ocres
    for (let i = 0; i < poly.length; i++) {
      const A = poly[i], Bp = poly[(i + 1) % poly.length], L2 = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]);
      B.set({ m: M.STONE }); wallBox(B, A, Bp, H - 0.8, 0.9, 1.3, C.stone, C.stoneL);
      const n = Math.floor(L2 / 7); for (let k = 1; k <= n; k++) { const t = k / (n + 1), x = A[0] + (Bp[0] - A[0]) * t, z = A[1] + (Bp[1] - A[1]) * t; box(B, x, g - 1, z, 0.55, 13.4, 0.55, Math.atan2(Bp[1] - A[1], Bp[0] - A[0]), C.stone, C.stoneL); }
    }
    // torre campanario: cuatro cuerpos con cornisa, balaustrada, arcos de campanas, reloj y remate
    const T = TORRE, gt = groundAt(T.c[0], T.c[1]), a = T.ang;
    const tier = (y0, h, sx, sz, arches, label) => {
      B.set({ m: M.PLASTER });
      if (!arches) { box(B, T.c[0], y0, T.c[1], sx, h, sz, a, C.plaster, C.plaster); }
      else {
        box(B, T.c[0], y0, T.c[1], sx * 0.8, h, sz * 0.8, a, mixc(C.stone, [0, 0, 0], 0.5), C.stone);        // núcleo oscuro (interior)
        const P = (u, v) => R(T.c, a, u, v), cs = [[-sx, -sz], [sx, -sz], [sx, sz], [-sx, sz]].map(([u, v]) => P(u, v));
        for (let i = 0; i < 4; i++) {
          const A = cs[i], Bp = cs[(i + 1) % 4], L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]), bw = L * 0.34, mid = L / 2;
          perforated(B, A, Bp, y0, y0 + h, 0.7, [{ u0: mid - bw / 2, u1: mid + bw / 2, v0: y0 + h * 0.18, v1: y0 + h * 0.82, arch: true }], C.plaster, M.PLASTER);
        }
      }
      for (const [u, v] of [[-sx, -sz], [sx, -sz], [sx, sz], [-sx, sz]]) { const q = R(T.c, a, u, v); B.set({ m: M.STONE }); box(B, q[0], y0, q[1], 0.45, h, 0.45, a, C.stone, C.stoneL); }   // pilastras ocres
      B.set({ m: M.PLASTER }); box(B, T.c[0], y0 + h, T.c[1], sx + 0.55, 0.7, sz + 0.55, a, C.plaster, C.plaster);                                                                  // cornisa
      const bal = [[-sx - 0.4, -sz - 0.4], [sx + 0.4, -sz - 0.4], [sx + 0.4, sz + 0.4], [-sx - 0.4, sz + 0.4], [-sx - 0.4, -sz - 0.4]].map(([u, v]) => R(T.c, a, u, v));
      if (label !== 'top') railing(B, bal, y0 + h + 0.7, 0.95, C.plaster, C.plaster, 1.6);
      for (const q of bal.slice(0, 4)) box(B, q[0], y0 + h + 0.7, q[1], 0.25, 1.9, 0.25, a, C.plaster, C.plaster);                                                                  // remates en las esquinas
    };
    const y1 = H - 1;
    tier(gt - 2.5, y1 - gt + 2.5 + 2, 4.3, 3.4, false);
    tier(y1 + 2, 9, 3.9, 3.1, true); tier(y1 + 11.7, 8.2, 3.5, 2.8, true); tier(y1 + 20.6, 6.5, 3.1, 2.5, false, 'top');
    // relojes en las cuatro caras
    for (let i = 0; i < 4; i++) { const q = R(T.c, a + (i * Math.PI) / 2, i % 2 ? 3.2 : 3.85, 0), yy = y1 + 20.6 + 3.6; B.set({ m: M.FLAT }); box(B, q[0], yy - 1.1, q[1], 0.18, 2.2, 1.1, a + (i * Math.PI) / 2, C.stoneL, C.stoneL); box(B, q[0], yy - 0.8, q[1], 0.22, 1.6, 0.8, a + (i * Math.PI) / 2, rgb(pal.wall[0]), rgb(pal.wall[0])); }
    B.set({ m: M.ROOF });
    lathe(B, T.c[0], y1 + 27.1, T.c[1], [[2.9, 0], [2.9, 0.4], [2.0, 1.3], [1.5, 2.6], [0.9, 4.0], [0.5, 5.2], [0.2, 6.2], [0, 6.3]], 16, C.tile);
    B.set({ m: M.FLAT }); box(B, T.c[0], y1 + 33.2, T.c[1], 0.1, 2.4, 0.1, 0, C.iron); box(B, T.c[0], y1 + 34.6, T.c[1], 0.6, 0.12, 0.1, 0, C.iron);
    // atrio: balaustrada de piedra con cruz atrial, frente a la torre
    const ang2 = o.a, ac = R(T.c, a, 10, 4);
    B.set({ m: M.STONE }); const atrio = [R(ac, a, -14, -16), R(ac, a, 14, -16), R(ac, a, 14, 16)].map((q) => q);
    railing(B, atrio, groundAt(ac[0], ac[1]) + 0.3, 1.3, C.stone, C.stoneL, 2.4);
    box(B, atrio[1][0], groundAt(atrio[1][0], atrio[1][1]), atrio[1][1], 0.7, 3.4, 0.7, ang2, C.stone, C.stoneL); box(B, atrio[1][0], groundAt(atrio[1][0], atrio[1][1]) + 3.4, atrio[1][1], 0.12, 1.4, 0.45, ang2, C.stoneL);
  }

  /* ───────── Casa de la Libertad (patio con arcadas y fuente) ───────── */
  {
    const o = obb(ccw(CASA)), a = o.a, hu = o.hu * 0.94, hv = o.hv * 0.94, g = gmin([R(o.c, a, -hu, -hv), R(o.c, a, hu, -hv), R(o.c, a, hu, hv), R(o.c, a, -hu, hv)]);
    const Hw = g + 6.3, wing = 11.2, P = (u, v, y) => { const q = R(o.c, a, u, v); return [q[0], y, q[1]]; };
    start(g, [-80, -38]);
    const outer = [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([u, v]) => R(o.c, a, u, v)), inner = [[-hu + wing, -hv + wing], [hu - wing, -hv + wing], [hu - wing, hv - wing], [-hu + wing, hv - wing]].map(([u, v]) => R(o.c, a, u, v));
    B.set({ m: M.FACADE }); walls(B, ccw(outer), g - 2.5, Hw, mixc(C.plaster, [0, 0, 0], 0.25), C.plaster);
    // arcada interior: arcos de medio punto sobre pilares
    for (let i = 0; i < 4; i++) {
      const A = inner[i], Bp = inner[(i + 1) % 4], L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]), n = Math.max(3, Math.round(L / 4.1)), bay = L / n, holes = [];
      for (let k = 0; k < n; k++) holes.push({ u0: k * bay + 0.65, u1: (k + 1) * bay - 0.65, v0: g + 0.45, v1: g + 4.7, arch: true });
      perforated(B, A, Bp, g - 0.5, g + 5.7, 0.9, holes, C.plaster, M.PLASTER);
    }
    // techo de teja en anillo (alero exterior → cumbrera → alero del patio)
    const ring = (d, y) => [[-hu + d, -hv + d], [hu - d, -hv + d], [hu - d, hv - d], [-hu + d, hv - d]].map(([u, v]) => P(u, v, y));
    const o1 = ring(-0.5, Hw - 0.2), r1 = ring(wing * 0.52, Hw + 2.4), i1 = ring(wing + 0.5, Hw - 0.1);
    B.set({ m: M.ROOF });
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; B.quad(o1[i], o1[j], r1[j], r1[i], [0, 1, 0], C.tile); B.quad(r1[i], r1[j], i1[j], i1[i], [0, 1, 0], C.tile2); }
    // patio: adoquín, fuente de piedra y naranjo
    const pc = o.c, pu = hu - wing - 0.2, pv = hv - wing - 0.2;
    patch(pc, a, pu, pv, 0.45, C.paving, M.PAVE, 4);
    lathe(B, pc[0], groundAt(pc[0], pc[1]) + 0.45, pc[1], [[0, 0.0], [2.3, 0.0], [2.3, 0.9], [2.0, 0.9], [2.0, 0.6], [0.5, 0.6], [0.5, 2.0], [1.0, 2.2], [0.5, 2.5], [0.3, 3.0], [0, 3.1]], 20, C.stoneL, { mat: M.FLAT });
    lathe(B, pc[0], groundAt(pc[0], pc[1]) + 1.05, pc[1], [[0, 0], [1.95, 0], [0, 0.02]], 20, C.water, { mat: M.FLAT });
    // dos aguas con lucarna sobre el portal de la plaza (lado largo noreste)
    const q = R(o.c, a, 0, -hv + 5.5); B.set({ m: M.PLASTER }); box(B, q[0], Hw - 0.2, q[1], 2.2, 3.4, 2.2, a, C.plaster, C.plaster);
    gable(B, q[0], Hw + 3.2, q[1], 2.9, 2.9, 1.9, a + Math.PI / 2, C.tile, C.plaster);
    trees.push(...[R(pc, a, 6, 5), R(pc, a, -7, -4)].map((p) => [p[0], p[1], 0.9]));
  }

  /* ───────── San Felipe Neri: sillería ocre, terraza con balaustrada y dos torres blancas ───────── */
  {
    const poly = ccw(SANFELIPE), g = gmin(poly), H = g + 13.5;
    start(g, [-158, 250]);
    B.set({ m: M.STONE }); walls(B, poly, g - 2.5, H, mixc(C.stone, [0, 0, 0], 0.25), C.stone);
    B.set({ m: M.PLASTER }); cap(B, poly, H + 0.05, mixc(C.stoneL, C.plaster, 0.5));
    const loop = poly.concat([poly[0]]); B.set({ m: M.STONE }); railing(B, loop, H + 0.05, 1.05, C.stoneL, C.stoneL, 2.2);
    for (let i = 0; i < poly.length; i++) {                                              // contrafuertes escalonados
      const A = poly[i], Bp = poly[(i + 1) % poly.length], L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]), n = Math.floor(L / 6.5), an = Math.atan2(Bp[1] - A[1], Bp[0] - A[0]);
      for (let k = 1; k <= n; k++) { const t = k / (n + 1), x = A[0] + (Bp[0] - A[0]) * t, z = A[1] + (Bp[1] - A[1]) * t; box(B, x, g - 1.5, z, 0.7, 14.2, 0.7, an, C.stone, C.stoneL); }
    }
    // torres gemelas junto a la esquina del frente (lado corto sureste)
    const E0 = poly[1], E1 = poly[3], ex = E1[0] - E0[0], ez = E1[1] - E0[1], el = Math.hypot(ex, ez), ux = ex / el, uz = ez / el, nx = -uz, nz = ux, an = Math.atan2(uz, ux);
    const mid = poly.reduce((s, p) => [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length], [0, 0]);
    const sgn = (mid[0] - E0[0]) * nx + (mid[1] - E0[1]) * nz > 0 ? 1 : -1;
    for (const t of [0.3, 0.7]) {
      const x = E0[0] + ex * t + nx * 3.4 * sgn, z = E0[1] + ez * t + nz * 3.4 * sgn;
      B.set({ m: M.PLASTER });
      for (let k = 0; k < 2; k++) {
        const y0 = H + k * 6.4, s = 2.3 - k * 0.3;
        box(B, x, y0, z, s, 6.4, s, an, C.plaster, C.plaster);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = R([x, z], an, dx * (s + 0.05), dz * (s + 0.05)); B.set({ m: M.FLAT }); box(B, q[0], y0 + 1.8, q[1], dx ? 0.1 : 0.7, 3.3, dz ? 0.1 : 0.7, an, C.dark, C.dark); }
        B.set({ m: M.PLASTER }); box(B, x, y0 + 6.4, z, s + 0.4, 0.5, s + 0.4, an, C.stoneL, C.stoneL);
      }
      B.set({ m: M.ROOF }); lathe(B, x, H + 12.9, z, [[2.2, 0], [2.2, 0.3], [1.6, 1.2], [0.9, 2.1], [0.3, 2.8], [0, 3.1]], 14, C.tile);
      B.set({ m: M.FLAT }); box(B, x, H + 15.9, z, 0.09, 1.7, 0.09, 0, C.iron);
    }
    for (let i = 0; i < poly.length; i += 2) {                                           // pináculos blancos en las esquinas
      const p = poly[i]; B.set({ m: M.PLASTER }); box(B, p[0], H + 1, p[1], 0.9, 2.6, 0.9, an, C.plaster, C.plaster);
      B.set({ m: M.ROOF }); pyramid(B, p[0], H + 3.6, p[1], 1.05, 1.05, 1.3, an, C.tile);
    }
  }

  /* ───────── San Francisco: fachada barroca sobria, dos torres desiguales (izquierda de 3 cuerpos y
     cúpula, derecha de 2 cuerpos con la Campana de la Libertad) unidas por una espadaña ─────────
     Huella real (OSM/Overture); altura y proporción de las torres estimadas de la descripción de la
     Wikipedia en español (sin foto propia todavía — ver "fotos que me faltan" en PROGRESO.md). */
  {
    const poly = ccw(SANFRANCISCO), g = gmin(poly), H = g + 10.5, o = obb(poly);
    start(g, [80, -210]);
    B.set({ m: M.PLASTER }); walls(B, poly, g - 2.5, H, mixc(C.plaster, [0, 0, 0], 0.22), C.plaster);
    const L = Math.max(o.hu, o.hv) * 0.9, W = Math.min(o.hu, o.hv) * 0.8, ang = o.hu >= o.hv ? o.a : o.a + Math.PI / 2;
    B.set({ m: M.ROOF }); gable(B, o.c[0], H, o.c[1], L, W, 4.4, ang, C.tile, C.plaster);
    // fachada: el lado corto de la nave lleva las dos torres y, entre ellas, la espadaña (orientación
    // estimada: la huella no deja claro cuál lado da a la calle — falta una foto para confirmarlo)
    const E0 = poly[3], E1 = poly[4], fx = E1[0] - E0[0], fz = E1[1] - E0[1], fl = Math.hypot(fx, fz) || 1, ux = fx / fl, uz = fz / fl, nx = -uz, nz = ux;
    const mid = [(E0[0] + E1[0]) / 2, (E0[1] + E1[1]) / 2], an = Math.atan2(uz, ux);
    const inward = (mid[0] - o.c[0]) * nx + (mid[1] - o.c[1]) * nz < 0 ? 1 : -1;                   // normal que mira afuera de la iglesia
    const front = (d) => [mid[0] + nx * d * inward, mid[1] + nz * d * inward];
    const tower = (side, bodies, topH) => {                                                        // side: -1 izq (3 cuerpos+cúpula), 1 der (2 cuerpos)
      const base = front(2.6), [tx, tz] = [base[0] + ux * side * 6.2, base[1] + uz * side * 6.2];
      let y = g, s = 2.5;
      for (let k = 0; k < bodies; k++) {
        const h = k === 0 ? 5.5 : 4.2;
        B.set({ m: M.PLASTER }); box(B, tx, y, tz, s, h, s, an, C.plaster, C.plaster);
        B.set({ m: M.STONE }); for (const d of [-1, 1]) { const q = R([tx, tz], an, d * (s + 0.05), 0); box(B, q[0], y, q[1], 0.35, h, s * 0.9, an, C.stone, C.stoneL); }  // pilastras
        y += h; s -= 0.35;
      }
      B.set({ m: M.PLASTER }); box(B, tx, y, tz, s + 0.4, 0.5, s + 0.4, an, C.stoneL, C.stoneL);     // cornisa de remate
      B.set({ m: M.ROOF });
      if (topH) lathe(B, tx, y + 0.5, tz, [[s, 0], [s, 0.3], [s * 0.7, 1.2], [s * 0.35, 2.2], [0, topH]], 14, C.tile);  // cúpula (torre izquierda)
      else pyramid(B, tx, y + 0.5, tz, s, s, 2.6, an, C.tile);                                        // remate piramidal (torre derecha, más baja)
      return [tx, tz, y + 0.5];
    };
    const [lx, lz] = tower(-1, 3, 3.4);
    tower(1, 2, 0);
    // espadaña: paño decorativo que une las torres en su primer cuerpo, con la silueta escalonada típica
    const sp0 = front(2.6), spx0 = sp0[0] + ux * -3.2, spz0 = sp0[1] + uz * -3.2, spx1 = sp0[0] + ux * 3.2, spz1 = sp0[1] + uz * 3.2;
    B.set({ m: M.PLASTER });
    box(B, (spx0 + spx1) / 2, g + 5.5, (spz0 + spz1) / 2, 3.3, 2.2, 0.5, an, C.plaster, C.plaster);
    box(B, (spx0 + spx1) / 2, g + 7.4, (spz0 + spz1) / 2, 2.0, 1.6, 0.5, an, C.plaster, C.plaster);
    // puerta principal, entre las torres
    B.set({ m: M.FLAT }); const doorC = front(0.3); box(B, doorC[0], g + 1.5, doorC[1], 1.5, 3.0, 0.3, an, C.wood, C.wood);
  }

  /* ───────── Mercado Central ───────── */
  {
    const poly = ccw(MERCADO), g = gmin(poly), H = g + 8.5, o = obb(poly);
    start(g, [60, -300]);
    B.set({ m: M.PLASTER }); walls(B, poly, g - 2.5, H, mixc(C.plaster, [0, 0, 0], 0.2), C.plaster); cap(B, poly, H + 0.05, C.metal);
    const L = Math.max(o.hu, o.hv) * 0.93, W = Math.min(o.hu, o.hv) * 0.86, ang = o.hu >= o.hv ? o.a : o.a + Math.PI / 2;
    gable(B, o.c[0], H, o.c[1], L, W, 4.2, ang, C.metal, C.plaster, { roofMat: M.PLASTER });
  }

  /* ───────── La Recoleta: torre de reloj en piedra con cúpula ───────── */
  {
    const T = RECOLETA_TORRE, g = groundAt(T.c[0], T.c[1]);
    start(g, T.c); B.set({ m: M.STONE });
    box(B, T.c[0], g - 2, T.c[1], 3.1, 17.5, 3.1, T.ang, C.stone, C.stoneL);
    perforated(B, R(T.c, T.ang, -3.1, -3.1), R(T.c, T.ang, 3.1, -3.1), g, g + 7, 0.5, [{ u0: 1.7, u1: 4.5, v0: g, v1: g + 5.6, arch: true }], C.stone, M.STONE);
    B.set({ m: M.PLASTER }); box(B, T.c[0], g + 15.5, T.c[1], 2.6, 3.4, 2.6, T.ang, C.plaster, C.plaster);
    B.set({ m: M.FLAT }); const q = R(T.c, T.ang, 2.62, 0); box(B, q[0], g + 16.2, q[1], 0.16, 1.5, 0.75, T.ang, C.white, C.white);
    B.set({ m: M.ROOF }); lathe(B, T.c[0], g + 18.9, T.c[1], [[2.7, 0], [2.7, 0.3], [1.8, 1.1], [0.9, 2.0], [0.2, 2.6], [0, 2.8]], 12, C.tile);
  }

  /* ───────── mini Torre Eiffel del Parque Bolívar ───────── */
  {
    const [x, z] = EIFFEL, g = groundAt(x, z); start(g, [x, z]); B.set({ m: M.FLAT });
    const leg = (hx, y0, h) => { for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) box(B, x + sx * hx, y0, z + sz * hx, 0.45, h, 0.45, 0, C.iron, C.iron); };
    leg(4.4, g, 6); leg(3.2, g + 6, 6); box(B, x, g + 11.6, z, 4.2, 0.7, 4.2, 0, C.iron, C.dark);
    leg(1.8, g + 12.3, 7); box(B, x, g + 19, z, 2.2, 0.5, 2.2, 0, C.iron, C.dark);
    lathe(B, x, g + 19.5, z, [[1.0, 0], [0.5, 4.0], [0.2, 8.0], [0, 9.0]], 6, C.iron);
  }

  const mesh = new THREE.Mesh(B.geometry(), sceneMaterial(uni)); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; group.add(mesh);
  group.add(treesMesh(pal, trees, groundAt, 1));
  return { group, grow: uni.uGrow };
}
