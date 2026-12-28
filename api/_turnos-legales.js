// Turnero de MUESTRA para Legales Rafaela (/muestras/legales-rafaela, ruta /api/contacto?tipo=turnos-legales).
// Es una demostración con datos de ejemplo: todo el estado vive en una sola fila de `seguimientos`
// (origen 'manual', ref_id 'cfg-muestra-legales', datos en `notas` como JSON). El prefijo cfg- hace que el panel
// /admin la trate como interna y no la muestre como contacto. Desde acá no se pueden crear tablas nuevas.
// La versión real para el estudio va en su propia base, con usuarios reales.
// Usuarios de prueba (públicos a propósito, se muestran en la pantalla de ingreso): pamela/1111, pablo/2222, estudio/0000.
import { limite, origenAjeno, cuerpo } from './_seguridad.js'

const REF = 'cfg-muestra-legales'
const USUARIOS = { pamela: { clave: '1111', pro: 'p1' }, pablo: { clave: '2222', pro: 'p2' }, estudio: { clave: '0000', pro: null } }
const ESTADOS = ['pendiente', 'aceptado', 'cancelado', 'atendido']
const MAX_TURNOS = 400

const db = (ruta, opciones = {}) => {
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env
  return fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, ...(opciones.headers || {}) },
  })
}

const texto = (v, max) => String(v ?? '').trim().slice(0, max)
const pad = (n) => String(n).padStart(2, '0')
// Hora de Argentina (UTC-3, sin horario de verano).
const ahoraAR = () => new Date(Date.now() - 3 * 3600 * 1000)
const ymd = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
const sumarDias = (s, n) => { const d = new Date(`${s}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return ymd(d) }
const diaSemana = (s) => new Date(`${s}T00:00:00Z`).getUTCDay()
const toMin = (h) => { const [a, b] = String(h).split(':').map(Number); return a * 60 + b }
const toH = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`
const fechaOk = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '') && !Number.isNaN(new Date(`${v}T00:00:00Z`).getTime())
const horaOk = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v || '')
const telNorm = (t) => { let d = String(t).replace(/\D/g, ''); if (d.startsWith('0')) d = d.slice(1); if (!d.startsWith('54')) d = '549' + d; return d.slice(0, 15) }
const nuevoId = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

function semilla() {
  const pros = [
    { id: 'p1', nombre: 'Dra. Pamela Belén Cagnola', area: 'Abogada, Mat. 5-925', dias: [1, 2, 3, 4, 5], desde: '09:00', hasta: '13:00', dur: 30, bloqueos: [] },
    { id: 'p2', nombre: 'Dr. Pablo Enrique Bruneri', area: 'Abogado, Mat. 5-825', dias: [1, 3, 5], desde: '16:00', hasta: '19:00', dur: 30, bloqueos: [] },
  ]
  const ejemplos = [['María López', 'Accidente de tránsito'], ['Jorge Benítez', 'Reclamo a ART o comisión médica'], ['Lucía Ferreyra', 'Accidente o enfermedad laboral'], ['Carlos Giménez', 'Reclamo a un seguro'], ['Ana Rossi', 'Sucesión'], ['Diego Martínez', 'Juicio laboral']]
  const turnos = []
  const hoy = ymd(ahoraAR())
  let k = 0
  for (let i = 1; i < 12 && k < ejemplos.length; i++) {
    const f = sumarDias(hoy, i)
    for (const p of pros) {
      if (k >= ejemplos.length || !p.dias.includes(diaSemana(f))) continue
      const [nombre, motivo] = ejemplos[k]
      turnos.push({ id: nuevoId() + k, pro: p.id, fecha: f, hora: toH(toMin(p.desde) + p.dur * (k % 3)), nombre, tel: '549349200000' + k, motivo, nota: 'Turno de ejemplo', estado: k % 3 === 0 ? 'aceptado' : 'pendiente', creado: Date.now() })
      k++
    }
  }
  return { pros, turnos }
}

async function leer() {
  const r = await db(`seguimientos?select=notas,updated_at&origen=eq.manual&ref_id=eq.${REF}`)
  if (!r.ok) throw new Error(`leer ${r.status}`)
  const [fila] = await r.json()
  if (!fila) return { estado: semilla(), version: null }
  try { return { estado: JSON.parse(fila.notas), version: fila.updated_at } } catch { return { estado: semilla(), version: fila.updated_at } }
}

async function guardar(estado, version) {
  // Saca turnos viejos (más de 60 días) y limita el tamaño.
  const corte = sumarDias(ymd(ahoraAR()), -60)
  estado.turnos = estado.turnos.filter((t) => t.fecha >= corte).slice(-MAX_TURNOS)
  const fila = { origen: 'manual', ref_id: REF, nombre: 'Muestra turnero Legales Rafaela', contacto: '', etapa: 'cliente', notas: JSON.stringify(estado), updated_at: new Date().toISOString() }
  if (version === null) {
    const r = await db('seguimientos?on_conflict=origen,ref_id', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=merge-duplicates' }, body: JSON.stringify(fila) })
    if (!r.ok) throw new Error(`crear ${r.status}`)
    return true
  }
  // Solo guarda si nadie escribió en el medio (si no, se reintenta con datos frescos).
  const r = await db(`seguimientos?origen=eq.manual&ref_id=eq.${REF}&updated_at=eq.${encodeURIComponent(version)}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(fila) })
  if (!r.ok) throw new Error(`guardar ${r.status}`)
  return (await r.json()).length > 0
}

// Aplica un cambio con reintento si otro aparato guardó al mismo tiempo.
async function cambiar(fn) {
  for (let i = 0; i < 3; i++) {
    const { estado, version } = await leer()
    const resultado = fn(estado)
    if (resultado?.error) return resultado
    if (await guardar(estado, version)) return { estado }
  }
  return { error: 'Hubo mucho movimiento. Probá de nuevo.', codigo: 409 }
}

function libre(estado, pro, fecha, hora, ignorar) {
  const p = estado.pros.find((x) => x.id === pro)
  if (!p || !p.dias.includes(diaSemana(fecha)) || p.bloqueos.includes(fecha)) return false
  const m = toMin(hora)
  if (m < toMin(p.desde) || m + p.dur > toMin(p.hasta) || (m - toMin(p.desde)) % p.dur !== 0) return false
  const ahora = ahoraAR()
  if (fecha < ymd(ahora) || (fecha === ymd(ahora) && m <= ahora.getUTCHours() * 60 + ahora.getUTCMinutes())) return false
  return !estado.turnos.some((t) => t !== ignorar && t.pro === pro && t.fecha === fecha && t.hora === hora && t.estado !== 'cancelado')
}

const publico = (estado) => ({
  pros: estado.pros,
  // Para la web pública solo los horarios ocupados, sin datos de nadie.
  ocupados: estado.turnos.filter((t) => t.estado !== 'cancelado').map((t) => ({ pro: t.pro, fecha: t.fecha, hora: t.hora })),
})
const paraPanel = (estado, u) => ({ pros: estado.pros, turnos: u.pro ? estado.turnos.filter((t) => t.pro === u.pro) : estado.turnos })

function quien(req, b) {
  const u = USUARIOS[texto(b.usuario, 30).toLowerCase()]
  if (!u || u.clave !== String(b.clave || '')) return null
  return u
}
const puede = (u, pro) => !u.pro || u.pro === pro

export async function turnosLegales(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  try {
    if (req.method === 'GET') {
      const { estado } = await leer()
      return res.status(200).json(publico(estado))
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
    if (origenAjeno(req)) return res.status(403).json({ error: 'Origen no permitido' })
    const b = cuerpo(req)
    const accion = texto(b.accion, 20)

    if (accion === 'pedir') {
      if (limite(req, 'turnos-legales', 8, 10 * 60 * 1000)) return res.status(429).json({ error: 'Demasiados pedidos. Probá en unos minutos.' })
      const t = { id: nuevoId(), pro: texto(b.pro, 5), fecha: texto(b.fecha, 10), hora: texto(b.hora, 5), nombre: texto(b.nombre, 80), tel: telNorm(b.tel), motivo: texto(b.motivo, 60) || 'Consulta', nota: texto(b.nota, 500), estado: 'pendiente', creado: Date.now() }
      if (!t.nombre) return res.status(400).json({ error: 'Falta tu nombre.' })
      if (t.tel.length < 10) return res.status(400).json({ error: 'Revisá el número de WhatsApp.' })
      if (!fechaOk(t.fecha) || !horaOk(t.hora)) return res.status(400).json({ error: 'Elegí día y horario.' })
      const r = await cambiar((e) => (libre(e, t.pro, t.fecha, t.hora) ? void e.turnos.push(t) : { error: 'Ese horario se acaba de ocupar. Elegí otro.', codigo: 409 }))
      if (r.error) return res.status(r.codigo || 400).json({ error: r.error, ...(r.codigo === 409 ? publico((await leer()).estado) : {}) })
      return res.status(200).json({ ok: true, ...publico(r.estado) })
    }

    // De acá en adelante, panel: usuario y clave en cada pedido.
    if (limite(req, 'turnos-legales-panel', 300, 10 * 60 * 1000)) return res.status(429).json({ error: 'Demasiados pedidos. Probá en unos minutos.' })
    const u = quien(req, b)
    if (!u) {
      if (limite(req, 'turnos-legales-fallos', 20, 15 * 60 * 1000)) return res.status(429).json({ error: 'Demasiados intentos. Probá en 15 minutos.' })
      return res.status(401).json({ error: 'Usuario o clave incorrectos.' })
    }
    if (accion === 'panel') return res.status(200).json(paraPanel((await leer()).estado, u))

    let r
    if (accion === 'estado') {
      const nuevo = texto(b.estado, 12)
      if (!ESTADOS.includes(nuevo)) return res.status(400).json({ error: 'Estado inválido' })
      r = await cambiar((e) => {
        const t = e.turnos.find((x) => x.id === b.id)
        if (!t || !puede(u, t.pro)) return { error: 'No se encontró el turno.', codigo: 404 }
        if (nuevo === 'pendiente' && t.estado === 'cancelado' && e.turnos.some((x) => x !== t && x.pro === t.pro && x.fecha === t.fecha && x.hora === t.hora && x.estado !== 'cancelado')) return { error: 'Ese horario ya está ocupado.', codigo: 409 }
        t.estado = nuevo
      })
    } else if (accion === 'alta') {
      const t = { id: nuevoId(), pro: texto(b.pro, 5), fecha: texto(b.fecha, 10), hora: texto(b.hora, 5), nombre: texto(b.nombre, 80), tel: telNorm(b.tel), motivo: texto(b.motivo, 60) || 'Consulta', nota: 'Cargado a mano', estado: 'aceptado', creado: Date.now() }
      if (!puede(u, t.pro)) return res.status(403).json({ error: 'No podés cargar turnos de otro profesional.' })
      if (!t.nombre || !fechaOk(t.fecha) || !horaOk(t.hora)) return res.status(400).json({ error: 'Completá nombre, día y hora.' })
      r = await cambiar((e) => (e.turnos.some((x) => x.pro === t.pro && x.fecha === t.fecha && x.hora === t.hora && x.estado !== 'cancelado') ? { error: 'Ya hay un turno en ese horario.', codigo: 409 } : void e.turnos.push(t)))
    } else if (accion === 'agenda') {
      const dias = (Array.isArray(b.dias) ? b.dias : []).map(Number).filter((d) => d >= 0 && d <= 6)
      const dur = [20, 30, 45, 60].includes(Number(b.dur)) ? Number(b.dur) : 30
      if (!horaOk(b.desde) || !horaOk(b.hasta) || toMin(b.hasta) <= toMin(b.desde)) return res.status(400).json({ error: 'El horario de fin tiene que ser después del de inicio.' })
      if (!puede(u, b.pro)) return res.status(403).json({ error: 'No podés cambiar otra agenda.' })
      r = await cambiar((e) => { const p = e.pros.find((x) => x.id === b.pro); if (!p) return { error: 'No existe.', codigo: 404 }; Object.assign(p, { dias: [...new Set(dias)], desde: b.desde, hasta: b.hasta, dur }) })
    } else if (accion === 'bloqueo') {
      if (!puede(u, b.pro) || !fechaOk(b.fecha)) return res.status(400).json({ error: 'Fecha inválida.' })
      r = await cambiar((e) => {
        const p = e.pros.find((x) => x.id === b.pro); if (!p) return { error: 'No existe.', codigo: 404 }
        p.bloqueos = b.quitar ? p.bloqueos.filter((f) => f !== b.fecha) : [...new Set([...p.bloqueos, b.fecha])].slice(-60)
      })
    } else if (accion === 'reset') {
      r = await cambiar((e) => { const s = semilla(); e.pros = s.pros; e.turnos = s.turnos })
    } else {
      return res.status(400).json({ error: 'Acción desconocida' })
    }
    if (r.error) return res.status(r.codigo || 400).json({ error: r.error })
    return res.status(200).json(paraPanel(r.estado, u))
  } catch (e) {
    console.error('turnos-legales', e?.message)
    return res.status(500).json({ error: 'No se pudo completar. Probá de nuevo en un rato.' })
  }
}
