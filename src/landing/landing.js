// base.css y landing.css van enlazados en index.html: la página se ve bien aunque este archivo falle
import { initTheme, themeSwitch } from '../lib/theme.js';

const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

initTheme();
document.addEventListener('touchstart', () => {}, { passive: true });   // iOS Safari: sin esto :active no se dispara al tocar
$('#nav-theme')?.insertAdjacentHTML('beforeend', themeSwitch());
$('#menu-theme')?.insertAdjacentHTML('beforeend', themeSwitch());

let lenis = null, ST = null;   // los pone motion() cuando termina de cargar GSAP

/** Llama a fn una sola vez, cuando el elemento está a punto de verse. */
function near(el, fn, rootMargin = '0px 0px -12% 0px') {
  if (!el) return;
  const io = new IntersectionObserver(([e]) => {
    // también si ya quedó arriba (recarga a media página o salto con un ancla)
    if (e.isIntersecting || e.boundingClientRect.bottom < 0) { io.disconnect(); fn(el); }
  }, { rootMargin });
  io.observe(el);
}

// ── Navegación: sombra al hacer scroll ─────────────────────────────────────
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// ── Menú a pantalla completa (celular): <dialog> nativo ────────────────────
const menu = $('#menu'), burger = $('#burger');
function closeMenu(animate = true) {
  if (!menu.open || menu.classList.contains('is-closing')) return;
  const end = () => { menu.classList.remove('is-closing'); menu.close(); };
  if (reduce || !animate) return end();
  menu.classList.add('is-closing');
  Promise.allSettled(menu.getAnimations().map((a) => a.finished)).then(end);
}
burger.addEventListener('click', () => { menu.showModal(); burger.setAttribute('aria-expanded', 'true'); lenis?.stop(); });
menu.addEventListener('close', () => { burger.setAttribute('aria-expanded', 'false'); lenis?.start(); });
menu.addEventListener('cancel', (e) => { e.preventDefault(); closeMenu(); });
menu.addEventListener('click', (e) => {
  if (e.target.closest('[data-menu-close]')) return closeMenu();
  if (e.target.closest('a[href^="#"]')) { lenis?.start(); closeMenu(); }   // el scroll arranca mientras se cierra
});
matchMedia('(min-width: 900px)').addEventListener('change', (e) => { if (e.matches) closeMenu(false); });

// Anclas: con Lenis, scroll suave; sin él, el salto normal del navegador (scroll-margin-top ya cuenta la barra)
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'), t = a && lenis && $(a.getAttribute('href'));
  if (!t || a.classList.contains('skip')) return;
  e.preventDefault(); history.pushState(null, '', a.hash); lenis.scrollTo(t, { force: true });
});

// ── Categorías: indicadores del carrusel ───────────────────────────────────
(function carousel() {
  const track = $('#cats'), items = $$('.cat', track);
  const dots = document.createElement('div');
  dots.className = 'dots'; dots.setAttribute('role', 'group'); dots.setAttribute('aria-label', 'Categorías');
  items.forEach((li) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.cat = li.dataset.cat; b.setAttribute('aria-label', $('h3', li).textContent);
    b.addEventListener('click', () => track.scrollTo({ left: li.offsetLeft - items[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' }));
    dots.append(b);
  });
  track.after(dots);
  let raf = 0;
  const sync = () => {
    raf = 0;
    const max = track.scrollWidth - track.clientWidth, x = track.scrollLeft;
    const on = max > 0 && x >= max - 4 ? items.length - 1
      : items.reduce((best, li, i) => (Math.abs(li.offsetLeft - items[0].offsetLeft - x) < Math.abs(items[best].offsetLeft - items[0].offsetLeft - x) ? i : best), 0);
    [...dots.children].forEach((b, i) => b.setAttribute('aria-current', String(i === on)));
  };
  track.addEventListener('scroll', () => { raf ||= requestAnimationFrame(sync); }, { passive: true });
  sync();
})();

// ── Preguntas: cada <details> es un sobre; al abrirlo se rompe el sello y sale la carta (animación en CSS) ──
if (!reduce) $$('.faq details').forEach((d) => {
  let t = 0;
  $('summary', d).addEventListener('click', (e) => {
    e.preventDefault(); clearTimeout(t);
    if (d.classList.contains('is-open')) { d.classList.remove('is-open'); t = setTimeout(() => { d.open = false; }, 750); }
    else { d.open = true; d.offsetWidth; d.classList.add('is-open'); }   // leer offsetWidth deja pintado el sobre cerrado antes de animar
  });
});

// ── Entradas y efectos ligados al scroll ───────────────────────────────────
if (!reduce && 'IntersectionObserver' in window) {
  root.classList.add('js');
  $$('[data-stagger]').forEach((el) => [...el.children].forEach((c, i) => c.style.setProperty('--i', i)));
  $$('[data-reveal], [data-stagger]').forEach((el) => near(el, () => el.classList.add('is-in')));

  // Las animaciones infinitas se pausan fuera de pantalla
  const live = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-off', !e.isIntersecting)));
  $$('.art, [data-live]').forEach((el) => live.observe(el));

  // GSAP + ScrollTrigger + Lenis en un chunk aparte. La portada va primero; el resto se pide cuando se acerca.
  // Las alturas de las secciones fijadas son CSS (sticky), así que cargar un efecto tarde no mueve la página.
  Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('gsap/SplitText'), import('lenis'), import('./hero.js'), import('./guide.js'), Promise.race([document.fonts.ready, new Promise((r) => { setTimeout(r, 1500); })])])
    .then(async ([{ gsap }, { ScrollTrigger }, { SplitText }, { default: Lenis }, hero, guide]) => {
      gsap.registerPlugin(ScrollTrigger, SplitText); ST = ScrollTrigger;
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      if (menu.open) lenis.stop();
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
      const fine = matchMedia('(hover: hover) and (pointer: fine)').matches, big = matchMedia('(min-width: 1000px) and (min-height: 620px)');
      const ctx = { gsap, ScrollTrigger, SplitText, lenis, fine, big };

      const G = ctx.guide = guide.default(ctx), H = hero.default(ctx);
      if (fine) import('./magnet.js').then((m) => m.default(gsap)).catch(() => {});
      // Cada efecto se carga al acercarse; si hay un rato libre antes, se prepara ya (uno por uno).
      // Iniciarlo en pleno scroll obliga a recalcular la página y da un tirón de ~0,5 s.
      const queue = [];
      const lazy = (sel, load) => {
        let p = null; const run = () => (p ||= load().then((m) => m.default(ctx)).catch((e) => console.error(e)));
        near($(sel), run, '120% 0px 160% 0px'); queue.push(run);
      };
      const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
      const warm = () => { const f = queue.shift(); if (f) idle(() => { if (lenis.isScrolling) { queue.unshift(f); setTimeout(warm, 400); } else f().then(() => setTimeout(warm, 120)); }); };
      if (root.classList.contains('intro') && !root.classList.contains('intro-done')) {
        const { default: intro } = await import('./intro.js');
        const go = !root.classList.contains('intro-done');   // pudo pulsar "Saltar" mientras cargaba
        const ok = go && await intro(ctx, H, G);
        H.enter(ok);
      } else H.enter(false);
      import('./seam.js').then((m) => m.default(ctx)).catch((e) => { console.error(e); });
      setTimeout(() => lazy('#vuelta', () => import('./vuelta.js')), 1500);   // está justo debajo de la portada: que no le robe fotogramas a su entrada
      lazy('#categorias', () => import('./cats.js'));
      lazy('#como', () => import('./steps.js'));
      lazy('#negocios', () => import('./business.js'));
      lazy('#privacidad', () => import('./privacy.js'));
      lazy('#preguntas', () => import('./faq.js'));
      lazy('#cierre', () => import('./cta.js'));
      // La primera vez que Chrome dibuja texto y fichas girados en 3D compila sombreadores y da un tirón de ~0,5 s.
      // Con la portada ya quieta se le muestran copias casi invisibles de esas piezas, y se retiran.
      const warm3d = () => {
        if (lenis.isScrolling) return setTimeout(warm3d, 500);
        const w = document.createElement('div'); w.className = 'warm3d'; w.setAttribute('aria-hidden', 'true'); w.inert = true;
        ['.compare', '.plan--gold', '.cta__title'].forEach((q) => { const c = $(q).cloneNode(true); [c, ...c.querySelectorAll('[id]')].forEach((x) => x.removeAttribute('id')); w.append(c); });
        document.body.append(w); setTimeout(() => { w.remove(); warm(); }, 1000);
      };
      setTimeout(warm3d, 2200);
    }).catch((e) => { console.error(e); root.classList.remove('js'); root.classList.add('intro-done'); });   // sin GSAP: landing normal, todo visible
}
