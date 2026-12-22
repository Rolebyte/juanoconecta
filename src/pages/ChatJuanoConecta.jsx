import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { SERVICIOS, DESGLOSES, WHATSAPP_JUAN } from '../data/chat-juanoconecta'
import { pixel } from '../pixel'

// Chat de JuanoConecta (juanoconecta.ar/chat): responde sobre los servicios de Juan con IA y lo pasa a WhatsApp.
// Se pueden mirar los servicios libremente; el celular se pide al mandar el primer mensaje, y desde ahí
// el contacto queda en /admin → Seguimientos aunque la persona se vaya.
// Servidor: api/_chat.js vía /api/contacto?tipo=chat. Datos y precios: src/data/chat-juanoconecta.js.

const API = '/api/contacto?tipo=chat'
const SALUDO = '¡Hola! Soy el asistente de JuanoConecta 😊 Contame qué negocio tenés y qué te está costando, y te digo qué te sirve y cuánto sale. También podés tocar un servicio para ver qué incluye.'
const SUGERENCIAS = ['No me encuentran en Google', 'Se me pierden consultas', '¿Cuánto sale una web?', 'Ayuda con las redes']
const STORAGE = 'chat_juanoconecta'
const WA_DIRECTO = `https://wa.me/${WHATSAPP_JUAN}?text=${encodeURIComponent('Hola Juan, vengo del chat de la web.')}`

const ICONOS = {
  web: <path d="M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01" />,
  google: <><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  chat: <path d="M4 5h16v11H8l-4 4zM8 10h8M8 13h5" />,
  redes: <><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.5" /><path d="M17 7h.01" /></>,
  lupa: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>,
  ia: <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z" />,
}
const Icono = ({ s, className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke={s.color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONOS[s.icono]}</svg>
)
const IconoWA = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z" /></svg>
)
const Avatar = () => (
  <span className="w-7 h-7 shrink-0 rounded-full bg-[#0F1629] border border-[#1E2945] flex items-center justify-center self-start mt-1">
    <img src="/logo/isologo.svg" alt="" className="w-4" />
  </span>
)

// Botonera: un renglón por servicio, a todo el ancho, para que se lea entero en el celular.
function Boton({ s, onAbrir }) {
  return (
    <button type="button" onClick={() => onAbrir(s)}
      className="w-full flex items-center gap-3 text-left rounded-2xl bg-[#121A30] border border-[#1E2945] hover:border-[#3D7BFF]/60 hover:bg-[#15203B] active:scale-[0.99] px-3 py-2.5 transition">
      <span className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center" style={{ background: `${s.color}1A` }}><Icono s={s} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-[#EAF0FF] text-[14.5px] leading-snug">{s.nombre}</span>
        <span className="block text-[12.5px] font-semibold" style={{ color: s.color }}>{s.precio}</span>
      </span>
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 text-[#EAF0FF]/35" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
    </button>
  )
}

// Desglose de un precio: lo que incluye, dibujado con los datos de la web (la IA solo elige cuál mostrar).
function Desglose({ d, onElegir }) {
  return (
    <div className="rounded-2xl bg-[#121A30] border overflow-hidden" style={{ borderColor: `${d.color}55` }}>
      <div className="px-4 pt-3.5 pb-3" style={{ background: `linear-gradient(135deg, ${d.color}1F, transparent 70%)` }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-bold text-[#EAF0FF] text-[15.5px] leading-tight">{d.nombre}</p>
            {d.objetivo && <p className="text-[12px] font-semibold mt-0.5" style={{ color: d.color }}>Objetivo: {d.objetivo}</p>}
          </div>
          <p className="text-right font-bold text-[#EAF0FF] text-[15px] leading-tight shrink-0">{d.precio}</p>
        </div>
        {d.para && <p className="text-[13px] text-[#EAF0FF]/65 mt-1.5 leading-snug">{d.para}</p>}
      </div>
      <div className="px-4 pb-3.5">
        <p className="text-[11px] uppercase tracking-wider text-[#EAF0FF]/40 font-semibold mt-1 mb-1.5">Incluye</p>
        <ul className="space-y-1.5 text-[13.5px] text-[#EAF0FF]/85">
          {d.incluye.map((x) => <li key={x} className="flex gap-2 leading-snug"><span style={{ color: d.color }}>✓</span><span>{x}</span></li>)}
        </ul>
        {d.metas?.length > 0 && (
          <>
            <p className="text-[11px] uppercase tracking-wider text-[#EAF0FF]/40 font-semibold mt-3 mb-1.5">Meta del mes</p>
            <div className="flex flex-wrap gap-1.5">
              {d.metas.map((x) => <span key={x} className="text-[12px] rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-[#EAF0FF]/80">{x}</span>)}
            </div>
          </>
        )}
        {d.nota && <p className="text-[12px] text-[#EAF0FF]/45 mt-2.5">{d.nota}</p>}
        <button type="button" onClick={() => onElegir(d)} className="mt-3 w-full rounded-full border font-semibold text-[13.5px] py-2.5 hover:bg-white/5 transition" style={{ borderColor: `${d.color}88`, color: d.color }}>
          Me interesa este
        </button>
      </div>
    </div>
  )
}

// Hoja que sube desde abajo (detalle de servicio y pedido de celular).
function Hoja({ onCerrar, children, etiqueta }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onCerrar])
  return (
    <div className="absolute inset-0 z-40 bg-black/60 flex items-end animate-[aparecer_.2s_ease-out]" onClick={onCerrar}>
      <div role="dialog" aria-modal="true" aria-label={etiqueta} onClick={(e) => e.stopPropagation()}
        className="w-full bg-[#0F1629] border-t border-[#1E2945] rounded-t-3xl max-h-[88%] overflow-y-auto animate-[subir_.25s_ease-out]">
        <div className="sticky top-0 bg-[#0F1629] pt-2.5 pb-1 flex justify-center"><span className="w-10 h-1 rounded-full bg-white/20" /></div>
        {children}
      </div>
    </div>
  )
}

function Detalle({ s, onCerrar, onConsultar }) {
  const planes = DESGLOSES.filter((d) => d.servicio === 'redes')
  const [plan, setPlan] = useState(null)
  const caja = useRef(null)
  useEffect(() => { if (plan) caja.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [plan])
  return (
    <Hoja onCerrar={onCerrar} etiqueta={s.nombre}>
      <div className="px-6 pb-6 pt-2 text-[#EAF0FF]">
        <div className="flex items-start gap-3">
          <span className="w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center" style={{ background: `${s.color}1A` }}><Icono s={s} className="w-6 h-6" /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold leading-tight">{s.nombre}</h2>
            <p className="text-sm font-semibold mt-1" style={{ color: s.color }}>{s.precio}</p>
          </div>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="w-9 h-9 shrink-0 rounded-full bg-white/10 hover:bg-white/15 text-lg">×</button>
        </div>
        <p className="mt-4 text-[15px] text-[#EAF0FF]/85">{s.resumen}</p>
        {s.id === 'redes' ? (
          <>
            <p className="text-[11px] uppercase tracking-wider text-[#EAF0FF]/40 font-semibold mt-5 mb-2">¿En qué etapa estás? Tocá un plan</p>
            <div className="grid grid-cols-2 gap-2">
              {planes.map((d) => (
                <button key={d.id} type="button" onClick={() => setPlan(plan?.id === d.id ? null : d)} aria-pressed={plan?.id === d.id}
                  className="text-left rounded-2xl border px-3 py-2.5 transition" style={{ borderColor: plan?.id === d.id ? d.color : '#1E2945', background: plan?.id === d.id ? `${d.color}1F` : '#121A30' }}>
                  <span className="block font-bold text-[14px] text-[#EAF0FF]">{d.nombre.replace('Plan ', '')}</span>
                  <span className="block text-[12px] font-semibold" style={{ color: d.color }}>{d.objetivo}</span>
                  <span className="block text-[12px] text-[#EAF0FF]/60 mt-0.5">{d.precio}</span>
                </button>
              ))}
            </div>
            {plan && <div ref={caja} className="mt-3 scroll-mt-10"><Desglose d={plan} onElegir={(d) => onConsultar({ nombre: d.nombre })} /></div>}
          </>
        ) : (
          <ul className="mt-4 space-y-2 text-sm text-[#EAF0FF]/75">
            {s.detalles.map((d) => <li key={d} className="flex gap-2.5"><span className="mt-0.5" style={{ color: s.color }}>✓</span><span>{d}</span></li>)}
          </ul>
        )}
        <div className="mt-6 grid gap-2">
          <button type="button" onClick={() => onConsultar(s)} className="rounded-full bg-[#3D7BFF] hover:bg-[#2F63D9] text-white font-semibold py-3.5">Preguntar por este servicio</button>
          {s.pagina && <a href={s.pagina} target="_blank" rel="noopener" className="rounded-full border border-white/15 hover:border-white/30 font-semibold py-3 text-center text-[#EAF0FF]/80">Ver la página completa</a>}
        </div>
      </div>
    </Hoja>
  )
}

function PedirCelular({ onListo, onCerrar }) {
  const [area, setArea] = useState('')
  const [numero, setNumero] = useState('')
  const [sitio, setSitio] = useState('')
  const [estado, setEstado] = useState('')
  const listo = area.length + numero.length === 10
  const numeroRef = useRef(null)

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

  const campo = 'bg-[#0B1020] border border-white/15 rounded-xl px-3 py-3 text-[16px] text-[#EAF0FF] placeholder:text-[#EAF0FF]/30 focus:outline-none focus:border-[#3D7BFF]'
  return (
    <Hoja onCerrar={onCerrar} etiqueta="Tu celular">
      <form onSubmit={enviar} className="px-6 pb-6 pt-2 text-[#EAF0FF]">
        <p className="text-lg font-bold">¿A qué número te escribimos?</p>
        <p className="text-sm text-[#EAF0FF]/60 mt-1">Así, si se corta la charla, Juan te puede responder por WhatsApp.</p>
        <div className="mt-4 flex gap-2 items-center">
          <span className="text-sm font-semibold text-[#EAF0FF]/70">+54 9</span>
          <input autoFocus inputMode="numeric" autoComplete="tel-area-code" maxLength={4} value={area} placeholder="Área" aria-label="Código de área" className={`${campo} w-20`}
            onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); setArea(v); if (v.length === 4) numeroRef.current?.focus() }} />
          <input ref={numeroRef} inputMode="numeric" autoComplete="tel-local" maxLength={8} value={numero} onChange={(e) => setNumero(e.target.value.replace(/\D/g, ''))} placeholder="Número" aria-label="Número" className={`${campo} flex-1 min-w-0`} />
        </div>
        <input tabIndex={-1} autoComplete="off" value={sitio} onChange={(e) => setSitio(e.target.value)} className="hidden" aria-hidden="true" />
        <p className="text-xs text-[#EAF0FF]/40 mt-2">Sin el 0 ni el 15. Ej.: 351 234-5678 o 11 2345-6789.</p>
        {estado && estado !== 'enviando' && <p className="text-sm text-[#FF8A80] mt-2">{estado}</p>}
        <button type="submit" disabled={!listo || estado === 'enviando'} className="mt-4 w-full rounded-full bg-[#3D7BFF] hover:bg-[#2F63D9] disabled:opacity-40 text-white font-semibold py-3.5">
          {estado === 'enviando' ? 'Un segundo…' : 'Seguir con la charla'}
        </button>
        <p className="text-[11px] text-[#EAF0FF]/35 mt-3 text-center">Usamos tu número solo para responderte. <a href="/privacidad" className="underline">Privacidad</a></p>
      </form>
    </Hoja>
  )
}

export default function ChatJuanoConecta() {
  const [id, setId] = useState(null)
  const [msgs, setMsgs] = useState([{ de: 'ia', texto: SALUDO, servicios: SERVICIOS.map((s) => s.id) }])
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(false)
  const [abierto, setAbierto] = useState(null)
  const [pendiente, setPendiente] = useState(null) // mensaje que espera el celular
  const fin = useRef(null)
  const entrada = useRef(null)

  useEffect(() => { try { const g = sessionStorage.getItem(STORAGE); if (g) setId(g) } catch {} }, [])
  // Al abrir no baja: así se lee el saludo y la botonera desde arriba.
  // Si llega una respuesta, la deja arriba para leerla desde el principio (las tarjetas pueden ser largas).
  useEffect(() => {
    if (msgs.length < 2 && !pensando) return
    const ult = msgs[msgs.length - 1]
    const el = !pensando && ult.de === 'ia' ? document.getElementById(`msg-${msgs.length - 1}`) : fin.current
    el?.scrollIntoView({ behavior: 'smooth', block: el === fin.current ? 'end' : 'start' })
  }, [msgs, pensando])

  function mandar(t) {
    const limpio = String(t || '').trim()
    if (!limpio || pensando) return
    setTexto('')
    if (!id) { setPendiente(limpio); return }
    enviar(id, limpio)
  }

  async function enviar(chatId, limpio) {
    setMsgs((m) => [...m, { de: 'yo', texto: limpio }])
    setPensando(true)
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accion: 'mensaje', id: chatId, texto: limpio }) })
      const d = await r.json().catch(() => ({}))
      if (r.ok && d.respuesta) setMsgs((m) => [...m, { de: 'ia', texto: d.respuesta, servicios: d.servicios, desglose: d.desglose, opciones: d.opciones, whatsapp: d.whatsapp }])
      else {
        if (r.status === 404) { try { sessionStorage.removeItem(STORAGE) } catch {} setId(null) }
        setMsgs((m) => [...m, { de: 'error', texto: d.error || 'Se cortó la conexión. Probá de nuevo.', reintentar: r.status >= 500 ? limpio : null }])
      }
    } catch {
      setMsgs((m) => [...m, { de: 'error', texto: 'Sin conexión. Probá de nuevo.', reintentar: limpio }])
    }
    setPensando(false)
  }

  // Saca el mensaje fallido y el aviso de error, y lo manda de nuevo.
  function reintentar(i, t) {
    setMsgs((m) => m.filter((_, j) => j !== i && j !== i - 1))
    enviar(id, t)
  }

  const yaEscribio = msgs.some((m) => m.de === 'yo')
  return (
    <div className="min-h-[100dvh] bg-[#070B17] flex justify-center items-center sm:p-6">
      <Helmet>
        <title>Chateá con JuanoConecta</title>
        <meta name="description" content="Contame qué negocio tenés y te digo qué servicio te sirve y cuánto sale: web, Google, WhatsApp con IA, redes y capacitaciones." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <style>{'@keyframes subir{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}@keyframes aparecer{from{opacity:0}to{opacity:1}}@keyframes entrar{from{transform:translateY(6px);opacity:0}to{transform:none;opacity:1}}'}</style>

      <div className="relative w-full max-w-[440px] h-[100dvh] sm:h-[min(860px,calc(100dvh-3rem))] flex flex-col bg-[#0B1020] sm:rounded-[28px] sm:border sm:border-[#1E2945] overflow-hidden sm:shadow-[0_30px_80px_-20px_rgba(61,123,255,0.35)]">
        {/* Marca de agua: isologo grande y suave abajo a la derecha */}
        <img src="/logo/isologo.svg" alt="" aria-hidden="true" className="pointer-events-none absolute -right-16 bottom-24 w-72 opacity-[0.05]" />

        <header className="relative flex items-center gap-3 px-4 py-3 bg-[#0F1629] border-b border-[#1E2945]">
          <a href="/" className="relative w-11 h-11 rounded-full bg-[#0B1020] border border-[#1E2945] flex items-center justify-center shrink-0" aria-label="Ir a la web de JuanoConecta">
            <img src="/logo/isologo.svg" alt="" className="w-7" />
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#7CE0A3] border-2 border-[#0F1629]" />
          </a>
          <div className="min-w-0 flex-1">
            <img src="/logo/juanoconecta-logo.webp" alt="JuanoConecta" className="h-[18px] w-auto" />
            <p className="text-xs text-[#EAF0FF]/55 mt-1">Responde al instante · Juan lee todo</p>
          </div>
          <a href={WA_DIRECTO} target="_blank" rel="noopener noreferrer" onClick={() => pixel('Contact', { content_name: 'chat-encabezado' })}
            className="w-10 h-10 shrink-0 rounded-full bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366]/25 flex items-center justify-center" aria-label="Escribirle a Juan por WhatsApp" title="Escribirle a Juan por WhatsApp">
            <IconoWA />
          </a>
        </header>

        <main className="relative flex-1 overflow-y-auto overscroll-contain px-3 py-4 space-y-4" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} id={`msg-${i}`} className="animate-[entrar_.25s_ease-out] scroll-mt-3">
              {m.de === 'error' ? (
                <div className="flex justify-center">
                  <p className="text-xs bg-[#3A1D24] text-[#FFB4AB] rounded-full px-3 py-1.5">
                    {m.texto}
                    {m.reintentar && id && <button type="button" onClick={() => reintentar(i, m.reintentar)} className="ml-2 font-semibold underline">Reintentar</button>}
                  </p>
                </div>
              ) : m.de === 'yo' ? (
                <div className="flex justify-end">
                  <p className="max-w-[80%] rounded-2xl rounded-br-md bg-[#3D7BFF] text-white px-4 py-2.5 text-[15px] leading-snug whitespace-pre-line">{m.texto}</p>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Avatar />
                  <div className="min-w-0 flex-1">
                    <p className="max-w-[94%] w-fit rounded-2xl rounded-tl-md bg-[#121A30] border border-[#1E2945] text-[#EAF0FF] px-4 py-2.5 text-[15px] leading-snug whitespace-pre-line">{m.texto}</p>
                    {i === 0 && !yaEscribio && (
                      <div className="mt-2 flex flex-wrap gap-1.5 max-w-[94%]">
                        {SUGERENCIAS.map((t) => (
                          <button key={t} type="button" onClick={() => mandar(t)} className="rounded-full border border-[#3D7BFF]/45 hover:border-[#3D7BFF] hover:bg-[#3D7BFF]/10 text-[#8FB3FF] bg-[#0F1629] text-[13px] px-3 py-1.5 transition">{t}</button>
                        ))}
                      </div>
                    )}
                    {m.opciones?.length > 0 && i === msgs.length - 1 && !pensando && (
                      <div className="mt-2 flex flex-wrap gap-1.5 max-w-[94%]">
                        {m.opciones.map((t) => (
                          <button key={t} type="button" onClick={() => mandar(t)} className="rounded-full bg-[#3D7BFF]/15 border border-[#3D7BFF]/60 hover:bg-[#3D7BFF]/25 text-[#EAF0FF] text-[13.5px] font-medium px-3.5 py-2 transition">{t}</button>
                        ))}
                      </div>
                    )}
                    {m.desglose?.length > 0 && (
                      <div className="mt-2 grid gap-2 max-w-[94%]">
                        {m.desglose.map((x) => DESGLOSES.find((d) => d.id === x)).filter(Boolean).map((d) => <Desglose key={d.id} d={d} onElegir={(d) => mandar(`Me interesa: ${d.nombre}`)} />)}
                      </div>
                    )}
                    {m.servicios?.length > 0 && (
                      <div className="mt-2 grid gap-1.5 max-w-[94%]">
                        {i === 0 && <p className="text-[11px] uppercase tracking-wider text-[#EAF0FF]/35 font-semibold mt-1">Servicios</p>}
                        {m.servicios.map((sid) => SERVICIOS.find((s) => s.id === sid)).filter(Boolean).map((s) => <Boton key={s.id} s={s} onAbrir={setAbierto} />)}
                      </div>
                    )}
                    {m.whatsapp && (
                      <a href={`https://wa.me/${WHATSAPP_JUAN}?text=${encodeURIComponent(m.whatsapp)}`} target="_blank" rel="noopener noreferrer"
                        onClick={() => pixel('Contact', { content_name: 'chat' })}
                        className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#1FB457] text-white font-semibold py-3 max-w-[94%]">
                        <IconoWA /> Seguir con Juan por WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          {pensando && (
            <div className="flex gap-2">
              <Avatar />
              <div className="bg-[#121A30] border border-[#1E2945] rounded-2xl rounded-tl-md px-4 py-3.5 flex gap-1" aria-label="Escribiendo">
                {[0, 1, 2].map((n) => <span key={n} className="w-2 h-2 rounded-full bg-[#22D3EE]/70 animate-bounce" style={{ animationDelay: `${n * 0.15}s` }} />)}
              </div>
            </div>
          )}
          <div ref={fin} />
        </main>

        <form onSubmit={(e) => { e.preventDefault(); mandar(texto) }} className="relative flex items-center gap-2 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#0F1629] border-t border-[#1E2945]">
          <input ref={entrada} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={800} placeholder="Escribí tu consulta…" aria-label="Mensaje" enterKeyHint="send"
            className="flex-1 min-w-0 rounded-full bg-[#0B1020] border border-white/10 px-4 py-3 text-[#EAF0FF] placeholder:text-[#EAF0FF]/35 text-[16px] focus:outline-none focus:border-[#3D7BFF]" />
          <button type="submit" disabled={pensando || !texto.trim()} aria-label="Enviar" className="w-12 h-12 shrink-0 rounded-full bg-[#3D7BFF] hover:bg-[#2F63D9] disabled:opacity-35 text-white flex items-center justify-center transition">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5l2.5 7L15 12l-9.5 1.5z" /></svg>
          </button>
        </form>

        {pendiente && (
          <PedirCelular onCerrar={() => { setTexto(pendiente); setPendiente(null) }}
            onListo={(nuevo) => { setId(nuevo); const t = pendiente; setPendiente(null); enviar(nuevo, t) }} />
        )}
        {abierto && <Detalle s={abierto} onCerrar={() => setAbierto(null)} onConsultar={(s) => { setAbierto(null); mandar(`Quiero saber más de: ${s.nombre}`) }} />}
      </div>
    </div>
  )
}
