// Negocios. Olas de papel que suben, ficha que se arma con piezas sueltas y planes que giran en 3D.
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

  // ── Ficha: las piezas llegan sueltas y encajan ──
  const ficha = document.getElementById('ficha'), q = gsap.utils.selector(ficha);
  q('.fp--map svg')[0].innerHTML = streetsSVG(false);
  const mm = gsap.matchMedia(), far = { logo: [-1.5, -0.7, -200], name: [0.9, -0.9, 60], map: [-1.7, 0.2, -50], wa: [1.2, 0.35, 90], red: [0.3, 1.2, -140], d1: [-1.4, 0.8, 120], d2: [0.2, 1.4, -70], d3: [1.1, 0.9, 160] };
  const assemble = (st, k) => {
    const tl = gsap.timeline({ scrollTrigger: st });
    Object.entries(far).forEach(([n, [x, y, r]], i) => tl.from(q(`.fp--${n}`), { x: () => x * innerWidth * k, y: () => y * innerHeight * 0.6, rotation: r, rotationY: r * 0.8, scale: 0.5 + (i % 3) * 0.35, transformPerspective: 900, duration: 1, ease: 'power3.inOut' }, i * 0.09));
    return tl;
  };
  const seal = q('.fp--seal'); gsap.set(seal, { opacity: 0 });
  const stamp = (yes) => {
    if (!yes) return gsap.to(seal, { opacity: 0, scale: 1.6, duration: 0.25, overwrite: true });
    return gsap.timeline().fromTo(seal, { opacity: 0, scale: 3.4, rotation: -50 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.34, ease: 'power4.in', overwrite: true })
      .fromTo(ficha, { x: 0, rotation: 0 }, { keyframes: { x: [0, -7, 6, -3, 0], y: [0, 8, -3, 0], rotation: [0, -1.2, 0.8, 0] }, duration: 0.45 });
  };
  const watch = (tl) => { let was = false; tl.eventCallback('onUpdate', () => { const y = tl.progress() > 0.97; if (y !== was) { was = y; stamp(y); } }); };
  mm.add('(min-width: 1000px) and (min-height: 620px)', () => { const tl = assemble({ trigger: '#biz-pin', start: 'top 40%', end: 'bottom 118%', scrub: 0.8, invalidateOnRefresh: true }, 0.42); watch(tl); });
  mm.add('(max-width: 999px), (max-height: 619px)', () => { const tl = assemble({ trigger: ficha, start: 'top 92%', end: 'top 26%', scrub: 0.6, invalidateOnRefresh: true }, 0.8); watch(tl); });

  // ── Planes: giran como naipes; la corona cae sobre el Premium ──
  const [a, b] = gsap.utils.toArray('.plan'), crown = b.querySelector('.plan__corona');
  gsap.set(crown, { opacity: 0 });
  gsap.timeline({ scrollTrigger: { trigger: '#plans', start: 'top 74%', toggleActions: 'play none none reset' } })
    .from(a, { rotationY: -165, x: -160, z: -300, opacity: 0, duration: 1.25, ease: 'back.out(1.25)' }, 0)
    .from(b, { rotationY: 200, x: 160, z: -300, opacity: 0, duration: 1.4, ease: 'back.out(1.25)' }, 0.18)
    .fromTo(crown, { y: -innerHeight * 0.7, rotation: -90, opacity: 1 }, { y: 0, rotation: 0, duration: 0.6, ease: 'power2.in' }, 1.05)
    .to(b, { keyframes: { rotationX: [0, 9, -4, 0], y: [0, 14, -4, 0] }, duration: 0.6 }, 1.63)
    .to(crown, { keyframes: { y: [0, -42, 0, -10, 0], rotation: [0, 14, 0, -4, 0] }, duration: 0.75, ease: 'none' }, 1.65)
    .add(() => burst(gsap, b, b.offsetWidth - 70, 20, 16, 0.7), 1.65);
  if (fine) [a, b].forEach((c) => {
    c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); gsap.to(c, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 18, rotationX: -((e.clientY - r.top) / r.height - 0.5) * 14, duration: 0.5, ease: 'power2.out' }); });
    c.addEventListener('pointerleave', () => gsap.to(c, { rotationY: 0, rotationX: 0, duration: 1, ease: 'elastic.out(1, .5)' }));
  });
}
