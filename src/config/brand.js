// Configuración de la ciudad. Escalar a otra ciudad = cambiar este archivo + los datos (RNF-004).
export const CITY = {
  id: 'sucre',
  name: 'Sucre',
  country: 'Bolivia',
  center: [-65.2596, -19.0478],          // [lng, lat] Plaza 25 de Mayo
  zoom: 14.2,
  minZoom: 11.5,
  maxZoom: 19,
  // Polígono de trabajo (radio urbano + expansión). Pendiente P-010: trazar con OSM.
  bounds: [[-65.36, -19.14], [-65.17, -18.96]], // [SW, NE]
  phoneCode: '591',
  tz: 'America/La_Paz',
};

export const APP = {
  name: 'Chalita',
  tagline: '¿Ya viste Chalita?',
  tabTitle: 'Chalita · Mapa de Sucre',
  retentionDays: 90,        // P-005: 90–180 días (capa 3 de privacidad)
  minSegment: 20,           // P-006: umbral mínimo de agregación (capa 2)
  snapshotTtlMin: 5,        // ventana de caché del snapshot en el borde
};
