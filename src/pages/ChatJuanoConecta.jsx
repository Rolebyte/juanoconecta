import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { SERVICIOS, WHATSAPP_JUAN } from '../data/chat-juanoconecta'
import { pixel } from '../pixel'

// Chat de JuanoConecta (juanoconecta.ar/chat): responde sobre los servicios de Juan con IA y lo pasa a WhatsApp.
// Pide el celular antes de chatear: el contacto queda en /admin → Seguimientos aunque la persona se vaya.
// Servidor: api/_chat.js vía /api/contacto?tipo=chat. Datos y precios: src/data/chat-juanoconecta.js.

const API = '/api/contacto?tipo=chat'
const SALUDO = '¡Hola! Acá el asistente de JuanoConecta 😊 Tocá un servicio para ver qué incluye y cuánto sale, o contame qué negocio tenés y qué te está costando, y te digo qué te sirve.'
const SUGERENCIAS = ['No me encuentran en Google', 'Se me pierden consultas en WhatsApp', '¿Cuánto sale una web?', 'Quiero que me ayudes con las redes']
const STORAGE = 'chat_juanoconecta'

const ICONOS = {
  web: <path d="M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01" />,
  google: <><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  chat: <path d="M4 5h16v11H8l-4 4zM8 10h8M8 13h5" />,
  redes: <><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.5" /><path d="M17 7h.01" /></>,
  lupa: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>,
  ia: <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z" />,
}
function Icono({ s, className = 'w-6 h-6' }) {
  return <svg viewBox="0 0 24 24" className={className} fill="none" stroke={s.color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONOS[s.icono]}</svg>
}

function Tarjeta({ s, onAbrir }) {
  return (
    <button type="button" onClick={() => onAbrir(s)} className="shrink-0 w-52 text-left rounded-2xl bg-[#121A30] border border-[#1E2945] hover:border-[#3D7BFF]/60 p-4 transition-colors">
      <span className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${s.color}1A` }}><Icono s={s} /></span>
      <p className="font-bold text-[#EAF0FF] text-sm mt-3 leading-snug">{s.nombre}</p>
      <p className="text-xs text-[#EAF0FF]/55 mt-1 line-clamp-2">{s.resumen}</p>
      <p className="text-xs font-semibold mt-2" style={{ color: s.color }}>{s.precio}</p>
    </button>
  )
}

function Detalle({ s, onCerrar, onConsultar }) {
  return (
    <div className="fixed inset-0 z-40 bg-black/60 flex items-end sm:items-center justify-center" onClick={onCerrar}>
      <div className="w-full max-w-md bg-[#0F1629] border border-[#1E2945] rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 text-[#EAF0FF]">
          <div className="flex items-start gap-3">
            <span className="w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center" style={{ background: `${s.color}1A` }}><Icono s={s} className="w-7 h-7" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold leading-tight">{s.nombre}</h2>
              <p className="text-sm font-semibold mt-1" style={{ color: s.color }}>{s.precio}</p>
            </div>
            <button type="button" onClick={onCerrar} aria-label="Cerrar" className="w-9 h-9 shrink-0 rounded-full bg-white/10 text-lg">×</button>
          </div>
          <p className="mt-4 text-sm text-[#EAF0FF]/80">{s.resumen}</p>
          <ul className="mt-4 space-y-2 text-sm text-[#EAF0FF]/75">
            {s.detalles.map((d) => <li key={d} className="flex gap-2"><span style={{ color: s.color }}>✓</span><span>{d}</span></li>)}
          </ul>
          <div className="mt-6 grid gap-2">
            <button type="button" onClick={() => onConsultar(s)} className="rounded-full bg-[#3D7BFF] hover:bg-[#2F63D9] text-white font-semibold py-3.5">Consultar por este servicio</button>
            <button type="button" onClick={onCerrar} className="rounded-full border border-white/15 font-semibold py-3 text-[#EAF0FF]/80">Volver al chat</button>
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
  const listo = area.length + numero.length === 10

  async function enviar(e) {
    e.preventDefault()
    if (!listo || estado === 'enviando') return
    setEstado('enviando')
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accion: 'iniciar', area, numero, sitio }) })
      const d = await r.json().catch(() => ({}))
      if (r.ok && d.id) {
        try { sessionStorage.setItem(STORAGE, d.id) } catch {}
        pixel('Lead', { content_name: 'chat' })
        onListo(d.id)
        return
      }
      setEstado(d.error || 'No se pudo iniciar el chat. Probá de nuevo.')
    } catch {
      setEstado('Sin conexión. Probá de nuevo.')
    }
  }

  const campo = 'bg-[#0B1020] border border-white/15 rounded-xl px-3 py-3 text-[#EAF0FF] placeholder:text-[#EAF0FF]/30 focus:outline-none focus:border-[#3D7BFF]'
  return (
    <div className="absolute inset-0 z-30 bg-black/50 flex items-end">
      <form onSubmit={enviar} className="w-full bg-[#0F1629] border-t border-[#1E2945] rounded-t-3xl p-6 text-[#EAF0FF]">
        <p className="text-lg font-bold">Antes de empezar</p>
        <p className="text-sm text-[#EAF0FF]/60 mt-1">Dejame tu celular para iniciar la conversación. Si se corta, te escribo.</p>
        <div className="mt-4 flex gap-2 items-center">
          <span className="text-sm font-semibold text-[#EAF0FF]/70">+54 9</span>
          <input inputMode="numeric" autoComplete="tel-area-code" maxLength={4} value={area} onChange={(e) => setArea(e.target.value.replace(/\D/g, ''))} placeholder="Área" aria-label="Código de área" className={`${campo} w-20`} />
          <input inputMode="numeric" autoComplete="tel-local" maxLength={8} value={numero} onChange={(e) => setNumero(e.target.value.replace(/\D/g, ''))} placeholder="Número" aria-label="Número" className={`${campo} flex-1 min-w-0`} />
        </div>
        <input tabIndex={-1} autoComplete="off" value={sitio} onChange={(e) => setSitio(e.target.value)} className="hidden" aria-hidden="true" />
        <p className="text-xs text-[#EAF0FF]/40 mt-2">Sin el 0 ni el 15. Ej.: 351 234-5678 o 11 2345-6789.</p>
        {estado && estado !== 'enviando' && <p className="text-sm text-[#FF8A80] mt-2">{estado}</p>}
        <button type="submit" disabled={!listo || estado === 'enviando'} className="mt-4 w-full rounded-full bg-[#3D7BFF] disabled:opacity-40 text-white font-semibold py-3.5">
          {estado === 'enviando' ? 'Un segundo…' : 'Comenzar'}
        </button>
        <p className="text-[11px] text-[#EAF0FF]/35 mt-3 text-center">Usamos tu número solo para responderte. <a href="/privacidad" className="underline">Privacidad</a></p>
      </form>
    </div>
  )
}

export default function ChatJuanoConecta() {
  const [id, setId] = useState(null)
  const [msgs, setMsgs] = useState([{ de: 'ia', texto: SALUDO, servicios: SERVICIOS.map((s) => s.id) }])
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(false)
  const [abierto, setAbierto] = useState(null)
  const fin = useRef(null)

  useEffect(() => { try { const g = sessionStorage.getItem(STORAGE); if (g) setId(g) } catch {} }, [])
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
      if (r.ok && d.respuesta) setMsgs((m) => [...m, { de: 'ia', texto: d.respuesta, servicios: d.servicios, whatsapp: d.whatsapp }])
      else {
        if (r.status === 404) { try { sessionStorage.removeItem(STORAGE) } catch {} setId(null) }
        setMsgs((m) => [...m, { de: 'error', texto: d.error || 'Se cortó la conexión. Probá de nuevo.' }])
      }
    } catch {
      setMsgs((m) => [...m, { de: 'error', texto: 'Sin conexión. Probá de nuevo.' }])
    }
    setPensando(false)
  }

  const yaEscribio = msgs.some((m) => m.de === 'yo')
  return (
    <div className="min-h-[100dvh] bg-[#070B17] flex justify-center sm:py-6">
      <Helmet>
        <title>Chateá con JuanoConecta</title>
        <meta name="description" content="Contame qué negocio tenés y te digo qué servicio te sirve y cuánto sale: web, Google, WhatsApp con IA, redes y capacitaciones." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="relative w-full max-w-md h-[100dvh] sm:h-[calc(100dvh-3rem)] flex flex-col bg-[#0B1020] sm:rounded-3xl sm:border sm:border-[#1E2945] overflow-hidden shadow-2xl">
        {/* Marca de agua: isologo grande y suave abajo a la derecha */}
        <img src="/logo/isologo.svg" alt="" aria-hidden="true" className="pointer-events-none absolute -right-16 bottom-24 w-72 opacity-[0.05]" />

        <header className="relative flex items-center gap-3 px-4 py-3 bg-[#0F1629] border-b border-[#1E2945]">
          <a href="/" className="w-11 h-11 rounded-full bg-[#0B1020] border border-[#1E2945] flex items-center justify-center shrink-0" aria-label="Ir a la web">
            <img src="/logo/isologo.svg" alt="" className="w-7" />
          </a>
          <div className="min-w-0">
            <img src="/logo/juanoconecta-logo.webp" alt="JuanoConecta" className="h-5 w-auto" />
            <p className="text-xs text-[#EAF0FF]/60 flex items-center gap-1.5 mt-1"><span className="w-2 h-2 rounded-full bg-[#7CE0A3]" />Responde al instante · Juan lee todo</p>
          </div>
        </header>

        <main className="relative flex-1 overflow-y-auto px-3 py-4 space-y-3">
          {msgs.map((m, i) => (
            <div key={i} className={m.de === 'yo' ? 'flex justify-end' : ''}>
              {m.de === 'error' ? (
                <p className="mx-auto w-fit text-xs bg-[#3A1D24] text-[#FFB4AB] rounded-full px-3 py-1.5">{m.texto}</p>
              ) : (
                <div className={`max-w-[85%] w-fit rounded-2xl px-4 py-2.5 text-[15px] leading-snug whitespace-pre-line ${m.de === 'yo' ? 'bg-[#3D7BFF] text-white rounded-br-md' : 'bg-[#121A30] border border-[#1E2945] text-[#EAF0FF] rounded-bl-md'}`}>
                  {m.texto}
                </div>
              )}
              {m.servicios?.length > 0 && (
                <div className="mt-2 -mx-3 px-3 flex gap-2 overflow-x-auto pb-1">
                  {m.servicios.map((sid) => SERVICIOS.find((s) => s.id === sid)).filter(Boolean).map((s) => <Tarjeta key={s.id} s={s} onAbrir={setAbierto} />)}
                </div>
              )}
              {m.whatsapp && (
                <a href={`https://wa.me/${WHATSAPP_JUAN}?text=${encodeURIComponent(m.whatsapp)}`} target="_blank" rel="noopener noreferrer"
                  onClick={() => pixel('Contact', { content_name: 'chat' })}
                  className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#1FB457] text-white font-semibold py-3 max-w-[85%]">
                  Seguir con Juan por WhatsApp
                </a>
              )}
            </div>
          ))}
          {pensando && (
            <div className="w-fit bg-[#121A30] border border-[#1E2945] rounded-2xl rounded-bl-md px-4 py-3 flex gap-1" aria-label="Escribiendo">
              {[0, 1, 2].map((n) => <span key={n} className="w-2 h-2 rounded-full bg-[#22D3EE]/70 animate-bounce" style={{ animationDelay: `${n * 0.15}s` }} />)}
            </div>
          )}
          <div ref={fin} />
        </main>

        {id && !yaEscribio && (
          <div className="relative px-3 pb-2 flex gap-2 overflow-x-auto">
            {SUGERENCIAS.map((s) => (
              <button key={s} type="button" onClick={() => mandar(s)} className="shrink-0 rounded-full border border-[#3D7BFF]/50 text-[#8FB3FF] bg-[#0F1629] text-sm px-3 py-1.5">{s}</button>
            ))}
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); mandar(texto) }} className="relative flex gap-2 p-3 bg-[#0F1629] border-t border-[#1E2945]">
          <input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={800} disabled={!id} placeholder="Escribí tu consulta…" aria-label="Mensaje"
            className="flex-1 min-w-0 rounded-full bg-[#0B1020] border border-white/10 px-4 py-3 text-[#EAF0FF] placeholder:text-[#EAF0FF]/35 text-[16px] focus:outline-none focus:border-[#3D7BFF]" />
          <button type="submit" disabled={!id || pensando || !texto.trim()} aria-label="Enviar" className="w-12 h-12 shrink-0 rounded-full bg-[#3D7BFF] disabled:opacity-40 text-white flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5l2.5 7L15 12l-9.5 1.5z" /></svg>
          </button>
        </form>

        {!id && <Puerta onListo={setId} />}
        {abierto && <Detalle s={abierto} onCerrar={() => setAbierto(null)} onConsultar={(s) => { setAbierto(null); mandar(`Quiero saber más de: ${s.nombre}`) }} />}
      </div>
    </div>
  )
}
