// Cuenta: ingresar / crear cuenta (modal), perfil, privacidad y textos legales. Carga bajo demanda.
import { html, raw, openModal, toast, $, $$, on } from '../../lib/dom.js';
import { I } from '../../lib/icons.js';
import { CATEGORIES } from '../../config/categories.js';
import { COPY } from '../../config/copy.js';
import { APP } from '../../config/brand.js';
import { auth, businesses, mode } from '../../services/backend/index.js';
import { consent } from '../../services/analytics.js';
import { themeSwitch } from '../../lib/theme.js';

const AGES = ['Menos de 18', '18–24', '25–34', '35–44', '45 o más'];
const TURNSTILE = import.meta.env.VITE_TURNSTILE_SITEKEY;

const err = (m) => `<div class="msg msg--error" role="alert">${I.alert}<span>${m}</span></div>`;

async function captcha(container) {
  if (!TURNSTILE || mode !== 'supabase') return () => undefined;
  await new Promise((res) => { if (window.turnstile) return res(); const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.onload = res; document.head.appendChild(s); });
  let token; window.turnstile.render(container, { sitekey: TURNSTILE, callback: (t) => (token = t), theme: 'light' });
  return () => token;
}

export function openAuth(ctx, tab = 'in') {
  let current = tab;
  const m = openModal(html`<div class="modal__head"><span></span><button class="icon-btn" data-close aria-label="Cerrar">${raw(I.close)}</button></div><div id="auth-body"></div>`, { label: 'Ingresar a Chalita' });
  const body = $('#auth-body', m.el);

  async function draw() {
    const signup = current === 'up';
    body.innerHTML = `
      <div class="auth-hero"><img src="/brand/isotipo.webp" alt="Chalita: la ciudad en tus manos" width="160" height="164"><h2 class="t-h3">${signup ? 'Crea tu cuenta gratis' : '¡Qué bueno verte!'}</h2><p class="t-muted t-sm">${signup ? 'Guarda tus lugares favoritos y descubre lo que más te gusta.' : 'Ingresa para guardar lugares y registrar tu negocio.'}</p></div>
      <div class="seg" role="tablist" style="margin-bottom:16px"><button role="tab" data-tab="in" aria-selected="${!signup}">Ingresar</button><button role="tab" data-tab="up" aria-selected="${signup}">Crear cuenta</button></div>
      <form class="form" id="auth-form" novalidate>
        ${signup ? `<div class="seg" role="radiogroup" aria-label="Tipo de cuenta"><button type="button" role="radio" data-role="consumer" aria-selected="true">Busco lugares</button><button type="button" role="radio" data-role="owner" aria-selected="false">Tengo un negocio</button></div>
        <div class="field"><label for="a-alias">Tu alias</label><input class="input" id="a-alias" autocomplete="nickname" maxlength="24" required><span class="hint">Así te verás en Chalita. No uses tu nombre real si no quieres.</span></div>` : ''}
        <div class="field"><label for="a-email">Correo</label><input class="input" id="a-email" type="email" autocomplete="email" inputmode="email" required></div>
        <div class="field"><label for="a-pw">Clave</label><input class="input" id="a-pw" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" minlength="8" required>${signup ? '<span class="hint">Mínimo 8 caracteres.</span>' : ''}</div>
        ${signup ? `<div class="field"><label for="a-age">Tu edad</label><select class="select" id="a-age" required><option value="">Elige un rango</option>${AGES.map((a) => `<option>${a}</option>`).join('')}</select></div>
        <div class="field"><span class="label">¿Qué te gusta? (puedes cambiarlo luego)</span><div class="catpick" id="a-cats">${CATEGORIES.map((c) => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="false"><i class="chip__dot" data-cat="${c.id}"></i>${c.name}</button>`).join('')}</div></div>
        <label class="check"><input type="checkbox" id="c-tos" required><span>Acepto los <a href="#/legal/terminos" target="_blank" style="text-decoration:underline">Términos de Servicio</a> y la <a href="#/legal/privacidad" target="_blank" style="text-decoration:underline">Política de Privacidad</a>.</span></label>
        <label class="check"><input type="checkbox" id="c-cookies" required><span>Acepto el uso de cookies necesarias para que Chalita funcione.</span></label>
        <label class="check"><input type="checkbox" id="c-analytics"><span><b>Opcional:</b> permito que mi uso del mapa cuente en estadísticas anónimas de Sucre (sin mi nombre ni correo).</span></label>` : ''}
        <div id="a-captcha"></div>
        <div id="a-err"></div>
        <button class="btn btn--primary btn--lg btn--block" type="submit" id="a-go">${signup ? 'Crear mi cuenta' : 'Ingresar'}</button>
        ${mode === 'supabase' ? `<div class="or">o</div><button class="btn btn--block" type="button" id="a-google"><span class="g-ico">${I.google}</span> Continuar con Google</button>` : `<p class="msg msg--info">${I.info}<span>Modo local: tu cuenta vive en este dispositivo mientras armamos el servidor.</span></p>`}
      </form>`;
    const getToken = await captcha($('#a-captcha', body));
    let role = 'consumer'; const cats = new Set();
    $$('[data-tab]', body).forEach((b) => b.addEventListener('click', () => { current = b.dataset.tab; draw(); }));
    $$('[data-role]', body).forEach((b) => b.addEventListener('click', () => { role = b.dataset.role === 'owner' ? 'owner' : 'consumer'; $$('[data-role]', body).forEach((x) => x.setAttribute('aria-selected', String(x === b))); }));
    $$('#a-cats [data-cat]', body).forEach((b) => b.addEventListener('click', () => { const id = b.dataset.cat; cats.has(id) ? cats.delete(id) : cats.add(id); b.setAttribute('aria-pressed', String(cats.has(id))); }));
    $('#a-google', body)?.addEventListener('click', async () => { try { await auth.signInOAuth('google'); } catch (e) { $('#a-err', body).innerHTML = err(e.message); } });
    $('#auth-form', body).addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = (id) => $(id, body)?.value.trim(), box = $('#a-err', body), go = $('#a-go', body);
      const email = v('#a-email'), password = $('#a-pw', body).value;
      if (!/^\S+@\S+\.\S+$/.test(email)) return (box.innerHTML = err('Escribe un correo válido.'));
      if (password.length < 8) return (box.innerHTML = err('La clave necesita al menos 8 caracteres.'));
      go.disabled = true; go.innerHTML = '<span class="spinner"></span>'; box.innerHTML = '';
      try {
        if (signup) {
          if (!v('#a-alias')) throw new Error('Elige un alias para tu perfil.');
          if (!v('#a-age')) throw new Error('Elige tu rango de edad.');
          if (!$('#c-tos', body).checked || !$('#c-cookies', body).checked) throw new Error('Para crear tu cuenta necesitas aceptar los términos, la privacidad y las cookies.');
          const analytics = $('#c-analytics', body).checked;
          await auth.signUp({ email, password, alias: v('#a-alias'), role: role === 'owner' ? 'owner' : 'consumer', ageRange: v('#a-age'), cats: [...cats], consents: { tos: true, privacy: true, cookies: true, analytics }, captchaToken: getToken() });
          consent.set({ ...(consent.get() || {}), necessary: true, analytics });
        } else await auth.signIn({ email, password, captchaToken: getToken() });
        m.close(); toast(signup ? '¡Bienvenido a Chalita!' : '¡Qué bueno verte de nuevo!');
        if (signup && role === 'owner') ctx.go('#/registrar');
      } catch (ex) { box.innerHTML = err(ex.message || COPY.saveError); go.disabled = false; go.textContent = signup ? 'Crear mi cuenta' : 'Ingresar'; }
    });
  }
  draw();
}

export function openConsent() {
  const c = consent.get() || {};
  const m = openModal(html`<div class="modal__head"><h3 class="t-h3">Tu privacidad</h3><button class="icon-btn" data-close aria-label="Cerrar">${raw(I.close)}</button></div>
    <div class="form"><label class="check"><input type="checkbox" checked disabled><span>Cookies necesarias (siempre activas): sesión y preferencias.</span></label>
    <label class="check"><input type="checkbox" id="p-an" ${c.analytics ? 'checked' : ''}><span>Estadísticas anónimas de uso. Usamos un código en lugar de tu nombre y guardamos el detalle máximo ${APP.retentionDays} días.</span></label>
    <button class="btn btn--primary btn--block" id="p-save">Guardar</button></div>`, { label: 'Privacidad' });
  $('#p-save', m.el).addEventListener('click', () => { consent.set({ ...c, necessary: true, analytics: $('#p-an', m.el).checked }); m.close(); toast('Listo. Guardamos tu preferencia.'); });
}

const LEGAL = {
  privacidad: ['Privacidad en cuatro capas', html`<p>En Chalita cuidamos tus datos desde el diseño. Esto es lo que hacemos, en simple:</p>
    <ol class="form" style="padding-left:0;margin-top:16px">
      <li class="card card--pad"><b>1 · Un código, no tu nombre.</b><p class="t-muted t-sm">Tu actividad se guarda con un código (por ejemplo CWE321), sin tu nombre ni tu correo.</p></li>
      <li class="card card--pad"><b>2 · Solo grupos grandes.</b><p class="t-muted t-sm">Los reportes de mercado solo muestran datos de grupos de al menos ${APP.minSegment} personas. Nunca de una sola.</p></li>
      <li class="card card--pad"><b>3 · Guardamos poco tiempo.</b><p class="t-muted t-sm">El detalle de tu actividad se conserva como máximo ${APP.retentionDays} días.</p></li>
      <li class="card card--pad"><b>4 · Después, solo totales.</b><p class="t-muted t-sm">Pasado ese plazo, el detalle se destruye y queda únicamente el total del grupo. No se puede volver atrás.</p></li></ol>
    <p class="t-muted t-sm" style="margin-top:16px">Tu ubicación solo se usa si tú la compartes, y no la vendemos ni la guardamos con tu identidad.</p>`],
  terminos: ['Términos de Servicio', html`<div class="msg msg--warn">${raw(I.alert)}<span>Borrador. El texto legal definitivo está pendiente de redacción (P-013) y debe revisarlo un abogado antes del lanzamiento.</span></div><p style="margin-top:16px">Chalita es un directorio gratuito de negocios y eventos de Sucre. No vendemos productos ni procesamos pagos entre personas y negocios.</p>`],
};

export async function view(route, ctx) {
  if (route.name === 'legal') { const [t, body] = LEGAL[route.id] || LEGAL.privacidad; return html`<div class="phead"><h2>${t}</h2></div>${body}<p style="margin-top:20px"><a class="btn btn--sm" href="#/perfil">Volver</a></p>`; }
  const s = ctx.store.get(), u = s.session;
  if (!u) return html`<div class="profile-hero"><img src="/brand/isotipo.webp" alt="Chalita: la ciudad en tus manos" width="160" height="164"><h2 class="t-h3">${COPY.welcome}</h2>
    <div style="display:grid;gap:8px;width:100%;max-width:340px"><button class="btn btn--primary btn--lg btn--block" data-act="open-auth" data-tab="up">Crear cuenta gratis</button><button class="btn btn--block" data-act="open-auth" data-tab="in">Ingresar</button></div></div>
    <div class="card card--pad" style="display:grid;gap:10px"><b class="t-h3" style="font-family:var(--font-display)">${COPY.bizInvite}</b><p class="t-muted t-sm">${COPY.bizSub}</p><a class="btn btn--accent" href="#/registrar">Registrar mi negocio</a></div>
    <div class="menu-list" style="margin-top:12px"><div class="theme-row">${raw(I.moon)}<span>Modo oscuro<small>Descansa la vista de noche</small></span>${raw(themeSwitch())}</div><button data-act="privacy-prefs">${raw(I.shield)}Mi privacidad</button><a href="#/legal/privacidad">${raw(I.info)}Cómo cuidamos tus datos</a></div>`;
  const mine = await businesses.mine().catch(() => []);
  return html`<div class="profile-hero" style="padding-bottom:8px"><span class="avatar-btn is-in" style="width:72px;height:72px;font-size:28px">${(u.alias || '?').slice(0, 1).toUpperCase()}</span><div><h2 class="t-h3">${u.alias}</h2><p class="t-muted t-sm">${u.email}</p></div>${u.role === 'admin' ? raw('<span class="pill pill--ok">Equipo Chalita</span>') : ''}</div>
    <div class="menu-list">
      <a href="#/guardados">${raw(I.heart)}Mis guardados<span class="go">${raw(I.back.replace('m15 18-6-6 6-6', 'm9 18 6-6-6-6'))}</span></a>
      <a href="#/mi-negocio">${raw(I.store)}${mine.length ? 'Mi negocio' : 'Registrar mi negocio'}<span class="go">${raw(I.back.replace('m15 18-6-6 6-6', 'm9 18 6-6-6-6'))}</span></a>
      ${u.role === 'admin' ? html`<a href="#/admin">${raw(I.shield)}Panel del equipo<span class="go">${raw(I.back.replace('m15 18-6-6 6-6', 'm9 18 6-6-6-6'))}</span></a>` : ''}
      <div class="theme-row">${raw(I.moon)}<span>Modo oscuro<small>Descansa la vista de noche</small></span>${raw(themeSwitch())}</div>
      <button data-act="privacy-prefs">${raw(I.eye)}Mi privacidad</button>
      <a href="#/legal/privacidad">${raw(I.info)}Cómo cuidamos tus datos</a>
      <button data-act="logout">${raw(I.logout)}Cerrar sesión</button>
    </div>
    <p class="t-xs t-muted" style="margin-top:16px">${mode === 'local' ? 'Modo local: datos guardados solo en este dispositivo.' : 'Conectado a Supabase.'}</p>`;
}

export const acts = {
  'open-auth': (_e, t, ctx) => openAuth(ctx, t.dataset.tab || 'in'),
  'privacy-prefs': () => openConsent(),
  async logout(_e, _t, ctx) { await auth.signOut(); toast('Cerraste sesión.'); ctx.go('#/'); },
};
