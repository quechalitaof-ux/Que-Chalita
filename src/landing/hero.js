// Portada: título letra a letra que se redibuja a trazo, mapa real en capas 3D con una lupa que deja ver Sucre desde
// el aire, y buscador que se expande. Referencias: LetterInteractions "Redraw" (Codrops) y Discover Button.
import { VIEW, WIDE, THIN, ROUTE } from './streets.js';
import { CATEGORIES } from '../config/categories.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const streetsSVG = (route = true) => `<path class="st-thin" d="${THIN}"/><path class="st-wide" d="${WIDE}"/>${route ? `<path class="st-route" d="${ROUTE}"/>` : ''}`;

export default function hero({ gsap, SplitText, fine, guide: pin }) {
  // ── Título ──
  const h1 = $('.t-hero'), split = new SplitText(h1, { type: 'words,chars', charsClass: 'ch' });
  const hl = $$('.hl .ch', h1), rest = split.chars.filter((c) => !hl.includes(c));
  hl.forEach((c) => c.insertAdjacentHTML('beforeend', `<svg class="ch-stroke" aria-hidden="true"><text x="0" y=".833em">${c.textContent}</text></svg>`));
  // el relleno de la letra se apaga con color transparente en un <b> propio, para que el trazo siga visible
  const fills = hl.map((c) => { const b = document.createElement('span'); b.style.display = 'inline-block'; b.append(c.firstChild); c.prepend(b); return b; });
  const strokes = hl.map((c) => $('text', c));
  const anchor = $('[data-guide="hero"]'), copy = $('.hero__copy');
  // el pin guía es el punto de la "i" de Chalita
  const place = () => { const i = hl[4].getBoundingClientRect(), b = copy.getBoundingClientRect(), em = parseFloat(getComputedStyle(h1).fontSize); anchor.style.left = `${i.left + i.width / 2 - b.left}px`; anchor.style.top = `${i.top - b.top + em * 0.255}px`; pin.s0 = (em * 0.43) / document.getElementById('guide').offsetHeight; };
  place(); addEventListener('resize', place);

  const busy = new Set();
  function redraw(i, delay = 0) {                            // la letra cae y se vuelve a dibujar
    if (busy.has(i)) return; busy.add(i);
    gsap.timeline({ delay, onComplete: () => busy.delete(i) })
      .to(fills[i], { yPercent: 90, rotate: gsap.utils.random(-50, 50), opacity: 0, duration: 0.38, ease: 'back.in(1.8)' })
      .set(fills[i], { yPercent: 0, rotate: 0 })
      .fromTo(strokes[i], { strokeDashoffset: 900, opacity: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power1.inOut' })
      .to(fills[i], { opacity: 1, duration: 0.3 }, '-=.25').to(strokes[i], { opacity: 0, duration: 0.3 }, '<');
  }
  hl.forEach((c, i) => c.addEventListener('pointerenter', () => redraw(i)));
  rest.forEach((c) => c.addEventListener('pointerenter', () => { if (!gsap.isTweening(c)) gsap.fromTo(c, { y: 0 }, { keyframes: { y: [0, -26, 0], rotate: [0, gsap.utils.random(-14, 14), 0] }, duration: 0.7, ease: 'power2.out' }); }));

  // ── Mapa: calles reales alrededor de la plaza ──
  const map = $('#art-map'), art = $('#art'), foto = $('.art__foto'), ring = $('.art__lens');
  map.setAttribute('viewBox', '520 220 560 560');
  map.innerHTML = `<path class="a-plaza" d="M722 512l72-92 98 76-76 100Z"/>${streetsSVG()}`;
  const lens = { x: 0.5, y: 0.5, r: 0 };
  let R = art.offsetWidth; addEventListener('resize', () => { R = art.offsetWidth; });
  function paint() {
    const x = lens.x * R, y = lens.y * R, r = lens.r * R, off = (foto.offsetWidth - R) / 2;
    foto.style.clipPath = `circle(${r.toFixed(1)}px at ${(x + off).toFixed(1)}px ${y.toFixed(1)}px)`;
    ring.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(r / 50).toFixed(3)})`;
    ring.style.opacity = lens.r > 0.03 && lens.r < 0.6 ? 1 : 0;
  }
  const to = { x: 0.5, y: 0.5, r: 0.17 }; let over = false, ready = false, seen = true;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(art);
  gsap.ticker.add((t, dt) => {
    if (!ready || !seen) return;
    if (!over) { to.x = 0.5 + 0.33 * Math.sin(t * 0.55); to.y = 0.5 + 0.34 * Math.sin(t * 0.83 + 1); to.r = 0.15; }   // sin cursor, la lupa pasea sola
    const k = 1 - Math.exp(-dt / (over ? 90 : 420));
    lens.x += (to.x - lens.x) * k; lens.y += (to.y - lens.y) * k; lens.r += (to.r - lens.r) * k; paint();
  });
  const aim = (e) => { const b = art.getBoundingClientRect(); over = true; to.x = (e.clientX - b.left) / b.width; to.y = (e.clientY - b.top) / b.height; to.r = 0.25; };
  art.addEventListener('pointermove', aim); art.addEventListener('pointerdown', aim);
  art.addEventListener('pointerleave', () => { over = false; });

  // ── Profundidad: tres capas que siguen al cursor ──
  if (fine) {
    const q = { rotationY: gsap.quickTo(art, 'rotationY', { duration: 0.9, ease: 'power3' }), rotationX: gsap.quickTo(art, 'rotationX', { duration: 0.9, ease: 'power3' }) };
    const layers = [['.art__manos', 16], ['.art__corona', 38], ['.art__card', 54], ['.art__pin', 28]].flatMap(([s, d]) => $$(s, art).map((el) => [el, d]));
    layers.forEach((l) => { l[2] = { x: 0, y: 0 }; });
    let mx = 0, my = 0;
    $('#portada').addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; q.rotationY(mx * 22); q.rotationX(-my * 16); }, { passive: true });
    gsap.ticker.add(() => { if (!seen) return; for (const [el, d, p] of layers) { p.x += (mx * d - p.x) * 0.07; p.y += (my * d - p.y) * 0.07; el.style.setProperty('--px', `${p.x.toFixed(2)}px`); el.style.setProperty('--py', `${p.y.toFixed(2)}px`); } });
  }
  art.addEventListener('pointerdown', () => { const c = $('.art__corona'); c.animate({ rotate: ['0deg', '-12deg', '9deg', '-4deg', '0deg'], scale: [1, 1.1, 1.04, 1.02, 1] }, { duration: 800, easing: 'ease-out' }); });

  // ── Buscador: se expande, escribe ejemplos y enciende la categoría que coincide ──
  const finder = $('#finder'), input = $('#hq'), chips = $$('.quick .chip', finder), PH = input.placeholder;
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const words = CATEGORIES.map((c) => norm([c.name, c.verb, ...c.subs].join(' ')));
  const match = () => {
    const v = norm(input.value.trim()); finder.classList.toggle('is-typing', v.length > 1);
    chips.forEach((c, i) => c.classList.toggle('is-hit', v.length > 1 && words[i].split(' ').some((w) => w.startsWith(v) || (v.length > 3 && v.startsWith(w) && w.length > 3))));
  };
  input.addEventListener('input', match);
  finder.addEventListener('focusin', () => { finder.classList.add('is-open'); input.placeholder = PH; });
  finder.addEventListener('focusout', (e) => { if (!finder.contains(e.relatedTarget)) { finder.classList.remove('is-open'); } });
  const ideas = CATEGORIES.map((c) => c.subs).flatMap((s, i) => [s[(i + 5) % s.length], s[(i + 1) % s.length]]);
  let n = 0;
  const demo = () => {
    if (!seen || document.activeElement === input || input.value) return gsap.delayedCall(2, demo);
    const w = ideas[n++ % ideas.length], o = { i: 0 };
    gsap.timeline({ onComplete: () => gsap.delayedCall(1.6, demo) })
      .to(o, { i: w.length, duration: w.length * 0.07, ease: `steps(${w.length})`, onUpdate: () => { if (document.activeElement !== input) input.placeholder = w.slice(0, Math.round(o.i)) || ' '; } })
      .to(o, { i: 0, duration: w.length * 0.03, ease: `steps(${w.length})`, delay: 1.3, onUpdate: () => { if (document.activeElement !== input) input.placeholder = w.slice(0, Math.round(o.i)) || ' '; } })
      .add(() => { input.placeholder = PH; });
  };

  /** Entrada. fromIntro: la foto ya está puesta a pantalla completa sobre el cuadro y se cierra hasta ser una lupa. */
  function enter(fromIntro) {
    h1.classList.add('is-split');
    gsap.set(rest, { transformOrigin: '50% 100%' });
    const tl = gsap.timeline()
      .from(rest, { yPercent: 130, rotationX: -95, rotate: () => gsap.utils.random(-16, 16), opacity: 0, duration: 1, ease: 'back.out(1.7)', stagger: 0.045 }, 0.05)
      .fromTo(strokes, { strokeDashoffset: 900 }, { strokeDashoffset: 0, duration: 1.15, ease: 'power1.inOut', stagger: 0.09 }, 0.35)
      .fromTo(fills, { opacity: 0 }, { opacity: 1, duration: 0.45, stagger: 0.09 }, 1.05)
      .to(strokes, { opacity: 0, duration: 0.4, stagger: 0.09 }, 1.25)
      .fromTo('#art-map .st-route', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 1);
    if (fromIntro) { lens.r = 0.9; paint(); tl.to(lens, { r: 0.17, duration: 1.3, ease: 'power3.inOut', onUpdate: paint, onComplete: () => { ready = true; } }, 0.15); }
    else tl.to(lens, { r: 0.17, duration: 1, ease: 'back.out(1.6)', onUpdate: paint, onComplete: () => { ready = true; } }, 1.1);
    gsap.delayedCall(3.5, demo);
    return tl;
  }
  return { enter, art, VIEW };
}
