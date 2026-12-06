// Panel del equipo (P-011): verificación de negocios y cola de reportes. Solo rol admin.
import { html, raw, toast } from '../../lib/dom.js';
import { I } from '../../lib/icons.js';
import { CAT } from '../../config/categories.js';
import { APP } from '../../config/brand.js';
import { businesses, reports, analytics } from '../../services/backend/index.js';
import { cover } from '../ui/cards.js';

export async function view(_route, ctx) {
  const s = ctx.store.get();
  if (s.session?.role !== 'admin') return html`<div class="empty"><h3>Solo para el equipo</h3><p>Esta sección es para verificar negocios y revisar reportes.</p><a class="btn btn--primary btn--sm" href="#/">Volver al mapa</a></div>`;
  const [pending, reps, ev] = await Promise.all([businesses.listPending(), reports.list(), analytics.allEvents().catch(() => [])]);
  const users = new Set(ev.map((e) => e.c)).size;
  return html`<div class="phead"><h2>Panel del equipo</h2></div>
    <div class="stats"><div class="stat"><b>${pending.length}</b><span>Por verificar</span></div><div class="stat"><b>${reps.length}</b><span>Reportes</span></div><div class="stat"><b>${users}</b><span>Códigos activos</span></div></div>
    <div class="msg msg--info" style="margin-top:12px">${raw(I.shield)}<span>Inteligencia de mercado: los reportes se habilitan con segmentos de al menos ${APP.minSegment} personas. Hoy: ${users} de ${APP.minSegment}.</span></div>
    <div class="section-title"><span>Negocios por verificar</span></div>
    <div class="form">${pending.length ? pending.map((b) => html`<div class="card card--pad" style="display:grid;gap:10px">
      <div class="listrow" style="border:0;padding:0"><img src="${cover(b)}" alt="" width="56" height="56" style="border-radius:12px;object-fit:cover"><div><h4>${b.name}</h4><span class="t-muted t-sm">${CAT[b.cat]?.name} · ${b.sub} · ${b.zone}</span></div></div>
      <div class="t-sm t-muted">WhatsApp: ${b.whatsapp} · ${b.lat}, ${b.lng}</div>
      <div class="t-xs"><a style="text-decoration:underline" target="_blank" rel="noopener" href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${b.lat},${b.lng}">Revisar en Street View</a></div>
      <div style="display:flex;gap:8px"><button class="btn btn--sm btn--primary" data-act="mod" data-id="${b.id}" data-s="approved">${raw(I.check)} Aprobar</button><button class="btn btn--sm" data-act="mod" data-id="${b.id}" data-s="rejected">Rechazar</button></div></div>`) : html`<p class="t-muted">No hay negocios esperando. ¡Buen trabajo!</p>`}</div>
    <div class="section-title"><span>Reportes de usuarios</span></div>
    <div class="form">${reps.length ? reps.map((r) => html`<div class="card card--pad" style="display:grid;gap:8px"><b>${ctx.store.get().byId.get(r.placeId)?.name || r.placeId}</b><span class="t-sm">${r.reason}</span>${r.note ? html`<span class="t-sm t-muted">“${r.note}”</span>` : ''}<div style="display:flex;gap:8px"><button class="btn btn--sm" data-act="rep" data-id="${r.id}" data-s="dismissed">Descartar</button><button class="btn btn--sm btn--primary" data-act="rep" data-id="${r.id}" data-s="actioned">Revisado y corregido</button></div></div>`) : html`<p class="t-muted">Sin reportes abiertos.</p>`}</div>`;
}

export const acts = {
  async mod(_e, t, ctx) { try { await businesses.moderate(t.dataset.id, t.dataset.s); toast(t.dataset.s === 'approved' ? 'Aprobado. Ya está en el mapa.' : 'Rechazado.'); await ctx.refreshPlaces(); ctx.refresh(); } catch (e) { toast(e.message); } },
  async rep(_e, t, ctx) { try { await reports.resolve(t.dataset.id, t.dataset.s); toast('Listo.'); ctx.refresh(); } catch (e) { toast(e.message); } },
};
