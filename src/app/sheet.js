// Hoja inferior arrastrable con 3 posiciones (peek / half / full). En escritorio se desactiva (panel fijo).
export function createSheet(panel, grab, { onChange }) {
  const mq = matchMedia('(min-width: 900px)');
  const PEEK = 150;
  let state = 'peek', drag = null;
  const H = () => panel.offsetHeight;
  const offsets = () => ({ full: 0, half: Math.round(H() * .5), peek: H() - PEEK });
  const visible = () => (mq.matches ? 0 : H() - offsets()[state]);

  function set(s, animate = true) {
    state = s;
    panel.classList.toggle('is-full', mq.matches || s === 'full');
    if (mq.matches) { panel.style.removeProperty('--sheet-y'); onChange?.(s, 0); return; }
    panel.classList.toggle('is-snapping', animate);
    panel.style.setProperty('--sheet-y', offsets()[s] + 'px');
    onChange?.(s, visible());
  }
  const start = (e) => {
    if (mq.matches || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const body = panel.querySelector('.panel__body');
    const onGrab = grab.contains(e.target);
    if (state === 'full' && !onGrab) return;                 // en "full" el contenido hace scroll
    if (e.target.closest('input,textarea,select,[data-nodrag]') ) return;
    drag = { y0: e.clientY, o0: offsets()[state], t0: performance.now(), lastY: e.clientY, lastT: performance.now(), moved: false, id: e.pointerId, body };
  };
  const move = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.y0;
    if (!drag.moved && Math.abs(dy) < 6) return;
    if (!drag.moved) { drag.moved = true; panel.setPointerCapture?.(e.pointerId); panel.classList.remove('is-snapping'); }
    const o = Math.min(offsets().peek + 40, Math.max(0, drag.o0 + dy));
    panel.style.setProperty('--sheet-y', o + 'px');
    drag.v = (e.clientY - drag.lastY) / Math.max(1, performance.now() - drag.lastT); drag.lastY = e.clientY; drag.lastT = performance.now();
    onChange?.('drag', H() - o);
  };
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; if (!d.moved) return;
    const cur = parseFloat(panel.style.getPropertyValue('--sheet-y')) || 0, off = offsets();
    const order = ['full', 'half', 'peek'];
    let target = order.reduce((a, b) => (Math.abs(off[b] - cur) < Math.abs(off[a] - cur) ? b : a));
    if (Math.abs(d.v || 0) > .5) { const i = order.indexOf(state); target = order[Math.max(0, Math.min(2, i + (d.v > 0 ? 1 : -1)))]; }
    set(target);
  };
  panel.addEventListener('pointerdown', start);
  panel.addEventListener('pointermove', move);
  panel.addEventListener('pointerup', end); panel.addEventListener('pointercancel', end);
  grab.addEventListener('click', () => { if (!mq.matches) set(state === 'peek' ? 'half' : state === 'half' ? 'full' : 'half'); });
  addEventListener('resize', () => set(state, false));
  mq.addEventListener('change', () => set(state, false));
  set('peek', false);
  return { set, get state() { return state; }, visible };
}
