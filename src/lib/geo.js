import { CITY } from '../config/brand.js';

const R = 6371000;
export function distance(a, b) { // a,b = [lng,lat] → metros (haversine)
  const rad = Math.PI / 180, dLat = (b[1] - a[1]) * rad, dLng = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export const fmtDist = (m) => (m == null ? '' : m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`);
/** Minutos a pie (~80 m/min). */
export const walkMin = (m) => Math.max(1, Math.round(m / 80));
export const inBounds = ([lng, lat]) => lng >= CITY.bounds[0][0] && lng <= CITY.bounds[1][0] && lat >= CITY.bounds[0][1] && lat <= CITY.bounds[1][1];

// ── Horarios: "lun-sab 07:30-21:30; dom 09:00-14:00" · "lun-dom 11:30-15:30,18:30-23:00" ──
const DAYS = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'];
export const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const memo = new Map();
export function parseHours(str) {
  if (!str) return null;
  if (memo.has(str)) return memo.get(str);
  const week = [[], [], [], [], [], [], []];
  for (const seg of str.split(';')) {
    const m = seg.trim().match(/^([a-z]{3})(?:-([a-z]{3}))?\s+(.+)$/);
    if (!m) continue;
    const a = DAYS.indexOf(m[1]), b = m[2] ? DAYS.indexOf(m[2]) : a;
    if (a < 0 || b < 0) continue;
    const ranges = m[3].split(',').map((r) => r.trim().match(/^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/)).filter(Boolean)
      .map((r) => { const s = +r[1] * 60 + +r[2]; let e = +r[3] * 60 + +r[4]; if (e <= s) e += 1440; return [s, e]; });
    for (let d = a; ; d = (d + 1) % 7) { week[d].push(...ranges); if (d === b) break; }
  }
  memo.set(str, week); return week;
}
/** "Ahora" en hora de Bolivia (UTC-4, sin horario de verano). */
export function nowLaPaz(ts = Date.now()) {
  const d = new Date(ts - 4 * 3600e3);
  return { dow: (d.getUTCDay() + 6) % 7, min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}
const hh = (m) => { m %= 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
/** → { open, soon, label } */
export function openStatus(place, ts) {
  const week = parseHours(place.hours);
  if (!week) return { open: false, soon: false, label: 'Horario no informado', unknown: true };
  const { dow, min } = nowLaPaz(ts);
  const isEvent = place.kind === 'evento';
  const prev = week[(dow + 6) % 7];
  for (const [, e] of prev) if (e > 1440 && min < e - 1440) return { open: true, soon: e - 1440 - min <= 45, label: `${isEvent ? 'En curso' : 'Abierto'} · hasta ${hh(e)}` };
  for (const [s, e] of week[dow]) if (min >= s && min < e) {
    if (e - s >= 1440) return { open: true, soon: false, label: 'Abierto las 24 horas' };
    return { open: true, soon: e - min <= 45, label: `${isEvent ? 'En curso' : e - min <= 45 ? 'Cierra pronto' : 'Abierto'} · hasta ${hh(e)}` };
  }
  for (const [s] of week[dow]) if (s > min) return { open: false, soon: false, label: `${isEvent ? 'Hoy' : 'Abre hoy'} · ${hh(s)}` };
  for (let i = 1; i <= 7; i++) {
    const d = (dow + i) % 7, r = week[d];
    if (r.length) return { open: false, soon: false, label: `${i === 1 ? (isEvent ? 'Mañana' : 'Abre mañana') : (isEvent ? '' : 'Abre ') + DAY_NAMES[d].slice(0, 3).toLowerCase()} · ${hh(r[0][0])}`.replace(/^ /, '') };
  }
  return { open: false, soon: false, label: 'Cerrado' };
}
export function weekTable(place) {
  const week = parseHours(place.hours); if (!week) return [];
  const today = nowLaPaz().dow;
  return week.map((r, i) => ({ day: DAY_NAMES[i], today: i === today, text: r.length ? r.map(([s, e]) => (e - s >= 1440 ? '24 horas' : `${hh(s)}–${hh(e)}`)).join(' · ') : 'Cerrado' }));
}

// ── Enlaces externos de navegación (cero llamadas a APIs de rutas) ──
export const directionsLinks = (p) => ({
  google: `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=walking`,
  waze: `https://waze.com/ul?ll=${p.lat},${p.lng}&navigate=yes`,
  apple: `https://maps.apple.com/?daddr=${p.lat},${p.lng}`,
});
export const waLink = (num, text = 'Hola, te vi en Chalita') => `https://wa.me/${CITY.phoneCode}${String(num).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

/** Minutos hasta el próximo inicio (0 si está en curso/abierto). Para ordenar eventos. */
export function minutesUntil(place, ts) {
  const week = parseHours(place.hours); if (!week) return Infinity;
  const { dow, min } = nowLaPaz(ts);
  if (openStatus(place, ts).open) return 0;
  for (let i = 0; i <= 7; i++) {
    const d = (dow + i) % 7;
    for (const [s] of week[d]) { const delta = i * 1440 + s - min; if (delta > 0) return delta; }
  }
  return Infinity;
}
