// Botón magnético: el envoltorio [data-magnet] se acerca al cursor y vuelve con rebote.
// Técnica de referencia: "Magnetic button" (K2 Motion Lab), reescrita con gsap.quickTo. El botón de papel no cambia.
const REACH = 48, PULL = 0.22, MAX = 10;

export default function magnet(gsap) {
  const items = [...document.querySelectorAll('[data-magnet]')].map((el) => ({ el, x: 0, y: 0, on: false }));
  let ev = null, raf = 0;
  const release = (m) => { if (m.on) { m.on = false; m.x = m.y = 0; gsap.to(m.el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, .4)', overwrite: true }); } };
  const clamp = gsap.utils.clamp(-MAX, MAX);
  function step() {
    raf = 0;
    for (const m of items) {
      const r = m.el.getBoundingClientRect();
      const gx = Number(gsap.getProperty(m.el, 'x')), gy = Number(gsap.getProperty(m.el, 'y'));
      const l = r.left - gx, t = r.top - gy;   // caja en reposo
      const dx = ev.clientX - (l + r.width / 2), dy = ev.clientY - (t + r.height / 2);
      if (!r.width || Math.abs(dx) > r.width / 2 + REACH || Math.abs(dy) > r.height / 2 + REACH) { release(m); continue; }
      m.on = true;
      gsap.to(m.el, { x: clamp(dx * PULL), y: clamp(dy * PULL), duration: 0.35, ease: 'power3.out', overwrite: true });
    }
  }
  addEventListener('pointermove', (e) => { ev = e; raf ||= requestAnimationFrame(step); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => items.forEach(release));
}
