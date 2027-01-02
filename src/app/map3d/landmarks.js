import * as THREE from 'three';
import { MeshBuilder, M, rgb, hash } from './mesh.js';
import { sceneMaterial, sceneUniforms } from './shader.js';
import { treesMesh, follaje, follajeMesh } from './trees.js';
import { ccw, inPoly } from './monumentos/util.js';
import * as centro from './monumentos/centro.js';
import * as norte from './monumentos/norte.js';
import * as plazas from './monumentos/plazas.js';
import * as plaza25 from './monumentos/plaza25.js';
import { lampGlow } from './world.js';

/* Registro de monumentos. Cada uno se arma en su propia malla, con la huella real de OpenStreetMap (ODbL) y las
   proporciones de sus fotos. Coordenadas locales en metros (x este, z sur; origen = Plaza 25 de Mayo). */
export const LANDMARKS = [
  { id: 'catedral', name: 'Catedral Metropolitana', at: [-55, 90], build: centro.catedral, foot: [centro.CATEDRAL] },
  { id: 'casa', name: 'Casa de la Libertad', at: [-80, -38], build: centro.casa, foot: [centro.CASA] },
  { id: 'gobernacion', name: 'Gobernación de Chuquisaca', at: [-77, 45], build: centro.gobernacion, foot: [centro.GOBERNACION] },
  { id: 'sanfelipe', name: 'San Felipe Neri', at: [-165, 262], build: centro.sanFelipe, foot: [centro.FELIPE_T, centro.FELIPE_C] },
  { id: 'sanfrancisco', name: 'San Francisco', at: [84, -217], build: centro.sanFrancisco, foot: [centro.FRANCISCO] },
  { id: 'santodomingo', name: 'Santo Domingo', at: [203, 131], build: centro.santoDomingo, foot: [centro.DOMINGO] },
  { id: 'recoleta', name: 'La Recoleta', at: [610, 752], build: norte.recoleta, foot: [norte.RECOLETA, norte.MIRADOR, norte.RELOJ, norte.ANZURES] },
  { id: 'sanlazaro', name: 'San Lázaro', at: [527, 338], build: norte.sanLazaro, foot: [norte.LAZARO] },
  { id: 'sanmiguel', name: 'San Miguel', at: [-93, -137], build: norte.sanMiguel, foot: [norte.MIGUEL] },
  { id: 'merced', name: 'La Merced', at: [-155, 332], build: norte.merced, foot: [norte.MERCED] },
  { id: 'corte', name: 'Ex Corte Suprema de Justicia', at: [-355, -500], build: norte.corte, foot: [norte.CORTE] },
  { id: 'teatro', name: 'Teatro Gran Mariscal', at: [-377, -438], build: norte.teatro, foot: [norte.TEATRO] },
  { id: 'usfx', name: 'Universidad San Francisco Xavier', at: [-125, -90], build: norte.usfx, foot: [norte.USFX] },
  { id: 'cementerio', name: 'Cementerio General', at: [-831, 510], build: norte.cementerio, foot: [norte.CEMENTERIO] },
  { id: 'plaza', name: 'Plaza 25 de Mayo', at: [9, 13], build: plaza25.plaza, foot: [plaza25.PLAZA] },
  { id: 'parque', name: 'Parque Bolívar', at: [-470, -640], build: plazas.parque, foot: [plazas.EIFFEL] },
  { id: 'mercado', name: 'Mercado Central', at: [50, -300], build: plazas.mercado, foot: [plazas.MERCADO] },
  { id: 'glorieta', name: 'Castillo de La Glorieta', at: [-945, 4080], build: plazas.glorieta, foot: [plazas.GLORIETA, plazas.ANEXO], lejos: 2500 },
];
/** Huellas que reemplazan a los edificios genéricos (build.py las quita usando hitos.json). */
export const footprints = LANDMARKS.flatMap((l) => l.foot || []).map(ccw);
/* sin árboles sembrados al azar delante de las fachadas ni sobre fuentes y torre */
const CLAROS = [[-379, -522, 34], [-398, -508, 20], [-360, -535, 20], [-490, -663, 17], [-377.6, -555, 11], [-598, -737, 14], [-319, -395, 13], [-378, -720, 7], [-822, 496, 13], [-335, -405, 12], [-176, 322, 14], [-190, 314, 12], [500, 360, 9], [635, 760, 10], [82, -190, 10]];
export const skipTree = (x, z) => skipPark(x, z) || CLAROS.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || footprints.some((p) => inPoly(p, x, z));
export const skipPark = (x, z) => Math.hypot(x - 9.4, z - 13.3) < 70 || Math.hypot(x - 590, z - 752) < 30;

const colors = (pal) => ({ ...Object.fromEntries(Object.entries(pal.lm).map(([k, c]) => [k, rgb(c)])), plaster: rgb(pal.plaster), stone: rgb(pal.stone), stoneL: rgb(pal.stoneL), paving: rgb(pal.paving), pavingD: rgb(pal.paving, 0.8), tile: rgb(pal.roof[0]), tile2: rgb(pal.roof[1]), iron: rgb(pal.iron), dark: rgb(pal.iron, 0.8), bronze: rgb(pal.bronze), wood: rgb(pal.wood), grass: rgb(pal.grass), water: rgb(pal.water), metal: rgb(pal.metal), metalD: rgb(pal.metal, 0.7), gold: rgb(pal.trim), seto: rgb(pal.treeA, 0.8), face: rgb(pal.lm.white, 0.95), asphalt: rgb(pal.asphalt) });

/** Pisos que siguen el relieve: franja a lo largo de una línea y relleno de un contorno. */
const suelo = (B, groundAt) => {
  let paso = 14; const up = [0, 1, 0], v = (p, y) => [p[0], groundAt(p[0], p[1]) + y, p[1]];
  const sub = (a, b, d, y, c, n) => { const l = [[a, b], [b, d], [d, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1])), m = Math.max(...l); if (m < paso || n > 10) return B.tri(v(a, y), v(b, y), v(d, y), up, c); const k = l.indexOf(m), [p, q, r] = k === 0 ? [a, b, d] : k === 1 ? [b, d, a] : [d, a, b], e = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; sub(p, e, r, y, c, n + 1); sub(e, q, r, y, c, n + 1); };
  return {
    drape(poly, y, c, m, lado = 14) { paso = lado; B.set({ m }); const q = poly.map((p) => new THREE.Vector2(p[0], p[1])); for (const t of THREE.ShapeUtils.triangulateShape(q, [])) sub(...t.map((k) => poly[k]), y, c, 0); },
    strip(pts, w, y, c, m) { B.set({ m }); for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], k = Math.max(1, Math.ceil(L / 6)), P = (t, s) => v([a[0] + (b[0] - a[0]) * t + n[0] * s * w / 2, a[1] + (b[1] - a[1]) * t + n[1] * s * w / 2], y); for (let j = 0; j < k; j++) B.quad(P(j / k, -1), P(j / k, 1), P((j + 1) / k, 1), P((j + 1) / k, -1), up, c); } },
  };
};
/** Arma todos los monumentos. ctx = { pal, groundAt }. Devuelve { group, grow, items }. */
export function buildLandmarks({ pal, groundAt }) {
  const uni = sceneUniforms(), group = new THREE.Group(), C = colors(pal), mat = sceneMaterial(uni, {}, { lm: true }), items = [];
  LANDMARKS.forEach((l, i) => { const g0 = new THREE.Group(), it = { id: l.id, at: l.at, lejos: l.lejos, group: g0, trees: null, glow: null, detail: null, tris: 0, listo: false, armar() {
    if (it.listo) return; it.listo = true; const B = new MeshBuilder(20000), fino = new MeshBuilder(4000), trees = [], lamps = [], hojas = follaje();
    const ctx = { B, C, pal, groundAt, trees, lamps, hojas, fino, ...suelo(B, groundAt), gmin: (pts) => Math.min(...pts.map(([x, z]) => groundAt(x, z))), gmax: (pts) => Math.max(...pts.map(([x, z]) => groundAt(x, z))),
      at: (g, c) => B.set({ g, d: Math.min(1.4, Math.hypot(c[0], c[1]) / 360 * 0.7 + 0.2), r: hash(i * 7 + 3), m: M.FLAT, est: 0 }),
      /** parche horizontal plano en coordenadas de una fachada */
      patch: (F, u0, u1, d0, d1, y, col, m) => { B.set({ m }); B.quad(F.p(u0, y, d0), F.p(u1, y, d0), F.p(u1, y, d1), F.p(u0, y, d1), [0, 1, 0], col); } };
    l.build(ctx);
    const mesh = new THREE.Mesh(B.geometry(), mat); mesh.castShadow = mesh.receiveShadow = true; g0.add(mesh);
    let tr = null; if (trees.length) { tr = treesMesh(pal, trees, groundAt); g0.add(tr.group); }
    let detail = null; if (hojas.p.length || fino.count) { detail = new THREE.Group(); if (hojas.p.length) detail.add(follajeMesh(hojas)); if (fino.count) { const q = new THREE.Mesh(fino.geometry(), mat); q.castShadow = q.receiveShadow = true; detail.add(q); } g0.add(detail); }      // mobiliario y plantas bajas: solo de cerca
    let glow = null; if (lamps.length) { glow = lampGlow(lamps); g0.add(glow); }
    Object.assign(it, { trees: tr, glow, detail, tris: B.count });
    } }; group.add(g0); items.push(it);
  });
  return { group, grow: uni.uGrow, items };
}
