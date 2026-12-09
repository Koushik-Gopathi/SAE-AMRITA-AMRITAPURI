import * as THREE from 'three'

// Painted-on lettering for a cylindrical body (e.g. "SAE" on the rocket).
// A thin open cylinder band sits just outside the model's surface, textured with
// the text. Values are in the model's own units (before it is scaled to fit).

export const LETTERING_NAME = 'SAE_LETTERING'

function drawText(canvas, { text, color }) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `900 ${Math.round(canvas.height * 0.78)}px Orbitron, "Arial Black", Arial, sans-serif`
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + canvas.height * 0.04, canvas.width * 0.96)
}

export function buildLettering({ text, color, y, radius, height, arc, sides = 2 }) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = Math.round((512 * height) / (radius * arc))
  drawText(canvas, { text, color })

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  // Redraw once the site font has loaded, so the letters use Orbitron.
  document.fonts?.ready.then(() => {
    drawText(canvas, { text, color })
    texture.needsUpdate = true
  })

  const material = new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    roughness: 0.45,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })

  const group = new THREE.Group()
  group.name = LETTERING_NAME
  for (let i = 0; i < sides; i++) {
    const centre = (i / sides) * Math.PI * 2
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, height, 48, 1, true, centre - arc / 2, arc),
      material,
    )
    band.position.y = y
    group.add(band)
  }
  return group
}
