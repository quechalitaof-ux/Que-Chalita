import '../styles/base.css';
import '../styles/landing.css';
import { initTheme, themeSwitch } from '../lib/theme.js';

document.documentElement.classList.add('js');
initTheme();
document.addEventListener('touchstart', () => {}, { passive: true });   // iOS Safari: sin esto :active no se dispara al tocar
document.getElementById('nav-theme')?.insertAdjacentHTML('beforeend', themeSwitch());
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Navegación: sombra al hacer scroll + menú móvil
const nav = document.getElementById('nav'), links = document.getElementById('nav-links'), burger = document.getElementById('burger');
const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
burger?.addEventListener('click', () => { const o = links.classList.toggle('is-open'); burger.setAttribute('aria-expanded', String(o)); });
links?.addEventListener('click', (e) => { if (e.target.closest('a')) { links.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); } });

// Animaciones: GSAP + ScrollTrigger + Lenis, cargados en un chunk aparte (no bloquean el primer pintado)
if (!reduce) {
  Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]).then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    // Anclas con scroll suave
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const t = document.querySelector(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -72 }); }
    }));

    gsap.fromTo('[data-hero]', { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.09, delay: 0.05 });
    gsap.fromTo('.art', { y: 40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 1.1, ease: 'power3.out', delay: 0.2 });
    gsap.from('.art__iso', { scale: 0.9, rotate: -3, duration: 1.4, ease: 'elastic.out(1, .6)', delay: 0.45 });
    gsap.from('.art__card', { y: 24, opacity: 0, duration: 0.8, ease: 'back.out(1.6)', stagger: 0.15, delay: 0.9 });
    // Parallax sutil del arte del hero
    gsap.to('.art__iso', { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.fromTo(el, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
  }).catch(() => document.documentElement.classList.remove('js')); // sin animaciones, el contenido sigue visible
}
