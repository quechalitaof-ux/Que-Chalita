# Chalita — ¿Ya viste Chalita?

Mapa de negocios y eventos de Sucre. Landing + app web (PWA, móvil primero).

```powershell
npm install
npm run dev          # http://localhost:5173  (landing)  ·  /app.html (la app)
npm run build        # genera dist/
npm run check        # guardia de diseño: nada fuera de tokens.css
node scripts/gen-seed.mjs   # regenera los datos de demostración
```

* **Sin configuración corre 100 % local** (cuentas y datos en el navegador). Para ver el panel del equipo, regístrate con `admin@chalita.local` (ver `.env.example`).
* Con `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` cambia solo a Supabase (ver `docs/ARQUITECTURA.md §7`).
* Diseño: `src/styles/tokens.css` es la única fuente de verdad; la skill `.claude/skills/chalita-design` resume el manual de identidad.
* Documentos de contexto: `docs/contexto/` y `docs/manual-identidad.txt`. Código previo de ejemplo: `_legacy_ejemplo/`.
