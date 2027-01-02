/* Escribe hitos.json: huellas que ocupan los monumentos modelados (build.py y lejos.py quitan las casas que las pisan).
   Uso, con vite en marcha o no:  node scripts/zona3d/hitos.mjs && python scripts/zona3d/lejos.py */
import { readFileSync, writeFileSync } from 'node:fs';
const o = []; for (const f of ['centro', 'norte', 'plazas', 'plaza25']) { const t = readFileSync(new URL(`../../src/app/map3d/monumentos/${f}.js`, import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('export const')).join('\n'); for (const m of t.matchAll(/(?:export const|,) ([A-Z_]{4,}) = (\[\[[\d., \-\[\]]+\]\])/g)) o.push(JSON.parse(m[2])); }
// atrios y patios de ingreso que van fuera de la huella del edificio
o.push([[-42.5, 66.9], [-59.9, 51.7], [-69, 62], [-50.3, 76.2]], [[-42.5, 66.9], [-2, 101], [-34, 138], [-50, 122]], [[-166, 297], [-150, 283], [-144, 289], [-160, 303]], [[193.3, 101.2], [173.9, 122.6], [165.8, 115.2], [185.2, 93.8]], [[-926, 4105], [-919, 4105], [-919, 4113], [-926, 4113]], [[509, 348], [518.5, 356.5], [514, 361], [505, 353]], [[-68.1, -127.1], [-79.6, -113.2], [-69, -104.5], [-57.5, -118.4]], [[653.2, 753], [644.8, 771.8], [637, 768], [645, 750]]);
writeFileSync(new URL('./hitos.json', import.meta.url), JSON.stringify(o)); console.log('huellas:', o.length);
