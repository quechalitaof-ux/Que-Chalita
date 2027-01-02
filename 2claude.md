# Resumen de sesión — 3D con datos abiertos (2026-12-31)

Rama: `3d-realismo-datos-abiertos` (desde `main`, sin mergear todavía). Objetivo trabajado: punto 1 del encargo de Pablo — "Sucre en 3D completo con datos abiertos: relieve real, todas las calles y edificios disponibles, marcar qué alturas son reales y cuáles estimadas".

## Punto de partida
Pablo trajo `Chalita - datos de Sucre.md`, un informe de investigación sobre qué fuentes abiertas usar (calles, edificios, alturas, relieve, catastro, licencias) para modelar Sucre en 3D sin copiar nada de Google Maps/Street View. La app ya tenía un diorama 3D funcionando (Three.js dentro del mapa, edificios/calles/árboles de Overture Maps, relieve de Terrarium/Mapzen, hitos modelados a mano) — ver `docs/VISTA-3D.md`.

## Qué se hizo

**1. Relieve real.** Se cambió la fuente del relieve de Terrarium (Mapzen) a **Copernicus DEM GLO-30**, tal como recomendaba el informe de Pablo: más reciente, de la Unión Europea, en AWS Open Data y sin necesidad de cuenta. Se lee por ventana con `rasterio` (vía `/vsicurl/`), sin descargar la tesela completa. Mismo formato de salida que antes, así que no hubo que tocar el cliente. Base de la plaza: 2798 m (antes 2808 m con Terrarium) — coherente.

**2. Marca de alturas reales vs. estimadas.** Cada edificio ahora lleva un campo `real` (1/0): es 1 si Overture trae el atributo `height` o `num_floors` (viene de OSM/Microsoft/Google), 0 si Chalita lo estimó con el reglamento del centro histórico + distancia a la plaza. En la zona piloto, solo 46 de 25 846 edificios (0,2 %) tienen altura medida — confirma lo que ya sospechaba el informe de Pablo.

**3. Botón "Alturas" en el 3D.** Nuevo botón flotante (junto a inclinar/girar, solo visible en modo 3D) que tiñe de rojo los edificios con altura estimada y muestra un aviso con el porcentaje exacto. Técnicamente: un atributo por vértice (`aEst`) más un uniform de shader compartido entre todas las zonas (`uShowEst`), así no hace falta reconstruir geometría al activarlo. Color en `tokens.css` (`--scene-estimated`), como exige el sistema de diseño.

**4. Verificación real, no solo lectura de código.** Se instaló Playwright + Chromium headless, se levantó la app con `npm run dev` y se probó en un navegador de verdad: el 3D carga sin errores de consola, el botón tiñe y destiñe los edificios correctamente, y el aviso muestra el porcentaje correcto. Se revisaron capturas de pantalla a mano (no quedaron en el repo).

**5. Intento de ampliar el área cubierta — revertido a propósito.** Se probó subir el radio de datos de ±1,5 km a ±2,5 km y a ±4 km. El costo de datos es bajísimo (1–2 min, 5–8 MB, 76 000+ edificios a los 4 km) — no era el problema. El problema real: `SLAB` en `src/app/map3d/world.js` fija el tamaño de la "isla" visual del diorama (suelo, paredes, peana) en ±1,5 km sin importar cuántos datos haya. Si solo se agranda el área de datos, los edificios más allá de la isla cargarían flotando, sin suelo debajo — una regresión visual real. Se revirtió a 1,5 km (el tamaño verificado) y se dejaron los números medidos y el paso exacto a seguir anotados en `PROGRESO.md`, para no tener que volver a medir esto.

**6. Corrección menor.** Se forzó codificación UTF-8 al escribir los JSON de salida del script (`build.py`), para evitar que acentos/símbolos (©, ó) se guardaran mal si alguna vez se desactiva el escape ASCII de `json.dump`.

## Commits de esta rama (6)
1. Inicia `PROGRESO.md` con el plan de 4 fases y las fuentes de datos decididas.
2. Relieve con Copernicus GLO-30 y marca de alturas reales vs. estimadas.
3. Botón "Alturas" en el 3D: marca en rojo los edificios con altura estimada.
4. Actualiza `PROGRESO.md` y `docs/VISTA-3D.md` con el avance de esta fase.
5. Anota por qué no se puede ampliar `HALF` sin tocar la isla del diorama.
6. Registra el intento de ampliar el área 3D y por qué se revirtió.

`npm run check` y `npm run build` pasan limpios en el estado final de la rama.

## Qué falta (visible en `PROGRESO.md`)
- **Del punto 1:** agrandar `SLAB` en `world.js` (y todo lo que depende de esa constante) antes de poder ampliar el área real cubierta; mostrar en pantalla la atribución ODbL/Copernicus (hoy solo vive en el JSON); pedirle a Pablo el conteo real de edificios con altura en toda Sucre vía Overpass (tarea suya, no de la IA).
- **Punto 2 (realismo):** materiales con texturas Poly Haven en vez de shader procedural puro; medir rendimiento en un celular real (solo se probó con GPU por software / Chromium headless).
- **Punto 3 (interactividad):** tocar un edificio del diorama (no solo negocios) para ver info básica.
- **Punto 4 (panel de negocios como app separada):** todavía vive dentro de `app.html` como vistas (`views/business.js`, `views/admin.js`, `views/account.js`); falta planificar la separación en otra entrada que comparta cuentas/datos.
- **Para Pablo, no para la IA:** decidir si Chalita será comercial (cambia el cuidado con las licencias ODbL); pedir por escrito a la Jefatura de Catastro de Sucre parcelas/pisos/usos; Google Open Buildings 2.5D (altura medida real en toda la ciudad) requiere cuenta de Google Earth Engine — no se activó sin su autorización.

Para seguir: decir "continúa" y la próxima sesión debe empezar leyendo `PROGRESO.md`.
