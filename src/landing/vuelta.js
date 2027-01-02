// «Todo Sucre, en una vuelta»: un anillo de arcos con fotos que gira con el scroll, con el mapa del centro en el piso.
// La cámara lo mira de frente, desde arriba, desde adentro y a ras de suelo; cada categoría tiene su tramo.
// Idea: "Cinematic 3D Scroll" (Codrops). Código propio en WebGL 2, sin librerías 3D; 15 fotos en una sola imagen (scripts/carrusel.py).
import { WIDE, THIN, ROUTE } from './streets.js';

const N = 15, STEP = 360 / N, R = 2.6, CW = 0.98, CH = 1.5, D = Math.PI / 180;
// progreso | cámara x y z | mira x y z | giro del anillo (grados) | desde qué ángulo se mira (para saber qué foto está al frente)
const KEYS = [
  [0.00, 0, 1.0, 9.2, 0, 0.0, 0, 70, 0], [0.12, 0, 0.9, 8.0, 0, 0, 0, 18, 0],
  [0.19, 0, 0.35, 6.5, 0, 0, 0, -6, 0], [0.29, 0, 0.4, 6.2, 0, 0, 0, -42, 0],                      // gastronomía: de frente
  [0.35, 0, 4.3, 5.4, 0, 0.35, -0.5, -258, 180], [0.45, 0, 4.1, 4.5, 0, 0.35, -0.7, -294, 180],      // entretenimiento: desde arriba, se ve el mapa
  [0.51, 0, 0.15, 0.9, 0, 0.0, -2, -328, 180], [0.61, 0, 0.0, 0.7, 0, 0.0, -2, -368, 180],         // turismo: adentro del patio
  [0.64, -1.8, 2.3, 2.1, 0, 0, -0.6, -480, 90],
  [0.675, -4.1, -0.3, 4.1, -0.4, 0.28, 0, -624, -45], [0.77, -3.9, -0.35, 4.2, -0.4, 0.28, 0, -666, -45],   // deporte: a ras del suelo
  [0.835, 0, 0.5, 6.7, 0, 0, 0, -1010, 0], [0.92, 0, 0.55, 6.3, 0, 0, 0, -1052, 0],                // eventos: de frente, tras una vuelta entera
  [1.00, 0, 1.3, 8.5, 0, 0.3, 0, -1200, 0],
];
const CUTS = [0.15, 0.32, 0.48, 0.645, 0.8];            // dónde empieza cada categoría

// interpolación monótona (sin rebotes) de todos los canales
const SL = KEYS.map((k, i) => k.map((v, c) => {
  if (!c || !i || i === KEYS.length - 1) return 0;
  const a = (v - KEYS[i - 1][c]) / (k[0] - KEYS[i - 1][0]), b = (KEYS[i + 1][c] - v) / (KEYS[i + 1][0] - k[0]);
  return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
}));
function at(p) {
  let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const A = KEYS[i], B = KEYS[i + 1], h = B[0] - A[0], s = (p - A[0]) / h, s2 = s * s, s3 = s2 * s;
  return A.map((a, c) => (2 * s3 - 3 * s2 + 1) * a + (s3 - 2 * s2 + s) * h * SL[i][c] + (3 * s2 - 2 * s3) * B[c] + (s3 - s2) * h * SL[i + 1][c]);
}

const HEAD = '#version 300 es\nprecision highp float;\nuniform mat4 uVP; uniform vec3 uCam, uBg, uInk, uCols[5]; uniform float uRot, uIn, uOut, uVel, uTime, uCat, uFocus, uFar;\n';
const CARD_V = `${HEAD}out vec2 vUv; out vec3 vPos, vN; flat out int vI;
void main(){
  int i = gl_InstanceID; float u = float(gl_VertexID >> 1)/14., v = float(gl_VertexID & 1), fi = float(i);
  float k = clamp(uIn*1.9 - mod(fi*7., 15.)/15.*.9, 0., 1.), o = clamp(uOut*1.8 - mod(fi*4., 15.)/15.*.8, 0., 1.);
  float e = 1. + 2.2*pow(k - 1., 3.) + 1.2*pow(k - 1., 2.);
  float r = ${R.toFixed(2)}*(1. + .9*(1. - e) + o*o*.8), a = uRot + (fi + (u - .5)*${((CW / (2 * Math.PI * R)) * N).toFixed(4)})*${((2 * Math.PI) / N).toFixed(6)} + o*o*.7;
  vN = vec3(sin(a), 0., cos(a)); vPos = vec3(vN.x*r, (v - .5)*${CH.toFixed(2)} - (1. - e)*4.5 + o*o*6.5 + .025*sin(uTime*.9 + fi*1.7), vN.z*r);
  vUv = vec2(u, v); vI = i; gl_Position = uVP*vec4(vPos, 1.);
}`;
const CARD_F = `${HEAD}uniform sampler2D uTex; in vec2 vUv; in vec3 vPos, vN; flat in int vI; out vec4 o;
void main(){
  bool front = dot(vN, uCam - vPos) > 0.; vec2 uv = vUv; if (!front) uv.x = 1. - uv.x;      // por dentro también se lee al derecho
  vec2 q = vec2((uv.x - .5)*${CW.toFixed(2)}, uv.y*${CH.toFixed(2)}); float w = ${(CW / 2).toFixed(3)}, yc = ${(CH - CW / 2).toFixed(3)};
  float d = q.y > yc ? length(q - vec2(0., yc)) - w : abs(q.x) - w; float aa = fwidth(d) + 1e-4; if (d > 0.) discard;
  vec2 cell = vec2(float(vI % 5), float(vI/5)), t = clamp(vec2(uv.x, 1. - uv.y), .006, .994);
  vec3 c = texture(uTex, (cell + t)/vec2(5., 3.)).rgb; int cat = vI/3;
  float mine = mix(1., 1. - min(abs(float(cat) - uCat), 1.), uFocus);
  c = mix(mix(vec3(dot(c, vec3(.3, .59, .11))), uBg, .42), c, .28 + .72*mine);              // las demás categorías se apagan un poco
  float fr = smoothstep(-.036 - aa, -.036 + aa, d); fr = max(fr, 1. - smoothstep(.078 - aa, .078 + aa, q.y));
  vec3 paper = mix(vec3(1.), uBg, .25); paper = mix(paper, uCols[cat], 1. - smoothstep(.05 - aa, .05 + aa, q.y));   // zócalo con el color de la categoría
  c = mix(c, paper, fr); c = mix(c, uInk, smoothstep(-.007 - aa, -.007 + aa, d)*.55);
  c *= front ? 1. : .94; float dist = length(uCam - vPos)/uFar; c = mix(c, uBg, smoothstep(5.5, 13., dist)*.72);
  o = vec4(c, 1.);
}`;
const FLOOR_V = `${HEAD}out vec2 vP; void main(){ vec2 p = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1))*2. - 1.; vP = p*3.5; gl_Position = uVP*vec4(vP.x, -.86, vP.y, 1.); }`;
const FLOOR_F = `${HEAD}uniform sampler2D uTex; uniform float uRoute; in vec2 vP; out vec4 o;
void main(){
  float r = length(vP), on = smoothstep(.25, 1., uIn)*(1. - smoothstep(0., .5, uOut)); vec2 uv = vP/7. + .5; vec4 t = texture(uTex, uv);
  float a = t.r*.5*(1. - smoothstep(1.9, 3.1, r)); vec3 c = uInk;
  float red = smoothstep(.3, .6, t.g)*step(t.b/max(t.g, .01), uRoute*.94)*(1. - smoothstep(2.2, 2.6, r)); c = mix(c, uCols[4], red); a = max(a, red);
  float an = atan(vP.x, vP.y) - uRot, arch = .5 + .5*cos(an*15.);
  float sh = exp(-pow((r - 2.6)*7., 2.))*(.1 + .22*arch); a = a + sh*(1. - a); o = vec4(c*a, a)*on;
}`;
const RIB_V = `${HEAD}out float vA; flat out int vI;
float h(float n){ return fract(sin(n*91.7)*4375.5); }
void main(){
  float i = float(gl_InstanceID), t = float(gl_VertexID >> 1)/24., s = float(gl_VertexID & 1)*2. - 1., sp = clamp(abs(uVel), 0., 1.);
  float a = h(i)*6.283 + uRot*(.55 + h(i + 3.)*.6) + t*(.1 + sp*1.5), r = 2.95 + h(i + 5.)*.55, side = mod(i, 2.)*2. - 1.;
  float y = side*(.95 + h(i + 9.)*.75) + s*(.004 + .016*sin(t*3.1416)*(.4 + h(i + 2.)));
  vA = sin(t*3.1416)*smoothstep(.03, .35, sp)*(1. - uOut)*uIn; vI = gl_InstanceID % 5; gl_Position = uVP*vec4(sin(a)*r, y, cos(a)*r, 1.);
}`;
const RIB_F = `${HEAD}in float vA; flat in int vI; out vec4 o; void main(){ o = vec4(uCols[vI]*vA, vA); }`;

function viewProj(cam, look, fov, asp, shift) {
  const f = 1 / Math.tan((fov * D) / 2), n = 0.05, z = 40;
  const nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const Z = nrm(cam.map((c, i) => c - look[i])), X = nrm(cr([0, 1, 0], Z)), Y = cr(Z, X);
  const V = [[...X, -dt(X, cam)], [...Y, -dt(Y, cam)], [...Z, -dt(Z, cam)], [0, 0, 0, 1]];
  const P = [[f / asp, 0, 0, 0], [0, f, -shift, 0], [0, 0, (z + n) / (n - z), (2 * z * n) / (n - z)], [0, 0, -1, 0]];
  const M = new Float32Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) M[c * 4 + r] = P[r][0] * V[0][c] + P[r][1] * V[1][c] + P[r][2] * V[2][c] + P[r][3] * V[3][c];
  return M;
}

/** Calles del centro en una textura: rojo = calles, verde = ruta, azul = avance de la ruta. */
function streetsTexture(size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), k = size / 1000;
  x.fillRect(0, 0, size, size); x.setTransform(k, 0, 0, k, -300 * k, 0); x.globalCompositeOperation = 'lighter'; x.lineCap = x.lineJoin = 'round';
  const col = (r, g, b) => `rgb(${r} ${g} ${b})`;
  x.strokeStyle = col(120, 0, 0); x.lineWidth = 3.5; x.stroke(new Path2D(THIN)); x.strokeStyle = col(210, 0, 0); x.lineWidth = 7; x.stroke(new Path2D(WIDE));
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', ROUTE); const L = e.getTotalLength(); x.globalCompositeOperation = 'source-over'; x.lineWidth = 12;
  for (let i = 0; i < 90; i++) { const a = e.getPointAtLength((i / 90) * L), b = e.getPointAtLength(((i + 1) / 90) * L); x.strokeStyle = col(210, 255, Math.round((i / 90) * 235)); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
  return c;
}

export default async function vuelta({ gsap, ScrollTrigger, lenis, fine }) {
  const sec = document.getElementById('vuelta'), stage = sec.querySelector('.vuelta__stage'), caps = [...sec.querySelectorAll('.vuelta__cap')], steps = [...sec.querySelectorAll('.vuelta__steps button')], foto = sec.querySelector('.vuelta__foto');
  const names = [...sec.querySelectorAll('figcaption')].map((f) => f.textContent);
  const fail = (e) => { if (e) console.error(e); sec.classList.add('no-gl'); ScrollTrigger.refresh(); };
  const canvas = document.createElement('canvas'); canvas.className = 'vuelta__cv'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true });
  if (!gl) return fail();
  // los tres programas se compilan en segundo plano, para no congelar la portada
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const progs = [[CARD_V, CARD_F], [FLOOR_V, FLOOR_F], [RIB_V, RIB_F]].map((src) => {
    const p = gl.createProgram(); src.forEach((s, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); }); gl.linkProgram(p); return p;
  });
  while (par && !progs.every((p) => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR))) await new Promise((r) => { setTimeout(r, 40); });
  for (const p of progs) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return fail(new Error(`shader: ${gl.getProgramInfoLog(p)}`));
  const U = progs.map((p) => new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(p, n))) }));

  const tex = (src, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  };
  tex(streetsTexture(innerWidth < 800 ? 1024 : 2048), 1);
  let bmp; try { const r = await fetch(`/brand/landing/vuelta${innerWidth < 800 ? '-m' : ''}.webp`); if (!r.ok) throw new Error(`fotos: ${r.status}`); bmp = await createImageBitmap(await r.blob()); } catch (e) { return fail(e); }
  tex(bmp, 0); bmp.close(); gl.bindVertexArray(gl.createVertexArray());
  stage.prepend(canvas); sec.classList.add('is-gl');
  canvas.addEventListener('webglcontextlost', () => { gsap.ticker.remove(tick); canvas.remove(); sec.classList.remove('is-gl'); fail(); });

  // colores de tokens.css
  const probe = document.createElement('i'); probe.hidden = true; document.body.append(probe);
  const rgb = (v) => { probe.style.color = `var(${v})`; return gsap.utils.splitColor(getComputedStyle(probe).color).slice(0, 3).map((c) => c / 255); };
  let bg = [1, 1, 1];
  const paint = () => {
    bg = rgb('--bg'); const ink = rgb('--map-ink'), cols = ['gastronomia', 'entretenimiento', 'turismo', 'deporte', 'eventos'].flatMap((c) => rgb(`--cat-${c}`));
    progs.forEach((p, i) => { gl.useProgram(p); gl.uniform3fv(U[i].uBg, bg); gl.uniform3fv(U[i].uInk, ink); gl.uniform3fv(U[i].uCols, cols); if (i < 2) gl.uniform1i(U[i].uTex, i); });
  };
  paint(); addEventListener('chalita:theme', paint);

  let W = 0, H = 0;
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight, q = Math.min(devicePixelRatio || 1, w < 800 ? 1.5 : 1.25); if (w === W && h === H) return; W = w; H = h; canvas.width = Math.round(w * q); canvas.height = Math.round(h * q); gl.viewport(0, 0, canvas.width, canvas.height); };
  size(); new ResizeObserver(size).observe(stage);

  let mx = 0, my = 0, px = 0, py = 0, p = null, last = null, vel = 0, cat = 0, focus = 0, now = -2, front = -1;
  if (fine) stage.addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  const clamp = gsap.utils.clamp, smooth = (a, b, x) => { const t = clamp(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); };
  steps.forEach((b, i) => b.addEventListener('click', () => lenis.scrollTo(sec.offsetTop + (CUTS[i] + 0.085) * (sec.offsetHeight - H), { duration: 1.6 })));

  function tick(t, dt) {
    const r = sec.getBoundingClientRect(); if (r.top > innerHeight * 1.05 || r.bottom < 0) { last = null; return; }
    const goal = clamp(0, 1.1, -r.top / (r.height - H)); p = p === null || Math.abs(goal - p) > 0.3 ? goal : p + (goal - p) * (1 - Math.exp(-dt / 70));
    const k = at(Math.min(p, 1)), rot = k[7] * D, tall = clamp(1, 1.5, 1.5 / (W / H)), inside = smooth(3.4, 1.6, Math.hypot(k[1], k[3]));
    const far = tall + (1 - tall) * inside; px += (mx - px) * 0.05; py += (my - py) * 0.05;
    const cam = [k[1] * far + px * 0.9 * (1 - inside), k[2] * far - py * 0.5 * (1 - inside), k[3] * far], look = [k[4] + px * inside * 1.2, k[5] - py * 0.3, k[6]];
    if (last !== null) vel += (clamp(-1, 1, (rot - last) / (dt || 16) * 130) - vel) * 0.12; last = rot;
    const ch = p < CUTS[0] ? -1 : p > 0.94 ? 5 : CUTS.filter((c) => p >= c).length - 1;
    focus += ((ch >= 0 && ch < 5 ? 1 : 0) - focus) * 0.08; if (ch >= 0 && ch < 5) cat += (ch - cat) * 0.14;
    const VP = viewProj(cam, look, 40 + inside * 14, W / H, W < 800 ? 0.34 : 0.3), u = { uRot: rot, uIn: smooth(0.75, -0.02, r.top / innerHeight), uOut: smooth(0.945, 1.06, p), uVel: vel, uTime: t % 1000, uCat: cat, uFocus: focus, uFar: far };
    gl.clearColor(...bg, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const use = (i) => { gl.useProgram(progs[i]); gl.uniformMatrix4fv(U[i].uVP, false, VP); gl.uniform3fv(U[i].uCam, cam); for (const n in u) gl.uniform1f(U[i][n], u[n]); };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    use(1); gl.uniform1f(U[1].uRoute, smooth(0.28, 0.44, p)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); use(0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 30, N);
    gl.enable(gl.BLEND); gl.depthMask(false); use(2); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 50, 26); gl.depthMask(true);

    if (ch !== now) {
      now = ch; sec.dataset.ch = ch; caps.forEach((c, i) => { c.classList.toggle('is-on', i === ch); c.classList.toggle('is-past', i < ch); c.inert = i !== ch; }); steps.forEach((b, i) => b.setAttribute('aria-current', String(i === ch)));
    }
    const f = (((Math.round((k[8] - k[7]) / STEP) % N) + N) % N);
    if (f !== front) { front = f; foto.textContent = names[f]; foto.animate({ opacity: [0, 1], translate: ['0 8px', '0 0'] }, { duration: 260, easing: 'ease-out' }); }
  }
  gsap.ticker.add(tick);
}
