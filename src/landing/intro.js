// Intro (~3,6 s, una vez por sesión): se dibujan las calles reales de Sucre, la ruta llega a la plaza con un contador,
// caen los 5 pines, aterriza la corona, el papel se parte y la ciudad viaja con Flip hasta la portada.
// Referencias: AnimatedImagePieces, ImageToGridTransition (Codrops) e illusionoftalha/portfolio; reescrito en GSAP 3.
import { Flip } from 'gsap/Flip';
import { WIDE, THIN, ROUTE } from './streets.js';
import { streetsSVG } from './hero.js';

// cruces de calles, en metros del mapa (horizontal y vertical)
const SPOTS = { h: [[1270, 650], [345, 330], [1120, 250], [590, 760], [545, 505]], v: [[950, 640], [620, 300], [968, 330], [690, 800], [606, 560]] };

export default function intro({ gsap, lenis }, hero, guide) {
  gsap.registerPlugin(Flip);
  const root = document.documentElement, $ = (s) => document.querySelector(s);
  const cine = $('#cine'), grid = $('.cine__grid'), map = $('.cine__map'), foto = $('.cine__foto'), num = $('.cine__num'), corona = $('.cine__corona'), skip = $('.cine__skip');
  const pins = gsap.utils.toArray('.cine__pin');
  const W = innerWidth, H = innerHeight, k = Math.max(W / 1600, H / 1000), ox = (W - 1600 * k) / 2, oy = (H - 1000 * k) / 2;
  const P = (x, y) => [ox + x * k, oy + y * k];
  lenis.stop(); scrollTo(0, 0);
  foto.src = foto.dataset.src;
  const fw = Math.max(W, H * 16 / 9), fh = fw * 9 / 16;
  gsap.set(foto, { width: fw, height: fh, left: (W - fw) / 2, top: (H - fh) / 2 });

  map.innerHTML = streetsSVG();
  const [thin, wide, route] = map.children, len = route.getTotalLength();

  // el papel, partido en fragmentos que llevan cada uno su trozo de mapa
  const css = getComputedStyle(root), col = (v) => { const i = document.createElement('i'); i.style.color = `var(${v})`; cine.append(i); const c = getComputedStyle(i).color; i.remove(); return c; };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linecap="round"><path stroke="${col('--street-thin')}" stroke-width="3" d="${THIN}"/><path stroke="${col('--street-wide')}" stroke-width="7" d="${WIDE}"/><path stroke="${col('--primary')}" stroke-width="9" stroke-linejoin="round" d="${ROUTE}"/></svg>`;
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  const C = W > H ? 9 : 5, Rw = W > H ? 6 : 8, cw = Math.ceil(W / C), ch = Math.ceil(H / Rw), frags = [];
  for (let r = 0; r < Rw; r++) for (let c = 0; c < C; c++) {
    const f = document.createElement('i');
    f.style.cssText = `left:${c * cw}px;top:${r * ch}px;width:${cw + 1}px;height:${ch + 1}px;background-position:-${c * cw}px -${r * ch}px;background-size:${W}px ${H}px`;
    grid.append(f); frags.push(f);
  }
  cine.classList.add('is-built');

  return new Promise((done) => {
    const o = { p: 0 }, [gx, gy] = P(800, 502), cs = Math.min(0.62 * Math.min(W, H), 520);
    gsap.set(corona, { width: cs, margin: 0, left: gx - cs / 2, top: gy - 58 - cs * 0.54 });   // la corona queda sobre el pin: el ícono de Chalita
    const setHead = () => { const q = route.getPointAtLength(len * o.p), [x, y] = P(q.x, q.y); guide.hold.x = x; guide.hold.y = y; num.textContent = Math.round(o.p * 100); };
    guide.hold.k = 1; guide.hold.s = 1.25; setHead();
    pins.forEach((p, i) => { const [x, y] = P(...SPOTS[W > H ? 'h' : 'v'][i]); gsap.set(p, { x: gsap.utils.clamp(30, W - 30, x), y: gsap.utils.clamp(90, H - 40, y) }); });
    gsap.set(route, { strokeDasharray: len, strokeDashoffset: len });
    gsap.set([thin, wide], { strokeDasharray: 420, strokeDashoffset: 420 });

    const finish = () => { if (ended) return; ended = true; root.classList.add('from-intro', 'intro-done'); $('.art__corona').style.visibility = ''; $('.art__corona').style.animation = 'none'; hero.art.style.animation = 'none'; cine.remove(); lenis.start(); gsap.to(guide.hold, { k: 0, duration: 0.9, ease: 'power3.inOut' }); removeEventListener('keydown', key); done(); };
    let ended = false;

    const tl = gsap.timeline({ onComplete: finish })
      .to([wide, thin], { strokeDashoffset: 0, duration: 1.25, ease: 'power2.inOut', stagger: 0.12 }, 0)
      .to(o, { p: 1, duration: 1.75, ease: 'power2.inOut', onUpdate: setHead }, 0.1)
      .to(route, { strokeDashoffset: 0, duration: 1.75, ease: 'power2.inOut' }, 0.1);
    pins.forEach((p, i) => tl.set(p, { visibility: 'visible' }, 0.75 + i * 0.13).from(p, { y: -80, duration: 0.75, ease: 'bounce.out' }, 0.75 + i * 0.13));
    // la corona cae sobre la plaza y el golpe parte el papel
    tl.set(corona, { visibility: 'visible' }, 1.62)
      .fromTo(corona, { y: -H, rotation: -28, scale: 1.25 }, { y: 0, rotation: 0, scale: 1, duration: 0.46, ease: 'power3.in' }, 1.62)
      .to(corona, { scaleX: 1.18, scaleY: 0.74, duration: 0.08, yoyo: true, repeat: 1 }, 2.08)
      .to(corona, { keyframes: { y: [0, -90, 0, -22, 0] }, duration: 0.7, ease: 'none' }, 2.24)
      .add(() => { map.style.visibility = 'hidden'; guide.hop(); }, 2.09)
      .set(frags, { backgroundImage: url }, 0)
      .set(foto, { visibility: 'visible' }, 2.05)
      .to(frags, { scale: 0.955, duration: 0.12, ease: 'power2.out', stagger: { each: 0.006, from: 'center', grid: [Rw, C] } }, 2.09)
      .to(num, { yPercent: 120, duration: 0.45, ease: 'power3.in' }, 2.05)
      .to(frags, {
        x: (i) => ((i % C) - (C - 1) / 2) * W * 0.11 + gsap.utils.random(-60, 60),
        y: (i) => (Math.floor(i / C) - (Rw - 1) / 2) * H * 0.1 + H * 0.35,
        z: () => gsap.utils.random(150, 900), rotationX: () => gsap.utils.random(-420, 420), rotationY: () => gsap.utils.random(-420, 420), rotationZ: () => gsap.utils.random(-120, 120),
        duration: 0.95, ease: 'power2.in', stagger: { amount: 0.34, from: 'center', grid: [Rw, C] },
      }, 2.24)
      .to(frags, { opacity: 0, duration: 0.3, stagger: { amount: 0.34, from: 'center', grid: [Rw, C] } }, 2.9);

    // la ciudad (y los pines y la corona) viajan a su lugar de la portada
    const go = 2.72, art = hero.art, target = art.querySelector('.art__foto'), box = () => art.getBoundingClientRect();
    tl.add(() => {
      art.style.animation = 'none';
      const b = box(), t = target.getBoundingClientRect(), f = foto.getBoundingClientRect(), z = t.width / f.width;
      // el recorte va en coordenadas de la foto grande; al encogerla queda exactamente el cuadro de la portada
      const T = (b.top - t.top) / z, L = (b.left - t.left) / z, Rr = (t.right - b.right) / z, B = (t.bottom - b.bottom) / z;
      gsap.fromTo(foto, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: `inset(${T}px ${Rr}px ${B}px ${L}px round ${28 / z}px)`, duration: 0.95, ease: 'power3.inOut' });
      // el destino está dentro de un cuadro en 3D: Flip mide un molde plano con la misma caja
      const mold = (r) => { const m = document.createElement('i'); m.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; cine.append(m); return m; };
      Flip.fit(foto, mold(t), { scale: true, duration: 0.95, ease: 'power3.inOut' });
      const co = $('.art__corona'); co.style.animation = 'none'; co.style.visibility = 'hidden';
      Flip.fit(corona, mold(co.getBoundingClientRect()), { scale: true, duration: 0.95, ease: 'power3.inOut' });
      [['.p1', 0], ['.p2', 1], ['.p3', 2], ['.p4', 3], ['.c2 .chip__dot', 4]].forEach(([s, i]) => {
        const r = $(s).getBoundingClientRect();
        gsap.to(pins[i], { x: r.left + r.width / 2, y: r.bottom, scale: i < 4 ? r.width / 46 : 0.4, duration: 0.8, delay: i * 0.05, ease: 'back.inOut(1.3)' });
      });
      gsap.to(guide.hold, { s: 1, duration: 0.9 });
    }, go).to({}, { duration: 1.02 }, go);

    const end = () => { if (ended) return; gsap.to(cine, { opacity: 0, duration: 0.25, onComplete: () => { tl.pause(); finish(); } }); };
    const key = (e) => { if (e.key === 'Escape') end(); };
    skip.addEventListener('click', end); addEventListener('keydown', key);
  });
}
