// Pines de marca dibujados en código con los tokens (cambiar --cat-* cambia el mapa).
import { CATEGORIES, catColor, token } from '../../config/categories.js';

const W = 40, H = 52;
let W2, INK;
function svg(color, crown) {
  const gold = token('--brand-gold'), goldB = token('--brand-gold-600'); W2 = token('--brand-white'); INK = token('--brand-ink');
  const oy = crown ? 14 : 0, h = H + oy;
  const body = `<path transform="translate(0 ${oy})" d="M20 50C20 50 3 33 3 20a17 17 0 0 1 34 0c0 13-17 30-17 30Z" fill="${color}" stroke="${W2}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="20" cy="${20 + oy}" r="6.2" fill="${W2}"/>`;
  const c = crown ? `<g stroke="${goldB}" stroke-width="1" stroke-linejoin="round"><path d="M9 13 7 3l8 5 5-8 5 8 8-5-2 10Z" fill="${gold}"/></g><g fill="${gold}" stroke="${goldB}" stroke-width=".8"><circle cx="7" cy="3" r="2"/><circle cx="20" cy="1.2" r="2"/><circle cx="33" cy="3" r="2"/></g>` : '';
  return { w: W, h, src: `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${h * 2}" viewBox="0 0 ${W} ${h}"><defs><filter id="s" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-color="${INK}" flood-opacity=".35"/></filter></defs><g filter="url(#s)">${body}${c}</g></svg>` };
}
const toImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); });

/** SVG (data URL) del pin de una categoría; lo reutiliza la Vista 3D. */
export const pinSvgDataUrl = (catId, crown = false) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(catColor(catId), crown).src);

/** Registra en el mapa: pin-<cat> y crown-<cat> (destacado = producto de pago). */
export async function addPinImages(map) {
  const jobs = [];
  for (const c of CATEGORIES) for (const crown of [false, true]) {
    const name = `${crown ? 'crown' : 'pin'}-${c.id}`;
    if (map.hasImage(name)) continue;
    jobs.push(toImg(svg(catColor(c.id), crown).src).then((img) => map.addImage(name, img, { pixelRatio: 2 })));
  }
  await Promise.all(jobs);
}
export const pinName = (p) => `${p.featured ? 'crown' : 'pin'}-${p.cat}`;
