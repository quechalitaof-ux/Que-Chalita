// Vistas del panel relacionadas con lugares: explorar, detalle, eventos, guardados.
import { html, raw } from '../../lib/dom.js';
import { I } from '../../lib/icons.js';
import { CAT, catColor } from '../../config/categories.js';
import { COPY } from '../../config/copy.js';
import { weekTable, fmtDist, walkMin, distance, minutesUntil, DAY_NAMES } from '../../lib/geo.js';
import { cover, catTag, statusEl, placeCard, eventCard, skeletonCards } from '../ui/cards.js';

const demoNote = (places) => (places.some((p) => p.demo) ? html`<div class="demo-note">${raw(I.info)}<span>${COPY.demoNotice}</span></div>` : '');

const emptyState = (hasFilters) => html`<div class="empty"><img src="/brand/isotipo.webp" alt="" width="120" height="120"><h3>Nada por aquí… todavía</h3><p>${COPY.noResults}</p>${hasFilters ? raw('<button class="btn btn--primary btn--sm" data-act="clear-filters">Quitar filtros</button>') : ''}</div>`;

export function exploreView(s) {
  const filtering = !!(s.q.trim() || s.cats.size || s.openNow);
  const from = s.geo;
  if (s.loading) return html`<ul class="plist">${skeletonCards(6)}</ul>`;
  if (filtering) {
    const list = s.results.slice(0, 80);
    return html`<div class="phead"><h2>${s.results.length} ${s.results.length === 1 ? 'resultado' : 'resultados'}</h2><button class="btn btn--ghost btn--sm" data-act="clear-filters">Limpiar</button></div>
      ${list.length ? html`<ul class="plist">${list.map((r) => placeCard(r.p, { fav: s.favs.has(r.p.id), from }))}</ul>` : emptyState(true)}`;
  }
  const events = s.places.filter((p) => p.kind === 'evento').map((p) => ({ p, m: minutesUntil(p) })).filter((e) => e.m < 7 * 1440).sort((a, b) => a.m - b.m).slice(0, 8);
  const inView = s.results.filter((r) => !s.bounds || (r.p.lng >= s.bounds.getWest() && r.p.lng <= s.bounds.getEast() && r.p.lat >= s.bounds.getSouth() && r.p.lat <= s.bounds.getNorth())).filter((r) => r.p.kind !== 'evento');
  const list = inView.slice(0, 60);
  return html`<div class="phead"><h2>${from ? 'Cerca de ti' : 'Qué hay en Sucre hoy'}</h2><small>${inView.length} ${inView.length === 1 ? 'lugar' : 'lugares'} aquí</small></div>
    ${events.length ? html`<div class="section-title" style="margin-top:4px"><span>Eventos de esta semana</span><a href="#/eventos">Ver todo</a></div><ul class="hscroll" data-nodrag>${events.map((e) => eventCard(e.p))}</ul>` : ''}
    <div class="section-title"><span>En esta zona</span></div>
    ${list.length ? html`<ul class="plist">${list.map((r) => placeCard(r.p, { fav: s.favs.has(r.p.id), from }))}</ul>` : emptyState(false)}
    ${demoNote(s.places)}`;
}

export function eventsView(s) {
  const ev = s.places.filter((p) => p.kind === 'evento').map((p) => ({ p, m: minutesUntil(p) })).sort((a, b) => a.m - b.m);
  const today = ev.filter((e) => e.m < 1440), week = ev.filter((e) => e.m >= 1440 && e.m < 7 * 1440);
  return html`<div class="phead"><h2>Eventos en Sucre</h2></div>
    ${demoNote(s.places)}
    ${today.length ? html`<div class="section-title"><span>Hoy</span></div><ul class="plist">${today.map((e) => placeCard(e.p, { fav: s.favs.has(e.p.id), from: s.geo }))}</ul>` : ''}
    ${week.length ? html`<div class="section-title"><span>Esta semana</span></div><ul class="plist">${week.map((e) => placeCard(e.p, { fav: s.favs.has(e.p.id), from: s.geo }))}</ul>` : ''}
    ${!ev.length ? html`<div class="empty"><h3>Sin eventos por ahora</h3><p>¿Organizas uno? Registra tu negocio y publica tu agenda.</p><a class="btn btn--primary btn--sm" href="#/registrar">Registrar gratis</a></div>` : ''}`;
}

export function savedView(s) {
  const list = [...s.favs].map((id) => s.byId.get(id)).filter(Boolean);
  if (!list.length) return html`<div class="phead"><h2>Guardados</h2></div><div class="empty"><img src="/brand/isotipo.webp" alt="" width="120" height="120"><h3>Aún no guardas nada</h3><p>Toca el corazón en un lugar para tenerlo a mano.</p><a class="btn btn--primary btn--sm" href="#/">Explorar</a></div>`;
  return html`<div class="phead"><h2>Guardados</h2><small>${list.length}</small></div>${!s.session ? html`<div class="msg msg--info" style="margin-bottom:12px">${raw(I.info)}<span>Estos guardados viven en este dispositivo. <a href="#/perfil" style="text-decoration:underline;font-weight:600">Crea tu cuenta</a> para no perderlos.</span></div>` : ''}<ul class="plist">${list.map((p) => placeCard(p, { fav: true, from: s.geo }))}</ul>`;
}

// ── Detalle ───────────────────────────────────────────────────────────────
const profileUrl = { instagram: (h) => `https://instagram.com/${h.replace(/^@/, '')}`, facebook: (h) => `https://facebook.com/${h.replace(/^@/, '')}`, tiktok: (h) => `https://tiktok.com/@${h.replace(/^@/, '')}` };

function foldersOf(p) {
  if (p.folders?.some((f) => f.images?.length)) return p.folders.filter((f) => f.images?.length);
  if (!p.demo) return [];
  const mk = (tag, n) => Array.from({ length: n }, (_, i) => cover({ ...p, id: `${p.id}${tag}${i}` }));
  const out = [];
  if (p.menuImages) out.push({ name: 'Menú', images: mk('m', p.menuImages) });
  if (p.kind === 'negocio' && p.cat !== 'turismo') out.push({ name: 'Ambiente', images: mk('a', 1) });
  if (p.premium) out.push({ name: 'Novedades', images: mk('n', 1) });
  return out;
}

export function detailView(p, s) {
  if (!p) return html`<div class="empty"><h3>No encontramos este lugar</h3><p>Puede que ya no esté en Chalita.</p><a class="btn btn--primary btn--sm" href="#/">Volver al mapa</a></div>`;
  const fav = s.favs.has(p.id), cat = CAT[p.cat];
  const d = s.geo ? distance(s.geo, [p.lng, p.lat]) : null;
  const week = weekTable(p), folders = foldersOf(p), direct = p.premium;
  const socials = ['instagram', 'facebook', 'tiktok'].filter((k) => p.social?.[k]);
  return html`<article class="detail">
    <div class="detail__hero">
      <img src="${cover(p)}" alt="Portada de ${p.name}" width="640" height="360">
      <button class="icon-btn is-back" data-act="back" aria-label="Volver">${raw(I.back)}</button>
      <button class="icon-btn is-share" data-act="share" data-id="${p.id}" aria-label="Compartir">${raw(I.share)}</button>
      <button class="icon-btn is-fav" data-act="fav" data-id="${p.id}" aria-pressed="${String(fav)}" aria-label="${fav ? 'Quitar de guardados' : 'Guardar'}">${raw(I.heart)}</button>
      ${p.featured ? raw(`<span class="badge-crown detail__crown">${I.crown} Destacado</span>`) : ''}
    </div>
    <div class="detail__main">
      <div style="display:grid;gap:10px">
        <div class="detail__meta">${catTag(p)}<span>${p.sub}</span>${p.price ? html`<span title="Rango de precios" aria-label="Precio ${p.price} de 3">· Bs ${'●'.repeat(p.price)}<span style="opacity:.3">${'●'.repeat(3 - p.price)}</span></span>` : ''}</div>
        <h1>${p.name}</h1>
        <div class="detail__meta">${statusEl(p)}${d != null ? html`<span>· ${fmtDist(d)} · ${walkMin(d)} min a pie</span>` : ''}${p.verified ? raw(`<span class="verified">${I.shield} Verificado</span>`) : ''}</div>
      </div>
      <div class="actions">
        <button class="btn btn--primary" data-act="directions" data-id="${p.id}">${raw(I.nav)} Cómo llegar</button>
        ${direct && p.whatsapp ? html`<a class="btn btn--accent" data-act="contact" data-id="${p.id}" href="${`https://wa.me/591${p.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Hola, te vi en Chalita')}`}" target="_blank" rel="noopener">${raw(I.whatsapp)} WhatsApp</a>` : ''}
      </div>
      ${p.desc ? html`<p>${p.desc}</p>` : ''}
      <div class="kv">
        <div class="kv__row">${raw(I.clock)}<div style="flex:1"><details class="hours"><summary>${statusEl(p)}<span class="t-muted t-sm">· Ver horario</span></summary><div class="hours__tbl">${week.map((w) => html`<div class="${w.today ? 'is-today' : ''}"><span>${w.day}</span><span>${w.text}</span></div>`)}</div></details></div></div>
        <div class="kv__row">${raw(I.map)}<div><b>${p.zone}</b><div class="t-muted">${p.addr}</div></div></div>
        ${p.whatsapp && !direct ? html`<div class="kv__row">${raw(I.whatsapp)}<div><b>WhatsApp</b><div class="t-muted">${p.whatsapp}</div></div><button class="copy" data-act="copy" data-id="${p.id}" data-text="${p.whatsapp}">Copiar</button></div>` : ''}
        ${socials.map((k) => html`<div class="kv__row">${raw(I[k])}<div style="min-width:0"><b style="text-transform:capitalize">${k}</b><div class="t-muted">${p.social[k]}</div></div>${direct ? html`<a class="copy" href="${profileUrl[k](p.social[k])}" target="_blank" rel="noopener" data-act="contact" data-id="${p.id}">Abrir</a>` : ''}</div>`)}
        ${p.delivery?.length ? html`<div class="kv__row">${raw(I.store)}<div><b>También en</b><div class="t-muted">${p.delivery.join(' · ')} <span class="t-xs">(informativo)</span></div></div></div>` : ''}
        ${p.kind === 'evento' ? html`<div class="kv__row">${raw(I.calendar)}<div><b>Se repite cada ${DAY_NAMES['lun mar mie jue vie sab dom'.split(' ').indexOf(p.weekly)]?.toLowerCase() || 'semana'}</b></div></div>` : ''}
      </div>
      ${folders.length ? html`<div class="folders">${folders.map((f) => html`<div class="folder"><h4><span>${f.name}</span><span class="t-muted t-xs">${f.images.length} ${f.images.length === 1 ? 'foto' : 'fotos'}</span></h4><div class="hscroll" data-nodrag>${f.images.map((src) => html`<img src="${src}" alt="${f.name} de ${p.name}" loading="lazy" width="150" height="110">`)}</div></div>`)}</div>` : ''}
      <hr class="divider" style="margin:0">
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center">
        <button class="btn btn--ghost btn--sm" data-act="report" data-id="${p.id}">${raw(I.flag)} Reportar</button>
        <a class="t-xs t-muted" href="#/registrar" style="text-decoration:underline">¿Es tu negocio? Reclámalo gratis</a>
      </div>
    </div>
  </article>`;
}
