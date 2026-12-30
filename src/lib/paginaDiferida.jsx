import { lazy } from 'react'

// Páginas que se bajan aparte (code splitting): el inicio no carga el código de las demás.
// Antes de dibujar, main.jsx y el prerender precargan la página de la ruta actual, así el
// contenido aparece de una sin parpadeo; al navegar, se baja la siguiente en el momento.
export function paginaDiferida(cargar) {
  let modulo = null
  const precargar = () => cargar().then((m) => (modulo = m))
  const Diferida = lazy(precargar)
  function Pagina(props) {
    const Comp = modulo ? modulo.default : Diferida
    return <Comp {...props} />
  }
  Pagina.precargar = precargar
  return Pagina
}
