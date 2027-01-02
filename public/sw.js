// Service worker de Chalita: la app abre al instante y reduce peticiones.
//  · /assets, /brand, fuentes → cache-first (son inmutables, llevan hash)
//  · snapshot de lugares → stale-while-revalidate
//  · datos y texturas del 3D con ?v=huella → cache-first; al guardar una versión se borra la anterior
//  · teselas del mapa (openfreemap) → cache con límite (LRU simple): volver a ver Sucre = 0 peticiones
//  · HTML → red primero, caché como respaldo (funciona sin conexión)
const V = 'chalita-v2', TILES = 'chalita-tiles-v1', MAX_TILES = 600;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (![V, TILES].includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

async function trim(name, max) { const c = await caches.open(name), keys = await c.keys(); for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]); }
const swr = async (req, name) => { const c = await caches.open(name), hit = await c.match(req); const net = fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit); return hit || net; };

self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'tiles.openfreemap.org') {
    if (/\/(planet|natural_earth|fonts|sprites)\//.test(url.pathname) || /\.(pbf|png|json)$/.test(url.pathname)) { e.respondWith((async () => { const c = await caches.open(TILES), hit = await c.match(req); if (hit) return hit; const r = await fetch(req); if (r.ok) { c.put(req, r.clone()); trim(TILES, MAX_TILES); } return r; })()); }
    return;
  }
  if (url.origin !== location.origin || /\.(webm|mp4)$/.test(url.pathname)) return;   // el video pide rangos (206): mejor la caché normal del navegador
  if (/^\/(data\/zona|brand\/textures)\//.test(url.pathname) && url.searchParams.has('v')) return e.respondWith((async () => { const c = await caches.open(V), hit = req.cache === 'reload' ? null : await c.match(req); if (hit) return hit; const r = await fetch(req); if (r.ok) { const copia = r.clone(); e.waitUntil(c.delete(url.pathname, { ignoreSearch: true }).then(() => c.put(req, copia)).catch(() => {})); } return r; })());
  if (/^\/(assets|brand)\//.test(url.pathname)) return e.respondWith(caches.match(req).then((h) => h || fetch(req).then(async (r) => { if (r.ok) (await caches.open(V)).put(req, r.clone()); return r; })));
  if (url.pathname === '/data/negocios.json' || url.pathname === '/api/snapshot') return e.respondWith(swr(req, V));
  if (url.pathname.startsWith('/data/zona/')) return;                               // sin ?v=: siempre de la red
  if (req.mode === 'navigate') return e.respondWith(fetch(req).then(async (r) => { (await caches.open(V)).put(req, r.clone()); return r; }).catch(() => caches.match(req).then((h) => h || caches.match('/app.html'))));
});
