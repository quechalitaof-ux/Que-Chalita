import * as THREE from 'three';
import gsap from 'gsap';
import { palette, buildTerrain, buildChunk, buildFar, skyDome } from './world.js';
import { buildLandmarks, skipPark, skipTree } from './landmarks.js';
import { pinMaterial, setShowEstimated, setFacadeTint, shared, low } from './shader.js';
import { loadSceneTextures } from './textures.js';
import { cargarArte } from './arte.js';
import { pedir, ligero } from './datos.js';
import { pinSvgDataUrl } from '../map/pins.js';

/* Sucre en 3D DENTRO del mapa: una capa personalizada de MapLibre dibujada con Three.js.
   - Comparte el lienzo, la cámara y la proyección del mapa: arrastrar, hacer zoom, girar e inclinar son los del mapa.
   - La cámara sigue el relieve (lift) y el cielo cubre todo el lienzo: se ve toda Sucre y sus cerros hasta el horizonte.
   - Cerca: zonas de 500 m con casas, calles, árboles y faroles detallados. Lejos: una caja con techo por casa, instanciada.
   - Los pines de marca se dibujan aquí (cartel de tamaño fijo anclado al punto 3D) para quedar sobre el relieve. */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.ticker.lagSmoothing(0);          // los vuelos de cámara duran lo mismo aunque el equipo dibuje lento
const getJson = (u) => pedir(u).then((r) => r.json());
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
/** Posición de la cámara a partir de la matriz de proyección (punto donde x = y = w = 0). */
function eye(e, out) {
  const A = new THREE.Matrix3().set(e[0], e[4], e[8], e[1], e[5], e[9], e[3], e[7], e[11]);
  return out.set(-e[12], -e[13], -e[15]).applyMatrix3(A.invert());
}
const angDiff = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

export const VIEW = { zoom: 16.3, pitch: 64, bearing: -126 };

export async function createDiorama({ map, maplibregl, onPick }) {
  const [index, terrainData, farBuf] = await Promise.all([getJson('/data/zona/index.json'), getJson('/data/zona/terrain.json'), pedir('/data/zona/lejos.bin').then((r) => r.arrayBuffer())]), HALF = index.half;
  index.chunks = index.chunks.map(([id, cx, cz, n], i) => ({ id, cx, cz, n, lejos: index.lejos?.[i] || 0 }));
  const O = index.origin, KZ = (Math.PI / 180) * 6378137, KX = KZ * Math.cos((O.lat * Math.PI) / 180);
  const toXZ = (lng, lat) => [(lng - O.lon) * KX, -(lat - O.lat) * KZ], toLngLat = (x, z) => [O.lon + x / KX, O.lat - z / KZ];
  const force = new URLSearchParams(location.search).get('sombras');                 // ?sombras=1 fuerza · ?sombras=0 apaga
  low.value = force ? force === '0' : matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 4) < 4;
  const LIG = low.value && ligero(), pal = palette(); await cargarArte(low.value);                                  // hojas y esculturas: si no llegan, se arma sin ellas

  /* ── de metros locales a coordenadas Mercator del mapa ── */
  const mc = maplibregl.MercatorCoordinate.fromLngLat([O.lon, O.lat], 0), s = mc.meterInMercatorCoordinateUnits();
  const L = new THREE.Matrix4().makeTranslation(mc.x, mc.y, mc.z).scale(new THREE.Vector3(s, -s, s)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));

  /* ── escena ── */
  const scene = new THREE.Scene(), camera = new THREE.Camera(), uView = { value: new THREE.Vector2(1, 1) };
  const sky = skyDome(pal); scene.add(sky);                                     // cielo real (antes no había: se veía el fondo del mapa 2D)
  const hemi = new THREE.HemisphereLight(pal.ambSky, pal.ambGround, 2.2); scene.add(hemi);
  const SUN_OFF = new THREE.Vector3(640, 760, -520), sun = new THREE.DirectionalLight(pal.sun, 3.9);
  sun.position.copy(SUN_OFF); scene.add(sun, sun.target); shared.uSunDir.value.copy(SUN_OFF).normalize();

  /* Modo noche: lo que es uniform/luz se puede retintar en vivo (cielo, niebla, luz, ventanas); lo que es
     color de vértice horneado por zona (pared/techo/suelo/calle/árbol) se queda con el tono de día — ver
     PROGRESO.md. Sigue al interruptor de tema de la app (evento 'chalita:theme' que ya usa el mapa 2D). */
  function applyTheme() {
    const p = palette();
    sky.material.uniforms.top.value.copy(p.skyTop); sky.material.uniforms.bottom.value.copy(p.skyBottom);
    hemi.color.copy(p.ambSky); hemi.groundColor.copy(p.ambGround);
    sun.color.copy(p.sun);
    const night = document.documentElement.dataset.theme === 'dark';
    hemi.intensity = night ? 1.1 : 2.3; sun.intensity = night ? 0.5 : 3.6;
    setFacadeTint(night);
    map.triggerRepaint();
  }
  applyTheme();
  window.addEventListener('chalita:theme', applyTheme);
  loadSceneTextures(low.value).then(() => map.triggerRepaint());             // materiales CC0 con relieve, perezosos
  const far = buildFar(farBuf, index.chunks, pal), N = Math.ceil((2 * HALF) / 60), dens = new Float32Array(N * N);        // densidad de casas → color del suelo
  for (const { mesh, O: q } of far.values()) { mesh.visible = false; for (let i = 0; i < q.length; i += 3) { const c = ((q[i] + HALF) / 60) | 0, r = ((q[i + 2] + HALF) / 60) | 0; if (c >= 0 && r >= 0 && c < N && r < N) dens[r * N + c] += 1; } }
  const densidad = (x, z) => { const c = ((x + HALF) / 60) | 0, r = ((z + HALF) / 60) | 0; let t = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) t += dens[Math.min(Math.max(r + j, 0), N - 1) * N + Math.min(Math.max(c + i, 0), N - 1)]; return Math.min(1, t / 40); };
  const { group: terrain, groundAt, lift, lod } = buildTerrain(terrainData, pal, densidad); scene.add(terrain); const farGroup = new THREE.Group(); for (const f of far.values()) farGroup.add(f.mesh); scene.add(farGroup);
  const lm = buildLandmarks({ pal, groundAt }); scene.add(lm.group);
  const ctx = { pal, groundAt, skipPark, skipTree };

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
      const [x, z] = toXZ(p.lng, p.lat); if (Math.abs(x) > HALF - 25 || Math.abs(z) > HALF - 25) continue;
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
  let free = null, freeAt = [0, 0], freeR = 700;                                  // cámara libre (solo capturas de comparación, en desarrollo)
  const chunks = new Map(), loading = new Set(), total = index.chunks.length;
  const repaint = () => map.triggerRepaint();
  const center = () => { if (free) return freeAt; const c = map.getCenter(); return toXZ(c.lng, c.lat); };
  const lejania = () => (free ? 1 : Math.min(1, Math.max(0.5, (map.getZoom() - 14.6) / 2)));          // desde alto el detalle no se ve: menos casas finas y sin canes ni hojas
  const DET = LIG ? 200 : low.value ? 340 : 820, CERCA = LIG ? 70 : low.value ? 110 : 320, MAXZ = LIG ? 7 : low.value ? 14 : 34;       // detalle de casas · balcones, canes y hojas · zonas en memoria
  const radius = () => {                                                          // radio a la vista (m), para sombras y carga
    if (free) return freeR;
    const c = map.getCenter(), cv = map.getCanvas(), mpp = (40075016.686 * Math.cos((c.lat * Math.PI) / 180)) / (512 * 2 ** map.getZoom());
    return Math.min(Math.max(mpp * Math.hypot(cv.clientWidth, cv.clientHeight) * 0.55 * (1 + map.getPitch() / 70), 260), 2600);
  };
  const dist = (m, x, z) => Math.hypot(Math.max(Math.abs(m.cx - x) - 250, 0), Math.max(Math.abs(m.cz - z) - 250, 0));        // distancia al borde de la zona
  const cerca = (m, cx, cz) => Math.min(dist(m, cx, cz), dist(m, shared.uCam.value.x, shared.uCam.value.z) + Math.max(0, shared.uCam.value.y - groundAt(shared.uCam.value.x, shared.uCam.value.z) - 60));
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
  const distLm = (it, cx, cz) => Math.min(Math.hypot(it.at[0] - cx, it.at[1] - cz), Math.hypot(it.at[0] - shared.uCam.value.x, it.at[1] - shared.uCam.value.z)), verLm = (it) => Math.min(it.lejos || 4500, low.value ? 1300 : 4500);
  /** Arma los monumentos a la vista, del más cercano al más lejano, uno por cuadro. */
  async function monumentos(cx, cz, max = 1e9) { for (const it of lm.items.filter((i) => !i.listo && distLm(i, cx, cz) < Math.min(max, verLm(i))).sort((a, b) => distLm(a, cx, cz) - distLm(b, cx, cz))) { it.armar(); shadowDirty = true; repaint(); await frame(); } }
  let busy = false;
  async function ensure(maxNew = 99) {
    if (busy) return; busy = true;
    try {
      const [cx, cz] = center(); await monumentos(cx, cz);
      const todo = index.chunks.filter((m) => !chunks.has(m.id) && !loading.has(m.id)).map((m) => [m, cerca(m, cx, cz)]).filter(([, d]) => d < DET).sort((a, b) => a[1] - b[1]).slice(0, maxNew);
      for (const [m] of todo) { await loadChunk(m); await frame(); }
      if (chunks.size > MAXZ) for (const c of [...chunks.values()].sort((a, b) => cerca(b.meta, cx, cz) - cerca(a.meta, cx, cz)).slice(0, chunks.size - MAXZ)) {        // suelta lo más lejano
        if (cerca(c.meta, cx, cz) < DET) break; scene.remove(c.group); c.group.traverse((o) => { if (o.isInstancedMesh) o.dispose(); else if (o.geometry) { o.geometry.dispose(); if (!o.material.isShaderMaterial) o.material.dispose(); } }); chunks.delete(c.meta.id);
      }
    } finally { busy = false; }
  }
  map.on('moveend', () => { if (visible) ensure(); });

  /* ── capa personalizada ── */
  const subir = new THREE.Matrix4();
  let renderer = null, visible = false, lastKey = '';
  const layer = {
    id: 'diorama', type: 'custom', renderingMode: '3d',
    onAdd(_m, gl) {
      renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false; renderer.setPixelRatio(1);
      if (!low.value) { renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFSoftShadowMap; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { near: 50, far: 2600 }); sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.25; shadowsOn = true; }
    },
    render(gl, arg) {
      if (!visible || !renderer) return;
      const mat = Array.isArray(arg) || ArrayBuffer.isView(arg) ? arg : arg?.defaultProjectionData?.mainMatrix;
      const [cx, cz] = center(), gy = lift(cx, cz), e = camera.projectionMatrix.elements;
      if (free) camera.projectionMatrix.copy(free); else {
        camera.projectionMatrix.fromArray(mat).multiply(L).multiply(subir.makeTranslation(0, -gy, 0));
        eye(e, shared.uCam.value); const k = Math.hypot(e[3], e[7], e[11]), alto = Math.max(shared.uCam.value.y - groundAt(shared.uCam.value.x, shared.uCam.value.z), 2), n = Math.min(Math.max(alto * 0.06, 0.6), 40), f = 40000, a = (f + n) / (f - n);   // plano cercano y lejano propios: el mapa corta mucho antes del horizonte
        for (const i of [2, 6, 10, 14]) e[i] = e[i + 1] * a; e[14] -= ((2 * f * n) / (f - n)) * k;
      }
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      eye(camera.projectionMatrix.elements, shared.uCam.value);
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; shared.uPx.value = H; uView.value.set(W, H); dpr = W / map.getCanvas().clientWidth;
      for (const pin of pins.values()) pin.mesh.material.uniforms.uPx.value.set(pin.w * dpr, pin.h * dpr);
      { const alt = Math.max(0, shared.uCam.value.y - gy); shared.uFogD.value.set(900 + alt * 2.2, 15000 + alt * 7); }                 // desde arriba el aire es más limpio
      const R = radius(), noche = shared.uNight.value > 0, q = lejania(), det = DET * q, fino = q < 0.95 ? 0 : CERCA;
      for (const m of index.chunks) {
        const d = cerca(m, cx, cz), c = chunks.get(m.id), f = far.get(m.id), near = c && d < det + 60 && (free || map.getZoom() > 14.5); if (f) f.mesh.visible = !near && d < (low.value ? 2400 : 9000);
        if (c) { c.group.visible = !!near; if (near) { const k = d < fino; if (c.detail) c.detail.visible = k; c.trees?.lod(k && d < 180); if (c.glow) c.glow.visible = noche; } }
      }
      for (const it of lm.items) { const d = distLm(it, cx, cz); it.group.visible = d < verLm(it); it.trees?.lod(fino > 0 && d < fino + 150); if (it.detail) { const u = shared.uCam.value; it.detail.visible = Math.hypot(it.at[0] - u.x, u.y - groundAt(it.at[0], it.at[1]), it.at[1] - u.z) < (low.value ? 260 : 620); } if (it.glow) it.glow.visible = noche; }
      lod(cx, cz, low.value ? 1400 : 2600);
      if (shadowsOn) {
        const ext = Math.min(Math.max(R * 0.7, 130), det), key = `${Math.round(cx / 50)},${Math.round(cz / 50)},${Math.round(ext / 60)}`;
        if (key !== lastKey || shadowDirty) {
          lastKey = key; shadowDirty = false; sun.target.position.set(cx, gy, cz); sun.position.set(cx, gy, cz).add(SUN_OFF);
          Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext }); sun.shadow.camera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true;
        }
        const want = growing === 0 && !growingAll; if (want !== sun.castShadow) { sun.castShadow = want; shadowDirty = true; }
      }
      gl.depthRange(0, 1);                                                          // el mapa lo deja recortado y eso ensucia las sombras
      renderer.resetState(); renderer.setViewport(0, 0, W, H); renderer.clear(true, true, true); renderer.render(scene, camera);
      renderer.clear(false, true, true); renderer.resetState();                       // los símbolos del mapa se dibujan encima, sin nuestra profundidad
    },
  };
  let growingAll = false;

  /* ── GSAP: entrar y salir del 3D ── */
  const slabPolygon = { type: 'Polygon', coordinates: [[[-HALF, -HALF], [HALF, -HALF], [HALF, HALF], [-HALF, HALF], [-HALF, -HALF]].map(([x, z]) => toLngLat(x, z))] };
  const everyGrow = () => [lm.grow, ...[...chunks.values()].map((c) => c.grow)];
  let cam = null;
  const killCam = () => { cam?.kill(); cam = null; };
  const seenPoint = () => { const c = map.getCenter(); return [c.lng, c.lat]; };      // la cámara sigue el relieve: el centro del mapa es el punto que se ve
  const adjust = (p) => p;
  const userMove = (e) => { if (e.originalEvent) killCam(); };
  function flyCam(to, dur, ease = 'power3.inOut') {
    killCam();
    const c = map.getCenter(), st = { lng: c.lng, lat: c.lat, zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() }, from = { ...st };
    const tgt = { lng: to.lng ?? st.lng, lat: to.lat ?? st.lat, zoom: to.zoom ?? st.zoom, pitch: to.pitch ?? st.pitch, bearing: st.bearing + angDiff(st.bearing, to.bearing ?? st.bearing) };
    const anc = to.anchor === 'seen' ? seenPoint() : to.anchor;                       // [lng, lat]: punto que debe quedar en el centro
    return new Promise((res) => {
      cam = gsap.to(st, { ...tgt, duration: reduce ? 0 : dur, ease, onComplete: res, onUpdate() {
        let ctr = [st.lng, st.lat];
        if (anc) { const r = this.ratio; ctr = [from.lng + (anc[0] - from.lng) * r, from.lat + (anc[1] - from.lat) * r]; }
        map.jumpTo({ center: ctr, zoom: st.zoom, pitch: st.pitch, bearing: st.bearing });
      } });
      map.once('dragstart', killCam); map.once('zoomstart', userMove); map.once('pitchstart', userMove);
    });
  }
  const capas = new Set(['diorama', 'clusters', 'cluster-count', 'places-pin', 'places-label', 'selected-pin', 'selected-ring']); let apagadas = [];
  const base2D = (on) => {                                                         // en 3D el plano 2D queda tapado: no se dibuja ni pide teselas
    if (on) { for (const id of apagadas) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'visible'); apagadas = []; return; }
    for (const l of map.getStyle().layers) if (!capas.has(l.id) && !/^me/.test(l.id) && l.type !== 'custom' && l.layout?.visibility !== 'none') { apagadas.push(l.id); map.setLayoutProperty(l.id, 'visibility', 'none'); }
  };
  const fundido = (v, d) => gsap.to(map.getCanvas(), { opacity: v, duration: reduce ? 0 : d, ease: 'power1.inOut' });
  /** Compila los sombreadores en segundo plano con el plano 2D a la vista: de golpe, un iPhone corta la gráfica por bloqueo. */
  async function preparar() {
    for (let i = 0; !renderer && i < 100; i++) await frame(); if (!renderer) return; const t0 = performance.now();
    const vis = []; scene.traverse((o) => { if (!o.visible) { vis.push(o); o.visible = true; } });
    const p = renderer.compileAsync(scene, camera); for (const o of vis) o.visible = false;
    await Promise.race([p, new Promise((r) => setTimeout(r, 25000))]); map.painter?.context?.setDirty?.(); performance.measure('3d-sombreadores', { start: t0, detail: renderer.info.programs.length });
  }
  let busyEnter = false, baseMin = 12;
  const donde = () => { const c = map.getCenter(), [x, z] = toXZ(c.lng, c.lat); return { c, x, z, outside: Math.abs(x) > HALF || Math.abs(z) > HALF }; };
  /** Deja todo listo (zonas, monumentos, sombreadores) con el plano 2D todavía a la vista. */
  async function cargar() {
      const { x, z, outside } = donde();
      if (!map.getLayer('diorama')) map.addLayer(layer, map.getLayer('clusters') ? 'clusters' : undefined);
      const [cx, cz] = outside ? [0, 0] : [x, z], near = index.chunks.map((m) => [m, Math.hypot(m.cx - cx, m.cz - cz)]).sort((a, b) => a[1] - b[1]).slice(0, 5);
      await monumentos(cx, cz, 450); for (const [m] of near) if (!chunks.has(m.id)) await loadChunk(m, false);
      await preparar();
  }
  async function enter() {
    if (visible || busyEnter) return; busyEnter = true;
    try {
      const { c, outside } = donde();
      for (const g of everyGrow()) g.value = 0; growingAll = true;
      await fundido(0, 0.25); visible = true; base2D(false); for (const ch of chunks.values()) ch.group.visible = true;
      map.setPixelRatio(Math.min(devicePixelRatio, LIG ? 1.15 : low.value ? 1.5 : 2));                 // en celular, menos píxeles y más fluidez
      baseMin = map.getMinZoom(); map.setMinZoom(13); map.setMaxPitch(74); map.dragRotate.enable(); map.touchPitch.enable(); map.touchZoomRotate.enableRotation();
      const anchor = outside ? [O.lon, O.lat] : [c.lng, c.lat];
      for (const g of everyGrow()) gsap.to(g, { value: 2.6, duration: reduce ? 0 : 2.6, ease: 'none', delay: reduce ? 0 : 0.5, onUpdate: repaint });
      setTimeout(() => { growingAll = false; shadowDirty = true; repaint(); }, reduce ? 0 : 3400);
      repaint(); fundido(1, 0.7);
      await flyCam({ anchor, zoom: VIEW.zoom + (low.value ? 0.8 : 0), pitch: VIEW.pitch, bearing: VIEW.bearing }, 3.2);
      ensure();
    } finally { busyEnter = false; }
  }
  async function leave() {
    if (!visible) return;
    growingAll = true; const gs = everyGrow();
    const fall = gsap.to(gs, { value: 0, duration: reduce ? 0 : 1.1, ease: 'power2.in', stagger: 0, onUpdate: repaint });
    await flyCam({ anchor: 'seen', pitch: 0, bearing: 0, zoom: Math.min(map.getZoom(), 15.4) }, 1.4);
    await fall; await fundido(0, 0.2); visible = false; growingAll = false; base2D(true); map.setPixelRatio(null); fundido(1, 0.35);
    map.setMinZoom(baseMin); map.setMaxPitch(0); map.dragRotate.disable(); map.touchPitch.disable(); map.touchZoomRotate.disableRotation();
    repaint();
  }

  function markEstimated(on) { setShowEstimated(on); map.triggerRepaint(); }

  /* Herramientas de desarrollo para scripts/zona3d/captura.mjs (no existen en producción). */
  const dev = import.meta.env.DEV ? {
    /** v = { eye:[x,z,alto], at:[x,z,alto], fov, r }: metros locales; `alto` se mide desde el suelo. */
    async freeCam(v) {
      if (!v) { free = null; pinGroup.visible = true; return repaint(); }
      const cv = map.getCanvas(), cam3 = new THREE.PerspectiveCamera(v.fov || 55, cv.clientWidth / cv.clientHeight, 0.4, 40000);
      cam3.position.set(v.eye[0], groundAt(v.eye[0], v.eye[1]) + v.eye[2], v.eye[1]);
      cam3.lookAt(v.at[0], groundAt(v.at[0], v.at[1]) + v.at[2], v.at[1]); cam3.updateMatrixWorld();
      free = new THREE.Matrix4().multiplyMatrices(cam3.projectionMatrix, cam3.matrixWorld.clone().invert());
      pinGroup.visible = !!v.pines; freeAt = [v.at[0], v.at[1]]; freeR = v.r || 700; await ensure();
      while (growing > 0 || busy) await new Promise((r) => setTimeout(r, 100));
      shadowDirty = true; repaint();
    },
    /** Cámara real del mapa: [x, z, zoom, inclinación, rumbo]. */
    async mapCam([x, z, zoom, pitch, bearing]) { free = null; pinGroup.visible = true; map.jumpTo({ center: toLngLat(x, z), zoom, pitch, bearing }); map.redraw(); await ensure(); await new Promise((r) => setTimeout(r, 300)); await ensure(); while (growing > 0 || busy) await new Promise((r) => setTimeout(r, 100)); shadowDirty = true; repaint(); },
    shot() { return new Promise((res) => { map.once('render', () => res(map.getCanvas().toDataURL('image/jpeg', 0.9))); shadowDirty = true; repaint(); }); },
    /** Milisegundos por cuadro reales (espera a la GPU con readPixels) y carga de la escena. */
    bench(n = 40) {
      const gl = renderer.getContext(), px = new Uint8Array(4), t = [];
      for (let i = 0; i < n; i++) { const a = performance.now(); map.redraw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a); }
      t.sort((a, b) => a - b); return { ms: +t[n >> 1].toFixed(1), tri: renderer.info.render.triangles, calls: renderer.info.render.calls, geos: renderer.info.memory.geometries, heapMB: Math.round((performance.memory?.usedJSHeapSize || 0) / 1e6) };
    },
  } : {};

  return {
    ...dev,
    layer, cargar, enter, leave, setPlaces, setSelected, pick, groundAt, slabPolygon, flyCam, adjust, markEstimated,
    get on() { return visible; },
    get stats() { return { chunks: chunks.size, total, pins: pins.size }; },
    get night() { return shared.uNight.value; },
    get heights() { return index.heights; },
    internals: { scene, camera, renderer: () => renderer, chunks, lm },
  };
}
