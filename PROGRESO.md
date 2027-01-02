# Chalita · Progreso

> Léeme primero cuando retomes ("continúa"). Actualizar después de cada avance y antes de "voy a parar".

## ESTADO ACTUAL (2027-01-01) — leer esto; lo de abajo es historia
Encargo "que el 3D de toda Sucre se sienta real": lista recorrida completa. Carpeta de trabajo: `D:\Erick\Que Chalita 3D` (worktree). Nada subido a GitHub. Detalle técnico y tabla real/estimado en `docs/VISTA-3D.md`.

| Paso | Estado |
|---|---|
| Fotos | 76 originales en la carpeta principal `design-src/fotos-sucre/` (no van en git); autores en `CREDITOS.md` |
| 1. Monumentos | 18 hitos comparados con foto desde ángulo parecido |
| 2. Plaza y Parque Bolívar | Caminos, fuentes, estatuas, bancas, faroles, rejas, palmeras y árboles |
| 3. Casas | Blancas, alturas del reglamento, teja, aleros con canes, balcones y puertas de madera, variadas |
| 4. Texturas | 15 capas Poly Haven (CC0) con relieve |
| 5. Luz | Sol desde el norte, sombras, oclusión, cielo, cerros y noche con ventanas y faroles |
| 6. Toda la ciudad | 12 × 12 km, 528 zonas, 100 242 edificios, menos detalle a lo lejos |
| 7. Alturas 2.5D | **Conseguidas sin cuenta**: el depósito es público (no hacía falta Earth Engine, como decía la tabla de abajo). 86 % de edificios |

Rendimiento (GTX 750 Ti): escritorio 20–27 ms por cuadro; celular **simulado en la misma PC** 12 ms. Hojas antes/ahora/foto: `design-src/comparaciones-3d/` (no van en git porque incluyen fotos ajenas).

**Falta:** medir en un celular real · iglesias menores y Alcaldía (sin fotos libres de la Alcaldía) · fachadas de casas comunes con fotos propias · límites oficiales de las áreas históricas (hoy son círculos) · parcelas del Catastro.

### Plaza 25 de Mayo rehecha y 3D en celular corregido (2027-01-02, rama `3d-realismo-datos-abiertos`, sin subir)
- Detalle y causas en `docs/VISTA-3D.md`. Comparación con fotos: `design-src/comparaciones-3d/24-plaza-25-de-mayo.jpg`.
- Falta: probar en un celular real y publicar. Hasta publicar, la web sigue con el fallo.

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

## Fase 2 — Realismo y rendimiento en celular (2026-12-31, continúa)

### Capturas base (antes de tocar nada)
3 capturas con Playwright + Chromium headless, `?3d=1`, sin cambios: vista general (la que trae por defecto al entrar), plaza 25 de Mayo (un salto de cámara con `flyCam`) y una calle/plaza de cerca (otro salto, pitch dentro de `maxPitch=62`). FPS medido con Chromium headless (software, sin GPU real): **~2 fps** — no es una cifra absoluta útil (no hay aceleración por hardware en este entorno), pero sirve de referencia relativa para comparar antes/después en esta misma máquina.

### Qué se ve más falso, de mayor a menor impacto
1. **Árboles.** Son esferas/icosaedros verdes repetidos sin variación de forma real (ver `treeGeometry` en `world.js`): misma silueta "brócoli", incluso en tono. A media y corta distancia es lo que más rompe la ilusión — más que las fachadas, que a esa distancia ya se ven razonables (variación de color, ventanas/balcones por código).
2. **Sin cielo real ni niebla de distancia.** El diorama es una capa sobre el mismo canvas del mapa, sin domo de cielo ni `scene.fog`; si la cámara mira hacia arriba se vería el fondo del mapa 2D, no un cielo. Dato curioso: `tokens.css` ya tiene `--scene-sky-top`, `--scene-sky-bottom` y `--scene-fog` definidos (para esto, se nota) pero **ningún archivo de `map3d/` los usa todavía** — quedó a medio hacer. Sin niebla, lo lejano no se "hunde" en la distancia: todo el casco se ve con la misma nitidez plana.
3. **Fachadas.** Ya tienen variación de color y detalle por código (ventanas, balcón, portón), pero sin zócalo oscuro ni sombra de alero; de cerca se nota un poco plano y sin oclusión en las esquinas.
4. **Monumentos.** Sorpresa positiva: la torre de la Catedral que sale en la foto de la plaza ya se ve bien (arcos, remate cónico). No es la prioridad más urgente comparado con árboles/cielo, pero conviene reforzar el que esté más pelado una vez atendido lo anterior.
5. **Modo noche.** Hoy el diorama no reacciona al cambio de tema oscuro de la app (confirmé que ningún `--scene-*` se redefine en el bloque `:root[data-theme="dark"]` de `tokens.css`).
6. **Texturas CC0 reales (teja/estuco/adoquín/piedra).** El material actual es 100 % procedural (shader con ruido, sin UV — `mesh.js` incluso borra el atributo `uv` de los árboles). Montar un pipeline de texturas de verdad es un cambio de arquitectura grande (hay que generar UVs por primitiva: cajas, techos a dos/cuatro aguas, muros con arcos…), no un ajuste rápido. Se evalúa aparte (ver más abajo) en vez de asumir que es lo primero que hay que hacer solo porque lo pidió Pablo en ese orden — las capturas dicen que los árboles y el cielo pesan más en "se ve falso" que la falta de textura de teja.

### 1. Árboles — hecho
`src/app/map3d/world.js`: 3 siluetas en vez de una sola copa repetida — redondo (ficus/molle), cónico (conífera, tronco alto y delgado) y copa ancha aplanada con tono lavanda (jacarandá de plaza). Se reparten por hash (60/22/18%), con una leve inclinación de tronco aleatoria para que no se vean todos "a plomo". Sigue 100% instanciado (un `InstancedMesh` por silueta presente en la zona, antes era uno solo) — sin tocar `build.py` ni la red. Nuevo token `--scene-tree-bloom` en `tokens.css`.
Comparado antes/después en los 3 ángulos: en la plaza y la calle ahora se ven claramente las 3 formas mezcladas (antes, solo esferas verdes idénticas); en la vista general no cambia nada relevante (los árboles son muy chicos a esa distancia). FPS igual (~2, Chromium headless sin GPU — no es una medida absoluta). Peso: el chunk `diorama` subió de 17,40 a 17,64 kB gzip (+0,24 kB) — nada.
`npm run check` y `npm run build` pasan.

### 2. Cielo + niebla — hecho
`src/app/map3d/world.js`: `skyDome(pal)` — esfera enorme (r=6000) con gradiente horizonte→cenit por shader (2 colores, sin textura), pintada primero y sin test de profundidad (`renderOrder=-20`) para que todo lo demás la tape, igual que ya hacía `shadowPlane`. `diorama.js`: se agrega al entrar al 3D y se fija `scene.fog = new THREE.Fog(pal.fog, SLAB*0.55, SLAB*1.75)`. Usa los tokens `--scene-sky-top/--scene-sky-bottom/--scene-fog` que ya estaban en `tokens.css` sin conectar.
Antes: con poco pitch/zoom se veía el fondo del mapa 2D (pergamino) en vez de cielo, y lo lejano se veía tan nítido como lo cercano. Después: capturé una vista ancha (zoom 14.6, pitch 62 — cerca del máximo del 3D) y se ve un degradado de cielo real arriba y las construcciones del borde del área cargada se difuminan hacia la niebla en vez de cortar en seco. En los 3 ángulos de referencia (general/plaza/calle, todos con bastante pitch) no se nota el cielo porque la ciudad llena el cuadro — es esperable, el efecto es para las vistas más abiertas. Sin errores de consola, sin artefactos (no tapa edificios, no hay "hueco negro"). Peso: diorama 17,64 → 17,89 kB gzip (+0,25 kB).
`npm run check` y `npm run build` pasan.

### 3. Fachadas: zócalo, alero, variedad de postigos — hecho
`src/app/map3d/shader.js` + `mesh.js` + `world.js`: nuevo atributo por vértice `aTop` (altura del alero de cada edificio, paralelo a `aBase`) para poder oscurecer el fragmento según su distancia al techo. En la fachada (`surface()`, material FACHADA):
- **Zócalo**: la planta baja se oscurece ~40% en su primer metro (regla del reglamento de áreas históricas: zócalo/base más oscura que el resto del muro).
- **Sombra de alero**: una franja oscura justo bajo el techo (el alero de hasta 1 m del reglamento proyecta sombra).
- **Postigos variados**: la mitad de los edificios usa postigos de madera (`uWood`) y la otra mitad verdes (`uShutter`), por edificio (no por ventana), para que no se vean clonados en una misma cuadra.
Bug real encontrado y corregido en el camino: `h21(vRnd * 3.0 + 11.0)` le pasaba un `float` a una función que espera `vec2` → el shader no compilaba (`WebGLProgram: Shader Error... no matching overloaded function`) y lo detectó el chequeo de errores de consola del script de capturas, no a simple vista. Corregido a `h21(vec2(vRnd * 3.0, 11.0))`.
**Quedó afuera a propósito**: oclusión ambiental real en las esquinas (geométrica, oscurecer donde se juntan dos muros). Requeriría subdividir cada cara de muro en 3 franjas (borde oscuro | centro | borde oscuro) en vez de un solo quad — más complejo que zócalo/alero y de menor impacto visual que lo ya hecho; queda pendiente para otra pasada si hace falta.
Comparado antes/después en los 3 ángulos + la vista panorámica: se nota el zócalo y la línea de sombra bajo el techo incluso a la distancia de la vista general. Sin errores de consola tras el arreglo. Peso: diorama 17,89 → 18,13 kB gzip (+0,24 kB).
`npm run check` y `npm run build` pasan.

### 4. Modo noche — hecho (con un límite real, documentado)
Sigue al interruptor de tema de la app (evento `chalita:theme`, el mismo que ya usa el mapa 2D). `tokens.css`: nuevas redefiniciones dentro del bloque `:root[data-theme="dark"]` ya existente — `--scene-sky-top/-bottom`, `--scene-fog`, `--scene-amb-sky/-ground`, `--scene-sun` (luna fría y tenue) y `--scene-glass` (ventana encendida, cálida).
Técnicamente hay dos tipos de color en el diorama:
- **Uniforms de material** (cristal/postigo/madera/herraje, cielo, niebla, luz): viven en objetos JS compartidos por referencia entre todas las zonas (`shader.js`: `setFacadeTint()`; `diorama.js`: `applyTheme()`). Cambian **en vivo**, sin reconstruir nada, incluidas las zonas ya cargadas — por eso las ventanas y el cielo si reaccionan al toque.
- **Color de vértice horneado por zona** (pared, techo, suelo, calle, árbol): se calcula una sola vez en `build.py`/al construir cada chunk (`buildChunk`) y queda fijo en el `BufferGeometry`. **No cambia con el tema** en esta sesión — haría falta reconstruir/recolorear cada zona ya cargada (`diorama.js` no guarda el JSON crudo de cada zona después de construirla, solo la geometría ya armada).
En la práctica esto se nota poco: bajar la intensidad de la luz ambiental/sol (1.35→0.55 y 3.4→0.85) ya oscurece todo lo suficiente para que se lea como de noche aunque el tono de pared no cambie. Probado forzando `localStorage['chalita:theme']='dark'` antes de cargar: cielo oscuro, niebla oscura, ciudad tenue, UI de la app también en modo oscuro (ya existente). Sin errores de consola.
**Pendiente si se quiere terminar del todo**: redefinir también `--scene-wall-*/--scene-roof-*/--scene-ground-*` para de noche, y un mecanismo para recolorear zonas ya cargadas (guardar el JSON crudo por zona o reconstruir `buildChunk` al cambiar de tema).
Peso: diorama 18,13 → 18,35 kB gzip (+0,22 kB). `npm run check` y `npm run build` pasan.

### 5. Texturas CC0 reales — revisado: Pablo pidió hacerlo ya, y se encontró un camino más barato que el planeado
La pasada anterior de esta fase había quedado en "se pospone" porque parecía necesitar UV nuevo por primitiva (cambio grande). Pablo pidió explícitamente no posponerlo más, y al implementarlo apareció un atajo real: **no hizo falta agregar UV a la geometría**. Cada material del shader (`surface()` en `shader.js`) ya calculaba una coordenada local plana para su ruido procedural (p. ej. `uv` de la sillería, `(cc,s)` de la teja, `(u,v)` de la fachada) — esa misma coordenada sirve para muestrear una textura real con `texture2D`. Cero cambios en `mesh.js`/`build.py`.

**Fuentes (Poly Haven, todas CC0 — sin atribución obligatoria por licencia, pero quedan anotadas igual):**
| Uso | Textura Poly Haven | Archivo final |
|---|---|---|
| Teja | `roof_tiles` | `public/brand/textures/teja.webp` |
| Pared/estuco | `painted_plaster_wall` | `pared.webp` |
| Piedra (sillería) | `large_sandstone_blocks` | `piedra.webp` |
| Calle/adoquín | `cobblestone_floor_001` | `calle.webp` |
| Vereda | `rectangular_paving` | `vereda.webp` |
| Pasto | `grass_ground` | `pasto.webp` |
| Tierra/suelo | `dry_ground_01` | `tierra.webp` |

Bajadas a 1K JPG y convertidas a WebP 512×512 (Pillow, calidad 72): **~185 KB en total para las 7**. Se cargan una sola vez al activar el 3D (`src/app/map3d/textures.js`, `loadSceneTextures()`), cacheadas por el service worker igual que el resto de `public/`.

**Técnica (`shader.js`):** función `detail(tex, uv, col, amt)` — normaliza el brillo de la textura (para no solo oscurecer) y la mezcla como "capa de detalle" sobre el color procedural existente (`amt` controla cuánto, y se atenúa con `lod` para no parpadear a la distancia, igual que ya hacía el ruido). Así se mantiene toda la variedad ya lograda (manchas por edificio, zócalo, alero, juntas de adoquín) y se le suma encima el detalle fotográfico real de la textura.
Se separaron **vereda** y **pasto** de la bolsa genérica `M.PLASTER` en la que venían mezclados con techos planos (nuevos índices `M.SIDEWALK` y `M.GRASS` en `mesh.js`), para no ponerles la misma textura por error.

Dos bugs reales de shader atrapados y corregidos por el chequeo de errores de consola del script de capturas (no a simple vista): `h21()` recibiendo un `float` en vez de `vec2`, y `mix(float, vec3, float)` sin overload válido en GLSL ES 1.00 (corregido a `mix(vec3(1.0), ...)`).

Comparado antes/después en los 3 ángulos de referencia: se ve el moteado real de la teja en los techos, piedra/adoquín con más variación orgánica en vez del patrón geométrico puro de antes. Sin errores de consola tras los arreglos. `npm run check`/`npm run build` pasan.

### 6. Créditos en pantalla — hecho
`src/app/map/map.js`: se suma `customAttribution` al `AttributionControl` de MapLibre que ya existía (antes solo mostraba lo del estilo OpenFreeMap/OSM). Al ser el mismo control persistente del mapa, se ve igual en 2D y en 3D — no hace falta un indicador aparte para la Vista 3D. Verificado leyendo el texto del panel de atribución expandido: `"Vista 3D: © Overture Maps Foundation, © OpenStreetMap contributors (ODbL), Google Open Buildings, Microsoft · Relieve: Copernicus DEM GLO-30 (UE/Copernicus) | OpenFreeMap © OpenMapTiles Data from OpenStreetMap"` — las dos fuentes aparecen juntas, como corresponde.
**Nota:** hoy la app no muestra ninguna foto de Wikimedia Commons (los hitos de `landmarks.js` están modelados a mano, las fotos solo se usaron como referencia visual al programar, no se insertan en la app) — por eso no hay crédito de fotógrafo/licencia individual todavía. **Si en algún momento se agrega una foto real de Commons** (p. ej. en la ficha de un lugar turístico), hay que sumar su autor/licencia específica en ese momento, no alcanza con el crédito genérico de arriba.

### Orden de trabajo decidido para esta fase (por impacto visual observado, no por la lista original)
1. Árboles con más variedad.
2. Cielo + niebla de distancia (los tokens ya existen, falta conectar).
3. Fachadas: zócalo, sombra de alero, oclusión en esquinas, más variedad de puertas/balcones.
4. Modo noche sincronizado con el tema oscuro.
5. Reforzar el monumento más pelado.
6. Evaluar texturas CC0 reales (decisión documentada, puede quedar para otra sesión dado el costo).
7. Veredas/jardines/fuentes de plaza, variedad de cerros — si alcanza el tiempo.
8. Créditos en pantalla (OSM/Overture/Copernicus/OpenFreeMap + fuentes de fotos/texturas si se usan).
9. Ampliar `SLAB` (world.js) y después `HALF` (build.py) — ya documentado en la Fase 1 que esto va al final porque es el cambio más riesgoso (toda la geometría de la "isla").

## Estado de la Fase 2 al 2026-12-31 (tarde) — primera pasada
Hecho y verificado (con capturas antes/después, `npm run check` + `npm run build`, sin errores de consola): árboles con 3 siluetas (#1), cielo + niebla (#2), zócalo/alero/postigos variados en fachadas (#3), modo noche sincronizado (#4), créditos en pantalla (#6). Todo commiteado en `3d-realismo-datos-abiertos` (rama de `main`, sin mergear, empujada a `origin`).

## Fase 2, segunda pasada: comparar contra fotos reales (2026-12-31, noche)
Pablo pidió explícitamente ya no posponer las texturas (hecho, ver punto 5 arriba) y agregó disciplina nueva: comparar cada monumento/calle contra una foto real (propias en `fotos-sucre/`, o Wikimedia Commons) desde el mismo ángulo, y anotar lo que falta en vez de inventar.

**Bloqueo real encontrado:** la carpeta `fotos-sucre/` que Pablo menciona **no existe todavía** en ningún lado accesible (se buscó en el proyecto, Descargas, Escritorio, Imágenes). Creé `design-src/fotos-sucre/` (vacía, seguro el patrón de `design-src/colonial/`) para que cuando Pablo ponga sus fotos ahí, se puedan usar. Mientras tanto, la comparación "foto real vs. 3D" para monumentos depende de fotos de Wikimedia Commons (con su autor/licencia anotados), nunca de Google Maps/Street View.

### Monumento nuevo: San Francisco — hecho, pero sin confirmar contra foto (anotado con honestidad)
Era uno de los 7 que Pablo nombró explícitamente y **no existía en absoluto** en `landmarks.js` (junto con Gobernación — ver siguiente paso). Se agregó:
- **Huella real**: no vino de una consulta nueva a Overpass (los mirrors públicos daban 406/"servidor ocupado" en varios intentos). En cambio se encontró en los datos de Overture **ya descargados y cacheados** en esta misma rama (`.cache/zona3d/building.geojson`, de la Fase 1): un polígono con `subtype:religious, class:church` a 30 m del centro de "Plaza San Francisco" (coordenadas confirmadas sí por Overpass, `overpass.kumi.systems`). Fuente: OSM vía Overture, licencia ODbL.
- **Composición arquitectónica**: buscada por la web (Wikipedia + fuentes turísticas) en vez de inventada: fachada barroca sobria, **dos torres desiguales** (izquierda de 3 cuerpos + cúpula, derecha de 2 cuerpos con la Campana de la Libertad — la que llamó a la revolución de 1809), planta octogonal (simplificada a cajas achatadas, igual que las demás torres del diorama), unidas por una espadaña escalonada en el primer cuerpo. Construida 1753-1793, torre de 1885.
- **Lo que es estimado, no verificado** (sin foto): la altura exacta de cada cuerpo, el color/textura fina, y **cuál lado de la huella da realmente a la calle** (la huella no lo deja claro; se eligió el lado corto más razonable, pero podría estar girado 180°).
- **Comparación antes/después: no se pudo confirmar visualmente esta sesión.** Encuadrar la cámara del diorama por script hacia un punto específico (en vez de dejar que el usuario arrastre/haga zoom a mano) resultó más frágil de lo esperado — 3 intentos con coordenadas distintas no lograron encuadrar las torres en una captura (sí se confirmó, las 3 veces, que la geometría nueva carga y renderiza **sin errores de consola**, que es lo mínimo de seguridad). Pendiente: verificar a simple vista abriendo la app y navegando a mano hasta la Plaza San Francisco.

### Lista de fotos que me faltan (ir sumando acá, no inventar sin esto)
- Todo lo que esté en `fotos-sucre/`: **la carpeta está vacía**. Sin fotos propias de Pablo todavía para ningún monumento ni calle.
- **San Francisco**: una foto frontal de la fachada (para confirmar altura real de cada cuerpo de las torres, color, y orientación — ver arriba).
- Fotos de ángulo específico (frontal, de calle, a la altura de una persona) de cada monumento — Wikimedia Commons trae sobre todo tomas generales o aéreas, no siempre el ángulo que hace falta para comparar 1 a 1 con la cámara del diorama.
- Fachadas de casas comunes del centro (no monumentos): sin cobertura abierta confirmada, ya lo señalaba el informe de Pablo — acá sí o sí hacen falta fotos propias para no inventar cantidad de pisos/balcones/puertas como si fueran reales.

## Siguiente paso exacto
**Gobernación** (Palacio de la Prefectura de Chuquisaca) es el otro monumento de la lista de Pablo que no existe todavía en `landmarks.js`. Repetir el mismo ciclo que con San Francisco: buscar su huella en `.cache/zona3d/building.geojson` (cerca de la Plaza 25 de Mayo, el palacio da directo a la plaza) o, si no está, consultar Overpass (`overpass.kumi.systems`, esperar ~15 s entre consultas por el límite de uso) por `amenity=townhall` u otro tag de gobierno; buscar su descripción arquitectónica por web antes de modelar; anotar qué queda estimado vs. sourced; intentar una captura de verificación pero sin insistir más de 2-3 veces si el encuadre por script no coopera — basta con confirmar `npm run build` y cero errores de consola, y queda para verificación visual manual.

### Nota sobre `SLAB`/ampliar el área (Fase 1, sigue pendiente)
En `src/app/map3d/world.js`, agrandar `SLAB` (hoy 1500) y revisar todo lo que depende de esa constante en `buildSlab()` (ventana de relieve, paredes de estrato por `BAND`, plinto y filete dorado a `S=SLAB+18`) y en `diorama.js` (recorte de pines `SLAB-25`, `radius()` con tope 2600). Probar primero con un valor intermedio (p. ej. 2500) antes de ir a 4000, y verificar con Playwright que no haya zonas flotando ni caída de rendimiento. Recién después subir `HALF`/`T_HALF` en `build.py` al mismo valor y regenerar datos (ya medido: ~1,5 min, pocos MB, no es el cuello de botella). Este paso queda al final de la Fase 2 a propósito.

## Notas técnicas de esta máquina
- `rasterio` 1.4.4 instalado (vía pip) — permite leer los COG de Copernicus por HTTP sin GDAL aparte.
- `numpy` y `overturemaps` instalados vía pip (no estaban).
- Red abierta hacia S3 (Terrarium, Copernicus, Overture) verificada el 2026-12-31.

## Realismo: texturas visibles y luz (2026-12-31, sesión de la cuenta principal)
- Causa de que las texturas no se notaran: `detail()` las dividía por su propia luminancia (anulaba el relieve) y el `lod` las apagaba a la distancia normal de cámara. Corregido en `shader.js`.
- Añadido: envejecimiento y musgo por techo, canales gruesos de teja, humedad en muros, oclusión al pie, manchas en suelo y calles, ventanas visibles desde más lejos.
- Sol más bajo y fuerte, menos luz de relleno (`diorama.js`).
- Sin medir: rendimiento en celular y modo noche tras este cambio.
- Siguiente: monumentos de la plaza con formas reales (faltan fotos en `design-src/fotos-sucre/`).

## Landing v2 «Sucre se despliega como un mapa de papel» (rama `landing-profesional`, 2027-01-01)
- HTML en `index.html`; estilos en `src/styles/landing.css` (base) y `src/styles/landing-cine.css` (escenas); valores en la sección 7 de `tokens.css`.
- `src/landing/landing.js` arranca menú, carrusel, Lenis y carga: `hero.js`, `guide.js` (pin guía), `intro.js`, `seam.js` (WebGL: papel quemado y tinta, un solo canvas), `cats.js`, `sweep.js`, `steps.js`, `business.js`, `privacy.js`, `faq.js`, `cta.js`, `magnet.js`.
- Las escenas fijadas usan `position: sticky` y alturas CSS, solo desde 1000×620 px. En celular hay versiones táctiles sin fijar.
- La intro sale en cada entrada o recarga, no al volver desde la app. Forzarla: `/?intro` (también enlazada en el pie).
- `prefers-reduced-motion` o sin JS: página normal, todo visible (probado).
- `scripts/landing_assets.py` genera `src/landing/streets.js` (calles reales) y `public/brand/landing/`. Créditos: `docs/CREDITOS-FOTOS.md` y pie de la página.
- Rendimiento medido (Chrome sin ventana, 1280): 2.ª pasada 59-60 fps; en la 1.ª visita Chrome compila sombreadores y queda un tirón de ~0,4 s cerca de Preguntas. `warm3d` en `landing.js` elimina los otros dos (tabla y planes).
- Falta: fotos reales de un negocio (2 huecos «Fotos» en la ficha), probar en celulares reales, decidir con Pablo el uso de las fotos CC BY-SA.

## Inicio nuevo: intro en video, carrusel 3D y privacidad (rama `landing-profesional`, 2027-01-01)
Orden: intro → portada (igual que antes) → «Todo Sucre, en una vuelta» → papel quemado y mesa de madera → resto.
- **Intro** (`src/landing/intro.js`): video de 5 s hecho en Blender con ~1.070 edificios reales del centro. El logo oficial va encima en HTML (no dentro del video) y vuela a la barra. Sale en cada entrada o recarga. Con datos limitados, sin red o con movimiento reducido se salta.
  Rehacerla: `python scripts/intro/datos.py CARPETA` → `blender -b --factory-startup -P scripts/intro/escena.py -- CARPETA h` (y `v`, ~5 min cada una) → `python scripts/intro/video.py FFMPEG CARPETA h` (y `v`). `HIT` debe valer lo mismo en `escena.py` e `intro.js`.
- **Carrusel** (`src/landing/vuelta.js`): WebGL 2 propio (5,5 kB gzip, sin React ni `ogl`). Inspirado en la demo de Codrops, sin copiar su código porque el repo no tiene licencia. 15 fotos en una imagen: `scripts/carrusel.py`. Cámara y giro: tabla `KEYS`. Sin WebGL o sin JS: lista con las mismas fotos.
- **Privacidad** (`src/landing/privacy.js`): las partículas forman tu nombre → código → grupo de 20 → 90 días → total. Los textos de las 4 capas no cambiaron.
- Medido (build, 1366×768, GTX 750 Ti): carrusel 60 fps; privacidad 57 fps con un tirón de ~0,27 s en la primera pasada. Falta probar en celulares reales.
- Por decidir con Pablo: la foto de la cueca es en blanco y negro y la de Tarabuco es de fuera de la ciudad; cambiar por fotos propias cuando haya.

### Cartas, letrero y sobres (2027-01-01)
- **Categorías** (`cats.js`): naipes de dos caras. Se dan vuelta con cursor, toque o teclado; el dorso enlaza a `/app.html?cat=…&q=…` (los subtipos salen de `src/config/categories.js`).
- **Registra tu negocio** (`business.js`, SVG `#local` en `index.html`): la casa se construye con el scroll y el letrero muestra lo que escribe la persona. Nombre y rubro pasan al registro por `sessionStorage chalita:letrero`; no se envían a ningún lado.
- **Preguntas** (`faq.js`, `landing.js`, CSS): cada `<details>` es un sobre con lacre. Sin JS queda como lista normal. Si una respuesta crece, revisar que quepa a 360 px.
- Las 76 fotos originales de `design-src/fotos-sucre/` (280 MB) no van en git, igual que en la rama 3D.
