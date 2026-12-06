// Las 5 categorías. El COLOR vive en tokens.css (--cat-*); aquí solo se referencia.
export const CATEGORIES = [
  { id: 'gastronomia',     name: 'Gastronomía',     verb: 'Comer',   css: '--cat-gastronomia',     subs: ['Cafetería', 'Restaurante', 'Pensión', 'Hamburguesería', 'Pizzería', 'Salteñería', 'Licorería', 'Bar'] },
  { id: 'entretenimiento', name: 'Entretenimiento', verb: 'Salir',   css: '--cat-entretenimiento', subs: ['Cine', 'Discoteca', 'Sala de juegos', 'Karaoke', 'Teatro'] },
  { id: 'turismo',         name: 'Turismo',         verb: 'Pasear',  css: '--cat-turismo',         subs: ['Museo', 'Iglesia', 'Plaza', 'Parque', 'Mirador'] },
  { id: 'deporte',         name: 'Deporte',         verb: 'Deporte', css: '--cat-deporte',         subs: ['Cancha de fútbol', 'Futsal', 'Vóley', 'Wally', 'Básquet', 'Raquetbol', 'Frontón', 'Gimnasio'] },
  { id: 'eventos',         name: 'Eventos',         verb: 'Eventos', css: '--cat-eventos',         subs: ['Música en vivo', 'Feria', 'Peña', 'Deportivo', 'Cultural'] },
];
export const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

const cache = {};
/** Color de una categoría leído de tokens.css (única fuente de verdad). */
export function catColor(id) {
  if (!cache[id]) cache[id] = getComputedStyle(document.documentElement).getPropertyValue(CAT[id].css).trim();
  return cache[id];
}
export function token(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
export const invalidateTokenCache = () => { for (const k in cache) delete cache[k]; };
