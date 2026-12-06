# Chalita · Competencia y cómo ganarle

> Análisis cualitativo (no hay métricas propias aún). Las comparaciones de Google Maps y Waze se contrastaron con reseñas comparativas de 2025‑2026; lo demás es conocimiento general de producto y debe validarse con usuarios de Sucre.

| | Google Maps | Waze | Apps de descubrimiento (Foursquare/Yelp/Tripadvisor) | Redes sociales / PedidosYa |
|---|---|---|---|---|
| Fuerza | Cobertura total, rutas, reseñas, fotos | Navegación en auto en tiempo real | Reseñas y listas curadas | Donde ya está el negocio; delivery |
| Debilidad para Sucre | Genérico: mezcla todo, ruido y anuncios; **eventos casi inexistentes**; el dueño pequeño debe gestionar su ficha solo | No sirve para “qué hago hoy”; solo ir de A a B | Poca cobertura local en Bolivia; foco turista o desactualizado | Información dispersa; no hay mapa; delivery ≠ salir |
| Lo que copiamos | Buscar al instante, “abierto ahora”, horarios por día, fotos, direcciones | Rapidez y mínimo ruido | Listas/guardados | WhatsApp como canal principal |

## Dónde Chalita gana (y ya está implementado)

1. **Enfoque total en Sucre y cinco categorías** con color fijo y nombre siempre visible (accesible).
2. **Eventos de primera clase**: “Qué hay hoy y esta semana” en la portada, con “En curso / Hoy · 21:00” calculado al instante.
3. **“Abierto ahora” de verdad**: filtro + estado en cada tarjeta, horarios que cruzan medianoche (peñas, discotecas).
4. **Perfil de negocio sencillo y gratis**, pensado para dueños con poca experiencia digital: menú, 2 carpetas libres, WhatsApp, redes, apps de delivery (informativo).
5. **Velocidad**: búsqueda y filtros con 0 peticiones, pines en GPU, arranque desde caché; funciona con conexión débil.
6. **“Sorpréndeme”** y **“Cerca de ti”** para resolver la indecisión (mejor que una lista infinita).
7. **Privacidad explicada en simple** y analítica por código, nunca por nombre (diferenciador frente a las grandes plataformas).
8. **Sin API de pago**: mapa abierto (OpenFreeMap/OSM) → sin facturas por cargas de mapa.
9. **Monetización ética y visible**: pin con corona (destacado) claramente distinguible, no mezclado con resultados orgánicos como “anuncio camuflado”.

## Ventajas que siguen pendientes (siguientes pasos de producto)
Reseñas verificadas y fotos de usuarios · “Quién viene” por evento · listas compartibles · rutas a pie dentro de la app (hoy delegadas a Google/Waze) · notificaciones de eventos cercanos (trigger local, sin guardar ubicación) · modo sin conexión completo con mapa descargado.

Fuentes consultadas: comparativas Google Maps vs Waze 2025‑2026 (Yahoo/Tech, Tom's Guide, BGR, Fox News) y benchmarks MapLibre vs Leaflet (Copernicus ICA 2025, MDPI 2025, Protomaps docs).
