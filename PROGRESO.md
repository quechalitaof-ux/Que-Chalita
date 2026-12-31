# Chalita · Progreso

> Léeme primero cuando retomes ("continúa"). Actualizar después de cada avance y antes de "voy a parar".

## Objetivo general (orden fijado por Pablo)
1. Sucre en 3D completo con datos abiertos: relieve real, todas las calles y edificios disponibles. Marcar alturas reales vs. estimadas.
2. Realismo: materiales, tejas, paredes blancas, luces/sombras/cielo, monumentos detallados. Carga por zonas, medir rendimiento en celular.
3. Mapa muy interactivo: tocar edificio/negocio → ficha; buscar y moverse.
4. Panel de negocios como app separada (otra entrada), comparte datos/cuentas con el mapa. Pagos simulados.

Reglas fijas: sin datos copiados de Google Maps/Street View (solo "mirar", nunca derivar). Privacidad en 4 capas y marca: ver `CLAUDE.md`.

## Rama
`3d-realismo-datos-abiertos` (desde `main`).

## Qué ya existía (antes de esta rama)
- Diorama 3D dentro del mapa (MapLibre + Three.js) con relieve (Terrarium/Mapzen), edificios/calles/parques/árboles de Overture Maps, hitos modelados a mano (`src/app/map3d/landmarks.js`), carga perezosa por zonas de 500 m, sombras condicionadas al equipo. Ver `docs/VISTA-3D.md`.
- App completa (mapa 2D + panel) con cuentas, negocio, admin, analítica — todo como vistas dentro de `app.html` (sin app separada todavía).
- Pablo trajo `docs/contexto` + un informe nuevo de fuentes de datos abiertas para Sucre (2026-12-31, guardado como referencia; ver sección "Fuentes" abajo).

## Fuentes de datos decididas para esta fase (del informe de Pablo, 2026-12-31)
| Capa | Fuente elegida | Motivo |
|---|---|---|
| Calles | OSM vía Overture `segment` | Ya en uso, buena cobertura |
| Edificios | Overture `building` (une OSM + Google Open Buildings + Microsoft) | Ya en uso |
| Alturas | Atributo real (`height`/`num_floors` de Overture) si existe; si no, estimación por el reglamento de áreas históricas + distancia al centro, **marcada como estimada** | Google Open Buildings 2.5D (ráster) solo se consigue vía Earth Engine → requiere cuenta Google Cloud; **no se usa sin autorización de Pablo** |
| Relieve | Copernicus GLO-30 (AWS, COG, sin cuenta) en vez de Terrarium | Más reciente, es el recomendado por el informe |
| Monumentos | A mano sobre huellas OSM + fotos Wikimedia Commons (ya en curso) | Sin derivar de Google 3D Tiles/Street View |
| Texturas/vegetación | Poly Haven / ambientCG (CC0) | Pendiente de integrar (fase 2) |

## Hecho en esta rama
- [x] Rama creada, `PROGRESO.md` iniciado.
- [x] `scripts/zona3d/build.py`: relieve Copernicus GLO-30 en vez de Terrarium (lee por ventana con `rasterio`/vsicurl, sin descargar la tesela entera; mismo formato de salida, no tocó el cliente). Base de la plaza: 2798 m (antes 2808 m con Terrarium — coherente).
- [x] `scripts/zona3d/build.py`: marca `real` (1/0) por edificio según si `height`/`num_floors` viene de Overture o es nuestra estimación. `index.json.heights` trae el conteo (`n`, `real`, `realPct`).
- [x] Forzado utf-8 al escribir los JSON de salida (evita mojibake en la atribución; no era un bug visible en el JSON final — `ensure_ascii` ya escapaba todo — pero es más correcto).
- [x] Botón "Alturas" en el FAB del 3D: tiñe en rojo los edificios estimados (shader: atributo `aEst` + uniform compartido `uShowEst`/`showEst` en `shader.js`, token `--scene-estimated`) y muestra un toast con el % exacto.
- [x] Regenerado `public/data/zona/` (36 zonas, 25 847 edificios, 2,5 MB). En la zona piloto solo 46 edificios (0,2%) traen altura medida — la inmensa mayoría queda marcada como estimada, tal como anticipaba el informe de Pablo.
- [x] Verificado con `npm run check`, `npm run build` y un smoke test con Playwright + Chromium headless: el 3D carga sin errores de consola, el botón de alturas tiñe/destiñe correctamente y el toast muestra el % real. Screenshots revisados a mano (no se guardan en el repo).
- [x] `docs/VISTA-3D.md` actualizado con la nueva fuente de relieve, el campo `real` y los pendientes vigentes.

## Intento de ampliar el área (2026-12-31) — revertido, con hallazgo importante
Probé subir `HALF`/`T_HALF` en `build.py` directamente. Costo de datos, nada preocupante:

| Radio (±) | Edificios | Zonas | Árboles | Tamaño | Tiempo total |
|---|---|---|---|---|---|
| 1,5 km (actual) | 25 846 | 36 | 1 848 | 2,5 MB | — |
| 2,5 km | 49 792 | 100 | 2 832 | 5,1 MB | 1m25s |
| 4 km | 76 525 | 253 | 3 861 | 8,0 MB | 1m36s |

**Pero lo revertí a 1,5 km antes de commitear los datos.** Razón: `SLAB = 1500` en `src/app/map3d/world.js` fija el tamaño de la "isla" visual del diorama (suelo, paredes de estrato, plinto) **sin importar cuántos datos haya** — `buildSlab()` recorta el relieve a esa ventana fija. Si se amplía solo `HALF` en `build.py`, las zonas más allá de 1,5 km igual se cargan (el gestor de zonas de `diorama.js` no filtra por `SLAB`) y se dibujan **flotando, sin suelo debajo**, porque la malla de terreno visible no llega hasta ahí. No es un problema nuevo de rendimiento: es que "más datos" y "isla más grande" son dos cambios distintos y hay que hacerlos juntos.

## Pendiente (por prioridad, no empezado todavía)
- **P1 resto — ampliar cobertura (el paso real):** agrandar `SLAB` en `world.js` (ground mesh, paredes de estrato, plinto, filete dorado — todo lo que depende de esa constante) y recién después subir `HALF`/`T_HALF` en `build.py` a juego. Revisar de paso: costo de la malla de terreno más grande (hoy 171×171 puntos a 1,5 km; a 4 km con la misma resolución de 20 m serían 421×421 ≈ 177 k vértices solo para el suelo, more allá de lo que se ve hoy — puede que convenga bajar la resolución del relieve lejos del centro, o cargar el suelo también por zonas en vez de una sola malla). Probar en celular real antes de fijar el tamaño final. Mostrar en pantalla la atribución (`index.json.attribution`) — hoy solo vive en el JSON, no se ve en la UI (gap legal ODbL). Confirmar con Overpass el conteo real de edificios con altura en toda Sucre (tarea para Pablo, ver su informe).
- **P2 Realismo:** materiales/tejas/paredes con texturas Poly Haven en vez de shader procedural puro; medir FPS/memoria en un celular real (hoy solo probado con GPU por software / Chromium headless).
- **P3 Interactividad:** tocar un edificio del diorama (no solo negocios) para ver info básica; mejorar búsqueda/filtros dentro del 3D.
- **P4 Panel de negocios como app separada:** nueva entrada (ej. `negocio.html` o subdominio) que comparta `src/services/backend` (cuentas/datos) con el mapa; hoy todo vive dentro de `app.html` (`views/business.js`, `views/admin.js`, `views/account.js`). Planificar separación de shell/router sin duplicar lógica de negocio.
- **Legal/datos:** pedir a la Jefatura de Catastro de Sucre parcelas, pisos y usos (por escrito, con permiso de uso) — tarea para Pablo, no para la IA. Decidir si Chalita será comercial (cambia el cuidado con ODbL). Google Open Buildings 2.5D (altura medida real en toda la ciudad) requiere cuenta de Google Earth Engine/Cloud — no se integró sin autorización de Pablo.

## Siguiente paso exacto
En `src/app/map3d/world.js`, agrandar `SLAB` (hoy 1500) y revisar todo lo que depende de esa constante en `buildSlab()` (ventana de relieve, paredes de estrato por `BAND`, plinto y filete dorado a `S=SLAB+18`) y en `diorama.js` (recorte de pines `SLAB-25`, `radius()` con tope 2600). Probar primero con un valor intermedio (p. ej. 2500) antes de ir a 4000, y verificar con Playwright (como en esta sesión) que no haya zonas flotando ni caída de rendimiento. Recién después subir `HALF`/`T_HALF` en `build.py` al mismo valor y regenerar datos (ya medido: ~1,5 min, pocos MB, no es el cuello de botella).
Aparte, más simple y sin esta dependencia: mostrar `index.json.attribution` en pantalla (requisito ODbL) — un texto pequeño visible solo en modo 3D, junto al botón de alturas.

## Notas técnicas de esta máquina
- `rasterio` 1.4.4 instalado (vía pip) — permite leer los COG de Copernicus por HTTP sin GDAL aparte.
- `numpy` y `overturemaps` instalados vía pip (no estaban).
- Red abierta hacia S3 (Terrarium, Copernicus, Overture) verificada el 2026-12-31.
