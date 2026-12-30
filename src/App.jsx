import { Suspense, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, useLocation, matchPath } from 'react-router-dom'
import { pixel } from './pixel'
import { paginaDiferida } from './lib/paginaDiferida'
import { Helmet } from 'react-helmet-async'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Contacto from './components/Contacto'
import PopupLeadMagnet from './components/PopupLeadMagnet'
import WhatsAppButton from './components/WhatsAppButton'
import Portfolio from './components/Portfolio'
import CursoIA from './components/CursoIA'
const CursoIAPage = paginaDiferida(() => import('./pages/CursoIA'))
const Recursos = paginaDiferida(() => import('./pages/Recursos'))
const CapacitacionesInstituciones = paginaDiferida(() => import('./pages/CapacitacionesInstituciones'))
const Material = paginaDiferida(() => import('./pages/Material'))
import PromoBanda from './components/PromoBanda'
import HeroNx from './components/home/HeroNx'
import MarqueeClientes from './components/home/MarqueeClientes'
import SobreNx from './components/home/SobreNx'
import ServiciosNx from './components/home/ServiciosNx'
import CasosNx from './components/home/CasosNx'
import FaqNx, { faqs } from './components/home/FaqNx'
import ProcesoNx from './components/home/ProcesoNx'
import ProximaCapacitacion from './components/home/ProximaCapacitacion'
const CommunityManagerRafaela = paginaDiferida(() => import('./pages/CommunityManagerRafaela'))
const RedesSocialesNegociosRafaela = paginaDiferida(() => import('./pages/RedesSocialesNegociosRafaela'))
const PublicidadInstagramRafaela = paginaDiferida(() => import('./pages/PublicidadInstagramRafaela'))
const MarketingDigitalRafaela = paginaDiferida(() => import('./pages/MarketingDigitalRafaela'))
const SobreJuanoConecta = paginaDiferida(() => import('./pages/SobreJuanoConecta'))
const Opinion = paginaDiferida(() => import('./pages/Opinion'))
const WebAlojamientosCordoba = paginaDiferida(() => import('./pages/WebAlojamientosCordoba'))
const RegionRafaela = paginaDiferida(() => import('./pages/RegionRafaela'))
const Mexico = paginaDiferida(() => import('./pages/Mexico'))
import OpinionesNx from './components/home/OpinionesNx'
const Privacidad = paginaDiferida(() => import('./pages/Privacidad'))
const Adviento = paginaDiferida(() => import('./pages/Adviento'))
const Prensa = paginaDiferida(() => import('./pages/Prensa'))
const Noel = paginaDiferida(() => import('./pages/Noel'))
const Servicio = paginaDiferida(() => import('./pages/Servicio'))
const ChatJuanoConecta = paginaDiferida(() => import('./pages/ChatJuanoConecta'))
import EnLosMedios from './components/prensa/EnLosMedios'

// Al llegar a cualquier página con /ruta#seccion, el navegador intenta saltar antes de que
// React dibuje el contenido. Saltamos nosotros y repetimos mientras cargan imágenes y animaciones.
function IrASeccion() {
  useEffect(() => {
    const hash = window.location.hash
    if (!hash) return
    const ir = (suave) => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) el.scrollIntoView({ behavior: suave ? 'smooth' : 'auto' })
    }
    const timers = [50, 400, 1000].map((ms, i) => setTimeout(() => ir(i === 0), ms))
    return () => timers.forEach(clearTimeout)
  }, [])
  return null
}

// Avisa al Píxel de Meta cada cambio de página dentro de la web.
// La primera visita ya la registra index.html, por eso se saltea.
function PixelPaginas() {
  const { pathname } = useLocation()
  const primera = useRef(true)
  useEffect(() => {
    if (primera.current) { primera.current = false; return }
    pixel('PageView')
  }, [pathname])
  return null
}

// Datos estructurados de la home: le dicen a Google y a los asistentes de IA quién es
// JuanoConecta, qué hace, dónde está y qué preguntas responde.
const HOME_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['ProfessionalService', 'LocalBusiness'],
      '@id': 'https://juanoconecta.ar/#negocio',
      name: 'JuanoConecta',
      alternateName: 'Juano Conecta',
      description: 'Estudio de comunicación digital e inteligencia artificial en Rafaela, Santa Fe. Cursos y capacitaciones de IA, webs y web apps con IA, diseño y branding, redes sociales y Meta Ads.',
      url: 'https://juanoconecta.ar/',
      image: 'https://juanoconecta.ar/img/juan/juan-og.jpg',
      logo: 'https://juanoconecta.ar/logo/juanoconecta-logo-claro.png',
      telephone: '+5493492383024',
      email: 'juanoconecta@gmail.com',
      priceRange: '$$',
      address: { '@type': 'PostalAddress', addressLocality: 'Rafaela', addressRegion: 'Santa Fe', postalCode: '2300', addressCountry: 'AR' },
      geo: { '@type': 'GeoCoordinates', latitude: -31.2518, longitude: -61.4868 },
      areaServed: ['Rafaela', 'Santa Fe', 'Argentina', 'Brasil', 'Italia'],
      founder: { '@id': 'https://juanoconecta.ar/#juan' },
      sameAs: ['https://www.instagram.com/juanoconecta', 'https://linkedin.com/in/juan_gallino'],
      knowsAbout: ['Inteligencia artificial aplicada a negocios', 'Capacitaciones en IA', 'Desarrollo web', 'Web apps con IA', 'Diseño y branding', 'Community management', 'Meta Ads', 'Marketing digital'],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Servicios de JuanoConecta',
        itemListElement: [
          'Cursos y capacitaciones de inteligencia artificial',
          'Webs y web apps con IA',
          'Diseño y branding',
          'Gestión de redes sociales',
          'Publicidad en Meta Ads',
        ].map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
      },
    },
    {
      '@type': 'Person',
      '@id': 'https://juanoconecta.ar/#juan',
      name: 'Juan Gallino',
      jobTitle: 'Fundador de JuanoConecta',
      worksFor: { '@id': 'https://juanoconecta.ar/#negocio' },
      image: 'https://juanoconecta.ar/img/juan/juan-og.jpg',
      address: { '@type': 'PostalAddress', addressLocality: 'Rafaela', addressRegion: 'Santa Fe', addressCountry: 'AR' },
      sameAs: ['https://www.instagram.com/juanoconecta', 'https://linkedin.com/in/juan_gallino'],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://juanoconecta.ar/#web',
      url: 'https://juanoconecta.ar/',
      name: 'JuanoConecta',
      inLanguage: 'es-AR',
      publisher: { '@id': 'https://juanoconecta.ar/#negocio' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ],
}

function Home() {
  return (
    <div className="bg-fondo text-crema min-h-screen">
      <Helmet>
        <link rel="canonical" href="https://juanoconecta.ar/" />
        <script type="application/ld+json">{JSON.stringify(HOME_SCHEMA)}</script>
      </Helmet>
      <Navbar />
      <main>
        <HeroNx />
        <MarqueeClientes />
        <section className="px-4 pt-10"><PromoBanda className="max-w-6xl mx-auto" /></section>
        <ServiciosNx />
        <EnLosMedios limite={2} conLinkPrensa />
        <ProximaCapacitacion />
        <CursoIA />
        <ProcesoNx />
        <CasosNx />
        <OpinionesNx />
        <Portfolio />
        <SobreNx />
        <FaqNx />
        <Contacto />
      </main>
      <Footer />
      <PopupLeadMagnet />
      <WhatsAppButton />
    </div>
  )
}

// Ruta → página diferida, para precargar la de la URL actual antes de dibujar.
const DIFERIDAS = [
  ['/community-manager-rafaela', CommunityManagerRafaela],
  ['/redes-sociales-para-negocios-rafaela', RedesSocialesNegociosRafaela],
  ['/publicidad-instagram-rafaela', PublicidadInstagramRafaela],
  ['/marketing-digital-rafaela', MarketingDigitalRafaela],
  ['/sobre-juanoconecta', SobreJuanoConecta],
  ['/curso-ia', CursoIAPage],
  ['/tienda', Recursos],
  ['/capacitaciones', CapacitacionesInstituciones],
  ['/web-para-alojamientos-cordoba', WebAlojamientosCordoba],
  ['/webs-y-redes-region-rafaela', RegionRafaela],
  ['/mx', Mexico],
  ['/material', Material],
  ['/material/:slug', Material],
  ['/opinion', Opinion],
  ['/privacidad', Privacidad],
  ['/adviento', Adviento],
  ['/prensa', Prensa],
  ['/noel', Noel],
  ['/chat', ChatJuanoConecta],
  ['/pagina-web-para-comercios', Servicio],
  ['/asistente-ia-whatsapp', Servicio],
  ['/perfil-de-google-para-negocios', Servicio],
]

export function precargarRuta(pathname) {
  const hit = DIFERIDAS.find(([ruta]) => matchPath(ruta, pathname))
  return hit ? hit[1].precargar() : Promise.resolve()
}

export function precargarTodas() {
  return Promise.all(DIFERIDAS.map(([, P]) => P.precargar()))
}

// Rutas compartidas entre el navegador (BrowserRouter) y el prerender de build (StaticRouter).
export function AppRoutes() {
  return (
    <>
      <IrASeccion />
      <PixelPaginas />
      <Suspense fallback={<div className="bg-fondo min-h-screen" />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/community-manager-rafaela" element={<CommunityManagerRafaela />} />
        <Route path="/redes-sociales-para-negocios-rafaela" element={<RedesSocialesNegociosRafaela />} />
        <Route path="/publicidad-instagram-rafaela" element={<PublicidadInstagramRafaela />} />
        <Route path="/marketing-digital-rafaela" element={<MarketingDigitalRafaela />} />
        <Route path="/sobre-juanoconecta" element={<SobreJuanoConecta />} />
        <Route path="/curso-ia" element={<CursoIAPage />} />
        <Route path="/tienda" element={<Recursos />} />
        <Route path="/capacitaciones" element={<CapacitacionesInstituciones />} />
        <Route path="/web-para-alojamientos-cordoba" element={<WebAlojamientosCordoba />} />
        <Route path="/webs-y-redes-region-rafaela" element={<RegionRafaela />} />
        <Route path="/mx" element={<Mexico />} />
        <Route path="/material" element={<Material />} />
        <Route path="/material/:slug" element={<Material />} />
        <Route path="/opinion" element={<Opinion />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/adviento" element={<Adviento />} />
        <Route path="/prensa" element={<Prensa />} />
        <Route path="/noel" element={<Noel />} />
        <Route path="/chat" element={<ChatJuanoConecta />} />
        <Route path="/pagina-web-para-comercios" element={<Servicio slug="pagina-web-para-comercios" />} />
        <Route path="/asistente-ia-whatsapp" element={<Servicio slug="asistente-ia-whatsapp" />} />
        <Route path="/perfil-de-google-para-negocios" element={<Servicio slug="perfil-de-google-para-negocios" />} />
      </Routes>
      </Suspense>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
