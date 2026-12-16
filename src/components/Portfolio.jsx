import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { projects } from '../data/portfolio'

function Modal({ project, onClose }) {
  const [iframeError, setIframeError] = useState(false)

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const showFallback = !project.live || iframeError

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl bg-[#141C33] rounded-2xl overflow-hidden flex flex-col"
          style={{ height: '80vh', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-white/10" />
              <span className="text-crema/40 text-sm font-mono truncate max-w-xs">
                {project.url || project.name}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {project.url && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-crema/40 hover:text-acento text-xs font-medium transition-colors"
                >
                  Abrir en otra pestaña
                </a>
              )}
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-crema/50 hover:text-crema flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 relative overflow-hidden">
            {showFallback ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-8 text-center"
                style={{ background: `radial-gradient(ellipse at 50% 0%, ${project.color}18 0%, transparent 60%)` }}>
                                <div>
                  <p className="text-crema font-bold text-xl mb-2">{project.name}</p>
                  <p className="text-crema/40 text-sm max-w-sm">
                    {project.live
                      ? 'El sitio no permite previsualizarse en iframe. Abrilo en una nueva pestaña.'
                      : 'Este proyecto está actualmente en desarrollo.'}
                  </p>
                </div>
                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm text-white transition-all hover:scale-105"
                    style={{ background: `linear-gradient(135deg, ${project.color}, ${project.color}bb)` }}
                  >
                    Abrir {project.name}
                  </a>
                )}
              </div>
            ) : (
              <iframe
                src={project.url}
                title={project.name}
                className="w-full h-full border-0"
                onError={() => setIframeError(true)}
              />
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

function ProjectCard({ project, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left w-full py-8 border-b border-white/10 grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-3 md:gap-12"
    >
      <div>
        <p className="text-crema/50 text-sm">{project.category}{project.live ? '' : ', en desarrollo'}</p>
        <h3 className="text-2xl md:text-3xl font-extrabold text-crema tracking-tight mt-1 group-hover:text-teal transition-colors">{project.name}</h3>
      </div>
      <div>
        <p className="text-crema/60 leading-relaxed">{project.desc}</p>
        <p className="text-crema/40 text-sm mt-3">{project.tags.join(', ')}</p>
        <span className="inline-block mt-4 text-sm font-semibold text-crema underline underline-offset-4 decoration-white/30 group-hover:decoration-crema">
          {project.live ? 'Ver el sitio' : 'Ver el proyecto'}
        </span>
      </div>
    </button>
  )
}

export default function Portfolio() {
  const [selected, setSelected] = useState(null)

  return (
    <section id="portfolio" className="py-24 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-10">
          <h2 className="text-[2rem] md:text-5xl font-extrabold text-crema leading-[1.05] tracking-[-0.03em]">Más proyectos</h2>
          <p className="text-crema/50">Tocá uno para ver el sitio real.</p>
        </div>
        <div className="border-t border-white/10">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} onClick={() => setSelected(p)} />
          ))}
        </div>
      </div>

      {selected && <Modal project={selected} onClose={() => setSelected(null)} />}
    </section>
  )
}
