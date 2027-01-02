import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { CITY } from '../../config/brand.js';
import { token, catColor, CAT } from '../../config/categories.js';
import { addPinImages, pinName } from './pins.js';
import { applyColonial } from './colonial.js';
import { marcarLigero, avisar } from '../map3d/datos.js';

const FONT_B = ['Noto Sans Bold'], FONT_M = ['Noto Sans Regular'];
const toGeo = (list) => ({ type: 'FeatureCollection', features: list.map((p) => ({ type: 'Feature', id: undefined, properties: { id: p.id, icon: pinName(p), z: p.featured ? 2 : 1, name: p.name }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } })) });

export async function createMap({ container, onSelect, onMoveEnd, onUserGesture, onMode3D, onStatus }) {
  const style = token('--map-style').replace(/^['"]|['"]$/g, '');
  const map = new maplibregl.Map({
    container, style, center: CITY.center, zoom: CITY.zoom, minZoom: CITY.minZoom, maxZoom: CITY.maxZoom,
    maxBounds: [[CITY.bounds[0][0] - 0.05, CITY.bounds[0][1] - 0.05], [CITY.bounds[1][0] + 0.05, CITY.bounds[1][1] + 0.05]],
    attributionControl: false, fadeDuration: 0, dragRotate: false, pitchWithRotate: true, touchPitch: false, maxPitch: 0, antialias: true,
    cooperativeGestures: false, localIdeographFontFamily: false,
  });
  map.touchZoomRotate.disableRotation();
  // Créditos: el control ya trae los del estilo (OpenFreeMap/OSM); se suman los de la Vista 3D (datos abiertos,
  // ninguno de Google Maps/Street View) aunque el 3D no esté activo, para que estén siempre a un toque.
  map.addControl(new maplibregl.AttributionControl({
    compact: true,
    customAttribution: 'Vista 3D: © Overture Maps Foundation, © OpenStreetMap contributors (ODbL), Google Open Buildings, Microsoft · Alturas estimadas: Google Open Buildings 2.5D (CC BY 4.0) · Relieve: Copernicus DEM GLO-30 (UE/Copernicus)',
  }), 'bottom-right');

  let ready = false, pending = [];
  const whenReady = (fn) => (ready ? fn() : pending.push(fn));
  const ink = token('--bg-inverse'), white = token('--brand-white'), gold = token('--brand-gold');

  // Aguadas + tinta sepia sobre el pergamino (colores en tokens.css). En style.load: antes del primer dibujo, sin destello gris.
  map.once('style.load', () => applyColonial(map));
  window.addEventListener('chalita:theme', () => { if (map.isStyleLoaded()) applyColonial(map); });   // modo claro/oscuro: se repintan las aguadas con los tokens --map-* del tema
  map.on('load', async () => {
    await addPinImages(map);
    map.addSource('places', { type: 'geojson', data: toGeo([]), cluster: true, clusterRadius: 42, clusterMaxZoom: 14 });
    map.addLayer({ id: 'clusters', type: 'circle', source: 'places', filter: ['has', 'point_count'], paint: { 'circle-color': ink, 'circle-radius': ['step', ['get', 'point_count'], 18, 8, 22, 20, 27], 'circle-stroke-width': 3, 'circle-stroke-color': gold } });
    map.addLayer({ id: 'cluster-count', type: 'symbol', source: 'places', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': FONT_B, 'text-size': 13, 'text-allow-overlap': true }, paint: { 'text-color': white } });
    map.addLayer({ id: 'places-pin', type: 'symbol', source: 'places', filter: ['!', ['has', 'point_count']], layout: { 'icon-image': ['get', 'icon'], 'icon-anchor': 'bottom', 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'symbol-sort-key': ['get', 'z'], 'icon-size': ['interpolate', ['linear'], ['zoom'], 12, .8, 16, 1] } });
    map.addLayer({ id: 'places-label', type: 'symbol', source: 'places', minzoom: 15.6, filter: ['!', ['has', 'point_count']], layout: { 'text-field': ['get', 'name'], 'text-font': FONT_B, 'text-size': 11.5, 'text-anchor': 'top', 'text-offset': [0, .35], 'text-optional': true, 'text-max-width': 8 }, paint: { 'text-color': ink, 'text-halo-color': white, 'text-halo-width': 2 } });
    // seleccionado: anillo + pin grande encima
    map.addSource('selected', { type: 'geojson', data: toGeo([]) });
    map.addLayer({ id: 'selected-ring', type: 'circle', source: 'selected', paint: { 'circle-radius': 22, 'circle-color': ink, 'circle-opacity': .14, 'circle-stroke-width': 0 } });
    map.addLayer({ id: 'selected-pin', type: 'symbol', source: 'selected', layout: { 'icon-image': ['get', 'icon'], 'icon-anchor': 'bottom', 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': 1.25 } });
    // yo
    map.addSource('me', { type: 'geojson', data: toGeo([]) });
    map.addLayer({ id: 'me-halo', type: 'circle', source: 'me', paint: { 'circle-radius': 18, 'circle-color': token('--focus'), 'circle-opacity': .18 } });
    map.addLayer({ id: 'me-dot', type: 'circle', source: 'me', paint: { 'circle-radius': 7, 'circle-color': token('--focus'), 'circle-stroke-width': 3, 'circle-stroke-color': white } });
    ready = true; pending.splice(0).forEach((f) => f());
  });

  const pointer = (on) => () => { map.getCanvas().style.cursor = on ? 'pointer' : ''; };
  for (const l of ['places-pin', 'clusters']) { map.on('mouseenter', l, pointer(true)); map.on('mouseleave', l, pointer(false)); }
  map.on('click', 'places-pin', (e) => { const f = e.features?.[0]; if (f) onSelect?.(f.properties.id); });
  map.on('click', 'clusters', async (e) => {
    const f = e.features?.[0]; if (!f) return;
    const z = await map.getSource('places').getClusterExpansionZoom(f.properties.cluster_id);
    map.easeTo({ center: f.geometry.coordinates, zoom: z + .3, duration: 500 });
  });
  map.on('click', (e) => {
    const hit = dio?.on ? dio.pick(e.point) : null;                       // pines que viven dentro del diorama 3D
    if (hit) return onSelect?.(hit);
    if (!map.queryRenderedFeatures(e.point, { layers: ['places-pin', 'clusters'] }).length) onSelect?.(null);
  });
  map.on('dragstart', () => onUserGesture?.());
  map.on('moveend', () => onMoveEnd?.(map.getBounds(), map.getCenter()));

  /* Sucre en 3D dentro del mapa (Three.js como capa de MapLibre). Se descarga solo al activarlo. */
  let dio = null, dioP = null, on3d = false, places = [], selId = null;
  const PIN = ['!', ['has', 'point_count']];
  const hideInSlab = (poly) => {                                           // dentro del diorama los pines los dibuja la capa 3D (a la altura del relieve)
    for (const l of ['places-pin', 'places-label']) map.setFilter(l, poly ? ['all', PIN, ['!', ['within', poly]]] : PIN);
    const CL = ['has', 'point_count'];                                      // los clústeres también se ocultan: en 3D cada lugar tiene su pin
    for (const l of ['clusters', 'cluster-count']) map.setFilter(l, poly ? ['all', CL, ['!', ['within', poly]]] : CL);
    for (const l of ['selected-pin', 'selected-ring']) map.setFilter(l, poly ? ['!', ['within', poly]] : null);
  };
  map.on('webglcontextlost', () => {                                        // el celular cortó la gráfica: recargar libera la memoria y el 2D vuelve sano
    if (!on3d && !dioP) return; const visto = document.visibilityState === 'visible';   // en segundo plano el sistema la corta siempre: no es falta de memoria
    if (visto) { marcarLigero(); avisar(); location.reload(); } else document.addEventListener('visibilitychange', () => location.reload(), { once: true });
  });
  let entrando = null;
  const set3D = (on) => (entrando ||= cambiar(on).finally(() => { entrando = null; }));              // un toque a la vez
  async function cambiar(on) {
    if (on === on3d) return on3d;
    if (on) {
      await new Promise((r) => (ready ? r() : pending.push(r)));
      const t0 = performance.now(), aviso = setInterval(() => onStatus?.(performance.now() - t0 > 6000 ? 'Falta poco: la primera vez tarda más…' : 'Armando Sucre en 3D…'), 3500); onStatus?.('Armando Sucre en 3D…');
      try {
      if (!(map.getCanvas().getContext('webgl2') instanceof WebGL2RenderingContext)) throw Object.assign(new Error('sin WebGL 2'), { causa: 'gl' });
      dio ||= await (dioP ||= import('../map3d/diorama.js').then((m) => m.createDiorama({ map, maplibregl })).catch((e) => { dioP = null; throw e; }));      // si falla, el siguiente toque vuelve a intentar
      if (import.meta.env.DEV) window.__dio = dio;
      await dio.cargar(); clearInterval(aviso);
      on3d = true; onMode3D?.(true); hideInSlab(dio.slabPolygon);
      dio.setPlaces(places); dio.setSelected(selId);
      await dio.enter();
      } finally { clearInterval(aviso); }
    } else {
      on3d = false; onMode3D?.(false);
      await dio.leave(); hideInSlab(null);
    }
    return on3d;
  }

  const byId = new Map();
  return {
    map,
    set3D, is3D: () => on3d,
    rotate3D(deg = 45) { if (dio?.on) dio.flyCam({ anchor: 'seen', bearing: map.getBearing() + deg }, 1.1); },
    tilt3D() { if (dio?.on) dio.flyCam({ anchor: 'seen', pitch: map.getPitch() > 40 ? 28 : 57 }, 1.0); },
    markEstimated(on) { dio?.markEstimated(on); },
    heights() { return dio?.heights; },
    setPlaces(list) { places = list; list.forEach((p) => byId.set(p.id, p)); dio?.setPlaces(list); whenReady(() => map.getSource('places').setData(toGeo(list))); },
    select(p, { fly = true, padding } = {}) {
      selId = p?.id ?? null; dio?.setSelected(selId);
      whenReady(() => {
        map.getSource('selected').setData(toGeo(p ? [p] : []));
        if (p && fly) map.easeTo({ center: dio?.on ? dio.adjust([p.lng, p.lat]) : [p.lng, p.lat], zoom: Math.max(map.getZoom(), 16), duration: 650, padding: padding || { top: 0, bottom: 0, left: 0, right: 0 }, essential: true });
      });
    },
    fitTo(list, padding = 60) {
      if (!list.length) return;
      if (list.length === 1) return map.easeTo({ center: [list[0].lng, list[0].lat], zoom: 16, duration: 600 });
      const b = new maplibregl.LngLatBounds(); list.forEach((p) => b.extend([p.lng, p.lat]));
      map.fitBounds(b, { padding, maxZoom: 16.5, duration: 700 });
    },
    setUser(lnglat) { whenReady(() => map.getSource('me').setData({ type: 'FeatureCollection', features: lnglat ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: lnglat } }] : [] })); },
    flyTo(lnglat, zoom = 16) { map.easeTo({ center: lnglat, zoom, duration: 800 }); },
    getBounds: () => map.getBounds(), getCenter: () => map.getCenter(),
    resize: () => map.resize(),
    setPadding(p) { map.setPadding(p); },
    ready: () => new Promise((r) => whenReady(r)),
  };
}
