import * as THREE from 'three'

// A seated race driver for the F1 model, built from simple shapes.
// Coordinates are in the F1 model's own space: +z is forward, the steering
// wheel sits at about (0, 0.6, 0.47) and the cockpit opening spans z -0.3..0.6.

export const DRIVER_NAME = 'SAE_DRIVER'

const SUIT = '#d90000'
const HELMET = '#f5f5f5'
const DARK = '#0b0b0d'

function limb(from, to, radius, material) {
  const a = new THREE.Vector3(...from)
  const b = new THREE.Vector3(...to)
  const dir = b.clone().sub(a)
  const length = dir.length()
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(length - radius * 2, 0.01), 6, 12), material)
  mesh.position.copy(a.clone().add(b).multiplyScalar(0.5))
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  return mesh
}

export function buildDriver() {
  const suit = new THREE.MeshStandardMaterial({ color: SUIT, roughness: 0.62, metalness: 0.05 })
  const helmetPaint = new THREE.MeshPhysicalMaterial({ color: HELMET, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 })
  const stripe = new THREE.MeshPhysicalMaterial({ color: SUIT, roughness: 0.25, clearcoat: 1 })
  const visor = new THREE.MeshPhysicalMaterial({ color: DARK, roughness: 0.05, metalness: 0.6, clearcoat: 1 })
  const dark = new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.7 })

  const driver = new THREE.Group()
  driver.name = DRIVER_NAME

  // Helmet: shell, visor band and a red stripe front-to-back over the top.
  const helmet = new THREE.Group()
  helmet.position.set(0, 0.86, -0.12)
  helmet.rotation.x = -0.12 // leaning back slightly, as in a real seat
  helmet.scale.set(0.92, 1, 1.1)
  const R = 0.135
  helmet.add(new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), helmetPaint))
  helmet.add(
    new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 40, 12, Math.PI / 2 - 0.8, 1.6, 1.12, 0.42), visor),
  )
  helmet.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 8, 20, Math.PI / 2 - 0.13, 0.26, 0, 1.12), stripe))
  helmet.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 8, 24, (3 * Math.PI) / 2 - 0.13, 0.26, 0, 1.75), stripe))
  driver.add(helmet)

  // Neck / HANS collar
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.09, 20), dark)
  neck.position.set(0, 0.735, -0.14)
  driver.add(neck)

  // Torso, reclined in the seat (mostly hidden inside the cockpit)
  driver.add(limb([0, 0.4, -0.3], [0, 0.66, -0.17], 0.16, suit))

  // Arms from the shoulders to the steering-wheel grips, with gloves
  for (const s of [1, -1]) {
    const shoulder = [s * 0.17, 0.64, -0.14]
    const elbow = [s * 0.2, 0.55, 0.14]
    const hand = [s * 0.13, 0.6, 0.43]
    driver.add(limb(shoulder, elbow, 0.055, suit))
    driver.add(limb(elbow, hand, 0.048, suit))
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), dark)
    glove.position.set(...hand)
    driver.add(glove)
  }

  driver.traverse((o) => {
    if (o.isMesh) o.castShadow = true
  })
  return driver
}
