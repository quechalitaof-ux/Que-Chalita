// Cómo funciona. Un celular dibujado muestra cada paso mientras el pin guía baja 1 → 2 → 3 trazando la ruta (GSAP Flip).
// PC: atado al scroll con la escena fijada. Celular: se reproduce solo al verlo y se puede tocar cada paso.
// Referencias: OneElementScroll y ScrollBasedLayoutAnimations (Codrops, MIT).
import { Flip } from 'gsap/Flip';
import { streetsSVG } from './hero.js';

const PIN = '<svg viewBox="0 0 24 32"><path d="M12 31S1 19 1 11.5a11 11 0 0 1 22 0C23 19 12 31 12 31Z"/><circle cx="12" cy="11.5" r="4.2"/></svg>';
const COLORS = ['gastronomia', 'entretenimiento', 'turismo', 'deporte', 'eventos'];

export function burst(gsap, box, x, y, n = 26, power = 1) {   // confeti de pines
  for (let i = 0; i < n; i++) {
    const c = document.createElement('span'); c.className = 'confeti'; c.dataset.cat = COLORS[i % 5]; c.innerHTML = PIN; box.append(c);
    const a = gsap.utils.random(-Math.PI * 0.95, -Math.PI * 0.05), v = gsap.utils.random(90, 260) * power, dx = Math.cos(a) * v, dy = Math.sin(a) * v;
    gsap.timeline({ onComplete: () => c.remove() })
      .fromTo(c, { x: x - 9, y: y - 24, scale: 0.2, rotation: 0 }, { x: x + dx, scale: gsap.utils.random(0.7, 1.5), rotation: gsap.utils.random(-400, 400), duration: 1.5, ease: 'power1.out' }, 0)
      .to(c, { y: y + dy, duration: 0.5, ease: 'power2.out' }, 0).to(c, { y: y + dy + 420 * power, duration: 1, ease: 'power2.in' }, 0.5)
      .to(c, { opacity: 0, duration: 0.3 }, 1.2);
  }
}

export default function steps({ gsap, ScrollTrigger, lenis }) {
  gsap.registerPlugin(Flip);
  const $ = (s) => document.querySelector(s), A = (s) => gsap.utils.toArray(s);
  const how = $('#how'), phone = $('#phone'), body = phone.firstElementChild, pin = $('.route__pin'), rail = $('.route__rail');
  const li = A('.step'), slots = A('.step__slot'), [s1, s2, s3] = A('.scr'), typed = $('.scr__typed'), ph = $('.scr__ph'), map = $('.scr__map');
  map.innerHTML = streetsSVG();
  const route = map.lastElementChild, len = route.getTotalLength();
  const WORD = 'Café';
  let arrived = false, at = -1;

  function build(vars) {
    gsap.set([s2, s3], { visibility: 'visible' });
    const R = rail.getBoundingClientRect(), rest = slots.map((s) => 100 - gsap.utils.clamp(0, 100, ((s.getBoundingClientRect().bottom - R.top) / R.height) * 100));
    const states = slots.map((s) => Flip.getState(s)), o = { n: 0 };
    const tl = gsap.timeline({ defaults: { ease: 'none' }, ...vars, onUpdate: () => {
      const t = tl.time(), k = t < 1.25 ? 0 : t < 2.6 ? 1 : 2;
      if (k !== at) { at = k; li.forEach((l, i) => l.classList.toggle('is-at', i === k)); }
      if (t > 3.42 && !arrived) { arrived = true; burst(gsap, s3, s3.offsetWidth * 0.62, s3.offsetHeight * 0.36, 28, 0.9); } else if (t < 3.2) arrived = false;
    } });
    // 1 · se escribe la búsqueda y la lista se filtra
    tl.set(ph, { opacity: 0 }, 0.12)
      .fromTo(o, { n: 0 }, { n: WORD.length, duration: 0.45, onUpdate: () => { typed.textContent = WORD.slice(0, Math.round(o.n)); } }, 0.12)
      .fromTo('.scr__cats li:first-child', { scale: 1 }, { scale: 1.35, duration: 0.2, ease: 'back.out(2)' }, 0.6)
      .to('.scr__cats li:not(:first-child)', { opacity: 0.25, scale: 0.85, duration: 0.2 }, 0.6)
      .to('.scr__list li:not([data-cat="gastronomia"])', { xPercent: (i) => (i % 2 ? 120 : -120), opacity: 0, duration: 0.25, stagger: 0.04, ease: 'power2.in' }, 0.62)
      .to('.scr__list li[data-cat="gastronomia"]', { y: (i) => (i ? -58 * 2 : -58), scale: 1.03, duration: 0.25, ease: 'back.out(1.6)' }, 0.86)
    // 2 · la ficha sube desde el resultado
      .fromTo(body, { rotationY: 16, rotationX: 5 }, { rotationY: -14, rotationX: 2, duration: 1.4, ease: 'sine.inOut' }, 0)
      .fromTo(s2, { clipPath: 'inset(38% 8% 46% 8% round 14px)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0% round 33px)', opacity: 1, duration: 0.4, ease: 'power3.inOut' }, 1.2)
      .from('.scr__foto', { scale: 1.5, duration: 0.6, ease: 'power2.out' }, 1.25)
      .from('.scr__sheet > *, .scr__sheet li', { y: 46, opacity: 0, duration: 0.24, stagger: 0.05, ease: 'power2.out' }, 1.45)
      .fromTo('.scr--2 .scr__open', { scale: 0.3 }, { scale: 1.12, duration: 0.22, ease: 'back.out(3)' }, 1.72)
    // 3 · el mapa se abre en círculo, la ruta real se dibuja y el pin llega
      .to(body, { rotationY: 12, duration: 1.5, ease: 'sine.inOut' }, 1.9)
      .fromTo(s3, { clipPath: 'circle(0% at 50% 62%)' }, { clipPath: 'circle(120% at 50% 62%)', duration: 0.42, ease: 'power2.inOut' }, 2.5)
      .fromTo(route, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.7, ease: 'power1.inOut' }, 2.72)
      .from('.scr__bar', { y: 120, duration: 0.3, ease: 'back.out(1.4)' }, 2.85)
      .fromTo('.scr__dest', { x: () => s3.offsetWidth * 0.62, y: -20 }, { y: () => s3.offsetHeight * 0.36, duration: 0.34, ease: 'bounce.out' }, 3.12)
      .to({}, { duration: 0.45 });
    // el pin guía va pegado a .route__pin, que salta de hueco en hueco
    const clip = (v) => `inset(0% -4px ${v}% -4px)`;
    tl.fromTo(rail, { clipPath: clip(rest[0]) }, { clipPath: clip(rest[1]), duration: 0.5, ease: 'power1.inOut' }, 0.95).to(rail, { clipPath: clip(rest[2]), duration: 0.5, ease: 'power1.inOut' }, 2.25)
      .add(Flip.fit(pin, states[1], { duration: 0.5, ease: 'power1.inOut' }), 0.95).add(Flip.fit(pin, states[2], { duration: 0.5, ease: 'power1.inOut' }), 2.25);
    return tl;
  }

  // encuadre del mapa del celular: la plaza queda donde aterriza el pin
  const frame = () => { const r = s3.offsetHeight / s3.offsetWidth, w = 520, h = w * r; map.setAttribute('viewBox', `${800 - w * 0.62} ${502 - h * 0.36} ${w} ${h}`); };
  frame(); addEventListener('resize', frame);

  const mm = gsap.matchMedia();
  mm.add('(min-width: 1000px) and (min-height: 620px)', () => {
    const tl = build({ scrollTrigger: { trigger: how, start: 'top 64px', end: 'bottom bottom', scrub: 0.6 } });
    const go = (e) => { const i = li.indexOf(e.currentTarget), st = tl.scrollTrigger; lenis.scrollTo(st.start + (st.end - st.start) * ([0.8, 2.05, 3.7][i] / tl.duration()), { duration: 1.4 }); };
    li.forEach((l) => l.addEventListener('click', go));
    return () => { li.forEach((l) => l.removeEventListener('click', go)); at = -1; };
  });
  mm.add('(max-width: 999px), (max-height: 619px)', () => {
    const tl = build({ paused: true, repeat: -1, repeatDelay: 1.2 }); tl.timeScale(0.5);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) tl.play(); else tl.pause(); }, { threshold: 0 }); io.observe(how);
    const go = (e) => tl.play([0, 1.2, 2.5][li.indexOf(e.currentTarget)]);
    li.forEach((l) => l.addEventListener('click', go));
    return () => { io.disconnect(); li.forEach((l) => l.removeEventListener('click', go)); at = -1; };
  });

  // Tabla: cada fila se arma celda por celda y la columna Chalita se enciende
  const rows = A('#compare [role="row"]');
  const t2 = gsap.timeline({ scrollTrigger: { trigger: '#compare', start: 'top 78%', end: 'top 22%', scrub: 0.6 } });
  t2.from('#compare', { rotationX: 42, y: 90, scale: 0.9, transformPerspective: 1200, transformOrigin: '50% 0%', duration: 1.2, ease: 'power2.out' }, 0);
  rows.forEach((r, i) => t2.from(r.children, { rotationX: -100, y: 34, opacity: 0, transformPerspective: 500, transformOrigin: '50% 0%', duration: 0.6, stagger: 0.1, ease: 'back.out(1.5)' }, 0.35 + i * 0.28));
  t2.fromTo('.compare__beam', { scaleY: 0 }, { scaleY: 1, duration: 1.8, ease: 'power1.inOut' }, 0.7);
}
