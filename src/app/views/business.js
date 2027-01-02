// Negocios: registro/edición gratuita (RF-001/RF-002) y panel del dueño. Carga bajo demanda.
import { html, raw, $, $$, toast, esc } from '../../lib/dom.js';
import { I } from '../../lib/icons.js';
import { CATEGORIES, CAT } from '../../config/categories.js';
import { COPY } from '../../config/copy.js';
import { businesses, mode } from '../../services/backend/index.js';
import { stats } from '../../services/analytics.js';
import { cover } from '../ui/cards.js';

const DAYS = [['lun-vie', 'Lunes a viernes'], ['lun-sab', 'Lunes a sábado'], ['lun-dom', 'Todos los días'], ['vie-dom', 'Viernes a domingo'], ['jue-sab', 'Jueves a sábado'], ['sab-dom', 'Fines de semana'], ['lun', 'Solo lunes'], ['mar', 'Solo martes'], ['mie', 'Solo miércoles'], ['jue', 'Solo jueves'], ['vie', 'Solo viernes'], ['sab', 'Solo sábado'], ['dom', 'Solo domingo']];
const DELIVERY = ['PedidosYa', 'Enkargo', 'Otro'];

async function toDataURL(file, max = 900, q = 0.72) {
  const bmp = await createImageBitmap(file); const r = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q);
}
const err = (m) => `<div class="msg msg--error" role="alert">${I.alert}<span>${m}</span></div>`;
const statusPill = (s) => ({ pending: '<span class="pill pill--pending">En revisión</span>', approved: '<span class="pill pill--ok">En el mapa</span>', rejected: '<span class="pill">No aprobado</span>' }[s] || '');

export async function view(route, ctx) {
  const u = ctx.store.get().session;
  if (!u) return html`<div class="empty"><img src="/brand/isotipo.webp" alt="" width="140" height="144"><h3>${COPY.bizInvite}</h3><p>${COPY.bizSub} Para empezar, crea tu cuenta.</p><button class="btn btn--primary" data-act="open-auth" data-tab="up">Crear cuenta gratis</button></div>`;
  if (route.name === 'dash') return dashboard(route, ctx);
  return form(null);
}

// ── Panel del dueño ─────────────────────────────────────────────────────────
async function dashboard(route, ctx) {
  const mine = await businesses.mine();
  if (route.id) { const b = mine.find((x) => x.id === route.id); return form(b); }
  if (!mine.length) return html`<div class="empty"><img src="/brand/isotipo.webp" alt="" width="140" height="144"><h3>Aún no tienes un negocio</h3><p>${COPY.bizInvite}</p><a class="btn btn--accent" href="#/registrar">Registrar mi negocio</a></div>`;
  const cards = await Promise.all(mine.map(async (b) => {
    const st = b.status === 'approved' ? await stats(b.id).catch(() => null) : null;
    return html`<div class="card card--pad" style="display:grid;gap:12px">
      <div class="listrow" style="border:0;padding:0"><img src="${cover(b)}" alt="" width="56" height="56" style="border-radius:12px;object-fit:cover"><div><h4>${b.name}</h4><span class="t-muted t-sm">${CAT[b.cat]?.name} · ${b.sub}</span></div>${raw(statusPill(b.status))}</div>
      ${b.status === 'pending' ? html`<div class="msg msg--info">${raw(I.clock)}<span>El equipo está verificando tu ubicación y tu contacto. Te avisamos cuando salgas en el mapa.</span></div>` : ''}
      ${b.status === 'approved' ? (b.premium ? html`<div class="stats"><div class="stat"><b>${st?.views ?? 0}</b><span>Visitas</span></div><div class="stat"><b>${st?.clicks ?? 0}</b><span>Contactos</span></div><div class="stat"><b>${st?.saves ?? 0}</b><span>Guardados</span></div></div>` : html`<div class="premium-note">${raw(I.chart)}<span>Con <b>Premium</b> ves cuántas personas visitan tu perfil, te contactan y te guardan, y abres tus enlaces de WhatsApp y redes.</span></div>`) : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn--sm" href="#/mi-negocio/${b.id}">${raw(I.edit)} Editar</a>${b.status === 'approved' ? html`<a class="btn btn--sm btn--ghost" href="#/n/${b.id}">Ver en el mapa</a>` : ''}${mode === 'local' && b.status === 'approved' ? html`<button class="btn btn--sm btn--accent" data-act="toggle-premium" data-id="${b.id}">${b.premium ? 'Quitar Premium (demo)' : 'Probar Premium (demo)'}</button>` : ''}</div>
    </div>`;
  }));
  return html`<div class="phead"><h2>Mi negocio</h2><a class="btn btn--sm btn--primary" href="#/registrar">${raw(I.plus)} Otro</a></div><div class="form">${cards}</div>`;
}

// ── Formulario ──────────────────────────────────────────────────────────────
let editing = null;
function form(b) {
  editing = b || null;
  // nombre y categoría elegidos en la portada («Arma tu letrero»)
  let draft = {}; if (!b) try { draft = JSON.parse(sessionStorage.getItem('chalita:letrero')) || {}; } catch { /* sin borrador */ }
  const v = b || { name: String(draft.name || '').slice(0, 60), cat: CAT[draft.cat] ? draft.cat : '', sub: '', social: {}, delivery: [], folders: [], tags: [] };
  const [dd, tt] = (v.hours || 'lun-sab 08:00-20:00').split(' '); const [from, to] = (tt || '08:00-20:00').split('-');
  const catHtml = CATEGORIES.map((c) => `<button type="button" class="chip" data-pickcat="${c.id}" aria-pressed="${v.cat === c.id}"><i class="chip__dot" data-cat="${c.id}"></i>${c.name}</button>`).join('');
  return html`<form class="form" id="bizform" novalidate>
    <div><span class="eyebrow">${b ? 'Editar' : 'Gratis'}</span><h2 style="margin-top:8px">${b ? 'Tu negocio' : COPY.bizInvite}</h2><p class="t-muted t-sm" style="margin-top:6px">${b ? 'Tus cambios se ven al instante.' : 'Llena lo básico. Un integrante del equipo verifica tu ubicación y tu contacto antes de publicarte.'}</p></div>
    <div class="field"><label for="b-name">Nombre del negocio</label><input class="input" id="b-name" maxlength="60" value="${v.name || ''}" required></div>
    <div class="field"><span class="label">¿Qué tipo de negocio es?</span><div class="catpick" id="b-cat">${raw(catHtml)}</div></div>
    <div class="field"><label for="b-sub">Tipo específico</label><select class="select" id="b-sub"></select></div>
    <div class="field"><label for="b-desc">Cuéntale a Sucre qué ofreces</label><textarea class="textarea" id="b-desc" maxlength="280">${v.desc || ''}</textarea><span class="hint">Máximo 280 caracteres.</span></div>
    <div class="field"><span class="label">Ubicación</span><button type="button" class="btn" id="b-loc">${raw(I.map)} <span id="b-loc-t">${v.lat ? 'Cambiar ubicación en el mapa' : 'Marcar en el mapa'}</span></button><span class="hint" id="b-loc-h">${v.lat ? `Marcada: ${v.lat}, ${v.lng}` : 'Mueve el mapa hasta tu puerta y confirma.'}</span></div>
    <div class="row2"><div class="field"><label for="b-zone">Zona o barrio</label><input class="input" id="b-zone" value="${v.zone || ''}" placeholder="Ej. Recoleta"></div><div class="field"><label for="b-addr">Calle / referencia</label><input class="input" id="b-addr" value="${v.addr || ''}" placeholder="Ej. Calle Dalence"></div></div>
    <div class="field"><label for="b-days">Horario</label><select class="select" id="b-days">${raw(DAYS.map(([k, n]) => `<option value="${k}" ${k === dd ? 'selected' : ''}>${n}</option>`).join(''))}</select><div class="row2" style="margin-top:8px"><input class="input" id="b-from" type="time" value="${from}" aria-label="Abre a las"><input class="input" id="b-to" type="time" value="${to}" aria-label="Cierra a las"></div></div>
    <div class="field"><label for="b-wa">WhatsApp</label><input class="input" id="b-wa" type="tel" inputmode="numeric" maxlength="12" value="${v.whatsapp || ''}" placeholder="7XXXXXXX" required><span class="hint">Verificamos que este número responda.</span></div>
    <div class="row2"><div class="field"><label for="b-ig">Instagram</label><input class="input" id="b-ig" value="${v.social?.instagram || ''}" placeholder="@tunegocio"></div><div class="field"><label for="b-fb">Facebook</label><input class="input" id="b-fb" value="${v.social?.facebook || ''}" placeholder="tunegocio"></div></div>
    <div class="field"><label for="b-tt">TikTok</label><input class="input" id="b-tt" value="${v.social?.tiktok || ''}" placeholder="@tunegocio"></div>
    <div class="field"><span class="label">¿Estás en apps de pedidos? (solo informativo)</span>${raw(DELIVERY.map((d) => `<label class="check"><input type="checkbox" name="b-del" value="${d}" ${v.delivery?.includes(d) ? 'checked' : ''}><span>${d}</span></label>`).join(''))}</div>
    <div class="field"><span class="label">Fotos</span>
      <div class="listrow"><div><b class="t-sm">Portada</b><div class="hint">La foto que se ve primero.</div></div><input type="file" accept="image/*" id="b-photo" aria-label="Foto de portada"></div>
      <div class="listrow"><div><b class="t-sm">Carpeta 1 · Menú</b><div class="hint">Hasta 3 fotos de tu carta.</div></div><input type="file" accept="image/*" multiple id="b-menu" aria-label="Fotos del menú"></div>
      <div class="listrow"><div><b class="t-sm">Carpeta 2 y 3</b><div class="hint">1 foto por carpeta, a tu gusto.</div></div><input type="file" accept="image/*" id="b-f2" aria-label="Carpeta 2"></div>
      <div class="listrow"><div></div><input type="file" accept="image/*" id="b-f3" aria-label="Carpeta 3"></div>
      <div id="b-photo-h" class="hint"></div></div>
    <div id="b-err"></div>
    <button class="btn btn--primary btn--lg btn--block" type="submit" id="b-go">${b ? 'Guardar cambios' : 'Enviar a verificación'}</button>
    ${b ? '' : html`<p class="t-xs t-muted">Es gratis y siempre lo será. Si algún día quieres más herramientas, existe Premium.</p>`}
  </form>`;
}

export function mount(root, route, ctx) {
  const f = $('#bizform', root); if (!f) return;
  const b = editing, S = { cat: b?.cat || $('[data-pickcat][aria-pressed="true"]', f)?.dataset.pickcat || '', sub: b?.sub || '', lat: b?.lat, lng: b?.lng, photo: b?.photo, folders: b?.folders?.length ? structuredClone(b.folders) : [{ name: 'Menú', images: [] }, { name: 'Carpeta 2', images: [] }, { name: 'Carpeta 3', images: [] }] };
  const fillSubs = () => { $('#b-sub', f).innerHTML = (S.cat ? CAT[S.cat].subs : []).map((s) => `<option ${s === S.sub ? 'selected' : ''}>${esc(s)}</option>`).join('') || '<option value="">Primero elige el tipo</option>'; };
  fillSubs();
  $$('[data-pickcat]', f).forEach((c) => c.addEventListener('click', () => { S.cat = c.dataset.pickcat; S.sub = ''; $$('[data-pickcat]', f).forEach((x) => x.setAttribute('aria-pressed', String(x === c))); fillSubs(); }));
  $('#b-loc', f).addEventListener('click', async () => {
    const r = await ctx.pickLocation(S.lat ? { lat: S.lat, lng: S.lng } : null);
    if (r) { S.lat = r.lat; S.lng = r.lng; $('#b-loc-h', f).textContent = `Marcada: ${r.lat}, ${r.lng}`; $('#b-loc-t', f).textContent = 'Cambiar ubicación en el mapa'; }
  });
  const note = (t) => ($('#b-photo-h', f).textContent = t);
  $('#b-photo', f).addEventListener('change', async (e) => { if (e.target.files[0]) { S.photo = await toDataURL(e.target.files[0], 900); note('Portada lista ✓'); } });
  $('#b-menu', f).addEventListener('change', async (e) => { S.folders[0].images = await Promise.all([...e.target.files].slice(0, 3).map((x) => toDataURL(x, 900, 0.68))); note('Menú listo ✓'); });
  for (const [id, i] of [['#b-f2', 1], ['#b-f3', 2]]) $(id, f).addEventListener('change', async (e) => { if (e.target.files[0]) { S.folders[i].images = [await toDataURL(e.target.files[0], 900, 0.68)]; note(`Carpeta ${i + 1} lista ✓`); } });

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = (id) => $(id, f).value.trim(), box = $('#b-err', f), go = $('#b-go', f);
    const wa = val('#b-wa').replace(/\D/g, '');
    const fail = (m) => { box.innerHTML = err(m); box.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    if (!val('#b-name')) return fail('Escribe el nombre de tu negocio.');
    if (!S.cat) return fail('Elige el tipo de negocio.');
    if (S.lat == null) return fail('Marca la ubicación de tu negocio en el mapa.');
    if (wa.length < 7) return fail('Escribe un WhatsApp válido para que podamos confirmarlo.');
    const from = val('#b-from'), to = val('#b-to'), days = val('#b-days');
    const row = {
      name: val('#b-name'), cat: S.cat, sub: $('#b-sub', f).value || CAT[S.cat].subs[0], desc: val('#b-desc'), lat: S.lat, lng: S.lng,
      zone: val('#b-zone') || 'Sucre', addr: val('#b-addr') || val('#b-zone') || 'Sucre', hours: `${days} ${from}-${to}`, whatsapp: wa,
      social: { instagram: val('#b-ig'), facebook: val('#b-fb'), tiktok: val('#b-tt') }, delivery: $$('[name="b-del"]:checked', f).map((x) => x.value),
      tags: [], price: 0, photo: S.photo, folders: S.folders, kind: S.cat === 'eventos' ? 'evento' : 'negocio', weekly: days.slice(0, 3),
    };
    go.disabled = true; go.innerHTML = '<span class="spinner"></span>';
    try {
      if (b) { await businesses.update(b.id, row); toast('Cambios guardados.'); await ctx.refreshPlaces(); }
      else { await businesses.submit(row); sessionStorage.removeItem('chalita:letrero'); toast('¡Listo! Lo enviamos a verificación.'); }
      ctx.go('#/mi-negocio');
    } catch (ex) { fail(ex.message || COPY.saveError); go.disabled = false; go.textContent = b ? 'Guardar cambios' : 'Enviar a verificación'; }
  });
}

export const acts = {
  async 'toggle-premium'(_e, t, ctx) {
    const mine = await businesses.mine(); const b = mine.find((x) => x.id === t.dataset.id); if (!b) return;
    await businesses.update(b.id, { premium: !b.premium }); await ctx.refreshPlaces(); ctx.refresh();
  },
};
