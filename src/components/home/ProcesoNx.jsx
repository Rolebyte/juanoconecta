import { useEffect, useRef, useState } from 'react'

const pasos = [
  { titulo: 'Diagnóstico', texto: 'Charlamos sobre tu negocio, revisamos tus redes, tu web y a tu competencia para entender desde dónde arrancamos.' },
  { titulo: 'Estrategia', texto: 'Definimos objetivos medibles, público, mensajes y canales. Te llevás un plan claro con prioridades.' },
  { titulo: 'Creación con IA', texto: 'Diseñamos, desarrollamos y producimos contenido apoyándonos en IA para entregar más rápido y con mejor calidad.' },
  { titulo: 'Medición y mejora', texto: 'Seguimos los números todos los meses y ajustamos lo que haga falta, con una meta clara que vemos juntos.' },
]

// Lavada 2027, "pinned scroll": en compu el título y la lista de pasos quedan fijos a la izquierda
// mientras a la derecha pasa cada paso; el que está en pantalla se marca en la lista.
// En celular es una lista común. Todo el texto está siempre en la página (nada aparece al bajar).
export default function ProcesoNx() {
  const [activo, setActivo] = useState(0)
  const refs = useRef([])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => { if (e.isIntersecting) setActivo(Number(e.target.dataset.i)) }),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    refs.current.forEach((el) => el && obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <section id="proceso" className="py-24 md:py-32 px-4">
      <div className="max-w-6xl mx-auto lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema leading-[1.05] tracking-[-0.03em] max-w-xl" style={{ textWrap: 'balance' }}>
            Cómo trabajamos, de la idea a los resultados
          </h2>
          <ol className="hidden lg:block mt-12 border-l border-white/10" aria-hidden="true">
            {pasos.map((p, i) => (
              <li key={p.titulo}
                className={`-ml-px border-l-2 pl-5 py-2.5 text-lg font-semibold transition-colors duration-500 motion-reduce:transition-none ${i === activo ? 'border-acento text-crema' : 'border-transparent text-crema/35'}`}>
                {p.titulo}
              </li>
            ))}
          </ol>
        </div>
        <ol className="mt-14 lg:mt-0 space-y-10 lg:space-y-0">
          {pasos.map((p, i) => (
            <li key={p.titulo} data-i={i} ref={(el) => (refs.current[i] = el)}
              className="border-t-2 pt-6 lg:min-h-[52vh] lg:flex lg:flex-col lg:justify-center lg:border-t lg:pt-0 transition-colors duration-500 motion-reduce:transition-none"
              style={{ borderColor: i === activo ? '#3D7BFF' : 'rgba(234,240,255,0.15)' }}>
              <h3 className="text-xl md:text-2xl lg:text-4xl font-bold text-crema tracking-tight">{p.titulo}</h3>
              <p className="text-crema/55 leading-relaxed mt-3 lg:mt-5 lg:text-xl max-w-lg">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
