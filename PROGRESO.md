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
- [ ] `scripts/zona3d/build.py`: relieve Copernicus GLO-30 en vez de Terrarium.
- [ ] `scripts/zona3d/build.py`: marca `real` (1/0) por edificio según si la altura viene de un atributo o de nuestra estimación.
- [ ] Mostrar en pantalla la atribución (`index.json.attribution`) y el % de alturas reales vs. estimadas cuando el 3D está activo.
- [ ] Regenerar `public/data/zona/` con lo anterior y verificar visualmente.
- [ ] Ampliar el área cubierta (hoy ±1,5 km) lo que el rendimiento permita, de forma incremental.

## Pendiente (por prioridad, no empezado todavía)
- **P1 resto:** cobertura total de calles/edificios de Sucre (hoy solo ±1,5 km del centro); confirmar con Overpass el conteo real de edificios con altura (tarea que quedó pendiente para Pablo en su informe).
- **P2 Realismo:** materiales/tejas/paredes con texturas Poly Haven en vez de shader procedural puro; medir FPS/memoria en un celular real (hoy solo probado con GPU por software).
- **P3 Interactividad:** tocar un edificio del diorama (no solo negocios) para ver info básica; mejorar búsqueda/filtros dentro del 3D.
- **P4 Panel de negocios como app separada:** nueva entrada (ej. `negocio.html` o subdominio) que comparta `src/services/backend` (cuentas/datos) con el mapa; hoy todo vive dentro de `app.html` (`views/business.js`, `views/admin.js`, `views/account.js`). Planificar separación de shell/router sin duplicar lógica de negocio.
- **Legal/datos:** pedir a la Jefatura de Catastro de Sucre parcelas, pisos y usos (por escrito, con permiso de uso) — tarea para Pablo, no para la IA. Decidir si Chalita será comercial (cambia el cuidado con ODbL).

## Siguiente paso exacto
Editar `scripts/zona3d/build.py`: función `build_terrain()` → leer Copernicus GLO-30 (tile `Copernicus_DSM_COG_10_S20_00_W066_00_DEM`, ya verificado accesible sin cuenta) con `rasterio` (ya instalado) en vez de Terrarium; mantener el mismo formato de salida (`terrain.json`) para no tocar el cliente. Después, añadir el flag `real` al array de cada edificio y correr `python scripts/zona3d/build.py`.

## Notas técnicas de esta máquina
- `rasterio` 1.4.4 instalado (vía pip) — permite leer los COG de Copernicus por HTTP sin GDAL aparte.
- `numpy` y `overturemaps` instalados vía pip (no estaban).
- Red abierta hacia S3 (Terrarium, Copernicus, Overture) verificada el 2026-12-31.
