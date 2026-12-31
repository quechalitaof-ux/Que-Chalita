// Preguntas: tarjetas que se despliegan como un mapa doblado en tres pliegues. Los <details> siguen siendo nativos.
export default function faq({ gsap, ScrollTrigger, setUnfold }) {
  const list = gsap.utils.toArray('#faq details');
  // la lista entera se desdobla al llegar
  gsap.from(list, { rotationX: (i) => (i % 2 ? 100 : -100), y: (i) => -i * 46, opacity: 0, transformOrigin: (i) => (i % 2 ? '50% 100%' : '50% 0%'), duration: 1, stagger: 0.16, ease: 'back.out(1.2)', clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '#faq', start: 'top 86%', end: 'top 34%', scrub: 0.6 } });

  const N = 3, after = [document.getElementById('cierre'), document.querySelector('.footer')], live = new Map();
  setUnfold((d) => {
    live.get(d)?.();
    const opening = !d.open; if (opening) d.open = true;
    const p = d.querySelector('p'), h = p.offsetHeight, hs = h / N, box = document.createElement('div');
    box.className = 'fold'; box.setAttribute('aria-hidden', 'true'); box.style.top = `${p.offsetTop}px`; box.style.height = `${h}px`;
    const S = Array.from({ length: N }, (_, i) => { const s = document.createElement('div'), c = p.cloneNode(true); s.style.height = `${Math.ceil(hs)}px`; c.style.top = `${-i * hs}px`; s.append(c); box.append(s); return s; });
    d.append(box); p.style.opacity = 0; d.classList.toggle('is-closing', !opening);
    const base = d.offsetHeight, below = [...list.slice(list.indexOf(d) + 1), ...after], o = { a: opening ? 1 : 0 };
    const paint = () => {
      const th = o.a * 90, k = Math.cos((th * Math.PI) / 180);
      S.forEach((s, i) => {
        const up = i % 2; s.style.transformOrigin = up ? '50% 100%' : '50% 0%';
        s.style.transform = `translateY(${(up ? (i + 1) * hs * k - hs : i * hs * k).toFixed(2)}px) rotateX(${up ? th : -th}deg)`; s.style.setProperty('--shade', (o.a * (up ? 0.34 : 0.12)).toFixed(3));
      });
      const off = h * k - h; gsap.set(below, { y: off }); d.style.clipPath = `inset(-60px -60px ${(-off - 0).toFixed(1)}px -60px round 20px)`;
    };
    paint();
    const end = () => { live.delete(d); tw.kill(); box.remove(); p.style.opacity = ''; d.style.clipPath = ''; d.classList.remove('is-closing'); if (!opening) d.open = false; gsap.set(below, { clearProps: 'transform' }); ScrollTrigger.refresh(); };
    const tw = gsap.to(o, { a: opening ? 0 : 1, duration: opening ? 0.95 : 0.5, ease: opening ? 'back.out(1.15)' : 'power2.in', onUpdate: paint, onComplete: end });
    live.set(d, end);
  });
}
