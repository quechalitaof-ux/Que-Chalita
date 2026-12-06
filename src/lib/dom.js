// Utilidades DOM mínimas. `html` escapa todo por defecto (anti-XSS) salvo `raw()`.
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => MAP[c]);
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Raw(s);
const part = (v) => (v instanceof Raw ? v.s : Array.isArray(v) ? v.map(part).join('') : v === false || v == null ? '' : esc(v));
export function html(strings, ...vals) {
  let out = strings[0];
  for (let i = 0; i < vals.length; i++) out += part(vals[i]) + strings[i + 1];
  return new Raw(out);
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function render(el, content) { el.innerHTML = content instanceof Raw ? content.s : String(content); }
/** Delegación de eventos: on(root, 'click', '[data-act]', (e, target) => ...) */
export function on(root, type, selector, handler, opts) {
  root.addEventListener(type, (e) => {
    const t = e.target.closest?.(selector);
    if (t && root.contains(t)) handler(e, t);
  }, opts);
}
export const raf = () => new Promise((r) => requestAnimationFrame(r));
export const debounce = (fn, ms = 120) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
export const throttleRaf = (fn) => { let q = false; return (...a) => { if (q) return; q = true; requestAnimationFrame(() => { q = false; fn(...a); }); }; };

let toastBox;
export function toast(msg, ms = 3200) {
  toastBox ||= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toasts', role: 'status', ariaLive: 'polite' }));
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; toastBox.appendChild(el);
  setTimeout(() => { el.classList.add('is-out'); setTimeout(() => el.remove(), 250); }, ms);
}

/** Modal accesible con foco atrapado. Devuelve {el, close}. */
export function openModal(contentHtml, { onClose, label = 'Diálogo' } = {}) {
  const prev = document.activeElement;
  const root = document.createElement('div');
  root.className = 'modal'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', label);
  root.innerHTML = `<div class="modal__box">${contentHtml instanceof Raw ? contentHtml.s : contentHtml}</div>`;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('is-open'));
  const box = root.firstElementChild;
  const focusables = () => $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])', box);
  const close = () => {
    root.classList.remove('is-open'); document.removeEventListener('keydown', key);
    setTimeout(() => { root.remove(); prev?.focus?.(); onClose?.(); }, 260);
  };
  const key = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { const f = focusables(); if (!f.length) return; const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  };
  document.addEventListener('keydown', key);
  root.addEventListener('pointerdown', (e) => { if (e.target === root) close(); });
  on(root, 'click', '[data-close]', close);
  setTimeout(() => (focusables().find((x) => x.matches('input,select,textarea')) || focusables()[0])?.focus(), 60);
  return { el: box, root, close };
}
