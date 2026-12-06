# Sucre en pixel-art isométrico con IA — investigación (dic 2026)

Objetivo: tener una capa "Sucre ilustrada" (como el reel de las ciudades de España) con los negocios y eventos de Chalita encima.
Todo lo de abajo viene de fuentes públicas leídas el 2026-12-06. Lo marcado **(no verificado)** es inferencia mía.

## 1. Qué es lo del reel
No es un modelo 3D: son **imágenes 2D en proyección isométrica** (2:1), cortadas en teselas y servidas como un mapa con zoom.
Todas copian la idea de **isometric.nyc** (Andy Coenen, ene 2026). En España hay al menos:

| Proyecto | Quién | Datos de base | Extra |
|---|---|---|---|
| Tiny València (tinyvalencia.com) | Miguel Beltrán Sanz | Catastro (edificios), IGN PNOA (foto aérea y terreno), OSM; "referencia 3D: Google Photorealistic 3D Tiles vía Cesium ion" | búsqueda, metro/trenes/aviones/barcos, enlaces compartibles, 3 idiomas, gratis (Patreon) |
| Tiny Madrid (tinymadrid.app) | Shinferencia | malla 3D municipal © Ayuntamiento de Madrid | monumentos (Wikidata), conducir/sobrevolar/carreras, y "Pintar": el público edita zonas con IA y un juez IA decide |
| Tiny Barcelona | brunoqgalvao | no verificado (la página no cargó) | pines y modo vuelo (según directorio) |
| Isometric Málaga | Brosax | no verificado | visor OpenSeadragon |

No pude ver el reel (Instagram pide sesión) ni saber de cuál proyecto salen las capturas. La captura de Madrid es un render realista tipo mapa 3D, y las otras dos son versiones pintadas: es el paso "render real → IA lo pinta".

## 2. Cómo lo hizo isometric.nyc (el modelo de todos)
1. **Geometría de base**: empezó con edificios CityGML (cajas blancas) + satélite; falló (la IA alucinaba al conciliar). Pasó a la **API de Google 3D Tiles** renderizada con una **cámara ortográfica** en un visor web. Render de **1024×1024 px** por vista (ejemplo de config: azimut −15°, elevación −45°).
2. **IA**: Nano Banana Pro primero (50/50 de consistencia, lento y caro). Final: **Qwen/Image-Edit afinado en Oxen.ai con ~40 pares** entrada/salida, **~4 h y ~12 USD**. Inferencia en **GPU alquilada (Lambda, H100) a <3 USD/h → +200 generaciones/hora**, 28 pasos.
3. **Teselas sin costuras**: unidad = "cuadrante" de 512 px; cada llamada genera un bloque 2×2 (1024²). Cada nueva tesela se **genera dejando ya pintados los vecinos** (infill con máscara) y se entrena al modelo con esos casos (mezcla: completa 20 %, cuadrante 20 %, mitad 20 %, centro 15 %, franjas 10 %, rectángulos 15 %). Regla: nunca generar una celda con vecinos pintados por tres lados. Planificador "strip plan" que avanza en espiral/tiras desde un borde ya pintado.
4. **Infraestructura**: base SQLite de cuadrantes (lat/lng, render, resultado), app web para elegir/ver, cola con reintentos y varias instancias en paralelo; generación nocturna.
5. **Lo que la IA no hace bien**: **agua** (clasificador + corrección de color automática + retoque a mano en Affinity) y **árboles** ("caso patológico"). Los modelos **no detectan sus propios errores**, así que la revisión es manual. "El último 10 % costó el 90 %".
6. **Visor**: **OpenSeadragon** (pirámide de imágenes). Total estimado ~40 000 teselas (NYC entera). Todo el código lo escribió con agentes (Claude Code, Gemini CLI, Cursor).

No publican: ángulo exacto final, tamaño de salida, paleta/alineación a rejilla de pixeles, formato de la pirámide, costo total.
Tip general de los directorios: proyección **dimétrica 2:1 (~26,6°)**, cuantizar paleta y alinear a rejilla, pirámide con `vips dzsave`, `image-rendering: pixelated`.

## 3. Legal: el punto delicado
Las políticas de Google Map Tiles API (Photorealistic 3D Tiles) dicen, entre otras cosas:
- "Don't create content based on Google Maps Content" (ejemplos: construir modelos 3D, trazar rasgos desde imágenes).
- Solo "map visualizations"; prohíben "image analysis", "machine interpretation", "bulk download map tiles", uso sin conexión, y cachear fuera de lo permitido.
- Se puede renderizar y poner **tus propios** objetos encima si no están derivados de las teselas.
Entonces **generar un mapa pintado por IA a partir de renders de Google 3D Tiles es, como mínimo, zona gris y probablemente contra los términos**. isometric.nyc lo hizo así; Tiny València lo usa solo como "referencia" y construye con datos abiertos (Catastro, IGN). Para un producto con publicidad (geo-anuncios) **no recomiendo basar Chalita en Google 3D Tiles**.
Además, en la tabla de cobertura de Google, Bolivia aparece con una sola marca (2D) y no con el par 2D/3D de otros países **(inferencia, no verificado)**: puede que ni exista 3D fotorrealista de Sucre.
Precio de referencia: SKU Photorealistic 3D Tiles 6 USD por 1000 eventos facturables (hasta 100 000), 1000 gratis al mes.

## 4. Cómo lo haríamos en Sucre (datos propios, legales)
**Entrada = geometría que controlamos; la IA solo la "viste" de pixel-art.** Así la ciudad queda en su lugar (no inventa calles) y la IA solo decide el estilo.

Opciones de datos (se pueden combinar por zonas):
- **A. Fotogrametría con dron** (OpenDroneMap, gratis) del casco histórico: Plaza 25 de Mayo, Casa de la Libertad, Recoleta, Parque Bolívar… Da la mejor calidad (techos de teja, fachadas blancas). Hay que cumplir la **DGAC** (registro desde 200 g; autorización para trabajos aéreos; sin sobrevolar personas/edificios según una fuente; hay un boletín nuevo BR-108-2026 que **no pude leer**: confirmar con DGAC).
- **B. Cajas 3D** (OSM + huellas abiertas + alturas): **Open Buildings 2.5D Temporal** de Google Research trae huella y altura (resolución efectiva ~4 m, error medio de altura ~1,5 m, CC-BY 4.0 / ODbL, cubre Latinoamérica 2016-2023; verificar que incluya Sucre). Más terreno (DEM abierto). Calidad menor pero cubre toda la ciudad. El estilo de Sucre (casas bajas, blancas, teja roja) se presta.
- **C. Híbrido recomendado**: dron en el centro (la zona que importa al turista), cajas en el resto.

Pipeline (igual al de NYC, con nuestra geometría):
1. Renderizar con **Blender** (ya está instalado) o three.js: cámara ortográfica dimétrica 2:1, vistas de 1024², superpuestas al 50 %. (El render sale en proyección conocida: lat/lng ↔ píxel exacta.)
2. **Estilo**: dibujar/generar ~40 pares (render → pixel-art de Chalita con la paleta del manual), afinar **Qwen-Image-Edit** (o probar primero con ChatGPT/Nano Banana a mano en 1 km²).
3. Generar tesela a tesela con infill desde vecinos ya pintados; cola + GPU alquilada.
4. Corregir agua (el río/quebradas de Sucre son pocas), árboles (Sucre tiene varios parques) y bordes a mano. Cuantizar paleta y alinear a rejilla.
5. Cortar en pirámide WebP (`vips dzsave`) y servir estática en Cloudflare (R2/Pages): **0 peticiones al backend**, cacheable por el service worker.
6. **Visor**: mantener MapLibre y tratar el plano isométrico como un mapa plano: convertir lat/lng → píxel isométrico → "lng/lat falso" **(diseño propuesto, no probado)**; así los pines, clústeres, búsqueda y filtros actuales funcionan sin cambios. Interruptor "Mapa colonial / Sucre en pixel".

Orden de magnitud de costo **(extrapolación mía)**: NYC ≈ 40 000 generaciones para ~780 km² ⇒ ~50/km². Un casco urbano de ~10 km² serían ~500 generaciones ≈ 2–3 h de GPU ≈ menos de 10 USD, aun con reintentos. El costo real es el **tiempo de revisión manual** y la fotogrametría (si se hace).

## 5. Qué nos diferencia (idea de negocio)
- Los proyectos de España son "visores bonitos". Chalita puede ser el mapa **con negocios y eventos reales de Sucre encima**.
- **Geo-publicidad premium**: el negocio destacado aparece con **su fachada pintada en pixel-art** (y letrero/animación) en el mapa, además de la corona. Es el "producto pagado" natural.
- Eventos con animación en su lugar (feria, peña), modo "paseo" como Tiny Madrid, y capas de transporte local (micros) si hay datos.

## 6. Riesgos
- Agua y árboles: trabajo manual (lección de NYC).
- Consistencia de estilo en miles de teselas: por eso el infill con vecinos y el afinado.
- Licencias del modelo de IA y de las imágenes de entrada: revisar antes de publicar.
- Derechos de autor de salidas de IA y términos de cada modelo: revisar.
- No hay equipo/GPU local potente (GTX 750 Ti): usar GPU alquilada.

## Fuentes
- https://cannoneyed.com/projects/isometric-nyc y sus /tasks/004…019
- https://www.oxen.ai/blog/isometric-nyc
- https://abit.ee/en/artificial-intelligence/isometric-nyc-pixel-art-generative-ai-fine-tuning-ai-agents-coding-qwen-nano-banana-new-york-map-cre-en
- https://tinyvalencia.com/ · https://tinymadrid.app/credits.html · https://isometriccities.com/cities/ y /methods/ai-drawn/
- https://developers.google.com/maps/documentation/tile/policies · /usage-and-billing · https://developers.google.com/maps/coverage
- https://research.google/blog/open-buildings-25d-temporal-dataset-tracks-building-changes-across-the-global-south/
- https://www.dgac.gob.bo/ (boletines sobre drones)
