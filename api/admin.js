// Panel de admin: una sola función con varias acciones (?accion=...), para no sumar funciones en Vercel.
// Usa la misma contraseña que los leads (ADMIN_SECRET) y la service key de Supabase.
import { productos, precioNumero } from '../src/data/tienda.js'
import { armarHoy } from './_agente-hoy.js'
import { resumenPanel, responderConi } from './_coni.js'
import { claveAdmin, cortarAdmin } from './_seguridad.js'
import { PUERTAS } from '../src/data/adviento.js'

const ETAPAS = ['nuevo', 'contactado', 'interesado', 'propuesta', 'cliente', 'descartado']
const ORIGENES = ['lead', 'encuesta', 'venta', 'manual', 'curso', 'contacto']
// Etiquetas que ya tenían los leads en el panel viejo → etapa de seguimiento.
const LABEL_A_ETAPA = { interesado: 'interesado', 'en-negociacion': 'propuesta', cerrado: 'cliente', descartado: 'descartado' }

// Productos de la tienda que se cobran con links fijos de Mercado Pago o con Gumroad: esos pagos no pasan
// por api/webhook-mp, así que se traen de cada plataforma al abrir el panel (mp_id único evita duplicados).
const TIENDA = productos.filter((p) => p.btnARS || p.btnUSD).map((p) => ({ nombre: p.nombre, ars: precioNumero(p.precioARS) }))
const deTienda = (pago) => {
  const desc = String(pago.description || '').toLowerCase()
  // Si no coincide el nombre, el monto exacto (solo pagos online: los cobros con QR o Point tienen pos_id).
  return TIENDA.find((t) => desc.includes(t.nombre.toLowerCase())) || (!pago.pos_id && TIENDA.find((t) => t.ars === pago.transaction_amount))
}

async function sincronizarTienda(db) {
  const { MP_ACCESS_TOKEN, GUMROAD_ACCESS_TOKEN } = process.env
  const filas = []
  const desde = new Date(Date.now() - 90 * 86400000)
  if (MP_ACCESS_TOKEN) {
    try {
      const r = await fetch('https://api.mercadopago.com/v1/payments/search?status=approved&sort=date_created&criteria=desc&range=date_created&begin_date=NOW-90DAYS&end_date=NOW&limit=100', {
        headers: { Authorization: `Bearer ${MP_ACCESS_TOKEN}` },
      })
      const d = r.ok ? await r.json() : { results: [] }
      for (const pago of d.results || []) {
        if (pago.external_reference) continue // pagos de la web con checkout propio: ya los guarda el webhook
        const prod = deTienda(pago)
        if (!prod) continue
        const payer = pago.payer || {}
        filas.push({
          mp_id: String(pago.id), created_at: pago.date_approved || pago.date_created || new Date().toISOString(), servicio: prod.nombre, monto: pago.transaction_amount,
          moneda: 'ARS', material: 'tienda', cliente: [payer.first_name, payer.last_name].filter(Boolean).join(' ') || null, email: payer.email || null,
        })
      }
    } catch (e) { console.error('sync mp', e?.message) }
  }
  if (GUMROAD_ACCESS_TOKEN) {
    try {
      // Gumroad devuelve las ventas de a páginas (page_key); con 5 alcanza para 90 días de una tienda chica.
      const ventas = []
      let pagina = ''
      for (let i = 0; i < 5; i++) {
        const q = new URLSearchParams({ access_token: GUMROAD_ACCESS_TOKEN, after: desde.toISOString().slice(0, 10), ...(pagina ? { page_key: pagina } : {}) })
        const r = await fetch(`https://api.gumroad.com/v2/sales?${q}`)
        const d = r.ok ? await r.json() : {}
        ventas.push(...(d.sales || []))
        pagina = d.next_page_key
        if (!pagina) break
      }
      for (const v of ventas) {
        if (v.refunded || v.chargedback) continue
        filas.push({
          mp_id: `gumroad:${v.id}`, created_at: v.created_at || new Date().toISOString(), servicio: v.product_name || 'Gumroad', monto: (Number(v.price) || 0) / 100,
          moneda: String(v.currency || 'usd').toUpperCase(), material: 'tienda', cliente: v.full_name || v.purchaser_name || null, email: v.email || null,
        })
      }
    } catch (e) { console.error('sync gumroad', e?.message) }
  }
  if (filas.length) {
    await db('ventas?on_conflict=mp_id', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: JSON.stringify(filas) })
  }
}

// Inversiones, ventas cargadas a mano y la configuración de la pestaña Inversiones. Viven en `seguimientos` como
// origen 'manual' con ref_id "inv-...", "vta-..." o "cfg-inversiones" porque desde acá no se pueden crear tablas
// nuevas; los datos van en `notas` como JSON y se filtran de la lista de contactos. Etapa 'cliente' para que, si
// algo los leyera, nunca aparezcan como contacto abierto.
const CATEGORIAS_INV = ['publicidad', 'suscripcion', 'contenido', 'herramienta', 'capacitacion', 'equipo', 'servicio', 'otro']
const FRECUENCIAS_INV = ['unico', 'mensual', 'anual']
const MEDIOS_VTA = ['transferencia', 'efectivo', 'mercadopago', 'tarjeta', 'otro']
const CASAS_DOLAR = ['oficial', 'blue', 'bolsa', 'tarjeta']
// Cobros (30/12/2026): lo que te deben ("cob-..."), abonos mensuales de clientes fijos ("abo-..."), meta del mes y
// facturas de las ventas de la tienda ("cfg-cobros"). Mismo esquema que inversiones: JSON en `notas`.
const LINEAS = ['redes', 'web', 'pauta', 'consultoria', 'capacitaciones', 'agentes', 'tienda', 'otro']
const esInterno = (g) => /^(inv-|vta-|cfg-|cob-|abo-)/.test(String(g.ref_id || ''))
const jsonNotas = (g) => { try { return JSON.parse(g.notas || '{}') || {} } catch (e) { return {} } }
const leerInversion = (g) => {
  const d = jsonNotas(g)
  return {
    id: g.ref_id, concepto: g.nombre || '', fecha: d.fecha || String(g.created_at || '').slice(0, 10), categoria: d.categoria || 'otro',
    monto: Number(d.monto) || 0, moneda: d.moneda === 'USD' ? 'USD' : 'ARS', frecuencia: FRECUENCIAS_INV.includes(d.frecuencia) ? d.frecuencia : 'unico',
    hasta: d.hasta || null, nota: d.nota || '', proyecto: d.proyecto || '', created_at: g.created_at,
  }
}
// Las ventas a mano salen con la misma forma que las de la tabla `ventas`, así la pestaña Ventas y los totales las suman igual.
const leerVentaManual = (g) => {
  const d = jsonNotas(g)
  return {
    id: g.ref_id, mp_id: g.ref_id, manual: true, created_at: `${d.fecha || String(g.created_at || '').slice(0, 10)}T12:00:00-03:00`,
    servicio: g.nombre || '', cliente: d.cliente || '', email: '', monto: Number(d.monto) || 0, moneda: d.moneda === 'USD' ? 'USD' : 'ARS',
    medio: MEDIOS_VTA.includes(d.medio) ? d.medio : 'otro', proyecto: d.proyecto || '', nota: d.nota || '',
    linea: LINEAS.includes(d.linea) ? d.linea : '', facturado: d.facturado === true, factura: d.factura || '', abono: d.abono || '',
  }
}
const leerPendiente = (g) => {
  const d = jsonNotas(g)
  return {
    id: g.ref_id, concepto: g.nombre || '', cliente: d.cliente || '', contacto: d.contacto || '', monto: Number(d.monto) || 0,
    moneda: d.moneda === 'USD' ? 'USD' : 'ARS', vence: d.vence || null, linea: LINEAS.includes(d.linea) ? d.linea : '',
    proyecto: d.proyecto || '', nota: d.nota || '', created_at: g.created_at,
  }
}
const leerAbono = (g) => {
  const d = jsonNotas(g)
  return {
    id: g.ref_id, servicio: g.nombre || '', cliente: d.cliente || '', contacto: d.contacto || '', monto: Number(d.monto) || 0,
    moneda: d.moneda === 'USD' ? 'USD' : 'ARS', dia: Math.min(31, Math.max(1, Number(d.dia) || 1)), desde: d.desde || null,
    hasta: d.hasta || null, linea: LINEAS.includes(d.linea) ? d.linea : '', proyecto: d.proyecto || '', nota: d.nota || '',
  }
}
const fechaOk = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '')
const texto = (v, n) => String(v || '').trim().slice(0, n)
const leerBody = (req) => (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {})

// Cotización del día (dolarapi.com, sin clave). Si falla, la pestaña sigue andando con pesos y dólares separados.
async function cotizaciones() {
  try {
    const r = await fetch('https://dolarapi.com/v1/dolares', { signal: AbortSignal.timeout(4000) })
    if (!r.ok) return null
    const lista = await r.json()
    const out = {}
    for (const c of lista || []) if (CASAS_DOLAR.includes(c.casa) && Number(c.venta)) out[c.casa] = { venta: Number(c.venta), fecha: c.fechaActualizacion || null }
    return Object.keys(out).length ? out : null
  } catch (e) { return null }
}

// Une leads, encuestas, ventas, lista de espera y cargados a mano, con la etapa y notas guardadas en `seguimientos`.
async function armarSeguimientos(db) {
  const [leads, encuestas, ventas, guardados] = await Promise.all([
    db('leads?select=id,email,created_at,label,notes,source&order=created_at.desc'),
    db('encuestas?select=id,created_at,material,nombre,contacto,intereses,puntaje&contacto=not.is.null&order=created_at.desc'),
    db('ventas?select=id,mp_id,created_at,servicio,monto,moneda,cliente,email&order=created_at.desc'),
    db('seguimientos?select=*'),
  ])
  const porClave = Object.fromEntries(guardados.map((g) => [`${g.origen}:${g.ref_id}`, g]))
  const usados = new Set()
  const armar = (origen, ref_id, base) => {
    const clave = `${origen}:${ref_id}`
    usados.add(clave)
    const g = porClave[clave]
    return { ...base, origen, ref_id, etapa: g?.etapa || base.etapa, proximo: g?.proximo || null, notas: g?.notas ?? base.notas ?? '' }
  }
  const lista = [
    ...leads.map((l) => armar('lead', String(l.id), {
      nombre: '', contacto: l.email, created_at: l.created_at, detalle: `Lead ${l.source || 'web'}`,
      etapa: LABEL_A_ETAPA[l.label] || 'nuevo', notas: l.notes || '',
    })),
    ...encuestas.filter((e) => String(e.contacto || '').trim()).map((e) => armar('encuesta', String(e.id), {
      nombre: e.nombre || '', contacto: e.contacto, created_at: e.created_at,
      detalle: `Encuesta ${e.material} · ${e.puntaje}★${(e.intereses || []).length ? ' · le interesa ' + e.intereses.join(', ') : ''}`, etapa: 'nuevo',
    })),
    ...ventas.map((v) => armar('venta', String(v.mp_id), {
      nombre: v.cliente || '', contacto: v.email || '', created_at: v.created_at,
      detalle: `Compró ${v.servicio || ''} (${v.moneda && v.moneda !== 'ARS' ? v.moneda + ' ' : '$'}${Math.round(v.monto || 0).toLocaleString('es-AR')})`, etapa: 'cliente',
    })),
    ...guardados.filter((g) => g.origen === 'curso').map((g) => armar('curso', g.ref_id, {
      nombre: g.nombre || '', contacto: g.contacto || '', created_at: g.created_at, detalle: 'Lista de espera del curso de IA', etapa: g.etapa,
    })),
    ...guardados.filter((g) => g.origen === 'contacto').map((g) => armar('contacto', g.ref_id, {
      nombre: g.nombre || '', contacto: g.contacto || '', created_at: g.created_at, etapa: g.etapa,
      detalle: String(g.ref_id).startsWith('adv') ? `Calendario de Adviento, puerta ${String(g.ref_id).slice(3, 5)}` : 'Formulario de contacto de la web',
    })),
    ...guardados.filter((g) => g.origen === 'manual' && !esInterno(g)).map((g) => armar('manual', g.ref_id, {
      nombre: g.nombre || '', contacto: g.contacto || '', created_at: g.created_at, detalle: String(g.ref_id).startsWith('adv') ? `Calendario de Adviento, puerta ${String(g.ref_id).slice(3, 5)}` : String(g.ref_id).startsWith('web-') ? 'Formulario de contacto de la web' : 'Cargado a mano', etapa: g.etapa,
    })),
  ]
  return lista
}

export default async function handler(req, res) {
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env
  const corte = claveAdmin(req, req.headers['x-admin-secret'])
  if (corte) return cortarAdmin(res, corte)
  res.setHeader('Cache-Control', 'no-store')

  const db = async (ruta, opciones = {}) => {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, {
      ...opciones,
      headers: {
        apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, 'Content-Type': 'application/json',
        ...(opciones.headers || {}),
      },
    })
    if (!r.ok) throw new Error(`${ruta}: ${r.status} ${await r.text()}`)
    return r.status === 204 ? null : r.json()
  }

  try {
    const accion = req.query?.accion
    if (req.method === 'GET' && accion === 'encuestas') return res.status(200).json(await db('encuestas?select=*&order=created_at.desc'))
    if (req.method === 'GET' && (accion === 'ventas' || accion === 'seguimientos')) {
      try { await sincronizarTienda(db) } catch (e) { console.error('sync tienda', e?.message) }
    }
    if (req.method === 'GET' && accion === 'ventas') {
      const [web, manuales] = await Promise.all([
        db('ventas?select=*&order=created_at.desc'),
        db('seguimientos?select=ref_id,nombre,notas,created_at&origen=eq.manual&ref_id=like.vta-*'),
      ])
      return res.status(200).json([...web, ...manuales.map(leerVentaManual)].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))))
    }
    if (req.method === 'GET' && accion === 'clics') {
      const desde = new Date(Date.now() - 90 * 86400000).toISOString()
      return res.status(200).json(await db(`clics?select=created_at,pagina,boton,destino&created_at=gte.${desde}&order=created_at.desc&limit=10000`))
    }

    // Calendario de Adviento: aperturas por puerta (clics /adviento/NN; boton 'historia' = la subieron a su historia) y reclamos de cupos y sorteos (seguimientos adv..).
    if (req.method === 'GET' && accion === 'adviento') {
      const [aperturas, reclamos] = await Promise.all([
        db('clics?select=pagina,boton,created_at&pagina=like./adviento/*&limit=50000'),
        db('seguimientos?select=ref_id,nombre,contacto,notas,etapa,created_at&origen=in.(contacto,manual)&ref_id=like.adv*&order=created_at.desc'),
      ])
      const puertas = PUERTAS.map((p) => {
        const nn = String(p.dia).padStart(2, '0')
        return {
          dia: p.dia, titulo: p.titulo, tipo: p.tipo, cupos: p.cupos || null,
          aperturas: aperturas.filter((a) => a.pagina === `/adviento/${nn}` && a.boton !== 'historia').length,
          historias: aperturas.filter((a) => a.pagina === `/adviento/${nn}` && a.boton === 'historia').length,
          reclamos: reclamos.filter((r) => String(r.ref_id).slice(3, 5) === nn).length,
        }
      })
      return res.status(200).json({ puertas, reclamos })
    }

    // Lista "Hoy": el agente lee los contactos y deja temperatura, motivo y mensaje listo. Se arma cuando Juan aprieta el botón.
    if (req.method === 'POST' && accion === 'hoy') {
      try {
        return res.status(200).json(await armarHoy(await armarSeguimientos(db)))
      } catch (e) {
        console.error('hoy', e?.message)
        return res.status(e?.codigo === 'sin-clave' ? 503 : 502).json({ error: e?.codigo === 'sin-clave' ? 'sin-clave' : 'No se pudo armar la lista. Probá de nuevo en un rato.' })
      }
    }

    // Coni, la mascota asistente (/admin/coni): lee un resumen del panel y contesta con voz. Solo lee, no cambia nada.
    if (req.method === 'POST' && accion === 'coni') {
      try {
        const hace = (d) => new Date(Date.now() - d * 86400000).toISOString()
        const [lista, internos, web, opiniones, clics] = await Promise.all([
          armarSeguimientos(db),
          db('seguimientos?select=ref_id,nombre,notas,created_at&origen=eq.manual&or=(ref_id.like.cob-*,ref_id.like.abo-*,ref_id.like.vta-*,ref_id.like.inv-*,ref_id.eq.cfg-cobros)'),
          db('ventas?select=created_at,servicio,monto,moneda,cliente&order=created_at.desc&limit=60'),
          db('opiniones?select=created_at,estrellas,servicio,nombre,texto,visible&order=created_at.desc&limit=10').catch(() => []),
          db(`clics?select=pagina,boton,destino&created_at=gte.${hace(7)}&limit=5000`).catch(() => []),
        ])
        const cfg = internos.find((g) => g.ref_id === 'cfg-cobros')
        const ventas = [...web, ...internos.filter((g) => g.ref_id.startsWith('vta-')).map(leerVentaManual)]
          .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
        const datos = resumenPanel({
          lista, ventas, config: cfg ? jsonNotas(cfg) : {},
          pendientes: internos.filter((g) => g.ref_id.startsWith('cob-')).map(leerPendiente),
          abonos: internos.filter((g) => g.ref_id.startsWith('abo-')).map(leerAbono),
          gastos: internos.filter((g) => g.ref_id.startsWith('inv-')).map(leerInversion),
          opiniones, clics,
        })
        return res.status(200).json(await responderConi(datos, leerBody(req)))
      } catch (e) {
        console.error('coni', e?.message)
        if (e?.codigo === 'vacio') return res.status(400).json({ error: 'No te escuché. ¿Me lo repetís?' })
        return res.status(e?.codigo === 'sin-clave' ? 503 : 502).json({ error: e?.codigo === 'sin-clave' ? 'Me falta la clave de la IA.' : 'Se me cortó la conexión. Probá de nuevo.' })
      }
    }

    if (req.method === 'GET' && accion === 'seguimientos') return res.status(200).json(await armarSeguimientos(db))

    if (req.method === 'POST' && accion === 'guardar-seguimiento') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
      const origen = ORIGENES.includes(b.origen) ? b.origen : null
      if (!origen) return res.status(400).json({ error: 'Origen inválido' })
      const fila = {
        origen,
        ref_id: origen === 'manual' && !b.ref_id ? `m${Date.now()}` : String(b.ref_id || '').slice(0, 100),
        updated_at: new Date().toISOString(),
      }
      if (!fila.ref_id) return res.status(400).json({ error: 'Falta el contacto' })
      if (b.etapa !== undefined) {
        if (!ETAPAS.includes(b.etapa)) return res.status(400).json({ error: 'Etapa inválida' })
        fila.etapa = b.etapa
      }
      if (b.proximo !== undefined) fila.proximo = /^\d{4}-\d{2}-\d{2}$/.test(b.proximo || '') ? b.proximo : null
      if (b.notas !== undefined) fila.notas = String(b.notas || '').slice(0, 2000)
      if (b.nombre !== undefined) fila.nombre = String(b.nombre || '').slice(0, 200)
      if (b.contacto !== undefined) fila.contacto = String(b.contacto || '').slice(0, 200)
      const [guardado] = await db('seguimientos?on_conflict=origen,ref_id', {
        method: 'POST', headers: { Prefer: 'return=representation,resolution=merge-duplicates' }, body: JSON.stringify(fila),
      })
      return res.status(200).json(guardado)
    }

    if (req.method === 'GET' && accion === 'opiniones') return res.status(200).json(await db('opiniones?select=*&order=created_at.desc'))
    if (req.method === 'POST' && accion === 'opinion-visible') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
      const id = Number(b.id)
      if (!Number.isInteger(id) || typeof b.visible !== 'boolean') return res.status(400).json({ error: 'Datos inválidos' })
      await db(`opiniones?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ visible: b.visible }) })
      return res.status(200).json({ ok: true })
    }

    if (req.method === 'GET' && accion === 'inversiones') {
      const [filas, dolar] = await Promise.all([
        db('seguimientos?select=ref_id,nombre,notas,created_at&origen=eq.manual&or=(ref_id.like.inv-*,ref_id.eq.cfg-inversiones)'),
        cotizaciones(),
      ])
      const cfg = filas.find((g) => g.ref_id === 'cfg-inversiones')
      return res.status(200).json({
        lista: filas.filter((g) => g.ref_id !== cfg?.ref_id).map(leerInversion).sort((x, y) => y.fecha.localeCompare(x.fecha)),
        config: cfg ? jsonNotas(cfg) : {}, dolar,
      })
    }
    // Guarda en `seguimientos` un registro interno (inversión, venta a mano o configuración).
    const guardarInterno = async (ref_id, nombre, datos) => {
      const [g] = await db('seguimientos?on_conflict=origen,ref_id', {
        method: 'POST', headers: { Prefer: 'return=representation,resolution=merge-duplicates' },
        body: JSON.stringify({ origen: 'manual', ref_id, nombre, contacto: '', etapa: 'cliente', notas: JSON.stringify(datos), updated_at: new Date().toISOString() }),
      })
      return g
    }
    const idOk = (pref, v) => new RegExp(`^${pref}-\\d{10,}$`).test(String(v || ''))
    const montoOk = (v) => { const n = Math.round(Number(v) * 100) / 100; return Number.isFinite(n) && n >= 0 && n <= 1e11 ? n : null }

    if (req.method === 'POST' && accion === 'guardar-inversion') {
      const b = leerBody(req)
      const concepto = texto(b.concepto, 200), monto = montoOk(b.monto)
      if (!concepto) return res.status(400).json({ error: 'Falta el concepto' })
      if (monto === null) return res.status(400).json({ error: 'Monto inválido' })
      if (!fechaOk(b.fecha)) return res.status(400).json({ error: 'Fecha inválida' })
      const datos = {
        fecha: b.fecha, monto, moneda: b.moneda === 'USD' ? 'USD' : 'ARS',
        categoria: CATEGORIAS_INV.includes(b.categoria) ? b.categoria : 'otro',
        frecuencia: FRECUENCIAS_INV.includes(b.frecuencia) ? b.frecuencia : 'unico',
        hasta: fechaOk(b.hasta) ? b.hasta : null, nota: texto(b.nota, 1000), proyecto: texto(b.proyecto, 100),
      }
      const g = await guardarInterno(idOk('inv', b.id) ? String(b.id) : `inv-${Date.now()}`, concepto, datos)
      return res.status(200).json(leerInversion(g))
    }
    if (req.method === 'POST' && accion === 'guardar-venta-manual') {
      const b = leerBody(req)
      const servicio = texto(b.servicio, 200), monto = montoOk(b.monto)
      if (!servicio) return res.status(400).json({ error: 'Falta qué vendiste' })
      if (monto === null) return res.status(400).json({ error: 'Monto inválido' })
      if (!fechaOk(b.fecha)) return res.status(400).json({ error: 'Fecha inválida' })
      const datos = {
        fecha: b.fecha, monto, moneda: b.moneda === 'USD' ? 'USD' : 'ARS', cliente: texto(b.cliente, 200),
        medio: MEDIOS_VTA.includes(b.medio) ? b.medio : 'otro', proyecto: texto(b.proyecto, 100), nota: texto(b.nota, 1000),
        linea: LINEAS.includes(b.linea) ? b.linea : '', facturado: b.facturado === true, factura: texto(b.factura, 60),
        abono: idOk('abo', b.abono) ? String(b.abono) : '',
      }
      // Si viene de un pendiente que se cobró entero, se borra el pendiente en el mismo paso.
      const g = await guardarInterno(idOk('vta', b.id) ? String(b.id) : `vta-${Date.now()}`, servicio, datos)
      if (idOk('cob', b.cerrarPendiente)) await db(`seguimientos?origen=eq.manual&ref_id=eq.${b.cerrarPendiente}`, { method: 'DELETE' })
      return res.status(200).json(leerVentaManual(g))
    }

    // ---- Cobros: pendientes, abonos, meta del mes y facturas de la tienda ----
    if (req.method === 'GET' && accion === 'cobros') {
      const filas = await db('seguimientos?select=ref_id,nombre,notas,created_at&origen=eq.manual&or=(ref_id.like.cob-*,ref_id.like.abo-*,ref_id.eq.cfg-cobros)')
      const cfg = filas.find((g) => g.ref_id === 'cfg-cobros')
      return res.status(200).json({
        pendientes: filas.filter((g) => g.ref_id.startsWith('cob-')).map(leerPendiente),
        abonos: filas.filter((g) => g.ref_id.startsWith('abo-')).map(leerAbono),
        config: cfg ? jsonNotas(cfg) : {},
      })
    }
    if (req.method === 'POST' && accion === 'guardar-pendiente') {
      const b = leerBody(req)
      const concepto = texto(b.concepto, 200), monto = montoOk(b.monto)
      if (!concepto) return res.status(400).json({ error: 'Falta qué te deben' })
      if (!monto) return res.status(400).json({ error: 'Monto inválido' })
      const datos = {
        cliente: texto(b.cliente, 200), contacto: texto(b.contacto, 100), monto, moneda: b.moneda === 'USD' ? 'USD' : 'ARS',
        vence: fechaOk(b.vence) ? b.vence : null, linea: LINEAS.includes(b.linea) ? b.linea : '', proyecto: texto(b.proyecto, 100), nota: texto(b.nota, 1000),
      }
      const g = await guardarInterno(idOk('cob', b.id) ? String(b.id) : `cob-${Date.now()}`, concepto, datos)
      return res.status(200).json(leerPendiente(g))
    }
    if (req.method === 'POST' && accion === 'guardar-abono') {
      const b = leerBody(req)
      const servicio = texto(b.servicio, 200), monto = montoOk(b.monto)
      if (!servicio) return res.status(400).json({ error: 'Falta el servicio' })
      if (!monto) return res.status(400).json({ error: 'Monto inválido' })
      const datos = {
        cliente: texto(b.cliente, 200), contacto: texto(b.contacto, 100), monto, moneda: b.moneda === 'USD' ? 'USD' : 'ARS',
        dia: Math.min(31, Math.max(1, Math.round(Number(b.dia) || 1))), desde: fechaOk(b.desde) ? b.desde : null, hasta: fechaOk(b.hasta) ? b.hasta : null,
        linea: LINEAS.includes(b.linea) ? b.linea : '', proyecto: texto(b.proyecto, 100), nota: texto(b.nota, 1000),
      }
      const g = await guardarInterno(idOk('abo', b.id) ? String(b.id) : `abo-${Date.now()}`, servicio, datos)
      return res.status(200).json(leerAbono(g))
    }
    // Meta del mes y facturas de las ventas de la tienda (no se puede agregar columna a `ventas`): { mp_id: número o 's/n' }.
    if (req.method === 'POST' && accion === 'guardar-config-cobros') {
      const b = leerBody(req)
      const [g] = await db('seguimientos?select=notas&origen=eq.manual&ref_id=eq.cfg-cobros')
      const actual = g ? jsonNotas(g) : {}
      const datos = { ...actual }
      if ('meta' in b) datos.meta = montoOk(b.meta) || null
      if ('metaGastos' in b) datos.metaGastos = montoOk(b.metaGastos) || null
      if (b.factura && typeof b.factura === 'object') {
        const facturas = { ...(actual.facturas || {}) }
        const mp = texto(b.factura.mp_id, 80)
        if (mp) { if (b.factura.numero) facturas[mp] = texto(b.factura.numero, 60); else delete facturas[mp] }
        datos.facturas = facturas
      }
      await guardarInterno('cfg-cobros', 'Configuración de cobros', datos)
      return res.status(200).json(datos)
    }
    if (req.method === 'POST' && accion === 'guardar-config-inversiones') {
      const b = leerBody(req)
      const tope = montoOk(b.tope)
      const datos = {
        tope: tope || null, casa: CASAS_DOLAR.includes(b.casa) ? b.casa : 'tarjeta',
        cotizacion: montoOk(b.cotizacion) || null, enPesos: b.enPesos === true,
      }
      await guardarInterno('cfg-inversiones', 'Configuración de inversiones', datos)
      return res.status(200).json(datos)
    }
    if (req.method === 'POST' && ['borrar-inversion', 'borrar-venta-manual', 'borrar-pendiente', 'borrar-abono'].includes(accion)) {
      const b = leerBody(req), pref = { 'borrar-inversion': 'inv', 'borrar-venta-manual': 'vta', 'borrar-pendiente': 'cob', 'borrar-abono': 'abo' }[accion]
      if (!idOk(pref, b.id)) return res.status(400).json({ error: 'Falta el registro' })
      await db(`seguimientos?origen=eq.manual&ref_id=eq.${b.id}`, { method: 'DELETE' })
      return res.status(200).json({ ok: true })
    }

    if (req.method === 'POST' && accion === 'borrar-manual') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
      if (!b.ref_id) return res.status(400).json({ error: 'Falta el contacto' })
      await db(`seguimientos?origen=eq.manual&ref_id=eq.${encodeURIComponent(b.ref_id)}`, { method: 'DELETE' })
      return res.status(200).json({ ok: true })
    }

    return res.status(400).json({ error: 'Acción desconocida' })
  } catch (err) {
    console.error('admin', err?.message)
    return res.status(500).json({ error: 'Error interno' })
  }
}
