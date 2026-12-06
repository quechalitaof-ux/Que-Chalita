// Genera public/data/negocios.json (DATOS DE DEMOSTRACIÓN para desarrollo local).
// Los lugares turísticos son hitos reales con ubicación aproximada; los comercios son ficticios.
import { writeFileSync } from 'node:fs';

let s = 20260806;
const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];

const ZONES = {
  'Centro':               [-19.0478, -65.2596, 0.0022],
  'Recoleta':             [-19.0535, -65.2558, 0.0018],
  'Parque Bolívar':       [-19.0390, -65.2565, 0.0020],
  'Av. Ostria Gutiérrez': [-19.0425, -65.2588, 0.0016],
  'Zona universitaria':   [-19.0441, -65.2631, 0.0024],
  'Mercado Campesino':    [-19.0508, -65.2492, 0.0020],
  'Av. Jaime Mendoza':    [-19.0553, -65.2680, 0.0026],
};
const zoneNames = Object.keys(ZONES);
const jitter = (z) => { const [la, ln, r] = ZONES[z]; return [la + (rnd() - .5) * 2 * r, ln + (rnd() - .5) * 2 * r]; };

const H = {
  cafe: 'lun-sab 07:30-21:30; dom 09:00-14:00',
  rest: 'lun-dom 11:30-15:30,18:30-23:00',
  noche: 'jue-sab 21:00-03:00',
  dia: 'lun-dom 08:00-20:00',
  gym: 'lun-vie 06:00-22:00; sab 08:00-14:00',
  cancha: 'lun-dom 07:00-23:00',
  museo: 'lun-vie 09:00-12:30,14:30-18:00; sab 09:00-12:00',
  parque: 'lun-dom 00:00-24:00',
  cine: 'lun-dom 15:00-23:30',
  saltena: 'lun-dom 08:30-13:00',
};

const defs = {
  gastronomia: [
    ['Café del Patio', 'Cafetería', 'cafe', ['café', 'postres', 'wifi']],
    ['Salteñería La Doña', 'Salteñería', 'saltena', ['salteñas', 'desayuno']],
    ['Pizzería Don Gato', 'Pizzería', 'rest', ['pizza', 'familiar']],
    ['Parrillada El Fogón', 'Restaurante', 'rest', ['parrilla', 'carne']],
    ['Pensión Doña Rosa', 'Pensión', 'dia', ['almuerzo', 'económico']],
    ['Hamburguesas Rey Burger', 'Hamburguesería', 'rest', ['hamburguesa', 'combos']],
    ['Café Lluvia', 'Cafetería', 'cafe', ['café', 'tés', 'lectura']],
    ['Heladería Dulce Sucre', 'Cafetería', 'dia', ['helados', 'postres']],
    ['Mesón de la Plaza', 'Restaurante', 'rest', ['comida típica', 'turistas']],
    ['Bar La Chola', 'Bar', 'noche', ['cerveza', 'música']],
    ['Licorería Chuquisaca', 'Licorería', 'dia', ['licores', 'delivery']],
    ['Pique Macho Don Beto', 'Restaurante', 'rest', ['pique macho', 'bolivianísimo']],
    ['Tostadería Andina', 'Cafetería', 'cafe', ['café de especialidad', 'granos']],
    ['Pensión Los Pinos', 'Pensión', 'dia', ['almuerzo', 'menú del día']],
    ['Pizza & Vino 25', 'Pizzería', 'rest', ['pizza', 'vinos']],
    ['Cocina de la Abuela', 'Restaurante', 'rest', ['casero', 'sopas']],
    ['Brasas del Sur', 'Restaurante', 'rest', ['pollo a la brasa']],
    ['Mikuy Cafetería', 'Cafetería', 'cafe', ['brunch', 'vegano']],
  ],
  entretenimiento: [
    ['Cine Sucre Centro', 'Cine', 'cine', ['películas', 'estrenos']],
    ['Disco Qhapaq', 'Discoteca', 'noche', ['baile', 'DJ']],
    ['Sala de Juegos Pixel', 'Sala de juegos', 'dia', ['videojuegos', 'billar']],
    ['Karaoke Doña Lola', 'Karaoke', 'noche', ['karaoke', 'amigos']],
    ['Teatro Municipal Sur', 'Teatro', 'cine', ['teatro', 'cultura']],
    ['Bowling Zona Sur', 'Sala de juegos', 'dia', ['bowling', 'familia']],
    ['Club Nocturno Luna', 'Discoteca', 'noche', ['noche', 'cócteles']],
    ['Cinemas Aranjuez', 'Cine', 'cine', ['películas', 'cine']],
  ],
  deporte: [
    ['Cancha Sintética Los Tigres', 'Cancha de fútbol', 'cancha', ['fútbol', 'reservas']],
    ['Futsal Arena Centro', 'Futsal', 'cancha', ['futsal', 'techada']],
    ['Gimnasio Fuerza Andina', 'Gimnasio', 'gym', ['pesas', 'cardio']],
    ['Complejo Vóley y Wally', 'Wally', 'cancha', ['vóley', 'wally']],
    ['Cancha de Básquet Municipal', 'Básquet', 'cancha', ['básquet', 'gratis']],
    ['Raquetbol Club Sucre', 'Raquetbol', 'dia', ['raquetbol', 'clases']],
    ['Frontón Universitario', 'Frontón', 'cancha', ['frontón']],
    ['Cancha Los Pinos', 'Cancha de fútbol', 'cancha', ['fútbol 7', 'luces']],
    ['CrossFit Capital', 'Gimnasio', 'gym', ['crossfit', 'funcional']],
    ['Futsal La Recoleta', 'Futsal', 'cancha', ['futsal', 'torneos']],
  ],
};

const places = [];
let n = 0;
for (const [cat, list] of Object.entries(defs)) {
  for (const [name, sub, hk, tags] of list) {
    const zone = zoneNames[n % zoneNames.length];
    const [lat, lng] = jitter(zone);
    const premium = rnd() < 0.3;
    places.push({
      id: `n${String(++n).padStart(3, '0')}`, kind: 'negocio', name, cat, sub,
      lat: +lat.toFixed(6), lng: +lng.toFixed(6), zone, addr: `${zone}, Sucre`,
      desc: `${sub} en ${zone}. ${tags.slice(0, 2).join(' · ')}.`,
      hours: H[hk], tags, price: 1 + Math.floor(rnd() * 3),
      whatsapp: `7${Math.floor(1000000 + rnd() * 8999999)}`,
      social: { facebook: name.toLowerCase().replace(/[^a-z0-9]+/g, ''), instagram: '@' + name.toLowerCase().replace(/[^a-z0-9]+/g, '.') , tiktok: rnd() < .4 ? '@' + name.toLowerCase().replace(/[^a-z0-9]+/g, '') : '' },
      delivery: rnd() < .45 ? [pick(['PedidosYa', 'Enkargo'])] : [],
      premium, featured: premium && rnd() < .55, verified: true, status: 'approved', demo: true,
      menuImages: cat === 'gastronomia' ? 3 : 0,
    });
  }
}

// Hitos turísticos reales (ubicación aproximada)
const landmarks = [
  ['Plaza 25 de Mayo', 'Plaza', -19.04770, -65.25960, 'Centro', 'La plaza principal de la Ciudad Blanca, rodeada de casonas coloniales.', ['plaza', 'centro histórico']],
  ['Casa de la Libertad', 'Museo', -19.04838, -65.25934, 'Centro', 'Donde se firmó el Acta de Independencia de Bolivia en 1825.', ['museo', 'historia', 'independencia']],
  ['Catedral Metropolitana', 'Iglesia', -19.04757, -65.25975, 'Centro', 'Joya del barroco andino frente a la plaza principal.', ['iglesia', 'arquitectura']],
  ['Mirador de La Recoleta', 'Mirador', -19.05360, -65.25570, 'Recoleta', 'La mejor vista de los techos rojos de Sucre, ideal al atardecer.', ['mirador', 'atardecer', 'café']],
  ['Parque Bolívar', 'Parque', -19.03930, -65.25670, 'Parque Bolívar', 'Pulmón verde de la ciudad con monumentos y áreas para pasear.', ['parque', 'familia', 'caminata']],
  ['Museo de Arte Indígena ASUR', 'Museo', -19.05080, -65.25910, 'Centro', 'Textiles de Tarabuco y Jalq’a: arte vivo de la región.', ['museo', 'textiles', 'cultura']],
  ['Parque Cretácico (Cal Orck’o)', 'Parque', -19.00660, -65.26410, 'Norte', 'El muro con miles de huellas de dinosaurio.', ['dinosaurios', 'familia']],
  ['Convento de San Felipe Neri', 'Iglesia', -19.04880, -65.26050, 'Centro', 'Claustro con terraza sobre los tejados de la ciudad.', ['iglesia', 'terraza']],
];
for (const [name, sub, lat, lng, zone, desc, tags] of landmarks) {
  places.push({ id: `n${String(++n).padStart(3, '0')}`, kind: 'negocio', name, cat: 'turismo', sub, lat, lng, zone, addr: `${zone}, Sucre`, desc, hours: sub === 'Parque' || sub === 'Plaza' || sub === 'Mirador' ? H.parque : H.museo, tags, price: 0, whatsapp: '', social: { facebook: '', instagram: '', tiktok: '' }, delivery: [], premium: false, featured: false, verified: true, status: 'approved', demo: true, menuImages: 0 });
}

// Eventos semanales (demo)
const events = [
  ['Noche de peña en vivo', 'Peña', 'vie', '21:00', '00:30', 'Música en vivo con artistas locales. Entrada libre hasta las 22:00.', ['peña', 'folklore']],
  ['Feria de emprendedores', 'Feria', 'sab', '10:00', '18:00', 'Productos hechos en Sucre: diseño, comida y artesanía.', ['feria', 'local']],
  ['Cine al aire libre', 'Cultural', 'jue', '19:30', '22:00', 'Proyección gratuita bajo las estrellas.', ['cine', 'gratis']],
  ['Torneo relámpago de futsal', 'Deportivo', 'dom', '09:00', '15:00', 'Inscribe a tu equipo. Premios para los tres primeros.', ['futsal', 'torneo']],
  ['Jam de música acústica', 'Música en vivo', 'mie', '20:00', '23:00', 'Trae tu instrumento o ven a escuchar.', ['música', 'acústico']],
  ['Feria gastronómica del domingo', 'Feria', 'dom', '11:00', '17:00', 'Platos típicos y postres de todo Chuquisaca.', ['comida', 'familia']],
];
events.forEach(([name, sub, day, from, to, desc, tags], i) => {
  const zone = zoneNames[(i * 2) % zoneNames.length]; const [lat, lng] = jitter(zone);
  places.push({ id: `e${String(i + 1).padStart(3, '0')}`, kind: 'evento', name, cat: 'eventos', sub, lat: +lat.toFixed(6), lng: +lng.toFixed(6), zone, addr: `${zone}, Sucre`, desc, hours: `${day} ${from}-${to}`, weekly: day, tags, price: 0, whatsapp: `7${Math.floor(1000000 + rnd() * 8999999)}`, social: { facebook: '', instagram: '', tiktok: '' }, delivery: [], premium: i % 3 === 0, featured: i % 3 === 0, verified: true, status: 'approved', demo: true, menuImages: 0 });
});

writeFileSync(new URL('../public/data/negocios.json', import.meta.url), JSON.stringify({ v: 1, generatedAt: new Date().toISOString(), city: 'sucre', places }));
console.log(places.length, 'lugares generados');
