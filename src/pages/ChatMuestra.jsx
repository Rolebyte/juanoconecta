import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { ALOJAMIENTO, UNIDADES, pesos } from '../data/chat-muestra'

// Muestra del chat que atiende y deja el contacto (juanoconecta.ar/chat), con un alojamiento inventado.
// Pide el celular antes de chatear: el contacto queda en /admin aunque la persona se vaya.
// La IA responde con la ficha de src/data/chat-muestra.js (servidor: api/_chat.js vía /api/contacto?tipo=chat).

const API = '/api/contacto?tipo=chat'
const WA_JUAN = 'https://wa.me/5493492383024?text=' + encodeURIComponent('Hola Juan, probé el chat de muestra de las cabañas y quiero uno así para mi negocio.')
const SALUDO = `¡Hola! Bienvenido a ${ALOJAMIENTO.nombre} 🌿 Tocá una cabaña para ver fotos y detalles. ¿No sabés cuál elegir? Contame las fechas y cuántas personas son.`
const SUGERENCIAS = ['Somos 4, del 10 al 15 de enero', '¿Aceptan mascotas?', '¿Qué incluye la estadía?', '¿Cómo se reserva?']

// Ilustración de la cabaña (dibujada en código: la muestra no usa fotos reales).
const CIELOS = {
  dia: ['#8EC5E8', '#D9EEF7', '#F6D77A'],
  atardecer: ['#F2A65A', '#F7D3A1', '#FFE7B8'],
  noche: ['#16213E', '#2B3A67', '#F4EBC9'],
}
function Escena({ escena = 'dia', tono = '#C98B5A', className = '' }) {
  const [c1, c2, astro] = CIELOS[escena]
  const noche = escena === 'noche'
  const id = `${escena}-${tono.slice(1)}`
  return (
    <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Ilustración de la cabaña" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`c-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#c-${id})`} />
      <circle cx={noche ? 250 : 70} cy={noche ? 40 : 55} r={noche ? 14 : 22} fill={astro} opacity={noche ? 0.95 : 0.9} />
      {noche && [[40, 30], [90, 22], [150, 45], [200, 18], [290, 60], [120, 70]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.3" fill="#fff" opacity=".8" />)}
      <path d="M0 120 L50 80 L95 110 L150 62 L210 108 L260 78 L320 112 L320 200 L0 200Z" fill={noche ? '#24304F' : '#7E9C8A'} opacity=".85" />
      <path d="M0 140 L70 105 L130 135 L190 100 L250 132 L320 115 L320 200 L0 200Z" fill={noche ? '#1B2640' : '#5E8064'} />
      <rect y="160" width="320" height="40" fill={noche ? '#152035' : '#6E9A5E'} />
      {[[30, 150], [268, 148], [292, 158]].map(([x, y]) => (
        <g key={x}><rect x={x - 2} y={y} width="4" height="14" fill="#5A4030" /><path d={`M${x} ${y - 30} L${x - 12} ${y + 2} L${x + 12} ${y + 2}Z`} fill={noche ? '#20402F' : '#3F6B45'} /></g>
      ))}
      <g transform="translate(110 112)">
        <rect x="0" y="28" width="100" height="52" rx="2" fill={tono} />
        {[36, 46, 56, 66].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="#00000022" />)}
        <path d="M-10 32 L50 -6 L110 32Z" fill="#5B3A29" />
        <rect x="40" y="48" width="20" height="32" fill="#4A2F22" />
        <rect x="10" y="42" width="20" height="16" fill={noche ? '#FFD98A' : '#CFE8F5'} stroke="#4A2F22" strokeWidth="2" />
        <rect x="70" y="42" width="20" height="16" fill={noche ? '#FFD98A' : '#CFE8F5'} stroke="#4A2F22" strokeWidth="2" />
        <rect x="-14" y="78" width="128" height="6" fill="#7A5236" />
      </g>
      {escena === 'atardecer' && <ellipse cx="160" cy="190" rx="70" ry="7" fill="#7FC4D8" opacity=".8" />}
    </svg>
  )
}

function Tarjeta({ u, onAbrir, chica = false }) {
  return (
    <button type="button" onClick={() => onAbrir(u)} className={`shrink-0 text-left rounded-2xl overflow-hidden bg-white border border-[#E8DFD2] shadow-sm hover:shadow-md transition-shadow ${chica ? 'w-48' : 'w-56'}`}>
      <Escena escena={u.escenas[0]} tono={u.tono} className="w-full h-28 block" />
      <div className="p-3">
        <p className="font-bold text-[#3B2A1E] text-sm">{u.nombre}</p>
        <p className="text-xs text-[#7A6A5A] mt-0.5">Hasta {u.personas} personas · {pesos(u.precio)}/noche</p>
      </div>
    </button>
  )
}

function Detalle({ u, onCerrar, onConsultar }) {
  const [foto, setFoto] = useState(0)
  return (
    <div className="fixed inset-0 z-40 bg-black/50 flex items-end sm:items-center justify-center" onClick={onCerrar}>
      <div className="w-full max-w-md bg-[#FBF7F1] rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="relative">
          <Escena escena={u.escenas[foto]} tono={u.tono} className="w-full h-56 block" />
          <div className="absolute bottom-3 inset-x-0 flex justify-center gap-2">
            {u.escenas.map((e, i) => (
              <button key={e} type="button" aria-label={`Foto ${i + 1}`} onClick={() => setFoto(i)} className={`h-2 rounded-full transition-all ${i === foto ? 'w-6 bg-white' : 'w-2 bg-white/60'}`} />
            ))}
          </div>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 text-white text-lg">×</button>
        </div>
        <div className="p-5 text-[#3B2A1E]">
          <h2 className="text-xl font-bold">{u.nombre}</h2>
          <p className="text-sm text-[#7A6A5A] mt-1">Hasta {u.personas} personas · <b className="text-[#3B2A1E]">{pesos(u.precio)}</b> por noche</p>
          <p className="mt-3 text-sm">{u.resumen}</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {u.detalles.map((d) => <li key={d} className="flex gap-2"><span className="text-[#6F7F5A]">✓</span>{d}</li>)}
          </ul>
          <div className="mt-5 grid gap-2">
            <button type="button" onClick={() => onConsultar(u)} className="rounded-full bg-[#2F6B4F] hover:bg-[#245740] text-white font-semibold py-3.5">Consultar por esta</button>
            <button type="button" onClick={onCerrar} className="rounded-full border border-[#D9CDBD] font-semibold py-3 text-[#5A4A3A]">Volver al chat</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Puerta({ onListo }) {
  const [area, setArea] = useState('')
  const [numero, setNumero] = useState('')
  const [sitio, setSitio] = useState('')
  const [estado, setEstado] = useState('')
  const listo = area.replace(/\D/g, '').length + numero.replace(/\D/g, '').length === 10

  async function enviar(e) {
    e.preventDefault()
    if (!listo || estado === 'enviando') return
    setEstado('enviando')
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accion: 'iniciar', area, numero, sitio }) })
      const d = await r.json().catch(() => ({}))
      if (r.ok && d.id) { try { sessionStorage.setItem('chat_muestra', d.id) } catch {} onListo(d.id); return }
      setEstado(d.error || 'No se pudo iniciar el chat. Probá de nuevo.')
    } catch {
      setEstado('Sin conexión. Probá de nuevo.')
    }
  }

  const campo = 'bg-white border border-[#D9CDBD] rounded-xl px-3 py-3 text-[#3B2A1E] focus:outline-none focus:border-[#2F6B4F]'
  return (
    <div className="absolute inset-0 z-30 bg-black/40 flex items-end">
      <form onSubmit={enviar} className="w-full bg-[#FBF7F1] rounded-t-3xl p-6 text-[#3B2A1E]">
        <p className="text-lg font-bold">Antes de empezar</p>
        <p className="text-sm text-[#7A6A5A] mt-1">Dejanos tu celular para iniciar la conversación. Si se corta, te escribimos.</p>
        <div className="mt-4 flex gap-2 items-center">
          <span className="text-sm font-semibold text-[#5A4A3A]">+54 9</span>
          <input inputMode="numeric" autoComplete="tel-area-code" maxLength={4} value={area} onChange={(e) => setArea(e.target.value.replace(/\D/g, ''))} placeholder="Área" aria-label="Código de área" className={`${campo} w-20`} />
          <input inputMode="numeric" autoComplete="tel-local" maxLength={8} value={numero} onChange={(e) => setNumero(e.target.value.replace(/\D/g, ''))} placeholder="Número" aria-label="Número" className={`${campo} flex-1 min-w-0`} />
        </div>
        <input tabIndex={-1} autoComplete="off" value={sitio} onChange={(e) => setSitio(e.target.value)} className="hidden" aria-hidden="true" />
        <p className="text-xs text-[#9A8A7A] mt-2">Sin el 0 ni el 15. Ej.: 351 234-5678 o 11 2345-6789.</p>
        {estado && estado !== 'enviando' && <p className="text-sm text-[#B0413E] mt-2">{estado}</p>}
        <button type="submit" disabled={!listo || estado === 'enviando'} className="mt-4 w-full rounded-full bg-[#2F6B4F] disabled:opacity-40 text-white font-semibold py-3.5">
          {estado === 'enviando' ? 'Un segundo…' : 'Comenzar'}
        </button>
      </form>
    </div>
  )
}

export default function ChatMuestra() {
  const [id, setId] = useState(null)
  const [msgs, setMsgs] = useState([{ de: 'ia', texto: SALUDO, unidades: UNIDADES.map((u) => u.id) }])
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(false)
  const [abierta, setAbierta] = useState(null)
  const fin = useRef(null)

  useEffect(() => { try { const g = sessionStorage.getItem('chat_muestra'); if (g) setId(g) } catch {} }, [])
  useEffect(() => { fin.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs, pensando])

  async function mandar(t) {
    const limpio = String(t || '').trim()
    if (!limpio || !id || pensando) return
    setTexto('')
    setMsgs((m) => [...m, { de: 'yo', texto: limpio }])
    setPensando(true)
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accion: 'mensaje', id, texto: limpio }) })
      const d = await r.json().catch(() => ({}))
      if (r.ok && d.respuesta) setMsgs((m) => [...m, { de: 'ia', texto: d.respuesta, unidades: d.unidades, reservar: d.reservar, whatsapp: d.whatsapp }])
      else {
        if (r.status === 404) { try { sessionStorage.removeItem('chat_muestra') } catch {} setId(null) }
        setMsgs((m) => [...m, { de: 'error', texto: d.error || 'Se cortó la conexión. Probá de nuevo.' }])
      }
    } catch {
      setMsgs((m) => [...m, { de: 'error', texto: 'Sin conexión. Probá de nuevo.' }])
    }
    setPensando(false)
  }

  const yaEscribio = msgs.some((m) => m.de === 'yo')
  return (
    <div className="min-h-[100dvh] bg-[#0B1020] flex justify-center sm:py-6">
      <Helmet>
        <title>{`Chat de muestra · ${ALOJAMIENTO.nombre} | JuanoConecta`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="relative w-full max-w-md h-[100dvh] sm:h-[calc(100dvh-3rem)] flex flex-col bg-[#F4EEE5] sm:rounded-3xl overflow-hidden shadow-2xl">
        <a href={WA_JUAN} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-[#0B1020] text-[#EAF0FF] px-4 py-2 text-xs">
          <img src="/logo/juanoconecta-logo.webp" alt="JuanoConecta" className="h-4 w-auto" />
          <span className="text-[#EAF0FF]/70 truncate">Muestra · alojamiento inventado</span>
          <span className="ml-auto font-semibold text-[#22D3EE] whitespace-nowrap">Quiero uno así →</span>
        </a>

        <header className="flex items-center gap-3 px-4 py-3 bg-[#2F6B4F] text-white">
          <div className="w-10 h-10 rounded-full bg-[#F4EEE5] text-[#2F6B4F] font-bold flex items-center justify-center">AM</div>
          <div className="min-w-0">
            <p className="font-bold leading-tight truncate">{ALOJAMIENTO.nombre}</p>
            <p className="text-xs text-white/80 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#7CE0A3]" />{id ? 'Responde al instante' : ALOJAMIENTO.zona}</p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
          {msgs.map((m, i) => (
            <div key={i} className={m.de === 'yo' ? 'flex justify-end' : ''}>
              {m.de === 'error' ? (
                <p className="mx-auto w-fit text-xs bg-[#F6DCD7] text-[#8A2F2A] rounded-full px-3 py-1.5">{m.texto}</p>
              ) : (
                <div className={`max-w-[85%] w-fit rounded-2xl px-4 py-2.5 text-[15px] leading-snug whitespace-pre-line ${m.de === 'yo' ? 'bg-[#2F6B4F] text-white rounded-br-md' : 'bg-white text-[#3B2A1E] rounded-bl-md shadow-sm'}`}>
                  {m.texto}
                </div>
              )}
              {m.unidades?.length > 0 && (
                <div className="mt-2 -mx-3 px-3 flex gap-2 overflow-x-auto pb-1">
                  {m.unidades.map((uid) => UNIDADES.find((u) => u.id === uid)).filter(Boolean).map((u) => <Tarjeta key={u.id} u={u} onAbrir={setAbierta} chica={i > 0} />)}
                </div>
              )}
              {m.reservar && m.whatsapp && (
                <a href={`https://wa.me/${ALOJAMIENTO.whatsapp}?text=${encodeURIComponent(m.whatsapp)}`} target="_blank" rel="noopener noreferrer"
                  className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#1FB457] text-white font-semibold py-3 max-w-[85%]">
                  Reservar por WhatsApp
                </a>
              )}
            </div>
          ))}
          {pensando && (
            <div className="w-fit bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm flex gap-1" aria-label="Escribiendo">
              {[0, 1, 2].map((n) => <span key={n} className="w-2 h-2 rounded-full bg-[#B9A994] animate-bounce" style={{ animationDelay: `${n * 0.15}s` }} />)}
            </div>
          )}
          <div ref={fin} />
        </main>

        {id && !yaEscribio && (
          <div className="px-3 pb-2 flex gap-2 overflow-x-auto">
            {SUGERENCIAS.map((s) => (
              <button key={s} type="button" onClick={() => mandar(s)} className="shrink-0 rounded-full border border-[#2F6B4F]/40 text-[#2F6B4F] bg-white text-sm px-3 py-1.5">{s}</button>
            ))}
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); mandar(texto) }} className="flex gap-2 p-3 bg-[#EDE4D7]">
          <input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={800} disabled={!id} placeholder="Escribí tu consulta…" aria-label="Mensaje"
            className="flex-1 min-w-0 rounded-full bg-white px-4 py-3 text-[#3B2A1E] text-[16px] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/40" />
          <button type="submit" disabled={!id || pensando || !texto.trim()} aria-label="Enviar" className="w-12 h-12 shrink-0 rounded-full bg-[#2F6B4F] disabled:opacity-40 text-white flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5l2.5 7L15 12l-9.5 1.5z" /></svg>
          </button>
        </form>

        {!id && <Puerta onListo={setId} />}
        {abierta && <Detalle u={abierta} onCerrar={() => setAbierta(null)} onConsultar={(u) => { setAbierta(null); mandar(`Me interesa la ${u.nombre}`) }} />}
      </div>
    </div>
  )
}
