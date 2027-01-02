/* Datos y texturas del 3D con la huella de su versión (?v=…, la calcula vite.config.js). Así una versión nueva de la app nunca lee
   una copia vieja guardada en el celular: esa mezcla era la causa de "No pudimos armar el 3D en este dispositivo". */
export const conVersion = (u) => `${u}?v=${__ZONA__}`;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
/** fetch con dos reintentos (señal de celular inestable). Lanza un error con `causa` = 'red'. */
export async function pedir(u) {
  for (let i = 0; ; i++) {
    try { const r = await fetch(conVersion(u), i ? { cache: 'reload' } : undefined); if (!r.ok) throw new Error(`${u} ${r.status}`); return r; }
    catch (e) { if (i >= 2) throw Object.assign(new Error(`No se pudo bajar ${u}: ${e.message}`), { causa: 'red' }); await espera(500 * (i + 1)); }
  }
}
/** Celular que ya se quedó sin memoria gráfica una vez: se arma con menos zonas y resolución. */
const K = 'chalita:3d-ligero';
export const ligero = () => { try { return localStorage.getItem(K) === '1'; } catch { return false; } };
export const marcarLigero = () => { try { localStorage.setItem(K, '1'); } catch { /* modo privado */ } };
/** Aviso que sobrevive a la recarga tras perder la gráfica. */
const A = 'chalita:3d-aviso';
export const avisar = () => { try { sessionStorage.setItem(A, '1'); } catch { /* modo privado */ } };
export const avisoPendiente = () => { try { const v = sessionStorage.getItem(A); sessionStorage.removeItem(A); return v ? motivo({ causa: 'memoria' }) : null; } catch { return null; } };
/** Mensaje en español según lo que falló. */
export function motivo(err) {
  if (err?.causa === 'gl') return 'Tu navegador no tiene WebGL 2, que el 3D necesita. Actualízalo o prueba con otro.';
  if (err?.causa === 'memoria') return 'Al celular le faltó memoria para el 3D. Cierra otras pestañas y vuelve a tocar 3D: abrirá una versión más liviana.';
  if (err?.causa === 'red') return 'Se cortó la conexión al bajar el 3D. Revisa tu internet y vuelve a intentar.';
  if (/dynamically imported module|Importing a module|Failed to fetch/i.test(err?.message || '')) return 'Hay una versión nueva de Chalita. Recarga la página para abrir el 3D.';
  return 'No pudimos armar el 3D. Recarga la página y vuelve a intentar.';
}
