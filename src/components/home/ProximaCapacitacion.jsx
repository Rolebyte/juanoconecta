import { BtnPrimary, LinkTexto } from './ui'
import { CAPACITACIONES } from '../../data/capacitaciones'

// Estilo premium: foto grande de Juan dando la charla, título, la jornada destacada y fotos del grupo.
export default function ProximaCapacitacion() {
  const ahora = Date.now()
  const ordenadas = [...CAPACITACIONES].sort((a, b) => new Date(a.fin) - new Date(b.fin))
  const proximas = ordenadas.filter((c) => new Date(c.fin).getTime() >= ahora)
  const pasadas = ordenadas.filter((c) => new Date(c.fin).getTime() < ahora).reverse()
  // Destacada: la próxima que viene; si no hay ninguna, la última que se dio
  const destacada = proximas[0] || pasadas[0]
  if (!destacada) return null
  const pasada = !proximas.length
  const anteriores = pasadas.filter((c) => c !== destacada)
  const c = destacada

  return (
    <section id="capacitaciones" className="bg-[#121A30] py-24 md:py-32 px-4 scroll-mt-24">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-10 lg:gap-20 items-center">
        <img
          src="/img/capacitaciones/jornada-ccirr-1.webp"
          alt="Juan Gallino dando la capacitación Emprender con IA en el CCIRR"
          width="960" height="1200" loading="lazy"
          className="w-full max-w-md mx-auto lg:max-w-none h-auto rounded-md shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85)]"
        />
        <div>
          <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema leading-[1.05] tracking-[-0.03em]" style={{ textWrap: 'balance' }}>
            Capacitaciones de IA para emprendedores y comercios
          </h2>
          <p className="text-crema/60 text-[17px] leading-relaxed mt-5 max-w-xl">
            Las llevamos a tu localidad junto con municipios, comunas y cámaras. Jornadas prácticas, para salir usando la IA en el negocio ese mismo día.
          </p>
          <div className="border-t border-white/10 mt-9 pt-2">
            <p className="text-teal text-sm font-semibold mt-5">{pasada ? 'Ya lo hicimos' : 'Próxima jornada'}</p>
            <h3 className="text-acento text-3xl md:text-[2.4rem] font-extrabold tracking-tight leading-tight mt-2">{c.titulo}</h3>
            {/* Una jornada pasada se cuenta como experiencia, sin día ni horario que la hagan ver vieja. */}
            <p className="text-crema/60 leading-relaxed mt-3 max-w-xl">
              {pasada
                ? `Jornada práctica en el ${c.lugar.replace(/^SUM del /, '')}, dentro del ${c.contexto.split(' · ')[0].replace(/ \d{4}$/, '')}.`
                : `${c.dia}, de ${c.horario}. ${c.lugar}. ${c.contexto.split(' · ')[0]}.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-7 gap-y-4 items-center mt-9">
            <BtnPrimary href="/capacitaciones">Quiero una en mi localidad</BtnPrimary>
            <LinkTexto href="/curso-ia">Ver el curso de IA</LinkTexto>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid sm:grid-cols-2 gap-4 mt-14 md:mt-20">
        <img src="/img/capacitaciones/ccirr-grupo.webp" alt="Grupo de participantes de la jornada Emprender con IA" width="1600" height="1067" loading="lazy" className="w-full h-auto rounded-md" />
        <img src="/img/capacitaciones/ccirr-participantes.webp" alt="Participantes atentos durante la capacitación" width="1600" height="1067" loading="lazy" className="w-full h-auto rounded-md" />
      </div>

      {anteriores.length > 0 && (
        <div className="max-w-6xl mx-auto mt-16 border-t border-white/10 pt-8">
          <h3 className="text-xl font-bold text-crema">Capacitaciones anteriores</h3>
          <ul className="mt-4">
            {anteriores.map((a) => (
              <li key={a.slug} className="flex flex-wrap justify-between gap-x-6 py-3 border-b border-white/10">
                <span className="text-crema font-semibold">{a.titulo}</span>
                <span className="text-crema/50 text-sm">{a.fechaCorta}, {a.contexto.split(' · ').pop()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
