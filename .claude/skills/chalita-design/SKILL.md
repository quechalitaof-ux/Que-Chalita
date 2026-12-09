---
name: chalita-design
description: Sistema de diseño FIJO de Chalita (mapa-directorio de negocios de Sucre). Úsalo siempre que se cree o modifique cualquier pantalla, componente, CSS, logo, pin, ícono o texto de interfaz de Chalita (landing, app, mapa, panel). Contiene paleta, tipografía, logos, pines por categoría, tono de voz y reglas de accesibilidad del Manual de Identidad Visual v1.0.
---

# Chalita · Skill de diseño

Fuente: *Manual de Identidad Visual — Chalita v1.0* (texto completo en `docs/manual-identidad.txt`).
Referencias de patrones de UI (Airbnb, Uber, Linear, Discord): `refero.md` en la raíz del proyecto. De ahí se toman **patrones** (cápsula de búsqueda, tarjetas con foto, hoja inferior, navegación inferior), **nunca** colores ni tipografías: esos son los de Chalita.

## Regla de oro: una sola fuente de verdad

`src/styles/tokens.css` define TODO (color, tipografía, radios, espaciado, sombras, movimiento, tamaños de pin, estilo del mapa).
- Si cambias un token, cambia la plataforma completa (landing, app, pines del mapa).
- **Prohibido** escribir un `#hex`, `px` de radio, `font-family` o `box-shadow` fuera de `tokens.css`. Usa solo variables **semánticas** (`--primary`, `--text`, `--surface`, `--r-lg`…), no las de marca (`--brand-*`) dentro de componentes.
- El mapa también obedece: `src/app/map/pins.js` lee `--cat-*` y `--brand-*` con `getComputedStyle`. Las categorías se declaran una vez en `src/config/categories.js`.
- Para un cambio de marca/tema: editar `tokens.css` y listo; si hace falta variante oscura, añadir `[data-theme="dark"]` que reasigne **solo** los semánticos.

## Marca (inmutable)

| Rol | Token | Valor | Uso |
|---|---|---|---|
| Rojo Chalita | `--brand-red` / `--primary` | `#D00300` | logotipo, botones, titulares de énfasis. Blanco sobre rojo = 5,7:1 ✔ |
| Dorado corona | `--brand-gold` / `--accent` | `#FCCE05` | corona, destacados, estrellas. **Nunca texto sobre claro (1,5:1)**; relleno con texto Tinta encima |
| Tinta | `--brand-ink` / `--text` | `#1C1C1C` | texto y fondos oscuros (17:1 sobre blanco) |
| Gris medio | `--brand-gray` | `#6B6B6B` | texto secundario |
| Gris claro | `--brand-gray-light` | `#EDEDED` | fondos suaves, divisores |

Proporción: **mucho blanco** (el mapa y los pines deben respirar), rojo protagonista, dorado solo acento.

### Categorías (siempre el mismo color: mapa, filtros, etiquetas)
Gastronomía `#F8A107` naranja · Entretenimiento `#FB2F5C` rosa · Turismo `#0576F0` azul · Deporte `#52A922` verde · Eventos `#F90700` rojo.
- **El color nunca va solo**: junto al pin siempre el *nombre* de la categoría (naranja/rojo/rosa se confunden para algunas personas).
- No usar colores de categoría para texto sobre blanco (salvo rojo Eventos y azul Turismo en tamaño grande). Texto de etiquetas en Tinta.
- Pin mínimo 32 px (`--pin-size` = 40). **Pin destacado = pin + corona dorada** = producto de pago de geo-publicidad.
- Pendiente del manual: Eventos (#F90700) se parece al rojo de marca; probar con usuarios y ajustar **solo** `--cat-eventos`.

## Tipografía
- Títulos: **Montserrat 800/900** (`--font-display`); etiquetas y botones: Montserrat 600, 13–15 px, mayúsculas con `--ls-label`.
- Texto: **Inter 400/500/600** (`--font-body`), 16–18 px.
- Auto-hospedadas con `@fontsource-variable` (sin peticiones a Google Fonts).
- Escalas: título de página 32–40 px, subtítulo 20–24 px (tokens `--fs-*`).

## Logos (archivos fijos en `public/brand/`, copia en `assets/` de este skill)
- `logo.png` — principal: rojo sobre blanco/fondos claros (por defecto).
- `logo-white.png` — sobre Rojo Chalita, fondos oscuros y fotos (blanco + corona dorada). **Nunca logotipo rojo sobre rojo.**
- `isotipo.png` — ilustración completa (manos, mapa, 5 pines, corona): portada, bienvenida, login, folleto. **≥160 px de alto; no como favicon ni ícono de app.**
- `icon.svg` — ícono simplificado (corona sobre pin): favicon, pin destacado, tamaños pequeños (mín. 16 px). `icon-app.svg` / `icon-192/512.png` — versión app (cuadrado rojo, pin blanco). `icon-mono.svg` — una tinta.
- Logotipo: ancho mínimo digital **120 px**; margen de respeto **x = alto de la corona** en todos los lados.
- Prohibido: estirar, recolorear, girar, sombras/brillos, fondos de bajo contraste, isotipo completo en tamaño pequeño.
- En texto corrido: "Chalita" (no "CHALITA", no "Qué Chalita"). Pestaña: `Chalita · Mapa de Sucre`.

## Componentes y patrones (en `src/styles/base.css`)
- Botones: píldora, Montserrat 600 mayúsculas. `.btn--primary` (rojo), `.btn--accent` (dorado con texto tinta), `.btn--ink`, `.btn--ghost`.
- Cápsula de búsqueda flotante (patrón Airbnb), tarjetas con foto 16:10 y radio `--r-lg`, hoja inferior arrastrable en móvil / panel lateral de `--panel-w` en escritorio (patrón Uber/Google Maps).
- Objetivos táctiles ≥ `--tap` (44 px). Foco visible siempre (`--focus`).
- **Errores**: el rojo también es error → todo error lleva **ícono + texto claro** (`.msg--error`), jamás solo color.
- Movimiento: solo `--dur-*` y `--ease-*`; respetar `prefers-reduced-motion` (los tokens ya lo ponen a 0).

## Tono de voz
Cercana, local, alegre, confiable. Tuteo "de vecinos", frases cortas, español de Sucre; invitar, no vender; claro con la privacidad (explicar en una frase para qué se pide la ubicación); simple con los dueños de negocio (sin jerga técnica). Textos modelo (centralizados en `src/config/copy.js`):
- Bienvenida: *¿Ya viste Chalita? Descubre qué hay en Sucre hoy.*
- Búsqueda: *¿Qué se te antoja? Busca por nombre o por categoría.*
- Ubicación: *Compartir tu ubicación nos ayuda a mostrarte lo que tienes cerca. Puedes cambiarlo cuando quieras.*
- Sin resultados: *Aquí todavía no encontramos nada. Prueba con otra categoría o con una zona más grande.*
- Negocios: *Registra tu negocio gratis y que Sucre te encuentre.*
- Error: *No pudimos guardar los cambios. Revisa tu conexión e inténtalo de nuevo.*

## Checklist antes de dar una pantalla por terminada
1. ¿Cero valores sueltos fuera de tokens? 2. ¿Cada color de categoría acompañado de su nombre? 3. ¿Contraste AA (texto ≥ 4,5:1)? 4. ¿Táctiles ≥ 44 px y foco visible? 5. ¿Logo correcto para el fondo y con margen x? 6. ¿Texto en tono Chalita? 7. ¿Funciona a 360 px de ancho primero (mobile-first)?

## Mapa colonial (pergamino)
El mapa de la app se ve como un mapa colonial sobre pergamino. Es una **escena de dos capas**, no un filtro:
1. `.stage`: imagen del pergamino con alfa (borde irregular, quemado) en `public/brand/pergamino/pergamino-{portrait,landscape}.webp`, con una sombra suave horneada. Se apoya sobre `--stage-surface` (Tinta, `--brand-ink`) y, encima, la mesa de madera `--stage-table` (`public/brand/pergamino/mesa.webp`, tonos de marca; decisión de Erick): **nada de colores fuera de la paleta**. Estilo "colonial de hoy" (grano de papel, sello, arcos, reja) y sus assets: `docs/ASSETS-COLONIAL.md`.
2. `.map`: MapLibre con lienzo **transparente**, recortado con `public/brand/pergamino/mapmask-*.webp` (papel menos el borde quemado, con borde difuso). Colores del mapa base = aguadas y tinta sepia (`--map-*` en tokens.css, aplicados por `src/app/map/colonial.js`).
- **Pines, clústeres y colores de categoría NO cambian**: siguen siendo los del manual, sin tintes ni multiplicar.
- Orígenes en `design-src/pergamino/` (móvil y escritorio). Para cambiar el papel: reemplaza los orígenes y ejecuta `python scripts/pergamino.py` (Pillow + numpy). Regenera imagen y máscara juntas y estira solo el centro del papel para llegar a la proporción 9:19.5 (móvil) o 4:3 (escritorio).
- Imagen y máscara se estiran al 100 % de la misma caja (`background-size: 100% 100%`) para que borde y mapa nunca se desalineen.

## UI "colonial de hoy" (rediseño de la app, dic 2026 — decisión de Erick)
- Papel cálido en vez de blanco/gris puro: `--paper*`, `--rule*` (tokens 1c). Fichas en `--surface` (papel claro) sobre el panel `--panel-bg`. Navegación inferior en Tinta con dorado activo (`--nav-*`).
- **Tipografía de la app**: títulos h1–h4 en **Playfair Display** (`--font-title`, solo dentro de `body.app`); botones, chips, etiquetas y navegación siguen en Montserrat; texto en Inter. La landing conserva Montserrat. ⚠ El manual v1.0 solo define Montserrat/Inter: pendiente de validar con Pablo.
- Ornamentos mínimos: rombo dorado + filete bajo los títulos, filete dorado interior en el botón primario y la cápsula, fotos de fichas con recorte en arco (`--arch`). Sin reja (se probó y se descartó).
- Panel ocultable: en móvil la hoja tiene 4 posiciones (`hidden` baja hasta el fondo y deja la pestaña "Ver lugares"); en escritorio la pestaña `.side__tab` esconde el panel (`body.side-hidden`). Detalles y assets: `docs/ASSETS-COLONIAL.md`.

