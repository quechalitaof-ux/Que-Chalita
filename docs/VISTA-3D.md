# Sucre en 3D (Three.js + GSAP), dentro del mapa

El 3D **no es otra página**: es una capa personalizada de MapLibre que dibuja con Three.js sobre el mismo canvas. El botón de cubo (`data-fab="3d"`) la enciende y apaga; `?3d=1` entra directo. Todo sale de datos abiertos y código: sin Google Maps, Street View ni 3D Tiles, y sin recortes de fotos.

## Qué es real y qué es estimado
| Elemento | Origen | ¿Real? |
|---|---|---|
| Huellas de edificios, calles, parques | Overture Maps / OSM | Sí (en parte detectadas por satélite) |
| Relieve y cerros | Copernicus GLO-30 | Sí, a 30 m |
| Altura de 299 edificios | Etiquetada en OSM | Sí |
| Altura del 86 % | Google Open Buildings 2.5D (2023) | **Estimación** por satélite, error medio publicado ~1,5 m; recortada a 8 m (centro) y 10 m (transición) |
| Altura del resto | Reglamento de áreas históricas | **Estimada** |
| 7163 casas de frente de manzana donde faltaba huella | Generadas por el script | **Estimadas** |
| Límites de preservación intensiva y transición | Círculos de 620 y 1050 m desde la plaza | **Aproximados**, no son el plano oficial |
| Puertas, balcones, ventanas y colores de casas | Reglas del reglamento, al azar por casa | **Estimados** |
| Monumentos | Huella OSM; forma modelada a mano mirando fotos | Forma parecida; **medidas aproximadas** |
| Bancas, faroles, árboles, palmeras, torre y arco del parque | Mirando fotos | Posición **aproximada** |

El botón "Alturas" pinta en rojo todo lo que no es altura registrada.

## Datos (se generan sin conexión, en este orden)
1. `python scripts/zona3d/build.py`: 528 zonas de 500 m (±6 km) en `public/data/zona/`. ~5 min.
2. `python scripts/zona3d/alturas25d.py`: baja la ventana de Sucre de Open Buildings 2.5D a `.cache/ob25/` (depósito público, **sin cuenta**). Solo hace falta una vez.
3. `node scripts/zona3d/hitos.mjs`: huellas de monumentos, para no poner casas encima.
4. `python scripts/zona3d/lejos.py`: aplica alturas, limpia alrededor de monumentos y escribe la ciudad lejana (`lejos.bin`). ~1 min.

Las casas que quita el paso 4 solo vuelven repitiendo el paso 1.

## Cliente (`src/app/map3d/`)
- `diorama.js`: escena, luces, cámara, pines, carga por zonas y nivel de detalle (según distancia **y** altura de la cámara).
- `world.js`: terreno, cielo, casas, calles, parques, ciudad lejana. `trees.js`: árboles y palmeras.
- `landmarks.js` + `monumentos/`: 18 hitos. `kit.js`: piezas (arcos, columnas, cornisas, gradas, campanarios).
- `shader.js` + `textures.js`: material único con 15 capas Poly Haven (CC0), color y relieve.
- Colores: solo tokens `--scene-*` de `src/styles/tokens.css`.

## Revisar cambios
Con `npx vite --port 5199`:
- `node scripts/zona3d/captura.mjs <carpeta> [vistas] [--noche] [--movil] [--fps]`: capturas desde los ángulos de `vistas.json`.
- `python scripts/zona3d/comparar.py <antes> <ahora> <fotos> <salida>`: hojas antes / ahora / foto.
- `node scripts/zona3d/prueba-app.mjs [--movil]`: entra, marca alturas, toca un pin, cambia a noche, sale y vuelve a entrar.

## Límites
- **Falta medir en un celular real**: lo medido es un celular simulado en una PC.
- La Glorieta y las iglesias menores (Santa Bárbara, San Roque, San Sebastián, Santa Teresa) y la Alcaldía: la primera es aproximada; las demás siguen como casas comunes.
- Las posiciones de los negocios son de demostración.
