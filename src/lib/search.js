import { CATEGORIES } from '../config/categories.js';
import { distance, openStatus } from './geo.js';

export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ\s]/g, ' ').replace(/\s+/g, ' ').trim();
const SYN = { comer: 'gastronomia', comida: 'gastronomia', cafe: 'cafeteria', salir: 'entretenimiento', fiesta: 'discoteca', pasear: 'turismo', visitar: 'turismo', jugar: 'deporte', futbol: 'cancha', evento: 'eventos' };

/** Índice en memoria: una sola pasada al cargar, consultas instantáneas sin red. */
export function buildIndex(places) {
  const catName = Object.fromEntries(CATEGORIES.map((c) => [c.id, norm(c.name + ' ' + c.verb)]));
  return places.map((p) => ({ p, name: norm(p.name), t: norm([p.sub, p.zone, p.desc, (p.tags || []).join(' ')].join(' ')) + ' ' + catName[p.cat] + ' ' + p.cat }));
}

export function query(index, { q = '', cats = null, openNow = false, center = null, premiumFirst = true, limit = 200 } = {}) {
  const tokens = norm(q).split(' ').filter(Boolean).map((t) => SYN[t] || t);
  const out = [];
  for (const it of index) {
    const { p } = it;
    if (cats && cats.size && !cats.has(p.cat)) continue;
    let score = 0;
    if (tokens.length) {
      for (const tk of tokens) {
        if (it.name.startsWith(tk)) score += 100;
        else if (it.name.includes(' ' + tk)) score += 80;
        else if (it.name.includes(tk)) score += 60;
        else if (it.t.includes(tk)) score += 30;
        else { score = -1; break; }
      }
      if (score < 0) continue;
    }
    let st = null;
    if (openNow) { st = openStatus(p); if (!st.open) continue; }
    if (premiumFirst) score += p.featured ? 25 : p.premium ? 8 : 0; // priorización algorítmica (RF-009)
    let d = null;
    if (center) { d = distance(center, [p.lng, p.lat]); score += Math.max(0, 30 - d / 150); }
    out.push({ p, score, d, st });
  }
  out.sort((a, b) => b.score - a.score || (a.d ?? 0) - (b.d ?? 0));
  return out.slice(0, limit);
}

/** Sugerencias para la cápsula: lugares + categorías. */
export function suggest(index, q, limit = 6) {
  const nq = norm(q); if (!nq) return [];
  const cats = CATEGORIES.filter((c) => norm(c.name).startsWith(nq) || norm(c.verb).startsWith(nq)).map((c) => ({ type: 'cat', c }));
  const places = query(index, { q, limit }).map((r) => ({ type: 'place', p: r.p }));
  return [...cats, ...places].slice(0, limit);
}
