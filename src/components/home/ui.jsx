export const WA = 'https://wa.me/5493492383024?text=Hola%20Juan%2C%20quiero%20saber%20m%C3%A1s%20sobre%20JuanoConecta'

// Estilo premium (15/12/2026): el contenido está siempre visible, sin aparecer al bajar.
// Reveal queda como contenedor simple para no tocar las páginas que lo usan.
export function Reveal({ children, className = '', as = 'div' }) {
  const Tag = as
  return <Tag className={className}>{children}</Tag>
}

// Texto chico sobre el título: en minúsculas normales, sin pastilla ni puntito.
export function Eyebrow({ children, className = '' }) {
  return <p className={`text-teal text-sm font-semibold ${className}`}>{children}</p>
}

// Bloque plano, sin brillo ni borde de degradé.
export function GlowCard({ children, className = '', inner = '' }) {
  return (
    <div className={`group relative rounded-2xl border border-white/10 bg-[#0F1629] transition-colors duration-300 hover:border-white/25 ${className}`}>
      <div className={`relative h-full ${inner}`}>{children}</div>
    </div>
  )
}

export function SectionTitle({ eyebrow, title, sub, center = false }) {
  return (
    <div className={`max-w-3xl ${center ? 'mx-auto text-center' : ''} mb-14`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema mt-3 leading-[1.05] tracking-[-0.03em]" style={{ textWrap: 'balance' }}>
        {title}
      </h2>
      {sub && <p className="text-crema/60 text-lg leading-relaxed mt-5">{sub}</p>}
    </div>
  )
}

export function BtnPrimary({ href, children, external = false }) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="inline-flex items-center justify-center min-h-[48px] bg-acento hover:bg-acento-dark text-white font-semibold text-[15px] px-7 rounded-full transition-colors duration-300"
    >
      {children}
    </a>
  )
}

export function BtnGhost({ href, children, external = false }) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="inline-flex items-center justify-center min-h-[48px] text-crema font-semibold text-[15px] px-2 underline underline-offset-[6px] decoration-white/30 hover:decoration-crema transition-colors duration-300"
    >
      {children}
    </a>
  )
}

export function Check() {
  return (
    <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-teal/15 text-teal flex items-center justify-center">
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
      </svg>
    </span>
  )
}

// Antes era una grilla con brillos de fondo. En el estilo premium el fondo queda liso.
export function GridGlow() {
  return null
}

// Link de texto subrayado, sin flecha.
export function LinkTexto({ href, children, external = false, className = '' }) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`font-semibold text-[15px] underline underline-offset-[6px] decoration-white/30 hover:decoration-crema transition-colors ${className}`}
    >
      {children}
    </a>
  )
}
