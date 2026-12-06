# Diorama 3D de Sucre (Three.js + GSAP) — dentro del mapa

El 3D **no es otra página**: es una capa personalizada de MapLibre (`type:'custom'`, `renderingMode:'3d'`) que dibuja con Three.js sobre el mismo canvas del mapa, encima del pergamino. El botón de cubo (`data-fab="3d"`) la enciende/apaga; `?3d=1` entra directo. Todo **por código** con datos abiertos, sin API 3D de pago y sin renders.

El diorama es una **loseta con suelo**: ±1500 m de relieve real (Terrarium/Mapzen) con paredes de estratos de tierra, plinto de tinta de marca y filete dorado, y una sombra suave sobre el pergamino. Así la ciudad "está sobre algo", no pintada en la imagen.

## Datos (script único, offline)
`python scripts/zona3d/build.py` (pip: overturemaps, pillow, numpy) genera `public/data/zona/`:
- **Edificios, calles, parques, árboles**: Overture Maps (huellas de Google Open Buildings + Microsoft + OSM). ~25 800 edificios y ~1 900 árboles en 36 zonas de 500 m (≈2,5 MB). Casi ninguno trae altura: se estima por zona/área (casco colonial 1–3 pisos) con semilla fija.
- **Relieve**: malla 171×171 (Terrarium). Alturas relativas a la plaza + desfase para que el punto más bajo quede sobre la base.
- `index.json`, `terrain.json`, `c_i_j.json` por zona. El service worker las cachea (stale-while-revalidate).
Atribución en pantalla: Overture/OSM (ODbL), Google Open Buildings, Microsoft, Mapzen.

## Cliente (`src/app/map3d/`)
- `diorama.js`: escena, luces, pines 3D (tamaño constante en pantalla, selección por proyección), gestor de zonas (carga perezosa según el centro del mapa), capa personalizada, cámara GSAP (`flyCam`, con compensación de elevación para que lo que ves quede centrado), animación "crece" por zona (`uGrow`), sombras solo en equipos potentes (`?sombras=1|0`).
- `world.js`: loseta (relieve, estratos, plinto, filete), zonas (edificios con fachada + techo a dos aguas/cuatro aguas/plano, calles con vereda, parques, árboles instanciados).
- `mesh.js`: constructor de mallas y primitivas (cajas, muros con arcos, techos, torres, barandas).
- `shader.js`: material procedural (ventanas, puertas, balcones, teja árabe, sillería, adoquín, ruido de terreno) sobre `MeshLambert`.
- `landmarks.js`: hitos modelados por código con huellas reales de OSM: Plaza 25 de Mayo (jardines, monumento, faroles), Catedral con torre-campanario, Casa de la Libertad (patio y arcada), San Felipe Neri, Mercado Central, torre de La Recoleta y mini Eiffel del Parque Bolívar.
- Dentro de la loseta, los pines 2D (y clústeres) se ocultan con filtro `within`; los dibuja la capa 3D a la altura del relieve.
- Colores: tokens `--scene-*` en tokens.css (un solo lugar).

## Pendiente / límites
- Alturas y tipo de techo son estimados; los hitos se aproximan con fotos y huellas, no son escaneos.
- Datos solo para ±1,5 km del centro; ampliar = correr el script con más área.
- Sombras y rendimiento en celulares reales sin probar (el panel de pruebas usa GPU por software).
- Mapa 2D: OpenFreeMap tiene pocos edificios en Sucre. Alternativa evaluada: extracto propio de Overture (PMTiles) — hay que alojarlo (la copia pública rota a los 60 días).
- Las posiciones de los lugares son de demostración (los turísticos ya apuntan a las coordenadas reales de OSM).
