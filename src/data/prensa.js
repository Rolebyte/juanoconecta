// Apariciones de Juan en medios. Se muestran en la home (sección "En los medios") y en /prensa.
// La más nueva va primero. Para sumar una, agregar un objeto al principio de la lista.
// link: opcional, a dónde ver o escuchar la nota. Si no hay, la tarjeta no muestra botón.
export const prensa = [
  {
    slug: 'cadena-3-rafaela-ia-en-las-empresas',
    medio: 'Cadena 3 Rafaela',
    formato: 'Radio · Nota telefónica',
    fecha: '2026-12-02',
    titulo: 'Inteligencia artificial en las empresas',
    resumen: 'Nota telefónica con Cadena 3 Rafaela sobre cómo pueden aprovechar la IA los comercios y las pymes de la región para crecer.',
    texto: [
      'Cadena 3 Rafaela invitó a Juan Gallino, fundador de JuanoConecta, a una nota telefónica para hablar de inteligencia artificial en las empresas.',
      'La charla giró en torno a cómo pueden aprovechar la IA los comercios y las pymes de la región: qué tareas del día a día se pueden simplificar, por dónde empezar sin gastar de más y cómo usarla para responder más rápido a los clientes.',
    ],
    imagen: '/img/prensa/cadena-3-rafaela.webp',
    alt: 'Logo de Cadena 3 Rafaela y foto de Juan Gallino con la etiqueta «Nota telefónica»',
    link: null,
  },
  {
    slug: 'la-empresa-podcast-ia-para-negocios',
    medio: 'La Empresa Podcast',
    formato: 'Podcast · Entrevista',
    fecha: '2026-12-01',
    titulo: 'IA para negocios, contada con casos reales',
    resumen: 'Entrevista con Bautista Nañez en La Empresa Podcast, el ciclo que cuenta la historia detrás de las empresas y las marcas.',
    texto: [
      'Juan Gallino, fundador de JuanoConecta, fue invitado a La Empresa Podcast, el ciclo conducido por Bautista Nañez que cuenta la historia detrás de las empresas y las marcas.',
      'En la entrevista contó cómo nació JuanoConecta y habló de inteligencia artificial para negocios con casos reales: qué le sirve de verdad al comercio que hace todo solo y por qué la IA rinde más cuando la usa alguien que conoce su negocio.',
    ],
    imagen: '/img/prensa/la-empresa-podcast.webp',
    alt: 'Juan Gallino junto a Bautista Nañez en el estudio de La Empresa Podcast',
    link: { href: 'https://www.instagram.com/laempresapodcast/', texto: 'Ver en @laempresapodcast' },
  },
]

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const fechaLarga = (iso) => {
  const [a, m, d] = iso.split('-').map(Number)
  return `${d} de ${MESES[m - 1]} de ${a}`
}
