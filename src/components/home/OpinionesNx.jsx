import { useEffect, useState } from 'react'
import { SectionTitle } from './ui'
import { nombreServicio } from '../../data/opiniones'

// Opiniones que dejan los clientes en /opinion. Se cargan al abrir la página (api/encuesta.js?tipo=opinion)
// y la sección no aparece mientras no haya ninguna. Desde /admin se pueden ocultar.
// En las páginas de servicio se filtran por servicio (solo / excepto), con el título que corresponda.
const mes = (iso) => new Date(iso).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })

function Estrellas({ n, className = 'w-4 h-4' }) {
  return (
    <span className="flex gap-0.5" aria-label={`${n} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 24 24" className={`${className} ${i <= n ? 'text-amber-400' : 'text-white/15'}`} fill="currentColor" aria-hidden="true">
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
        </svg>
      ))}
    </span>
  )
}

export default function OpinionesNx({
  solo, excepto, className = 'pt-28 pb-8 px-6',
  eyebrow = '', title = 'No lo decimos nosotros, lo dicen ellos',
  sub = 'Opiniones de negocios que trabajaron con JuanoConecta, escritas por ellos mismos.',
}) {
  const [lista, setLista] = useState([])
  const [todas, setTodas] = useState(false)

  useEffect(() => {
    fetch('/api/encuesta?tipo=opinion').then((r) => (r.ok ? r.json() : [])).then((d) => {
      const todas = Array.isArray(d) ? d : []
      setLista(todas.filter((o) => (!solo || solo.includes(o.servicio)) && !(excepto || []).includes(o.servicio)))
    }).catch(() => {})
  }, [])

  if (!lista.length) return null
  const promedio = lista.reduce((a, o) => a + o.estrellas, 0) / lista.length
  const visibles = todas ? lista : lista.slice(0, 6)

  return (
    <section id="opiniones" className={`${className} scroll-mt-24`}>
      <div className="max-w-7xl mx-auto">
        <SectionTitle eyebrow={eyebrow} title={title} sub={sub} />
        <div className="flex flex-wrap items-center gap-4 -mt-6 mb-10">
          <Estrellas n={Math.round(promedio)} className="w-6 h-6" />
          <span className="text-crema font-bold text-xl">{promedio.toFixed(1).replace('.', ',')}</span>
          <span className="text-crema/50">{lista.length === 1 ? '1 opinión' : `${lista.length} opiniones`}</span>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 border-t border-white/10">
          {visibles.map((o) => (
            <figure key={o.id} className="py-8 border-b border-white/10 flex flex-col">
              <Estrellas n={o.estrellas} />
              <blockquote className="text-crema/85 text-[17px] mt-4 leading-relaxed flex-1">“{o.texto}”</blockquote>
              <figcaption className="mt-5">
                <div className="font-semibold text-crema">{o.nombre}</div>
                <div className="text-sm text-crema/50">{[o.negocio, nombreServicio(o.servicio), mes(o.created_at)].filter(Boolean).join(', ')}</div>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
          {lista.length > 6 && (
            <button type="button" onClick={() => setTodas((v) => !v)} className="text-sm font-semibold text-acento hover:text-crema transition-colors">
              {todas ? 'Ver menos' : `Ver las ${lista.length} opiniones`}
            </button>
          )}
          <a href="/opinion" className="text-sm font-semibold text-crema/70 underline underline-offset-4 decoration-white/30 hover:decoration-crema">¿Trabajaste con nosotros? Dejá tu opinión</a>
        </div>
      </div>
    </section>
  )
}
