/* Capturas del 3D desde ángulos fijos (para comparar con fotos). Uso:
   npm run dev  (o vite --port 5199)   y luego   node scripts/zona3d/captura.mjs <carpeta> [vista,vista…] [--noche] [--movil] [--fps]
   Requiere: npm i --no-save playwright. Las vistas están en vistas.json: ojo y objetivo en metros locales, altura sobre el suelo. */
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
const [out, sel = '', ...rest] = process.argv.slice(2), flag = (f) => process.argv.includes(f);
const views = JSON.parse(readFileSync(new URL('./vistas.json', import.meta.url), 'utf8'));
const names = sel && !sel.startsWith('--') ? sel.split(',').flatMap((n) => (n.endsWith('*') ? Object.keys(views).filter((k) => k.startsWith(n.slice(0, -1))) : [n])) : Object.keys(views);
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const mob = flag('--movil');
const pg = await b.newPage(mob ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1200, height: 800 } });
const errs = []; pg.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 900))); pg.on('pageerror', (e) => errs.push(String(e).slice(0, 600)));
await pg.addInitScript((n) => { localStorage.setItem('chalita:theme', n ? 'dark' : 'light'); }, flag('--noche'));
await pg.goto(`${process.env.URL3D || 'http://localhost:5199'}/app.html?3d=1&sombras=${mob ? 0 : 1}`);
await pg.waitForFunction(() => window.__dio?.on && window.__dio.stats.chunks > 4, null, { timeout: 60000 });
await pg.waitForTimeout(4500);
for (const n of names) {
  const v = views[n]; if (!v) { console.log('sin vista', n); continue; }
  const clip = await pg.evaluate(async (v) => {
    const d = window.__dio; if (v.map) await d.mapCam(v.map); else await d.freeCam(v);
    document.body.querySelectorAll('.consent').forEach((e) => e.remove()); return 1;
  }, v);
  await pg.waitForTimeout(500);
  const url = await pg.evaluate(async () => { const c = document.querySelector('.maplibregl-canvas'); return window.__dio.shot(); });
  (await import('node:fs')).writeFileSync(`${out}/${n}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
}
if (flag('--fps')) { const c = await pg.context().newCDPSession(pg); await c.send('HeapProfiler.collectGarbage'); console.log('heap real MB', Math.round((await c.send('Runtime.getHeapUsage')).usedSize / 1e6), 'hitos', JSON.stringify(await pg.evaluate(() => window.__dio.internals.lm.items.filter((i) => i.listo).map((i) => [i.id, Math.round(i.tris / 1000)])))); }
if (flag('--fps')) console.log('memoria', JSON.stringify(await pg.evaluate(() => window.__dio.stats)));
if (flag('--fps')) console.log('fps', JSON.stringify(await pg.evaluate(() => window.__dio.bench())));
if (flag('--fps')) console.log('peso', JSON.stringify(await pg.evaluate(() => { const o = {}; const sum = (g) => { let n = 0; g.traverseVisible((m) => { if (m.isMesh) { const q = m.geometry, c = (q.index ? q.index.count : q.attributes.position.count) / 3; n += c * (m.isInstancedMesh ? m.count : q.instanceCount && isFinite(q.instanceCount) ? q.instanceCount : 1); } }); return Math.round(n / 1000); }; for (const c of window.__dio.internals.scene.children) o[c.type + c.id] = sum(c); const p = window.__dio.internals.lm.items.find((i) => i.id === 'plaza'); return { o, plaza: sum(p.group), arboles: sum(p.trees.group), detalle: sum(p.detail), zonas: [...window.__dio.internals.chunks.values()].filter((c) => c.group.visible).map((c) => [c.meta.id, sum(c.group), c.trees ? sum(c.trees.group) : 0, c.detail?.visible ? sum(c.detail) : 0]) }; })));
console.log('gpu', await pg.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); }));
console.log('errores', errs.length, [...new Set(errs)].slice(0, 4).join('\n'));
await b.close();
