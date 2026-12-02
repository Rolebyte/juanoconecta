import { Helmet } from 'react-helmet-async'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WhatsAppButton from '../components/WhatsAppButton'
import { Eyebrow, GridGlow, Reveal, BtnPrimary, BtnGhost } from '../components/home/ui'
import { prensa, fechaLarga } from '../data/prensa'

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'JuanoConecta en los medios',
  url: 'https://juanoconecta.ar/prensa',
  inLanguage: 'es-AR',
  about: { '@id': 'https://juanoconecta.ar/#juan' },
  hasPart: prensa.map((n) => ({
    '@type': 'CreativeWork',
    name: `${n.titulo} · ${n.medio}`,
    datePublished: n.fecha,
    description: n.resumen,
    image: `https://juanoconecta.ar${n.imagen}`,
    publisher: { '@type': 'Organization', name: n.medio },
    mentions: { '@type': 'Person', name: 'Juan Gallino', jobTitle: 'Fundador de JuanoConecta' },
  })),
}

const MAIL_PRENSA = 'mailto:juanoconecta@gmail.com?subject=Consulta%20de%20prensa'

export default function Prensa() {
  return (
    <div className="bg-fondo text-crema min-h-screen">
      <Helmet>
        <title>En los medios · JuanoConecta</title>
        <meta name="description" content="Entrevistas y notas con Juan Gallino, fundador de JuanoConecta, sobre inteligencia artificial para negocios: La Empresa Podcast, Cadena 3 Rafaela y más." />
        <link rel="canonical" href="https://juanoconecta.ar/prensa" />
        <meta property="og:title" content="JuanoConecta en los medios" />
        <meta property="og:description" content="Entrevistas y notas con Juan Gallino sobre IA para negocios." />
        <meta property="og:image" content="https://juanoconecta.ar/img/prensa/la-empresa-podcast.webp" />
        <script type="application/ld+json">{JSON.stringify(SCHEMA)}</script>
      </Helmet>
      <Navbar />
      <main>
        <section className="relative pt-40 pb-16 px-6 overflow-hidden">
          <GridGlow />
          <div className="relative max-w-4xl mx-auto">
            <Reveal>
              <Eyebrow>En los medios</Eyebrow>
              <h1 className="text-4xl md:text-6xl font-bold mt-5 leading-[1.05] tracking-tight" style={{ textWrap: 'balance' }}>
                Hablamos de IA para negocios
              </h1>
              <p className="text-crema/65 text-lg leading-relaxed mt-6 max-w-2xl">
                Entrevistas y notas donde Juan Gallino, fundador de JuanoConecta, cuenta cómo pueden usar la inteligencia artificial los comercios y las pymes para que los vean, los encuentren y puedan responder rápido a sus clientes.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="px-6 pb-20">
          <div className="max-w-4xl mx-auto space-y-16">
            {prensa.map((n) => (
              <Reveal key={n.slug}>
                <article id={n.slug} className="scroll-mt-28 rounded-3xl border border-white/10 bg-[#0F1629] overflow-hidden">
                  <img src={n.imagen} alt={n.alt} width="1200" height="900" loading="lazy" className="w-full aspect-[4/3] md:aspect-[16/9] object-cover object-[center_30%]" />
                  <div className="p-7 md:p-10">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-teal border border-teal/40 rounded-full px-3 py-1">{n.formato}</span>
                      <time dateTime={n.fecha} className="text-sm text-crema/50">{fechaLarga(n.fecha)}</time>
                    </div>
                    <div className="text-crema/60 font-semibold mt-6">{n.medio}</div>
                    <h2 className="text-2xl md:text-4xl font-bold mt-1 leading-tight">{n.titulo}</h2>
                    <div className="space-y-4 mt-5 text-crema/75 text-lg leading-relaxed">
                      {n.texto.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
                    </div>
                    {n.link && (
                      <div className="mt-8"><BtnGhost href={n.link.href} external>{n.link.texto}</BtnGhost></div>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="px-6 pb-28">
          <Reveal className="max-w-4xl mx-auto rounded-3xl border border-acento/30 bg-acento/10 p-8 md:p-12">
            <h2 className="text-2xl md:text-3xl font-bold">¿Querés entrevistar a Juan?</h2>
            <p className="text-crema/70 text-lg leading-relaxed mt-4">
              Juan Gallino es el fundador de JuanoConecta. Ayuda a negocios que hacen todo solos a usar la IA, las redes y la web para que los vean, los encuentren y puedan responder rápido a sus clientes. Da capacitaciones de IA para emprendedores junto a municipios y cámaras.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <BtnPrimary href="https://wa.me/5493492383024?text=Hola%20Juan%2C%20te%20escribo%20por%20una%20nota%20de%20prensa" external>Escribir por WhatsApp</BtnPrimary>
              <BtnGhost href={MAIL_PRENSA}>juanoconecta@gmail.com</BtnGhost>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
