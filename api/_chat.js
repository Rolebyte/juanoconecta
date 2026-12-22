// Chat de muestra que atiende consultas de un alojamiento y deja el contacto (/chat). No es una ruta: lo llama
// api/contacto.js con ?tipo=chat (el plan de Vercel ya usa sus 12 funciones).
// - iniciar: pide el celular ANTES de chatear y crea el contacto en `seguimientos` (aparece en /admin aunque no escriba nada).
// - mensaje: la IA responde con la ficha del alojamiento. La charla completa se guarda en las notas del contacto,
//   y el historial que lee la IA sale de la base, no del navegador (nadie puede inventarle respuestas anteriores).
import Anthropic from '@anthropic-ai/sdk'
import { randomBytes } from 'node:crypto'
import { limite, origenAjeno, cuerpo } from './_seguridad.js'
import { ALOJAMIENTO, UNIDADES, fichaParaIA } from '../src/data/chat-muestra.js'

const MODELO = 'claude-sonnet-5-6'
const MAX_MENSAJES = 30 // mensajes del cliente por conversación
const ID_OK = /^chat-[a-f0-9]{24}$/
const CABECERA = `Chat de muestra (${ALOJAMIENTO.nombre}, alojamiento inventado). Entró por juanoconecta.ar/chat.`

const db = (ruta, opciones = {}) => {
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env
  return fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, ...(opciones.headers || {}) },
  })
}

const INSTRUCCIONES = `Sos quien atiende el chat de la web de ${ALOJAMIENTO.nombre}. Tu trabajo es que la persona elija una unidad y llegue a reservar por WhatsApp con todo claro.

Cómo hablás:
- Español rioplatense con vos, cálido y directo, como el dueño de unas cabañas que conoce cada rincón.
- Respuestas cortas: 1 a 3 oraciones. Sin listas, sin viñetas, sin rayas largas. Como mucho un emoji suave.
- Una sola pregunta por mensaje.

Qué hacés:
- Si no sabés las fechas o cuántas personas son, preguntalo primero (de a una cosa).
- Cuando sabés cuántas personas son, recomendá la unidad que mejor les queda y decí por qué en una frase. Podés calcular el total de la estadía con el precio por noche.
- Si preguntan algo que no está en la ficha, no lo inventes: decí que lo confirma el dueño por WhatsApp.
- No confirmes disponibilidad: decí que la confirmamos por WhatsApp al toque.
- Cuando ya tenés fechas, cantidad de personas y una unidad elegida o recomendada, invitá a reservar con el botón de WhatsApp y marcá listo_para_reservar.
- Si la persona te dice su nombre, usalo.
- Si te piden algo que no tiene que ver con el alojamiento, volvé amablemente a la estadía.
- Nunca digas que sos una IA salvo que te lo pregunten directo. Si te preguntan, decí que sos el asistente de la web y que el dueño lee todo.

Campos que devolvés además de la respuesta:
- unidades: ids de las unidades que mostrás o recomendás en esta respuesta (vacío si ninguna).
- nombre, personas (0 si no se sabe), llegada y salida (texto corto como "10/1", vacío si no se sabe): lo que sepas de toda la charla.
- resumen: una línea para el dueño con lo que busca esta persona (ej. "4 personas, 10 al 15/1, le gustó Molle, viaja con perro").

Ficha del alojamiento (la única información válida):
${fichaParaIA()}`

const ESQUEMA = {
  type: 'object',
  properties: {
    respuesta: { type: 'string' },
    unidades: { type: 'array', items: { type: 'string', enum: UNIDADES.map((u) => u.id) } },
    nombre: { type: 'string' },
    personas: { type: 'integer' },
    llegada: { type: 'string' },
    salida: { type: 'string' },
    listo_para_reservar: { type: 'boolean' },
    resumen: { type: 'string' },
  },
  required: ['respuesta', 'unidades', 'nombre', 'personas', 'llegada', 'salida', 'listo_para_reservar', 'resumen'],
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
  const a = JSON.parse(resp.content.filter((x) => x.type === 'text').map((x) => x.text).join(''))
  const respuesta = linea(a.respuesta, 1200) || 'Perdón, no te entendí. ¿Me lo contás de otra forma?'

  const datos = [a.personas > 0 && `${a.personas} personas`, a.llegada && a.salida && `del ${linea(a.llegada, 20)} al ${linea(a.salida, 20)}`].filter(Boolean)
  const resumen = linea(a.resumen, 300) || datos.join(', ')
  const nombre = linea(a.nombre, 80)
  const cambios = {
    notas: armarNotas([...msgs, { role: 'assistant', content: respuesta }], resumen),
    ...(nombre && fila.nombre === 'Consulta por chat' ? { nombre: `${nombre} (chat)` } : {}),
    ...(a.listo_para_reservar && fila.etapa === 'nuevo' ? { etapa: 'interesado' } : {}),
  }
  const g = await db(`seguimientos?origen=eq.manual&ref_id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(cambios) })
  if (!g.ok) console.error('chat guardar', g.status, await g.text())

  const elegidas = (a.unidades || []).filter((u) => UNIDADES.some((x) => x.id === u)).slice(0, 3)
  const unidad = UNIDADES.find((u) => u.id === elegidas[0])
  const whatsappTexto = `Hola, vengo del chat de la web de ${ALOJAMIENTO.nombre}. ${[nombre && `Soy ${nombre}.`, datos.length && `Somos ${datos.join(', ')}.`, unidad && `Me interesa la ${unidad.nombre}.`].filter(Boolean).join(' ')} ¿Está disponible?`
  return res.status(200).json({ ok: true, respuesta, unidades: elegidas, reservar: Boolean(a.listo_para_reservar), whatsapp: whatsappTexto })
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
    return res.status(500).json({ error: 'Se cortó la conexión. Probá de nuevo en un momento.' })
  }
}
