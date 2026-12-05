import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  useGLTF,
  OrbitControls,
  ContactShadows,
  Environment,
  Lightformer,
  Center
} from '@react-three/drei'


// Model lives at /public/models/f1.glb
const MODEL_URL = '/models/f1.glb'

const LIVERIES = ['#E10600', '#172033', '#FF8000', '#0A7CFF']

// Part names inside this particular model. Change if you swap the file.
const PAINT_MATERIAL = 'EXT_PAINT_PRIMARY'
const WHEEL_NAMES = ['WHEEL_LF', 'WHEEL_RF', 'WHEEL_LR', 'WHEEL_RR']

function Car() {
  const { scene } = useGLTF(MODEL_URL)
  const [livery, setLivery] = useState(0)
  const boost = useRef(0)
  const wheels = useRef([])
  const paint = useRef(null)

  useEffect(() => {
    wheels.current = WHEEL_NAMES.map((n) => scene.getObjectByName(n)).filter(Boolean)

    scene.traverse((o) => {
      if (!o.isMesh) return
      o.castShadow = true
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      mats.forEach((m, i) => {
        if (m.name === PAINT_MATERIAL) {
          const c = m.clone()
          if (Array.isArray(o.material)) o.material[i] = c
          else o.material = c
          paint.current = c
        }
      })
    })
  }, [scene])

  useEffect(() => {
    if (paint.current) paint.current.color.set(LIVERIES[livery])
  }, [livery])

  useFrame((_, dt) => {
    boost.current *= 0.97
    const speed = 1.5 + boost.current * 25
    // axle runs along the wheel's local X axis
    wheels.current.forEach((w) => (w.children.forEach((c) => (c.rotation.x -= speed * dt))))
  })

  return (
    <Center>
      <primitive
        object={scene}
        onClick={(e) => {
          e.stopPropagation()
          boost.current = 1
          setLivery((l) => (l + 1) % LIVERIES.length)
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      />
    </Center>
  )
}

export default function Car3D() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [6.5, 2.6, 7.5], fov: 30 }}
      gl={{ alpha: true, antialias: true }}
    >
      <Suspense fallback={null}>
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2} position={[0, 5, 0]} scale={[10, 10, 1]} rotation={[Math.PI / 2, 0, 0]} />
          <Lightformer form="rect" intensity={1.5} position={[5, 2, 5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.5} position={[-5, 2, -5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        </Environment>
        <directionalLight position={[5, 6, 3]} intensity={1.3} castShadow />
        <group scale={1.1}>
          <Car />
        </group>
        <ContactShadows position={[0, -0.6, 0]} opacity={0.45} scale={9} blur={2.4} far={2} />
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
  )
}

useGLTF.preload(MODEL_URL)