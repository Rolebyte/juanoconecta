import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WhatsAppButton from '../components/WhatsAppButton'
import { Eyebrow, GridGlow, Reveal, BtnPrimary } from '../components/home/ui'

// Página de regalo de Navidad (24/12/2026): textos para pegar en ChatGPT, Gemini u otra IA
// junto con una foto del living, el árbol o el patio, para sumar a Papá Noel de forma realista.
// Escenas del lugar vacío y una con la foto del hijo durmiendo (pedido de Juan, 24/12).

const BASE =
  'Usá la foto que te adjunto como base y mantenela exactamente igual: el mismo lugar, los mismos muebles, la misma luz, los mismos colores y el mismo encuadre. No cambies nada de lo que ya está. Tiene que parecer una foto real sacada con el celular, con el mismo grano y la misma nitidez del original, sin estilo de dibujo ni de película. Papá Noel tiene que ser de tamaño real, apoyado bien en el piso, con la sombra y el reflejo de la luz del lugar.'

const PROMPTS = [
  {
    id: 'arbol',
    titulo: 'Dejando los regalos en el árbol',
    foto: 'Sacale una foto al arbolito con el living de fondo.',
    texto: `${BASE}\n\nAgregá a Papá Noel agachado al lado del arbolito, dejando un regalo envuelto debajo, de perfil o de tres cuartos de espalda, como si lo hubieran sorprendido sin que se dé cuenta. Traje rojo de terciopelo gastado, barba blanca real y tupida, botas negras, una bolsa de tela con regalos apoyada en el piso. La luz de las lucecitas del árbol tiene que iluminarle la cara y la barba. Es de noche y el resto del living está en penumbra.`,
  },
  {
    id: 'durmiendo',
    titulo: 'Mientras tu hijo duerme',
    foto: 'Sacale una foto a tu hijo o tu hija dormido en su cama, con la pieza a oscuras o con una luz chiquita.',
    texto: `${BASE}\n\nLa persona que duerme en la foto no se toca: su cara, su cuerpo, su ropa, sus sábanas y su posición quedan exactamente iguales. Agregá a Papá Noel al fondo de la pieza, en puntas de pie, dejando un regalo envuelto al pie de la cama y llevándose un dedo a la boca como pidiendo silencio. Traje rojo de terciopelo, barba blanca real y tupida, gorro con pompón. Lo ilumina apenas la luz que ya hay en la pieza, con la penumbra de la noche.`,
  },
  {
    id: 'pieza',
    titulo: 'En la pieza de los chicos',
    foto: 'Sacale una foto a la pieza vacía: la cama, la ventana o el placard.',
    texto: `${BASE}\n\nAgregá a Papá Noel parado al lado de la cama, acomodando un regalo envuelto arriba de la almohada, de tres cuartos de espalda, como si lo hubieran pescado sin que se dé cuenta. Traje rojo de terciopelo, barba blanca real y tupida, bolsa de tela con regalos en el piso. Es de noche, entra la luz de la calle por la ventana y una lucecita le ilumina la barba.`,
  },
  {
    id: 'galletitas',
    titulo: 'Comiendo las galletitas',
    foto: 'Sacale una foto a la mesa del comedor o de la cocina. Si querés, dejá un plato con galletitas y un vaso de leche.',
    texto: `${BASE}\n\nAgregá a Papá Noel sentado a la mesa, mordiendo una galletita y con un vaso de leche en la mano, mirando hacia un costado con cara de pícaro, como si lo hubieran pescado justo. Traje rojo de terciopelo, barba blanca real con unas migas, anteojos chiquitos. En la mesa, un plato con galletitas a medio comer. Es de noche, con luz cálida de lámpara.`,
  },
  {
    id: 'camara',
    titulo: 'Pescado por la cámara de seguridad',
    foto: 'Sacale una foto a la entrada, el patio o el living desde arriba, como si fuera una cámara del techo.',
    texto: `${BASE}\n\nConvertí la foto en una captura de cámara de seguridad de noche: en blanco y negro o con ese tono verdoso de visión nocturna, un poco de ruido y la fecha y hora arriba a la izquierda que digan "24-12-2026 23:52:13". Agregá a Papá Noel caminando con la bolsa de regalos al hombro, de costado, en plena acción, levemente movido como pasa en las cámaras de verdad.`,
  },
  {
    id: 'patio',
    titulo: 'Yéndose por el patio',
    foto: 'Sacale una foto al patio, el jardín o la vereda de noche, con alguna luz prendida.',
    texto: `${BASE}\n\nAgregá a Papá Noel de espaldas, caminando hacia el fondo del patio con la bolsa vacía al hombro, saludando con la mano sin darse vuelta, como si ya hubiera terminado de dejar los regalos. Traje rojo, gorro con pompón blanco, botas negras. Unas huellas de botas marcadas en el pasto o en el piso detrás de él. Es de noche y lo ilumina la luz del patio.`,
  },
  {
    id: 'trineo',
    titulo: 'El trineo con los renos',
    foto: 'Sacale una foto al cielo desde el patio o la terraza, con el techo o los árboles de la casa en cuadro.',
    texto: `${BASE}\n\nAgregá en el cielo nocturno, sobre el techo o entre los árboles, el trineo de Papá Noel tirado por renos de verdad, chiquito y lejano, como si la foto lo hubiera agarrado pasando. Que no esté perfecto: un poco fuera de foco y con algo de movimiento, como una foto real sacada de noche. Una luz roja suave adelante de todo, en el primer reno.`,
  },
]

const IAS = [
  { nombre: 'ChatGPT', href: 'https://chatgpt.com/' },
  { nombre: 'Gemini', href: 'https://gemini.google.com/app' },
  { nombre: 'Meta AI', href: 'https://www.meta.ai/' },
]

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'Cómo sumar a Papá Noel a una foto de tu casa con inteligencia artificial',
  url: 'https://juanoconecta.ar/noel',
  inLanguage: 'es-AR',
  step: [
    { '@type': 'HowToStep', name: 'Sacá la foto', text: 'Sacale una foto al lugar de tu casa donde querés que aparezca Papá Noel: el árbol, el patio, la pieza o tu hijo durmiendo.' },
    { '@type': 'HowToStep', name: 'Copiá el texto', text: 'Elegí una escena y tocá Copiar.' },
    { '@type': 'HowToStep', name: 'Pegalo en la IA', text: 'Abrí ChatGPT, Gemini o Meta AI, adjuntá la foto y pegá el texto.' },
  ],
}

function copiar(texto) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(texto)
  const t = document.createElement('textarea')
  t.value = texto
  t.setAttribute('readonly', '')
  t.style.position = 'fixed'
  t.style.opacity = '0'
  document.body.appendChild(t)
  t.select()
  document.execCommand('copy')
  t.remove()
  return Promise.resolve()
}

function TarjetaPrompt({ p, n }) {
  const [copiado, setCopiado] = useState(false)
  const [abierto, setAbierto] = useState(false)
  const alCopiar = () => {
    copiar(p.texto).then(() => {
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2500)
    }).catch(() => setAbierto(true))
  }
  return (
    <article id={p.id} className="scroll-mt-28 rounded-3xl border border-white/10 bg-[#0F1629] p-6 md:p-8">
      <div className="flex items-start gap-4">
        <span className="shrink-0 w-10 h-10 rounded-full bg-[#C8102E] text-white font-bold flex items-center justify-center">{n}</span>
        <div className="min-w-0">
          <h2 className="text-xl md:text-2xl font-bold leading-tight">{p.titulo}</h2>
          <p className="text-crema/65 mt-2 leading-relaxed"><span className="text-crema/90 font-semibold">La foto:</span> {p.foto}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3 mt-6">
        <button
          type="button"
          onClick={alCopiar}
          className={`px-6 py-3 rounded-full font-semibold transition-colors ${copiado ? 'bg-emerald-500 text-white' : 'bg-acento hover:bg-acento-dark text-white'}`}
        >
          {copiado ? '¡Copiado! Ahora pegalo en la IA' : 'Copiar el texto'}
        </button>
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          className="px-5 py-3 rounded-full border border-white/15 text-crema/80 hover:border-white/40 transition-colors"
          aria-expanded={abierto}
        >
          {abierto ? 'Ocultar texto' : 'Ver el texto'}
        </button>
      </div>
      {abierto && (
        <pre className="mt-5 whitespace-pre-wrap font-sans text-sm text-crema/80 leading-relaxed bg-black/30 border border-white/10 rounded-2xl p-5 select-all">{p.texto}</pre>
      )}
    </article>
  )
}

export default function Noel() {
  return (
    <div className="bg-fondo text-crema min-h-screen">
      <Helmet>
        <title>Papá Noel en tu casa, con IA · JuanoConecta</title>
        <meta name="description" content="Textos listos para copiar y pegar en ChatGPT o Gemini: subís una foto de tu living, tu patio, la pieza o tu hijo durmiendo y la IA suma a Papá Noel de forma realista. Gratis, de regalo de JuanoConecta." />
        <link rel="canonical" href="https://juanoconecta.ar/noel" />
        <meta property="og:title" content="Papá Noel pasó por tu casa (y hay foto)" />
        <meta property="og:description" content="Copiá el texto, pegalo en ChatGPT o Gemini con una foto de tu casa y listo. Regalo de JuanoConecta." />
        <meta name="robots" content="index, follow" />
        <script type="application/ld+json">{JSON.stringify(SCHEMA)}</script>
      </Helmet>
      <Navbar />
      <main>
        <section className="relative pt-40 pb-14 px-6 overflow-hidden">
          <GridGlow />
          <div className="relative max-w-3xl mx-auto">
            <Reveal>
              <Eyebrow>Regalo de Navidad</Eyebrow>
              <h1 className="text-4xl md:text-6xl font-bold mt-5 leading-[1.05] tracking-tight" style={{ textWrap: 'balance' }}>
                Papá Noel pasó por tu casa. Y hay foto.
              </h1>
              <p className="text-crema/70 text-lg leading-relaxed mt-6">
                Elegí una escena, copiá el texto y pegalo en ChatGPT, Gemini o Meta AI junto con una foto de tu casa. En un minuto tenés a Papá Noel dejando los regalos en tu living, en el patio o al lado de la cama de tu hijo mientras duerme, para mostrarles a los chicos a las 12, antes de abrir los regalos.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="px-6 pb-14">
          <Reveal className="max-w-3xl mx-auto rounded-3xl border border-teal/30 bg-teal/5 p-6 md:p-8">
            <h2 className="text-xl md:text-2xl font-bold">Cómo se hace</h2>
            <ol className="mt-5 space-y-4 text-crema/80 text-lg leading-relaxed">
              <li><span className="font-bold text-teal">1.</span> Sacale una foto al lugar: el árbol, el patio, la pieza o tu hijo durmiendo. Cada escena te dice qué foto sacar.</li>
              <li><span className="font-bold text-teal">2.</span> Elegí una escena de abajo y tocá <strong className="text-crema">Copiar el texto</strong>.</li>
              <li><span className="font-bold text-teal">3.</span> Abrí la IA que uses, adjuntá la foto con el clip o el +, pegá el texto y mandalo.</li>
            </ol>
            <div className="flex flex-wrap gap-3 mt-6">
              {IAS.map((ia) => (
                <a key={ia.nombre} href={ia.href} target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 rounded-full border border-white/20 text-crema hover:border-teal hover:text-teal transition-colors font-semibold">
                  Abrir {ia.nombre}
                </a>
              ))}
            </div>
            <p className="text-crema/55 text-sm mt-5 leading-relaxed">
              Si no sale como querías, pedile cambios en el mismo chat: “más realista”, “que no cambie el sillón”, “más de noche”. Si te dice que no puede, probá en la otra IA: algunas versiones gratis tienen un límite de imágenes por día.
            </p>
          </Reveal>
        </section>

        <section className="px-6 pb-16">
          <div className="max-w-3xl mx-auto space-y-6">
            {PROMPTS.map((p, i) => (
              <Reveal key={p.id}>
                <TarjetaPrompt p={p} n={i + 1} />
              </Reveal>
            ))}
          </div>
        </section>

        <section className="px-6 pb-28">
          <Reveal className="max-w-3xl mx-auto rounded-3xl border border-acento/30 bg-acento/10 p-8 md:p-10">
            <h2 className="text-2xl md:text-3xl font-bold">¡Feliz Navidad!</h2>
            <p className="text-crema/70 text-lg leading-relaxed mt-4">
              Si te sirvió, pasáselo a otro papá o a otra mamá. Y si tenés un negocio y querés usar la IA así de fácil para tus fotos, tus redes o para responder a tus clientes, escribime.
            </p>
            <div className="mt-7">
              <BtnPrimary href="https://wa.me/5493492383024?text=Hola%20Juan%2C%20vengo%20de%20la%20p%C3%A1gina%20de%20Pap%C3%A1%20Noel" external>Escribirle a Juan</BtnPrimary>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
