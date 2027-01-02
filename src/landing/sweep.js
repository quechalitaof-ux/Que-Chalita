// Transición 2: cinco capas, una por color de categoría, barren la pantalla y esconden el corte entre secciones.
// Referencia: LayersAnimation (Codrops, MIT).
export default function sweep({ gsap }) {
  const box = document.getElementById('sweep'), L = [...box.children];
  gsap.set(L, { skewY: (i) => (i % 2 ? 5 : -5) });
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#como', start: () => (innerWidth < 640 ? 'top 70%' : 'top 98%'), end: 'top 6%', scrub: 0.35, onToggle: () => {} }, onUpdate: () => { const p = tl.progress(); box.classList.toggle('is-on', p > 0.001 && p < 0.999); } });
  L.forEach((el, i) => {
    tl.fromTo(el, { y: () => innerHeight * 1.12 }, { y: () => -innerHeight * 1.5, duration: 0.6, ease: 'none' }, i * 0.1)
      .fromTo(el.children, { x: i % 2 ? '18vw' : '-18vw' }, { x: i % 2 ? '-18vw' : '18vw', duration: 0.6, ease: 'none' }, i * 0.1)
      .fromTo(el.firstElementChild, { rotation: -60 }, { rotation: 60, duration: 0.6, ease: 'none' }, i * 0.1);
  });
}
