// Pin guía: un solo pin fijo que va de ancla en ancla ([data-guide]) según el scroll y aterriza en el botón final.
// Lee la posición viva de las anclas, así que también sirve cuando una sección está fijada o su ancla se mueve sola.
// Referencia: OneElementScroll (Codrops, MIT).
export default function guide({ gsap }) {
  const el = document.getElementById('guide'), body = el.firstElementChild;
  const at = [...document.querySelectorAll('[data-guide]')];
  const { clamp } = gsap.utils, ease = gsap.parseEase('power2.inOut');
  const hold = { k: 0, x: 0, y: 0, s: 1 };                 // k = 1: lo lleva la intro
  const api = { s0: 1 };
  let px = null, rot = 0, landed = false;
  gsap.set(el, { autoAlpha: 1 });

  function tick() {
    const H = innerHeight, W = innerWidth, f = H * 0.58;
    const r = at.map((a) => { const b = a.getBoundingClientRect(); return [b.left + b.width / 2, b.bottom]; });
    let i = 0; for (let k = 0; k < r.length; k++) if (r[k][1] <= f) i = k;
    let x, y, e = 0;
    if (i === r.length - 1) { [x, y] = r[i]; e = 1; }
    else {
      const [ax, ay] = r[i], [bx, by] = r[i + 1];
      e = ease(clamp(0, 1, ((f - ay) / Math.max(1, by - ay) - 0.25) / 0.6));
      const arc = Math.sin(Math.PI * e) * Math.min(150, W * 0.13) * (i % 2 ? 1 : -1);
      x = clamp(24, W - 24, ax + (bx - ax) * e + arc);
      if (W < 800) x += (W - 15 - x) * Math.min(1, Math.sin(Math.PI * e) * 2.6);   // en celular viaja por el borde, sin tapar el texto
      y = clamp(120, H - 24, ay + (by - ay) * e);
      if (i === 0 && e === 0) y = ay;                        // en la portada se va con el título
    }
    const last = i >= r.length - 2 && e > 0.985;
    if (last !== landed) { landed = last; dispatchEvent(new CustomEvent('chalita:land', { detail: last })); }
    let s = i === 0 ? api.s0 + (1 - api.s0) * e : 1;
    if (W < 800) s *= 1 - 0.28 * Math.min(1, Math.sin(Math.PI * e) * 2.6);
    if (hold.k) { x += (hold.x - x) * hold.k; y += (hold.y - y) * hold.k; s += (hold.s - 1) * hold.k; }
    const v = px === null ? 0 : x - px; px = x;
    rot += (clamp(-38, 38, v * 2.4) - rot) * 0.14;
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
  }
  gsap.ticker.add(tick);
  return Object.assign(api, { hold, body, hop: () => gsap.fromTo(body, { scaleY: 0.6, scaleX: 1.35 }, { scaleY: 1, scaleX: 1, duration: 0.9, ease: 'elastic.out(1.1, .35)' }) });
}
