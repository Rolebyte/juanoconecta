// Calendario de Adviento 2026: las 24 puertas de juanoconecta.ar/adviento.
// Cada puerta se abre a las 00:00 (hora de Argentina) de su día y queda abierta hasta el final.
// Lo usan la página (src/pages/Adviento.jsx), el servidor que cuenta los cupos (api/contacto.js?tipo=adviento)
// y el panel (/admin → Adviento). Los cupos son reales: el servidor cuenta los reclamos guardados en Seguimientos
// y no deja reclamar más de `cupos`. Para cambiar un cupo o un texto, se edita acá y se publica.
//
// tipo: gratis (se lleva sin dejar datos) · cupos (servicio gratis con lugares contados)
//       beneficio (descuento o bonificación con lugares contados) · sorteo (se participa, sin tope)
//       repaso (lista viva de lo que queda) · regalo (cierre del 24)

export const ADVIENTO = {
  anio: 2026,
  // Último día para reclamar cupos y participar, salvo que la puerta diga otra cosa (hora de Argentina).
  cierre: '2026-12-24',
  instagram: 'https://www.instagram.com/juanoconecta',
  whatsapp: '5493492383024',
}

export const TIPOS = {
  gratis: { etiqueta: 'Gratis', color: '#22D3EE' },
  cupos: { etiqueta: 'Cupos limitados', color: '#E2C27A' },
  beneficio: { etiqueta: 'Beneficio', color: '#8FB3FF' },
  sorteo: { etiqueta: 'Sorteo', color: '#E2C27A' },
  repaso: { etiqueta: 'Repaso', color: '#8FB3FF' },
  regalo: { etiqueta: 'Regalo', color: '#E2C27A' },
}

const PROMPTS_NEGOCIO = [
  {
    titulo: 'Una bio que diga qué vendés',
    texto: 'Mi negocio es [rubro] en [ciudad o zona] y vendo [productos o servicios]. Escribime 5 opciones de bio para Instagram de menos de 150 caracteres que digan qué vendo, para quién y cómo se compra. Sin frases de agencia y con un solo emoji como máximo.',
  },
  {
    titulo: 'Contestar el "¿precio?"',
    texto: 'Me escriben por WhatsApp "¿precio?" sin más datos. Vendo [producto] a [precio]. Escribime 3 respuestas cortas y amables que den el precio, hagan una pregunta para entender qué necesita la persona y terminen con un paso claro para comprar.',
  },
  {
    titulo: 'Un mes de ideas para publicar',
    texto: 'Tengo un [rubro] y en diciembre quiero publicar 3 veces por semana. Dame 12 ideas de posteos que muestren el negocio por dentro, a la gente que lo atiende y a los clientes, sin placas de descuento. Para cada idea decime el formato (reel, carrusel o historia) y la primera frase.',
  },
  {
    titulo: 'Descripción de producto para el catálogo',
    texto: 'Escribí la descripción de [producto] para mi catálogo de WhatsApp Business: qué es, para quién sirve, variantes o medidas ([datos]) y cómo se compra. Máximo 400 caracteres, en tono cercano y sin exagerar.',
  },
  {
    titulo: 'Responder una mala reseña',
    texto: 'Un cliente dejó esta reseña en Google: "[pegá la reseña]". Ayudame a contestar en público con respeto, sin justificarme de más, reconociendo lo que corresponde y ofreciendo seguir la charla por privado. Dame 2 versiones.',
  },
  {
    titulo: 'Una promo que no te haga perder plata',
    texto: 'Quiero hacer una promo de fin de año con [producto], que cuesta [precio] y me deja un [margen]% de ganancia. Proponeme 3 promos (combo, regalo con la compra, envío) y calculá cuánto gano en cada una. Si alguna me deja en pérdida, avisame.',
  },
  {
    titulo: 'Respuestas rápidas para WhatsApp',
    texto: 'Estas son las preguntas que más me hacen los clientes: [lista de preguntas]. Armame respuestas cortas para guardar como respuestas rápidas de WhatsApp Business, con un atajo de una palabra para cada una.',
  },
  {
    titulo: 'Un reel sin hablar a cámara',
    texto: 'Escribime el guion de un reel de 20 segundos para [negocio] que se pueda grabar solo con tomas del local y texto en pantalla, sin hablar a cámara. En los primeros 2 segundos tiene que haber una frase que haga frenar el dedo. Indicame toma por toma.',
  },
  {
    titulo: 'Saludar a los que no volvieron',
    texto: 'Tengo clientes que compraron hace unos meses y no volvieron. Escribime un mensaje de WhatsApp corto, que no suene a publicidad, para saludarlos en diciembre y contarles [novedad]. Que cierre con una pregunta fácil de responder.',
  },
  {
    titulo: 'Ordenar la semana',
    texto: 'Atiendo solo mi negocio de [rubro]. Esta semana tengo que [lista de tareas]. Ordenalas según cuánto me acercan a vender, decime cuáles puedo resolver con IA y armame un plan de 30 minutos por día.',
  },
]

const HERRAMIENTAS = [
  ['Claude', 'Para escribir, ordenar ideas y armar documentos largos. Le cargás los datos de tu negocio una vez y te responde con ese contexto.'],
  ['ChatGPT', 'El más conocido. Sirve para lo mismo y tiene app cómoda para usar con la voz desde el celular.'],
  ['Canva', 'Placas, historias y carruseles con plantillas. Su IA te ayuda a cambiar tamaños y a sacar fondos.'],
  ['CapCut', 'Edición de reels desde el celular, con subtítulos automáticos.'],
  ['WhatsApp Business', 'Catálogo, respuestas rápidas, mensaje de ausencia y etiquetas para no perder consultas.'],
  ['Perfil de Empresa de Google', 'Gratis. Es lo que aparece cuando te buscan en Google y en Maps.'],
  ['Meta Business Suite', 'Para programar publicaciones de Instagram y Facebook y ver qué funcionó.'],
]

const CHECKLIST_WEB = [
  'Se entiende qué vendés en los primeros 5 segundos, sin bajar.',
  'Tiene un botón de WhatsApp visible en el celular.',
  'Carga en menos de 3 segundos con datos móviles.',
  'Los precios o el "desde" están a la vista, o queda claro cómo pedirlos.',
  'Hay fotos reales del negocio, del producto o de vos.',
  'Aparece tu dirección o tu zona de trabajo y los horarios.',
  'Tiene opiniones de clientes con nombre.',
  'Cada página tiene un título que dice qué hay en ella.',
  'Se ve bien en el celular sin hacer zoom.',
  'Los formularios llegan a un lugar que mirás todos los días.',
  'El dominio es tuyo y está a tu nombre.',
  'Tiene el candado (https) y no da advertencias.',
  'Está conectada a tu Perfil de Empresa de Google.',
  'Tiene una forma de medir visitas (Google Analytics o similar).',
  'Hace menos de 6 meses que alguien la revisó.',
]

const TUTORIAL_IA = [
  ['Juntá tus datos', 'En un documento poné qué vendés, precios, horarios, zona de envío, formas de pago y las 10 preguntas que más te hacen, con tus respuestas.'],
  ['Escribí cómo hablás', 'Agregá 3 o 4 mensajes reales que mandaste a clientes. Así la IA copia tu forma de hablar y no suena a folleto.'],
  ['Creá un proyecto', 'En Claude se llama Proyecto y en ChatGPT, GPT personalizado. Pegá el documento en las instrucciones.'],
  ['Dale una regla', 'Sumá esta línea: "Si no sabés algo, decí que lo consultás con el dueño. No inventes precios ni stock."'],
  ['Probalo con consultas reales', 'Pegale mensajes que te llegaron esta semana y corregí lo que conteste mal. Cada corrección la sumás al documento.'],
]

export const PUERTAS = [
  {
    dia: 1, tipo: 'gratis', titulo: '10 prompts para tu negocio',
    bajada: 'Pedidos listos para copiar y pegar en ChatGPT, Claude o Gemini. Cambiá lo que está entre corchetes por los datos de tu negocio.',
    prompts: PROMPTS_NEGOCIO,
    cta: { texto: '¿Querés que la IA trabaje con los datos de tu negocio? Lo armamos juntos.', mensaje: 'Hola Juan, abrí la puerta 1 del calendario y quiero usar la IA en mi negocio' },
    pista: '10 prompts listos para copiar',
  },
  {
    dia: 2, tipo: 'cupos', cupos: 5, titulo: 'Auditoría express de tu Instagram',
    bajada: 'Reviso tu cuenta y te mando un informe corto con lo que está bien, lo que frena que te consulten y 3 cambios para hacer esta semana.',
    condiciones: ['Para cuentas de negocios, comercios y profesionales.', 'Te escribo por WhatsApp para coordinar. El informe llega en hasta 5 días hábiles.', 'Un cupo por cuenta.'],
    servicio: 'auditoría de Instagram',
    pista: '5 cupos para que revise tu Instagram',
    despues: 'Si después querés que me ocupe de tus redes, te paso un presupuesto a medida.',
  },
  {
    dia: 3, tipo: 'gratis', titulo: 'Calendario de contenido con IA',
    bajada: 'Una guía de 6 páginas para planificar el mes de publicaciones en menos de 20 minutos, con los pedidos para la IA incluidos.',
    recurso: { texto: 'Descargar la guía (PDF)', href: '/calendario-contenido-ia-juanoconecta.pdf' },
    cta: { texto: 'Si preferís que alguien se ocupe del contenido, te cuento cómo trabajo.', mensaje: 'Hola Juan, vengo de la puerta 3 del calendario y quiero saber cómo es la gestión de redes' },
    pista: 'una guía para planificar el mes de contenido',
  },
  {
    dia: 4, tipo: 'beneficio', cupos: 2, titulo: 'Web todo incluido con 3 meses de mantenimiento bonificados',
    bajada: 'Si arrancás tu web con JuanoConecta, los primeros 3 meses de mantenimiento van de regalo (valor de referencia $75.000).',
    condiciones: ['Para proyectos web nuevos.', 'El proyecto tiene que arrancar, con la seña, antes del 31 de enero de 2027.', 'El mantenimiento incluye cambios de textos, fotos y precios, y el control de que todo funcione.'],
    servicio: 'web todo incluido',
    pista: 'un beneficio para quien arranque su web',
  },
  {
    dia: 5, tipo: 'gratis', titulo: 'Las herramientas de IA que uso todos los días',
    bajada: 'Una lista corta y probada. Casi todas tienen versión gratis.',
    lista: HERRAMIENTAS,
    cta: { texto: '¿No sabés por cuál empezar? Contame qué hacés y te digo.', mensaje: 'Hola Juan, vengo de la puerta 5 del calendario. ¿Qué herramienta de IA me conviene para mi negocio?' },
    pista: 'las herramientas de IA que uso todos los días',
  },
  {
    dia: 6, tipo: 'gratis', titulo: '20 prompts para llegar listo a Navidad',
    bajada: 'Promos, posteos y respuestas para la temporada más fuerte del año.',
    recurso: { texto: 'Descargar el pack (PDF)', href: '/prompts-navidad?origen=adviento' },
    pista: '20 prompts para llegar listo a Navidad',
  },
  {
    dia: 7, tipo: 'cupos', cupos: 3, titulo: 'Diagnóstico SEO básico de tu web',
    bajada: 'Reviso cómo te ve Google: títulos, velocidad, celular y si aparecés cuando buscan lo que vendés. Te mando lo que conviene corregir primero.',
    condiciones: ['Necesitás tener una web propia publicada.', 'El diagnóstico llega en hasta 5 días hábiles.', 'Un cupo por web.'],
    servicio: 'diagnóstico SEO',
    pista: 'cupos para revisar cómo te ve Google',
    despues: 'Si después querés que lo corrija yo, te paso un presupuesto.',
  },
  {
    dia: 8, tipo: 'cupos', cupos: 3, titulo: '30 minutos de IA aplicada a tu negocio',
    bajada: 'Una videollamada para ver una tarea que te come tiempo y cómo resolverla con IA, con las herramientas que ya tenés.',
    condiciones: ['Por videollamada, en días hábiles de diciembre.', 'Traé una tarea concreta: responder consultas, armar presupuestos, publicar, etc.', 'Un cupo por negocio.'],
    servicio: 'consultoría de IA',
    pista: '30 minutos de IA aplicada a tu negocio',
    despues: 'Si después querés llevarlo a la práctica, te propongo cómo seguir.',
  },
  {
    dia: 9, tipo: 'gratis', titulo: 'Generador de ideas de contenido',
    bajada: 'Elegí tu rubro y lo que querés lograr, y te armo ideas de publicaciones para la semana.',
    generador: true,
    pista: 'una herramienta para no quedarte sin ideas',
  },
  {
    dia: 10, tipo: 'cupos', cupos: 2, titulo: 'Auditoría de presencia digital completa',
    bajada: 'Instagram, Google y web juntos: cómo te encuentran, qué ven y qué les falta para escribirte. Con informe y una videollamada para explicártelo.',
    condiciones: ['Para negocios con al menos una red activa.', 'Informe en hasta 7 días hábiles y videollamada de 30 minutos.', 'Un cupo por negocio.'],
    servicio: 'auditoría de presencia digital',
    pista: 'cupos para auditar tu presencia digital completa',
    despues: 'Si después querés resolver lo que aparezca, te paso un plan con presupuesto.',
  },
  {
    dia: 11, tipo: 'gratis', titulo: 'Checklist: 15 puntos para revisar tu web',
    bajada: 'Si tu web no cumple la mayoría, probablemente esté perdiendo consultas.',
    checklist: CHECKLIST_WEB,
    cta: { texto: '¿Te dieron muchos "no"? Te digo por dónde empezar.', mensaje: 'Hola Juan, hice el checklist de la puerta 11 y quiero mejorar mi web' },
    pista: 'un checklist para revisar tu web',
  },
  {
    dia: 12, tipo: 'sorteo', titulo: 'Sorteo: una consultoría de una hora',
    bajada: 'Una hora para revisar tu negocio digital completo y salir con un plan para el verano.',
    condiciones: ['Se participa dejando tus datos acá hasta el 14 de diciembre a las 23:59.', 'El ganador se anuncia el 15 de diciembre en las historias de @juanoconecta.', 'Una participación por persona.'],
    servicio: 'sorteo consultoría',
    pista: 'un sorteo',
  },
  {
    dia: 13, tipo: 'gratis', titulo: 'Prompts para vender más por WhatsApp',
    bajada: 'Para responder rápido, retomar charlas que quedaron colgadas y cerrar sin presionar.',
    prompts: [
      { titulo: 'Retomar una consulta', texto: 'Hace [días] una persona me preguntó por [producto] y no respondió más. Escribime un mensaje corto para retomar la charla sin presionar, que termine con una pregunta de sí o no.' },
      { titulo: 'Pasar el precio con valor', texto: 'Vendo [producto o servicio] a [precio]. Escribime cómo pasar el precio por WhatsApp en 3 líneas: primero lo que resuelve, después el precio y al final un paso concreto.' },
      { titulo: 'Contestar "está caro"', texto: 'Un cliente me dijo que [producto] está caro. Dame 3 respuestas que no bajen el precio de entrada: una que explique qué incluye, una que ofrezca una opción más chica y una que pregunte con qué lo compara.' },
      { titulo: 'Pedir una reseña', texto: 'Escribime un mensaje para pedirle a un cliente contento que me deje una reseña en Google. Corto, agradecido y con el link al final: [link].' },
      { titulo: 'Mensaje de ausencia', texto: 'Escribime un mensaje de ausencia para WhatsApp Business de [negocio] que diga mis horarios ([horarios]), cuándo voy a responder y un link al catálogo.' },
    ],
    pista: 'prompts para vender más por WhatsApp',
  },
  {
    dia: 14, tipo: 'beneficio', cupos: 3, titulo: 'Social Media Plan con 15% off',
    bajada: 'La estrategia escrita de tus redes: a quién le hablás, qué publicar, con qué frecuencia y cómo medirlo.',
    condiciones: ['Para clientes nuevos.', 'El descuento se aplica sobre el presupuesto del plan.', 'El trabajo tiene que arrancar antes del 31 de enero de 2027.'],
    servicio: 'social media plan',
    pista: 'un beneficio para ordenar tus redes',
  },
  {
    dia: 15, tipo: 'cupos', cupos: 3, titulo: 'Tu asistente de IA, armado con vos',
    bajada: 'En una videollamada armamos juntos un asistente en Claude o ChatGPT con los datos de tu negocio, para que te ayude a responder y escribir.',
    condiciones: ['Videollamada de 40 minutos en diciembre.', 'Necesitás una cuenta gratis de Claude o ChatGPT.', 'Un cupo por negocio.'],
    servicio: 'asistente de IA',
    pista: 'tu asistente de IA, armado con vos',
    despues: 'Si después querés que el asistente responda solo por WhatsApp, lo presupuestamos.',
  },
  {
    dia: 16, tipo: 'cupos', cupos: 2, titulo: 'Diagnóstico de automatización',
    bajada: 'Mapeamos un proceso de tu negocio paso a paso (pedidos, turnos, presupuestos) y te digo qué conviene automatizar y qué no.',
    condiciones: ['Videollamada de 45 minutos y un plano del proceso por escrito.', 'Si después querés automatizarlo, se presupuesta aparte según el trabajo.', 'Un cupo por negocio.'],
    servicio: 'diagnóstico de automatización',
    pista: 'cupos para ver qué automatizar en tu negocio',
    despues: 'Si después querés automatizarlo, se presupuesta según el trabajo.',
  },
  {
    dia: 17, tipo: 'beneficio', cupos: 3, titulo: 'Web One Page con 10% off',
    bajada: 'Una página única con todo lo que necesita saber tu cliente y el botón para escribirte.',
    condiciones: ['Para proyectos nuevos.', 'El descuento se aplica sobre el presupuesto.', 'El proyecto tiene que arrancar, con la seña, antes del 31 de enero de 2027.'],
    servicio: 'web one page',
    pista: 'un beneficio para tener tu página',
  },
  {
    dia: 18, tipo: 'gratis', titulo: 'Tutorial: que la IA conozca tu negocio',
    bajada: 'En 5 pasos dejás la IA cargada con tus datos para que te ayude a responder como vos.',
    pasos: TUTORIAL_IA,
    cta: { texto: '¿Preferís que te lo deje armado? Hablemos.', mensaje: 'Hola Juan, vengo del tutorial de la puerta 18 y quiero que me ayudes a armar mi asistente' },
    pista: 'un tutorial para que la IA conozca tu negocio',
  },
  {
    dia: 19, tipo: 'sorteo', titulo: 'Sorteo: una landing page express',
    bajada: 'Una página para presentar un producto, un servicio o una promo, hecha y publicada por JuanoConecta.',
    condiciones: ['Se participa dejando tus datos acá hasta el 21 de diciembre a las 23:59.', 'El ganador se anuncia el 22 de diciembre en las historias de @juanoconecta.', 'Incluye diseño, textos y publicación. El dominio va aparte si no tenés uno.'],
    servicio: 'sorteo landing page',
    pista: 'otro sorteo',
  },
  {
    dia: 20, tipo: 'gratis', titulo: 'Kit de recursos digitales',
    bajada: 'Todo lo que regalé este año, junto en un lugar.',
    recursos: [
      { texto: '4 pedidos para usar IA en tu negocio', href: '/pedidos-ia' },
      { texto: '5 prompts para empezar', href: '/5-prompts-gratis.pdf' },
      { texto: 'Calendario de contenido con IA', href: '/calendario-contenido-ia-juanoconecta.pdf' },
      { texto: '20 prompts para Navidad', href: '/prompts-navidad?origen=adviento' },
    ],
    pista: 'el kit con todos los recursos del año',
  },
  {
    dia: 21, tipo: 'cupos', cupos: 3, titulo: 'Revisión de tu Perfil de Empresa en Google',
    bajada: 'Lo que ve la gente cuando te busca en Google y en Maps. Te digo qué completar y qué corregir para que te elijan.',
    condiciones: ['Necesitás tener el perfil creado (si no lo tenés, te cuento cómo arrancar).', 'La revisión llega en hasta 5 días hábiles.', 'Un cupo por negocio.'],
    servicio: 'revisión perfil de Google',
    pista: 'cupos para revisar tu perfil de Google',
    despues: 'Si después querés que lo deje completo y lo mantenga, te paso un presupuesto.',
  },
  {
    dia: 22, tipo: 'beneficio', cupos: 3, titulo: 'Gestión de redes: 10% off los primeros 3 meses',
    bajada: 'Para arrancar el año con alguien que se ocupe de tus redes, con objetivos claros y un informe cada mes.',
    condiciones: ['Para clientes nuevos.', 'El descuento se aplica sobre la cuota mensual de los primeros 3 meses.', 'La gestión tiene que arrancar en enero de 2027.'],
    servicio: 'gestión de redes',
    pista: 'un beneficio para arrancar enero con redes',
  },
  {
    dia: 23, tipo: 'repaso', titulo: 'Último repaso: lo que todavía queda',
    bajada: 'Estos son los cupos y beneficios que siguen disponibles. Se pueden reclamar hasta mañana a las 23:59.',
    pista: 'el repaso de lo que todavía queda',
  },
  {
    dia: 24, tipo: 'regalo', titulo: 'Plan 2027 para tu negocio',
    bajada: 'Una plantilla de una hoja para ordenar el año que viene: qué querés lograr, qué mostrar, fechas que te sirven, qué medir y qué soltar.',
    recurso: { texto: 'Descargar la plantilla (PDF)', href: '/plan-2027?origen=adviento' },
    cta: { texto: 'Gracias por acompañar estos 24 días. Si querés arrancar 2027 con todo esto en marcha, escribime.', mensaje: 'Hola Juan, vengo del calendario de Adviento y quiero arrancar 2027 con mi negocio en orden' },
    pista: 'el regalo de Navidad',
  },
]

export const conCupo = (p) => p.tipo === 'cupos' || p.tipo === 'beneficio'
export const seReclama = (p) => conCupo(p) || p.tipo === 'sorteo'

// Día del calendario en Argentina (UTC-3, sin horario de verano). 0 antes del 1/12, 25 después del 24.
export function diaArgentina(ahora = Date.now()) {
  const d = new Date(ahora - 3 * 3600 * 1000)
  const anio = d.getUTCFullYear(), mes = d.getUTCMonth(), dia = d.getUTCDate()
  if (anio < ADVIENTO.anio || (anio === ADVIENTO.anio && mes < 11)) return 0
  if (anio > ADVIENTO.anio) return 25
  return Math.min(dia, 25)
}

// Fecha límite para reclamar una puerta (YYYY-MM-DD, hora de Argentina). Los sorteos dicen la suya.
const LIMITE = { 12: '2026-12-14', 19: '2026-12-21' }
export function limiteReclamo(p) {
  return LIMITE[p.dia] || ADVIENTO.cierre
}

// ¿Se puede reclamar hoy? (puerta abierta y antes de su límite, en hora de Argentina)
export function reclamoAbierto(p, ahora = Date.now()) {
  const hoy = new Date(ahora - 3 * 3600 * 1000).toISOString().slice(0, 10)
  return diaArgentina(ahora) >= p.dia && hoy <= limiteReclamo(p)
}
