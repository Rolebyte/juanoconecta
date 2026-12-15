const clientes = [
  'Tatitos Pañalera', 'Alarcón Ecografías', 'Pura Vida Tatuajes', 'Brisa Latina Festa',
  'Legales Rafaela', 'Honky Donky', 'Biagosch', 'Martinez Training', 'Estudio Libertad', 'Konexa Marketing',
  'Doménico Pastas', 'Un ratito más', 'Feria Ruta 70', 'Lácteos Pianura',
]

// Lista fija de marcas (antes era una cinta en movimiento).
export default function MarqueeClientes() {
  return (
    <section className="px-4 pt-10 pb-4" aria-label="Marcas que trabajan con JuanoConecta">
      <div className="max-w-6xl mx-auto border-t border-white/10 pt-10">
        <p className="text-crema/50 text-sm mb-6">Marcas de Argentina, Latinoamérica y Europa que trabajan con nosotros</p>
        <ul className="flex flex-wrap gap-x-10 gap-y-3">
          {clientes.map((c) => (
            <li key={c} className="text-crema/45 text-lg md:text-xl font-bold tracking-tight">{c}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
