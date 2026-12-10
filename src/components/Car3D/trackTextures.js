import * as THREE from 'three'

/**
 * Generates paired color and roughness/bump textures for realistic PBR F1 asphalt.
 */
export function createAsphaltTextures() {
  const w = 512
  const h = 256

  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = w
  colorCanvas.height = h
  const cCtx = colorCanvas.getContext('2d')

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = w
  roughCanvas.height = h
  const rCtx = roughCanvas.getContext('2d')

  // Base dark tarmac
  cCtx.fillStyle = '#1b1d23'
  cCtx.fillRect(0, 0, w, h)

  rCtx.fillStyle = '#d4d4d4'
  rCtx.fillRect(0, 0, w, h)

  // Rubbered-in racing groove down center (darker + glossier)
  const grooveC = cCtx.createLinearGradient(0, h * 0.22, 0, h * 0.78)
  grooveC.addColorStop(0, 'rgba(10,11,15,0)')
  grooveC.addColorStop(0.5, 'rgba(9,10,14,0.68)')
  grooveC.addColorStop(1, 'rgba(10,11,15,0)')
  cCtx.fillStyle = grooveC
  cCtx.fillRect(0, h * 0.22, w, h * 0.56)

  const grooveR = rCtx.createLinearGradient(0, h * 0.24, 0, h * 0.76)
  grooveR.addColorStop(0, 'rgba(90,90,90,0)')
  grooveR.addColorStop(0.5, 'rgba(85,85,85,0.75)')
  grooveR.addColorStop(1, 'rgba(90,90,90,0)')
  rCtx.fillStyle = grooveR
  rCtx.fillRect(0, h * 0.24, w, h * 0.52)

  // Multi-scale aggregate stone grain
  for (let i = 0; i < 9000; i++) {
    const px = (i * 197) % w
    const py = 24 + ((i * 89) % (h - 48))
    const bright = i % 3 === 0
    cCtx.fillStyle = bright ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.2)'
    cCtx.fillRect(px, py, 2, 2)
    rCtx.fillStyle = bright ? 'rgba(235,235,235,0.2)' : 'rgba(60,60,60,0.22)'
    rCtx.fillRect(px, py, 2, 2)
  }

  // White track-limit boundary lines
  cCtx.fillStyle = '#e7eaf0'
  cCtx.fillRect(0, 22, w, 6)
  cCtx.fillRect(0, h - 28, w, 6)

  // Shaded F1 red & white kerbs along both edges
  const kerbSegs = 4
  const segW = w / kerbSegs
  for (let i = 0; i < kerbSegs; i++) {
    const x = i * segW
    const isRed = i % 2 === 0
    cCtx.fillStyle = isRed ? '#c80808' : '#e6e9ef'
    cCtx.fillRect(x, 0, segW - 2, 19)
    cCtx.fillRect(x, h - 19, segW - 2, 19)

    cCtx.fillStyle = 'rgba(0,0,0,0.42)'
    cCtx.fillRect(x + segW - 3, 0, 3, 19)
    cCtx.fillRect(x + segW - 3, h - 19, 3, 19)

    rCtx.fillStyle = '#9a9a9a'
    rCtx.fillRect(x, 0, segW, 19)
    rCtx.fillRect(x, h - 19, segW, 19)
  }

  const map = new THREE.CanvasTexture(colorCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.ClampToEdgeWrapping
  map.anisotropy = 8

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.wrapS = THREE.RepeatWrapping
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping
  roughnessMap.anisotropy = 8

  return { map, roughnessMap }
}
