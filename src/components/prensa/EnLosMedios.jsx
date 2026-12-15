import { SectionTitle } from '../home/ui'
import { prensa, fechaLarga } from '../../data/prensa'

// Apariciones en medios, estilo premium: foto grande, medio y fecha en una línea chica, título y link.
// En la home muestra las últimas y un link a /prensa.
export default function EnLosMedios({ limite, conLinkPrensa = false, className = 'py-24 md:py-32 px-4', titulo = true }) {
  const lista = limite ? prensa.slice(0, limite) : prensa
  return (
    <section id="prensa" className={`${className} scroll-mt-24`}>
      <div className="max-w-6xl mx-auto">
        {titulo && (
          <SectionTitle
            title="En los medios"
            sub="Entrevistas y notas donde Juan Gallino cuenta cómo pueden usar la inteligencia artificial los comercios y las pymes."
          />
        )}
        <div className="grid md:grid-cols-2 gap-x-12 gap-y-16">
          {lista.map((n) => (
            <article key={n.slug} className="flex flex-col">
              <a href={`/prensa#${n.slug}`} className="block overflow-hidden rounded-md shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
                <img src={n.imagen} alt={n.alt} width="1200" height="900" loading="lazy" className="w-full aspect-[4/3] object-cover" />
              </a>
              <p className="text-teal text-sm font-semibold mt-6">{n.medio}, {fechaLarga(n.fecha)}</p>
              <h3 className="text-crema text-2xl md:text-[2rem] font-extrabold tracking-[-0.02em] leading-[1.1] mt-2">{n.titulo}</h3>
              <p className="text-crema/60 mt-3 leading-relaxed max-w-xl flex-1">{n.resumen}</p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                <a href={`/prensa#${n.slug}`} className="font-semibold text-[15px] underline underline-offset-[6px] decoration-white/30 hover:decoration-crema">Leer la nota</a>
                {n.link && (
                  <a href={n.link.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-[15px] underline underline-offset-[6px] decoration-white/30 hover:decoration-crema">
                    {n.link.texto}
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
        {conLinkPrensa && (
          <div className="mt-12 border-t border-white/10 pt-6">
            <a href="/prensa" className="text-sm font-semibold text-crema/70 underline underline-offset-4 decoration-white/30 hover:decoration-crema">Ver todas las notas</a>
          </div>
        )}
      </div>
    </section>
  )
}
