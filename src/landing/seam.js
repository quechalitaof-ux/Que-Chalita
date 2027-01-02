// Bordes entre secciones en WebGL 2: el papel de la portada se quema (burn) y la tinta se retira y deja papel (ink).
// Un único canvas que se muda al borde visible. Técnica: SeamTransitions de Codrops (MIT), shader propio.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uSize; uniform float uVh, uQ, uTime, uMode, uVel;
uniform vec3 uFrom, uTo, uWarm, uChar, uEmber, uHot;
in vec2 vPx; out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a*noise(p); p = p*2.03 + 17.1; a *= .5; } return v/.97; }
vec4 over(vec4 a, vec4 b){ return a + b*(1.-a.a); }
void main(){
  vec2 px = vPx; float y = px.y - 120.;                    // 0 = borde de la sección
  float front = uVh*uQ*(1.-uQ)*1.35 - 330.*uQ*uQ;          // por dónde va el frente
  vec4 c = vec4(0.);
  if (uMode < .5) {                                        // ── papel quemado
    float s = (y - front)/150. + (fbm(px/190.) - .5)*3.4 + (fbm(px/38. + 7.) - .5)*.8 - 4.*smoothstep(15., 105., -y);   // arriba del lienzo nunca llega: sin corte recto
    float gone = smoothstep(-.012, .012, s);
    vec3 paper = mix(uFrom, uWarm, smoothstep(-1.1, -.28, s)*.75);
    paper = mix(paper, uChar, smoothstep(-.42 + (fbm(px/22.)-.5)*.3, -.05, s));
    float flick = .65 + .35*sin(uTime*5. + px.x*.03 + fbm(px/50. + uTime*.4)*9.);
    float line = exp(-abs(s)*26.)*flick, halo = exp(-max(s, 0.)*3.4)*step(0., s)*.55*flick;
    vec3 glow = mix(uEmber, uHot, line);
    vec4 burnt = y < 0. ? vec4(uTo, 1.) : vec4(0.);        // sobre la portada hay que pintar lo que se ve debajo
    c = mix(vec4(paper, 1.), burnt, gone);
    c.rgb += glow*(line*1.15 + halo*.5); c.a = max(c.a, clamp(line + halo*.5, 0., 1.));
    // chispas que suben
    vec2 g = vec2(px.x/46., (px.y + uTime*70.)/60.); vec2 id = floor(g); float h = hash(id);
    vec2 q = fract(g) - .5 - .3*vec2(sin(uTime*2. + h*20.), h - .5);
    float sp = smoothstep(.07, .0, length(q))*step(.8, h)*smoothstep(0., .4, s)*(1. - smoothstep(1.4, 3.2, s))*smoothstep(0., .12, uQ);
    c.rgb += uHot*sp; c.a = max(c.a, sp);
    if (y < 0. && gone < .01) c = vec4(paper*0. , 0.);     // la portada sin quemar ya se ve sola
    if (y < 0. && s > -1.1 && gone < 1.) { float a = smoothstep(-1.1, -1., s); c = over(vec4(burnt.rgb*gone, gone), vec4(paper, 1.)*a); c.rgb += glow*line; }
  } else {                                                 // ── la tinta se retira y vuelve el papel
    vec2 q = px/260.; vec2 w = vec2(fbm(q), fbm(q + vec2(5.2, 1.3)));
    float runs = pow(fbm(vec2(px.x/24., px.y/170.)), 2.);
    float s = (y - front)/170. + (fbm(q*1.3 + 2.4*w) - .5)*4.2 - (runs - .25)*1.6 + (fbm(px/16.) - .5)*.35 - 4.*smoothstep(15., 105., -y);
    float soft = .03 + min(uVel*.00008, .12);
    float ink = 1. - smoothstep(-soft, soft, s);
    float wash = (1. - smoothstep(0., 1.1, s))*.34*(1.-ink)*(.6 + .8*fbm(px/9.));   // aguada que queda en el papel
    float rim = exp(-abs(s - .02)*16.)*.5;
    float a = clamp(ink + wash + rim*(1.-ink), 0., 1.);
    c = y < 0. ? vec4(uTo, 1.)*(1.-ink) : vec4(uFrom*a, a);
    if (y < 0.) { float k = clamp(wash + rim, 0., 1.)*(1.-ink); c = vec4(mix(uTo, uFrom, k)*(1.-ink), 1.-ink); }
  }
  o = c;
}`;
const VERT = `#version 300 es
uniform vec2 uSize; out vec2 vPx;
void main(){ vec2 p = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); vPx = vec2(p.x, 1.-p.y)*uSize; gl_Position = vec4(p*2.-1., 0., 1.); }`;

export default async function seams({ gsap, lenis }) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  // compilar el shader puede tardar: se espera en segundo plano para no congelar la portada
  const par = gl.getExtension('KHR_parallel_shader_compile');
  while (par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) await new Promise((r) => { setTimeout(r, 40); });
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('shader: ' + gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const u = (n) => gl.getUniformLocation(pr, n), U = Object.fromEntries(['uSize', 'uVh', 'uQ', 'uTime', 'uMode', 'uVel', 'uFrom', 'uTo', 'uWarm', 'uChar', 'uEmber', 'uHot'].map((n) => [n, u(n)]));

  // los colores salen de tokens.css (resueltos por el navegador) y se releen al cambiar de tema
  const probe = document.createElement('i'); probe.hidden = true; document.body.append(probe);
  const rgb = (v) => { probe.style.color = `var(${v})`; return gsap.utils.splitColor(getComputedStyle(probe).color).slice(0, 3).map((c) => c / 255); };
  const set = { burn: ['--bg', '--cats-bg'], ink: ['--bg-inverse', '--bg'] };

  const boxes = [...document.querySelectorAll('.seam')];
  boxes.forEach((b) => b.classList.add('is-gl'));
  let cur = null, vh = 0;
  function mount(b) {
    cur = b; b.append(canvas);
    const w = b.clientWidth, dpr = Math.min(devicePixelRatio || 1, w < 700 ? 1 : 1.25);
    vh = innerHeight; const h = vh + 120;
    canvas.style.height = `${h}px`; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const [from, to] = set[b.dataset.seam];
    gl.uniform2f(U.uSize, w, h); gl.uniform1f(U.uVh, vh); gl.uniform1f(U.uMode, b.dataset.seam === 'burn' ? 0 : 1);
    gl.uniform3fv(U.uFrom, rgb(from)); gl.uniform3fv(U.uTo, rgb(to)); gl.uniform3fv(U.uWarm, rgb('--burn-warm')); gl.uniform3fv(U.uChar, rgb('--burn-char')); gl.uniform3fv(U.uEmber, rgb('--burn-ember')); gl.uniform3fv(U.uHot, rgb('--burn-hot'));
  }
  addEventListener('chalita:theme', () => { cur && mount(cur); });
  let W = innerWidth; addEventListener('resize', () => { if (innerWidth !== W) { W = innerWidth; cur && mount(cur); } });
  // vista previa inicial: sin esto, el primer fotograma mostraría la sección de abajo sin papel
  gsap.ticker.add((t) => {
    const H = innerHeight;
    const b = boxes.find((x) => { const y = x.getBoundingClientRect().top; return y < H * 1.25 && y > -H * 0.35; });
    if (!b) { if (cur) { cur = null; canvas.remove(); } return; }
    if (b !== cur) mount(b);
    const top = b.getBoundingClientRect().top, q0 = Math.max(0, 1 - (top + scrollY) / vh);   // arriba del todo el papel está entero
    const q = gsap.utils.clamp(0, 1.25, (1 - top / vh - q0) / (1 - q0));
    gl.uniform1f(U.uQ, q); gl.uniform1f(U.uTime, t % 1000); gl.uniform1f(U.uVel, Math.abs(lenis.velocity || 0) * 60);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
}
