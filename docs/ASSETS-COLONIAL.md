# Chalita · Estilo "colonial de hoy" — assets, prompts y qué va en código

Adaptación del manifiesto de assets CHARCAS (idea de UI colonial) a Chalita. Regla de la marca: **mucho blanco, rojo protagonista, dorado solo acento** (skill `chalita-design`). Lo colonial entra como *piel*, no como estructura.

## 1. Principio: estructura de hoy, piel de ayer

| De hoy (siempre) | Colonial (acento, con medida) |
|---|---|
| Cápsula de búsqueda, chips, hoja inferior, botones píldora, Montserrat + Inter, radios y sombras de `tokens.css` | Mapa sobre pergamino y diorama 3D (ya hecho) |
| Superficies blancas / gris claro, rojo y dorado de marca | Grano de papel *casi invisible* (4–8 %) sobre superficies grandes |
| Pines por categoría del manual | Fotos de lugares emblemáticos con recorte en **arco** |
| Íconos funcionales en trazo uniforme (SVG) | Sello de lacre para "Visitado / Guardado" (una sola vez, con animación) |
| | Divisor de reja / teja en línea fina, ilustración de línea del perfil de Sucre en portada y estados vacíos |

**Para que no parezca un juego antiguo — no hacer:**
- Pergamino en cada tarjeta, texturas arrugadas, bordes quemados fuera del mapa.
- Filtro sepia sobre fotos de negocios (las fotos de negocios se ven naturales; solo los hitos llevan un tono sutil por código).
- Cinta washi, clips, flores secas, caligrafía, tipografías con serif decorativo, biseles y sombras de "objeto físico".
- Más de **2 elementos colonial por pantalla**. Si una pantalla tiene mapa + sello + reja + papel, sobra.

## 2. Qué va en CÓDIGO (igual que CHARCAS, más lo nuestro)

Botones, chips, tabs, switches, inputs, modales, tooltips, calendario, íconos funcionales (SVG trazo uniforme, `src/lib/icons.js`), pines por categoría (`src/app/map/pins.js` los lee de `--cat-*`), ruta, clústeres, ubicación, y toda la animación (GSAP/Three).
Además, por código y no por imagen: **divisor de reja y patrón de teja** (SVG repetido en CSS), **recorte en arco** de fotos (`clip-path`/`border-radius: 50% 50% 0 0 / 30% 30% 0 0`), **grano de papel** (overlay con `mix-blend-mode: multiply`), **sello estampado** (máscara del `icon-mono.svg` sobre el disco de lacre, con sombra interior → el emblema es *el de la marca*, no uno inventado).

## 3. Lo que ya tenemos (no se vuelve a generar)

| Recurso | Archivo |
|---|---|
| Pergamino + máscara de mapa (móvil/escritorio) | `public/brand/pergamino/` (`scripts/pergamino.py`) |
| Mesa de madera en tonos de marca | `public/brand/pergamino/mesa.webp` (`scripts/mesa.py`) |
| Logos, isotipo, íconos de app | `public/brand/` (fijos) |
| Pines por categoría y corona dorada | `src/app/map/pins.js` (fijos) |
| Mapa colonial vectorial (no tile de imagen) | `src/app/map/colonial.js` + tokens `--map-*` |
| Ciudad 3D con hitos | `src/app/map3d/` |

Por eso **se descartan** del manifiesto CHARCAS: `pin-brand*.svg` (los pines son del manual y fijos), `base-tile-sucre*.jpg` (el mapa es vectorial + 3D, una imagen fija no hace zoom ni se actualiza), `signature-mark.png` (no se inventan variantes de marca) y el emblema "arco + sol" del sello (se usa el icono de Chalita).

## 4. Lo que SÍ hay que generar (lista corta, por prioridad)

Carpeta destino: `public/brand/colonial/`. Formato final **WebP**; yo hago la conversión, recorte y fondo transparente con script (`scripts/assets.py`, Pillow) al recibir los originales en `design-src/colonial/`. Textura *tileable*: la hago yo con un desplazamiento y mezcla de bordes, no hace falta herramienta online.

### P1 · Para el look base (4 archivos)
| Archivo | Uso | Tamaño |
|---|---|---|
| `papel-algodon.webp` | grano sobre hoja inferior, cápsula, tarjetas grandes | 512², tileable, ≤ 60 KB |
| `papel-envejecido.webp` | portada, modales especiales, estados vacíos | 512², tileable |
| `lacre-base.png` | disco de cera sin estampar (sello "Visitado") | 256², transparente |
| `skyline-sucre.svg` (o PNG) | encabezado / estados vacíos; línea tinta, recolorable | ancho 1200 |

### P2 · Para dar identidad de Sucre (3–6 archivos)
| Archivo | Uso |
|---|---|
| `foto-*.webp` (hitos) | tarjetas de hitos, 16:10, **fotos reales** (ver nota) |
| `reja-patron.svg` | divisor fino (si se vectoriza bien; si no, lo dibujo en SVG a mano) |
| `balcon-sucre.png` (opcional) | detalle de ilustración de línea para la portada de "Negocios" |

### P3 · Opcional (solo si hace falta la función)
`sello-postal.png` — para un futuro "Pasaporte de Sucre" (coleccionar sellos por lugar visitado).

## 5. Prompts para ChatGPT (copiar y pegar)

Cada bloque es **completo y autosuficiente**: cópialo entero (botón de copiar del bloque) y pégalo en ChatGPT, sin añadir nada. Un prompt = una imagen. Guarda el resultado con el nombre indicado en `design-src/colonial/`. Si el resultado sale con texto, borde o sombra, pega después: `Repítela exactamente, pero sin texto, sin borde y sin sombra.`

### 5.1 `papel-algodon` → `design-src/colonial/papel-algodon.png`
```
Flat-lay macro photo of plain cotton rag paper, very light warm cream, soft fiber texture barely visible, filling the entire frame edge to edge, perfectly even lighting, no shadows, no creases, no vignette, no border, no text, no watermark. Square image, 2048x2048.
```

### 5.2 `papel-envejecido` → `design-src/colonial/papel-envejecido.png`
```
Flat-lay photo of lightly aged paper, pale honey-cream tone, very faint foxing spots and a few soft fibers, filling the entire frame edge to edge, even lighting, clean edges with no stains near the borders, no creases, no vignette, no border, no text, no watermark. Square image, 2048x2048.
```

### 5.3 `lacre-base` → `design-src/colonial/lacre-base.png`
```
A realistic sealing wax disc in deep red, perfectly circular, smooth glossy surface with a soft highlight, slightly raised rim, completely blank (nothing stamped or engraved on it), product photo lighting, centered, isolated on a pure flat white background, no drop shadow outside the disc, no text, no watermark. Square image, 2048x2048.
```

### 5.4 `skyline-sucre` → `design-src/colonial/skyline-sucre.png`
```
Clean single-weight ink line illustration of the skyline of Sucre, Bolivia, "the white city": whitewashed church towers and domes, terracotta tile roofs, the Recoleta hills in the background. Uniform thin black lines, no shading, no color fills, no text, isolated on a pure white background. Wide panoramic format, 3:1.
```

### 5.5 `reja-patron` → `design-src/colonial/reja-patron.png`
```
A seamless horizontal repeating border strip of wrought-iron window grille scrollwork from colonial Bolivia, thin dark lines, flat, one color (black), no shading, no text, isolated on a pure white background. Wide strip format, 8:1.
```

### 5.6 `balcon-sucre` → `design-src/colonial/balcon-sucre.png`
```
Clean ink line drawing of a wooden colonial balcony with a carved railing on a whitewashed wall, Sucre, Bolivia. Uniform thin black lines, no shading, no color, no text, isolated on a pure white background. Square image, 2048x2048.
```

### 5.7 `sello-postal` (opcional, solo para el futuro "Pasaporte") → `design-src/colonial/sello-postal.png`
```
A vintage postage stamp with perforated edges, a simple engraving of a white colonial church tower, muted red ink, lightly worn, photographed flat and centered, isolated on a pure white background, no text, no numbers, no price, no watermark. Square image, 2048x2048.
```

### 5.8 Fotos de hitos — NO se generan con IA
Un mapa de Sucre lo van a mirar sucrenses: una Catedral "inventada" se nota. Usar **fotos reales** (Wikimedia Commons o fotos nuestras), con atribución en la ficha:
- Plaza 25 de Mayo · Casa de la Libertad · Catedral Metropolitana · Convento San Felipe Neri · Mirador de La Recoleta · Parque Bolívar · Mercado Central.
- Recorte 16:10, WebP 800 px, ≤ 80 KB. El "tono postal" se aplica **por código** (`filter` leve + velo `--photo-tone`), así se ajusta desde `tokens.css` sin tocar la imagen.

## 6. Cómo se aplica en pantalla (mapa, no catálogo)

| Pieza | Hecho con |
|---|---|
| Cápsula de búsqueda flotante | código + grano `papel-algodon` al 5 % |
| Chips de categoría | código (nombre + color del manual) |
| Mapa | MapLibre colonial + pergamino/mesa + diorama 3D (ya existe) |
| Hoja inferior de un lugar | código; foto con recorte en arco para hitos; fotos normales para negocios |
| Marca "Visitado / Guardado" | `lacre-base` + icono de Chalita estampado + animación de caída (GSAP) |
| Estados vacíos y bienvenida | `skyline-sucre` + texto en tono Chalita |
| Divisores en listas largas | reja fina por código |
| Botones y controles | 100 % código, sin textura |

## 7. Tokens que se añaden cuando lleguen los archivos (solo en `tokens.css`)

`--paper-grain` (url), `--paper-grain-opacity` (0.06), `--photo-tone` (velo cálido sobre hitos), `--seal-size`, `--seal-wax`, `--arch-radius`, `--divider-reja` (url). Nada de valores sueltos en componentes.

## 8. Orden de trabajo propuesto
1. Generas P1 (4 imágenes) y las dejas en `design-src/colonial/`.
2. Yo las proceso (tileable, recorte, transparencia, WebP) y las conecto a tokens: cápsula, hoja inferior, sello "Visitado".
3. Se prueban 3 pantallas (mapa, ficha de lugar, vacío) a 360 px y escritorio; se baja o sube el grano según se vea.
4. Fotos reales de hitos y reja (P2).

## 9. Estado (2026-12-09)
Recibidos y procesados (`python scripts/assets.py` → `public/brand/colonial/`): papel-algodon, papel-envejecido, lacre-base, skyline-sucre, reja-patron, balcon-sucre, sello-postal. Originales en `design-src/colonial/`.
En uso: grano en cápsula y panel (`--paper-grain-opacity`), perfil de Sucre en estados vacíos, reja como divisor bajo los títulos, sello de lacre con el ícono de Chalita al guardar un lugar (detalle). Pendientes de usar: `papel-envejecido` (portada/modales), `balcon-sucre` (Negocios), `sello-postal` (futuro Pasaporte), fotos reales de hitos.

## 10. Diseño del desplegable, el buscador y las categorías (concepto colonial de hoy)

**Principio:** papel claro + tinta + un solo acento dorado. Nada oscuro en el menú; el colonial está en el *borde del papel*, el *arco* y la *tipografía serif*.

| Pieza | Diseño | Estado |
|---|---|---|
| **Desplegable (hoja)** | Hoja de papel crema con grano; borde superior de papel *deshilachado* (deckle) en vez de recto; asa en forma de arco de medio punto; títulos en Playfair con rombo dorado; fichas con foto en arco | Papel, grano, rombo y arco de fotos ya están. **Borde superior deckle = imagen (prompt A)** |
| **Buscador** | Etiqueta de papel con doble filete dorado fino, ícono de Chalita a la izquierda, texto en serif; al enfocar, filete en tinta | Filete y serif ya están. **Etiqueta con bordes de papel = imagen (prompt B), opcional** |
| **Categorías** | Etiquetitas de papel con pin + nombre (siempre el nombre); activa = papel más oscuro con subrayado dorado (no negro) | Ya aplicado en código; con prompt B pueden usar el mismo borde de papel |
| **Menú inferior** | Claro: papel crema, filete dorado arriba, ícono activo en rojo | Ya aplicado |
| **Mesa** | Madera clara y discreta; el pergamino casi llena la pantalla | Ya aplicado (`scripts/mesa.py`, `--sheet-pad`) |

### Prompt A — borde superior del desplegable → `design-src/colonial/hoja-borde.png`
```
A wide horizontal strip of cream cotton paper seen straight on from above. The TOP edge is softly deckled, irregular and feathered like hand-torn rag paper; the rest of the strip is flat, clean, evenly lit paper with very faint fiber texture. A very subtle soft shadow under the top edge. Centered, isolated on a pure flat white background, no text, no ink, no folds, no watermark. Panoramic 6:1 format.
```

### Prompt B — etiqueta de papel (buscador y categorías) → `design-src/colonial/etiqueta-papel.png`
```
A single blank rectangular slip of cream cotton paper with gently deckled, slightly irregular hand-torn edges on all four sides, flat clean paper surface with very faint fiber texture, a very soft thin shadow underneath, seen straight on from above, perfectly centered, isolated on a pure flat white background, no text, no ink, no folds, no watermark. Wide 3:1 format.
```

Cuando lleguen los dos, yo los proceso (`scripts/assets.py`: recorte del fondo blanco y WebP) y los conecto con `border-image` (9 cortes) para que el borde de papel se estire a cualquier tamaño sin deformarse, con tokens `--paper-edge` y `--paper-label`.

**Estado (hoja-borde y etiqueta-papel):** recibidas y conectadas. `scripts/assets.py` las recorta, las tiñe al tono del panel (`--paper`) y, en el borde, las espeja para repetirlas sin costura. Buscador = etiqueta con `border-image` (`--paper-label`, `--label-bw`); desplegable móvil = borde rasgado (`--paper-edge`, `--edge-h`). Las categorías quedan en código (con 12 px de borde de papel no cabe el texto).

## 11. Categorías = cartelas grabadas (hecho en código) + prompt opcional para más realismo
Implementado: marco SVG de 9 cortes (`--cartela`, `--cartela-on`, `--cartela-bw` en tokens.css) con doble filete de tinta sepia, esquinas ochavadas y puntos en los rincones; texto en Playfair, mayúsculas pequeñas, efecto de tipografía prensada. La activa usa papel más oscuro. Sin textura de papel, así no se apilan papeles.

**Opcional (si quieres un marco dibujado a mano, más "grabado de época")** — pásalo y yo lo recorto y lo uso en lugar del SVG:
```
A single empty ornamental cartouche frame in the style of 18th-century Spanish colonial engraved maps: a thin double border line in dark sepia ink with small notched corners and tiny corner dots, delicate and minimal, centered, flat paper-cream interior with no text, isolated on a pure flat white background, no shadow, no watermark. Wide 3:1 format.
```
Guardar como `design-src/colonial/cartela.png`.

## 12. Medallones de categoría — prompts para ChatGPT (imagen) y Nano Banana (versión 3: colores coloniales apagados)
Ajustes de esta versión según tu referencia: esmalte en **tonos coloniales envejecidos** (mostaza, rosa cochinilla, azul añil, verde pátina, rojo ladrillo), **color relleno también dentro del escudo**, **sin puntos ni adornos sueltos**, **cinta grande abajo con el nombre como énfasis** y **símbolo propio de cada categoría**.
**Para que salgan iguales:** genera primero Gastronomía; luego en el *mismo chat* sube esa imagen y escribe antes de cada prompt: `Usa la imagen adjunta como referencia exacta de estilo, borde, escudo, corona, laurel y cinta; cambia solo el color del esmalte, el símbolo y la palabra.` Si sale mal una letra: `The ribbon text is misspelled. Redraw the identical medallion with the ribbon text exactly: "PALABRA", letter by letter: P-A-L-A-B-R-A.`
**Versión A** = nombre en la cinta (para landing). **Versión B** = cinta en blanco: el nombre lo pongo yo en código, siempre bien escrito (recomendada para los botones, donde el texto sería ilegible a 60-70 px).
**Colores:** son versiones apagadas de los del manual (naranja, rosa, azul, verde, rojo). Los pines del mapa mantienen el color original; yo igualo el matiz por código si hace falta.
### 12.1 Gastronomía (#C9962B)
**A — con texto**
```
A single round collectible enamel-and-brass medallion coin, seen perfectly straight on from above, centered, 1:1 square image, in the style of antique geographical-society medals and the engraved coins shown in the reference image. Polished aged-brass outer rim with an ornate engraved filigree border of fine scrollwork and tiny leaves. The whole inner field AND the interior of the central shield are filled with smooth glossy vitreous enamel in warm antique mustard-ochre (#C9962B) - a muted, aged, sun-faded colonial tone, never neon, never flat saturated. In the center a brass-outlined heraldic shield showing a covered silver serving dish (cloche) with a fork and a spoon crossed behind it, drawn in fine brass-gold engraved linework with subtle raised metallic relief, and clearly related to the category 'Gastronomía'. A small brass crown above the shield and two laurel branches wrapping the shield on both sides. At the bottom, a large curled brass ribbon banner that is the visual emphasis of the design, carrying the word "GASTRONOMÍA" in large, crisp, engraved serif capitals, dark brown on cream, perfectly legible and centered, spelled exactly G-A-S-T-R-O-N-O-M-Í-A (accent on the I). No dots, no stars, no confetti, no extra tiny decorations scattered around, no extra symbols. Rich metallic highlights, crisp micro-detail, soft studio lighting, soft shadow beneath the coin only, isolated on a pure flat white background, no table, no props, no other text, no watermark.
```
**B — sin texto**
```
A single round collectible enamel-and-brass medallion coin, seen perfectly straight on from above, centered, 1:1 square image, in the style of antique geographical-society medals and the engraved coins shown in the reference image. Polished aged-brass outer rim with an ornate engraved filigree border of fine scrollwork and tiny leaves. The whole inner field AND the interior of the central shield are filled with smooth glossy vitreous enamel in warm antique mustard-ochre (#C9962B) - a muted, aged, sun-faded colonial tone, never neon, never flat saturated. In the center a brass-outlined heraldic shield showing a covered silver serving dish (cloche) with a fork and a spoon crossed behind it, drawn in fine brass-gold engraved linework with subtle raised metallic relief, and clearly related to the category 'Gastronomía'. A small brass crown above the shield and two laurel branches wrapping the shield on both sides. At the bottom, a large curled brass ribbon banner that is the visual emphasis of the design, left completely blank, with no letters at all. No dots, no stars, no confetti, no extra tiny decorations scattered around, no extra symbols. Rich metallic highlights, crisp micro-detail, soft studio lighting, soft shadow beneath the coin only, isolated on a pure flat white background, no table, no props, no other text, no watermark.
```
### 12.2 Entretenimiento (#B4475E)
**A — con texto**
```
A single round collectible enamel-and-brass medallion coin, seen perfectly straight on from above, centered, 1:1 square image, in the style of antique geographical-society medals and the engraved coins shown in the reference image. Polished aged-brass outer rim with an ornate engraved filigree border of fine scrollwork and tiny leaves. The whole inner field AND the interior of the central shield are filled with smooth glossy vitreous enamel in deep dusty colonial rose, like aged cochineal pink (#B4475E) - a muted, aged, sun-faded colonial tone, never neon, never flat saturated. In the center a brass-outlined heraldic shield showing two theater masks, comedy and tragedy, overlapping, in front of a draped stage curtain, drawn in fine brass-gold engraved linework with subtle raised metallic relief, and clearly related to the category 'Entretenimiento'. A small brass crown above the shield and two laurel branches wrapping the shield on both sides. At the bottom, a large curled brass ribbon banner that is the visual emphasis of the design, carrying the word "ENTRETENIMIENTO" in large, crisp, engraved serif capitals, dark brown on cream, perfectly legible and centered, spelled exactly E-N-T-R-E-T-E-N-I-M-I-E-N-T-O. No dots, no stars, no confetti, no extra tiny decorations scattered around, no extra symbols. Rich metallic highlights, crisp micro-detail, soft studio lighting, soft shadow beneath the coin only, isolated on a pure flat white background, no table, no props, no other text, no watermark.
```
**B — sin texto**
```
A single round collectible enamel-and-brass medallion coin, seen perfectly straight on from above, centered, 1:1 square image, in the style of antique geographical-society medals and the engraved coins shown in the reference image. Polished aged-brass outer rim with an ornate engraved filigree border of fine scrollwork and tiny leaves. The whole inner field AND the interior of the central shield are filled with smooth glossy vitreous enamel in deep dusty colonial rose, like aged cochineal pink (#B4475E) - a muted, aged, sun-faded colonial tone, never neon, never flat saturated. In the center a brass-outlined heraldic shield showing two theater masks, comedy and tragedy, overlapping, in front of a draped stage curtain, drawn in fine brass-gold engraved linework with subtle raised metallic relief, and clearly related to the category 'Entretenimiento'. A small brass crown above the shield and two laurel branches wrapping the shield on both sides. At the bottom, a large curled brass ribbon banner that is the visual emphasis of the design, left completely blank, with no letters at all. No dots, no stars, no confetti, no extra tiny decorations scattered around, no extra symbols. Rich metallic highlights, crisp micro-detail, soft studio lighting, soft shadow beneath the coin only, isolated on a pure flat white background, no table, no props, no other text, no watermark.
```
### 12.3 Turismo (#2F5F8F)
**A — con texto**
```
A single round collectible enamel-and-brass medallion coin, seen perfectly straight on from above, centered, 1:1 square image, in the style of antique geographical-society medals and the engraved coins shown in the reference image. Polished aged-brass outer rim with an ornate engraved filigree border of fine scrollwork and tiny leaves. The whole inner field AND the interior of the central shield are filled with smooth glossy vitreous enamel in antique indigo colonial blue, like old Talavera tile (#2F5F8F) - a muted, aged, sun-faded colonial tone, never neon, never flat saturated. In the center a brass-outlined heraldic shield showing a whitewashed colonial church bell tower with a small dome and cross, and a compass rose in the sky behind it, drawn in fine brass-gold engraved linework with subtle raised metallic relief, and clearly related to the category 'Turismo'. A small brass crown above the shield and two laurel branches wrapping the shield on both sides. At the bottom, a large curled brass ribbon banner that is the visual emphasis of the design, carrying the word "TURISMO" in large, crisp, engraved serif capitals, dark brown on cream, perfectly legible and centered, spelled exactly T-U-R-I-S-M-O. No dots, no stars, no confetti, no extra tiny decorations scattered around, no extra symbols. Rich metallic highlights, crisp micro-detail, soft studio lighting, soft shadow beneath the coin only, isolated on a pure flat white background, no table, no props, no other text, no watermark.
```
**B — sin texto**
```
A single round collectible enamel-and-brass medallion coin, seen perfectly straight on from above, centered, 1:1 square image, in the style of antique geographical-society medals and the engraved coins shown in the reference image. Polished aged-brass outer rim with an ornate engraved filigree border of fine scrollwork and tiny leaves. The whole inner field AND the interior of the central shield are filled with smooth glossy vitreous enamel in antique indigo colonial blue, like old Talavera tile (#2F5F8F) - a muted, aged, sun-faded colonial tone, never neon, never flat saturated. In the center a brass-outlined heraldic shield showing a whitewashed colonial church bell tower with a small dome and cross, and a compass rose in the sky behind it, drawn in fine brass-gold engraved linework with subtle raised metallic relief, and clearly related to the category 'Turismo'. A small brass crown above the shield and two laurel branches wrapping the shield on both sides. At the bottom, a large curled brass ribbon banner that is the visual emphasis of the design, left completely blank, with no letters at all. No dots, no stars, no confetti, no extra tiny decorations scattered around, no extra symbols. Rich metallic highlights, crisp micro-detail, soft studio lighting, soft shadow beneath the coin only, isolated on a pure flat white background, no table, no props, no other text, no watermark.
```
### 12.4 Deporte (#5B8444)
**A — con texto**
```
A single round collectible enamel-and-brass medallion coin, seen perfectly straight on from above, centered, 1:1 square image, in the style of antique geographical-society medals and the engraved coins shown in the reference image. Polished aged-brass outer rim with an ornate engraved filigree border of fine scrollwork and tiny leaves. The whole inner field AND the interior of the central shield are filled with smooth glossy vitreous enamel in muted olive-sage colonial green, like aged patina (#5B8444) - a muted, aged, sun-faded colonial tone, never neon, never flat saturated. In the center a brass-outlined heraldic shield showing a classic soccer ball resting on a small winner's laurel branch, with a small trophy cup beside it, drawn in fine brass-gold engraved linework with subtle raised metallic relief, and clearly related to the category 'Deporte'. A small brass crown above the shield and two laurel branches wrapping the shield on both sides. At the bottom, a large curled brass ribbon banner that is the visual emphasis of the design, carrying the word "DEPORTE" in large, crisp, engraved serif capitals, dark brown on cream, perfectly legible and centered, spelled exactly D-E-P-O-R-T-E. No dots, no stars, no confetti, no extra tiny decorations scattered around, no extra symbols. Rich metallic highlights, crisp micro-detail, soft studio lighting, soft shadow beneath the coin only, isolated on a pure flat white background, no table, no props, no other text, no watermark.
```
**B — sin texto**
```
A single round collectible enamel-and-brass medallion coin, seen perfectly straight on from above, centered, 1:1 square image, in the style of antique geographical-society medals and the engraved coins shown in the reference image. Polished aged-brass outer rim with an ornate engraved filigree border of fine scrollwork and tiny leaves. The whole inner field AND the interior of the central shield are filled with smooth glossy vitreous enamel in muted olive-sage colonial green, like aged patina (#5B8444) - a muted, aged, sun-faded colonial tone, never neon, never flat saturated. In the center a brass-outlined heraldic shield showing a classic soccer ball resting on a small winner's laurel branch, with a small trophy cup beside it, drawn in fine brass-gold engraved linework with subtle raised metallic relief, and clearly related to the category 'Deporte'. A small brass crown above the shield and two laurel branches wrapping the shield on both sides. At the bottom, a large curled brass ribbon banner that is the visual emphasis of the design, left completely blank, with no letters at all. No dots, no stars, no confetti, no extra tiny decorations scattered around, no extra symbols. Rich metallic highlights, crisp micro-detail, soft studio lighting, soft shadow beneath the coin only, isolated on a pure flat white background, no table, no props, no other text, no watermark.
```
### 12.5 Eventos (#A52F2A)
**A — con texto**
```
A single round collectible enamel-and-brass medallion coin, seen perfectly straight on from above, centered, 1:1 square image, in the style of antique geographical-society medals and the engraved coins shown in the reference image. Polished aged-brass outer rim with an ornate engraved filigree border of fine scrollwork and tiny leaves. The whole inner field AND the interior of the central shield are filled with smooth glossy vitreous enamel in aged brick-red colonial cochineal red (#A52F2A) - a muted, aged, sun-faded colonial tone, never neon, never flat saturated. In the center a brass-outlined heraldic shield showing a tear-off calendar page with a bold five-pointed star above it, drawn in fine brass-gold engraved linework with subtle raised metallic relief, and clearly related to the category 'Eventos'. A small brass crown above the shield and two laurel branches wrapping the shield on both sides. At the bottom, a large curled brass ribbon banner that is the visual emphasis of the design, carrying the word "EVENTOS" in large, crisp, engraved serif capitals, dark brown on cream, perfectly legible and centered, spelled exactly E-V-E-N-T-O-S. No dots, no stars, no confetti, no extra tiny decorations scattered around, no extra symbols. Rich metallic highlights, crisp micro-detail, soft studio lighting, soft shadow beneath the coin only, isolated on a pure flat white background, no table, no props, no other text, no watermark.
```
**B — sin texto**
```
A single round collectible enamel-and-brass medallion coin, seen perfectly straight on from above, centered, 1:1 square image, in the style of antique geographical-society medals and the engraved coins shown in the reference image. Polished aged-brass outer rim with an ornate engraved filigree border of fine scrollwork and tiny leaves. The whole inner field AND the interior of the central shield are filled with smooth glossy vitreous enamel in aged brick-red colonial cochineal red (#A52F2A) - a muted, aged, sun-faded colonial tone, never neon, never flat saturated. In the center a brass-outlined heraldic shield showing a tear-off calendar page with a bold five-pointed star above it, drawn in fine brass-gold engraved linework with subtle raised metallic relief, and clearly related to the category 'Eventos'. A small brass crown above the shield and two laurel branches wrapping the shield on both sides. At the bottom, a large curled brass ribbon banner that is the visual emphasis of the design, left completely blank, with no letters at all. No dots, no stars, no confetti, no extra tiny decorations scattered around, no extra symbols. Rich metallic highlights, crisp micro-detail, soft studio lighting, soft shadow beneath the coin only, isolated on a pure flat white background, no table, no props, no other text, no watermark.
```
**Archivos:** `design-src/colonial/medallon-{gastronomia,entretenimiento,turismo,deporte,eventos}-{a,b}.png`. Yo recorto a transparente, WebP, y los conecto a las categorías.
