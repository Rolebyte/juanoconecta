const pasos = [
  { titulo: 'Diagnóstico', texto: 'Charlamos sobre tu negocio, revisamos tus redes, tu web y a tu competencia para entender desde dónde arrancamos.' },
  { titulo: 'Estrategia', texto: 'Definimos objetivos medibles, público, mensajes y canales. Te llevás un plan claro con prioridades.' },
  { titulo: 'Creación con IA', texto: 'Diseñamos, desarrollamos y producimos contenido apoyándonos en IA para entregar más rápido y con mejor calidad.' },
  { titulo: 'Medición y mejora', texto: 'Seguimos los números todos los meses y ajustamos lo que haga falta para que los resultados sigan creciendo.' },
]

// Estilo premium: los pasos en una línea de tiempo simple, sin números ni tarjetas.
export default function ProcesoNx() {
  return (
    <section id="proceso" className="py-24 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema leading-[1.05] tracking-[-0.03em] max-w-3xl" style={{ textWrap: 'balance' }}>
          Cómo trabajamos, de la idea a los resultados
        </h2>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10 mt-14">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="relative border-t-2 pt-6" style={{ borderColor: i === 0 ? '#3D7BFF' : 'rgba(234,240,255,0.15)' }}>
              <h3 className="text-xl md:text-2xl font-bold text-crema tracking-tight">{p.titulo}</h3>
              <p className="text-crema/55 leading-relaxed mt-3">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
