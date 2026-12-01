import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const WA_LINK = 'https://wa.me/5493492383024?text=Hola%20Juan%2C%20quiero%20saber%20más%20sobre%20tus%20servicios'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sectionIds = ['servicios', 'curso-ia', 'sobre-mi', 'resultados', 'contacto']
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        })
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )
    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const links = [
    { label: 'Servicios', href: '/#servicios', id: 'servicios' },
    { label: 'Curso de IA', href: '/curso-ia', id: 'curso-ia' },
    { label: 'Capacitaciones', href: '/capacitaciones', id: 'capacitaciones' },
    { label: 'Casos', href: '/#resultados', id: 'resultados' },
    { label: 'Nosotros', href: '/#sobre-mi', id: 'sobre-mi' },
    { label: 'Tienda', href: '/tienda', id: 'tienda' },
    { label: 'Contacto', href: '/#contacto', id: 'contacto' },
  ]
  // Calendario de Adviento en el menú hasta el 24/12 (hora de Argentina).
  if (new Date() <= new Date('2026-12-24T23:59:59-03:00')) links.splice(1, 0, { label: 'Adviento', href: '/adviento', id: 'adviento' })

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-fondo/90 backdrop-blur-md border-b border-white/5 shadow-lg shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="shrink-0 transition-opacity hover:opacity-80" aria-label="JuanoConecta, ir al inicio">
          <img src="/logo/juanoconecta-logo.webp" alt="JuanoConecta" width="800" height="94" className="h-5 sm:h-6 w-auto" />
        </a>

        {/* Links desktop */}
        <ul className="hidden lg:flex items-center gap-8">
          {links.map((link) => {
            const isActive = activeSection === link.id
            return (
              <li key={link.label}>
                <a
                  href={link.href}
                  className={`text-sm font-medium transition-colors duration-200 relative group ${isActive ? 'text-crema' : 'text-crema/70 hover:text-crema'}`}
                >
                  {link.label}
                  <span className={`absolute -bottom-1 left-0 h-px bg-acento transition-all duration-300 ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                </a>
              </li>
            )
          })}
        </ul>

        {/* CTA desktop */}
        <a
          href={WA_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden lg:inline-flex items-center gap-2 bg-acento hover:bg-acento-dark text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          Hablemos
        </a>

        {/* Menú hamburguesa mobile */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="lg:hidden text-crema p-2"
          aria-label="Menú"
        >
          <div className={`w-6 h-0.5 bg-crema transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
          <div className={`w-6 h-0.5 bg-crema mt-1.5 transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
          <div className={`w-6 h-0.5 bg-crema mt-1.5 transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
        </button>
      </div>

      {/* Menú mobile desplegable */}
      <AnimatePresence>
      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="lg:hidden bg-fondo/95 backdrop-blur-md border-t border-white/5 px-6 pb-6"
        >
          <ul className="flex flex-col gap-4 pt-4">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-crema/80 hover:text-crema font-medium text-lg block"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={WA_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-acento text-white font-semibold px-5 py-3 rounded-full mt-2"
              >
                Hablemos por WhatsApp
              </a>
            </li>
          </ul>
        </motion.div>
      )}
      </AnimatePresence>
    </motion.nav>
  )
}
