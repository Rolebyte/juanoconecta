// Formulario de contacto del inicio (#contacto). Guarda la consulta en `seguimientos`
// (origen 'manual' con ref_id 'web-...': la base solo acepta ciertos orígenes y 'contacto' no está), así aparece en el panel /admin → Seguimientos y en Hoy, y le avisa a Juan por mail.
// Con ?tipo=chat atiende el chat de muestra (/chat, ver _chat.js).
// Con ?tipo=turnos-legales atiende el turnero de muestra de Legales Rafaela (ver _turnos-legales.js).
// Con ?tipo=adviento atiende los cupos del calendario de Adviento (ver adviento() más abajo).
import { limite, origenAjeno, cuerpo } from './_seguridad.js'
import { PUERTAS, conCupo, seReclama, reclamoAbierto } from '../src/data/adviento.js'
import { chat } from './_chat.js'
import { turnosLegales } from './_turnos-legales.js'

const texto = (v, max) => String(v ?? '').trim().slice(0, max)
const html = (s) => String(s ?? '-').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

const db = (ruta, opciones = {}) => {
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env
  return fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, ...(opciones.headers || {}) },
  })
}

// Reclamos del calendario: se guardan en `seguimientos` con ref_id "adv02-..." (origen 'manual': la restricción
// seguimientos_origen_check de la base no acepta 'contacto' y rechazaba todos los reclamos. Así no hace falta
// tabla nueva y aparecen solos en el panel). Los cupos se cuentan acá, del lado del servidor.
async function reclamos() {
  const r = await db('seguimientos?select=ref_id,contacto&origen=in.(contacto,manual)&ref_id=like.adv*')
  if (!r.ok) throw new Error(`reclamos ${r.status}`)
  return r.json()
}
const diaDe = (ref) => Number(String(ref).slice(3, 5))

async function adviento(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method === 'GET') {
    // Cupos tomados por puerta: { "2": 1, "4": 0, ... } solo de las puertas con cupo.
    const filas = await reclamos()
    const tomados = {}
    for (const p of PUERTAS.filter(seReclama)) tomados[p.dia] = filas.filter((f) => diaDe(f.ref_id) === p.dia).length
    return res.status(200).json({ tomados })
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (origenAjeno(req)) return res.status(403).json({ error: 'Origen no permitido' })
  if (limite(req, 'adviento', 6, 10 * 60 * 1000)) return res.status(429).json({ error: 'Demasiados envíos. Probá en unos minutos.' })
  const b = cuerpo(req)
  // Campo trampa: antes se descartaba en silencio, pero el autocompletar del navegador de Instagram puede llenarlo
  // y se perdían reclamos reales. Ahora se guarda igual, marcado para revisar.
  const sospechoso = Boolean(b.sitio)

  const puerta = PUERTAS.find((p) => p.dia === Number(b.dia))
  if (!puerta || !seReclama(puerta)) return res.status(400).json({ error: 'Esta puerta no tiene cupos.' })
  if (!reclamoAbierto(puerta)) return res.status(400).json({ error: 'Esta puerta no está disponible.' })
  const nombre = texto(b.nombre, 120)
  const whatsapp = texto(b.whatsapp, 40)
  const negocio = texto(b.negocio, 160)
  const email = texto(b.email, 160)
  if (!nombre) return res.status(400).json({ error: 'Falta tu nombre' })
  if (whatsapp.replace(/\D/g, '').length < 8) return res.status(400).json({ error: 'Revisá el número de WhatsApp' })
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'El correo no es válido' })

  const filas = await reclamos()
  const deEsta = filas.filter((f) => diaDe(f.ref_id) === puerta.dia)
  const solo = (s) => String(s).replace(/\D/g, '').slice(-8)
  if (deEsta.some((f) => solo(f.contacto).length && solo(f.contacto) === solo(whatsapp))) {
    return res.status(200).json({ ok: true, repetido: true })
  }
  if (conCupo(puerta) && deEsta.length >= puerta.cupos) return res.status(409).json({ error: 'agotado', quedan: 0 })

  const dd = String(puerta.dia).padStart(2, '0')
  const fila = {
    origen: 'manual',
    ref_id: `adv${dd}-${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
    nombre,
    contacto: [whatsapp, email].filter(Boolean).join(' · '),
    etapa: 'nuevo',
    proximo: new Date().toISOString().slice(0, 10),
    notas: `${sospechoso ? '[Revisar: posible bot] ' : ''}Adviento, puerta ${dd}: ${puerta.titulo}.${negocio ? ` Negocio o cuenta: ${negocio}.` : ''}`,
  }
  const r = await db('seguimientos', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(fila) })
  console.log('adviento reclamo', dd, sospechoso ? 'sospechoso' : 'ok', r.status)
  if (!r.ok) {
    const detalle = await r.text()
    console.error('adviento supabase', r.status, detalle)
    // El detalle de la base queda solo en los logs: mostrarlo al público le da pistas a un atacante.
    return res.status(500).json({ error: 'No se pudo guardar' })
  }
  await avisar(`Adviento puerta ${dd}: ${nombre}`, `<p><b>${html(puerta.titulo)}</b></p>
    <p><b>Nombre:</b> ${html(nombre)}<br><b>WhatsApp:</b> ${html(whatsapp)}<br><b>Correo:</b> ${html(email || '-')}<br><b>Negocio o cuenta:</b> ${html(negocio || '-')}</p>
    <p>Ya está en el panel, en Seguimientos y en la pestaña Adviento.</p>`, email)
  const quedan = conCupo(puerta) ? Math.max(0, puerta.cupos - deEsta.length - 1) : null
  return res.status(200).json({ ok: true, quedan })
}

async function avisar(asunto, cuerpoHtml, replyTo) {
  const { RESEND_API_KEY } = process.env
  if (!RESEND_API_KEY) return
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: 'JuanoConecta <onboarding@resend.dev>', to: ['jgallino1@gmail.com'], ...(replyTo ? { reply_to: replyTo } : {}),
        subject: asunto, html: `<div style="font-family:Arial,sans-serif;padding:24px">${cuerpoHtml}</div>`,
      }),
    })
  } catch (e) {
    console.error('aviso mail', e?.message)
  }
}

export default async function handler(req, res) {
  if (req.query?.tipo === 'chat') return chat(req, res) // chat de muestra de /chat (ver _chat.js)
  if (req.query?.tipo === 'turnos-legales') return turnosLegales(req, res) // turnero de muestra de /muestras/legales-rafaela
  if (req.query?.tipo === 'adviento') {
    try { return await adviento(req, res) } catch (e) {
      console.error('adviento', e?.message)
      return res.status(500).json({ error: 'No se pudo completar. Probá de nuevo en un rato.' })
    }
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (origenAjeno(req)) return res.status(403).json({ error: 'Origen no permitido' })
  if (limite(req, 'contacto', 5, 10 * 60 * 1000)) return res.status(429).json({ error: 'Demasiados envíos. Probá en unos minutos.' })
  const b = cuerpo(req)
  if (b.sitio) return res.status(200).json({ ok: true }) // campo trampa para bots

  const nombre = texto(b.nombre, 120)
  const email = texto(b.email, 160)
  const whatsapp = texto(b.whatsapp, 40)
  const servicio = texto(b.servicio, 80)
  const mensaje = texto(b.mensaje, 2000)
  if (!nombre) return res.status(400).json({ error: 'Falta el nombre' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'El correo no es válido' })
  if (!mensaje) return res.status(400).json({ error: 'Falta el mensaje' })

  const { SUPABASE_URL, SUPABASE_SERVICE_KEY, RESEND_API_KEY } = process.env
  const fila = {
    origen: 'manual',
    ref_id: `web-${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
    nombre,
    contacto: [whatsapp, email].filter(Boolean).join(' · '),
    etapa: 'nuevo',
    proximo: new Date().toISOString().slice(0, 10),
    notas: `${servicio ? `Le interesa: ${servicio}. ` : ''}Mensaje: ${mensaje}`,
  }
  const r = await fetch(`${SUPABASE_URL}/rest/v1/seguimientos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, Prefer: 'return=minimal' },
    body: JSON.stringify(fila),
  })
  if (!r.ok) {
    console.error('contacto supabase', r.status, await r.text())
    return res.status(500).json({ error: 'No se pudo guardar' })
  }

  if (RESEND_API_KEY) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_API_KEY}` },
        body: JSON.stringify({
          from: 'JuanoConecta <onboarding@resend.dev>',
          to: ['jgallino1@gmail.com'],
          reply_to: email,
          subject: `Consulta desde la web: ${nombre}`,
          html: `<div style="font-family:Arial,sans-serif;padding:24px"><h2 style="margin:0 0 12px">Nueva consulta desde el formulario de la web</h2>
            <p><b>Nombre:</b> ${html(nombre)}<br><b>Correo:</b> ${html(email)}<br><b>WhatsApp:</b> ${html(whatsapp || '-')}<br><b>Servicio:</b> ${html(servicio || '-')}</p>
            <p><b>Mensaje:</b><br>${html(mensaje).replace(/\n/g, '<br>')}</p>
            <p>Ya está en el panel, en Seguimientos.</p></div>`,
        }),
      })
    } catch (e) {
      console.error('contacto mail', e?.message)
    }
  }
  return res.status(200).json({ ok: true })
}
