// Guardia de diseño: ningún #hex, font-family ni rgba "suelto" fuera de tokens.css.
// Uso: npm run check   (falla con código 1 si hay valores sueltos)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

// theme-switch.css: interruptor de Uiverse (MIT), una ilustración cerrada cuyos colores no son del tema de la app.
const ALLOW = new Set(['src/styles/tokens.css', 'src/styles/theme-switch.css']);
const bad = [];
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f); if (statSync(p).isDirectory()) return walk(p);
  const rel = p.replace(/\\/g, '/'); if (ALLOW.has(rel) || !['.css'].includes(extname(p))) return;
  readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
    const l = line.replace(/url\([^)]*\)/g, ''); // los data-URI de íconos no cuentan
    if (/#[0-9a-fA-F]{3,8}\b/.test(l)) bad.push(`${rel}:${i + 1}  color suelto → ${l.trim().slice(0, 90)}`);
    if (/rgba?\(/.test(l) && !/color-mix/.test(l)) bad.push(`${rel}:${i + 1}  rgba suelto → ${l.trim().slice(0, 90)}`);
    if (/font-family\s*:/.test(l) && !/var\(--font/.test(l)) bad.push(`${rel}:${i + 1}  font-family suelta`);
  });
});
walk('src/styles');
if (bad.length) { console.error('✗ Valores fuera de tokens.css:\n' + bad.join('\n')); process.exit(1); }
console.log('✓ Diseño centralizado: todo sale de src/styles/tokens.css');
