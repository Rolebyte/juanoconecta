// Arma en el navegador la imagen 9:16 "Abrí la puerta N del calendario de Adviento de JuanoConecta y me trajo esto",
// para que quien abre una puerta la suba a su historia de Instagram. No usa el servidor: se dibuja en un canvas.
const W = 1080, H = 1920
const ORO = '#E2C27A', CREMA = '#EAF0FF', TEAL = '#22D3EE', GRIS = '#B9C6E8'

const cargarImg = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src })

function lineas(ctx, texto, ancho) {
  const palabras = texto.split(/\s+/), out = []
  let l = ''
  for (const w of palabras) {
    const prueba = l ? `${l} ${w}` : w
    if (ctx.measureText(prueba).width > ancho && l) { out.push(l); l = w } else l = prueba
  }
  if (l) out.push(l)
  return out
}

function texto(ctx, t, x, y, { size, peso = 800, color = CREMA, align = 'center', tracking = 0 }) {
  ctx.font = `${peso} ${size}px "Montserrat", sans-serif`
  ctx.fillStyle = color
  ctx.textAlign = align
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${tracking}px`
  ctx.fillText(t, x, y)
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
}

function arco(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x, y + h - r.b)
  ctx.lineTo(x, y + w / 2)
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0)
  ctx.lineTo(x + w, y + h - r.b)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r.b, y + h)
  ctx.lineTo(x + r.b, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r.b)
  ctx.closePath()
}

export async function crearHistoria(p, etiqueta, colorEtiqueta) {
  await Promise.all(['800', '700', '500'].map((w) => document.fonts?.load(`${w} 60px "Montserrat"`).catch(() => {})))
  const [logo, iso] = await Promise.all([cargarImg('/logo/juanoconecta-logo.png'), cargarImg('/logo/isologo.svg')])
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')
  const nn = String(p.dia).padStart(2, '0')

  // Fondo, luces y nieve
  ctx.fillStyle = '#0B1020'; ctx.fillRect(0, 0, W, H)
  let g = ctx.createRadialGradient(W / 2, 760, 40, W / 2, 760, 820)
  g.addColorStop(0, 'rgba(226,194,122,0.32)'); g.addColorStop(1, 'rgba(226,194,122,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  g = ctx.createRadialGradient(W / 2, H, 40, W / 2, H, 900)
  g.addColorStop(0, 'rgba(61,123,255,0.22)'); g.addColorStop(1, 'rgba(61,123,255,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 46; i++) {
    const r = (2 + ((i * 37) % 7)) / 2
    ctx.globalAlpha = 0.15 + ((i * 13) % 10) / 30
    ctx.fillStyle = '#F3DFA6'; ctx.beginPath(); ctx.arc((i * 211) % W, (i * 397) % H, r, 0, Math.PI * 2); ctx.fill()
  }
  // Marca de agua: isologo grande y suave abajo a la derecha
  ctx.globalAlpha = 0.07; ctx.drawImage(iso, W - 630, H - 450, 720, 720 * 171 / 251); ctx.globalAlpha = 1

  // Logo y bajada
  const lw = 520; ctx.drawImage(logo, (W - lw) / 2, 150, lw, lw * logo.height / logo.width)
  texto(ctx, 'CALENDARIO DE ADVIENTO 2026', W / 2, 330, { size: 30, peso: 700, color: ORO, tracking: 6 })

  // Puerta abierta con luz
  const px = W / 2 - 190, py = 400, pw = 380, ph = 470
  ctx.save(); ctx.shadowColor = 'rgba(226,194,122,0.7)'; ctx.shadowBlur = 90
  arco(ctx, px, py, pw, ph, { b: 26 })
  ctx.fillStyle = '#16213F'; ctx.fill(); ctx.restore()
  ctx.save(); arco(ctx, px, py, pw, ph, { b: 26 }); ctx.clip()
  const brillo = ctx.createRadialGradient(W / 2, py + ph * 0.55, 10, W / 2, py + ph * 0.55, 300)
  brillo.addColorStop(0, 'rgba(255,243,209,0.55)'); brillo.addColorStop(1, 'rgba(255,243,209,0)')
  ctx.fillStyle = brillo; ctx.fillRect(px, py, pw, ph); ctx.restore()
  ctx.lineWidth = 6; ctx.strokeStyle = ORO; arco(ctx, px, py, pw, ph, { b: 26 }); ctx.stroke()
  ctx.font = '800 230px "Montserrat", sans-serif'; ctx.textAlign = 'center'
  const num = ctx.createLinearGradient(0, py + 180, 0, py + 400); num.addColorStop(0, '#FFF3D1'); num.addColorStop(0.6, ORO); num.addColorStop(1, '#B8913F')
  ctx.fillStyle = num; ctx.fillText(nn, W / 2, py + 330)

  // Texto principal
  let y = 990
  texto(ctx, `Abrí la puerta ${nn}`, W / 2, y, { size: 82 })
  y += 66
  texto(ctx, 'y me trajo esto:', W / 2, y, { size: 50, peso: 500, color: GRIS })
  y += 50
  // Tarjeta con el regalo
  ctx.font = '800 62px "Montserrat", sans-serif'
  const ls = lineas(ctx, p.titulo, 760).slice(0, 3)
  const alto = 110 + ls.length * 74
  ctx.save(); ctx.fillStyle = 'rgba(13,19,38,0.92)'; ctx.strokeStyle = ORO; ctx.lineWidth = 4
  ctx.beginPath(); ctx.roundRect(110, y, W - 220, alto, 40); ctx.fill(); ctx.stroke(); ctx.restore()
  texto(ctx, etiqueta.toUpperCase(), W / 2, y + 62, { size: 28, peso: 700, color: colorEtiqueta, tracking: 5 })
  ls.forEach((l, i) => texto(ctx, l, W / 2, y + 140 + i * 74, { size: 62 }))
  y += alto

  // Lugar libre para el sticker de enlace, y cierre
  texto(ctx, 'Abrí la tuya en', W / 2, H - 260, { size: 42, peso: 500, color: GRIS })
  texto(ctx, 'juanoconecta.ar/adviento', W / 2, H - 196, { size: 58, peso: 800, color: TEAL })
  texto(ctx, '@juanoconecta', W / 2, H - 130, { size: 36, peso: 700, color: ORO })

  return new Promise((ok) => c.toBlob(ok, 'image/png'))
}
