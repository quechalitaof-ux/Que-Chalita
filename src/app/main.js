import '../styles/base.css';
import '../styles/app.css';
import { store } from './state.js';
import { $, $$, html, raw, render, on, toast, debounce, openModal } from '../lib/dom.js';
import { I } from '../lib/icons.js';
import { CATEGORIES, CAT } from '../config/categories.js';
import { COPY } from '../config/copy.js';
import { CITY } from '../config/brand.js';
import { buildIndex, query, suggest } from '../lib/search.js';
import { motivo, avisoPendiente } from './map3d/datos.js';
import { inBounds, directionsLinks, openStatus } from '../lib/geo.js';
import { loadPlaces } from '../services/data.js';
import { auth, favorites, reports, mode } from '../services/backend/index.js';
import { track, startAnalytics, consent } from '../services/analytics.js';
import { createSheet } from './sheet.js';
import { exploreView, eventsView, savedView, detailView } from './views/places.js';
import { skeletonCards } from './ui/cards.js';
import { initTheme } from '../lib/theme.js';

// Animación del corazón: se dispara solo al dar "me gusta" (el panel se vuelve a pintar y el botón nuevo arranca con .pop)
const popLike = (id) => document.querySelectorAll(`[data-act="fav"][data-id="${CSS.escape(id)}"]`).forEach((b) => { b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 650); });

const el = { panel: $('#panel'), body: $('#panel-body'), grab: $('#grab'), q: $('#q'), clear: $('#q-clear'), chips: $('#chips'), nav: $('#nav'), me: $('#me-btn'), suggest: $('#suggest'), fab: $('#mapfab') };
const mqDesktop = matchMedia('(min-width: 900px)');
const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
let mapCtl = null;
const mods = {};   // módulos cargados bajo demanda (cuenta, negocio, admin)

// ── Hoja inferior ──────────────────────────────────────────────────────────
const sheet = createSheet(el.panel, el.grab, {
  onChange(state, vis) {
    if (!mqDesktop.matches) el.fab.style.bottom = `${navH() + vis + 12}px`; else el.fab.style.removeProperty('bottom');
    if (state !== 'drag') mapCtl?.setPadding({ top: 0, left: 0, right: 0, bottom: mqDesktop.matches ? 0 : vis });
  },
});

// Ocultar / mostrar: en móvil baja la hoja hasta el fondo; en escritorio esconde el panel lateral (el mapa ocupa todo).
$('#panel-hide').addEventListener('click', (e) => { e.stopPropagation(); sheet.set('hidden'); });
$('#side-tab').addEventListener('click', () => {
  const hide = !document.body.classList.contains('side-hidden');
  document.body.classList.toggle('side-hidden', hide);
  $('#side-tab').setAttribute('aria-expanded', String(!hide)); $('#side-tab').setAttribute('aria-label', hide ? 'Mostrar el panel' : 'Ocultar el panel');
  setTimeout(() => mapCtl?.map?.resize?.(), 60);
});

// ── Acciones compartidas para los módulos ──────────────────────────────────
const ctx = {
  store, sheet, mode,
  get map() { return mapCtl; },
  go: (h) => { location.hash = h; },
  toast,
  async openAuth(tab = 'in') { const m = await load('account'); m.openAuth(ctx, tab); },
  requireLogin(msg = 'Ingresa para continuar.') { if (store.get().session) return true; toast(msg); ctx.openAuth('in'); return false; },
  async refreshPlaces() { const places = await loadPlaces(); setPlaces(places); },
  pickLocation(initial) { return pickLocation(initial); },
  track, refresh: () => { compute(); renderChrome(); renderPanel(); },
};
const loaders = { account: () => import('./views/account.js'), business: () => import('./views/business.js'), admin: () => import('./views/admin.js') };
async function load(name) { return (mods[name] ||= await loaders[name]()); }

// ── Datos y resultados ─────────────────────────────────────────────────────
function setPlaces(places) {
  store.set({ places, byId: new Map(places.map((p) => [p.id, p])), index: buildIndex(places), loading: false });
  compute(); renderChrome(); renderPanel();
}
function compute() {
  const s = store.get();
  const results = query(s.index, { q: s.q, cats: s.cats, openNow: s.openNow, center: s.geo || CITY.center });
  store.set({ results });
  mapCtl?.setPlaces(results.map((r) => r.p));
}

// ── Chrome: chips, nav, avatar ─────────────────────────────────────────────
function renderChrome() {
  const s = store.get();
  render(el.chips, html`${CATEGORIES.map((c) => html`<button class="chip chip--medal" data-cat="${c.id}" aria-label="${c.name}" title="${c.name}" aria-pressed="${String(s.cats.has(c.id))}"><img src="/brand/colonial/medallon-${c.id}.webp" alt="" width="64" height="64" draggable="false"></button>`)}<button class="chip chip--toggle" data-open aria-pressed="${String(s.openNow)}">Abierto ahora</button>`);
  const r = s.route.name;
  const items = [['#/', 'map', 'Explorar', ['explore', 'detail']], ['#/eventos', 'calendar', 'Eventos', ['events']], ['#/guardados', 'heart', 'Guardados', ['saved']], ['#/perfil', 'user', 'Perfil', ['profile', 'bizform', 'dash', 'admin', 'legal']]];
  render(el.nav, html`${items.map(([h, ic, label, names]) => html`<a href="${h}" ${names.includes(r) ? raw('aria-current="page"') : ''}>${raw(I[ic])}<span>${label}</span></a>`)}`);
  el.me.classList.toggle('is-in', !!s.session);
  el.me.innerHTML = s.session ? (s.session.alias || '?').slice(0, 1).toUpperCase() : I.user;
  el.clear.innerHTML = I.close; el.clear.hidden = !s.q;
}
const SVG = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
const ICON3D = SVG('<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3Z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>'), ICON2D = SVG('<path d="m3 6.5 6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5V6.5Z"/><path d="M9 4v13.5M15 6.5V20"/>');
el.fab.innerHTML = `<button class="icon-btn icon-btn--solid" data-fab="locate" aria-label="Mi ubicación">${I.locate}</button><button class="icon-btn icon-btn--solid" data-fab="surprise" aria-label="Sorpréndeme">${I.sparkle}</button><button class="icon-btn icon-btn--solid" data-fab="tilt" data-3d hidden aria-label="Inclinar la vista" title="Inclinar">${SVG('<path d="M4 17 12 7l8 10"/><path d="M4 21h16"/>')}</button><button class="icon-btn icon-btn--solid" data-fab="rotate" data-3d hidden aria-label="Girar la vista" title="Girar">${SVG('<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>')}</button><button class="icon-btn icon-btn--solid" data-fab="alturas" data-3d hidden aria-pressed="false" aria-label="Marcar alturas estimadas" title="Alturas: real o estimada">${SVG('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>')}</button><button class="icon-btn icon-btn--solid" data-fab="3d" aria-pressed="false" aria-label="Ver Sucre en 3D" title="Sucre en 3D">${ICON3D}</button>`;

on(el.chips, 'click', '[data-cat]', (e, t) => {
  if (!t.matches('button')) return;
  const cats = new Set(store.get().cats); const id = t.dataset.cat; cats.has(id) ? cats.delete(id) : cats.add(id);
  store.set({ cats }); track('filter', { cat: id }); afterFilter();
});
on(el.chips, 'click', '[data-open]', () => { store.set({ openNow: !store.get().openNow }); afterFilter(); });
function afterFilter() {
  compute(); renderChrome();
  if (store.get().route.name !== 'explore') ctx.go('#/'); else renderPanel(true);
  if (sheet.state === 'peek' || sheet.state === 'hidden') sheet.set('half');
  const r = store.get().results; if (store.get().cats.size && r.length) mapCtl?.fitTo(r.map((x) => x.p), 80);
}

// ── Búsqueda ───────────────────────────────────────────────────────────────
let sgIdx = -1, sgItems = [];
const runSearch = debounce(() => { compute(); if (store.get().route.name === 'explore') renderPanel(true); }, 70);
el.q.addEventListener('input', () => {
  store.set({ q: el.q.value }); el.clear.hidden = !el.q.value; showSuggest(); runSearch();
});
el.q.addEventListener('focus', () => { showSuggest(); if (!mqDesktop.matches) sheet.set('peek'); });
el.q.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); if (sgIdx >= 0 && sgItems[sgIdx]) return pickSuggest(sgItems[sgIdx]); commitSearch(); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sgIdx = (sgIdx + (e.key === 'ArrowDown' ? 1 : -1) + sgItems.length) % Math.max(1, sgItems.length); markSuggest(); }
  else if (e.key === 'Escape') { hideSuggest(); el.q.blur(); }
});
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.searchcap, .suggest')) hideSuggest(); });
el.clear.addEventListener('click', () => { el.q.value = ''; store.set({ q: '' }); compute(); renderChrome(); hideSuggest(); renderPanel(true); el.q.focus(); });
function showSuggest() {
  const s = store.get(); sgItems = suggest(s.index, s.q, 6); sgIdx = -1;
  if (!s.q.trim() || !sgItems.length) return hideSuggest();
  render(el.suggest, html`${sgItems.map((it, i) => it.type === 'cat'
    ? html`<button role="option" data-i="${i}"><span class="sg-ico"><i class="chip__dot" data-cat="${it.c.id}"></i></span><span><b>${it.c.name}</b><small>Categoría</small></span></button>`
    : html`<button role="option" data-i="${i}"><span class="sg-ico"><i class="chip__dot" data-cat="${it.p.cat}"></i></span><span><b>${it.p.name}</b><small>${CAT[it.p.cat].name} · ${it.p.zone}</small></span></button>`)}`);
  el.suggest.hidden = false;
}
const hideSuggest = () => { el.suggest.hidden = true; sgIdx = -1; };
const markSuggest = () => $$('button', el.suggest).forEach((b, i) => b.setAttribute('aria-selected', String(i === sgIdx)));
on(el.suggest, 'click', 'button', (e, t) => pickSuggest(sgItems[+t.dataset.i]));
function pickSuggest(it) {
  hideSuggest(); el.q.blur();
  if (it.type === 'place') ctx.go(`#/n/${it.p.id}`);
  else { const cats = new Set(store.get().cats); cats.add(it.c.id); el.q.value = ''; store.set({ cats, q: '' }); afterFilter(); }
}
function commitSearch() {
  hideSuggest(); el.q.blur(); compute();
  const s = store.get(); if (s.route.name !== 'explore') ctx.go('#/'); else renderPanel(true);
  if (sheet.state === 'peek' || sheet.state === 'hidden') sheet.set('half');
  if (s.q.trim()) { track('search', { cat: s.cats.size === 1 ? [...s.cats][0] : undefined }); if (s.results.length) mapCtl?.fitTo(s.results.map((r) => r.p), 80); }
}

// ── Router ─────────────────────────────────────────────────────────────────
function parse() {
  const h = location.hash || '#/'; let m;
  if ((m = h.match(/^#\/n\/([\w-]+)/))) return { name: 'detail', id: m[1] };
  if (h.startsWith('#/eventos')) return { name: 'events' };
  if (h.startsWith('#/guardados')) return { name: 'saved' };
  if (h.startsWith('#/perfil')) return { name: 'profile' };
  if (h.startsWith('#/registrar')) return { name: 'bizform' };
  if ((m = h.match(/^#\/mi-negocio(?:\/([\w-]+))?/))) return { name: 'dash', id: m[1] };
  if (h.startsWith('#/admin')) return { name: 'admin' };
  if ((m = h.match(/^#\/legal\/(\w+)/))) return { name: 'legal', id: m[1] };
  return { name: 'explore' };
}
let prevName = null;
function syncSelection() {
  const { route, byId } = store.get(); const p = route.name === 'detail' ? byId.get(route.id) : null;
  mapCtl?.select(p, { fly: !!p, padding: { top: 0, left: 0, right: 0, bottom: mqDesktop.matches ? 0 : sheet.visible() } });
}
function onRoute() {
  const route = parse(), s = store.get();
  store.set({ route });
  renderChrome(); renderPanel(true);
  if (route.name === 'detail') {
    const p = s.byId.get(route.id);
    if (p) { sheet.set('half'); syncSelection(); track('view', { place: p.id, cat: p.cat, lat: s.geo?.[1], lng: s.geo?.[0] }); }
  } else {
    mapCtl?.select(null, { fly: false });
    sheet.set(route.name === 'explore' ? (prevName && prevName !== 'explore' ? 'half' : sheet.state) : 'full');
  }
  prevName = route.name;
}
addEventListener('hashchange', onRoute);

let renderToken = 0;
async function renderPanel(reset = false) {
  const s = store.get(), r = s.route, tok = ++renderToken; let out, mod = null;
  const top = el.body.scrollTop;
  try {
    if (r.name === 'explore') out = exploreView(s);
    else if (r.name === 'events') out = eventsView(s);
    else if (r.name === 'saved') out = savedView(s);
    else if (r.name === 'detail') out = detailView(s.byId.get(r.id), s);
    else {
      render(el.body, html`<ul class="plist">${skeletonCards(3)}</ul>`);
      const name = { profile: 'account', legal: 'account', bizform: 'business', dash: 'business', admin: 'admin' }[r.name];
      mod = await load(name); if (tok !== renderToken) return;
      out = await mod.view(r, ctx);
    }
  } catch (err) { console.error(err); out = html`<div class="msg msg--error">${raw(I.alert)}<span>${COPY.saveError}</span></div>`; }
  if (tok !== renderToken) return;
  render(el.body, out);
  el.body.scrollTop = reset ? 0 : top;
  mod?.mount?.(el.body, r, ctx);
}

// ── Acciones (delegación global) ───────────────────────────────────────────
const act = {
  'open-auth'(_e, t) { ctx.openAuth(t.dataset.tab || 'in'); },   // aquí y no en account.js: también se usa al entrar directo a #/registrar
  back() { history.length > 1 && prevName ? history.back() : ctx.go('#/'); },
  'clear-filters'() { el.q.value = ''; store.set({ q: '', cats: new Set(), openNow: false }); afterFilter(); },
  async fav(_e, t) {
    const id = t.dataset.id, favs = new Set(store.get().favs), was = favs.has(id);
    was ? favs.delete(id) : favs.add(id); store.set({ favs }); renderPanel();
    if (!was) popLike(id);
    try { await favorites.toggle(id); if (!was) { track('save', { place: id }); toast('Guardado ♥'); } }
    catch (err) { was ? favs.add(id) : favs.delete(id); store.set({ favs }); renderPanel(); toast(err.message); ctx.openAuth('in'); }
  },
  async share(_e, t) {
    const p = store.get().byId.get(t.dataset.id), url = `${location.origin}/app.html#/n/${p.id}`;
    try { if (navigator.share) await navigator.share({ title: p.name, text: `${p.name} en Chalita`, url }); else { await navigator.clipboard.writeText(url); toast('Enlace copiado'); } } catch { /* cancelado */ }
  },
  copy(_e, t) { navigator.clipboard?.writeText(t.dataset.text).then(() => toast('Copiado')); track('contact', { place: t.dataset.id }); },
  contact(_e, t) { track('contact', { place: t.dataset.id }); },
  directions(_e, t) {
    const p = store.get().byId.get(t.dataset.id), l = directionsLinks(p); track('directions', { place: p.id });
    const m = openModal(html`<div class="modal__head"><div><h3 class="t-h3">Cómo llegar</h3><p class="t-muted t-sm">${p.name} · se abre en tu app de mapas</p></div><button class="icon-btn" data-close aria-label="Cerrar">${raw(I.close)}</button></div>
      <div style="display:grid;gap:10px"><a class="btn btn--primary btn--block" href="${l.google}" target="_blank" rel="noopener">Google Maps</a><a class="btn btn--block" href="${l.waze}" target="_blank" rel="noopener">Waze</a><a class="btn btn--block" href="${l.apple}" target="_blank" rel="noopener">Apple Maps</a></div>`, { label: 'Cómo llegar' });
    on(m.el, 'click', 'a', () => setTimeout(m.close, 150));
  },
  report(_e, t) {
    if (!ctx.requireLogin('Ingresa para reportar un negocio.')) return;
    const p = store.get().byId.get(t.dataset.id);
    const m = openModal(html`<div class="modal__head"><div><h3 class="t-h3">Reportar este negocio</h3><p class="t-muted t-sm">${p.name}. El equipo lo revisa a mano; nada se borra solo.</p></div><button class="icon-btn" data-close aria-label="Cerrar">${raw(I.close)}</button></div>
      <form class="form" id="rep"><div class="field"><label for="r-reason">¿Qué pasa?</label><select class="select" id="r-reason" required><option value="">Elige un motivo</option><option>El negocio ya no existe o cambió de lugar</option><option>La información es incorrecta</option><option>Contenido inapropiado o engañoso</option><option>Otro motivo</option></select></div>
      <div class="field"><label for="r-note">Cuéntanos más (opcional)</label><textarea class="textarea" id="r-note" maxlength="400"></textarea></div><button class="btn btn--primary btn--block" type="submit">Enviar reporte</button></form>`, { label: 'Reportar' });
    m.el.querySelector('#rep').addEventListener('submit', async (e) => {
      e.preventDefault();
      try { await reports.create({ placeId: p.id, reason: $('#r-reason', m.el).value, note: $('#r-note', m.el).value }); m.close(); toast('Gracias. El equipo lo va a revisar.'); }
      catch { toast(COPY.saveError); }
    });
  },
};
on(document, 'click', '[data-act]', async (e, t) => {
  const a = t.dataset.act;
  if (act[a]) { if (t.tagName === 'A' && a !== 'contact') e.preventDefault(); return act[a](e, t); }
  for (const m of Object.values(mods)) if (m.acts?.[a]) return m.acts[a](e, t, ctx);
});
// Tarjetas: el corazón vive fuera del enlace, así que no navega; su clic lo atiende la delegación [data-act] de arriba.

el.me.addEventListener('click', () => ctx.go('#/perfil'));

// ── Ubicación del usuario / sorpréndeme ────────────────────────────────────
on(el.fab, 'click', '[data-fab]', (e, t) => {
  const k = t.dataset.fab;
  if (k === 'locate') locate(); else if (k === 'surprise') surprise();
  else if (k === 'rotate') mapCtl?.rotate3D(); else if (k === 'tilt') mapCtl?.tilt3D();
  else if (k === '3d') toggle3D(); else if (k === 'alturas') toggleEstimated(t);
});
function toggleEstimated(btn) {
  const on = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', String(on)); mapCtl?.markEstimated(on);
  const h = mapCtl?.heights();
  if (on && h) toast(`En rojo, lo estimado: solo ${h.real} edificios tienen altura registrada. ${Math.round(h.modeloPct || 0)}% usa una estimación satelital y el resto se calculó con el reglamento del centro histórico.`);
}
async function toggle3D() {
  if (!mapCtl) return;
  try { await mapCtl.set3D(!mapCtl.is3D()); } catch (err) { console.error(err); toast(motivo(err)); mapCtl.set3D(false).catch(() => {}); }
}
function onMode3D(on) {
  document.body.classList.toggle('is-3d', on);
  const b = el.fab.querySelector('[data-fab="3d"]'); b.setAttribute('aria-pressed', String(on)); b.innerHTML = on ? ICON2D : ICON3D;
  b.setAttribute('aria-label', on ? 'Volver al mapa 2D' : 'Ver Sucre en 3D'); b.title = on ? 'Mapa 2D' : 'Sucre en 3D';
  $$('[data-3d]', el.fab).forEach((x) => { x.hidden = !on; });
  if (on && !mqDesktop.matches && sheet.state !== 'peek' && sheet.state !== 'hidden') sheet.set('peek');   // más mapa a la vista
}
function locate() {
  const go = () => navigator.geolocation.getCurrentPosition((pos) => {
    const ll = [pos.coords.longitude, pos.coords.latitude];
    if (!inBounds(ll)) return toast('Parece que no estás en Sucre. Te mostramos el centro de la ciudad.');
    store.set({ geo: ll }); mapCtl?.setUser(ll); mapCtl?.flyTo(ll, 16);
    consent.set({ ...(consent.get() || { necessary: true }), geo: true }); localStorage.setItem('chalita:v1:geo', '1');
    compute(); renderPanel(true); toast('Listo. Ahora ves lo que tienes cerca.');
  }, () => toast('No pudimos ver tu ubicación. Puedes activarla en los permisos del navegador.'), { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
  if (!navigator.geolocation) return toast('Tu navegador no permite ubicación.');
  if (localStorage.getItem('chalita:v1:geo')) return go();
  const m = openModal(html`<div class="auth-hero"><img src="/brand/icon.svg" alt="" width="48" height="54"><h3 class="t-h3">¿Compartes tu ubicación?</h3><p class="t-muted">${COPY.geoAsk}</p></div><div style="display:grid;gap:8px"><button class="btn btn--primary btn--block" data-ok>Compartir ubicación</button><button class="btn btn--ghost btn--block" data-close>Ahora no</button></div>`, { label: 'Ubicación' });
  m.el.querySelector('[data-ok]').addEventListener('click', () => { m.close(); go(); });
}
function surprise() {
  const { results } = store.get(); if (!results.length) return toast(COPY.noResults);
  const open = results.filter((r) => openStatus(r.p).open); const pool = open.length ? open : results;
  const p = pool[Math.floor(Math.random() * pool.length)].p; toast(`Hoy te toca: ${p.name}`); ctx.go(`#/n/${p.id}`); track('surprise', { place: p.id });
}

// ── Elegir ubicación en el mapa (formulario de negocio) ────────────────────
function pickLocation(initial) {
  return new Promise((resolve) => {
    const box = $('#pick'); document.body.classList.add('picking'); box.hidden = false;
    if (initial) mapCtl?.flyTo([initial.lng, initial.lat], 17);
    const done = (v) => { box.hidden = true; document.body.classList.remove('picking'); box.removeEventListener('click', h); resolve(v); };
    const h = (e) => { const b = e.target.closest('[data-pick]'); if (!b) return; if (b.dataset.pick === 'cancel') return done(null); const c = mapCtl.getCenter(); done({ lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6) }); };
    box.addEventListener('click', h);
  });
}

// ── Consentimiento (cookies / analítica anónima) ───────────────────────────
function showConsent() {
  if (consent.get()) { startAnalytics(); return; }
  const b = document.createElement('div'); b.className = 'consent'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookies y privacidad');
  b.innerHTML = `<h3>Tu privacidad, clara</h3><p>Usamos lo necesario para que Chalita funcione. Si quieres, también medimos cómo se usa el mapa <b>sin saber quién eres</b> (usamos un código, nunca tu nombre ni correo). Puedes cambiarlo cuando quieras en tu perfil.</p><div class="consent__act"><button class="btn btn--primary btn--sm" data-c="all">Aceptar analítica anónima</button><button class="btn btn--sm" data-c="min">Solo lo necesario</button><a class="t-xs" style="align-self:center;text-decoration:underline" href="#/legal/privacidad">Más info</a></div>`;
  document.body.appendChild(b);
  b.addEventListener('click', (e) => { const t = e.target.closest('[data-c]'); if (!t) return; consent.set({ necessary: true, analytics: t.dataset.c === 'all' }); b.remove(); startAnalytics(); });
}

// ── Arranque ───────────────────────────────────────────────────────────────
async function boot() {
  initTheme();
  document.addEventListener('touchstart', () => {}, { passive: true });   // iOS Safari: sin esto :active no se dispara al tocar
  renderChrome(); render(el.body, html`<ul class="plist">${skeletonCards(6)}</ul>`);
  const qs = new URLSearchParams(location.search);
  if (qs.get('q')) { el.q.value = qs.get('q'); store.set({ q: qs.get('q') }); }
  if (qs.get('cat') && CAT[qs.get('cat')]) store.set({ cats: new Set([qs.get('cat')]) });

  const mapReady = import('./map/map.js').then(({ createMap }) => createMap({
    container: 'map',
    onSelect: (id) => (id ? ctx.go(`#/n/${id}`) : store.get().route.name === 'detail' && ctx.go('#/')),
    onMoveEnd: (bounds, center) => { store.set({ bounds, mapCenter: center }); if (store.get().route.name === 'explore' && !store.get().q) refreshView(); },
    onUserGesture: () => { if (!mqDesktop.matches && sheet.state === 'full') sheet.set('half'); },
    onMode3D, onStatus: (m) => toast(m),
  })).then((c) => { mapCtl = c; mapCtl.setPadding({ top: 0, left: 0, right: 0, bottom: mqDesktop.matches ? 0 : sheet.visible() }); return c; });
  const refreshView = debounce(() => renderPanel(), 160);

  const places = await loadPlaces(setPlaces);
  setPlaces(places);
  auth.getSession().then(async (s) => { store.set({ session: s, favs: new Set(await favorites.list()) }); renderChrome(); });
  auth.onChange(async (s) => { store.set({ session: s, favs: new Set(await favorites.list()) }); renderChrome(); if (['profile', 'bizform', 'dash', 'admin'].includes(store.get().route.name)) renderPanel(true); });
  onRoute();
  await mapReady; compute(); syncSelection();
  const aviso3d = avisoPendiente(); if (aviso3d) toast(aviso3d); else if (qs.get('3d')) toggle3D();      // tras un corte de memoria no se reabre solo
  if (localStorage.getItem('chalita:v1:geo') && navigator.geolocation) navigator.permissions?.query({ name: 'geolocation' }).then((r) => r.state === 'granted' && locate());
  setTimeout(showConsent, 1400);
  if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js').catch(() => {});
}
boot();
if (import.meta.env.DEV) window.__chalita = { store, ctx };
