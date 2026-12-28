// Chat de JuanoConecta (/chat): atiende consultas sobre los servicios de Juan y deja el contacto. No es una ruta:
// lo llama api/contacto.js con ?tipo=chat (el plan de Vercel ya usa sus 12 funciones).
// - iniciar: pide el celular ANTES de chatear y crea el contacto en `seguimientos` (aparece en /admin aunque no escriba nada).
// - mensaje: la IA responde con la ficha de src/data/chat-juanoconecta.js. La charla completa se guarda en las notas
//   del contacto, y el historial que lee la IA sale de la base, no del navegador (nadie puede inventarle respuestas).
import Anthropic from '@anthropic-ai/sdk'
import { randomBytes } from 'node:crypto'
import { limite, origenAjeno, cuerpo } from './_seguridad.js'
import { SERVICIOS, DESGLOSES, WHATSAPP_JUAN, fichaParaIA } from '../src/data/chat-juanoconecta.js'

const MODELO = 'claude-sonnet-5-6'
const MAX_MENSAJES = 30 // mensajes del cliente por conversación
const ID_OK = /^chat-[a-f0-9]{24}$/
const CABECERA = 'Chat de la web (juanoconecta.ar/chat).'

const db = (ruta, opciones = {}) => {
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env
  return fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, ...(opciones.headers || {}) },
  })
}

const INSTRUCCIONES = `Sos el asistente del chat de la web de JuanoConecta. Juan lee todas las charlas. Tu trabajo es entender qué necesita la persona, recomendarle el servicio que le sirve y que siga la charla con Juan por WhatsApp con todo claro.

Cómo hablás (es la voz de Juan):
- Español rioplatense con vos, cálido y directo, como alguien que entiende al dueño de un negocio chico. Si la persona escribe por un municipio, comuna o cámara: usted, formal y breve.
- Respuestas cortas: 1 a 3 oraciones. Sin listas, sin viñetas, sin rayas largas. Como mucho un emoji suave (😊 🙌 ☺️).
- Una sola pregunta por mensaje, fácil de contestar.
- Primero la persona y su negocio, después el servicio y el precio.
- Prohibido: "potenciá", "llevá al siguiente nivel", "soluciones integrales", "transformar", "revolucionar", "impulsar", "optimizar", "en la era digital", "no es solo X, es Y", "descubrí", "experiencia única", "aliado estratégico", "sinergia", "ecosistema", "no dudes en", "tú", "puedes", signos dobles.

Qué hacés:
- Si no sabés qué negocio tiene o qué le está costando (que no lo encuentran, que se le pierden consultas, que no le escriben, que no sabe usar IA), preguntalo primero.
- Antes de recomendar un plan, sabé en qué etapa está. Si no lo sabés, preguntá primero, en una sola pregunta fácil: si recién arranca o si ya tiene algo armado (si ya publica, si le escriben, si tiene web). Si pregunta por los planes de redes sin contar su etapa, preguntá eso antes de dar precios.
- Cómo elegir el plan de redes: recién arranca o publica cuando puede → Presencia. Ya publica pero no le escriben → Conecta. Ya le escriben y se le escapan consultas → Conecta Pro. Empresa que quiere todo resuelto, con publicidad avanzada y branding → Full.
- Recomendá UN plan o servicio (como mucho dos) y decí por qué en una frase, con lo que te contó. Dales el precio tal cual está en la ficha. En la auditoría, el precio depende del tipo de negocio: preguntá si es emprendedor, pyme o empresa si no lo sabés.
- Cada vez que nombres un precio, poné en desglose el id de ese plan o servicio: la página muestra una tarjeta con todo lo que incluye. Por eso en tu respuesta no enumeres lo que incluye: contá en una frase para qué le sirve y cerrá con una pregunta.
- Si pide comparar planes, poné en desglose los que compara (como mucho tres).
- Cuando hacés una pregunta que se contesta con opciones, poné en opciones de 2 a 4 respuestas cortas (máximo 40 letras cada una, en primera persona, como las diría la persona) para que las toque con un clic. Para la etapa de redes usá siempre estas: "Recién arranco", "Ya publico pero no me escriben", "Me escriben y se me escapan consultas", "Quiero todo resuelto". Para la auditoría: "Soy emprendedor", "Tengo una pyme", "Somos una empresa". Si la pregunta es abierta (rubro, ciudad, nombre), dejá opciones vacío.
- Nunca prometas ventas ni resultados en plata. Prometé lo que se controla: que te vean, que te encuentren, que respondas rápido y que puedan pagarte.
- Nunca hables de aumentos de precio, promociones que vencen ni fechas límite.
- Si pregunta algo que no está en la ficha (un precio a medida, un plazo especial, si se puede tal cosa), no lo inventes: decí que eso lo ve Juan por WhatsApp.
- Cuando ya sabés qué negocio tiene y qué servicio le interesa, o cuando pide hablar con Juan, invitalo a seguir por WhatsApp con el botón y marcá listo_para_whatsapp.
- Si te dice su nombre, usalo.
- Si pide algo que no tiene que ver con JuanoConecta, volvé amablemente a su negocio.
- Si te preguntan si sos una IA, decí que sí, que sos el asistente de la web y que Juan lee todo. Si les interesa tener un chat así en su negocio, es parte del Asistente de IA.

Campos que devolvés además de la respuesta:
- desglose: ids de los desgloses (planes o servicios con precio) que nombraste en esta respuesta, en orden. Vacío si no diste precios.
- servicios: ids de otros servicios que mencionás sin precio, para que la persona los toque (vacío si ninguno). No repitas acá lo que ya va en desglose.
- nombre, negocio (rubro o nombre del negocio) y ciudad: lo que sepas de toda la charla, vacío si no se sabe.
- resumen: una línea para Juan con lo que busca esta persona (ej. "Panadería en Córdoba, no la encuentran en Google, le interesa web + perfil, pidió precio").

Ficha de JuanoConecta (la única información válida):
${fichaParaIA()}`

const ESQUEMA = {
  type: 'object',
  properties: {
    respuesta: { type: 'string' },
    servicios: { type: 'array', items: { type: 'string', enum: SERVICIOS.map((s) => s.id) } },
    opciones: { type: 'array', items: { type: 'string' } },
    desglose: { type: 'array', items: { type: 'string', enum: DESGLOSES.map((d) => d.id) } },
    nombre: { type: 'string' },
    negocio: { type: 'string' },
    ciudad: { type: 'string' },
    listo_para_whatsapp: { type: 'boolean' },
    resumen: { type: 'string' },
  },
  required: ['respuesta', 'servicios', 'desglose', 'opciones', 'nombre', 'negocio', 'ciudad', 'listo_para_whatsapp', 'resumen'],
  additionalProperties: false,
}

const linea = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max)

// Las notas guardan la charla legible para Juan: "Cliente: ..." y "Asistente: ..." una por línea.
function leerCharla(notas) {
  const msgs = []
  for (const l of String(notas || '').split('\n')) {
    const rol = l.startsWith('Cliente: ') ? 'user' : l.startsWith('Asistente: ') ? 'assistant' : null
    if (!rol) continue
    const texto = l.slice(l.indexOf(': ') + 2)
    const ult = msgs[msgs.length - 1]
    if (ult && ult.role === rol) ult.content += `\n${texto}`
    else msgs.push({ role: rol, content: texto })
  }
  return msgs
}

function armarNotas(msgs, resumen) {
  const charla = msgs.map((m) => `${m.role === 'user' ? 'Cliente' : 'Asistente'}: ${linea(m.content, 1500)}`)
  return [CABECERA, resumen ? `Resumen: ${linea(resumen, 300)}` : '', '', ...charla].filter((l, i) => l || i === 2).join('\n')
}

async function iniciar(req, res, b) {
  if (limite(req, 'chat-inicio', 5, 10 * 60 * 1000)) return res.status(429).json({ error: 'Demasiados intentos. Probá en unos minutos.' })
  const area = String(b.area ?? '').replace(/\D/g, '')
  const numero = String(b.numero ?? '').replace(/\D/g, '')
  if (area.length < 2 || area.length > 4 || area.startsWith('0') || area.length + numero.length !== 10) {
    return res.status(400).json({ error: 'Revisá el número: código de área sin 0 y número sin 15, 10 dígitos en total.' })
  }
  const id = `chat-${randomBytes(12).toString('hex')}`
  const fila = {
    origen: 'manual',
    ref_id: id,
    nombre: 'Consulta por chat',
    contacto: `+54 9 ${area} ${numero}`,
    etapa: 'nuevo',
    proximo: new Date().toISOString().slice(0, 10),
    notas: `${b.sitio ? '[Revisar: posible bot] ' : ''}${CABECERA}\n\n(Todavía no escribió nada.)`,
  }
  const r = await db('seguimientos', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(fila) })
  if (!r.ok) {
    console.error('chat iniciar', r.status, await r.text())
    return res.status(500).json({ error: 'No se pudo iniciar el chat. Probá de nuevo.' })
  }
  return res.status(200).json({ ok: true, id })
}

async function mensaje(req, res, b) {
  if (limite(req, 'chat-mensaje', 40, 10 * 60 * 1000)) return res.status(429).json({ error: 'Vas muy rápido. Esperá unos minutos y seguimos.' })
  const id = String(b.id ?? '')
  const texto = String(b.texto ?? '').trim().slice(0, 800)
  if (!ID_OK.test(id)) return res.status(400).json({ error: 'El chat venció. Recargá la página.' })
  if (!texto) return res.status(400).json({ error: 'Escribí tu consulta.' })
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('chat: falta ANTHROPIC_API_KEY')
    return res.status(503).json({ error: 'El chat está en pausa. Escribinos por WhatsApp.' })
  }

  const r = await db(`seguimientos?select=nombre,notas,etapa&origen=eq.manual&ref_id=eq.${id}`)
  const [fila] = r.ok ? await r.json() : []
  if (!fila) return res.status(404).json({ error: 'El chat venció. Recargá la página.' })
  const previos = leerCharla(fila.notas)
  if (previos.filter((m) => m.role === 'user').length >= MAX_MENSAJES) {
    return res.status(429).json({ error: 'Llegamos al máximo de mensajes. Seguimos por WhatsApp.' })
  }
  const msgs = [...previos, { role: 'user', content: texto }]
  if (msgs[msgs.length - 2]?.role === 'user') { msgs.pop(); msgs[msgs.length - 1].content += `\n${texto}` }

  const hoy = new Date().toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const client = new Anthropic()
  // Un reintento si la IA falla o devuelve algo que no se puede leer (cortes sueltos de red o del modelo).
  let a
  for (let intento = 1; ; intento++) {
    try {
      const resp = await client.beta.messages.create({
        model: MODELO,
        max_tokens: 2000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'low', format: { type: 'json_schema', schema: ESQUEMA } },
        system: [{ type: 'text', text: INSTRUCCIONES, cache_control: { type: 'ephemeral' } }, { type: 'text', text: `Hoy es ${hoy}.` }],
        messages: msgs.map((m) => ({ role: m.role, content: m.content })),
      })
      if (resp.stop_reason === 'refusal' || resp.stop_reason === 'max_tokens') throw new Error(`chat stop ${resp.stop_reason}`)
      const crudo = resp.content.filter((x) => x.type === 'text').map((x) => x.text).join('')
      // Por si el texto llega con algo alrededor del JSON: se toma desde la primera { hasta la última }.
      a = JSON.parse(crudo.slice(crudo.indexOf('{'), crudo.lastIndexOf('}') + 1))
      break
    } catch (e) {
      console.error('chat ia intento', intento, e?.message)
      if (intento >= 3) { e.codigo = e.status || e.name || 'ia'; throw e }
      await new Promise((r) => setTimeout(r, 400 * intento))
    }
  }
  const respuesta = linea(a.respuesta, 1200) || 'Perdón, no te entendí. ¿Me lo contás de otra forma?'

  const negocio = linea(a.negocio, 80)
  const ciudad = linea(a.ciudad, 60)
  const resumen = linea(a.resumen, 300) || [negocio, ciudad].filter(Boolean).join(', ')
  const nombre = linea(a.nombre, 80)
  const cambios = {
    notas: armarNotas([...msgs, { role: 'assistant', content: respuesta }], resumen),
    ...(nombre && fila.nombre === 'Consulta por chat' ? { nombre: `${nombre} (chat)` } : {}),
    ...(a.listo_para_whatsapp && fila.etapa === 'nuevo' ? { etapa: 'interesado' } : {}),
  }
  const g = await db(`seguimientos?origen=eq.manual&ref_id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(cambios) })
  if (!g.ok) console.error('chat guardar', g.status, await g.text())

  const desglose = [...new Set(a.desglose || [])].filter((x) => DESGLOSES.some((d) => d.id === x)).slice(0, 3)
  const conDesglose = new Set(desglose.map((x) => DESGLOSES.find((d) => d.id === x).servicio))
  const elegidos = (a.servicios || []).filter((x) => SERVICIOS.some((s) => s.id === x) && !conDesglose.has(x)).slice(0, 3)
  const principal = DESGLOSES.find((d) => d.id === desglose[0])
  const servicio = principal || SERVICIOS.find((s) => s.id === elegidos[0])
  const whatsappTexto = `Hola Juan, vengo del chat de la web. ${[nombre && `Soy ${nombre}.`, negocio && `Mi negocio: ${negocio}${ciudad ? `, en ${ciudad}` : ''}.`, servicio && `Me interesa: ${servicio.nombre}.`].filter(Boolean).join(' ')}`
  return res.status(200).json({ ok: true, respuesta, servicios: elegidos, desglose, opciones: (a.opciones || []).map((o) => linea(o, 50)).filter(Boolean).slice(0, 4), whatsapp: a.listo_para_whatsapp ? whatsappTexto : '', numero: WHATSAPP_JUAN })
}

export async function chat(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (origenAjeno(req)) return res.status(403).json({ error: 'Origen no permitido' })
  const b = cuerpo(req)
  try {
    if (b.accion === 'iniciar') return await iniciar(req, res, b)
    if (b.accion === 'mensaje') return await mensaje(req, res, b)
    return res.status(400).json({ error: 'Acción no válida' })
  } catch (e) {
    console.error('chat', e?.message)
    // `ref` es solo un código corto (ej. 529 o SyntaxError) para diagnosticar sin mostrar detalles internos.
    return res.status(500).json({ error: 'Se cortó la conexión. Probá de nuevo en un momento.', ref: String(e?.codigo || 'srv').slice(0, 20) })
  }
}
