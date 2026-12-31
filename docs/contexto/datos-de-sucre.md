# Chalita - datos de Sucre

31 dic 2026 · @Qué Chalita

## Recomendación

Chalita se puede empezar con datos abiertos, sin pagar nada. El punto débil son las alturas y las fachadas de las casas comunes: ahí harán falta estimaciones, fotos propias y un pedido al municipio.

| Capa | Usar | Por qué |
| --- | --- | --- |
| Calles | OpenStreetMap | Trama y nombres se ven bien cubiertos |
| Edificios | Overture Maps | Ya une OSM con Google y Microsoft, y evita duplicados |
| Alturas | Google Open Buildings 2.5D, corregida con el reglamento y con pisos de OSM donde existan | Única altura calculada para toda la ciudad |
| Relieve | Copernicus GLO-30, desde AWS | Más reciente que SRTM y sin cuenta |
| Monumentos | Modelado a mano con Wikimedia Commons | Hay buen material de los principales |
| Casas comunes | Fachadas tipo, según el reglamento, y fotos propias | No hay cobertura abierta confirmada |
| Texturas y árboles | Poly Haven; ambientCG de complemento | CC0, sin obligación de citar |
| Google 3D Tiles y Street View | Solo mirar | Sus condiciones prohíben derivar modelos |

### Orden de trabajo

1. Armar una zona piloto alrededor de la Plaza 25 de Mayo.
2. Bajar calles, edificios y relieve de esa zona, y pasarlos a UTM 20S (EPSG:32720).
3. Suavizar el relieve: GLO-30 incluye techos y árboles, y puede levantar las casas dos veces.
4. Asignar alturas. Si falta el dato en el centro histórico, usar dos plantas y marcarlo como estimado.
5. Generar techos de teja con pendiente de 35 a 70 % y fachadas blancas.
6. Revisar a pie la zona piloto y recién después extender al resto de la ciudad.

### Licencias que hay que respetar

- **OSM y Overture (ODbL):** poner “© OpenStreetMap contributors” y citar las demás fuentes. Si se publica la base de datos derivada, va también con ODbL.
- **Copernicus:** incluir su aviso de atribución.
- **Google Open Buildings:** citar la fuente; elegir CC BY 4.0 u ODbL.
- **Commons:** guardar autor, enlace y licencia de cada foto.

Esto es un resumen práctico, no asesoría legal. Si Chalita va a ser comercial, conviene hacer revisar la parte de ODbL.

## 1. Calles y edificios

OSM sirve para las calles, pero no alcanza para los edificios: en el centro solo están dibujados sobre todo monumentos, iglesias, museos y colegios. El resto de las casas hay que tomarlo de Google Open Buildings, solo o a través de Overture.

| Fuente | Licencia | Formato | Resolución u origen | Fecha | Altura |
| --- | --- | --- | --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/#map=17/-19.04785/-65.2595) | ODbL (atribución; una base de datos derivada que se publique va con la misma licencia) | OSM XML, PBF, GeoParquet | Dibujo humano | Continua | Etiquetas opcionales: `height`, `building:levels` |
| [Overture Maps, edificios](https://docs.overturemaps.org/guides/buildings) | ODbL | GeoParquet | Une OSM, Microsoft, Google y otras; OSM tiene prioridad | Versión 2026-12-16.0 | Campo `height`, solo si la fuente lo trae |
| [Microsoft ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) | CDLA Permissive 2.0 | GeoJSON por líneas (.csv.gz) | IA sobre imágenes satelitales y aéreas de 2014 a 2024 | 2026-11-12 | Estimada; vacía o -1 si no se midió |
| [Google Open Buildings v3](https://sites.research.google/gr/open-buildings/) | CC BY 4.0 u ODbL, a elección | CSV con polígonos WKT | IA sobre satélite de alta resolución | Mayo de 2023 | No tiene |
| [Google Open Buildings 2.5D](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1?hl=en) | CC BY 4.0 u ODbL, a elección | Ráster | 4 m efectivos, entregado a 0,5 m | Anual, 2016 a 2023 | Sí, 0 a 100 m, estimada |

### Qué tan completa está Sucre

- **Calles en OSM: buena cobertura visual.** El mapa muestra trama continua, nombres, sentidos y semáforos en el centro, y también barrios periféricos.
- **Edificios en OSM: cobertura baja en el centro.** Alrededor de la Plaza 25 de Mayo la mayoría de las manzanas aparece con vacíos entre los edificios dibujados.
- **Google v3:** Bolivia está en su lista de países. Google advierte menos precisión donde las casas están pegadas unas a otras, que es el caso del centro histórico. Allí un polígono puede agrupar varias casas.
- **Microsoft:** su registro de cambios no menciona alturas nuevas para Bolivia. No se pudo confirmar cuántos edificios trae en Sucre.

Esta evaluación sale de mirar el mapa público de OSM el 31 de diciembre de 2026, no de un conteo.

### Cuántos edificios tienen altura

**Sin cifra todavía.** Las consultas de conteo quedaron bloqueadas (ver la sección final). La única fuente que da altura calculada para toda la ciudad es Open Buildings 2.5D. A 4 m efectivos sirve para distinguir uno, dos o más pisos de forma aproximada, no para medir una fachada.

Consulta lista para [Overpass Turbo](https://overpass-turbo.eu/), que no pide cuenta:

```
[out:json][timeout:90];
way["building"](-19.09,-65.32,-18.98,-65.20); out count;
way["building"]["height"](-19.09,-65.32,-18.98,-65.20); out count;
way["building"]["building:levels"](-19.09,-65.32,-18.98,-65.20); out count;
way["highway"](-19.09,-65.32,-18.98,-65.20); out count;
```

Devuelve cuatro números, en este orden: edificios, con altura, con pisos y tramos de vía.

## 2. Relieve

Copernicus GLO-30 es la mejor base gratuita. No apareció ningún modelo público más fino que cubra Sucre.

| Fuente | Licencia | Formato | Resolución | Fecha de los datos | Observación |
| --- | --- | --- | --- | --- | --- |
| [Copernicus GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) | Libre, con aviso de atribución | GeoTIFF, DTED | 30 m | 2011 a 2015; versión 2024\_1 | Error vertical menor a 4 m (90 %). Incluye edificios y árboles |
| [Copernicus GLO-30 en AWS](https://registry.opendata.aws/copernicus-dem/) | La misma | GeoTIFF en la nube | 30 m | Edición 2021 | Descarga sin cuenta |
| [SRTM 1 arcosegundo](https://doi.org/10.5066/F7PR7TFT) | Distribución abierta de USGS; el catálogo no declara una licencia formal | GeoTIFF, BIL, DTED | 30 m | Febrero de 2000 | Más antiguo |
| [NASADEM](https://catalog.data.gov/dataset/nasadem-merged-dem-global-1-arc-second-v001-1b167) | Acceso público; el catálogo no declara una licencia formal | HGT, NetCDF4 | 30 m | Febrero de 2000, reprocesado | Mejor que SRTM original |
| [ALOS AW3D30](https://developers.google.com/earth-engine/datasets/catalog/JAXA_ALOS_AW3D30_V4_1) | Gratis, también para uso comercial, según las condiciones de JAXA | GeoTIFF | 30 m | Versión 4.1, abril de 2024 | Descargar de JAXA pide registro; su sitio estaba caído al consultarlo |

### Cuidado con el “DEM de 12,5 m”

El archivo de altura que acompaña a ALOS PALSAR se ve más fino, pero no lo es. La propia NASA/ASF [aclara](https://forum.earthdata.nasa.gov/viewtopic.php?p=17929) que es otro modelo remuestreado y que no debe usarse como modelo de elevación.

### Modelos bolivianos

- **IGM:** existe la [carta 1:50.000 de Sucre](https://maps.princeton.edu/catalog/princeton-cr56n284d), hoja 6536 IV, de 1976. El catálogo la marca como restringida.
- **Municipio:** hay un [estudio geológico y mapa de riesgos de los 40 cuadrantes urbanos](https://gacetamunicipalsucre.gob.bo/docs/normas/resolucion/17956/res.-adm.-2264-2022-ejec.pdf). Es una pista para preguntar si usó topografía detallada.

Con 30 m se representan bien los cerros y la pendiente general, pero no gradas, muros ni desniveles de una calle.

## 3. Catastro

El municipio tiene un catastro digital, pero no encontré ninguna descarga pública de parcelas, alturas ni usos. Hay que pedirlo. Lo que sí es público, y sirve mucho, es el reglamento del centro histórico: fija alturas, techos y colores.

| Fuente | Qué hay | Condiciones |
| --- | --- | --- |
| [Jefatura de Catastro Multifinalitario](https://sucre.bo/jefatura-de-catastro-multifinalitario/) | Describe el registro gráfico y georreferenciado de inmuebles. La página no ofrece visor ni descargas | No publica condiciones de entrega de datos |
| [Reglamento de la Ley de Catastro 236/22](https://colegioarquitectoschuquisaca.org/wp-content/uploads/2023/04/REGLAMENTO-A-LA-LEY-DE-CATASTRO-236-22.pdf) | El certificado catastral incluye uso del suelo; el registro incluye superficie construida | Se tramita por inmueble. No apareció un artículo sobre entrega masiva a terceros, aunque la lectura fue parcial |
| [Portal de servicios del municipio](https://serviciosdigitales.sucre.bo/) | Seguimiento de trámites catastrales | Consulta de trámites, no de mapas |
| [GeoBolivia](https://geobolivia.planificacion.gob.bo/) | Portal nacional que se presenta como datos oficiales de acceso abierto | No respondió al consultarlo; licencia por capa sin confirmar |

En la parte que pude leer de un [directorio externo de las capas de GeoBolivia](https://directory.spatineo.com/service/13012/) hay predios y manzanas de La Paz y El Alto, y ninguna capa de parcelas de Sucre. El listado estaba cortado, así que falta confirmarlo en el portal.

### Reglas útiles para modelar el centro histórico

Del [Reglamento de Áreas Históricas de Sucre](https://colegioarquitectoschuquisaca.org/wp-content/uploads/2023/04/REGLAMENTO-DE-AREAS-HISTORICAS-1.pdf):

| Regla | Preservación intensiva | Transición |
| --- | --- | --- |
| Altura máxima | 2 plantas y 8 m (art. 31) | 3 plantas y 10 m (art. 63) |
| Techo | Teja colonial, pendiente de 35 a 70 % (arts. 36 y 37) | Teja colonial, hasta 70 % (art. 68) |
| Fachada | Blanca; gris o pastel solo en molduras (art. 35) | Blanca; gris o pastel solo en molduras (art. 67) |
| Alero | Vuelo de hasta 1 m, con canes (art. 33) | Vuelo de hasta 1 m, con canes (art. 65) |
| Balcón | Hasta 2 m de largo y 0,50 m de ancho (art. 32) | Igual (art. 64) |

Los colores fueron ajustados después por la [Ordenanza 056/02](https://gacetamunicipalsucre.gob.bo/docs/normas/ordenanza/34692/om-056-02.pdf), que habla de una gama de blancos.

Fuera del centro, [Correo del Sur publicó en 2019](https://correodelsur.com/panorama/20190707_permisos-que-cumplir-para-construir-una-vivienda.html) alturas máximas de fachada de 7, 10 o 12 m según la zona de expansión.

> ⚠️ Son máximos legales, no alturas medidas. Hay edificios anteriores, monumentos y construcciones que no los cumplen.

## 4. Fotos de fachadas

Wikimedia Commons sirve ya para los edificios importantes. Para las casas comunes hará falta tomar fotos propias, porque no se pudo confirmar cobertura de calles en Mapillary ni KartaView.

| Fuente | Licencia | Qué hay de Sucre | Límites |
| --- | --- | --- | --- |
| [Wikimedia Commons, edificios de Sucre](https://commons.wikimedia.org/wiki/Category:Buildings_in_Sucre,_Bolivia) | Varía por archivo; revisar cada ficha | 74 archivos directos y 16 subcategorías | Casi todo monumentos; tamaños muy desiguales, de 280 a 6.000 px |
| [Mapillary](https://mapillary.com/legal) | CC BY-SA 4.0 en las fotos | Sin confirmar: el mapa no cargó | La API pide registrar una aplicación; prohíbe la extracción no aprobada |
| [KartaView](https://wiki.openstreetmap.org/wiki/KartaView) | CC BY-SA 4.0 en las fotos | Sin confirmar: el mapa no cargó | Sin descarga por lotes, según la wiki de OSM (dato de 2020) |

### Lo más útil de Commons

| Edificio | Archivos |
| --- | --- |
| [Castillo de La Glorieta](https://commons.wikimedia.org/wiki/Category:Castillo_de_La_Glorieta) | 97 |
| [Convento de La Recoleta](https://commons.wikimedia.org/wiki/Category:Convento_de_La_Recoleta,_Sucre) | 34 |
| [Casa de la Libertad](https://commons.wikimedia.org/wiki/Category:Casa_de_la_Libertad,_Sucre) | 31 |
| [Iglesias de Sucre](https://commons.wikimedia.org/wiki/Category:Churches_in_Sucre,_Bolivia) | 28, más 8 subcategorías |
| [Palacio de la Prefectura](https://commons.wikimedia.org/wiki/Category:Palacio_de_la_Prefectura_de_Chuquisaca) | 28 |
| [Mercado Central](<https://commons.wikimedia.org/wiki/Category:Central_Market_(Sucre)>) | 13 |

> ⚠️ Si una textura se recorta de una foto CC BY-SA, esa textura hay que publicarla con la misma licencia y citar al autor. Mirar la foto para modelar a mano evita gran parte de ese problema, pero conviene citarla igual.

## 5. Texturas y modelos CC0

Poly Haven cubre casi todo lo necesario. Su [licencia CC0](https://polyhaven.com/license) permite uso comercial, modificación y redistribución sin citar. [ambientCG](https://docs.ambientcg.com/license/) tiene las mismas condiciones y sirve de complemento.

| Material | Recurso | Resolución máxima | Ancho real |
| --- | --- | --- | --- |
| Teja | [Roof Tiles](https://polyhaven.com/a/roof_tiles) | 16K | 2 m |
| Teja vieja | [Clay Roof Tiles 02](https://polyhaven.com/a/clay_roof_tiles_02) | 8K | 2,5 m |
| Teja con musgo | [Ceramic Roof 01](https://polyhaven.com/a/ceramic_roof_01) | 8K | 3,5 m |
| Encalado liso | [White Plaster 02](https://polyhaven.com/a/white_plaster_02) | 8K | 1 m |
| Encalado gastado | [White Plaster Rough 02](https://polyhaven.com/a/white_plaster_rough_02) | 8K | 1 m |
| Muro pintado envejecido | [Painted Plaster Wall](https://polyhaven.com/a/painted_plaster_wall) | 16K | 2 m |
| Piedra en muro | [Stone Wall 04](https://polyhaven.com/a/stone_wall_04) | 8K | Ver ficha |
| Sillares de arenisca | [Large Sandstone Blocks](https://polyhaven.com/a/large_sandstone_blocks) | Ver ficha | 3 m de alto |
| Adoquín | [Cobblestone Floor 001](https://polyhaven.com/a/cobblestone_floor_001) | Ver ficha | 2,4 m |
| Losas y adoquines | [Paving Stones, ambientCG](https://ambientcg.com/) | Hasta 12K en algunas | Ver ficha |

### Vegetación

| Recurso | Uso | Licencia |
| --- | --- | --- |
| [Jacaranda Tree](https://polyhaven.com/a/jacaranda_tree) | Árbol realista para plazas; muy pesado, hay que simplificarlo | CC0 |
| [Naturaleza, Poly Haven](https://polyhaven.com/models/nature) | 13 árboles y 29 plantas realistas | CC0 |
| [150 LowPoly Nature Models, Quaternius](https://quaternius.itch.io/150-lowpoly-nature-models) | Relleno liviano, estilo simplificado | CC0 |

No apareció un molle CC0. Habrá que modelarlo o adaptar otro árbol.

Para llenar miles de casas, conviene usar texturas de 1K o 2K. Las de 8K y 16K solo rinden en edificios vistos de cerca.

## 6. Google Photorealistic 3D Tiles

No sirve como fuente para Chalita, cubra o no a Sucre: sus condiciones prohíben extraer, calcar o crear modelos 3D a partir de su contenido.

| Pregunta | Respuesta |
| --- | --- |
| ¿Cubre Sucre? | **Sin confirmar.** Google da relieve 3D en todo el mundo, pero edificios 3D solo en zonas marcadas en su [mapa de cobertura](https://developers.google.com/maps/documentation/javascript/3d/coverage?hl=es-419). No pude usar el buscador de ese mapa |
| ¿Cuánto cuesta? | 1.000 eventos gratis al mes; después, 6 USD por cada 1.000 hasta 100.000, y baja por tramos hasta 2,40 USD ([precios](https://developers.google.com/maps/billing-and-pricing/pricing?hl=en_US), actualizados el 16 de diciembre de 2026) |
| ¿Cómo se mide el uso? | Una solicitud inicial permite hasta tres horas de visualización ([límites](https://developers.google.com/maps/documentation/tile/usage-and-billing?authuser=6)) |
| ¿Qué permite? | Mostrar el mapa en línea con atribución y superponer objetos 3D propios |
| ¿Qué prohíbe? | Guardar, usar sin conexión, extraer datos, calcar y crear modelos 3D o de terreno ([políticas](https://developers.google.com/maps/documentation/tile/policies?hl=es-419)) |

Street View [sí tiene imágenes de Sucre](https://virtualstreets.org/index.php/2025/09/23/google-street-view-returns-to-bolivia-after-a-decade/), tomadas en su primera campaña boliviana, que empezó a fines de 2014. Sirve para mirar qué falta, no para calcar ni sacar texturas.

## Dónde me quedé / qué sigue

Los seis puntos están investigados y guardados. Quedan cinco datos sin confirmar y un pedido al municipio.

### Qué se bloqueó

| Dato | Qué pasó |
| --- | --- |
| Conteo de edificios y alturas en Sucre | Overpass no respondió en un servidor y otro tenía bloqueada por exceso de uso la dirección compartida; ohsome ahora exige una clave gratuita |
| Cantidad de edificios de Overture, Microsoft y Google | Sus servidores de descarga no son accesibles desde esta sesión |
| Cobertura de Mapillary y KartaView | Sus mapas no cargaron |
| Capas de Sucre en GeoBolivia | El portal no respondió |
| Cobertura de Google 3D en Sucre | El buscador del mapa oficial no se pudo operar |

No se creó ninguna cuenta, no se aceptaron condiciones, no se enviaron formularios y no se compró nada. No se descargó contenido de Google Maps ni de Street View.

### Pendientes para ti

- [ ] Pegar la consulta de la sección 1 en [Overpass Turbo](https://overpass-turbo.eu/) y anotar los cuatro números. No pide cuenta.
- [ ] Buscar “Sucre, Bolivia” en el [mapa de cobertura de Google](https://developers.google.com/maps/documentation/javascript/3d/coverage?hl=es-419). Azul significa que hay edificios 3D.
- [ ] Abrir [Mapillary en Sucre](https://www.mapillary.com/app/?lat=-19.0478&lng=-65.2595&z=14) y ver si hay líneas verdes en el centro.
- [ ] Entrar a [GeoBolivia](https://geobolivia.planificacion.gob.bo/) y buscar “Sucre”, “predios” y “manzanas”.
- [ ] Pedir por escrito a la Jefatura de Catastro parcelas, número de pisos y usos, y preguntar por ortofoto y curvas de nivel. Pedir también permiso escrito de uso y publicación.
- [ ] Decidir si Chalita será comercial, porque cambia el cuidado con las licencias.

### Qué sigue

1. Completar los conteos.
2. Descargar la zona piloto.
3. Medir en ella cuántos edificios faltan y cuántos tienen altura.
4. Hacer la lista de calles que necesitan fotos propias.
