// Preguntas: los sobres llegan lanzados sobre el papel y quedan apenas torcidos. Abrir y cerrar: landing.js + CSS.
export default function faq({ gsap }) {
  gsap.from('#faq details', { x: (i) => (i % 3 - 1) * innerWidth * 0.5, y: () => gsap.utils.random(200, 420), rotation: (i) => (i % 2 ? 1 : -1) * gsap.utils.random(40, 110), opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '#faq', start: 'top 88%', toggleActions: 'play none none none' } });
}
