import { BtnPrimary } from './ui'

const puntos = [
  ['Estrategias con resultados', 'Medimos ventas, consultas y alcance, no solo likes.'],
  ['IA en cada proceso', 'Usamos inteligencia artificial para crear más rápido y con más precisión.'],
  ['Todo en un mismo lugar', 'Web, diseño, redes y publicidad con una sola estrategia.'],
  ['Clientes en varios países', 'Argentina, Brasil e Italia, online o en persona.'],
]

// Estilo premium: foto grande sin adornos, texto y una lista con líneas finas.
export default function SobreNx() {
  return (
    <section id="sobre-mi" className="py-24 md:py-32 px-4 scroll-mt-24">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-12 lg:gap-20 items-center">
        <img
          src="/img/juan/juan-sobre.webp"
          alt="Juan Gallino, fundador de JuanoConecta"
          loading="lazy"
          className="order-2 lg:order-1 w-full aspect-[5/4] object-cover object-[center_6%] rounded-md shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85)]"
        />
        <div className="order-1 lg:order-2">
          <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema leading-[1.05] tracking-[-0.03em]" style={{ textWrap: 'balance' }}>
            Detrás de JuanoConecta hay una persona
          </h2>
          <p className="text-crema/60 text-[17px] leading-relaxed mt-6">
            JuanoConecta es el estudio de comunicación digital e inteligencia artificial de Juan Gallino. Acompañamos a emprendedores y empresas a tener una presencia online profesional que genere resultados.
          </p>
          <ul className="mt-9 border-t border-white/10">
            {puntos.map(([t, d]) => (
              <li key={t} className="py-4 border-b border-white/10 grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-1 sm:gap-6">
                <span className="text-crema font-semibold">{t}</span>
                <span className="text-crema/55">{d}</span>
              </li>
            ))}
          </ul>
          <div className="mt-9"><BtnPrimary href="/sobre-juanoconecta">Conocé más sobre nosotros</BtnPrimary></div>
        </div>
      </div>
    </section>
  )
}
