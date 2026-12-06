# Chalita · Arquitectura

> Objetivo: **abrir al instante, hacer muy pocas peticiones y poder cambiar todo el diseño tocando un archivo.**

## 1. Vista general

```
 Navegador (PWA, móvil primero)                         Borde (Cloudflare Pages)          Datos
┌──────────────────────────────────────┐             ┌───────────────────────┐        ┌──────────────┐
│ index.html  Landing (GSAP + Lenis)   │             │ /assets  inmutable 1a │        │  Supabase    │
│ app.html    App: shell + panel + mapa│──  1 GET ──▶│ /api/snapshot (5 min) │──1/5min▶│ places_public│
│                                      │             │   cache del borde     │        │ Auth · RLS   │
│ Índice de búsqueda EN MEMORIA        │             └───────────────────────┘        └──────────────┘
│ Service Worker (teselas + snapshot)  │◀── POST por lote (30 s) ── analytics, favoritos, reportes ──▶
│ MapLibre GL (vector, GPU)            │
└──────────────────────────────────────┘
        Modo LOCAL (hoy): backend/local.js = localStorage, misma interfaz que backend/supabase.js
```

## 2. Por qué es rápido (presupuesto de peticiones)

| Acción | Peticiones | Cómo |
|---|---|---|
| Abrir la app (visita nueva) | HTML + JS/CSS con hash + snapshot + estilo/teselas del mapa | Shell < 30 kB gz; mapa en chunk aparte que carga **en paralelo** al panel |
| Volver a abrir | ~0 a nuestro servidor | SW cachea shell + snapshot; lugares se pintan desde `localStorage` y se revalidan con `If-None-Match` (304) |
| Buscar / filtrar / “abierto ahora” | **0** | Índice normalizado en memoria; el horario se calcula en el cliente (hora de Bolivia, UTC‑4) |
| Mover el mapa | Solo teselas vectoriales nuevas | Pines y clústeres son capas **GeoJSON en GPU** (no marcadores DOM): 1.000+ pines sin lag |
| Abrir un perfil | 0 | Todo el perfil viaja en el snapshot; portadas placeholder se generan en código |
| Cómo llegar | 0 a nuestro lado | Enlace profundo a Google Maps / Waze / Apple Maps (sin API de rutas de pago) |
| Analítica | 1 por cada 25 eventos o 30 s | Cola + `visibilitychange`/`pagehide`; **no** una petición por clic |
| Lecturas a la base de datos | ~1 cada 5 min en total | `/api/snapshot` cacheado en el borde (`s-maxage=300`), no por usuario |

Otras decisiones: fuentes autohospedadas (`@fontsource-variable`, sin Google Fonts), imágenes WebP, `import()` para cuenta/negocio/admin (solo se bajan al usarlos), `supabase-js` solo se incluye si hay variables de entorno, pines dibujados una vez como imágenes del mapa.

Mapa: **MapLibre GL + OpenFreeMap (positron)** — sin clave, sin costo por carga, sin cuota de 10.000 cargas/mes de Google (riesgo de costos ya anotado en la especificación). La interfaz `src/app/map/map.js` aísla el proveedor: cambiar a Mapbox/Google es tocar un archivo. Atribución de OSM/OpenFreeMap visible.

## 3. Mapa de carpetas

```
src/styles/tokens.css   ÚNICA fuente de verdad del diseño (colores, tipografía, radios, sombras, movimiento)
src/styles/base.css     componentes compartidos (botones, chips, inputs, modal, toast…)
src/styles/app.css      layout de la app (hoja inferior móvil / panel lateral escritorio)
src/styles/landing.css  landing
src/config/             brand.js (ciudad, polígono, retención) · categories.js · copy.js (textos de marca)
src/lib/                dom (html seguro), store, geo (distancias, horarios), search, icons
src/services/           backend/{local,supabase,index} · data (snapshot SWR) · analytics (privacidad)
src/app/                main (orquestador/router) · sheet · map/ · views/ (lugares, cuenta, negocio, admin)
supabase/               config.toml · migrations/0001_init.sql (RLS, privacidad en 4 capas)
functions/api/          snapshot.js (Cloudflare Pages Function)
public/                 brand/ (logos e íconos fijos) · data/negocios.json (demo) · sw.js · manifest
.claude/skills/chalita-design/  skill de diseño (manual de identidad)
```

## 4. Diseño: cambiar una cosa, cambia todo

* Todo el CSS usa **variables semánticas** (`--primary`, `--surface`, `--r-lg`…) definidas en `tokens.css`.
* Los **colores de categoría** (`--cat-*`) alimentan los chips (CSS) y los **pines del mapa** (JS los lee con `getComputedStyle`).
* `npm run check` falla si aparece un `#hex`, `rgba()` o `font-family` fuera de `tokens.css`.
* La skill `chalita-design` obliga a respetar manual + tokens al crear cualquier pantalla.
* Escalado a otra ciudad (RNF‑004): `src/config/brand.js` (centro, polígono) + datos.

## 5. Privacidad en 4 capas (RNF‑003) → implementación

| Capa | Dónde |
|---|---|
| 1 Pseudonimización | Código por dispositivo (`CWE321`) en `analytics.pseudoCode()`. **No existe tabla código↔cuenta**: `events` no tiene `user_id`. Costo asumido: un código nuevo si cambia de dispositivo |
| 2 Agregación con umbral | `rollup_events(min_codes = 20)` solo conserva segmentos con ≥ 20 códigos; el panel admin muestra el avance (P‑006) |
| 3 Retención | `rollup_events(retention_days = 90)` borra el crudo (P‑005); en local `analytics.purge()` |
| 4 Fusión irreversible | `event_rollups` guarda solo agregados; no hay forma de desagregar |
| Extra | Hora de la semana (0–167) en lugar de timestamp; zona ~1 km solo si compartió ubicación; consentimiento de analítica **separado** de los términos (P‑015); `events` no se puede leer con la API pública (RLS) |

La ubicación para banners por proximidad (RF‑009) debe ser un *trigger* en el cliente: nunca se persiste.

## 6. Roles y permisos (RLS)

`consumer` · `owner` · `admin` (solo se asigna a mano en la base). Dueños: crean/editan **sus** negocios pero un trigger les impide aprobarse, activar premium o “destacado”. Cualquiera lee solo la vista `places_public` (aprobados). Admin: aprueba/rechaza, resuelve reportes. Estadísticas por negocio: función `business_stats` solo para su dueño.

## 7. Cómo pasar de local a Supabase + Cloudflare

1. Crear proyecto Supabase → ejecutar `supabase/migrations/0001_init.sql` → copiar URL y anon key a `.env.local` (ver `.env.example`).
2. Auth → habilitar Google (redirect `https://<proyecto>.supabase.co/auth/v1/callback`) y, opcional, Turnstile.
3. Asignar rol admin: `update profiles set role='admin' where id='<uuid>'`.
4. Cargar lugares reales (mismo formato que `public/data/negocios.json`) y programar `rollup_events` con `pg_cron`.
5. Cloudflare Pages: build `npm run build`, salida `dist`, variables `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SNAPSHOT_URL=/api/snapshot`.

> Estado: el backend **local está probado de punta a punta**. El adaptador de Supabase, el SQL, la Pages Function y el service worker de producción están escritos pero **no se han ejecutado contra una instancia real** (no hay Docker/CLI en esta máquina).

## 8. Pendientes de la especificación que siguen abiertos
Precios premium/geo‑publicidad (P‑002/003) · polígono exacto (P‑010) · quién publica eventos (P‑012) · textos legales (P‑013, hay borrador de privacidad en la app) · umbral y retención definitivos (P‑005/006) · constitución legal (P‑014).
