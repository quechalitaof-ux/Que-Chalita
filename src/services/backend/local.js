// Backend LOCAL (desarrollo sin servidor): todo en localStorage, misma interfaz que el de Supabase.
// ⚠ Solo para desarrollo: las contraseñas se guardan con hash+sal en el navegador, no es seguridad real.
const K = (n) => `chalita:v1:${n}`;
const read = (n, d) => { try { return JSON.parse(localStorage.getItem(K(n))) ?? d; } catch { return d; } };
const write = (n, v) => localStorage.setItem(K(n), JSON.stringify(v));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
const ADMIN_EMAIL = (import.meta.env.VITE_LOCAL_ADMIN_EMAIL || 'admin@chalita.local').toLowerCase();

async function hash(pw, salt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pw));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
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
