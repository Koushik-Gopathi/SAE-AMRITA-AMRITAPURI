import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  useGLTF,
  OrbitControls,
  ContactShadows,
  Environment,
  Lightformer,
  Center
} from '@react-three/drei'
import * as THREE from 'three'
import { HERO_MODELS } from './models.js'

// The first model loads straight away; the others download quietly a few seconds
// later, so they don't compete with the first page load but switching is still instant.
useGLTF.preload(HERO_MODELS[0].url)
if (typeof window !== 'undefined') {
  const later = () => HERO_MODELS.slice(1).forEach((m) => useGLTF.preload(m.url))
  window.setTimeout(() => (window.requestIdleCallback ? window.requestIdleCallback(later) : later()), 3000)
}
import { buildDriver, DRIVER_NAME } from './driver.js'
import { buildLettering, LETTERING_NAME } from './lettering.js'

// Renders one hero model (F1 car, bike or rocket — see models.js).
// Every model is scaled to its configured size so they all fill the hero the same way.
function HeroModel({ config }) {
  const { scene } = useGLTF(config.url)
  const [livery, setLivery] = useState(0)
  const boost = useRef(0)
  const wheels = useRef([])
  const paints = useRef({})
  const motion = useRef(null)
  const appear = useRef(null)
  const appearT = useRef(0)

  const { scale, size } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const dims = box.getSize(new THREE.Vector3())
    const fit = config.fitAxis ? dims[config.fitAxis] : Math.max(dims.x, dims.y, dims.z)
    const s = config.size / fit
    return { scale: s, size: dims.multiplyScalar(s) }
  }, [scene, config])

  useEffect(() => {
    wheels.current = (config.wheels || []).map((n) => scene.getObjectByName(n)).filter(Boolean)

    // Paint: one shared material per paint slot, so every body part that uses
    // it (body, wings, …) changes colour together.
    const slotByName = Object.fromEntries(Object.entries(config.paintMaterials || {}).map(([slot, name]) => [name, slot]))
    paints.current = {}
    scene.traverse((o) => {
      if (!o.isMesh) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      mats.forEach((m, i) => {
        const slot = slotByName[m.name]
        if (!slot) return
        if (!paints.current[slot]) paints.current[slot] = m.clone()
        if (Array.isArray(o.material)) o.material[i] = paints.current[slot]
        else o.material = paints.current[slot]
      })
    })

    if (config.driver && !scene.getObjectByName(DRIVER_NAME)) scene.add(buildDriver())
    if (config.lettering && !scene.getObjectByName(LETTERING_NAME)) scene.add(buildLettering(config.lettering))
  }, [scene, config])

  useEffect(() => {
    const colours = config.liveries?.[livery]
    if (!colours) return
    Object.entries(colours).forEach(([slot, colour]) => paints.current[slot]?.color.set(colour))
  }, [livery, config])

  useFrame((_, dt) => {
    // Grow in gently when this model is switched to.
    if (appear.current && appearT.current < 1) {
      appearT.current = Math.min(1, appearT.current + dt * 2.2)
      const e = 1 - Math.pow(1 - appearT.current, 3)
      appear.current.scale.setScalar(0.82 + 0.18 * e)
    }

    boost.current *= 0.97
    const b = boost.current

    // F1: wheels spin, faster after a click. Axle runs along the wheel's local X axis.
    const speed = 1.5 + b * 25
    wheels.current.forEach((w) => w.children.forEach((c) => (c.rotation.x -= speed * dt)))

    // Bike / rocket: a click lifts the model and lets it settle back (sin goes 0 → 1 → 0).
    if (motion.current) {
      const lift = Math.sin(Math.min(b, 1) * Math.PI)
      if (config.click === 'wheelie') motion.current.rotation.x = -lift * 0.42
      if (config.click === 'launch') motion.current.position.y = lift * 1.1
    }
  })

  const onClick = (e) => {
    e.stopPropagation()
    boost.current = 1
    if (config.click === 'livery') setLivery((l) => (l + 1) % config.liveries.length)
  }

  // Wheelies pivot on the rear contact point; everything else on its centre.
  const pivot = config.click === 'wheelie' ? [0, -size.y / 2, -size.z / 2] : [0, 0, 0]

  return (
    <>
      <group ref={appear} scale={0.82}>
      <group position={pivot}>
        <group ref={motion}>
          <group position={pivot.map((v) => -v)}>
            <Center>
              <primitive
                object={scene}
                scale={scale}
                onClick={onClick}
                onPointerOver={() => (document.body.style.cursor = 'pointer')}
                onPointerOut={() => (document.body.style.cursor = '')}
              />
            </Center>
          </group>
        </group>
      </group>
      </group>
      {/* Baked over the first second (while the model grows in), then left as is: re-rendering
          the shadow every frame cost a whole extra render pass. */}
      <ContactShadows frames={60} position={[0, -size.y / 2 + 0.02, 0]} opacity={0.45} scale={9} blur={2.4} far={2} />
    </>
  )
}

export default function Car3D({ model = HERO_MODELS[0] }) {
  // Only render while the hero is on screen; scrolling the rest of the page then
  // doesn't share the GPU with a 3D scene nobody can see.
  const wrapRef = useRef(null)
  const [onScreen, setOnScreen] = useState(true)

  useEffect(() => {
    const el = wrapRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapRef} style={{ width: '100%', height: '100%' }}>
    <Canvas
      frameloop={onScreen ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [6.5, 2.6, 7.5], fov: 30 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    >
      <Suspense fallback={null}>
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2} position={[0, 5, 0]} scale={[10, 10, 1]} rotation={[Math.PI / 2, 0, 0]} />
          <Lightformer form="rect" intensity={1.5} position={[5, 2, 5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.5} position={[-5, 2, -5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        </Environment>
        <directionalLight position={[5, 6, 3]} intensity={1.3} />
      </Suspense>
      <Suspense fallback={null}>
        <HeroModel key={model.id} config={model} />
      </Suspense>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={1.2}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2.05}
      />
    </Canvas>
    </div>
  )
}
