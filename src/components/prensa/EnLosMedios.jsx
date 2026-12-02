import { SectionTitle, Reveal, GlowCard } from '../home/ui'
import { prensa, fechaLarga } from '../../data/prensa'

// Tarjetas de apariciones en medios. En la home muestra las últimas y un link a /prensa.
export default function EnLosMedios({ limite, conLinkPrensa = false, className = 'pt-28 pb-8 px-6', titulo = true }) {
  const lista = limite ? prensa.slice(0, limite) : prensa
  return (
    <section id="prensa" className={`${className} scroll-mt-24`}>
      <div className="max-w-7xl mx-auto">
        {titulo && (
          <SectionTitle
            eyebrow="En los medios"
            title="Hablamos de IA para negocios"
            sub="Entrevistas y notas donde Juan Gallino, fundador de JuanoConecta, cuenta cómo pueden usar la inteligencia artificial los comercios y las pymes."
          />
        )}
        <div className="grid md:grid-cols-2 gap-6">
          {lista.map((n, i) => (
            <Reveal key={n.slug} delay={(i % 2) * 0.1} className="h-full">
              <GlowCard className="h-full" inner="overflow-hidden flex flex-col">
                <a href={`/prensa#${n.slug}`} className="block aspect-[4/3] overflow-hidden bg-[#121A30]">
                  <img src={n.imagen} alt={n.alt} width="1200" height="900" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </a>
                <div className="p-7 flex flex-col flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-teal border border-teal/40 rounded-full px-3 py-1">{n.formato}</span>
                    <span className="text-sm text-crema/50">{fechaLarga(n.fecha)}</span>
                  </div>
                  <div className="text-crema/60 text-sm font-semibold mt-5">{n.medio}</div>
                  <h3 className="text-crema text-xl md:text-2xl font-bold mt-1 leading-snug">{n.titulo}</h3>
                  <p className="text-crema/65 mt-3 leading-relaxed flex-1">{n.resumen}</p>
                  {n.link && (
                    <a href={n.link.href} target="_blank" rel="noopener noreferrer" className="mt-6 text-sm font-semibold text-acento hover:text-crema transition-colors">
                      {n.link.texto} →
                    </a>
                  )}
                </div>
              </GlowCard>
            </Reveal>
          ))}
        </div>
        {conLinkPrensa && (
          <div className="mt-8">
            <a href="/prensa" className="text-sm font-semibold text-crema/60 hover:text-crema transition-colors">Ver todas las notas →</a>
          </div>
        )}
      </div>
    </section>
  )
}
