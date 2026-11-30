import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WhatsAppButton from '../components/WhatsAppButton'
import { Eyebrow } from '../components/home/ui'
import { pixel } from '../pixel'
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
  const campo = 'w-full bg-fondo border border-white/15 rounded-xl px-4 py-3 text-crema placeholder:text-crema/30 focus:outline-none focus:border-acento'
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
  async function enviar(e) {
    e.preventDefault()
    if (estado === 'enviando') return
    setEstado('enviando')
    try {
      const r = await fetch('/api/contacto?tipo=adviento', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, dia: p.dia }) })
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
  return (
    <form onSubmit={enviar} className="space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <input id="adv-nombre" className={campo} placeholder="Tu nombre" value={f.nombre} onChange={(e) => set('nombre', e.target.value)} required maxLength={120} autoComplete="name" />
        <input id="adv-wa" className={campo} placeholder="Tu WhatsApp" value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} required maxLength={40} inputMode="tel" autoComplete="tel" />
      </div>
      <input id="adv-negocio" className={campo} placeholder="Tu negocio o tu cuenta de Instagram" value={f.negocio} onChange={(e) => set('negocio', e.target.value)} maxLength={160} />
      <input id="adv-email" className={campo} placeholder="Tu correo (opcional)" type="email" value={f.email} onChange={(e) => set('email', e.target.value)} maxLength={160} autoComplete="email" />
      <input tabIndex={-1} autoComplete="off" className="hidden" value={f.sitio} onChange={(e) => set('sitio', e.target.value)} aria-hidden="true" />
      <button type="submit" disabled={estado === 'enviando'} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-acento hover:bg-acento-dark text-white font-semibold text-sm px-7 py-3.5 rounded-full transition-colors disabled:opacity-60">
        {estado === 'enviando' ? 'Enviando...' : p.tipo === 'sorteo' ? 'Quiero participar' : 'Reservar mi cupo'}
      </button>
      {estado && estado !== 'enviando' && <p className="text-sm text-rose-300">{estado}</p>}
      <p className="text-xs text-crema/40">Uso tus datos solo para contactarte por esta puerta. <a href="/privacidad" className="underline hover:text-crema/70">Privacidad</a></p>
    </form>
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

// Animación de apertura (unos 3,5 s, con misterio): el sello con el isologo late despacio, la cinta dorada se suelta,
// por la rendija del medio se escapa luz dorada, las hojas se abren lentas, un halo dorado se expande desde el centro
// con chispas y recién ahí aparece el regalo.
const EASE_PUERTA = [0.45, 0, 0.2, 1]
const CHISPAS = Array.from({ length: 18 }, (_, i) => {
  const ang = (i / 18) * Math.PI * 2 + (i % 3) * 0.35
  const dist = 120 + ((i * 47) % 140)
  return { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, t: 2 + (i % 4), d: (i % 6) * 0.06 }
})

function Hojas({ dia }) {
  const hoja = 'absolute inset-y-0 w-1/2 flex items-center overflow-hidden border-white/10 [backface-visibility:hidden]'
  const fondoHoja = { background: 'linear-gradient(160deg,#16213D 0%,#0F1730 55%,#0B1226 100%)', transformStyle: 'preserve-3d' }
  const marco = { borderColor: 'rgba(226,194,122,0.28)' }
  return (
    <div className="pointer-events-none absolute inset-0 z-30 [perspective:1800px]" aria-hidden="true">
      {/* Halo dorado que nace en el centro */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div className="w-[46rem] h-[46rem] rounded-full shrink-0"
          style={{ background: 'radial-gradient(circle, rgba(255,236,184,0.95) 0%, rgba(226,194,122,0.7) 18%, rgba(226,194,122,0.25) 38%, rgba(34,211,238,0.10) 55%, transparent 70%)' }}
          initial={{ scale: 0.05, opacity: 0 }} animate={{ scale: [0.05, 0.15, 1.1, 1.5], opacity: [0, 0.9, 1, 0] }}
          transition={{ delay: 1.0, duration: 2.4, times: [0, 0.2, 0.6, 1], ease: 'easeOut' }} />
      </div>
      {/* Hojas de la puerta, con un marco dorado fino como el de un regalo */}
      <motion.div className={`${hoja} left-0 border-r justify-end pr-5 origin-left`} style={fondoHoja}
        initial={{ rotateY: 0 }} animate={{ rotateY: -115 }} transition={{ delay: 1.35, duration: 1.9, ease: EASE_PUERTA }}>
        <span className="absolute inset-3 right-0 border border-r-0 rounded-l-lg" style={marco} />
        <span className="text-7xl sm:text-8xl font-bold text-crema tabular-nums">{dd(dia).slice(0, 1)}</span>
        <span className="absolute right-0 inset-y-0 w-3 bg-gradient-to-l from-black/50 to-transparent" />
      </motion.div>
      <motion.div className={`${hoja} right-0 border-l justify-start pl-5 origin-right`} style={fondoHoja}
        initial={{ rotateY: 0 }} animate={{ rotateY: 115 }} transition={{ delay: 1.35, duration: 1.9, ease: EASE_PUERTA }}>
        <span className="absolute inset-3 left-0 border border-l-0 rounded-r-lg" style={marco} />
        <span className="text-7xl sm:text-8xl font-bold text-crema tabular-nums">{dd(dia).slice(1)}</span>
        <span className="absolute left-0 inset-y-0 w-3 bg-gradient-to-r from-black/50 to-transparent" />
      </motion.div>
      {/* Rendija de luz en el medio: se enciende antes de que se abra */}
      <div className="absolute inset-0 flex justify-center">
        <motion.span className="h-full w-6 shrink-0" style={{ background: 'linear-gradient(to bottom, transparent, rgba(255,236,184,0.95) 30%, rgba(255,236,184,0.95) 70%, transparent)', filter: 'blur(6px)' }}
          initial={{ opacity: 0, scaleX: 0.1 }} animate={{ opacity: [0, 1, 1, 0], scaleX: [0.1, 0.4, 1.4, 3] }}
          transition={{ delay: 0.7, duration: 1.6, times: [0, 0.4, 0.7, 1] }} />
      </div>
      {/* Cinta dorada en cruz */}
      <motion.span className="absolute inset-y-0 left-[calc(50%-2px)] w-[4px]" style={{ background: `linear-gradient(to bottom, transparent, ${ORO} 15%, ${ORO} 85%, transparent)` }}
        initial={{ opacity: 1, scaleY: 1 }} animate={{ opacity: 0, scaleY: 0.3 }} transition={{ delay: 0.9, duration: 0.6 }} />
      <motion.span className="absolute inset-x-0 top-[calc(50%-2px)] h-[4px]" style={{ background: `linear-gradient(to right, transparent, ${ORO} 15%, ${ORO} 85%, transparent)` }}
        initial={{ opacity: 1, scaleX: 1 }} animate={{ opacity: 0, scaleX: 0 }} transition={{ delay: 0.8, duration: 0.6 }} />
      {/* Chispas doradas que salen del centro */}
      <div className="absolute inset-0 flex items-center justify-center">
        {CHISPAS.map((c, i) => (
          <motion.span key={i} className="absolute rounded-full" style={{ width: c.t, height: c.t, background: i % 4 ? ORO : '#FFF4D6', boxShadow: `0 0 8px ${ORO}` }}
            initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: c.x, y: c.y, opacity: [0, 1, 0] }}
            transition={{ delay: 1.5 + c.d, duration: 1.7, ease: 'easeOut' }} />
        ))}
      </div>
      {/* Sello con el isologo: late despacio dos veces y se deshace en luz */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div className="w-24 h-24 rounded-full flex items-center justify-center border-2"
          style={{ background: 'radial-gradient(circle,#141D36,#0B1020)', borderColor: ORO }}
          initial={{ scale: 1, opacity: 1, boxShadow: `0 0 12px -2px ${ORO}` }}
          animate={{ scale: [1, 1.08, 1, 1.1, 1.9], opacity: [1, 1, 1, 1, 0], boxShadow: [`0 0 12px -2px ${ORO}`, `0 0 40px 4px ${ORO}`, `0 0 16px 0px ${ORO}`, `0 0 60px 10px ${ORO}`, `0 0 90px 20px ${ORO}`] }}
          transition={{ duration: 1.5, times: [0, 0.25, 0.5, 0.75, 1], ease: 'easeInOut' }}>
          <Isologo id={`iso-sello-${dia}`} className="w-14" />
        </motion.div>
      </div>
    </div>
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
            <motion.div initial={reducir ? false : { opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: reducir ? 0 : 2.5, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
              <Contenido p={p} tomados={tomados} recargar={recargar} />
            </motion.div>
          </div>
        </div>
        {!reducir && <Hojas dia={p.dia} />}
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

  function abrir(p) {
    setActiva(p)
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
      <AnimatePresence>{activa && <Modal key={activa.dia} p={activa} onCerrar={cerrar} tomados={tomados} recargar={recargar} />}</AnimatePresence>
    </div>
  )
}
