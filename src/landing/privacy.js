// Privacidad: el viaje de un dato. Las mismas partículas forman tu nombre, se vuelven un código, se pierden en un grupo de 20,
// se apagan en 90 días y terminan siendo solo un total. La escena va fijada (sticky en CSS) y avanza con el scroll.
// Transición 4: un borde curvo que se dobla con la velocidad del scroll y oscurece la página (OnScrollPathAnimations, Codrops, MIT).
export default function privacy({ gsap, lenis, fine }) {
  const path = document.querySelector('#curve path'); let on = false, v = 0, vel = 0;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { rootMargin: '20%' }).observe(document.getElementById('curve'));
  gsap.ticker.add(() => {
    if (!on) return;
    const goal = gsap.utils.clamp(-150, 210, (lenis.velocity || 0) * 5.5);
    vel = (vel + (goal - v) * 0.09) * 0.84; v += vel;                      // resorte
    path.setAttribute('d', `M0 241V${(170 + v * 0.18).toFixed(1)}Q720 ${(100 - v * 1.15).toFixed(1)} 1440 ${(170 + v * 0.18).toFixed(1)}V241Z`);
  });
  gsap.fromTo('.dusk', { opacity: 0 }, { opacity: 0.82, ease: 'none', scrollTrigger: { trigger: '#privacidad', start: 'top 105%', end: 'top 30%', scrub: true } });

  const box = document.getElementById('viaje'), stage = box.firstElementChild, cv = box.querySelector('canvas'), c = cv.getContext('2d');
  const items = [...box.querySelectorAll('.capa')], list = document.getElementById('capas'), left = box.querySelector('.viaje__queda b'), first = left.textContent;
  const css = getComputedStyle(document.documentElement), tk = (n) => css.getPropertyValue(n).trim();
  const WHITE = tk('--brand-white'), GOLD = tk('--brand-gold'), HOT = tk('--burn-hot'), EMBER = tk('--burn-ember'), FONT = tk('--font-display');
  const { clamp } = gsap.utils, ss = (t) => t * t * (3 - 2 * t);
  let W = 0, H = 0, X = 0, Y = 0, S = 0, P = [], dot = 2.4;

  const sample = (draw) => {                                            // puntos dentro de un dibujo
    const t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d', { willReadFrequently: true }); x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x);
    const im = x.getImageData(0, 0, W, H).data, o = []; for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) if (im[(j * W + i) * 4 + 3] > 130) o.push([i, j]);
    for (let i = o.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [o[i], o[j]] = [o[j], o[i]]; } return o;
  };
  const word = (s, w) => sample((x) => { x.font = `900 100px ${FONT}`; x.font = `900 ${Math.min((w / x.measureText(s).width) * 100, S * 0.5)}px ${FONT}`; x.fillText(s, X, Y); });
  function build() {
    W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
    const q = Math.min(1.5, devicePixelRatio || 1), wide = W >= 900; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0);
    X = wide ? W * 0.72 : W / 2; Y = wide ? H * 0.5 : H * 0.41; S = wide ? Math.min(W * 0.44, H * 0.72) : Math.min(W * 0.8, H * 0.32); dot = wide ? 3.5 : 2.6;
    if (!wide) { const t0 = stage.getBoundingClientRect().top, a = box.querySelector('.section__head').getBoundingClientRect().bottom - t0, b = left.parentElement.getBoundingClientRect().top - t0 - 26; Y = (a + b) / 2; S = Math.min(W * 0.84, (b - a) * 0.9); }   // entre el título y el texto
    const n = wide ? 2600 : 1500, r = S / 2;
    const people = sample((x) => { for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283, k = i % 2 ? 1 : 0.64, px = X + Math.cos(a) * r * 0.92 * k, py = Y + Math.sin(a) * r * 0.92 * k, z = S * 0.034; x.beginPath(); x.arc(px, py - z * 1.1, z, 0, 7); x.fill(); x.beginPath(); x.ellipse(px, py + z * 1.5, z * 1.7, z * 1.4, 0, Math.PI, 0); x.fill(); } });
    const bars = sample((x) => [0.45, 0.72, 0.58, 1, 0.82].forEach((h, i) => x.fillRect(X - r * 0.9 + i * r * 0.38, Y + r * 0.75 - h * r * 1.45, r * 0.27, h * r * 1.45)));
    const A = word('Tu nombre', S * (wide ? 1.15 : 1.05)), B = word('K7·4F2', S);
    P = Array.from({ length: n }, (_, i) => {
      const d = i % 90, a = (d / 90) * 6.2832 - 1.5708, k = r * (0.72 + 0.24 * Math.random()), j = Math.random() * 6.283;
      return { s: [A[i % A.length], B[i % B.length], people[i % people.length], [X + Math.cos(a) * k, Y + Math.sin(a) * k], bars[i % bars.length]], d, z: Math.random(), w: j, c: Math.cos(j), n: Math.sin(j), x: 0, y: 0, ox: 0, oy: 0 };
    });
  }
  build(); document.fonts.ready.then(build); new ResizeObserver(() => { if (stage.clientWidth !== W || Math.abs(stage.clientHeight - H) > 90) build(); }).observe(stage);

  let mx = -999, my = -999, now = -1, p = 0, seen = false, days = 90;
  if (fine) { stage.addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; }, { passive: true }); stage.addEventListener('pointerleave', () => { mx = -999; }); }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(stage);
  gsap.ticker.add((t, dt) => {
    if (!seen || !P.length) return;
    const b = box.getBoundingClientRect(), goal = clamp(0, 1, -b.top / Math.max(1, b.height - H)); p += (goal - p) * (1 - Math.exp(-dt / 90));
    const f = p * 4.55, i = Math.min(3, Math.floor(f)), m = f >= 4 ? 1 : clamp(0, 1, (f - i - 0.12) / 0.5), step = f < 0.3 ? 0 : Math.min(4, Math.floor(f + 0.7));
    days = Math.round(90 * (1 - clamp(0, 1, (f - 2.62) / 0.5)));
    c.clearRect(0, 0, W, H);
    const rows = (k) => (k === 0 ? WHITE : k === 2 ? WHITE : GOLD), burn = i === 3; let fill = '';
    for (const o of P) {
      const e = ss(clamp(0, 1, m * 1.6 - o.z * 0.6)), A = o.s[i], B = o.s[i + 1], g = Math.sin(e * Math.PI), amp = S * (burn ? 0.3 : 0.2);
      let x = A[0] + (B[0] - A[0]) * e + o.c * g * amp + Math.sin(t * 1.3 + o.w) * 0.9, y = A[1] + (B[1] - A[1]) * e + o.n * g * amp * 0.8 - (burn ? g * S * 0.42 * o.z : 0) + Math.cos(t * 1.1 + o.w) * 0.9;
      const dx = x + o.ox - mx, dy = y + o.oy - my, d2 = dx * dx + dy * dy;
      if (d2 < 6400) { const l = Math.sqrt(d2) || 1, k = (1 - l / 80) * 9; o.ox += (dx / l) * k; o.oy += (dy / l) * k; }       // nadie puede agarrar el dato
      o.ox *= 0.88; o.oy *= 0.88; x += o.ox; y += o.oy;
      const ring = i === 2 ? e : i === 3 ? (1 - e) * (1 - g) : 0, off = o.d >= days ? ring : 0;
      const col = burn && g > 0.25 ? (o.z > 0.5 ? HOT : EMBER) : rows(e > 0.5 ? i + 1 : i), z = dot * (1 - g * 0.3);
      if (col !== fill) c.fillStyle = fill = col;
      c.globalAlpha = 1 - off * 0.86; c.fillRect(x, y, z, z);
    }
    c.globalAlpha = 1;
    const num = i === 2 ? clamp(0, 1, (m - 0.75) * 4) : i === 3 ? clamp(0, 1, 1 - m * 5) : 0;
    if (num) { c.globalAlpha = num; c.fillStyle = WHITE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${S * 0.26}px ${FONT}`; c.fillText(days, X, Y - S * 0.03); c.font = `700 ${S * 0.055}px ${FONT}`; c.fillText(days === 1 ? 'día' : 'días', X, Y + S * 0.15); c.globalAlpha = 1; }
    list.style.setProperty('--p', clamp(0, 1, (f - 0.3) / 3.7).toFixed(3));
    if (step !== now) { now = step; items.forEach((l, k) => { l.classList.toggle('is-on', k === Math.max(0, step - 1)); l.classList.toggle('is-past', k < step - 1); }); left.textContent = step ? items[step - 1].dataset.queda : first; left.animate({ opacity: [0, 1], translate: ['0 10px', '0 0'] }, { duration: 320, easing: 'ease-out' }); }
  });
}
