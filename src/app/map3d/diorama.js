import * as THREE from 'three';
import gsap from 'gsap';
import { palette, buildSlab, shadowPlane, buildChunk, skyDome, SLAB } from './world.js';
import { buildLandmarks, skipBuilding, skipPark } from './landmarks.js';
import { pinMaterial, setShowEstimated, setFacadeTint } from './shader.js';
import { loadSceneTextures } from './textures.js';
import { pinSvgDataUrl } from '../map/pins.js';

/* Sucre en 3D DENTRO del mapa: una capa personalizada de MapLibre dibujada con Three.js.
   - Comparte el lienzo, la cámara y la proyección del mapa: arrastrar, hacer zoom, girar e inclinar son los del mapa.
   - La ciudad es una pieza de suelo (diorama) apoyada sobre el pergamino: relieve real, peana de tinta y filete dorado.
   - Se arma zona por zona (chunks de 500 m) desde datos abiertos y los edificios "crecen" con GSAP.
   - Los pines de marca se dibujan aquí (cartel de tamaño fijo anclado al punto 3D) para quedar sobre el relieve. */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.ticker.lagSmoothing(0);          // los vuelos de cámara duran lo mismo aunque el equipo dibuje lento
const getJson = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(`${u} ${r.status}`); return r.json(); });
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
const angDiff = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

export const VIEW = { zoom: 15.7, pitch: 57, bearing: 14 };

export async function createDiorama({ map, maplibregl, onPick }) {
  const [index, terrainData] = await Promise.all([getJson('/data/zona/index.json'), getJson('/data/zona/terrain.json')]);
  const O = index.origin, KZ = (Math.PI / 180) * 6378137, KX = KZ * Math.cos((O.lat * Math.PI) / 180);
  const toXZ = (lng, lat) => [(lng - O.lon) * KX, -(lat - O.lat) * KZ], toLngLat = (x, z) => [O.lon + x / KX, O.lat - z / KZ];
  const pal = palette();

  /* ── de metros locales a coordenadas Mercator del mapa ── */
  const mc = maplibregl.MercatorCoordinate.fromLngLat([O.lon, O.lat], 0), s = mc.meterInMercatorCoordinateUnits();
  const L = new THREE.Matrix4().makeTranslation(mc.x, mc.y, mc.z).scale(new THREE.Vector3(s, -s, s)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));

  /* ── escena ── */
  const scene = new THREE.Scene(), camera = new THREE.Camera(), uView = { value: new THREE.Vector2(1, 1) };
  const sky = skyDome(pal); scene.add(sky);                                     // cielo real (antes no había: se veía el fondo del mapa 2D)
  scene.fog = new THREE.Fog(pal.fog, SLAB * 0.55, SLAB * 1.75);                 // bruma a la distancia, lo lejano se "hunde" en vez de verse plano
  const hemi = new THREE.HemisphereLight(pal.ambSky, pal.ambGround, 1.35); scene.add(hemi);
  const SUN_OFF = new THREE.Vector3(-620, 800, 440), sun = new THREE.DirectionalLight(pal.sun, 3.4);
  sun.position.copy(SUN_OFF); scene.add(sun, sun.target);

  /* Modo noche: lo que es uniform/luz se puede retintar en vivo (cielo, niebla, luz, ventanas); lo que es
     color de vértice horneado por zona (pared/techo/suelo/calle/árbol) se queda con el tono de día — ver
     PROGRESO.md. Sigue al interruptor de tema de la app (evento 'chalita:theme' que ya usa el mapa 2D). */
  function applyTheme() {
    const p = palette();
    sky.material.uniforms.top.value.copy(p.skyTop); sky.material.uniforms.bottom.value.copy(p.skyBottom);
    scene.fog.color.copy(p.fog);
    hemi.color.copy(p.ambSky); hemi.groundColor.copy(p.ambGround);
    sun.color.copy(p.sun);
    const night = document.documentElement.dataset.theme === 'dark';
    hemi.intensity = night ? 0.55 : 1.35; sun.intensity = night ? 0.85 : 3.4;
    setFacadeTint();
    map.triggerRepaint();
  }
  applyTheme();
  window.addEventListener('chalita:theme', applyTheme);
  loadSceneTextures().then(() => map.triggerRepaint());             // texturas CC0 (teja/pared/piedra/calle/vereda/pasto/tierra), perezosas
  const { group: slab, groundAt, off } = buildSlab(terrainData, pal);
  scene.add(slab, shadowPlane(pal));
  const lm = buildLandmarks({ pal, groundAt }); scene.add(lm.group);
  const ctx = { pal, groundAt, off, skipBuilding, skipPark };

  /* ── pines de marca (texturas desde los mismos SVG del mapa) ── */
  const pinGroup = new THREE.Group(); pinGroup.renderOrder = 20; scene.add(pinGroup);
  const texCache = new Map(), pinGeo = new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, 0);
  const loadTex = (cat, crown) => {
    const key = `${cat}|${crown}`;
    if (!texCache.has(key)) texCache.set(key, new Promise((res) => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; res({ t, w: im.naturalWidth / 2, h: im.naturalHeight / 2 }); }; im.src = pinSvgDataUrl(cat, crown); }));
    return texCache.get(key);
  };
  const pins = new Map();           // id → { mesh, x, y, z, w, h, k }
  let selected = null, dpr = 1;
  async function setPlaces(list) {
    const keep = new Set();
    for (const p of list) {
      const [x, z] = toXZ(p.lng, p.lat); if (Math.abs(x) > SLAB - 25 || Math.abs(z) > SLAB - 25) continue;
      keep.add(p.id);
      let pin = pins.get(p.id);
      if (!pin) {
        const { t, w, h } = await loadTex(p.cat, !!p.featured), mat = pinMaterial(t, { uView });
        mat.uniforms.uPx.value.set(w, h); mat.uniforms.uAnchor.value.set(x, groundAt(x, z) + 0.8, z); mat.uniforms.uK.value = p.featured ? 0.86 : 0.74;
        const mesh = new THREE.Mesh(pinGeo, mat); mesh.frustumCulled = false; mesh.renderOrder = 20 + (p.featured ? 1 : 0); pinGroup.add(mesh);
        pin = { mesh, x, z, y: groundAt(x, z) + 0.8, w, h, k: p.featured ? 0.86 : 0.74 }; pins.set(p.id, pin);
      }
      pin.mesh.visible = true;
    }
    for (const [id, pin] of pins) if (!keep.has(id)) pin.mesh.visible = false;
    map.triggerRepaint();
  }
  function setSelected(id) {
    selected = id;
    for (const [pid, pin] of pins) { pin.mesh.material.uniforms.uK.value = pid === id ? 1.1 : pin.k; pin.mesh.renderOrder = pid === id ? 40 : 20; }
    map.triggerRepaint();
  }
  const tmpV = new THREE.Vector3();
  function pick(pt) {
    const W = map.getCanvas().clientWidth, H = map.getCanvas().clientHeight; let best = null, bd = 1e9;
    for (const [id, pin] of pins) {
      if (!pin.mesh.visible) continue;
      tmpV.set(pin.x, pin.y, pin.z).applyMatrix4(camera.projectionMatrix);
      if (tmpV.z > 1 || tmpV.z < -1) continue;
      const sx = (tmpV.x * 0.5 + 0.5) * W, sy = (-tmpV.y * 0.5 + 0.5) * H, k = pin.mesh.material.uniforms.uK.value;
      const hw = (pin.w * k) / 2 + 6, h = pin.h * k + 6;
      if (pt.x < sx - hw || pt.x > sx + hw || pt.y < sy - h || pt.y > sy + 6) continue;
      const d = Math.hypot(pt.x - sx, pt.y - (sy - h / 2)); if (d < bd) { bd = d; best = id; }
    }
    return best;
  }

  /* ── zonas (chunks) ── */
  const chunks = new Map(), loading = new Set(), total = index.chunks.length;
  const repaint = () => map.triggerRepaint();
  const center = () => { const c = map.getCenter(); return toXZ(c.lng, c.lat); };
  const radius = () => {
    const c = map.getCenter(), cv = map.getCanvas(), mpp = (40075016.686 * Math.cos((c.lat * Math.PI) / 180)) / (512 * 2 ** map.getZoom());
    return Math.min(Math.max(mpp * Math.hypot(cv.clientWidth, cv.clientHeight) * 0.55 * (1 + map.getPitch() / 70), 520), 2600);
  };
  let shadowsOn = false, shadowDirty = true, growing = 0;
  async function loadChunk(meta, animate = true) {
    loading.add(meta.id);
    try {
      const data = await getJson(`/data/zona/${meta.id}.json`); await frame();
      const c = buildChunk(data, meta, ctx); c.group.visible = visible; scene.add(c.group); chunks.set(meta.id, { ...c, meta });
      if (animate && !reduce) { c.grow.value = 0; growing++; gsap.to(c.grow, { value: 2.6, duration: 2.2, ease: 'none', onUpdate: repaint, onComplete: () => { growing--; shadowDirty = true; } }); } else c.grow.value = 3;
      shadowDirty = true; repaint();
    } finally { loading.delete(meta.id); }
  }
  let busy = false;
  async function ensure(maxNew = 99) {
    if (busy) return; busy = true;
    try {
      const [cx, cz] = center(), R = radius() + 360;
      const todo = index.chunks.filter((m) => !chunks.has(m.id) && !loading.has(m.id)).map((m) => [m, Math.hypot(m.cx - cx, m.cz - cz)]).filter(([, d]) => d < R).sort((a, b) => a[1] - b[1]).slice(0, maxNew);
      for (const [m] of todo) { await loadChunk(m); await frame(); }
    } finally { busy = false; }
  }
  map.on('moveend', () => { if (visible) ensure(); });

  /* ── capa personalizada ── */
  let renderer = null, visible = false, lastKey = '';
  const layer = {
    id: 'diorama', type: 'custom', renderingMode: '3d',
    onAdd(_m, gl) {
      renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false; renderer.setPixelRatio(1);
      const force = new URLSearchParams(location.search).get('sombras');                 // ?sombras=1 fuerza · ?sombras=0 apaga
      const low = force ? force === '0' : matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 4) <= 4;
      if (!low) { renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFSoftShadowMap; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { near: 50, far: 2600 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.7; shadowsOn = true; }
    },
    render(gl, arg) {
      if (!visible || !renderer) return;
      const mat = Array.isArray(arg) || ArrayBuffer.isView(arg) ? arg : arg?.defaultProjectionData?.mainMatrix;
      camera.projectionMatrix.fromArray(mat).multiply(L); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; uView.value.set(W, H); dpr = W / map.getCanvas().clientWidth;
      for (const pin of pins.values()) pin.mesh.material.uniforms.uPx.value.set(pin.w * dpr, pin.h * dpr);
      const [cx, cz] = center(), R = radius() + 420, gy = groundAt(Math.max(-SLAB, Math.min(SLAB, cx)), Math.max(-SLAB, Math.min(SLAB, cz)));
      for (const c of chunks.values()) c.group.visible = Math.hypot(c.meta.cx - cx, c.meta.cz - cz) < R;
      if (shadowsOn) {
        const ext = Math.min(Math.max(R * 0.7, 200), 800), key = `${Math.round(cx / 50)},${Math.round(cz / 50)},${Math.round(ext / 60)}`;
        if (key !== lastKey || shadowDirty) {
          lastKey = key; shadowDirty = false; sun.target.position.set(cx, gy, cz); sun.position.set(cx, gy, cz).add(SUN_OFF);
          Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext }); sun.shadow.camera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true;
        }
        const want = growing === 0 && !growingAll; if (want !== sun.castShadow) { sun.castShadow = want; shadowDirty = true; }
      }
      renderer.setViewport(0, 0, W, H); renderer.resetState(); renderer.render(scene, camera); renderer.resetState();
    },
  };
  let growingAll = false;

  /* ── GSAP: entrar y salir del 3D ── */
  const slabPolygon = { type: 'Polygon', coordinates: [[[-SLAB, -SLAB], [SLAB, -SLAB], [SLAB, SLAB], [-SLAB, SLAB], [-SLAB, -SLAB]].map(([x, z]) => toLngLat(x, z))] };
  const everyGrow = () => [lm.grow, ...[...chunks.values()].map((c) => c.grow)];
  let cam = null;
  const killCam = () => { cam?.kill(); cam = null; };
  /* El relieve eleva la ciudad sobre el plano del mapa: para que un punto quede en el centro de la pantalla hay que
     correr el centro del mapa hacia adelante h·tan(inclinación). shifted() lo calcula; sign=-1 lo deshace. */
  const shifted = (lng, lat, h, pitch, bearing, sign = 1) => {
    const d = sign * h * Math.tan((pitch * Math.PI) / 180), b = (bearing * Math.PI) / 180;
    return [lng + (Math.sin(b) * d) / KX, lat + (Math.cos(b) * d) / KZ];
  };
  const hAt = (lng, lat) => { const [x, z] = toXZ(lng, lat); return Math.abs(x) > SLAB || Math.abs(z) > SLAB ? 0 : groundAt(x, z); };
  const adjust = ([lng, lat]) => shifted(lng, lat, hAt(lng, lat), map.getPitch(), map.getBearing());
  const seenPoint = () => {                                              // punto del suelo (con su altura) que se ve ahora en el centro
    const c = map.getCenter(); let [lng, lat] = [c.lng, c.lat], h = hAt(lng, lat);
    for (let i = 0; i < 3; i++) { [lng, lat] = shifted(c.lng, c.lat, h, map.getPitch(), map.getBearing(), -1); h = hAt(lng, lat); }
    return [lng, lat, h];
  };
  const userMove = (e) => { if (e.originalEvent) killCam(); };
  function flyCam(to, dur, ease = 'power3.inOut') {
    killCam();
    const c = map.getCenter(), st = { lng: c.lng, lat: c.lat, zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() }, from = { ...st };
    const tgt = { lng: to.lng ?? st.lng, lat: to.lat ?? st.lat, zoom: to.zoom ?? st.zoom, pitch: to.pitch ?? st.pitch, bearing: st.bearing + angDiff(st.bearing, to.bearing ?? st.bearing) };
    const anc = to.anchor === 'seen' ? seenPoint() : to.anchor;                       // [lng, lat, altura]: punto que debe quedar en el centro
    return new Promise((res) => {
      cam = gsap.to(st, { ...tgt, duration: reduce ? 0 : dur, ease, onComplete: res, onUpdate() {
        let ctr = [st.lng, st.lat];
        if (anc) { const t = shifted(anc[0], anc[1], anc[2], st.pitch, st.bearing), r = this.ratio; ctr = [from.lng + (t[0] - from.lng) * r, from.lat + (t[1] - from.lat) * r]; }
        map.jumpTo({ center: ctr, zoom: st.zoom, pitch: st.pitch, bearing: st.bearing });
      } });
      map.once('dragstart', killCam); map.once('zoomstart', userMove); map.once('pitchstart', userMove);
    });
  }
  let busyEnter = false, baseMin = 12;
  async function enter(onStatus) {
    if (visible || busyEnter) return; busyEnter = true;
    try {
      const c = map.getCenter(), [x, z] = toXZ(c.lng, c.lat), outside = Math.abs(x) > SLAB || Math.abs(z) > SLAB;
      if (!map.getLayer('diorama')) map.addLayer(layer, map.getLayer('clusters') ? 'clusters' : undefined);
      onStatus?.('Armando Sucre en 3D…');
      const [cx, cz] = outside ? [0, 0] : [x, z], near = index.chunks.map((m) => [m, Math.hypot(m.cx - cx, m.cz - cz)]).sort((a, b) => a[1] - b[1]).slice(0, 5);
      for (const [m] of near) if (!chunks.has(m.id)) await loadChunk(m, false);
      for (const g of everyGrow()) g.value = 0; growingAll = true;
      visible = true; for (const ch of chunks.values()) ch.group.visible = true;
      baseMin = map.getMinZoom(); map.setMinZoom(14.2); map.setMaxPitch(62); map.dragRotate.enable(); map.touchPitch.enable(); map.touchZoomRotate.enableRotation();
      const anchor = outside ? [O.lon, O.lat, groundAt(9, 13)] : [c.lng, c.lat, hAt(c.lng, c.lat)];
      for (const g of everyGrow()) gsap.to(g, { value: 2.6, duration: reduce ? 0 : 2.6, ease: 'none', delay: reduce ? 0 : 0.5, onUpdate: repaint });
      setTimeout(() => { growingAll = false; shadowDirty = true; repaint(); }, reduce ? 0 : 3400);
      repaint();
      await flyCam({ anchor, zoom: VIEW.zoom, pitch: VIEW.pitch, bearing: VIEW.bearing }, 3.2);
      ensure();
    } finally { busyEnter = false; }
  }
  async function leave() {
    if (!visible) return;
    growingAll = true; const gs = everyGrow();
    const fall = gsap.to(gs, { value: 0, duration: reduce ? 0 : 1.1, ease: 'power2.in', stagger: 0, onUpdate: repaint });
    await flyCam({ anchor: 'seen', pitch: 0, bearing: 0, zoom: Math.min(map.getZoom(), 15.4) }, 1.4);
    await fall; visible = false; growingAll = false;
    map.setMinZoom(baseMin); map.setMaxPitch(0); map.dragRotate.disable(); map.touchPitch.disable(); map.touchZoomRotate.disableRotation();
    repaint();
  }

  function markEstimated(on) { setShowEstimated(on); map.triggerRepaint(); }

  return {
    layer, enter, leave, setPlaces, setSelected, pick, groundAt, slabPolygon, flyCam, adjust, markEstimated,
    get on() { return visible; },
    get stats() { return { chunks: chunks.size, total, pins: pins.size }; },
    get heights() { return index.heights; },
    internals: { scene, camera, renderer: () => renderer, chunks, lm },
  };
}
