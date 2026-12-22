// Alojamiento inventado para la muestra del chat que atiende y deja el contacto (/chat).
// Lo usan la página (tarjetas) y el servidor (api/_chat.js, ficha que lee la IA): un solo lugar para los datos.
// No existe: es para mostrarle el sistema a clientes de JuanoConecta.

export const ALOJAMIENTO = {
  nombre: 'Cabañas Arroyo Manso',
  zona: 'Valle de Calamuchita, Córdoba',
  whatsapp: '5493492383024', // en la muestra, la reserva llega al WhatsApp de JuanoConecta
}

export const UNIDADES = [
  {
    id: 'espinillo',
    nombre: 'Cabaña Espinillo',
    personas: 2,
    precio: 85000,
    resumen: 'Para dos, con hidromasaje y vista a las sierras.',
    detalles: ['1 dormitorio con cama queen', 'Hidromasaje para dos', 'Deck con vista a las sierras', 'Cocina equipada y aire acondicionado'],
    escenas: ['dia', 'atardecer', 'noche'],
    tono: '#C98B5A',
  },
  {
    id: 'molle',
    nombre: 'Cabaña Molle',
    personas: 4,
    precio: 110000,
    resumen: 'Dos ambientes, parrilla propia y se aceptan mascotas chicas.',
    detalles: ['1 dormitorio matrimonial y 2 camas en el living', 'Parrilla propia techada', 'Mascotas chicas bienvenidas', 'Cocina equipada y aire acondicionado'],
    escenas: ['atardecer', 'dia', 'noche'],
    tono: '#8E6A4B',
  },
  {
    id: 'arroyo',
    nombre: 'Casa del Arroyo',
    personas: 6,
    precio: 160000,
    resumen: 'Tres dormitorios y galería, a pasos del arroyo.',
    detalles: ['3 dormitorios y 2 baños', 'Galería con parrilla y mesa para 8', 'A 100 m del arroyo', 'Cocina completa, lavarropas y aire acondicionado'],
    escenas: ['noche', 'dia', 'atardecer'],
    tono: '#6F7F5A',
  },
]

export const pesos = (n) => '$' + Number(n).toLocaleString('es-AR')

// Ficha que lee la IA. Todo lo que no esté acá, la IA no lo inventa: lo pasa a WhatsApp.
export function fichaParaIA() {
  const unidades = UNIDADES.map((u) => `- ${u.nombre} (id "${u.id}"): hasta ${u.personas} personas, ${pesos(u.precio)} por noche en temporada alta. ${u.resumen} ${u.detalles.join('. ')}.`).join('\n')
  return `Alojamiento: ${ALOJAMIENTO.nombre}, ${ALOJAMIENTO.zona}. A 2 km del centro del pueblo y a 300 m del río.

Unidades:
${unidades}

Para todas las unidades:
- Pileta compartida con reposeras (de diciembre a marzo), wifi, ropa blanca y toallas, estacionamiento dentro del predio.
- No incluye desayuno. Hay una panadería a 5 cuadras.
- Ingreso desde las 14 h, salida hasta las 10 h.
- Del 2 de enero al 28 de febrero la estadía mínima es de 3 noches. El resto del año, 2 noches.
- Para reservar se pide una seña del 30% por transferencia. El resto se paga al llegar, en efectivo o transferencia.
- Cancelación con más de 15 días de anticipación: se devuelve la seña. Con menos, queda como crédito para otra fecha.
- Mascotas: solo chicas y solo en la Cabaña Molle.
- Precios de temporada baja (marzo a noviembre, salvo fines de semana largos): 20% menos.`
}
