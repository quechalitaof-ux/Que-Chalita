// Transición 4: un borde curvo que se dobla con la velocidad del scroll y oscurece la página.
// Privacidad: capas apiladas (sticky en CSS) y una escena viva en cada una.
// Referencias: OnScrollPathAnimations (Codrops, MIT) y Stack Scroll Reveal.
const PERSON = '<svg viewBox="0 0 22 26"><circle cx="11" cy="6" r="6"/><path d="M0 26c0-8 4-12 11-12s11 4 11 12Z"/></svg>';

export default function privacy({ gsap, lenis }) {
  const path = document.querySelector('#curve path'); let on = false, v = 0, vel = 0;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { rootMargin: '20%' }).observe(document.getElementById('curve'));
  gsap.ticker.add(() => {
    if (!on) return;
    const goal = gsap.utils.clamp(-150, 210, (lenis.velocity || 0) * 5.5);
    vel = (vel + (goal - v) * 0.09) * 0.84; v += vel;                      // resorte
    path.setAttribute('d', `M0 241V${(170 + v * 0.18).toFixed(1)}Q720 ${(100 - v * 1.15).toFixed(1)} 1440 ${(170 + v * 0.18).toFixed(1)}V241Z`);
  });
  gsap.fromTo('.dusk', { opacity: 0 }, { opacity: 0.82, ease: 'none', scrollTrigger: { trigger: '#privacidad', start: 'top 105%', end: 'top 30%', scrub: true } });

  const items = gsap.utils.toArray('#layers > li'), last = items.length - 1;
  gsap.matchMedia().add('(min-width: 900px) and (min-height: 600px)', () => {
    const step = () => items[0].offsetHeight + parseFloat(getComputedStyle(items[1]).marginTop), top = () => parseFloat(getComputedStyle(items[0]).top);
    items.slice(0, last).forEach((li, i) => gsap.to(li.firstElementChild, { scale: 1 - (last - i) * 0.04, ease: 'none', scrollTrigger: { trigger: '#layers', start: () => `top+=${(i + 0.35) * step()} ${top()}`, end: () => `top+=${last * step()} ${top()}`, scrub: true, invalidateOnRefresh: true } }));
    gsap.from(items.map((l) => l.firstElementChild), { rotationX: -50, y: 160, transformPerspective: 1200, duration: 1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '#layers', start: 'top 85%' } });
  });

  // 1 · el nombre se convierte en código
  const box = document.querySelector('.viz--code'), txt = box.firstElementChild, A = 'Tu nombre', B = '7F3A-92C1', G = '0123456789ABCDEF#%&/';
  const code = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.4, yoyo: true }), o = { p: 0 };
  code.to(o, { p: 1, duration: 1.5, delay: 0.7, ease: 'none', onUpdate: () => {
    let s = ''; for (let i = 0; i < 9; i++) { const k = o.p * 1.5 - i * 0.06; s += k < 0.12 ? A[i] : k > 0.85 ? B[i] : G[(Math.random() * G.length) | 0]; }
    txt.textContent = s; box.classList.toggle('is-code', o.p > 0.4);
  } });

  // 2 · una persona se vuelve un grupo de 20
  const g = document.querySelector('.viz--group'), num = g.firstElementChild, n = { v: 1 };
  const ppl = Array.from({ length: 20 }, () => { const i = document.createElement('i'); i.innerHTML = PERSON; g.append(i); return i; });
  const group = gsap.timeline({ paused: true })
    .fromTo(ppl, { x: (i) => (i ? gsap.utils.random(-420, 420) : 0), y: (i) => (i ? gsap.utils.random(-160, 160) : 0), scale: (i) => (i ? 0.4 : 1.8), opacity: (i) => (i ? 0 : 1) },
      { x: (i) => Math.cos((i / 20) * 6.283) * (i % 2 ? 132 : 100), y: (i) => Math.sin((i / 20) * 6.283) * (i % 2 ? 68 : 50), scale: 1, opacity: 1, duration: 1.3, ease: 'back.out(1.3)', stagger: 0.035 }, 0.5)
    .fromTo(num, { scale: 0 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, .5)' }, 0.9)
    .to(n, { v: 20, duration: 1.3, ease: 'power2.out', onUpdate: () => { num.textContent = Math.round(n.v); } }, 0.7)
    .to(ppl, { rotation: () => gsap.utils.random(-14, 14), duration: 0.5, yoyo: true, repeat: 7, ease: 'sine.inOut', stagger: { each: 0.04, from: 'random' } }, 2);

  // 3 · 90 días: se llena el plazo y se vacía
  const ring = document.querySelector('.viz--days circle + circle'), dn = document.querySelector('.viz--days b'), d = { v: 0 };
  const paint = () => { dn.textContent = Math.round(d.v); let s = ''; const k = Math.round(d.v); for (let i = 0; i < k; i++) s += '.55 .45 '; ring.setAttribute('stroke-dasharray', `${s}0 200`); ring.style.strokeDasharray = `${s}0 200`; };
  const days = gsap.timeline({ paused: true }).fromTo(d, { v: 0 }, { v: 90, duration: 1.7, ease: 'power2.inOut', onUpdate: paint }, 0.3).fromTo('.viz--days p', { scale: 0.6 }, { scale: 1, duration: 1.7, ease: 'elastic.out(1, .4)' }, 0.4);

  // 4 · el detalle se desintegra en partículas y queda solo el total
  const cv = document.querySelector('.viz--total canvas'), c2 = cv.getContext('2d'), T = { p: 0 }; let P = [], W = 0, H = 0;
  const cssv = getComputedStyle(document.documentElement), col = ['--cat-gastronomia', '--cat-entretenimiento', '--cat-turismo', '--cat-deporte', '--brand-gold'].map((k) => cssv.getPropertyValue(k).trim());
  function seed() {
    W = cv.clientWidth; H = cv.clientHeight; if (!W) return; const q = Math.min(2, devicePixelRatio); cv.width = W * q; cv.height = H * q; c2.setTransform(q, 0, 0, q, 0, 0);
    const t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d', { willReadFrequently: true }); x.font = `900 ${Math.min(H * 0.5, W * 0.2)}px "Montserrat Variable", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Total', W / 2, H / 2);
    const im = x.getImageData(0, 0, W, H).data, to = []; for (let j = 0; j < H; j += 4) for (let i = 0; i < W; i += 4) if (im[(j * W + i) * 4 + 3] > 120) to.push([i, j]);
    const rows = 6, src = []; for (let r = 0; r < rows; r++) { const len = W * (0.45 + 0.35 * ((r * 37) % 10) / 10); for (let i = 24; i < len; i += 5) for (let k = 0; k < 2; k++) src.push([i, H * 0.13 + (r * H * 0.76) / (rows - 1) + k * 5, r]); }
    P = to.map((e, i) => { const s = src[(i * 7) % src.length]; return { a: s, b: e, c: col[s[2] % 5], z: Math.random(), w: Math.random() * 6.28 }; });
  }
  function draw() {
    c2.clearRect(0, 0, W, H);
    for (const k of P) {
      const t = gsap.utils.clamp(0, 1, T.p * 1.7 - (k.a[0] / W) * 0.45 - k.z * 0.25), e = t * t * (3 - 2 * t), m = Math.sin(e * Math.PI);
      const x = k.a[0] + (k.b[0] - k.a[0]) * e + Math.cos(k.w) * m * 90, y = k.a[1] + (k.b[1] - k.a[1]) * e + Math.sin(k.w) * m * 60 - m * 26;
      c2.fillStyle = e > 0.98 ? col[4] : k.c; const s = 3.1 - m * 1.2; c2.fillRect(x, y, s, s);
    }
  }
  seed(); draw();
  new ResizeObserver(() => { seed(); draw(); }).observe(cv);
  const total = gsap.timeline({ paused: true }).fromTo(T, { p: 0 }, { p: 1, duration: 2.4, ease: 'none', onUpdate: draw }, 0.6);

  const tls = [code, group, days, total];
  const io = new IntersectionObserver((es) => es.forEach((e) => { const t = tls[items.indexOf(e.target)]; if (e.isIntersecting) t.restart(true); else t.pause(); }), { threshold: 0.55 });
  items.forEach((l) => io.observe(l));
}
