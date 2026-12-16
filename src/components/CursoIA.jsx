import { CURSO } from '../data/curso'

// Estilo premium: título grande a la izquierda y los módulos como filas con línea fina, sin números ni tarjetas.
export default function CursoIA() {
  return (
    <section id="curso-ia" className="py-24 md:py-32 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-12 lg:gap-20 items-start">
        <div>
          <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema leading-[1.05] tracking-[-0.03em]" style={{ textWrap: 'balance' }}>
            La IA ya está en tu trabajo. Aprendé a usarla a tu favor.
          </h2>
          <p className="text-crema/60 text-[17px] leading-relaxed mt-6 max-w-xl">{CURSO.bajada}</p>
          <div className="flex flex-wrap gap-x-7 gap-y-4 items-center mt-9">
            <a href="/curso-ia" className="inline-flex items-center justify-center min-h-[48px] px-7 rounded-full font-semibold text-[15px] bg-acento hover:bg-acento-dark text-white transition-colors">
              Ver el temario
            </a>
            <a href="/curso-ia#anotarme" className="font-semibold text-[15px] underline underline-offset-[6px] decoration-white/30 hover:decoration-crema">
              Sumarme a la lista de espera
            </a>
          </div>
          <p className="text-crema/45 text-sm mt-6">{CURSO.estado}</p>
        </div>

        <ul className="border-t border-white/10">
          {CURSO.modulos.map((m) => (
            <li key={m.titulo} className="py-5 border-b border-white/10">
              <h3 className="text-crema font-bold text-lg">{m.titulo}</h3>
              <p className="text-crema/55 leading-relaxed mt-1">{m.detalle}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
