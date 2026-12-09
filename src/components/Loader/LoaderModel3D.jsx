import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { buildDriver, DRIVER_NAME } from '../Car3D/driver.js'
import { buildLettering, LETTERING_NAME } from '../Car3D/lettering.js'

// Matches the SVG stage viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet".
const STAGE_W = 1000
const STAGE_H = 600
const CX = STAGE_W / 2
const CY = STAGE_H / 2

function StageOrthoCamera() {
  const { camera, size } = useThree()

  useEffect(() => {
    if (!camera.isOrthographicCamera) return
    const scale = Math.min(size.width / STAGE_W, size.height / STAGE_H) || 1
    const halfW = size.width / scale / 2
    const halfH = size.height / scale / 2

    camera.left = -halfW
    camera.right = halfW
    camera.top = halfH
    camera.bottom = -halfH
    camera.near = -500
    camera.far = 500
    camera.position.set(CX, CY, 200)
    camera.up.set(0, 1, 0)
    camera.lookAt(CX, CY, 0)
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  return null
}

function LoaderVehicleMesh({ vehicle, motionRef, onReady }) {
  const { model, targetLength } = vehicle
  const { scene } = useGLTF(model.url)
  const rootRef = useRef(null)
  const spinRef = useRef(null)
  const wheelsRef = useRef([])

  // Clone the GLTF scene so we never mutate the cached scene used by Home/Car3D.
  const { clonedScene, scale, offset } = useMemo(() => {
    const copy = scene.clone(true)

    // Apply default SAE livery, driver, and rocket lettering identically to Car3D.
    const slotByName = Object.fromEntries(
      Object.entries(model.paintMaterials || {}).map(([slot, name]) => [name, slot]),
    )
    const paints = {}
    copy.traverse((obj) => {
      if (!obj.isMesh) return
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      mats.forEach((mat, i) => {
        const slot = slotByName[mat.name]
        if (!slot) return
        if (!paints[slot]) paints[slot] = mat.clone()
        if (Array.isArray(obj.material)) obj.material[i] = paints[slot]
        else obj.material = paints[slot]
      })
    })
    const defaultLivery = model.liveries?.[0]
    if (defaultLivery) {
      Object.entries(defaultLivery).forEach(([slot, colour]) => paints[slot]?.color.set(colour))
    }
    if (model.driver && !copy.getObjectByName(DRIVER_NAME)) copy.add(buildDriver())
    if (model.lettering && !copy.getObjectByName(LETTERING_NAME)) copy.add(buildLettering(model.lettering))

    const box = new THREE.Box3().setFromObject(copy)
    const dims = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const lengthAxis = model.id === 'rocket' ? dims.y : dims.z
    const fitScale = targetLength / (lengthAxis || 1)

    return {
      clonedScene: copy,
      scale: fitScale,
      offset: [-center.x * fitScale, -center.y * fitScale, -center.z * fitScale],
    }
  }, [scene, model, targetLength])

  useEffect(() => {
    wheelsRef.current = (model.wheels || []).map((name) => clonedScene.getObjectByName(name)).filter(Boolean)
    onReady?.()
  }, [clonedScene, model, onReady])

  useFrame((state, dt) => {
    const group = rootRef.current
    if (!group) return

    const { x, y, angle, drift } = motionRef.current
    // Convert SVG y-down coordinates to Three.js y-up world coordinates.
    group.position.set(x, STAGE_H - y, 0)
    group.rotation.z = -(angle * Math.PI) / 180

    if (model.id === 'f1') {
      wheelsRef.current.forEach((w) => w.children.forEach((c) => (c.rotation.x -= 14 * dt)))
    }
    if (spinRef.current) {
      if (model.id === 'bike') {
        // Slight base lean so the 3D sport-bike silhouette reads clearly from above, plus corner lean during drift.
        spinRef.current.rotation.x = 0.48 + drift * 0.35
      } else if (model.id === 'rocket') {
        // Gentle roll along the rocket's flight axis so boosters and "SAE" lettering stay dynamic.
        spinRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 1.4) * 0.25
      }
    }
  })

  // Orient each model so its forward nose points along +X (direction of travel) with its top facing +Z (camera).
  const renderOrientedModel = () => {
    const primitive = <primitive object={clonedScene} scale={scale} position={offset} />

    if (model.id === 'rocket') {
      // Rocket nose is +Y; rotating -90deg around Z aligns +Y -> +X while +Z ("SAE" lettering) faces the camera.
      return (
        <group ref={spinRef}>
          <group rotation={[0, 0, -Math.PI / 2]}>{primitive}</group>
        </group>
      )
    }

    if (model.id === 'bike') {
      // Bike forward is +Z, up is +Y: Rx(+90deg) brings +Y -> +Z (camera), Rz(+90deg) points nose to +X.
      return (
        <group ref={spinRef}>
          <group rotation={[0, 0, Math.PI / 2]}>
            <group rotation={[Math.PI / 2, 0, 0]}>{primitive}</group>
          </group>
        </group>
      )
    }

    // F1 forward is +Z, up is +Y: top-down view aligned with travel direction +X.
    return (
      <group rotation={[0, 0, Math.PI / 2]}>
        <group rotation={[Math.PI / 2, 0, 0]}>{primitive}</group>
      </group>
    )
  }

  return (
    <group ref={rootRef} position={[-700, STAGE_H - 700, 0]}>
      {renderOrientedModel()}
    </group>
  )
}

export default function LoaderModel3D({ vehicle, motionRef, onReady }) {
  return (
    <div className="loader__canvas-wrap" aria-hidden="true">
      <Canvas
        orthographic
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
      >
        <StageOrthoCamera />
        <ambientLight intensity={0.65} />
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2} position={[0, 0, 5]} scale={[10, 10, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[5, 2, 5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.5} position={[-5, -2, 5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        </Environment>
        <directionalLight position={[400, 500, 600]} intensity={1.4} />
        <Suspense fallback={null}>
          <LoaderVehicleMesh vehicle={vehicle} motionRef={motionRef} onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  )
}
