// Store reactivo diminuto (sin dependencias). Suscripción por selector: solo notifica si cambia.
export function createStore(initial) {
  let state = initial; const subs = new Set();
  return {
    get: () => state,
    set(patch) {
      const next = typeof patch === 'function' ? patch(state) : patch;
      const prev = state; state = { ...state, ...next };
      subs.forEach((s) => s.run(state, prev));
    },
    subscribe(selector, cb) {
      const s = { run: (n, p) => { const a = selector(n), b = selector(p); if (a !== b) cb(a, b); } };
      subs.add(s); return () => subs.delete(s);
    },
  };
}
