// Cierre: el mapa real de Sucre dentro de las letras, lluvia de pines que rebotan y el pin guía aterriza en el botón.
// Referencias: TextClipScroll (Codrops, MIT) e «imágenes que caen» (Made With GSAP); física propia.
import { WIDE, THIN } from './streets.js';

const PIN = '<svg viewBox="0 0 24 32"><path d="M12 31S1 19 1 11.5a11 11 0 0 1 22 0C23 19 12 31 12 31Z"/><circle cx="12" cy="11.5" r="4.2"/></svg>';
const CATS = ['gastronomia', 'entretenimiento', 'turismo', 'deporte', 'eventos'];

export default function cta({ gsap, guide }) {
  const sec = document.getElementById('cierre'), rain = document.getElementById('rain'), btn = sec.querySelector('.cta__btn');
  sec.querySelector('.w-street').innerHTML = `<g transform="translate(-230 -360) scale(.92)"><path stroke-width="8" d="${THIN}"/><path stroke-width="17" d="${WIDE}"/></g>`;
  const st = { trigger: sec, start: 'top bottom', end: 'bottom bottom', scrub: 0.5 };
  gsap.fromTo('#cta-map', { scale: 2.1, x: -160, svgOrigin: '500 125' }, { scale: 1, x: 0, ease: 'none', scrollTrigger: st });
  gsap.fromTo('.cta__title', { scale: 0.55, y: 160, rotationX: 40, transformPerspective: 900 }, { scale: 1, y: 0, rotationX: 0, ease: 'power2.out', scrollTrigger: { ...st, end: 'top 8%' } });
  gsap.fromTo('.cta__sky', { yPercent: 70 }, { yPercent: 0, ease: 'none', scrollTrigger: st });

  // Lluvia: gravedad, rebote en el suelo y en las paredes. Un grupo fijo de 46 pines que se reciclan.
  const pool = Array.from({ length: 46 }, (_, i) => { const s = document.createElement('span'); s.dataset.cat = CATS[i % 5]; s.innerHTML = PIN; s.style.visibility = 'hidden'; rain.append(s); return { s, on: false }; });
  let next = 0, on = false, W = 0, H = 0;
  const size = () => { W = sec.clientWidth; H = sec.clientHeight; }; size(); addEventListener('resize', size);
  const drop = (x, y, vx = 0, vy = 0) => { const p = pool[next++ % pool.length]; Object.assign(p, { on: true, x, y, vx: vx + gsap.utils.random(-130, 130), vy: vy - gsap.utils.random(60, 320), r: gsap.utils.random(-30, 30), vr: gsap.utils.random(-260, 260), k: gsap.utils.random(0.6, 1.25), g: 0, t: 0 }); p.s.style.visibility = 'visible'; };
  gsap.ticker.add((_, ms) => {
    if (!on) return; const dt = Math.min(ms, 34) / 1000;
    for (const p of pool) {
      if (!p.on) continue;
      p.t += dt; p.g = Math.min(1, p.g + dt * 6); p.vy += 1900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.y > H - 6 && p.vy > 0) { p.y = H - 6; p.vy *= -0.56; p.vx *= 0.8; p.vr *= 0.45; if (Math.abs(p.vy) < 90) { p.vy = 0; p.vr = 0; p.r += -p.r * 0.2; } }
      if ((p.x < 14 && p.vx < 0) || (p.x > W - 14 && p.vx > 0)) p.vx *= -0.7;
      const o = p.t > 4.2 ? Math.max(0, 1 - (p.t - 4.2) * 2) : 1; if (!o) { p.on = false; p.s.style.visibility = 'hidden'; continue; }
      p.s.style.opacity = o; p.s.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) rotate(${p.r.toFixed(1)}deg) scale(${(p.k * p.g).toFixed(3)})`;
    }
  });
  let lx = 0, ly = 0, run = 0;
  const at = (e) => { const b = sec.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  sec.addEventListener('pointermove', (e) => { const [x, y] = at(e), dx = x - lx, dy = y - ly; lx = x; ly = y; if (Math.abs(dx) + Math.abs(dy) > 300) return; run += Math.hypot(dx, dy); if (run > 95) { run = 0; drop(x, y, dx * 9, dy * 5); } }, { passive: true });
  sec.addEventListener('pointerdown', (e) => { const [x, y] = at(e); for (let i = 0; i < 9; i++) drop(x, y, gsap.utils.random(-320, 320), -260); });
  let first = true;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && e.intersectionRatio > 0.5 && first) { first = false; for (let i = 0; i < 22; i++) gsap.delayedCall(i * 0.07, () => drop(gsap.utils.random(0.05, 0.95) * W, -40)); } }, { threshold: [0, 0.55] }).observe(sec);

  addEventListener('chalita:land', (e) => {
    btn.classList.toggle('is-landed', e.detail); if (!e.detail) return;
    guide.hop(); gsap.fromTo(btn.lastElementChild, { y: 0 }, { keyframes: { y: [0, 12, -5, 0] }, duration: 0.6, ease: 'power2.out', clearProps: 'transform' });
  });
}
