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

// Lavada 2027: ya no es una tarjeta. Es un bloque abierto con una línea arriba, como los pasos
// del inicio, para no caer en "todo en tarjetas". El padding de adentro solo queda arriba.
export function GlowCard({ children, className = '', inner = '' }) {
  const sinCaja = inner.replace(/\bp-(\d+)\b/g, 'pt-$1').replace(/\bp[xb]-\d+\b/g, '')
  return (
    <div className={`group relative border-t border-white/15 ${className}`}>
      <div className={`relative h-full ${sinCaja}`}>{children}</div>
    </div>
  )
}

// Lavada 2027: sin etiqueta chica sobre cada título (señal de web hecha con IA). Se acepta
// eyebrow para no tocar las llamadas, pero no se muestra.
// eslint-disable-next-line no-unused-vars
export function SectionTitle({ eyebrow, title, sub, center = false }) {
  return (
    <div className={`max-w-3xl ${center ? 'mx-auto text-center' : ''} mb-14`}>
      <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema leading-[1.05] tracking-[-0.03em]" style={{ textWrap: 'balance' }}>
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
      className="inline-flex items-center justify-center min-h-[48px] text-crema font-semibold text-[15px] px-2"
    >
      <span className="subrayado">{children}</span>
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

// Link de texto con subrayado que se dibuja (.subrayado en index.css), sin flecha.
export function LinkTexto({ href, children, external = false, className = '' }) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`subrayado font-semibold text-[15px] ${className}`}
    >
      {children}
    </a>
  )
}
