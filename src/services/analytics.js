// Analítica con privacidad por diseño (RNF-003, 4 capas):
//  1 Pseudonimización: solo código de dispositivo (ej. CWE321), nunca nombre/correo.
//  2 Agregación: el umbral mínimo (APP.minSegment) se aplica al generar reportes, en servidor.
//  3 Retención: purga de crudo a los APP.retentionDays días.
//  4 Fusión irreversible: ver supabase/migrations (función rollup_events).
// Rendimiento: eventos en cola y UN envío por lote cada 30 s / al ocultar la página.
import { analytics as be } from './backend/index.js';
import { APP } from '../config/brand.js';

const KEY = 'chalita:v1:consent';
export const consent = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  set(v) { localStorage.setItem(KEY, JSON.stringify({ ...v, at: Date.now() })); if (!v.analytics) queue.length = 0; },
};
const queue = [];
let timer, started = false;
const coarseZone = (lat, lng) => `${lat.toFixed(2)},${lng.toFixed(2)}`; // ~1 km: zona, no punto exacto

export function track(type, data = {}) {
  const c = consent.get(); if (!c?.analytics) return;
  const d = new Date(Date.now() - 4 * 3600e3);
  queue.push({ t: type, p: data.place, cat: data.cat, c: be.pseudoCode(), h: d.getUTCDay() * 24 + d.getUTCHours(), z: c.geo && data.lat != null ? coarseZone(data.lat, data.lng) : null, ts: Date.now() });
  if (queue.length >= 25) flush();
}
export async function flush() { if (!queue.length) return; const batch = queue.splice(0); try { await be.flush(batch); } catch { queue.unshift(...batch); } }
export function startAnalytics() {
  if (started) return; started = true;
  timer = setInterval(flush, 30000);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
  addEventListener('pagehide', flush);
  be.purge?.(APP.retentionDays);
}
export const stats = (placeId) => be.statsFor(placeId);
