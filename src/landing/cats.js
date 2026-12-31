// Categorías. PC: las tarjetas llegan volando, forman un abanico y se ordenan en fila; al pasar el cursor la tarjeta crece,
// las demás se apartan y la foto de esa categoría tiñe la mesa. Celular: carrusel con el mismo tinte.
// Referencia: OnScrollLayoutFormations (Codrops, MIT).
import sweep from './sweep.js';

export default function cats(ctx) {
  const { gsap, big, fine } = ctx;
  sweep(ctx);
  const sec = document.getElementById('categorias'), track = document.getElementById('cats');
  const items = gsap.utils.toArray('.cat'), tints = gsap.utils.toArray('.tints i');
  const tint = (n) => tints.forEach((t, i) => t.classList.toggle('is-on', i === n));

  // carrusel (celular): la tarjeta activa manda
  new MutationObserver(() => {
    const n = [...sec.querySelectorAll('.dots button')].findIndex((b) => b.getAttribute('aria-current') === 'true');
    if (innerWidth < 640) { tint(n); items.forEach((c, i) => c.classList.toggle('is-now', i === n)); }
  }).observe(sec.querySelector('.dots'), { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  track.dispatchEvent(new Event('scroll'));
  if (innerWidth < 640) { tint(0); items.forEach((c, i) => c.classList.toggle('is-now', i === 0)); }

  gsap.matchMedia().add('(min-width: 1000px) and (min-height: 620px)', () => {
    const W = () => innerWidth, H = () => innerHeight, step = () => items[1].offsetLeft - items[0].offsetLeft;
    const from = [[-0.9, 0.5, -70], [-0.35, 1.1, 50], [0.1, -1.2, -35], [0.4, 1.1, -60], [0.95, 0.4, 80]];
    let row = false;
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 25%', end: 'bottom bottom', scrub: 0.7, invalidateOnRefresh: true }, onUpdate: () => { const r = tl.progress() > 0.76; if (r !== row) { row = r; if (!r) rest(); } } });
    // 1 · vuelan hasta un mazo   2 · abanico   3 · fila
    items.forEach((c, i) => {
      const k = i - 2;
      tl.fromTo(c, { x: () => from[i][0] * W(), y: () => from[i][1] * H(), z: 700, rotation: from[i][2] * 2.2, rotationY: from[i][0] * 160, rotationX: 60 },
        { x: () => -k * step() * 0.94, y: 26, z: 0, rotation: k * 3, rotationY: 0, rotationX: 0, duration: 1, ease: 'power3.out' }, i * 0.11)
        .to(c, { x: () => -k * step() * 0.3, y: Math.abs(k) ** 1.7 * 30 - 6, rotation: k * 11, scale: 0.9, duration: 0.8, ease: 'back.inOut(1.5)' }, 1.5)
        .to(c, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.85, ease: 'back.inOut(1.4)' }, 2.6 + i * 0.05);
    });
    tl.to({}, { duration: 0.9 });
    gsap.set(items, { zIndex: (i) => 5 - Math.abs(i - 2), transformOrigin: '50% 115%' });

    const links = items.map((c) => c.firstElementChild);
    function rest() { tint(-1); links.forEach((a) => gsap.to(a, { x: 0, y: 0, scale: 1, rotationY: 0, rotationX: 0, duration: 0.6, ease: 'power3.out', overwrite: true })); }
    const off = [];
    links.forEach((a, n) => {
      const on = () => {
        tint(n); if (!row) return;
        links.forEach((l, i) => gsap.to(l, { x: i === n ? 0 : Math.sign(i - n) * 16, y: i === n ? -18 : 8, scale: i === n ? 1.1 : 0.94, duration: 0.6, ease: 'back.out(1.7)', overwrite: true }));
      };
      const tilt = (e) => { if (!fine || !row) return; const b = items[n].getBoundingClientRect(); gsap.to(a, { rotationY: ((e.clientX - b.left) / b.width - 0.5) * 16, rotationX: -((e.clientY - b.top) / b.height - 0.5) * 12, transformPerspective: 900, duration: 0.5, ease: 'power2.out' }); };
      a.addEventListener('pointerenter', on); a.addEventListener('focus', on); a.addEventListener('pointermove', tilt); a.addEventListener('blur', rest);
      off.push(() => { a.removeEventListener('pointerenter', on); a.removeEventListener('focus', on); a.removeEventListener('pointermove', tilt); a.removeEventListener('blur', rest); });
    });
    track.addEventListener('pointerleave', rest); off.push(() => track.removeEventListener('pointerleave', rest));
    return () => { off.forEach((f) => f()); gsap.set(links, { clearProps: 'transform' }); };
  });
  if (!big.matches && innerWidth >= 640) gsap.from(items, { y: 80, rotation: () => gsap.utils.random(-12, 12), opacity: 0, duration: 0.9, ease: 'back.out(1.4)', stagger: 0.1, scrollTrigger: { trigger: track, start: 'top 80%' } });
}
