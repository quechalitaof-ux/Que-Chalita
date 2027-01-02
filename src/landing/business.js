// Negocios. Olas de papel que suben, casa que se construye y lleva tu letrero y planes que giran en 3D.
// Referencias: shape-overlays (ykob), ScrollBasedLayoutAnimations (Codrops, MIT).
import { streetsSVG } from './hero.js';
import { burst } from './steps.js';

export default function business({ gsap, lenis, fine }) {
  // ── Transición 3: olas en capas. Cada punto del borde tiene su propio retraso y la velocidad del scroll las agita ──
  const svg = document.getElementById('waves'), paths = [...svg.children], N = 7;
  let amp = 0, on = false;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { rootMargin: '10%' }).observe(svg);
  gsap.ticker.add((t) => {
    if (!on) return;
    const b = svg.getBoundingClientRect(), p = gsap.utils.clamp(0, 1, (innerHeight - b.top) / (b.height + innerHeight * 0.55));
    amp += (Math.min(Math.abs(lenis.velocity || 0) * 0.35, 16) - amp) * 0.08;
    paths.forEach((path, k) => {
      const base = 96 - gsap.utils.clamp(0, 1, p * 1.7 - k * 0.2) * (86 - k * 21), pts = [];
      for (let i = 0; i <= N; i++) pts.push(base + Math.sin(i * 1.15 + t * (0.7 + k * 0.17) + k * 1.9) * (5 + amp) * (1 - k * 0.12) + Math.sin(i * 2.3 - t * 0.6 + k) * 3);
      let d = `M0 ${pts[0].toFixed(2)}`;
      for (let i = 0; i < N; i++) { const x = ((i + 1) / N) * 100, c = x - 50 / N; d += `C${c.toFixed(2)} ${pts[i].toFixed(2)} ${c.toFixed(2)} ${pts[i + 1].toFixed(2)} ${x.toFixed(2)} ${pts[i + 1].toFixed(2)}`; }
      path.setAttribute('d', `${d}V101H0Z`);
    });
  });

  // ── «Arma tu letrero»: la casa se construye con el scroll y cambia con lo que escribe la persona. Nada sale del navegador:
  //    nombre y categoría quedan en sessionStorage y el registro los recibe ya escritos.
  const ficha = document.getElementById('ficha'), casa = document.getElementById('local'), q = gsap.utils.selector(casa), form = document.getElementById('taller'), input = form.querySelector('input'), chips = [...form.querySelectorAll('.chip')];
  const name = q('.l-name')[0], sign = q('.l-sign'), seal = ficha.querySelector('.fp--seal'), O = (x, y) => ({ svgOrigin: `${x} ${y}` });
  const swing = (k) => gsap.fromTo(sign, { rotation: k }, { rotation: 0, duration: 1.8, ease: 'elastic.out(1.4, .22)', overwrite: 'auto', ...O(280, 318) });
  const write = () => { name.textContent = input.value.trim() || input.placeholder; name.style.fontSize = ''; const w = name.getComputedTextLength(); if (w > 290) name.style.fontSize = `${(30 * 290) / w}px`; };
  const pick = (c) => {
    casa.dataset.cat = c; chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === c)));
    q('.l-foto').forEach((i) => i.setAttribute('href', `/brand/landing/foto-${c}.webp`)); q('.l-medal')[0].setAttribute('href', `/brand/colonial/medallon-${c}.webp`);
  };
  write(); document.fonts.ready.then(write);
  let side = 1; input.addEventListener('input', () => { write(); swing((side = -side) * 5); });
  chips.forEach((b) => b.addEventListener('click', () => { pick(b.dataset.cat); gsap.fromTo(q('.l-awn'), { scaleY: 0.1 }, { scaleY: 1, duration: 0.9, ease: 'elastic.out(1, .45)', overwrite: 'auto', transformOrigin: '50% 0%' }); gsap.fromTo(q('.l-medal'), { scaleX: -1 }, { scaleX: 1, duration: 0.7, ease: 'back.out(1.6)', overwrite: 'auto', transformOrigin: '50% 50%' }); }));
  form.addEventListener('submit', (e) => { e.preventDefault(); try { sessionStorage.setItem('chalita:letrero', JSON.stringify({ name: input.value.trim(), cat: casa.dataset.cat })); } catch { /* sin almacenamiento: el registro empieza vacío */ } location.href = form.action; });

  gsap.set(seal, { opacity: 0 });
  const stamp = (yes) => {
    if (!yes) return gsap.to(seal, { opacity: 0, scale: 1.6, duration: 0.25, overwrite: true });
    swing(4); return gsap.fromTo(seal, { opacity: 0, scale: 3.2, rotation: -50 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.34, ease: 'power4.in', overwrite: true });
  };
  const build = (st) => {
    let was = false;
    const tl = gsap.timeline({ scrollTrigger: st, onUpdate: () => { const y = tl.progress() > 0.95; if (y !== was) { was = y; stamp(y); } } });
    tl.from(q('.l-wall'), { scaleY: 0, duration: 1, ease: 'power2.out', ...O(280, 566) }, 0)
      .from(q('.l-roof'), { y: -420, rotation: -16, opacity: 0, duration: 0.9, ease: 'back.out(1.3)' }, 0.55)
      .from(q('.l-door'), { scale: 0, duration: 0.6, ease: 'back.out(1.5)', ...O(280, 566) }, 0.9)
      .from(q('.l-balc'), { scale: 0, duration: 0.6, ease: 'back.out(1.7)', transformOrigin: '50% 100%', stagger: 0.14 }, 1.1)
      .from(q('.l-win'), { scale: 0, duration: 0.6, ease: 'back.out(1.6)', transformOrigin: '50% 100%', stagger: 0.14 }, 1.3)
      .from(q('.l-medal'), { scale: 0, rotation: -260, duration: 0.8, ease: 'back.out(1.4)', transformOrigin: '50% 50%' }, 1.5)
      .from(sign, { y: -150, opacity: 0, rotation: 24, duration: 0.9, ease: 'back.out(1.5)' }, 1.75)
      .from(q('.l-awn'), { scaleY: 0, opacity: 0, duration: 0.6, ease: 'back.out(2)', transformOrigin: '50% 0%', stagger: 0.12 }, 2.1)
      .to(q('.l-leaf--a'), { scaleX: 0.16, duration: 0.7, ease: 'power2.inOut', ...O(232, 500) }, 2.5).to(q('.l-leaf--b'), { scaleX: 0.16, duration: 0.7, ease: 'power2.inOut', ...O(328, 500) }, 2.5)
      .from(q('.l-open'), { scale: 0, duration: 0.5, ease: 'back.out(2)', ...O(280, 474) }, 2.9)
      .from(q('.l-pin'), { y: -320, opacity: 0, duration: 0.8, ease: 'bounce.out' }, 3).to({}, { duration: 0.5 });
  };
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1000px) and (min-height: 620px)', () => build({ trigger: '#biz-pin', start: 'top 55%', end: 'bottom 125%', scrub: 0.7 }));
  mm.add('(max-width: 999px), (max-height: 619px)', () => build({ trigger: ficha, start: 'top 88%', end: 'top 18%', scrub: 0.6 }));

  // ── Planes: giran como naipes; la corona cae sobre el Premium ──
  const [a, b] = gsap.utils.toArray('.plan'), crown = b.querySelector('.plan__icon');
  document.querySelectorAll('.plan__st').forEach((m) => { m.innerHTML = streetsSVG(false); });
  gsap.timeline({ scrollTrigger: { trigger: '#plans', start: 'top 74%', toggleActions: 'play none none reset' } })
    .from(a, { rotationY: -165, x: -160, z: -300, opacity: 0, duration: 1.25, ease: 'back.out(1.25)' }, 0)
    .from(b, { rotationY: 200, x: 160, z: -300, opacity: 0, duration: 1.4, ease: 'back.out(1.25)' }, 0.18)
    .from([a.querySelector('.plan__pin'), crown], { y: -260, opacity: 0, duration: 0.8, ease: 'bounce.out', stagger: 0.25 }, 0.9)
    .add(() => burst(gsap, b, b.offsetWidth / 2, 110, 16, 0.7), 1.55);
  if (fine) [a, b].forEach((c) => {
    c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); gsap.to(c, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 18, rotationX: -((e.clientY - r.top) / r.height - 0.5) * 14, duration: 0.5, ease: 'power2.out' }); });
    c.addEventListener('pointerleave', () => gsap.to(c, { rotationY: 0, rotationX: 0, duration: 1, ease: 'elastic.out(1, .5)' }));
  });
}
