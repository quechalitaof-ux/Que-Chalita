// Carga de lugares con "stale-while-revalidate": pinta al instante desde caché local y
// revalida en segundo plano. En producción /api/snapshot lo sirve el borde de Cloudflare
// cacheado (5 min): la base de datos recibe ~1 lectura cada 5 min sin importar cuántos usuarios haya.
import { APP } from '../config/brand.js';
import { businesses } from './backend/index.js';

const URL_SNAP = import.meta.env.VITE_SNAPSHOT_URL || '/data/negocios.json';
const CK = 'chalita:v1:snapshot';
const readCache = () => { try { return JSON.parse(localStorage.getItem(CK)); } catch { return null; } };
const withExtra = async (places) => [...places, ...(await businesses.approvedExtra())];

async function fetchSnapshot(prev) {
  try {
    const res = await fetch(URL_SNAP, { headers: prev?.etag ? { 'If-None-Match': prev.etag } : {} });
    if (res.status === 304 && prev) { localStorage.setItem(CK, JSON.stringify({ ...prev, at: Date.now() })); return null; }
    if (!res.ok) throw new Error(String(res.status));
    const j = await res.json();
    try { localStorage.setItem(CK, JSON.stringify({ at: Date.now(), etag: res.headers.get('etag'), places: j.places })); } catch { /* cuota llena */ }
    return j.places;
  } catch { return null; }
}

/** Devuelve lugares al instante (caché) o tras 1 petición; `onFresh` recibe datos nuevos si hubo cambios. */
export async function loadPlaces(onFresh) {
  const cached = readCache();
  if (cached) {
    if (Date.now() - cached.at > APP.snapshotTtlMin * 60e3) fetchSnapshot(cached).then(async (p) => p && onFresh?.(await withExtra(p)));
    return withExtra(cached.places);
  }
  return withExtra((await fetchSnapshot(null)) || []);
}
