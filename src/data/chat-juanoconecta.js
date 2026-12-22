// Chat de JuanoConecta (/chat): atiende consultas sobre los servicios de Juan y deja el contacto en /admin.
// Lo usan la página (tarjetas) y el servidor (api/_chat.js, ficha que lee la IA).
// Los precios salen de los mismos datos que muestra la web: si cambian ahí, cambian acá solos.
import { PLANES_REDES, REGLA_META } from './planesRedes.js'
import { SERVICIOS_SEO } from './serviciosSeo.js'
import { productos } from './tienda.js'

export const WHATSAPP_JUAN = '5493492383024'

const plan = (slug, id) => SERVICIOS_SEO[slug].planes.find((p) => p.id === id)
const web = plan('pagina-web-para-comercios', 'web')
const webAlDia = plan('pagina-web-para-comercios', 'mantenimiento')
const google = plan('perfil-de-google-para-negocios', 'perfil')
const asistente = plan('asistente-ia-whatsapp', 'asistente')
const auditoria = productos.find((p) => p.tarifas)

// Botonera del chat. `color` e `icono` son solo del botón; `pagina` es la página de la web con el detalle.
export const SERVICIOS = [
  {
    id: 'web', pagina: '/pagina-web-para-comercios', nombre: 'Página web todo incluido', precio: web.precio, icono: 'web', color: '#3D7BFF',
    resumen: 'Tu web propia lista en 10 días, con dominio a tu nombre y botón de WhatsApp.',
    detalles: [...web.incluye, `${web.detalle} ${web.nota}`, `Mantenimiento opcional: ${webAlDia.precio} por mes`],
  },
  {
    id: 'google', pagina: '/perfil-de-google-para-negocios', nombre: 'Perfil de Google', precio: google.precio, icono: 'google', color: '#22D3EE',
    resumen: 'Tu ficha de Google Maps completa para que te encuentren cuando te buscan cerca.',
    detalles: [...google.incluye, google.nota],
  },
  {
    id: 'asistente', pagina: '/asistente-ia-whatsapp', nombre: 'Asistente de IA para WhatsApp', precio: 'Precio cerrado tras una charla', icono: 'chat', color: '#7CE0A3',
    resumen: 'Responde lo que se repite en minutos, anota cada consulta y te avisa a quién volver a escribirle.',
    detalles: [...asistente.incluye, asistente.detalle, asistente.nota],
  },
  {
    id: 'redes', pagina: '/redes-sociales-para-negocios-rafaela#precios-redes', nombre: 'Gestión de redes', precio: `Desde ${PLANES_REDES[0].precio}/mes`, icono: 'redes', color: '#8FB3FF',
    resumen: 'Planes con una meta clara cada mes: que te vean, que te escriban o que respondas y cobres.',
    detalles: PLANES_REDES.map((p) => `${p.nombre} (${p.objetivo}): ${p.precio} por mes. ${p.descripcion} Incluye: ${p.features.join(', ')}`),
  },
  {
    id: 'auditoria', pagina: '/tienda', nombre: 'Auditoría IA de tu perfil', precio: `Desde ${auditoria.tarifas[0].ars}`, icono: 'lupa', color: '#EAB308',
    resumen: 'Diagnóstico de tu Instagram con IA, sesión 1 a 1 con Juan y plan de 30 días.',
    detalles: [...auditoria.includes, ...auditoria.tarifas.map((t) => `${t.nombre} (${t.para}): ${t.ars}`)],
  },
  {
    id: 'ia', pagina: '/capacitaciones', nombre: 'Aprender a usar IA', precio: 'A consultar', icono: 'ia', color: '#C9A3FF',
    resumen: 'Capacitaciones para emprendedores y comercios con municipios, comunas y cámaras, y curso de IA aplicada.',
    detalles: ['Capacitaciones de IA para emprendedores y comercios, organizadas con municipios, comunas y cámaras', 'Curso de IA aplicada: próxima edición con lista de espera (juanoconecta.ar/curso-ia)', 'Automatizaciones de tareas del negocio'],
  },
]

const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')

// Desgloses: lo que incluye cada precio. La IA elige cuáles mostrar y la página los dibuja con estos datos
// (la IA no escribe la lista, así no inventa nada). Cada plan de redes es un desglose propio.
export const DESGLOSES = [
  ...PLANES_REDES.map((p) => ({
    id: `redes-${slug(p.nombre)}`, servicio: 'redes', color: p.color,
    nombre: `Plan ${p.nombre}`, objetivo: p.objetivo, precio: `${p.precio} por mes`, para: p.descripcion,
    incluye: p.features, metas: p.metas.map(([k, v]) => `${k}: ${v}`),
    nota: 'La pauta de Meta Ads se paga aparte.',
  })),
  ...SERVICIOS.filter((s) => s.id !== 'redes').map((s) => ({
    id: s.id, servicio: s.id, color: s.color, nombre: s.nombre, precio: s.precio, para: s.resumen, incluye: s.detalles,
  })),
]

// Ficha que lee la IA. Lo que no esté acá, la IA no lo inventa: lo pasa a WhatsApp con Juan.
export function fichaParaIA() {
  const servicios = SERVICIOS.map((s) => `- ${s.nombre} (id "${s.id}"), ${s.precio}. ${s.resumen}\n  ${s.detalles.map((d) => d.replace(/\.+$/, '')).join('. ')}.`).join('\n')
  return `JuanoConecta es el estudio de Juan Gallino (juanoconecta.ar). Ayuda a comercios, emprendedores y pymes a que los encuentren, a no perder consultas y a usar IA en el día a día. Trabaja a distancia con clientes de cualquier ciudad y país; tiene base en Rafaela, Santa Fe.

Servicios:
${servicios}

Desgloses que podés mostrar (ids): ${DESGLOSES.map((d) => `"${d.id}" = ${d.nombre}`).join(', ')}.

Además:
- Diseño y marca (logo, manual de marca, piezas para redes, presentaciones): se cotiza a medida.
- Tiendas online con Mercado Pago y web apps a medida: se cotizan después de una charla.
- La pauta de Meta Ads se paga aparte de los planes de redes. ${REGLA_META}
- Se puede pagar por transferencia o Mercado Pago. La web se puede pagar 50% al arrancar y 50% al entregar.
- Juan no promete ventas: promete lo que controla (que te vean, que te encuentren, que respondas rápido y que puedan pagarte).`
}
