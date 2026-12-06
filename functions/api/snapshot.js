// Cloudflare Pages Function: GET /api/snapshot
// UNA sola lectura a Supabase cada 5 min (cacheada en el borde) sirve a TODOS los usuarios.
// Sin SUPABASE_URL configurado, devuelve el JSON estático (desarrollo / demo).
export async function onRequestGet({ request, env, waitUntil }) {
  const cache = caches.default, key = new Request(new URL('/api/snapshot', request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;

  let body;
  if (env.SUPABASE_URL && env.SUPABASE_ANON_KEY) {
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1/places_public?select=*`, { headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: `Bearer ${env.SUPABASE_ANON_KEY}` } });
    if (!r.ok) return new Response(JSON.stringify({ error: 'upstream' }), { status: 502, headers: { 'content-type': 'application/json' } });
    body = JSON.stringify({ v: 1, generatedAt: new Date().toISOString(), city: 'sucre', places: (await r.json()).map((p) => ({ ...p, status: 'approved' })) });
  } else {
    body = await (await env.ASSETS.fetch(new URL('/data/negocios.json', request.url))).text();
  }
  const etag = '"' + (await crypto.subtle.digest('SHA-1', new TextEncoder().encode(body)).then((b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''))) + '"';
  if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: { etag } });
  const res = new Response(body, { headers: { 'content-type': 'application/json', etag, 'cache-control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600' } });
  waitUntil(cache.put(key, res.clone()));
  return res;
}
