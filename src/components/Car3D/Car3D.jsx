import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  useGLTF,
  OrbitControls,
  ContactShadows,
  Environment,
  Lightformer,
} from '@react-three/drei'
import * as THREE from 'three'
import { HERO_MODELS, HERO_FOV, HERO_BASE_CAM_POS, computeHeroCamPos } from './models.js'
import { buildDriver, DRIVER_NAME } from './driver.js'

// Renders the realistic 3D F1 car hero model.
function HeroModel({ config }) {
  const { scene } = useGLTF(config.url)
  const [livery, setLivery] = useState(0)
  const boost = useRef(0)
  const wheels = useRef([])
  const paints = useRef({})

  const { clonedScene, scale, offset, size } = useMemo(() => {
    const copy = scene.clone(true)
    const rawBox = new THREE.Box3().setFromObject(copy)
    const rawDims = rawBox.getSize(new THREE.Vector3())
    const fit = config.fitAxis ? rawDims[config.fitAxis] : Math.max(rawDims.x, rawDims.y, rawDims.z)
    const s = config.size / (fit || 1)

    const slotByName = Object.fromEntries(
      Object.entries(config.paintMaterials || {}).map(([slot, name]) => [name, slot]),
    )
    const paintMap = {}
    copy.traverse((o) => {
      if (!o.isMesh) return
      o.castShadow = true
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      mats.forEach((m, i) => {
        const slot = slotByName[m.name]
        if (!slot) return
        if (!paintMap[slot]) paintMap[slot] = m.clone()
        if (Array.isArray(o.material)) o.material[i] = paintMap[slot]
        else o.material = paintMap[slot]
      })
    })

    if (config.driver && !copy.getObjectByName(DRIVER_NAME)) {
      copy.add(buildDriver())
    }

    const defaultLivery = config.liveries?.[0]
    if (defaultLivery) {
      Object.entries(defaultLivery).forEach(([slot, colour]) => paintMap[slot]?.color.set(colour))
    }

    const finalBox = new THREE.Box3().setFromObject(copy)
    const center = finalBox.getCenter(new THREE.Vector3())
    const finalDims = finalBox.getSize(new THREE.Vector3())

    return {
      clonedScene: copy,
      scale: s,
      offset: [-center.x * s, -center.y * s, -center.z * s],
      size: finalDims.multiplyScalar(s),
    }
  }, [scene, config])

  useEffect(() => {
    wheels.current = (config.wheels || []).map((n) => clonedScene.getObjectByName(n)).filter(Boolean)

    const slotByName = Object.fromEntries(
      Object.entries(config.paintMaterials || {}).map(([slot, name]) => [name, slot]),
    )
    paints.current = {}
    clonedScene.traverse((o) => {
      if (!o.isMesh) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      mats.forEach((m) => {
        const slot = slotByName[m.name]
        if (slot && !paints.current[slot]) paints.current[slot] = m
      })
    })
  }, [clonedScene, config])

  useEffect(() => {
    const colours = config.liveries?.[livery]
    if (!colours) return
    Object.entries(colours).forEach(([slot, colour]) => paints.current[slot]?.color.set(colour))
  }, [livery, config])

  useFrame((_, dt) => {
    boost.current *= 0.97
    const b = boost.current

    // Positive rotation around local +X rolls tyres forward (+Z).
    const speed = 1.5 + b * 25
    wheels.current.forEach((w) => w.children.forEach((c) => (c.rotation.x += speed * dt)))
  })

  const onClick = (e) => {
    e.stopPropagation()
    boost.current = 1
    if (config.click === 'livery') setLivery((l) => (l + 1) % config.liveries.length)
  }

  return (
    <>
      <primitive
        object={clonedScene}
        scale={scale}
        position={offset}
        onClick={onClick}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      />
      <ContactShadows position={[0, -size.y / 2 + 0.02, 0]} opacity={0.45} scale={9} blur={2.4} far={2} />
    </>
  )
}

/**
 * Keeps the parked hero camera distance matched to the container aspect ratio so
 * the full car never clips when auto-rotating or on narrow screens.
 */
function ResponsiveCameraRig() {
  const { camera, size } = useThree()

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    const [tx, ty, tz] = computeHeroCamPos(aspect)
    const targetDist = Math.hypot(tx, ty, tz)
    const curDist = camera.position.length()
    if (curDist > 0.001) {
      camera.position.multiplyScalar(targetDist / curDist)
    } else {
      camera.position.set(tx, ty, tz)
    }
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  return null
}

export default function Car3D({ model = HERO_MODELS[0], active = true }) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: HERO_BASE_CAM_POS, fov: HERO_FOV }}
      gl={{ alpha: true, antialias: true }}
    >
      <ResponsiveCameraRig />
      <Suspense fallback={null}>
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2.2} position={[0, 5, 0]} scale={[10, 10, 1]} rotation={[Math.PI / 2, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} position={[5, 2, 5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} position={[-5, 2, -5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        </Environment>
        <directionalLight position={[5, 6, 3]} intensity={1.35} castShadow />
        <HeroModel config={model} />
      </Suspense>

      <OrbitControls
        enabled={active}
        enableZoom={false}
        enablePan={false}
        autoRotate={active}
        autoRotateSpeed={1.2}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2.05}
      />
    </Canvas>
  )
}
