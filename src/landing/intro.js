// Intro (~6 s, en cada entrada o recarga; /?intro la fuerza): el pergamino se desenrolla sobre la mesa, el centro de Sucre se
// levanta y caen los pines. Eso es un video (render de Blender, scripts/intro/): no gasta GPU ni batería. El logo oficial
// va encima en HTML, siempre nítido, y al final vuela a la barra mientras la ciudad se encoge hasta el mapa de la portada.
const HIT = 3.4;                                            // segundo en que el logo golpea la ciudad (igual que en escena.py)

export default function intro({ gsap, lenis }, hero, guide) {
  const root = document.documentElement, $ = (s) => document.querySelector(s);
  const cine = $('#cine'), win = $('.cine__win'), video = $('.cine__video'), veil = $('.cine__veil'), logo = $('.cine__logo'), word = $('.cine__word'), crown = $('.cine__crown'), red = $('.cine__red'), line = $('.cine__line'), skip = $('.cine__skip');
  const navLogo = $('.nav__logo img');
  lenis.stop(); scrollTo(0, 0); cine.classList.add('is-built');
  gsap.set(guide.body, { autoAlpha: 0 });

  return new Promise((done) => {
    let ended = false, flown = false, hit = false, moved = performance.now(), seen = -1;
    const finish = (ok) => {
      if (ended) return; ended = true; gsap.ticker.remove(watch); removeEventListener('keydown', key);
      root.classList.add('intro-done'); navLogo.style.visibility = ''; video.removeAttribute('src'); video.load(); cine.remove(); lenis.start();
      gsap.set(guide.body, { autoAlpha: 1 }); gsap.fromTo(guide.body, { y: -innerHeight * 0.5 }, { y: 0, duration: 0.9, ease: 'bounce.out' });
      done(ok);
    };

    // 1 · el logo cae como un sello; la corona, un instante después, se posa en su sitio
    function stamp() {
      hit = true;
      gsap.timeline()
        .to(veil, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
        .set([word, crown], { visibility: 'visible' }, 0)
        .fromTo(word, { scale: 3.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'power3.in' }, 0)
        .fromTo(crown, { y: -innerHeight * 0.75 }, { y: 0, duration: 0.95, ease: 'bounce.out' }, 0.3)
        .fromTo(line, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0.6);
    }
    // 2 · la ciudad se encoge hasta el cuadro del mapa y el logo vuela a la barra
    function fly() {
      flown = true; hero.art.style.animation = 'none';
      const a = hero.art.getBoundingClientRect(), n = navLogo.getBoundingClientRect(), l = logo.getBoundingClientRect(), W = innerWidth, H = innerHeight;
      const k = Math.max(a.width / W, a.height / H), iw = a.width / k, ih = a.height / k, rad = parseFloat(getComputedStyle($('.art__frame')).borderTopLeftRadius) / k;
      navLogo.style.visibility = 'hidden'; cine.classList.add('is-open');
      gsap.timeline({ onComplete: () => finish(true) })
        .to(line, { opacity: 0, duration: 0.2 }, 0).to(veil, { opacity: 0, duration: 0.5 }, 0.1)
        .fromTo(win, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: `inset(${(H - ih) / 2}px ${(W - iw) / 2}px ${(H - ih) / 2}px ${(W - iw) / 2}px round ${rad}px)`, x: a.left + a.width / 2 - W / 2, y: a.top + a.height / 2 - H / 2, scale: k, duration: 1, ease: 'power3.inOut' }, 0)
        .to(logo, { x: n.left + n.width / 2 - (l.left + l.width / 2), y: n.top + n.height / 2 - (l.top + l.height / 2), scale: n.width / l.width, duration: 1, ease: 'power3.inOut' }, 0)
        .to(red, { opacity: 1, duration: 0.3 }, 0.42).to([word, crown], { opacity: 0, duration: 0.3 }, 0.5)
        .add(() => done(true), 0.7)                          // el título empieza a entrar mientras la ciudad aterriza
        .to(win, { opacity: 0, duration: 0.35 }, 0.95);
    }
    // el video manda: el logo se sincroniza con su reloj, no con el de la página
    function watch() {
      const t = video.currentTime; if (t !== seen) { seen = t; moved = performance.now(); }
      if (!hit && t >= HIT - 0.27) stamp();
      if (!flown && (t >= 4.9 || (video.ended && hit))) fly();
      if (!flown && performance.now() - moved > (t ? 3500 : 7000)) leave();      // sin red o sin permiso para reproducir: a la portada
    }
    const leave = () => { if (!ended && !flown) { flown = true; gsap.to(cine, { opacity: 0, duration: 0.3, onComplete: () => finish(false) }); } };
    const key = (e) => { if (e.key === 'Escape') leave(); };
    skip.addEventListener('click', leave); addEventListener('keydown', key);
    video.addEventListener('error', leave); video.addEventListener('playing', () => gsap.to(video, { opacity: 1, duration: 0.4 }), { once: true });
    gsap.ticker.add(watch); video.play().catch(leave);
  });
}
