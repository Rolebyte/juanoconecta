import { WA } from './ui'

// Inicio premium (15/12/2026): una palabra enorme de lado a lado, Juan al centro con luz de estudio,
// datos chicos en las esquinas y un solo movimiento (la foto sube suave al cargar).
const esquinas = [
  ['Webs en 10 días', 'con dominio, Google y WhatsApp'],
  ['Perfil de Google', 'completo desde $34.900'],
  ['Argentina, Brasil e Italia', 'negocios que ya trabajan con nosotros'],
  ['Una meta por mes', 'que vemos juntos en tus números'],
]

function Dato({ d, className = '' }) {
  return (
    <div className={`text-[13px] leading-snug text-crema/60 max-w-[200px] ${className}`}>
      <span className="block text-crema text-[15px] font-semibold">{d[0]}</span>
      {d[1]}
    </div>
  )
}

export default function HeroNx() {
  return (
    <section id="hero" className="relative isolate overflow-hidden pt-28 md:pt-32 pb-14 px-4">
      <p
        aria-hidden="true"
        className="absolute inset-x-0 top-[13%] md:top-[15%] -z-20 text-center font-black text-acento leading-[0.82] tracking-[-0.055em] select-none"
        style={{ fontSize: 'clamp(60px, 19.6vw, 420px)' }}
      >
        CONECTA
      </p>
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[10%] -z-10 h-[80%] w-[min(900px,100vw)] -translate-x-1/2"
        style={{ background: 'radial-gradient(closest-side, rgba(61,123,255,0.28), transparent)' }}
      />

      <Dato d={esquinas[0]} className="hidden md:block absolute left-[4vw] top-[56%]" />
      <Dato d={esquinas[1]} className="hidden md:block absolute right-[4vw] top-[56%] text-right" />
      <Dato d={esquinas[2]} className="hidden lg:block absolute left-[4vw] bottom-14" />
      <Dato d={esquinas[3]} className="hidden lg:block absolute right-[4vw] bottom-14 text-right" />

      <div className="relative mx-auto w-[min(400px,64vw)] md:w-[min(430px,46svh)] mt-8 md:mt-16">
        <img
          src="/img/juan/juan-estudio.webp"
          alt="Juan Gallino, fundador de JuanoConecta"
          width="720"
          height="900"
          fetchpriority="high"
          className="hero-foto block w-full h-auto"
          style={{
            maskImage: 'radial-gradient(ellipse 50% 52% at 50% 44%, #000 58%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 50% 52% at 50% 44%, #000 58%, transparent 100%)',
          }}
        />
      </div>

      <div className="relative max-w-3xl mx-auto text-center -mt-10">
        <h1 className="text-[2.15rem] leading-[1.05] sm:text-5xl md:text-[3.6rem] font-extrabold text-crema tracking-[-0.03em]" style={{ textWrap: 'balance' }}>
          IA para comercios que hacen todo solos
        </h1>
        <p className="text-crema/65 text-[17px] leading-relaxed max-w-xl mx-auto mt-5">
          Hacemos que te encuentren en Google y que ninguna consulta se quede sin respuesta. Webs, redes y asistentes de IA para negocios de cualquier ciudad.
        </p>
        <div className="flex flex-wrap gap-x-7 gap-y-4 justify-center items-center mt-8">
          <a href={WA} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center justify-center min-h-[48px] bg-acento hover:bg-acento-dark text-white font-semibold text-[15px] px-7 rounded-full transition-colors">
            Escribime por WhatsApp
          </a>
          <a href="#servicios" className="font-semibold text-[15px] underline underline-offset-[6px] decoration-white/30 hover:decoration-crema">
            Ver servicios
          </a>
        </div>
      </div>

      <div className="md:hidden flex justify-between gap-4 mt-9">
        <Dato d={esquinas[0]} />
        <Dato d={esquinas[1]} className="text-right" />
      </div>
    </section>
  )
}
