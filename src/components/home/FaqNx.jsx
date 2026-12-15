import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BtnPrimary, WA } from './ui'

export const faqs = [
  ['¿Qué servicios ofrecen?', 'Te ayudamos con lo que hoy le falta a tu negocio: que te encuentren (web y perfil de Google), que ninguna consulta se pierda (asistente de IA para WhatsApp), que te vean en redes (gestión y Meta Ads), aprender a usar IA (curso y capacitaciones) y diseño de marca. Podés tomar un servicio solo o combinarlos.'],
  ['¿Cómo sé qué servicio necesita mi negocio?', 'Escribinos por WhatsApp y te orientamos gratis. Miramos dónde está hoy tu negocio y te recomendamos por dónde empezar.'],
  ['¿Necesito saber programar para tener una web app?', 'No. Nosotros diseñamos y desarrollamos la aplicación, y te enseñamos a usarla. Si querés aprender a hacerlo vos, el curso de IA incluye un módulo para crear tu propia web.'],
  ['¿Cuándo empieza el curso de IA?', 'Estamos armando la próxima edición. Sumate a la lista de espera y te avisamos primero cuando abran las inscripciones.'],
  ['¿Trabajan solo con negocios de Rafaela?', 'No. Estamos en Rafaela y trabajamos con marcas de toda Argentina, de Brasil y de Italia. La mayoría de los servicios se hacen 100% online, así que podemos trabajar con vos estés donde estés.'],
]

function Item({ q, a, abierto, onClick }) {
  return (
    <div className="border-b border-white/10">
      <button onClick={onClick} aria-expanded={abierto} className="w-full flex items-center justify-between gap-6 text-left py-6">
        <span className={`text-lg font-semibold transition-colors ${abierto ? 'text-teal' : 'text-crema'}`}>{q}</span>
        <span className="flex-shrink-0 text-2xl leading-none text-crema/60" aria-hidden="true">{abierto ? '\u2212' : '+'}</span>
      </button>
      <AnimatePresence initial={false}>
        {abierto && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
            <p className="pb-6 text-crema/60 leading-relaxed max-w-2xl">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FaqNx() {
  const [abierto, setAbierto] = useState(0)
  return (
    <section id="faq" className="py-24 md:py-32 px-4">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-12 lg:gap-20">
        <div>
          <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema leading-[1.05] tracking-[-0.03em]">Lo que más nos preguntan</h2>
          <p className="text-crema/60 text-[17px] leading-relaxed mt-5">¿Te quedó alguna duda? Escribinos y te respondemos en el día.</p>
          <div className="mt-8"><BtnPrimary href={WA} external>Hacer una consulta</BtnPrimary></div>
        </div>
        <div className="border-t border-white/10">
          {faqs.map(([q, a], i) => (
            <Item key={q} q={q} a={a} abierto={abierto === i} onClick={() => setAbierto(abierto === i ? -1 : i)} />
          ))}
        </div>
      </div>
    </section>
  )
}
