# Diorama 3D de Sucre (Three.js + GSAP) — dentro del mapa

El 3D **no es otra página**: es una capa personalizada de MapLibre (`type:'custom'`, `renderingMode:'3d'`) que dibuja con Three.js sobre el mismo canvas del mapa, encima del pergamino. El botón de cubo (`data-fab="3d"`) la enciende/apaga; `?3d=1` entra directo. Todo **por código** con datos abiertos, sin API 3D de pago y sin renders.

El diorama es una **loseta con suelo**: ±1500 m de relieve real (Terrarium/Mapzen) con paredes de estratos de tierra, plinto de tinta de marca y filete dorado, y una sombra suave sobre el pergamino. Así la ciudad "está sobre algo", no pintada en la imagen.

## Datos (script único, offline)
`python scripts/zona3d/build.py` (pip: overturemaps, pillow, numpy, rasterio) genera `public/data/zona/`:
- **Edificios, calles, parques, árboles**: Overture Maps (huellas de Google Open Buildings + Microsoft + OSM). ~25 800 edificios y ~1 900 árboles en 36 zonas de 500 m (≈2,5 MB).
- **Alturas**: el atributo `height`/`num_floors` de Overture cuando existe (**real**, campo `real:1` del edificio); si no, se estima por zona/distancia al centro con el reglamento del centro histórico (**estimada**, `real:0`). En la zona piloto (±1,5 km de la Plaza 25 de Mayo) solo ~0,2 % de los edificios trae altura medida — ver `index.json.heights` para el conteo exacto. Botón "Alturas" en el 3D (ver Cliente) tiñe en rojo lo estimado.
- **Relieve**: malla 171×171, Copernicus DEM GLO-30 (AWS Open Data, sin cuenta, leído por ventana con `rasterio`/vsicurl — no se descarga la tesela entera). Alturas relativas a la plaza + desfase para que el punto más bajo quede sobre la base. Reemplazó a Terrarium/Mapzen (2026-12-31): mismo formato de salida, dato más reciente.
- `index.json` (incluye `heights: {n, real, realPct}` y la atribución), `terrain.json`, `c_i_j.json` por zona. El service worker las cachea (stale-while-revalidate).
Atribución (campo `attribution` de `index.json`, aún sin mostrar en pantalla — pendiente, ver abajo): Overture/OSM (ODbL), Google Open Buildings, Microsoft, Copernicus DEM GLO-30 (UE/Copernicus).

## Cliente (`src/app/map3d/`)
- `diorama.js`: escena, luces, pines 3D (tamaño constante en pantalla, selección por proyección), gestor de zonas (carga perezosa según el centro del mapa), capa personalizada, cámara GSAP (`flyCam`, con compensación de elevación para que lo que ves quede centrado), animación "crece" por zona (`uGrow`), sombras solo en equipos potentes (`?sombras=1|0`), marca de alturas estimadas (`markEstimated`, botón "Alturas" del FAB 3D en `main.js` → `map.js` → `shader.js` `uShowEst`/`showEst`, un único uniform compartido entre zonas).
- `world.js`: loseta (relieve, estratos, plinto, filete), zonas (edificios con fachada + techo a dos aguas/cuatro aguas/plano, calles con vereda, parques, árboles instanciados).
- `mesh.js`: constructor de mallas y primitivas (cajas, muros con arcos, techos, torres, barandas).
- `shader.js`: material procedural (ventanas, puertas, balcones, teja árabe, sillería, adoquín, ruido de terreno) sobre `MeshLambert`.
- `landmarks.js`: hitos modelados por código con huellas reales de OSM: Plaza 25 de Mayo (jardines, monumento, faroles), Catedral con torre-campanario, Casa de la Libertad (patio y arcada), San Felipe Neri, Mercado Central, torre de La Recoleta y mini Eiffel del Parque Bolívar.
- Dentro de la loseta, los pines 2D (y clústeres) se ocultan con filtro `within`; los dibuja la capa 3D a la altura del relieve.
- Colores: tokens `--scene-*` en tokens.css (un solo lugar).

## Pendiente / límites
- La gran mayoría de las alturas sigue siendo estimada (ver arriba); el tipo de techo también se infiere de la forma del polígono. Los hitos se aproximan con fotos y huellas, no son escaneos.
- Google Open Buildings 2.5D (altura medida en toda la ciudad, ~1,5 m de error) solo se consigue vía Google Earth Engine → requiere cuenta de Google Cloud; no se integró sin autorización de Pablo. Contactar a la Jefatura de Catastro de Sucre por parcelas/pisos reales es una tarea para Pablo, no para el pipeline.
- Datos solo para ±1,5 km del centro; ampliar = correr el script con más área (siguiente paso natural de esta fase).
- Falta mostrar en pantalla la atribución de `index.json.attribution` (ODbL/Copernicus) — hoy solo vive en el JSON.
- Sombras y rendimiento en celulares reales sin probar (el panel de pruebas usa GPU por software; sí se probó con Playwright + Chromium headless sin errores de consola).
- Mapa 2D: OpenFreeMap tiene pocos edificios en Sucre. Alternativa evaluada: extracto propio de Overture (PMTiles) — hay que alojarlo (la copia pública rota a los 60 días).
- Las posiciones de los lugares son de demostración (los turísticos ya apuntan a las coordenadas reales de OSM).
