// Backend SUPABASE (producción / staging). Misma interfaz que local.js.
// Se carga con import() dinámico SOLO si hay VITE_SUPABASE_URL: en modo local no pesa nada.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const sb = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
export const mode = 'supabase';

const fromRow = (u, p) => u && ({ id: u.id, email: u.email, alias: p?.alias || u.user_metadata?.alias || u.email?.split('@')[0], role: p?.role || 'consumer', ageRange: p?.age_range || '', cats: p?.cats || [], consents: p?.consents || {} });
async function profile(u) { if (!u) return null; const { data } = await sb.from('profiles').select('*').eq('id', u.id).maybeSingle(); return fromRow(u, data); }
const fail = (e) => { if (e) throw new Error(e.message || 'No pudimos completar la acción.'); };

export const auth = {
  async getSession() { const { data } = await sb.auth.getSession(); return profile(data.session?.user); },
  onChange(cb) { const { data } = sb.auth.onAuthStateChange(async (_e, s) => cb(await profile(s?.user))); return () => data.subscription.unsubscribe(); },
  async signUp({ email, password, alias, role = 'consumer', ageRange = '', cats = [], consents = {}, captchaToken }) {
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { alias, role, age_range: ageRange, cats, consents }, captchaToken } });
    fail(error); return profile(data.user);
  },
  async signIn({ email, password, captchaToken }) { const { data, error } = await sb.auth.signInWithPassword({ email, password, options: { captchaToken } }); fail(error); return profile(data.user); },
  async signInOAuth(provider = 'google') { const { error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + '/app.html' } }); fail(error); },
  async signOut() { await sb.auth.signOut(); },
  async updateProfile(p) { const { data } = await sb.auth.getUser(); const { error } = await sb.from('profiles').update({ alias: p.alias, age_range: p.ageRange, cats: p.cats, consents: p.consents }).eq('id', data.user.id); fail(error); return profile(data.user); },
};

export const favorites = {
  async list() { const { data } = await sb.from('favorites').select('place_id'); return (data || []).map((r) => r.place_id); },
  async toggle(placeId) {
    const { data: u } = await sb.auth.getUser(); if (!u.user) throw new Error('Ingresa para guardar lugares.');
    const { data } = await sb.from('favorites').select('place_id').eq('place_id', placeId).maybeSingle();
    if (data) { fail((await sb.from('favorites').delete().eq('place_id', placeId)).error); return false; }
    fail((await sb.from('favorites').insert({ place_id: placeId, user_id: u.user.id })).error); return true;
  },
};

const toRow = (b) => ({ name: b.name, cat: b.cat, sub: b.sub, lat: b.lat, lng: b.lng, addr: b.addr, zone: b.zone, descr: b.desc, hours: b.hours, whatsapp: b.whatsapp, social: b.social, delivery: b.delivery, tags: b.tags, price: b.price });
const fromBiz = (r) => ({ ...r, desc: r.descr, kind: 'negocio' });
export const businesses = {
  async approvedExtra() { return []; }, // el snapshot del borde ya trae los aprobados
  async submit(b) { const { data: u } = await sb.auth.getUser(); const { data, error } = await sb.from('businesses').insert({ ...toRow(b), owner_id: u.user.id }).select().single(); fail(error); return fromBiz(data); },
  async mine() { const { data } = await sb.from('businesses').select('*'); return (data || []).map(fromBiz); },
  async update(id, patch) { const { data, error } = await sb.from('businesses').update(toRow({ ...patch })).eq('id', id).select().single(); fail(error); return fromBiz(data); },
  async listPending() { const { data } = await sb.from('businesses').select('*').eq('status', 'pending'); return (data || []).map(fromBiz); },
  async moderate(id, status, note = '') { const { data, error } = await sb.rpc('moderate_business', { p_id: id, p_status: status, p_note: note }); fail(error); return data; },
};
export const reports = {
  async create({ placeId, reason, note }) { const { error } = await sb.from('reports').insert({ place_id: placeId, reason, note }); fail(error); },
  async list() { const { data } = await sb.from('reports').select('*').eq('status', 'open'); return (data || []).map((r) => ({ ...r, placeId: r.place_id, createdAt: Date.parse(r.created_at) })); },
  async resolve(id, action) { fail((await sb.from('reports').update({ status: action }).eq('id', id)).error); },
};
export const analytics = {
  pseudoCode() { let c = localStorage.getItem('chalita:v1:pcode'); if (!c) { const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; c = Array.from({ length: 3 }, () => L[Math.floor(Math.random() * L.length)]).join('') + Math.floor(100 + Math.random() * 900); localStorage.setItem('chalita:v1:pcode', c); } return c; },
  // Inserción en lote: UNA petición cada ~30 s (no una por clic).
  async flush(events) { if (events.length) await sb.from('events').insert(events.map((e) => ({ code: e.c, type: e.t, place_id: e.p || null, cat: e.cat || null, how: e.h, zone: e.z || null }))); },
  async purge() {},
  async statsFor(placeId) { const { data } = await sb.rpc('business_stats', { p_place: placeId }); return data || { views: 0, clicks: 0, saves: 0, series: {} }; },
  async allEvents() { return []; },
};
