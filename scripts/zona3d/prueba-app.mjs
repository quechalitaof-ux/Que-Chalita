/* Prueba rápida del 3D en la app: entrar, marcar alturas, inclinar/girar, cambiar tema, tocar un pin, salir. Uso: node scripts/zona3d/prueba-app.mjs [--movil] */
import { chromium } from 'playwright';
const mob = process.argv.includes('--movil'), b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage(mob ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1200, height: 800 } }), errs = [];
pg.on('console', (m) => m.type() === 'error' && errs.push(m.text())); pg.on('pageerror', (e) => errs.push(String(e)));
await pg.addInitScript(() => localStorage.setItem('chalita:theme', 'light'));
const ok = (n, v) => console.log(v ? 'OK   ' : 'FALLA', n), fab = (n) => pg.evaluate((n) => document.querySelector(`[data-fab="${n}"]`).click(), n), W = (ms) => pg.waitForTimeout(ms);
await pg.goto((process.env.URL3D || 'http://localhost:5199') + '/app.html'); await pg.waitForSelector('[data-fab="3d"]'); await W(3000);
await pg.evaluate(() => document.querySelectorAll('.consent').forEach((e) => e.remove()));
await fab('3d'); await pg.waitForFunction(() => window.__dio?.on, null, { timeout: 30000 }); await W(6000); ok('entra al 3D', await pg.evaluate(() => window.__dio.stats.chunks > 3));
await pg.screenshot({ path: `.cache/cap/ui_${mob ? 'm' : 'd'}_dia.png` });
await fab('alturas'); await W(700); const t = await pg.evaluate(() => document.body.innerText.match(/En rojo, lo estimado[^\n]*/)?.[0]); ok('alturas: ' + t, t); await pg.screenshot({ path: `.cache/cap/ui_${mob ? 'm' : 'd'}_alt.png` }); await fab('alturas');
await fab('tilt'); await W(1500); await fab('rotate'); await W(1500);
const hit = await pg.evaluate(() => { const c = document.querySelector('.maplibregl-canvas').getBoundingClientRect(); for (let y = 120; y < c.height - 160; y += 8) for (let x = 20; x < c.width - 70; x += 8) { const id = window.__dio.pick({ x, y }); if (id && document.elementFromPoint(c.x + x, c.y + y)?.className?.includes?.('maplibregl')) return [c.x + x, c.y + y]; } return null; });
const antes = await pg.evaluate(() => document.body.innerText.length); if (hit) { await (mob ? pg.touchscreen.tap(...hit) : pg.mouse.click(...hit)); await W(2500); } await pg.screenshot({ path: `.cache/cap/ui_${mob ? 'm' : 'd'}_pin.png` }); ok('tocar un pin abre algo', hit && (await pg.evaluate(() => document.body.innerText.length)) !== antes);
await pg.evaluate(() => { document.documentElement.dataset.theme = 'dark'; window.dispatchEvent(new CustomEvent('chalita:theme', { detail: 'dark' })); document.dispatchEvent(new CustomEvent('chalita:theme', { detail: 'dark' })); }); await W(2500); await pg.screenshot({ path: `.cache/cap/ui_${mob ? 'm' : 'd'}_noche.png` });
await fab('3d'); await pg.waitForFunction(() => !window.__dio.on, null, { timeout: 15000 }).catch(() => {}); await W(1500); ok('sale del 3D', await pg.evaluate(() => !window.__dio.on)); await pg.screenshot({ path: `.cache/cap/ui_${mob ? 'm' : 'd'}_2d.png` });
await fab('3d'); await W(5500); ok('vuelve a entrar', await pg.evaluate(() => window.__dio.on)); ok('sin errores de consola ' + [...new Set(errs)].slice(0, 3).join(' | '), !errs.length); await b.close();
