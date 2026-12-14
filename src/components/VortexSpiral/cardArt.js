const CARD_W = 1024
const CARD_H = 640
const MARGIN = 30

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

function setFont(ctx, weight, sizePx, stretch = 'normal') {
  ctx.font = `${weight} ${sizePx}px "Tektur", "Chakra Petch", system-ui, sans-serif`
  if ('fontStretch' in ctx) {
    ctx.fontStretch = stretch
  }
}

function fitLines(ctx, lines, weight, startSize, maxWidth, stretch = 'condensed') {
  let size = startSize
  while (size > 20) {
    setFont(ctx, weight, size, stretch)
    const fits = lines.every((line) => ctx.measureText(line).width <= maxWidth)
    if (fits) return size
    size -= 2
  }
  return size
}

function drawCoverImage(ctx, img, x, y, w, h, fy = 0.5) {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (!iw || !ih) return

  const boxRatio = w / h
  const imgRatio = iw / ih
  let sx = 0
  let sy = 0
  let sw = iw
  let sh = ih

  if (imgRatio > boxRatio) {
    sw = ih * boxRatio
    sx = (iw - sw) * 0.5
  } else {
    sh = iw / boxRatio
    sy = Math.max(0, Math.min(ih - sh, (ih - sh) * fy))
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h)
}

function drawBrandPill(ctx, name, x, y, size, inkColor, bgColor, align = 'right') {
  setFont(ctx, 800, size, 'condensed')
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${-0.02 * size}px`

  const dotOuter = size * 0.36
  const dotInner = dotOuter * 0.42
  const gap = size * 0.34
  const textW = ctx.measureText(name).width
  const totalW = dotOuter * 2 + gap + textW

  const startX = align === 'right' ? x - totalW : x
  const dotCx = startX + dotOuter
  const textX = startX + dotOuter * 2 + gap

  ctx.fillStyle = inkColor
  ctx.beginPath()
  ctx.arc(dotCx, y, dotOuter, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = bgColor
  ctx.beginPath()
  ctx.arc(dotCx, y, dotInner, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = inkColor
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(name, textX, y + 2)

  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
  return totalW
}

function drawFallbackPattern(ctx, card, x, y, w, h) {
  const grad = ctx.createLinearGradient(x, y, x + w, y + h)
  grad.addColorStop(0, 'rgba(18, 12, 14, 0.92)')
  grad.addColorStop(1, 'rgba(40, 20, 24, 0.72)')
  ctx.fillStyle = grad
  ctx.fillRect(x, y, w, h)

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.lineWidth = 2
  for (let i = -h; i < w + h; i += 34) {
    ctx.beginPath()
    ctx.moveTo(x + i, y + h)
    ctx.lineTo(x + i + h * 0.6, y)
    ctx.stroke()
  }
}

/**
 * Renders one 1024x640 campaign card onto an HTMLCanvasElement according to
 * its layout ('band', 'side', or 'full').
 */
export function drawCardCanvas(canvas, card, img = null) {
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = card.color
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  const lines = card.headline.split('\n')

  if (card.layout === 'band') {
    const px = MARGIN
    const py = 168
    const pw = CARD_W - MARGIN * 2
    const ph = CARD_H - py - MARGIN

    ctx.save()
    roundRectPath(ctx, px, py, pw, ph, 20)
    ctx.clip()
    if (img) drawCoverImage(ctx, img, px, py, pw, ph, card.fy)
    else drawFallbackPattern(ctx, card, px, py, pw, ph)
    ctx.restore()

    const size = fitLines(ctx, lines, 800, 70, 640, 'condensed')
    setFont(ctx, 800, size, 'condensed')
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${-0.025 * size}px`
    const lh = size * 0.94
    const totalH = lines.length * lh
    const startY = (168 - totalH) / 2 + size * 0.52

    ctx.fillStyle = card.ink
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    lines.forEach((line, idx) => {
      ctx.fillText(line, 42, startY + idx * lh)
    })
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'

    drawBrandPill(ctx, card.brand, CARD_W - 40, 64, 38, card.ink, card.color, 'right')
    return
  }

  if (card.layout === 'side') {
    const px = 250
    const py = MARGIN
    const pw = CARD_W - px - MARGIN
    const ph = CARD_H - MARGIN * 2

    ctx.save()
    roundRectPath(ctx, px, py, pw, ph, 20)
    ctx.clip()
    if (img) drawCoverImage(ctx, img, px, py, pw, ph, card.fy)
    else drawFallbackPattern(ctx, card, px, py, pw, ph)
    ctx.restore()

    const upperLines = lines.map((l) => l.toUpperCase())
    const size = fitLines(ctx, upperLines, 900, 116, ph - 32, 'extra-condensed')
    setFont(ctx, 900, size, 'extra-condensed')
    const lh = size * 0.88

    ctx.save()
    ctx.translate(38, 606)
    ctx.rotate(-Math.PI / 2)
    ctx.fillStyle = card.ink
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    upperLines.forEach((line, idx) => {
      ctx.fillText(line, 0, idx * lh)
    })
    ctx.restore()

    drawBrandPill(ctx, card.brand, CARD_W - 56, 74, 32, '#FFFFFF', card.color, 'right')
    return
  }

  // 'full' layout
  const pad = 18
  const pw = CARD_W - pad * 2
  const ph = CARD_H - pad * 2

  ctx.save()
  roundRectPath(ctx, pad, pad, pw, ph, 22)
  ctx.clip()
  if (img) drawCoverImage(ctx, img, pad, pad, pw, ph, card.fy)
  else drawFallbackPattern(ctx, card, pad, pad, pw, ph)

  const grad = ctx.createLinearGradient(0, pad + ph * 0.38, 0, pad + ph)
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)')
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.62)')
  ctx.fillStyle = grad
  ctx.fillRect(pad, pad, pw, ph)
  ctx.restore()

  const size = fitLines(ctx, lines, 800, 76, pw - 96, 'condensed')
  setFont(ctx, 800, size, 'condensed')
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${-0.03 * size}px`
  const lh = size * 0.92
  const lastBaseline = CARD_H - 62

  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  lines.forEach((line, idx) => {
    const offsetLines = lines.length - 1 - idx
    ctx.fillText(line, 58, lastBaseline - offsetLines * lh)
  })
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'

  // Top-right solid brand pill
  setFont(ctx, 800, 30, 'condensed')
  const nameW = ctx.measureText(card.brand).width
  const pillW = nameW + 96
  const pillH = 54
  const pillX = CARD_W - 40 - pillW
  const pillY = 40

  ctx.fillStyle = card.color
  roundRectPath(ctx, pillX, pillY, pillW, pillH, 27)
  ctx.fill()

  drawBrandPill(ctx, card.brand, pillX + pillW - 24, pillY + pillH / 2, 30, card.ink, card.color, 'right')
}

export function loadCardImage(url, fallbackUrl) {
  return new Promise((resolve) => {
    const tryLoad = (src, allowFallback) => {
      if (!src) {
        resolve(null)
        return
      }
      const img = new Image()
      if (src.startsWith('http')) {
        img.crossOrigin = 'anonymous'
      }
      img.onload = () => resolve(img)
      img.onerror = () => {
        if (allowFallback && fallbackUrl && fallbackUrl !== src) {
          tryLoad(fallbackUrl, false)
        } else {
          resolve(null)
        }
      }
      img.src = src
    }
    tryLoad(url, true)
  })
}
