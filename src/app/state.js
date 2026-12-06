import { createStore } from '../lib/store.js';
export const store = createStore({
  places: [], byId: new Map(), index: [], results: [],
  q: '', cats: new Set(), openNow: false,
  geo: null,            // [lng,lat] del usuario si dio permiso
  mapCenter: null, bounds: null,
  session: null, favs: new Set(),
  loading: true, route: { name: 'explore' },
});
