import { LinkTexto } from './ui'

const casos = [
  {
    rubro: 'Tienda online',
    nombre: 'Tatitos Pañalera',
    titulo: 'Tienda online y SEO local',
    problema: 'Necesitaba vender online y hacerse conocida fuera del local.',
    solucion: 'Tienda online con catálogo, carrito y Mercado Pago, SEO local para búsquedas como "pañalera online Rafaela", contenido diario y Meta Ads segmentados por zona.',
    link: 'https://tatitos.com.ar',
  },
  {
    rubro: 'Salud',
    nombre: 'Alarcón Ecografías',
    titulo: 'Imagen profesional desde cero',
    problema: 'No tenía ninguna presencia digital.',
    solucion: 'Identidad visual y perfiles en redes, estrategia y contenido profesional. Consultas orgánicas semanales desde el tercer mes.',
  },
  {
    rubro: 'Estudio de tatuajes',
    nombre: 'Pura Vida Tatuajes',
    titulo: 'Turnos por Instagram desde el primer mes',
    problema: 'Las redes no se convertían en clientes.',
    solucion: 'Estrategia de contenido orientada a consultas, respuesta y seguimiento por Instagram, alcance orgánico en crecimiento sostenido.',
  },
  {
    rubro: 'Gastronomía',
    nombre: 'Doménico Pastas',
    titulo: 'Consultoría y anuncios que se entienden',
    problema: 'Invertía en anuncios de Meta sin saber bien qué le daban.',
    solucion: 'Consultoría 1 a 1 en su cocina, una segunda mirada a sus anuncios y la campaña de diciembre de su box de bondiola, con reel y guion para responder por WhatsApp.',
  },
  {
    rubro: 'Juguetería didáctica, San Jerónimo Norte',
    nombre: 'Un ratito más',
    titulo: 'Ventas fuera del pueblo',
    problema: 'Vende a todo el país desde un pueblo, pero las redes no la ayudaban a llegar más lejos.',
    solucion: 'Diagnóstico de Instagram y un calendario de contenido por mes. Al mes y medio volvió a vender fuera de San Jerónimo.',
    link: 'https://www.instagram.com/unratitomasdidacticos/',
    linkTexto: 'Ver su Instagram',
  },
  {
    rubro: 'Feria de emprendedores, Bella Italia',
    nombre: 'Feria Ruta 70',
    titulo: 'Web y sistema para organizar la feria',
    problema: 'Más de 40 puestos, inscripciones y pagos manejados a mano.',
    solucion: 'Web con inscripción online y un panel para manejar feriantes, plano de stands, pagos y avisos.',
    link: 'https://www.instagram.com/feriaruta70/',
    linkTexto: 'Ver su Instagram',
  },
]

// Estilo premium: cada caso es una fila con el nombre grande, sin tarjetas ni números.
export default function CasosNx() {
  return (
    <section id="resultados" className="py-24 md:py-32 px-4 scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema leading-[1.05] tracking-[-0.03em] max-w-3xl" style={{ textWrap: 'balance' }}>
          Resultados reales
        </h2>
        <div className="mt-12 border-t border-white/10">
          {casos.map((c) => (
            <article key={c.nombre} className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 md:gap-12 py-9 border-b border-white/10">
              <div>
                <p className="text-crema/50 text-sm">{c.rubro}</p>
                <h3 className="text-3xl md:text-[2.6rem] font-extrabold text-crema tracking-[-0.03em] leading-[1.05] mt-1">{c.nombre}</h3>
                <p className="text-acento font-semibold text-lg mt-2">{c.titulo}</p>
              </div>
              <div className="text-crema/70 leading-relaxed">
                <p><span className="text-crema font-semibold">El desafío: </span>{c.problema}</p>
                <p className="mt-3"><span className="text-crema font-semibold">Qué hicimos: </span>{c.solucion}</p>
                {c.link && <LinkTexto href={c.link} external className="inline-block mt-5">{c.linkTexto || 'Ver el sitio'}</LinkTexto>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
