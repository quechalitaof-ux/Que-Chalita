// Selector de backend. Sin variables VITE_SUPABASE_* → modo local (cero servidores).
const useSb = !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
const mod = await (useSb ? import('./supabase.js') : import('./local.js'));
export const { mode, auth, favorites, businesses, reports, analytics } = mod;
