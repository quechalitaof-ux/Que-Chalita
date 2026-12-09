import { html, raw } from '../../lib/dom.js';
import { I, likeHeart } from '../../lib/icons.js';
import { CAT, catColor, token } from '../../config/categories.js';
import { openStatus, fmtDist, distance } from '../../lib/geo.js';

const covers = new Map();
/** Portada de marca generada (placeholder hasta que el negocio sube su foto). Cero peticiones de red. */
export function cover(p) {
  if (p.photo) return p.photo;
  const key = p.id + p.cat; if (covers.has(key)) return covers.get(key);
  let h = 0; for (const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const c = catColor(p.cat), ink = token('--bg-inverse'), r = (n) => ((h >> n) % 100) / 100;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".78"/></linearGradient></defs><rect width="320" height="200" fill="url(#g)"/><rect width="320" height="200" fill="${ink}" opacity=".16"/><g fill="#fff" opacity=".16"><circle cx="${40 + r(2) * 240}" cy="${30 + r(5) * 60}" r="${50 + r(8) * 40}"/><circle cx="${40 + r(11) * 240}" cy="${120 + r(3) * 60}" r="${30 + r(6) * 40}"/></g><g stroke="#fff" stroke-width="10" opacity=".14" stroke-linecap="round"><path d="M-10 ${60 + r(4) * 80} L330 ${20 + r(7) * 100}"/><path d="M${60 + r(9) * 160} -10 L${100 + r(12) * 160} 210"/></g><g transform="translate(142 56)"><path d="M18 76S0 52 0 34a18 18 0 0 1 36 0C36 52 18 76 18 76Z" fill="#fff" opacity=".95"/><circle cx="18" cy="34" r="7.5" fill="${c}"/></g></svg>`;
  const u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); covers.set(key, u); return u;
}

export const catTag = (p) => html`<span class="tag"><i class="chip__dot" data-cat="${p.cat}"></i>${CAT[p.cat].name}</span>`;

export function statusEl(p) {
  const s = openStatus(p);
  return html`<span class="status ${s.unknown ? 'status--closed' : s.open ? (s.soon ? 'status--soon' : 'status--open') : 'status--closed'}">${s.label}</span>`;
}

export function placeCard(p, { fav = false, from = null } = {}) {
  const d = from ? distance(from, [p.lng, p.lat]) : null;
  return html`<li class="pcard" data-id="${p.id}">
    <a class="pcard__link" href="#/n/${p.id}" aria-label="${p.name}">
      <img class="pcard__img" src="${cover(p)}" alt="" width="92" height="92" loading="lazy" decoding="async">
      <div class="pcard__body">
        <div class="pcard__top"><h3 class="pcard__title">${p.name}</h3>${p.featured ? raw(`<span class="badge-crown" title="Destacado">${I.crown}</span>`) : ''}</div>
        <div class="pcard__meta">${catTag(p)}<span class="t-muted t-sm">${p.sub}</span></div>
        <div class="pcard__row">${statusEl(p)}${d != null ? html`<span class="t-muted t-sm">· ${fmtDist(d)}</span>` : ''}</div>
      </div>
    </a>
    <button class="icon-btn like pcard__fav" data-act="fav" data-id="${p.id}" aria-pressed="${String(fav)}" aria-label="${fav ? 'Quitar de guardados' : 'Guardar'}">${raw(likeHeart)}</button>
  </li>`;
}

export function eventCard(p) {
  return html`<li class="ecard"><a href="#/n/${p.id}" aria-label="${p.name}">
    <img src="${cover(p)}" alt="" width="240" height="140" loading="lazy" decoding="async">
    <div class="ecard__body"><span class="ecard__when">${statusEl(p)}</span><h3>${p.name}</h3><span class="t-muted t-sm">${p.zone}</span></div></a></li>`;
}

export const skeletonCards = (n = 5) => html`${Array.from({ length: n }, () => html`<li class="pcard pcard--skel"><div class="skel" style="width:92px;height:92px"></div><div style="flex:1;display:grid;gap:8px"><div class="skel" style="height:16px;width:70%"></div><div class="skel" style="height:12px;width:45%"></div><div class="skel" style="height:12px;width:55%"></div></div></li>`)}`;
