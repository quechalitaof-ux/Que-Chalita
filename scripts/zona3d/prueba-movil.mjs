/* Fallos del 3D en celular, sobre la versión compilada (npm run build && npx vite preview --port 5198):
   node scripts/zona3d/prueba-movil.mjs <cache|memoria|red|iphone> [url]
   cache = datos viejos guardados por una versión anterior · memoria = el celular pierde la tarjeta gráfica · red = sin conexión a los datos · iphone = motor WebKit */
import { chromium, webkit, devices } from 'playwright';
const [caso, U = 'http://localhost:5198'] = process.argv.slice(2), wk = caso === 'iphone';
const b = wk ? await webkit.launch() : await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const cx = await b.newContext({ ...devices[wk ? 'iPhone 13' : 'Pixel 7'] }), pg = await cx.newPage(), errs = [];
pg.on('console', (m) => m.type() === 'error' && /3D|diorama|TypeError|WebGL|THREE|zona/i.test(m.text()) && errs.push(m.text().slice(0, 200))); pg.on('pageerror', (e) => errs.push('PE ' + String(e).slice(0, 300))); pg.on('crash', () => errs.push('PÁGINA CAÍDA'));
const aviso = () => pg.evaluate(() => [...document.querySelectorAll('.toast, [role=status]')].map((t) => t.textContent.trim()).filter(Boolean)), tocar = () => pg.evaluate(() => document.querySelector('[data-fab="3d"]').click()), en3d = () => pg.evaluate(() => document.body.classList.contains('is-3d'));
const hasta = async (f, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return Date.now() - t; await pg.waitForTimeout(200); } return -1; };
await pg.goto(`${U}/app.html`, { waitUntil: 'domcontentloaded' }); await pg.waitForSelector('[data-fab="3d"]', { state: 'attached' }); await pg.waitForTimeout(2500);
if (caso === 'cache') { await pg.evaluate(async () => { const c = await caches.open('chalita-v1'), n = await (await fetch('/data/zona/index.json')).json(); delete n.lejos; for (const k of ['chalita-v1', 'chalita-v2']) await (await caches.open(k)).put('/data/zona/index.json', new Response(JSON.stringify(n), { headers: { 'content-type': 'application/json' } })); }); await pg.reload(); await pg.waitForTimeout(2500); }
if (caso === 'red') await cx.route(/data\/zona/, (r) => r.abort());
const vistos = new Set(), mira = async () => { (await aviso()).forEach((t) => vistos.add(t)); return en3d(); };
await tocar(); let t = await hasta(caso === 'red' ? async () => { await mira(); return [...vistos].some((x) => /conexión/.test(x)); } : mira, wk ? 45000 : 30000); console.log(caso, caso === 'red' ? 'aviso a los' : '3D encendido a los', t, 'ms');
if (caso === 'red') { await cx.unroute(/data\/zona/); await tocar(); console.log('reintento con red:', await hasta(mira), 'ms'); }
if (caso === 'memoria') { await pg.waitForTimeout(3500); await pg.evaluate(() => { const g = document.querySelector('.maplibregl-canvas').getContext('webgl2').getExtension('WEBGL_lose_context'); g.loseContext(); setTimeout(() => g.restoreContext(), 900); }); await pg.waitForTimeout(5000); await mira(); console.log('tras perder memoria, 3D =', await en3d()); await pg.screenshot({ path: '.cache/movil/p_2d.png' }); await tocar(); console.log('segundo intento:', await hasta(mira), 'ms, ligero =', await pg.evaluate(() => localStorage.getItem('chalita:3d-ligero'))); }
await pg.waitForTimeout(wk ? 22000 : 4500); await mira(); await pg.evaluate(() => document.querySelectorAll('.consent').forEach((e) => e.remove())); await pg.screenshot({ path: `.cache/movil/p_${caso}.png`, timeout: 15000 }).catch((e) => console.log('sin captura', e.message.slice(0, 80)));
console.log('sombreadores', await pg.evaluate(() => performance.getEntriesByName('3d-sombreadores').map((m) => [Math.round(m.duration) + ' ms', m.detail + ' programas'])));
console.log('avisos', [...vistos], 'errores', [...new Set(errs)].slice(0, 5)); await b.close();
