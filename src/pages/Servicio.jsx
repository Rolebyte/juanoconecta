import { Helmet } from 'react-helmet-async'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WhatsAppButton from '../components/WhatsAppButton'
import OpinionesNx from '../components/home/OpinionesNx'
import { Eyebrow, GridGlow, SectionTitle, BtnPrimary, BtnGhost, Check, Reveal } from '../components/home/ui'
import { SERVICIOS_SEO } from '../data/serviciosSeo'

// Página por servicio para Google (web para comercios, asistente de WhatsApp, perfil de Google).
// El contenido sale de src/data/serviciosSeo.js. Los clics a WhatsApp quedan en /admin con la página y el botón.
const WA = (texto) => 'https://wa.me/5493492383024?text=' + encodeURIComponent(texto)

const OTROS = [
  ['pagina-web-para-comercios', 'Página web para tu comercio'],
  ['asistente-ia-whatsapp', 'Asistente de IA para WhatsApp'],
  ['perfil-de-google-para-negocios', 'Perfil de Empresa de Google'],
]

function armarSchema(slug, s, url) {
  const ofertas = s.planes.filter((p) => p.precioNumero).map((p) => ({
    '@type': 'Offer', name: p.nombre, price: p.precioNumero, priceCurrency: 'ARS',
    availability: 'https://schema.org/InStock', seller: { '@id': 'https://juanoconecta.ar/#negocio' },
  }))
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#servicio`,
        name: s.nombreServicio,
        serviceType: s.tipoServicio,
        description: s.descripcion,
        url,
        provider: { '@id': 'https://juanoconecta.ar/#negocio' },
        areaServed: { '@type': 'Country', name: 'Argentina' },
        audience: { '@type': 'BusinessAudience', name: 'Comercios, emprendedores y pymes' },
        ...(ofertas.length ? { offers: ofertas } : {}),
      },
      {
        '@type': 'FAQPage',
        mainEntity: s.preguntas.map((p) => ({ '@type': 'Question', name: p.q, acceptedAnswer: { '@type': 'Answer', text: p.a } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://juanoconecta.ar/' },
          { '@type': 'ListItem', position: 2, name: s.eyebrow, item: url },
        ],
      },
    ],
  }
}

function Plan({ p, waTexto }) {
  const externo = !p.link
  return (
    <div className={`relative h-full rounded-3xl p-px ${p.destacado ? 'bg-gradient-to-br from-acento via-teal/50 to-white/5' : 'bg-gradient-to-br from-white/15 via-white/5 to-white/0'}`}>
      <div className="h-full rounded-[calc(1.5rem-1px)] bg-[#0F1629] p-7 flex flex-col">
        <h3 className="text-2xl font-bold text-crema">{p.nombre}</h3>
        <p className="text-crema/55 mt-1">{p.para}</p>
        <div className="mt-6">
          <div className="text-4xl font-bold text-crema tracking-tight tabular-nums">{p.precio}</div>
          <p className="text-crema/45 text-sm mt-1">{p.detalle}</p>
        </div>
        <ul className="mt-6 grid gap-3 content-start flex-1">
          {p.incluye.map((it) => (
            <li key={it} className="flex gap-3 items-start text-crema/70 text-[15px] leading-relaxed"><Check />{it}</li>
          ))}
        </ul>
        <p className="text-crema/45 text-sm mt-5">{p.nota}</p>
        <a href={externo ? WA(`Hola Juan, me interesa: ${p.nombre}.`) : p.link}
          {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})} aria-label={p.cta}
          className={`mt-6 py-3.5 rounded-full text-sm font-semibold text-center transition-colors duration-300 ${p.destacado ? 'bg-acento hover:bg-acento-dark text-white' : 'border border-white/15 hover:border-teal/60 text-crema'}`}>
          {p.cta}
        </a>
      </div>
    </div>
  )
}

export default function Servicio({ slug }) {
  const s = SERVICIOS_SEO[slug]
  const url = `https://juanoconecta.ar/${slug}`
  const waGeneral = WA(s.waTexto)
  const columnas = s.planes.length === 1 ? 'max-w-xl mx-auto' : s.planes.length === 2 ? 'grid md:grid-cols-2 gap-5' : 'grid lg:grid-cols-3 gap-5'

  return (
    <div className="bg-fondo text-crema min-h-screen">
      <Helmet>
        <title>{s.titulo}</title>
        <meta name="description" content={s.descripcion} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={s.titulo} />
        <meta property="og:description" content={s.descripcion} />
        <meta property="og:url" content={url} />
        <script type="application/ld+json">{JSON.stringify(armarSchema(slug, s, url))}</script>
      </Helmet>

      <Navbar />

      <section className="pt-40 pb-24 px-6 relative overflow-hidden">
        <GridGlow />
        <div className="relative max-w-4xl mx-auto text-center">
          <Eyebrow>{s.eyebrow}</Eyebrow>
          <h1 className="text-4xl md:text-6xl font-bold leading-[1.05] tracking-tight mt-6 mb-6" style={{ textWrap: 'balance' }}>{s.h1}</h1>
          <p className="text-crema/70 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto mb-10">{s.intro}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <BtnPrimary href="#planes">Ver qué incluye</BtnPrimary>
            <BtnGhost href={waGeneral} external>Consultar por WhatsApp</BtnGhost>
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-[#080C18]">
        <div className="max-w-6xl mx-auto">
          <SectionTitle eyebrow="Te suena" title="Lo que pasa hoy en muchos comercios" />
          <div className="grid md:grid-cols-3 gap-5">
            {s.problemas.map((p, i) => (
              <Reveal key={p.titulo} delay={i * 0.08} className="rounded-3xl border border-white/10 bg-[#0F1629] p-7">
                <h3 className="text-lg font-bold text-crema">{p.titulo}</h3>
                <p className="text-crema/55 leading-relaxed mt-2 text-[15px]">{p.texto}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-start">
          <SectionTitle eyebrow="Qué hago" title={s.queHago.titulo} />
          <Reveal className="grid gap-5 text-crema/70 text-lg leading-relaxed">
            {s.queHago.parrafos.map((t) => <p key={t}>{t}</p>)}
          </Reveal>
        </div>
      </section>

      <section id="planes" className="py-24 px-6 scroll-mt-24 bg-[#080C18]">
        <div className="max-w-6xl mx-auto">
          <SectionTitle eyebrow="Qué incluye" title="Precio claro, sin letra chica" />
          <div className={`${columnas} items-stretch`}>
            {s.planes.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.08} className="h-full"><Plan p={p} waTexto={s.waTexto} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <SectionTitle eyebrow="Cómo trabajamos" title="Del primer mensaje a tenerlo funcionando" />
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {s.pasos.map((p, i) => (
              <Reveal as="li" key={p.titulo} delay={i * 0.08} className="rounded-3xl border border-white/10 bg-[#0F1629] p-7">
                <span className="font-bold text-sm tabular-nums text-teal">Paso {i + 1}</span>
                <h3 className="text-lg font-bold text-crema mt-3">{p.titulo}</h3>
                <p className="text-crema/55 leading-relaxed mt-2 text-[15px]">{p.texto}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <OpinionesNx className="py-24 px-6 bg-[#080C18]" />

      <section id="preguntas" className="py-24 px-6 scroll-mt-24">
        <div className="max-w-3xl mx-auto">
          <SectionTitle center eyebrow="Preguntas frecuentes" title="Lo que más me preguntan" />
          <div className="grid gap-3">
            {s.preguntas.map((p) => (
              <details key={p.q} className="group rounded-2xl border border-white/10 bg-[#0F1629] px-6 py-5">
                <summary className="cursor-pointer list-none flex justify-between items-center gap-4 font-semibold text-crema">
                  {p.q}<span className="text-acento text-xl transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="text-crema/60 leading-relaxed mt-3">{p.a}</p>
              </details>
            ))}
          </div>
          <nav aria-label="Otros servicios" className="mt-12 flex flex-wrap gap-3 justify-center">
            {OTROS.filter(([o]) => o !== slug).map(([o, nombre]) => (
              <a key={o} href={`/${o}`} className="text-sm font-semibold text-crema/70 hover:text-white border border-white/10 hover:border-teal/50 rounded-full px-4 py-2 transition-colors">{nombre} →</a>
            ))}
          </nav>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="relative max-w-6xl mx-auto overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-[#14244A] via-[#121A30] to-[#0B1020] px-6 py-16 md:px-16 md:py-20 text-center">
          <GridGlow />
          <div className="relative">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight max-w-3xl mx-auto" style={{ textWrap: 'balance' }}>{s.cierre.titulo}</h2>
            <p className="text-crema/65 text-lg max-w-xl mx-auto mt-5 mb-10">{s.cierre.texto}</p>
            <BtnPrimary href={waGeneral} external>Escribir por WhatsApp</BtnPrimary>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton texto={s.waTexto} />
    </div>
  )
}
