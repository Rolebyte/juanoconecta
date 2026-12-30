const columnas = [
  {
    titulo: 'Navegación',
    links: [['Inicio', '/'], ['Servicios', '/#servicios'], ['Casos de éxito', '/#resultados'], ['Planes de redes', '/redes-sociales-para-negocios-rafaela#precios-redes'], ['Sobre JuanoConecta', '/sobre-juanoconecta'], ['En los medios', '/prensa']],
  },
  {
    titulo: 'Servicios',
    links: [['Página web para comercios', '/pagina-web-para-comercios'], ['Asistente de IA para WhatsApp', '/asistente-ia-whatsapp'], ['Perfil de Google', '/perfil-de-google-para-negocios'], ['Capacitaciones para instituciones', '/capacitaciones'], ['Webs para alojamientos en Córdoba', '/web-para-alojamientos-cordoba'], ['Asistente de WhatsApp para México', '/mx'], ['Diseño y marca', '/#servicios'], ['Community Manager Rafaela', '/community-manager-rafaela'], ['Publicidad en Instagram', '/publicidad-instagram-rafaela']],
  },
  {
    titulo: 'Recursos',
    links: [['Curso de IA', '/curso-ia'], ['Tienda de recursos', '/tienda'], ['Marketing digital en Rafaela', '/marketing-digital-rafaela'], ['Webs y redes en la región', '/webs-y-redes-region-rafaela'], ['Redes para negocios', '/redes-sociales-para-negocios-rafaela'], ['Preguntas frecuentes', '/#faq']],
  },
]

const redes = [
              {
                name: 'Instagram',
                href: 'https://instagram.com/juanoconecta',
                icon: (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                ),
              },
              {
                name: 'LinkedIn',
                href: 'https://linkedin.com/in/juan_gallino',
                icon: (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                ),
              },
              {
                name: 'Twitter/X',
                href: 'https://twitter.com/juanogallino',
                icon: (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.91-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                ),
              },
            ]

export default function Footer() {
  return (
    <footer className="bg-[#080C18] border-t border-white/5 pt-20 pb-10 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
          <div>
            <a href="/" className="inline-block" aria-label="JuanoConecta, ir al inicio"><img src="/logo/juanoconecta-logo.webp" alt="JuanoConecta" width="800" height="94" loading="lazy" className="h-7 w-auto" /></a>
            <p className="text-crema/50 text-sm leading-relaxed mt-4 max-w-xs">Estudio de comunicación digital e inteligencia artificial. Webs, web apps, diseño, redes y formación en IA.</p>
            <div className="flex items-center gap-3 mt-6">
              {redes.map((red) => (
                <a key={red.name} href={red.href} target="_blank" rel="noopener noreferrer" aria-label={red.name}
                  className="w-10 h-10 rounded-full border border-white/10 text-crema/60 hover:text-white hover:bg-acento hover:border-acento flex items-center justify-center transition-all duration-300">
                  {red.icon}
                </a>
              ))}
            </div>
          </div>
          {columnas.map((c) => (
            <div key={c.titulo}>
              <h3 className="text-crema font-semibold mb-5">{c.titulo}</h3>
              <ul className="space-y-3">
                {c.links.map(([label, href]) => (
                  <li key={label}><a href={href} className="text-crema/50 hover:text-crema text-sm transition-colors">{label}</a></li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="text-crema font-semibold mb-5">Contacto</h3>
            <ul className="space-y-3 text-sm text-crema/50">
              <li><a href="https://wa.me/5493492383024" target="_blank" rel="noopener noreferrer" className="hover:text-crema transition-colors">WhatsApp +54 9 3492 383024</a></li>
              <li><a href="mailto:juanoconecta@gmail.com" className="hover:text-crema transition-colors">juanoconecta@gmail.com</a></li>
              <li>Rafaela, Santa Fe, Argentina</li>
            </ul>
          </div>
        </div>
        <div className="h-px bg-white/5 my-10" />
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-crema/35 text-xs">
          <p>© {new Date().getFullYear()} JuanoConecta. Todos los derechos reservados. <a href="/privacidad" className="hover:text-crema transition-colors">Política de privacidad</a></p>
          <p>Con base en Rafaela, Santa Fe. Trabajamos con empresas de Argentina y del exterior.</p>
        </div>
      </div>
    </footer>
  )
}
