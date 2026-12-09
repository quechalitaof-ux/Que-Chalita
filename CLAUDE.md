# Chalita

Directorio-mapa de negocios y eventos de Sucre (Bolivia). Contexto completo en `docs/contexto/`.

* **Antes de tocar UI usa la skill `chalita-design`** y edita solo `src/styles/tokens.css` para cambios de diseño. `npm run check` debe pasar.
* Arquitectura y presupuesto de peticiones: `docs/ARQUITECTURA.md`. Mantener búsqueda/filtros sin red, analítica por lotes, pines como capas del mapa (no DOM).
* Reglas de privacidad (4 capas) son inamovibles sin autorización de Pablo; no añadir `user_id` a `events`.
* Marca fija: logos en `public/brand/`, categorías y colores del manual. No inventar variantes de logo.
* Modo oscuro: bloque `:root[data-theme="dark"]` al final de `src/styles/tokens.css` (solo redefine valores). Texturas nocturnas: `python scripts/noche.py`. Interruptor: `src/lib/theme.js` + `src/styles/theme-switch.css` (exento de `npm run check`, ilustración de Uiverse).
