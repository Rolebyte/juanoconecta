import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WhatsAppButton from '../components/WhatsAppButton'
import { Eyebrow } from '../components/home/ui'
import { pixel } from '../pixel'
import { crearHistoria } from '../lib/historiaAdviento'
import { ADVIENTO, PUERTAS, TIPOS, conCupo, seReclama, diaArgentina, limiteReclamo } from '../data/adviento'

// Calendario de Adviento 2026 (juanoconecta.ar/adviento). Una puerta por día del 1 al 24 de diciembre,
// según la hora de Argentina. Sin registro para entrar: solo se dejan datos para reclamar un cupo o participar
// de un sorteo, y eso va al panel (Seguimientos). Las puertas que abre cada visitante se recuerdan en su navegador.

const ORO = '#E2C27A'
const URL_PAGINA = 'https://juanoconecta.ar/adviento'
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const dd = (n) => String(n).padStart(2, '0')
const waLink = (mensaje) => `https://wa.me/${ADVIENTO.whatsapp}?text=${encodeURIComponent(mensaje)}`
const fechaLimite = (iso) => { const [, m, d] = iso.split('-').map(Number); return `${d} de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m - 1]}` }

function leerAbiertas() {
  try { return JSON.parse(localStorage.getItem('adviento-abiertas') || '[]') } catch { return [] }
}
function guardarAbiertas(lista) {
  try { localStorage.setItem('adviento-abiertas', JSON.stringify(lista)) } catch { /* sin almacenamiento */ }
}
function contarApertura(dia) {
  const datos = JSON.stringify({ pagina: `/adviento/${dd(dia)}`, destino: 'adviento', boton: 'puerta' })
  try {
    if (!navigator.sendBeacon?.('/api/clic', new Blob([datos], { type: 'application/json' }))) {
      fetch('/api/clic', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: datos, keepalive: true })
    }
  } catch { /* si falla el conteo, la puerta igual se abre */ }
  window.gtag?.('event', 'adviento_puerta', { dia })
  pixel('ViewContent', { content_name: `adviento-${dd(dia)}`, content_category: 'adviento' })
}

// Cuenta regresiva hasta la próxima medianoche de Argentina.
function faltaParaManana(ahora) {
  const art = ahora - 3 * 3600 * 1000
  const resto = 86400000 - (art % 86400000)
  const h = Math.floor(resto / 3600000), m = Math.floor((resto % 3600000) / 60000), s = Math.floor((resto % 60000) / 1000)
  return `${dd(h)}:${dd(m)}:${dd(s)}`
}

// Isologo "oC" de la marca, con el degradé del logo.
function Isologo({ className = '', id = 'iso' }) {
  return (
    <svg viewBox="-2 -13.5 251 171" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="247" y2="0">
          <stop offset="0" stopColor="#EAF0FF" /><stop offset=".5" stopColor="#22D3EE" /><stop offset="1" stopColor="#3D7BFF" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id})`} strokeWidth="23" strokeLinecap="round">
        <circle cx="54.5" cy="89.5" r="43" />
        <path d="M79.16 124.72 C114.55 99.95 117.01 79.16 138.61 41.75 A60.50 60.50 0 0 1 235.96 31.52" />
        <path d="M134.91 94.66 A60.50 60.50 0 0 0 235.96 112.48" />
      </g>
    </svg>
  )
}

function Candado() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 1 1 8 0v3" />
    </svg>
  )
}

function Puerta({ p, estado, onAbrir, i }) {
  const tipo = TIPOS[p.tipo]
  const cerrada = estado === 'cerrada'
  const hoy = estado === 'hoy'
  return (
    <motion.button
      type="button"
      onClick={() => !cerrada && onAbrir(p)}
      disabled={cerrada}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.02 * i, ease: [0.16, 1, 0.3, 1] }}
      whileHover={cerrada ? undefined : { y: -3 }}
      whileTap={cerrada ? undefined : { scale: 0.94 }}
      aria-label={cerrada ? `Puerta ${p.dia}, se abre el ${p.dia} de diciembre` : `Abrir puerta ${p.dia}: ${p.titulo}`}
      className={`group relative aspect-[4/5] rounded-xl text-left overflow-hidden transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
        hoy ? 'p-px bg-gradient-to-br from-[#EAF0FF] via-teal to-acento shadow-[0_0_40px_-8px_rgba(34,211,238,0.55)]'
          : cerrada ? 'p-px bg-white/[0.06] cursor-not-allowed'
          : 'p-px bg-white/15 hover:bg-gradient-to-br hover:from-teal/70 hover:to-acento/70'
      }`}
    >
      <span className={`relative flex h-full w-full flex-col justify-between rounded-[11px] p-2.5 sm:p-3.5 ${cerrada ? 'bg-[#0D1324]' : 'bg-[#111A31]'}`}>
        {/* Línea dorada fina, como la cinta de un regalo */}
        <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 opacity-40" style={{ background: `linear-gradient(to bottom, transparent, ${ORO}, transparent)` }} />
        <span className="relative flex items-start justify-between gap-1">
          <span className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] ${cerrada ? 'text-crema/30' : 'text-crema/60'}`}>
            {p.dia}<span className="hidden sm:inline"> dic</span>
          </span>
          {cerrada && <span className="text-crema/30"><Candado /></span>}
          {estado === 'abierta' && <span className="w-1.5 h-1.5 mt-1 rounded-full bg-teal" title="Ya la abriste" />}
          {hoy && <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-[0.12em] px-1.5 py-0.5 rounded" style={{ color: '#0B1020', background: ORO }}>Hoy</span>}
          {hoy && <span className="sm:hidden text-[11px] leading-none" style={{ color: ORO }}>✦</span>}
        </span>
        <span className={`relative font-bold leading-none tracking-tight text-[2rem] sm:text-5xl tabular-nums ${cerrada ? 'text-crema/20' : 'text-crema'}`}>
          {dd(p.dia)}
        </span>
        <span className="relative hidden sm:block text-[11px] font-semibold uppercase tracking-[0.12em] truncate" style={{ color: cerrada ? 'rgba(234,240,255,0.25)' : tipo.color }}>
          {cerrada ? 'Cerrada' : tipo.etiqueta}
        </span>
      </span>
    </motion.button>
  )
}

function Copiar({ texto, etiqueta = 'Copiar' }) {
  const [ok, setOk] = useState(false)
  async function copiar() {
    try { await navigator.clipboard.writeText(texto); setOk(true); setTimeout(() => setOk(false), 1800) } catch { /* sin portapapeles */ }
  }
  return (
    <button type="button" onClick={copiar} className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full border border-white/15 hover:border-teal/60 text-crema/80 transition-colors">
      {ok ? 'Copiado ✓' : etiqueta}
    </button>
  )
}

// Puerta 9: arma ideas combinando rubro y objetivo, sin servidor.
const RUBROS = ['Comercio de ropa', 'Gastronomía', 'Estética y belleza', 'Profesional independiente', 'Alojamiento', 'Servicios para el hogar']
const OBJETIVOS = {
  'Que me conozcan': ['Presentá a quien atiende: nombre, cuánto hace que está y qué es lo que más le gusta del trabajo.', 'Mostrá un día normal en 15 segundos, desde que abrís hasta que cerrás.', 'Contá por qué empezaste con {r}. Una foto vieja suma mucho.', 'Respondé en un reel la pregunta que más te hacen.'],
  'Que me consulten': ['Publicá 3 productos o servicios con precio y una pregunta al final: "¿Cuál elegís?".', 'Mostrá un antes y después de un trabajo real.', 'Hacé una encuesta en historias sobre qué necesitan para fin de año.', 'Contá en un carrusel cómo es comprarte: pedido, pago y entrega.'],
  'Que me vuelvan a comprar': ['Agradecé a un cliente con nombre (con su permiso) y contá qué se llevó.', 'Mostrá una novedad solo para los que ya te compraron, por historias de mejores amigos.', 'Publicá una opinión real de Google y respondela.', 'Mostrá cómo se usa o se cuida lo que vendés, para que vuelvan a consultarte.'],
}
function Generador() {
  const [rubro, setRubro] = useState(RUBROS[0])
  const [obj, setObj] = useState(Object.keys(OBJETIVOS)[0])
  const ideas = OBJETIVOS[obj].map((t) => t.replace('{r}', rubro.toLowerCase()))
  const sel = 'w-full bg-fondo border border-white/15 rounded-xl px-4 py-3 text-crema focus:outline-none focus:border-acento'
  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="text-sm text-crema/60">Tu rubro
          <select className={`${sel} mt-1.5`} value={rubro} onChange={(e) => setRubro(e.target.value)}>{RUBROS.map((r) => <option key={r}>{r}</option>)}</select>
        </label>
        <label className="text-sm text-crema/60">Qué querés lograr
          <select className={`${sel} mt-1.5`} value={obj} onChange={(e) => setObj(e.target.value)}>{Object.keys(OBJETIVOS).map((o) => <option key={o}>{o}</option>)}</select>
        </label>
      </div>
      <ol className="space-y-2">
        {ideas.map((t, i) => (
          <li key={t} className="flex gap-3 rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3 text-crema/85 text-sm leading-relaxed">
            <span className="text-teal font-bold tabular-nums">{i + 1}</span>{t}
          </li>
        ))}
      </ol>
      <Copiar texto={`Ideas para ${rubro} (${obj}):\n${ideas.map((t, i) => `${i + 1}. ${t}`).join('\n')}`} etiqueta="Copiar las ideas" />
    </div>
  )
}

function Reclamo({ p, quedan, onReclamado }) {
  const [f, setF] = useState({ nombre: '', whatsapp: '', negocio: '', email: '', sitio: '' })
  const [estado, setEstado] = useState('')
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))
  const campo = 'w-full bg-fondo border border-white/15 rounded-xl px-4 py-3 text-base text-crema placeholder:text-crema/30 focus:outline-none focus:border-acento'
  const agotado = conCupo(p) && quedan === 0
  if (estado === 'listo') {
    return (
      <div className="rounded-2xl border border-teal/40 bg-teal/[0.06] p-5">
        <p className="text-crema font-semibold">{p.tipo === 'sorteo' ? '¡Ya estás participando!' : '¡Listo, el cupo es tuyo!'}</p>
        <p className="text-crema/70 text-sm mt-1.5 leading-relaxed">
          {p.tipo === 'sorteo' ? 'El ganador se anuncia en las historias de @juanoconecta. Si sos vos, te escribo por WhatsApp.' : 'Te escribo por WhatsApp para coordinar. Si querés adelantarte, mandame un mensaje.'}
        </p>
      </div>
    )
  }
  if (agotado) {
    return <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-crema/70 text-sm">Los cupos de esta puerta ya se tomaron. Seguí atento: mañana se abre otra.</p>
  }
  // Los datos se leen del formulario al enviar, no solo del estado: el navegador de Instagram (y el autocompletar
  // del iPhone) llena los campos sin avisarle a React, y el estado quedaba vacío aunque se vieran completos.
  async function enviar(e) {
    e.preventDefault()
    if (estado === 'enviando') return
    const fd = new FormData(e.currentTarget)
    const v = (k) => String(fd.get(k) ?? f[k] ?? '').trim() || String(f[k] ?? '').trim()
    const datos = { nombre: v('nombre'), whatsapp: v('whatsapp'), negocio: v('negocio'), email: v('email'), sitio: String(fd.get('zx_trampa') ?? ''), dia: p.dia }
    if (!datos.nombre) return setEstado('Falta tu nombre.')
    if (datos.whatsapp.replace(/\D/g, '').length < 8) return setEstado('Revisá el número de WhatsApp (con característica, por ejemplo 11 2345 6789).')
    if (datos.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) return setEstado('El correo no es válido. Podés dejarlo vacío.')
    setF((x) => ({ ...x, ...datos }))
    setEstado('enviando')
    try {
      const r = await fetch('/api/contacto?tipo=adviento', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
      const d = await r.json().catch(() => ({}))
      if (r.ok && d.ok) {
        window.gtag?.('event', 'adviento_reclamo', { dia: p.dia, tipo: p.tipo })
        pixel('Lead', { content_name: `adviento-${dd(p.dia)}`, content_category: 'adviento' })
        setEstado('listo'); onReclamado?.(); return
      }
      if (d.error === 'agotado') { onReclamado?.(); setEstado(''); return }
      setEstado(d.error || 'No se pudo enviar. Probá de nuevo.')
    } catch {
      setEstado('No se pudo enviar. Revisá tu conexión y probá de nuevo.')
    }
  }
  const error = estado && estado !== 'enviando'
  const waReclamo = waLink(`Hola Juan! Quiero reclamar el cupo de la puerta ${dd(p.dia)} del calendario de Adviento (${p.titulo}). Soy ${f.nombre || '...'}${f.negocio ? ` (${f.negocio})` : ''}.`)
  return (
    <form onSubmit={enviar} noValidate className="space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <input id="adv-nombre" name="nombre" className={campo} placeholder="Tu nombre" value={f.nombre} onChange={(e) => set('nombre', e.target.value)} onBlur={(e) => set('nombre', e.target.value)} maxLength={120} autoComplete="name" enterKeyHint="next" />
        <input id="adv-wa" name="whatsapp" type="tel" className={campo} placeholder="Tu WhatsApp" value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} onBlur={(e) => set('whatsapp', e.target.value)} maxLength={40} inputMode="tel" autoComplete="tel" enterKeyHint="next" />
      </div>
      <input id="adv-negocio" name="negocio" className={campo} placeholder="Tu negocio o tu cuenta de Instagram" value={f.negocio} onChange={(e) => set('negocio', e.target.value)} onBlur={(e) => set('negocio', e.target.value)} maxLength={160} autoComplete="organization" enterKeyHint="next" />
      <input id="adv-email" name="email" className={campo} placeholder="Tu correo (opcional)" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" value={f.email} onChange={(e) => set('email', e.target.value)} onBlur={(e) => set('email', e.target.value)} maxLength={160} autoComplete="email" enterKeyHint="send" />
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
        <input name="zx_trampa" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" data-form-type="other" defaultValue="" />
      </div>
      <button type="submit" disabled={estado === 'enviando'} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-acento hover:bg-acento-dark text-white font-semibold text-sm px-7 py-3.5 rounded-full transition-colors disabled:opacity-60">
        {estado === 'enviando' ? 'Enviando...' : p.tipo === 'sorteo' ? 'Quiero participar' : 'Reservar mi cupo'}
      </button>
      {error && (
        <div className="text-sm text-rose-300 space-y-1" role="alert">
          <p>{estado}</p>
          <p className="text-crema/70">¿Sigue sin andar? <a href={waReclamo} target="_blank" rel="noopener noreferrer" className="underline text-teal">Reservalo por WhatsApp</a> y te lo guardo igual.</p>
        </div>
      )}
      <p className="text-xs text-crema/40">Uso tus datos solo para contactarte por esta puerta. <a href="/privacidad" className="underline hover:text-crema/70">Privacidad</a></p>
    </form>
  )
}

// Botón para subir la puerta a la historia de Instagram: arma la imagen 9:16 en el navegador y la comparte
// (celular) o la descarga (compu). Cada uso se cuenta en /admin → Adviento como "historias".
function CompartirHistoria({ p }) {
  const [estado, setEstado] = useState('')
  const tipo = TIPOS[p.tipo]
  const compartir = async () => {
    setEstado('armando')
    try {
      const blob = await crearHistoria(p, tipo.etiqueta, tipo.color)
      const nombre = `adviento-puerta-${dd(p.dia)}-juanoconecta.png`
      const archivo = new File([blob], nombre, { type: 'image/png' })
      let como = 'descarga'
      if (navigator.canShare?.({ files: [archivo] })) {
        try {
          await navigator.share({ files: [archivo], title: `Puerta ${dd(p.dia)} del calendario de Adviento` })
          como = 'compartir'
        } catch (e) {
          if (e?.name === 'AbortError') { setEstado(''); return }
          como = 'descarga'
        }
      }
      if (como === 'descarga') {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove()
        setTimeout(() => URL.revokeObjectURL(url), 4000)
      }
      const datos = JSON.stringify({ pagina: `/adviento/${dd(p.dia)}`, destino: 'adviento', boton: 'historia' })
      try { navigator.sendBeacon?.('/api/clic', new Blob([datos], { type: 'application/json' })) } catch { /* el conteo no frena nada */ }
      window.gtag?.('event', 'adviento_historia', { dia: p.dia, como })
      setEstado('listo')
    } catch {
      setEstado('error')
    }
  }
  return (
    <div className="rounded-2xl border p-4 flex flex-col gap-3" style={{ borderColor: 'rgba(226,194,122,0.35)', background: 'rgba(226,194,122,0.06)' }}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-crema/80 leading-relaxed">¿Te sirvió? Subí tu puerta a tu historia y contale a otros que el calendario está abierto.</p>
        <button type="button" onClick={compartir} disabled={estado === 'armando'}
          className="shrink-0 inline-flex items-center justify-center gap-2 font-semibold text-sm px-5 py-3 rounded-full transition-opacity disabled:opacity-60"
          style={{ background: ORO, color: '#0B1020' }}>
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="3" /><path d="M12 7v7M9 11l3 3 3-3" /></svg>
          {estado === 'armando' ? 'Armando tu historia…' : 'Subir a mi historia'}
        </button>
      </div>
      {estado === 'listo' && <p className="text-xs text-crema/60 leading-relaxed">¡Gracias! Al subirla, sumá el sticker de enlace con juanoconecta.ar/adviento y mencioná a @juanoconecta.</p>}
      {estado === 'error' && <p className="text-xs text-rose-300">No se pudo armar la imagen. Probá de nuevo en un rato.</p>}
    </div>
  )
}

function Contenido({ p, tomados, recargar }) {
  const tipo = TIPOS[p.tipo]
  const quedan = conCupo(p) && tomados ? Math.max(0, p.cupos - (tomados[p.dia] || 0)) : null
  const repaso = p.tipo === 'repaso'
    ? PUERTAS.filter((x) => conCupo(x) && x.dia < p.dia).map((x) => ({ ...x, quedan: tomados ? Math.max(0, x.cupos - (tomados[x.dia] || 0)) : null })).filter((x) => x.quedan !== 0)
    : []
  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
          <span style={{ color: tipo.color }}>{tipo.etiqueta}</span>
          <span className="text-crema/30">·</span>
          <span className="text-crema/50">Puerta {dd(p.dia)} · {p.dia} de diciembre</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-crema mt-3 leading-tight tracking-tight" style={{ textWrap: 'balance' }}>{p.titulo}</h2>
        <p className="text-crema/70 mt-3 leading-relaxed">{p.bajada}</p>
      </div>

      <CompartirHistoria p={p} />

      {conCupo(p) && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-crema/70">Cupos disponibles</span>
            <span className="text-crema font-bold tabular-nums">{quedan === null ? '…' : `${quedan} de ${p.cupos}`}</span>
          </div>
          <div className="mt-3 flex gap-1.5" aria-hidden="true">
            {Array.from({ length: p.cupos }, (_, i) => (
              <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: quedan !== null && i < p.cupos - quedan ? 'rgba(234,240,255,0.12)' : ORO }} />
            ))}
          </div>
          <p className="text-xs text-crema/40 mt-2.5">Se cuentan en vivo. Se puede reclamar hasta el {fechaLimite(limiteReclamo(p))} a las 23:59 o hasta que se terminen.</p>
        </div>
      )}

      {p.prompts && (
        <ol className="space-y-3">
          {p.prompts.map((x, i) => (
            <li key={x.titulo} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-crema font-semibold"><span className="text-teal tabular-nums mr-2">{dd(i + 1)}</span>{x.titulo}</p>
                <Copiar texto={x.texto} />
              </div>
              <p className="text-crema/70 text-sm mt-2 leading-relaxed">{x.texto}</p>
            </li>
          ))}
        </ol>
      )}
      {p.lista && (
        <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
          {p.lista.map(([n, t]) => <li key={n} className="p-4"><p className="text-crema font-semibold">{n}</p><p className="text-crema/65 text-sm mt-1 leading-relaxed">{t}</p></li>)}
        </ul>
      )}
      {p.checklist && <Checklist items={p.checklist} />}
      {p.pasos && (
        <ol className="space-y-3">
          {p.pasos.map(([n, t], i) => (
            <li key={n} className="flex gap-4"><span className="shrink-0 w-8 h-8 rounded-full border border-teal/40 text-teal text-sm font-bold flex items-center justify-center tabular-nums">{i + 1}</span>
              <div><p className="text-crema font-semibold">{n}</p><p className="text-crema/65 text-sm mt-1 leading-relaxed">{t}</p></div></li>
          ))}
        </ol>
      )}
      {p.generador && <Generador />}
      {p.recurso && (
        <a href={p.recurso.href} target="_blank" rel="noopener" onClick={() => window.gtag?.('event', 'adviento_descarga', { dia: p.dia })}
          className="inline-flex items-center gap-2 bg-acento hover:bg-acento-dark text-white font-semibold text-sm px-7 py-3.5 rounded-full transition-colors">
          {p.recurso.texto}
        </a>
      )}
      {p.recursos && (
        <ul className="grid gap-2">
          {p.recursos.map((r) => (
            <li key={r.href}><a href={r.href} target="_blank" rel="noopener" onClick={() => window.gtag?.('event', 'adviento_descarga', { dia: p.dia })}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] hover:border-teal/50 px-4 py-3 text-crema text-sm font-semibold transition-colors">{r.texto}<span className="text-teal">↓</span></a></li>
          ))}
        </ul>
      )}
      {p.tipo === 'repaso' && (
        repaso.length ? (
          <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
            {repaso.map((x) => (
              <li key={x.dia} className="p-4 flex items-center justify-between gap-3">
                <span className="min-w-0"><span className="block text-[11px] text-crema/45 uppercase tracking-[0.12em]">Puerta {dd(x.dia)}</span><span className="block text-crema text-sm font-semibold">{x.titulo}</span></span>
                <span className="shrink-0 text-sm font-bold tabular-nums" style={{ color: ORO }}>{x.quedan === null ? '…' : `${x.quedan} ${x.quedan === 1 ? 'cupo' : 'cupos'}`}</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-crema/60 text-sm">Se tomaron todos los cupos. ¡Gracias por participar!</p>
      )}
      {p.pendiente && <p className="text-sm text-crema/50">La plantilla se suma acá el 24 de diciembre.</p>}

      {seReclama(p) && <Reclamo p={p} quedan={quedan} onReclamado={recargar} />}
      {p.despues && <p className="text-sm text-crema/70 leading-relaxed border-l-2 pl-3" style={{ borderColor: ORO }}>{p.despues}</p>}

      {p.condiciones && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-crema/45">Condiciones</p>
          <ul className="mt-2 space-y-1.5 text-sm text-crema/60 leading-relaxed list-disc pl-5">{p.condiciones.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      )}

      {p.cta && (
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-acento/10 to-teal/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <p className="text-crema/85 text-sm leading-relaxed">{p.cta.texto}</p>
          <a href={waLink(p.cta.mensaje)} target="_blank" rel="noopener noreferrer" aria-label={`Escribir por WhatsApp desde la puerta ${p.dia}`}
            className="shrink-0 inline-flex items-center justify-center border border-white/20 hover:border-teal/60 text-crema font-semibold text-sm px-5 py-3 rounded-full transition-colors">Escribime</a>
        </div>
      )}

      <Proxima p={p} />
    </div>
  )
}

// Pista de la puerta siguiente, para dar ganas de volver mañana.
function Proxima({ p }) {
  const sig = PUERTAS.find((x) => x.dia === p.dia + 1)
  if (!sig) return null
  return (
    <div className="rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between" style={{ borderColor: 'rgba(226,194,122,0.35)', background: 'rgba(226,194,122,0.05)' }}>
      <p className="text-sm leading-relaxed text-crema/80">
        <span className="block text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: ORO }}>{sig.dia} de diciembre · puerta {dd(sig.dia)}</span>
        Se abre {sig.pista}.
      </p>
      <a href={`${ADVIENTO.instagram}?utm_source=web&utm_campaign=adv2026`} target="_blank" rel="noopener noreferrer" onClick={() => window.gtag?.('event', 'adviento_instagram', { dia: p.dia })}
        className="shrink-0 inline-flex items-center justify-center font-semibold text-sm px-5 py-3 rounded-full text-[#0B1020]" style={{ background: ORO }}>Seguí @juanoconecta para no perdértela</a>
    </div>
  )
}

function Checklist({ items }) {
  const [hechos, setHechos] = useState([])
  const toggle = (t) => setHechos((h) => (h.includes(t) ? h.filter((x) => x !== t) : [...h, t]))
  return (
    <div>
      <ul className="space-y-2">
        {items.map((t, i) => (
          <li key={t}>
            <label htmlFor={`chk-${i}`} className="flex gap-3 items-start rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 cursor-pointer">
              <input id={`chk-${i}`} type="checkbox" checked={hechos.includes(t)} onChange={() => toggle(t)} className="mt-1 accent-[#22D3EE]" />
              <span className="text-sm text-crema/80 leading-relaxed">{t}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="text-sm text-crema/60 mt-3">Tu web cumple <b className="text-crema tabular-nums">{hechos.length} de {items.length}</b>.</p>
    </div>
  )
}

// Revelado de la puerta (unos 4,5 s, a pantalla completa): la puerta cerrada aparece en penumbra con sus bordes
// recorridos por luz dorada y chispas que suben; las hojas se abren y sale una luz dorada intensa que llena la pantalla;
// la cámara entra en la luz, se dibuja un marco dorado, aparece la tarjeta del regalo y la cruza un brillo blanco.
// Se puede saltar con un toque.
const EASE_CINE = [0.45, 0, 0.15, 1]
const BRASAS = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 37) % 100, t: 2 + (i % 3), dur: 2.2 + (i % 5) * 0.45, d: (i % 9) * 0.22, deriva: ((i % 5) - 2) * 14,
}))
const DURACION_REVELADO = 4600

// Sonido de la apertura (caja que cruje y se abre + magia). Se precarga al entrar a la página
// y suena solo después del toque del visitante, así el navegador lo deja reproducir.
const SONIDO_PUERTA = '/sonidos/puerta-adviento.mp3'
let sonidoPuerta = null
function precargarSonido() {
  if (typeof window === 'undefined' || sonidoPuerta) return
  try { sonidoPuerta = new Audio(SONIDO_PUERTA); sonidoPuerta.preload = 'auto'; sonidoPuerta.volume = 0.7 } catch { sonidoPuerta = null }
}
function leerMudo() { try { return localStorage.getItem('adv_mudo') === '1' } catch { return false } }

function Revelado({ p, onFin }) {
  const tipo = TIPOS[p.tipo]
  const [mudo, setMudo] = useState(leerMudo)
  useEffect(() => {
    const a = sonidoPuerta
    return () => { if (a) a.pause() }
  }, [])
  const cambiarSonido = (e) => {
    e.stopPropagation()
    setMudo((m) => {
      const v = !m
      try { localStorage.setItem('adv_mudo', v ? '1' : '0') } catch { /* nada */ }
      if (sonidoPuerta) sonidoPuerta.muted = v
      return v
    })
  }
  useEffect(() => {
    const t = setTimeout(onFin, DURACION_REVELADO)
    const esc = (e) => e.key === 'Escape' && onFin()
    document.addEventListener('keydown', esc)
    return () => { clearTimeout(t); document.removeEventListener('keydown', esc) }
  }, [onFin])
  const hoja = 'absolute inset-y-0 w-1/2 flex items-center overflow-hidden [backface-visibility:hidden]'
  const fondoHoja = { background: 'linear-gradient(165deg,#1A2542 0%,#0F1730 50%,#090E1E 100%)', transformStyle: 'preserve-3d' }
  return (
    <motion.div className="fixed inset-0 z-[70] overflow-hidden cursor-pointer select-none" style={{ background: '#04060D' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }} onClick={onFin}
      role="presentation" aria-hidden="true">
      {/* Brasas doradas que suben todo el tiempo */}
      {BRASAS.map((b, i) => (
        <motion.span key={i} className="absolute bottom-0 rounded-full" style={{ left: `${b.x}%`, width: b.t, height: b.t, background: i % 4 ? ORO : '#FFF4D6', boxShadow: `0 0 6px ${ORO}` }}
          initial={{ y: 20, x: 0, opacity: 0 }} animate={{ y: '-105vh', x: b.deriva, opacity: [0, 0.9, 0.9, 0] }}
          transition={{ delay: b.d, duration: b.dur, repeat: Infinity, ease: 'linear' }} />
      ))}

      {/* Escena: la cámara entra en la puerta */}
      <motion.div className="absolute inset-0 flex items-center justify-center [perspective:1400px]"
        initial={{ scale: 0.92 }} animate={{ scale: [0.92, 1, 1.05, 2.6] }} transition={{ duration: 2.6, times: [0, 0.3, 0.6, 1], ease: EASE_CINE }}>
        <motion.div className="relative w-[min(70vw,340px)] aspect-[4/5]" style={{ transformStyle: 'preserve-3d' }}
          initial={{ rotateX: 22 }} animate={{ rotateX: [22, 14, 0] }} transition={{ duration: 1.8, ease: EASE_CINE }}>
          {/* Luz dorada que está adentro */}
          <div className="absolute inset-0 rounded-xl" style={{ background: 'radial-gradient(circle at 50% 50%, #FFF6D8 0%, #F3D98F 30%, #E2C27A 55%, #9A7A33 100%)', boxShadow: '0 0 120px 30px rgba(226,194,122,0.55)' }} />
          {/* Hojas */}
          <motion.div className={`${hoja} left-0 rounded-l-xl border border-r-0 justify-end pr-4 origin-left`} style={{ ...fondoHoja, borderColor: 'rgba(226,194,122,0.35)' }}
            initial={{ rotateY: 0 }} animate={{ rotateY: -118 }} transition={{ delay: 1.25, duration: 1.3, ease: EASE_CINE }}>
            <span className="text-7xl font-bold text-crema/90 tabular-nums">{dd(p.dia).slice(0, 1)}</span>
          </motion.div>
          <motion.div className={`${hoja} right-0 rounded-r-xl border border-l-0 justify-start pl-4 origin-right`} style={{ ...fondoHoja, borderColor: 'rgba(226,194,122,0.35)' }}
            initial={{ rotateY: 0 }} animate={{ rotateY: 118 }} transition={{ delay: 1.25, duration: 1.3, ease: EASE_CINE }}>
            <span className="text-7xl font-bold text-crema/90 tabular-nums">{dd(p.dia).slice(1)}</span>
          </motion.div>
          {/* Luz que recorre los bordes y la rendija */}
          <svg className="absolute -inset-[3px] w-[calc(100%+6px)] h-[calc(100%+6px)] overflow-visible pointer-events-none" viewBox="0 0 100 125" preserveAspectRatio="none" style={{ filter: `drop-shadow(0 0 6px ${ORO}) drop-shadow(0 0 14px ${ORO})` }}>
            <motion.rect x="0.5" y="0.5" width="99" height="124" rx="3" fill="none" stroke="#FFE9B0" strokeWidth="0.8" vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }} transition={{ duration: 1.6, times: [0, 0.75, 1], ease: 'easeInOut' }} />
            <motion.line x1="50" y1="0" x2="50" y2="125" stroke="#FFE9B0" strokeWidth="1.5" vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: [0, 1], opacity: [0, 1, 0] }} transition={{ delay: 0.5, duration: 1.0, times: [0, 0.6, 1] }} />
          </svg>
        </motion.div>
      </motion.div>

      {/* La luz llena la pantalla */}
      <motion.div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(255,246,216,0.95) 0%, rgba(226,194,122,0.85) 35%, rgba(120,92,36,0.9) 75%, #1A1408 100%)' }}
        initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 1, 0.92] }} transition={{ duration: 3.0, times: [0, 0.68, 0.88, 1] }} />

      {/* Marco dorado que se dibuja y tarjeta del regalo */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
        <motion.p className="mb-5 text-[#1A1408] text-lg sm:text-xl font-bold uppercase tracking-[0.22em]"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.6, duration: 0.5 }}>Puerta {dd(p.dia)}</motion.p>
        <div className="relative w-[min(64vw,260px)] aspect-square">
          <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 100 100">
            <motion.rect x="1" y="1" width="98" height="98" rx="4" fill="none" stroke="#FFF4D6" strokeWidth="1.6"
              style={{ filter: 'drop-shadow(0 0 4px #FFF4D6)' }}
              initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: 2.55, duration: 0.55, ease: 'easeInOut' }} />
          </svg>
          <motion.div className="absolute inset-[6px] rounded-lg overflow-hidden flex flex-col items-center justify-center text-center p-4"
            style={{ background: 'linear-gradient(150deg,#16213D,#0B1020)', boxShadow: `0 0 60px -6px ${ORO}` }}
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 3.0, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
            <Isologo id={`iso-rev-${p.dia}`} className="w-16 opacity-90" />
            <span className="mt-3 text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: tipo.color }}>{tipo.etiqueta}</span>
            <span className="mt-1.5 text-crema text-sm sm:text-base font-semibold leading-snug" style={{ textWrap: 'balance' }}>{p.titulo}</span>
            {/* Brillo blanco que cruza la tarjeta */}
            <motion.span className="absolute inset-y-[-20%] w-1/2 rotate-12" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)' }}
              initial={{ x: '-160%' }} animate={{ x: '320%' }} transition={{ delay: 3.45, duration: 0.7, ease: 'easeInOut' }} />
          </motion.div>
        </div>
      </div>
      {/* Destello final */}
      <motion.div className="absolute inset-0 bg-white" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 0.55, 0] }} transition={{ duration: 4.5, times: [0, 0.86, 0.92, 1] }} />

      <button type="button" onClick={(e) => { e.stopPropagation(); onFin() }}
        className="absolute left-1/2 -translate-x-1/2 bottom-[calc(28px+env(safe-area-inset-bottom,0px))] text-xs font-semibold uppercase tracking-[0.16em] px-4 py-2 rounded-full border border-white/25 text-white/70 bg-black/20 backdrop-blur-sm">
        Saltar
      </button>
      <button type="button" onClick={cambiarSonido} aria-label={mudo ? 'Activar sonido' : 'Silenciar'}
        className="absolute right-4 top-[calc(16px+env(safe-area-inset-top,0px))] w-10 h-10 rounded-full border border-white/25 text-white/70 bg-black/20 backdrop-blur-sm flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5 6 9H3v6h3l5 4z" />
          {mudo ? <path d="m22 9-6 6M16 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
        </svg>
      </button>
    </motion.div>
  )
}

function Modal({ p, onCerrar, tomados, recargar }) {
  const reducir = useReducedMotion()
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onCerrar()
    document.addEventListener('keydown', esc)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = prev }
  }, [onCerrar])
  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCerrar}>
      <motion.div role="dialog" aria-modal="true" aria-label={`Puerta ${p.dia}`} onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-2xl h-[88vh] sm:h-auto sm:max-h-[90vh] flex flex-col rounded-t-2xl sm:rounded-2xl border border-white/10 bg-[#0D1426] overflow-hidden"
        initial={reducir ? { opacity: 0 } : { scale: 0.85, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
        <Isologo id="iso-modal" className="pointer-events-none absolute -right-10 -bottom-6 w-72 opacity-[0.06]" />
        <div className="relative overflow-y-auto overscroll-contain sm:min-h-[60vh]">
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="sticky top-0 float-right z-20 m-3 w-10 h-10 rounded-full bg-fondo/80 border border-white/10 text-crema/80 hover:text-crema flex items-center justify-center">✕</button>
          <div className="relative px-5 sm:px-8 pt-6 pb-8">
            <motion.div initial={reducir ? false : { opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: reducir ? 0 : 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
              <Contenido p={p} tomados={tomados} recargar={recargar} />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Adviento() {
  const [params] = useSearchParams()
  const prever = params.get('prever') === 'juano'
  const [ahora, setAhora] = useState(null)
  const [abiertas, setAbiertas] = useState([])
  const [activa, setActiva] = useState(null)
  const [tomados, setTomados] = useState(null)
  const [compartido, setCompartido] = useState(false)

  useEffect(() => {
    setAhora(Date.now())
    setAbiertas(leerAbiertas())
    const t = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const recargar = () => fetch('/api/contacto?tipo=adviento').then((r) => (r.ok ? r.json() : null)).then((d) => d && setTomados(d.tomados)).catch(() => {})
  useEffect(() => { recargar() }, [])

  const hoy = ahora === null ? 0 : prever ? 25 : diaArgentina(ahora)

  // Abre la puerta que viene en el link (/adviento#puerta-05), si ya está habilitada.
  useEffect(() => {
    if (!hoy) return
    const m = window.location.hash.match(/^#puerta-(\d{1,2})$/)
    const p = m && PUERTAS.find((x) => x.dia === Number(m[1]))
    if (p && p.dia <= hoy) abrir(p)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hoy > 0])

  const reducirMov = useReducedMotion()
  const [revelando, setRevelando] = useState(null)
  const finRevelado = useCallback(() => {
    setRevelando((r) => { if (r) setActiva(r); return null })
  }, [])

  useEffect(() => { precargarSonido() }, [])

  function abrir(p) {
    if (reducirMov) setActiva(p)
    else {
      // El sonido arranca dentro del toque (iPhone no deja reproducir audio fuera de un gesto).
      precargarSonido()
      const a = sonidoPuerta
      if (a) { a.muted = leerMudo(); try { a.currentTime = 0 } catch { /* nada */ } a.play().catch(() => {}) }
      setRevelando(p)
    }
    contarApertura(p.dia)
    if (!abiertas.includes(p.dia)) { const l = [...abiertas, p.dia]; setAbiertas(l); guardarAbiertas(l) }
    try { history.replaceState(null, '', `#puerta-${dd(p.dia)}`) } catch { /* nada */ }
  }
  const cerrar = useCallback(() => {
    setActiva(null)
    try { history.replaceState(null, '', window.location.pathname + window.location.search) } catch { /* nada */ }
  }, [])

  async function compartir() {
    const url = `${URL_PAGINA}?utm_source=compartido&utm_medium=social&utm_campaign=adv2026`
    const datos = { title: '24 días para conectar tu negocio', text: 'Un calendario con herramientas, prompts y cupos gratis para tu negocio. Cada día se abre una puerta.', url }
    window.gtag?.('event', 'adviento_compartir')
    try {
      if (navigator.share) { await navigator.share(datos); return }
      await navigator.clipboard.writeText(url); setCompartido(true); setTimeout(() => setCompartido(false), 2200)
    } catch { /* cancelado */ }
  }

  const estado = (p) => (p.dia > hoy ? 'cerrada' : p.dia === hoy ? 'hoy' : abiertas.includes(p.dia) ? 'abierta' : 'disponible')
  const abiertasHoy = Math.min(hoy, 24)
  const puertaHoy = useMemo(() => PUERTAS.find((p) => p.dia === hoy), [hoy])

  return (
    <div className="bg-fondo text-crema min-h-screen">
      <Helmet>
        <title>Calendario de Adviento · 24 días para conectar tu negocio | JuanoConecta</title>
        <meta name="description" content="Del 1 al 24 de diciembre, una puerta por día con prompts, plantillas, herramientas de IA y cupos gratis de auditorías y consultorías para tu negocio. Sin registro." />
        <link rel="canonical" href={URL_PAGINA} />
        <meta property="og:title" content="24 días para conectar tu negocio" />
        <meta property="og:description" content="Un calendario de Adviento con herramientas, prompts y cupos gratis para negocios y emprendedores. Cada día se abre una puerta." />
        <meta property="og:url" content={URL_PAGINA} />
      </Helmet>
      <Navbar />
      <main className="relative overflow-hidden">
        {/* Nieve dorada muy sutil, detalle navideño */}
        <div className="adv-nieve pointer-events-none absolute inset-x-0 top-0 h-[40rem] overflow-hidden" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <span key={i} style={{ left: `${(i * 37) % 100}%`, width: 2 + (i % 3), height: 2 + (i % 3), animationDuration: `${9 + (i % 5) * 2}s`, animationDelay: `-${(i * 1.7) % 12}s`, background: i % 3 ? '#E2C27A' : '#EAF0FF' }} />
          ))}
        </div>
        {/* Marca de agua del isologo */}
        <Isologo id="iso-fondo" className="pointer-events-none absolute -right-24 top-[28rem] w-[38rem] max-w-none opacity-[0.05]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[36rem] bg-[radial-gradient(ellipse_at_top,rgba(61,123,255,0.18),transparent_65%)]" />

        <section className="relative px-4 sm:px-6 pt-28 sm:pt-36 pb-10">
          <div className="max-w-5xl mx-auto">
            <Eyebrow>Calendario de Adviento {ADVIENTO.anio}</Eyebrow>
            <h1 className="mt-5 text-4xl sm:text-6xl font-bold leading-[1.05] tracking-tight" style={{ textWrap: 'balance' }}>
              24 días para <span className="bg-gradient-to-r from-[#EAF0FF] via-teal to-acento bg-clip-text text-transparent">conectar</span> tu negocio
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-crema/70 leading-relaxed">
              Este diciembre todos esperan regalos. Acá van herramientas para tu negocio: cada día se abre una puerta con prompts, plantillas, guías o cupos gratis de auditorías y consultorías. Sin registrarte.
            </p>

            <div className="mt-8 grid sm:grid-cols-[1fr_auto] gap-4 sm:items-end">
              <div>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-crema/70">{hoy === 0 ? 'Arranca el 1 de diciembre' : hoy > 24 ? 'Las 24 puertas están abiertas' : <>Día <b className="text-crema tabular-nums">{hoy}</b> de 24</>}</span>
                  {hoy >= 0 && hoy < 24 && ahora !== null && <span className="text-crema/50 tabular-nums">Próxima puerta en {faltaParaManana(ahora)}</span>}
                </div>
                <div className="mt-2.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div className="h-full rounded-full bg-gradient-to-r from-teal to-acento" initial={{ width: 0 }} animate={{ width: `${(abiertasHoy / 24) * 100}%` }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} />
                </div>
              </div>
              {puertaHoy && (
                <button type="button" onClick={() => abrir(puertaHoy)} className="inline-flex items-center justify-center gap-2 font-semibold text-sm px-6 py-3.5 rounded-full text-[#0B1020] transition-transform hover:-translate-y-0.5" style={{ background: ORO }}>
                  Abrir la puerta de hoy
                </button>
              )}
            </div>
            {hoy >= 0 && hoy < 24 && ahora !== null && !prever && (
              <p className="mt-4 text-sm text-crema/70"><span className="font-semibold" style={{ color: ORO }}>✦ {hoy === 0 ? 'El 1 de diciembre' : 'Mañana'}:</span> {PUERTAS[hoy].pista}.</p>
            )}
            {prever && <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: ORO }}>Vista previa: todas las puertas abiertas (solo para revisar)</p>}
          </div>
        </section>

        <section className="relative px-4 sm:px-6 pb-16" aria-label="Las 24 puertas">
          <div className="max-w-5xl mx-auto grid grid-cols-4 sm:grid-cols-6 gap-2.5 sm:gap-4">
            {PUERTAS.map((p, i) => <Puerta key={p.dia} p={p} i={i} estado={estado(p)} onAbrir={abrir} />)}
          </div>
          <div className="max-w-5xl mx-auto mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-crema/50">
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm" style={{ background: ORO }} />Hoy</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-teal" />Ya la abriste</span>
            <span className="inline-flex items-center gap-1.5"><Candado />Se abre en su día</span>
          </div>
        </section>

        <section className="relative px-4 sm:px-6 pb-20">
          <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-4">
            {[
              ['Volvé cada día', 'La puerta nueva se abre a las 00:00 (hora de Argentina). Las anteriores quedan abiertas hasta el 24.'],
              ['Los cupos son reales', 'Cuando una puerta tiene cupos, ves cuántos quedan en vivo. Cuando se terminan, se terminan.'],
              ['Seguí la cuenta', 'En @juanoconecta cuento qué hay detrás de cada puerta y aviso cuando quedan pocos cupos.'],
            ].map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-white/10 bg-[#0F1629] p-5">
                <p className="text-crema font-semibold">{t}</p>
                <p className="text-crema/60 text-sm mt-2 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
          <div className="max-w-5xl mx-auto mt-10 flex flex-col sm:flex-row gap-3">
            <a href={`${ADVIENTO.instagram}?utm_source=web&utm_campaign=adv2026`} target="_blank" rel="noopener noreferrer" onClick={() => window.gtag?.('event', 'adviento_instagram')}
              className="inline-flex items-center justify-center gap-2 bg-acento hover:bg-acento-dark text-white font-semibold text-sm px-7 py-4 rounded-full transition-colors">Seguir a @juanoconecta</a>
            <button type="button" onClick={compartir} className="inline-flex items-center justify-center gap-2 border border-white/15 hover:border-teal/60 text-crema font-semibold text-sm px-7 py-4 rounded-full transition-colors">
              {compartido ? 'Link copiado ✓' : 'Compartir el calendario'}
            </button>
            <a href="/#servicios" className="inline-flex items-center justify-center gap-2 text-crema/70 hover:text-crema font-semibold text-sm px-4 py-4 transition-colors">Ver los servicios de JuanoConecta →</a>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
      <AnimatePresence>{revelando && <Revelado key={`rev-${revelando.dia}`} p={revelando} onFin={finRevelado} />}</AnimatePresence>
      <AnimatePresence>{activa && <Modal key={activa.dia} p={activa} onCerrar={cerrar} tomados={tomados} recargar={recargar} />}</AnimatePresence>
    </div>
  )
}
