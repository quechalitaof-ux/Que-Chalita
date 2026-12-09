// Backend LOCAL (desarrollo sin servidor): todo en localStorage, misma interfaz que el de Supabase.
// ⚠ Solo para desarrollo: las contraseñas se guardan con hash+sal en el navegador, no es seguridad real.
const K = (n) => `chalita:v1:${n}`;
const read = (n, d) => { try { return JSON.parse(localStorage.getItem(K(n))) ?? d; } catch { return d; } };
const write = (n, v) => localStorage.setItem(K(n), JSON.stringify(v));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
const ADMIN_EMAIL = (import.meta.env.VITE_LOCAL_ADMIN_EMAIL || 'admin@chalita.local').toLowerCase();

// SHA-256. crypto.subtle solo existe en contextos seguros (https o localhost): entrando por http://IP-de-la-red
// (probar desde el celular) no está disponible, así que hay un respaldo en JS puro. Solo para el backend local de desarrollo.
const K256 = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function sha256Fallback(bytes) {
  const l = bytes.length, total = (((l + 9 + 63) >> 6) << 6), m = new Uint8Array(total);
  m.set(bytes); m[l] = 0x80;
  const dv = new DataView(m.buffer); dv.setUint32(total - 8, Math.floor((l * 8) / 4294967296)); dv.setUint32(total - 4, (l * 8) >>> 0);
  const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const a = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3), b = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + a + w[i - 7] + b) | 0; }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + w[i]) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
  }
  return new Uint8Array(H.flatMap((v) => [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]));
}
async function hash(pw, salt) {
  const data = new TextEncoder().encode(salt + pw);
  const buf = globalThis.crypto?.subtle ? new Uint8Array(await crypto.subtle.digest('SHA-256', data)) : sha256Fallback(data);
  return [...buf].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const pseudoCode = () => { const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; return Array.from({ length: 3 }, () => L[Math.floor(Math.random() * L.length)]).join('') + String(Math.floor(100 + Math.random() * 900)); };

const listeners = new Set();
let session = read('session', null);
const emit = () => listeners.forEach((f) => f(publicUser(session)));
const publicUser = (u) => u && ({ id: u.id, email: u.email, alias: u.alias, role: u.role, ageRange: u.ageRange, cats: u.cats, consents: u.consents });

export const mode = 'local';

export const auth = {
  async getSession() { return publicUser(session); },
  onChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
  async signUp({ email, password, alias, role = 'consumer', ageRange = '', cats = [], consents = {} }) {
    email = email.trim().toLowerCase();
    const users = read('users', []);
    if (users.some((u) => u.email === email)) throw new Error('Ese correo ya tiene una cuenta. Ingresa o recupera tu clave.');
    const salt = uid();
    const user = { id: uid(), email, salt, pw: await hash(password, salt), alias: alias.trim(), role: email === ADMIN_EMAIL ? 'admin' : role, ageRange, cats, consents, createdAt: Date.now() };
    users.push(user); write('users', users);
    session = user; write('session', user); emit(); return publicUser(user);
  },
  async signIn({ email, password }) {
    email = email.trim().toLowerCase();
    const u = read('users', []).find((x) => x.email === email);
    if (!u || u.pw !== (await hash(password, u.salt))) throw new Error('Correo o clave incorrectos. Revisa e inténtalo de nuevo.');
    session = u; write('session', u); emit(); return publicUser(u);
  },
  async signInOAuth() { throw new Error('Google funciona al conectar Supabase. En modo local usa correo y clave.'); },
  async signOut() { session = null; localStorage.removeItem(K('session')); emit(); },
  async updateProfile(patch) {
    const users = read('users', []); const i = users.findIndex((u) => u.id === session?.id); if (i < 0) return null;
    users[i] = { ...users[i], ...patch }; write('users', users); session = users[i]; write('session', session); emit(); return publicUser(session);
  },
};

const favKey = () => `fav:${session?.id || 'guest'}`;
export const favorites = {
  async list() { return read(favKey(), []); },
  async toggle(placeId) {
    const l = read(favKey(), []); const i = l.indexOf(placeId);
    i >= 0 ? l.splice(i, 1) : l.push(placeId); write(favKey(), l); return i < 0;
  },
};

export const businesses = {
  /** Negocios aprobados creados localmente (se mezclan con el snapshot). */
  async approvedExtra() { return read('biz', []).filter((b) => b.status === 'approved'); },
  async submit(biz) {
    if (!session) throw new Error('Ingresa para registrar tu negocio.');
    const all = read('biz', []);
    const row = { ...biz, id: 'u' + uid().slice(0, 8), ownerId: session.id, status: 'pending', verified: false, premium: false, featured: false, createdAt: Date.now() };
    all.push(row); write('biz', all); return row;
  },
  async mine() { return read('biz', []).filter((b) => b.ownerId === session?.id); },
  async update(id, patch) {
    const all = read('biz', []); const i = all.findIndex((b) => b.id === id && (b.ownerId === session?.id || session?.role === 'admin'));
    if (i < 0) throw new Error('No se encontró el negocio.');
    all[i] = { ...all[i], ...patch }; write('biz', all); return all[i];
  },
  async listPending() { return read('biz', []).filter((b) => b.status === 'pending'); },
  async moderate(id, status, note = '') {
    if (session?.role !== 'admin') throw new Error('Solo el equipo puede aprobar negocios.');
    const all = read('biz', []); const i = all.findIndex((b) => b.id === id); if (i < 0) return null;
    all[i] = { ...all[i], status, verified: status === 'approved', note }; write('biz', all); return all[i];
  },
};

export const reports = {
  async create({ placeId, reason, note = '' }) {
    const l = read('reports', []); l.push({ id: uid(), placeId, reason, note, by: session?.id || null, status: 'open', createdAt: Date.now() }); write('reports', l);
  },
  async list() { return read('reports', []).filter((r) => r.status === 'open'); },
  async resolve(id, action) {
    if (session?.role !== 'admin') throw new Error('Solo el equipo puede resolver reportes.');
    write('reports', read('reports', []).map((r) => (r.id === id ? { ...r, status: action } : r)));
  },
};

// Eventos de analítica: buffer local con retención (capa 3). Sin user_id, solo código pseudónimo.
export const analytics = {
  pseudoCode() { let c = localStorage.getItem(K('pcode')); if (!c) { c = pseudoCode(); localStorage.setItem(K('pcode'), c); } return c; },
  async flush(events) {
    if (!events.length) return;
    const buf = read('events', []); buf.push(...events); write('events', buf.slice(-5000));
  },
  async purge(days) { const cut = Date.now() - days * 864e5; write('events', read('events', []).filter((e) => e.ts >= cut)); },
  /** Estadísticas del PROPIO negocio (plan premium). */
  async statsFor(placeId) {
    const ev = read('events', []).filter((e) => e.p === placeId);
    const count = (t) => ev.filter((e) => e.t === t).length;
    const days = {}; for (const e of ev) { const d = new Date(e.ts).toISOString().slice(5, 10); days[d] = (days[d] || 0) + 1; }
    return { views: count('view'), clicks: count('contact') + count('directions'), saves: count('save'), series: days };
  },
  async allEvents() { return read('events', []); },
};
