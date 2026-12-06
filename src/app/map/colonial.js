import { token } from '../../config/categories.js';

/**
 * Tema "mapa colonial" para el mapa base (OpenFreeMap/positron).
 * El lienzo del mapa es transparente: el pergamino renderizado en Blender se ve a través y el mapa se
 * pinta como aguadas (agua, parques) y tinta sepia (rótulos, calles). Todos los colores salen de tokens.css
 * (--map-*). Los pines y clústeres NO pasan por aquí: conservan los colores de marca.
 */
export function applyColonial(map) {
  const T = Object.fromEntries(['ink', 'ink-soft', 'halo', 'water', 'water-ink', 'park', 'building', 'building-line', 'landuse', 'road', 'road-casing', 'road-minor']
    .map((k) => [k, token(`--map-${k}`)]));
  const set = (id, prop, v) => { try { map.setPaintProperty(id, prop, v); } catch { /* capa ausente en este estilo */ } };

  for (const l of map.getStyle().layers) {
    const id = l.id;
    if (l.type === 'background') { set(id, 'background-opacity', 0); continue; }

    if (l.type === 'fill') {
      if (id === 'water') { set(id, 'fill-color', T.water); set(id, 'fill-opacity', 0.78); }
      else if (id === 'park' || id === 'landcover_wood') { set(id, 'fill-color', T.park); set(id, 'fill-opacity', 0.55); }
      else if (id === 'building') { set(id, 'fill-color', T.building); set(id, 'fill-opacity', 0.55); set(id, 'fill-outline-color', T['building-line']); }
      else if (id.startsWith('landuse')) { set(id, 'fill-color', T.landuse); set(id, 'fill-opacity', 0.22); }
      else if (id.startsWith('landcover_ice') || id.startsWith('landcover_glacier')) set(id, 'fill-opacity', 0);
      else { set(id, 'fill-color', T.road); set(id, 'fill-opacity', 0.9); }          // aeroway / road_area
      continue;
    }

    if (l.type === 'line') {
      if (id.startsWith('waterway')) set(id, 'line-color', T['water-ink']);
      else if (id.startsWith('boundary')) { set(id, 'line-color', T['ink-soft']); set(id, 'line-opacity', 0.7); }
      else if (id.startsWith('railway')) set(id, 'line-color', id.includes('dash') ? T.road : T['ink-soft']);
      else if (id.includes('casing')) set(id, 'line-color', T['road-casing']);
      else if (id.includes('inner')) set(id, 'line-color', T.road);
      else if (id.includes('subtle')) set(id, 'line-opacity', 0.35);
      else { set(id, 'line-color', T['road-minor']); set(id, 'line-opacity', 0.85); } // calles menores, sendas, pistas
      continue;
    }

    if (l.type === 'symbol') {
      set(id, 'text-color', id.startsWith('water') ? T['water-ink'] : T.ink);
      set(id, 'text-halo-color', T.halo);
      set(id, 'text-halo-width', 1.6);
      set(id, 'text-halo-blur', 0.6);
    }
  }
  map.triggerRepaint();
}
