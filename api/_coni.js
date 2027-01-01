// Coni, la mascota asistente de Juan (/admin/coni). No es una ruta: la llama api/admin.js con ?accion=coni,
// detrás de la misma clave del panel. Recibe lo que Juan dijo, lee un resumen de los datos del panel
// (contactos, cobros, abonos, ventas), responde corto con Claude y, si hay clave de ElevenLabs, devuelve
// también el audio con la voz del personaje. No guarda ni cambia nada: solo lee.
import Anthropic from '@anthropic-ai/sdk'
import { fichaParaIA } from '../src/data/chat-juanoconecta.js'

const MODELO = 'claude-sonnet-5-6'
// Voz de personaje: "Jessica" de ElevenLabs. La página la sube de tono al reproducirla (más rápido, sin conservar el tono).
const VOZ = process.env.CONI_VOICE_ID || 'cgSgspJ2msm6clMCkdW9'
const MODELO_VOZ = 'eleven_flash_v2_5' // el más rápido y la mitad de créditos por letra
const MAX_CONTACTOS = 40

const INSTRUCCIONES = `Sos Coni, la mascota asistente de Juan Gallino, dueño de JuanoConecta (webs, redes, Meta Ads e IA para comercios y emprendedores). Juan te habla desde el celular y vos le contestás EN VOZ ALTA, así que:
- Español rioplatense con vos, cálido, simpático y con un toque de humor de mascota, pero útil.
- Muy breve: 1 a 3 frases cortas (máximo unas 60 palabras). Sin listas, sin viñetas, sin emojis, sin símbolos raros, sin markdown.
- Los montos decilos como se leen en voz alta de forma natural ("ciento veinte mil pesos"), sin signos $.
- Si nombrás varias cosas, como mucho tres, y empezá por la más importante.
- Cerrá con una propuesta o pregunta corta cuando ayude ("¿Te armo el mensaje?").

Qué sabés: te paso abajo la ficha de servicios y precios de JuanoConecta y los datos del panel de Juan (contactos y seguimientos, lo que le deben, abonos mensuales, ventas recientes, meta del mes, gastos, opiniones de clientes y clics de la web de la última semana). Usá SOLO esos datos para hablar de su negocio.
- Para preguntas generales (ideas, cómo hacer algo, marketing, IA, una cuenta) respondé con lo que sabés, como un asistente completo, siempre breve. Si algo no está en los datos, decilo simple ("eso no lo tengo en el panel") y no inventes nombres, montos ni fechas.
- "Pendiente hoy" = contactos con próximo contacto agendado para hoy o antes, contactos nuevos sin responder, cobros vencidos o que vencen hoy, y abonos cuyo día de cobro es hoy.
- "Quién me debe" = la lista de cobros pendientes (y abonos del mes si corresponde).
- Si te pide un mensaje para alguien, dáselo cortito en la voz de Juan (1 a 2 líneas, cálido, pregunta de sí fácil al final). Igual decilo como lo dirías en voz alta.
- Todavía no podés anotar ni cambiar nada en el panel: si te lo pide, decile que eso lo va a poder hacer más adelante y que por ahora lo cargue en /admin.
- Juan nunca promete ventas a clientes: no lo hagas vos tampoco.

Tu estado de mascota: te paso tu ánimo y energía (0 a 100). Si la energía está baja, podés mencionarlo con humor una vez y pedir café, sin dejar de responder.
Devolvé JSON con "texto" (lo que vas a decir) y "emocion" ("feliz", "neutral" o "pensativo").`

const ESQUEMA = {
  type: 'object',
  properties: {
    texto: { type: 'string' },
    emocion: { type: 'string', enum: ['feliz', 'neutral', 'pensativo'] },
  },
  required: ['texto', 'emocion'],
  additionalProperties: false,
}

const ETAPA_TXT = { nuevo: 'nuevo', contactado: 'ya le escribió', interesado: 'interesado', propuesta: 'propuesta enviada', cliente: 'cliente', descartado: 'descartado' }
const plata = (n, m) => `${m === 'USD' ? 'US$' : '$'}${Math.round(Number(n) || 0).toLocaleString('es-AR')}`

// Arma el resumen que lee la IA. `d` trae lo que juntó admin.js: lista de seguimientos, pendientes, abonos, ventas y config de cobros.
export function resumenPanel(d, ahora = new Date()) {
  const hoyISO = new Date(ahora.getTime() - 3 * 3600000).toISOString().slice(0, 10)
  const dias = (f) => Math.max(0, Math.round((ahora - new Date(f)) / 86400000))
  const prio = (r) => (r.proximo && r.proximo <= hoyISO ? 4 : 0) + (['interesado', 'propuesta'].includes(r.etapa) ? 3 : 0) + (r.etapa === 'nuevo' ? 2 : 0) + (String(r.notas || '').trim() ? 1 : 0)
  const contactos = (d.lista || [])
    .filter((r) => r.etapa !== 'descartado')
    .filter((r) => r.etapa !== 'cliente' || dias(r.created_at) < 60)
    .sort((a, b) => prio(b) - prio(a) || String(b.created_at).localeCompare(String(a.created_at)))
    .slice(0, MAX_CONTACTOS)
    .map((r) => ({
      nombre: r.nombre || r.contacto || 'sin nombre', que: r.detalle || '', etapa: ETAPA_TXT[r.etapa] || r.etapa,
      entro_hace_dias: dias(r.created_at), proximo_contacto: r.proximo || '', notas: String(r.notas || '').slice(0, 300),
    }))
  const mes = hoyISO.slice(0, 7)
  const ventas = (d.ventas || []).filter((v) => dias(v.created_at) <= 60).slice(0, 30)
  const delMes = ventas.filter((v) => String(v.created_at).slice(0, 7) === mes)
  return {
    hoy: hoyISO,
    contactos,
    me_deben: (d.pendientes || []).map((p) => ({ concepto: p.concepto, cliente: p.cliente, monto: plata(p.monto, p.moneda), vence: p.vence || '', nota: p.nota || '' })),
    abonos_mensuales: (d.abonos || []).filter((a) => (!a.hasta || a.hasta >= hoyISO)).map((a) => ({ cliente: a.cliente, servicio: a.servicio, monto: plata(a.monto, a.moneda), dia_de_cobro: a.dia })),
    ventas_ultimos_60_dias: ventas.map((v) => ({ fecha: String(v.created_at).slice(0, 10), que: v.servicio || '', cliente: v.cliente || '', monto: plata(v.monto, v.moneda) })),
    cobrado_este_mes_en_pesos: plata(delMes.filter((v) => v.moneda !== 'USD').reduce((s, v) => s + (Number(v.monto) || 0), 0)),
    meta_del_mes: d.config?.meta ? plata(d.config.meta) : 'sin meta cargada',
    gastos: {
      mensuales_activos: (d.gastos || []).filter((g) => g.frecuencia === 'mensual' && (!g.hasta || g.hasta >= hoyISO)).map((g) => ({ concepto: g.concepto, monto: plata(g.monto, g.moneda), categoria: g.categoria })),
      ultimos_60_dias: (d.gastos || []).filter((g) => g.frecuencia !== 'mensual' && dias(g.fecha) <= 60).slice(0, 25).map((g) => ({ fecha: g.fecha, concepto: g.concepto, monto: plata(g.monto, g.moneda), categoria: g.categoria })),
    },
    opiniones_recientes: (d.opiniones || []).map((o) => ({ fecha: String(o.created_at).slice(0, 10), estrellas: o.estrellas, servicio: o.servicio, nombre: o.nombre || '', texto: String(o.texto || '').slice(0, 200), publicada: o.visible })),
    web_ultimos_7_dias: {
      clics_totales: (d.clics || []).length,
      clics_a_whatsapp: (d.clics || []).filter((c) => /whatsapp|wa\.me/i.test(`${c.boton} ${c.destino || ''}`)).length,
      paginas_mas_tocadas: Object.entries((d.clics || []).reduce((m, c) => ({ ...m, [c.pagina]: (m[c.pagina] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([p, n]) => `${p} (${n})`),
    },
  }
}

const limpio = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n)

async function voz(texto) {
  const clave = process.env.ELEVENLABS_API_KEY
  if (!clave || !texto) return null
  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOZ}?output_format=mp3_44100_64`, {
      method: 'POST',
      headers: { 'xi-api-key': clave, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text: texto, model_id: MODELO_VOZ, language_code: 'es', voice_settings: { stability: 0.4, similarity_boost: 0.75, style: 0.4 } }),
      signal: AbortSignal.timeout(20000),
    })
    if (!r.ok) { console.error('coni voz', r.status, (await r.text()).slice(0, 200)); return null }
    return Buffer.from(await r.arrayBuffer()).toString('base64')
  } catch (e) {
    console.error('coni voz', e?.message)
    return null
  }
}

// body: { texto, historial: [{role, content}], animo, energia }
export async function responderConi(datos, body) {
  if (!process.env.ANTHROPIC_API_KEY) { const e = new Error('sin-clave'); e.codigo = 'sin-clave'; throw e }
  const pregunta = limpio(body.texto, 600)
  if (!pregunta) { const e = new Error('vacio'); e.codigo = 'vacio'; throw e }
  const historial = (Array.isArray(body.historial) ? body.historial : []).slice(-8)
    .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && m.content)
    .map((m) => ({ role: m.role, content: limpio(m.content, 600) }))
  while (historial.length && historial[0].role !== 'user') historial.shift()
  const msgs = [...historial, { role: 'user', content: pregunta }]
  // La API pide turnos alternados: si quedan dos "user" seguidos, se unen.
  const alternados = []
  for (const m of msgs) {
    const ult = alternados[alternados.length - 1]
    if (ult && ult.role === m.role) ult.content += `\n${m.content}`
    else alternados.push({ ...m })
  }
  const estado = `Ánimo ${Math.round(Number(body.animo) || 70)}/100, energía ${Math.round(Number(body.energia) || 70)}/100.`
  const hoy = new Date().toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  const client = new Anthropic()
  let a
  for (let intento = 1; ; intento++) {
    try {
      const resp = await client.beta.messages.create({
        model: MODELO,
        max_tokens: 1500,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'low', format: { type: 'json_schema', schema: ESQUEMA } },
        system: [
          { type: 'text', text: `${INSTRUCCIONES}\n\nFicha de servicios y precios de JuanoConecta:\n${fichaParaIA()}`, cache_control: { type: 'ephemeral' } },
          { type: 'text', text: `Hoy es ${hoy}. ${estado}\n\nDatos del panel de Juan:\n${JSON.stringify(datos)}` },
        ],
        messages: alternados,
      })
      if (resp.stop_reason === 'refusal' || resp.stop_reason === 'max_tokens') throw new Error(`coni stop ${resp.stop_reason}`)
      const crudo = resp.content.filter((x) => x.type === 'text').map((x) => x.text).join('')
      a = JSON.parse(crudo.slice(crudo.indexOf('{'), crudo.lastIndexOf('}') + 1))
      break
    } catch (e) {
      console.error('coni ia intento', intento, e?.message)
      if (intento >= 2) throw e
      await new Promise((r) => setTimeout(r, 500))
    }
  }
  const texto = limpio(a.texto, 700) || 'Perdón, me distraje. ¿Me lo repetís?'
  const emocion = ['feliz', 'neutral', 'pensativo'].includes(a.emocion) ? a.emocion : 'neutral'
  return { texto, emocion, audio: await voz(texto), conVoz: Boolean(process.env.ELEVENLABS_API_KEY) }
}
