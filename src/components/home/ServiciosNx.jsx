import { useState } from 'react'
import { Check } from './ui'

const WA_BASE = 'https://wa.me/5493492383024?text=Hola%20Juan%2C%20me%20interesa%20'

const servicios = [
  {
    n: '01',
    titulo: 'Que te encuentren',
    desc: 'Tu web lista en 10 días y tu perfil de Google completo, para aparecer cuando te buscan.',
    items: ['Web todo incluido: dominio, hosting, diseño y textos', 'Perfil de Empresa de Google completo', 'Botón de WhatsApp con clics contados', 'Tiendas online con Mercado Pago', 'Web apps a medida'],
    wa: 'que%20me%20encuentren%20en%20Google',
    planes: { texto: 'Web desde $450.000 y perfil de Google $34.900. Ver la web', href: '/pagina-web-para-comercios' },
  },
  {
    n: '02',
    titulo: 'Que ninguna consulta se pierda',
    desc: 'Un asistente de IA en tu WhatsApp que responde al momento, anota cada consulta y te avisa a quién volver a escribirle.',
    items: ['Respuesta en minutos, también fuera de horario', 'Planilla que se llena sola con cada consulta', 'Aviso para mandar el segundo mensaje', 'Armado con tus precios y tu forma de hablar'],
    wa: 'un%20asistente%20de%20IA%20para%20WhatsApp',
    planes: { texto: 'Cómo funciona el asistente', href: '/asistente-ia-whatsapp' },
  },
  {
    n: '03',
    titulo: 'Que te vean en redes',
    desc: 'Gestión de redes y anuncios en Meta con una meta clara cada mes, que vemos juntos en tus estadísticas.',
    items: ['Gestión de Instagram y Facebook', 'Contenido y diseño con tu marca', 'Campañas a mensajes en Meta Ads', 'Respuestas guardadas para Instagram y WhatsApp', 'Reporte de meta contra logrado'],
    wa: 'redes%20y%20publicidad',
    planes: { texto: 'Planes desde $146.000 por mes. Ver planes', href: '/redes-sociales-para-negocios-rafaela#precios-redes' },
  },
  {
    n: '04',
    titulo: 'Aprendé a usar IA',
    desc: 'Para que vos y tu equipo usen la IA en el día a día del negocio.',
    items: ['Curso de IA aplicada', 'Capacitaciones para comercios con municipios y cámaras', 'Automatizaciones de tareas', 'Contenido creado con IA'],
    wa: 'aprender%20a%20usar%20IA',
    planes: { texto: 'Capacitaciones para emprendedores de tu localidad', href: '/capacitaciones' },
  },
  {
    n: '05',
    titulo: 'Diseño y marca',
    desc: 'Una identidad visual coherente en cada lugar donde te ven tus clientes.',
    items: ['Identidad visual y logo', 'Manual de marca', 'Diseño para redes', 'Piezas gráficas y flyers', 'Presentaciones comerciales'],
    wa: 'dise%C3%B1o%20y%20marca',
  },
]

export default function ServiciosNx() {
  const [open, setOpen] = useState(-1)
  return (
    <section id="servicios" className="py-24 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-12">
          <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema leading-[1.05] tracking-[-0.03em] max-w-2xl" style={{ textWrap: 'balance' }}>
            Elegí qué querés resolver primero
          </h2>
          <p className="text-crema/55 leading-relaxed lg:max-w-sm">Cada servicio arranca con una meta clara. Podés tomar uno solo o combinarlos.</p>
        </div>
        <div className="border-t border-white/10">
          {servicios.map((s, i) => {
            const activo = open === i
            return (
              <div key={s.titulo} className="border-b border-white/10">
                <button type="button" onClick={() => setOpen(activo ? -1 : i)} aria-expanded={activo}
                  className="group w-full grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] gap-3 md:gap-10 items-baseline py-7 md:py-8 text-left">
                  <span className={`text-2xl md:text-[1.9rem] font-bold tracking-tight leading-tight transition-colors ${activo ? 'text-teal' : 'text-crema group-hover:text-teal'}`}>{s.titulo}</span>
                  <span className="text-crema/55 leading-relaxed">{s.desc}</span>
                  <span className="text-sm font-semibold text-crema/70 whitespace-nowrap">{activo ? 'Cerrar' : 'Qué incluye'}</span>
                </button>
                <div className={`grid transition-all duration-500 ease-out ${activo ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] gap-6 md:gap-10 pb-9">
                      <div className="hidden md:block" />
                      <div>
                        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
                          {s.items.map((it) => (
                            <li key={it} className="flex gap-3 text-crema/80"><Check />{it}</li>
                          ))}
                        </ul>
                        {s.planes && (
                          <a href={s.planes.href} tabIndex={activo ? 0 : -1} className="mt-6 inline-block text-sm font-semibold text-teal underline underline-offset-4 decoration-teal/40 hover:decoration-teal">
                            {s.planes.texto}
                          </a>
                        )}
                      </div>
                      <a href={WA_BASE + s.wa} target="_blank" rel="noopener noreferrer" tabIndex={activo ? 0 : -1}
                        className="self-end inline-flex items-center justify-center min-h-[44px] rounded-full bg-crema text-fondo font-semibold px-6 hover:bg-teal transition-colors whitespace-nowrap">
                        Consultar por WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
