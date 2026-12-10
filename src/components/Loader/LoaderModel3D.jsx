import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { buildDriver, DRIVER_NAME } from '../Car3D/driver.js'

const HERO_FOV = 30
const HERO_CAM_POS = [6.5, 2.6, 7.5]

const R_DONUT = 6.8
const R_FINAL = 3.5

const SMOKE_POOL_SIZE = 34
const SMOKE_INDICES = Array.from({ length: SMOKE_POOL_SIZE }, (_, i) => i)

const STREAK_COUNT = 16
const STREAK_INDICES = Array.from({ length: STREAK_COUNT }, (_, i) => i)

const clamp01 = (t) => Math.min(Math.max(t, 0), 1)
const smoothstep = (t) => {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}
const smootherstep = (t) => {
  const x = clamp01(t)
  return x * x * x * (x * (x * 6 - 15) + 10)
}
const lerp = (a, b, t) => a + (b - a) * t

function quadBezier(p0, p1, p2, t) {
  const mt = 1 - t
  return [
    mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
    mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
  ]
}

function cubicBezier(p0, p1, p2, p3, t) {
  const mt = 1 - t
  const mt2 = mt * mt
  const t2 = t * t
  return [
    mt2 * mt * p0[0] + 3 * mt2 * t * p1[0] + 3 * mt * t2 * p2[0] + t2 * t * p3[0],
    mt2 * mt * p0[1] + 3 * mt2 * t * p1[1] + 3 * mt * t2 * p2[1] + t2 * t * p3[1],
  ]
}

/**
 * Builds an arc-length parameterized lookup table for the entire track so speed
 * transitions across entry -> donut -> sweeping exit -> hero park are C2-smooth.
 */
function buildTrackLUT(hasHeroTarget) {
  const samples = 440
  const pts = []
  const cumLen = new Float64Array(samples + 1)

  const evalRaw = (u) => {
    if (u < 0.16) {
      const t = u / 0.16
      return quadBezier([-26, 16], [-10, R_DONUT], [0, R_DONUT], t)
    }
    if (u < 0.48) {
      const t = (u - 0.16) / 0.32
      const theta = Math.PI / 2 - t * Math.PI * 2
      return [R_DONUT * Math.cos(theta), R_DONUT * Math.sin(theta)]
    }
    if (u < 0.68) {
      // Sweep smoothly out to the right side of the screen (C1 tangent from donut)
      const t = (u - 0.48) / 0.20
      return cubicBezier([0, R_DONUT], [6.8, R_DONUT], [11.2, 2.8], [10.2, -3.2], t)
    }
    // Curve continuously back in from the right side onto the main page hero
    const t = (u - 0.68) / 0.32
    if (hasHeroTarget) {
      return cubicBezier([10.2, -3.2], [9.3, -8.6], [0, -5.2], [0, 0], t)
    }
    return cubicBezier([10.2, -3.2], [8.5, -7.2], [0, 2], [0, 24], t)
  }

  let donutStartDist = 0
  let donutEndDist = 0
  let rightTurnEndDist = 0

  for (let i = 0; i <= samples; i++) {
    const u = i / samples
    const p = evalRaw(u)
    pts.push(p)
    if (i > 0) {
      const dx = p[0] - pts[i - 1][0]
      const dz = p[1] - pts[i - 1][1]
      cumLen[i] = cumLen[i - 1] + Math.hypot(dx, dz)
    }
    if (Math.abs(u - 0.16) < 0.5 / samples) donutStartDist = cumLen[i]
    if (Math.abs(u - 0.48) < 0.5 / samples) donutEndDist = cumLen[i]
    if (Math.abs(u - 0.68) < 0.5 / samples) rightTurnEndDist = cumLen[i]
  }

  const totalLen = cumLen[samples] || 1
  const normCum = new Float64Array(samples + 1)
  for (let i = 0; i <= samples; i++) {
    normCum[i] = cumLen[i] / totalLen
  }

  // Smooth velocity curve: crisp drive through donut & right exit, then smooth brake into grid.
  const speedSteps = 240
  const distByP = new Float64Array(speedSteps + 1)
  const speedByP = new Float64Array(speedSteps + 1)
  let accum = 0
  for (let i = 0; i <= speedSteps; i++) {
    const p = i / speedSteps
    let v = 1
    if (hasHeroTarget) {
      if (p < 0.64) {
        v = 1.05 + 0.16 * Math.sin(clamp01((p - 0.36) / 0.28) * Math.PI)
      } else {
        const b = (p - 0.64) / 0.36
        v = 1.05 * 0.5 * (1 + Math.cos(Math.PI * b))
      }
    } else {
      v = 1.12
    }
    speedByP[i] = v
    if (i > 0) {
      accum += (speedByP[i - 1] + v) * 0.5
      distByP[i] = accum
    }
  }
  const totalSpeedArea = accum || 1
  for (let i = 0; i <= speedSteps; i++) {
    distByP[i] /= totalSpeedArea
  }

  const sampleAtNormDist = (s) => {
    const target = clamp01(s)
    let lo = 0
    let hi = samples
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1
      if (normCum[mid] <= target) lo = mid
      else hi = mid
    }
    const span = normCum[hi] - normCum[lo] || 1
    const f = clamp01((target - normCum[lo]) / span)
    return [lerp(pts[lo][0], pts[hi][0], f), lerp(pts[lo][1], pts[hi][1], f)]
  }

  const dStart = donutStartDist / totalLen
  const dEnd = donutEndDist / totalLen
  const eEnd = rightTurnEndDist / totalLen

  return {
    evaluate(p) {
      const clampedP = clamp01(p)
      const idxFloat = clampedP * speedSteps
      const i0 = Math.min(Math.floor(idxFloat), speedSteps)
      const i1 = Math.min(i0 + 1, speedSteps)
      const frac = idxFloat - i0

      const s = lerp(distByP[i0], distByP[i1], frac)
      const instSpeed = lerp(speedByP[i0], speedByP[i1], frac)
      const pos = sampleAtNormDist(s)

      let yaw = 0
      if (hasHeroTarget && s > 0.996) {
        yaw = 0
      } else {
        const eps = 0.0025
        const ahead = sampleAtNormDist(Math.min(s + eps, 1))
        const behind = sampleAtNormDist(Math.max(s - eps, 0))
        yaw = Math.atan2(ahead[0] - behind[0], ahead[1] - behind[1])
      }

      const loopT = clamp01((s - dStart) / Math.max(dEnd - dStart, 0.001))
      const inDonut = s >= dStart && s <= dEnd
      const inExit = s > dEnd && s <= eEnd

      let drift = 0
      if (inDonut) {
        drift = smoothstep(loopT / 0.14)
      } else if (inExit) {
        const exT = (s - dEnd) / Math.max(eEnd - dEnd, 0.001)
        drift = 1 - smoothstep(exT / 0.55)
      }

      const wobble = Math.sin(p * 44) * 0.035 * drift
      const driftRad = ((34 * Math.PI) / 180) * drift + wobble

      return {
        x: pos[0],
        z: pos[1],
        yaw: yaw + driftRad,
        drift,
        speed: instSpeed,
        loopT,
      }
    },
  }
}

function readThemeColor(varName, fallback) {
  if (typeof window === 'undefined') return fallback
  const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim()
  return val || fallback
}

function createGlowTexture(colorHex) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  const col = new THREE.Color(colorHex)
  const r = Math.round(col.r * 255)
  const g = Math.round(col.g * 255)
  const b = Math.round(col.b * 255)
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.92)`)
  grad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, 0.28)`)
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function buildRingStripGeometry(radius, halfWidth, segments) {
  const positions = new Float32Array(segments * 6 * 3)
  let ptr = 0
  const rIn = radius - halfWidth
  const rOut = radius + halfWidth

  for (let i = 0; i < segments; i++) {
    const a0 = Math.PI / 2 - (i / segments) * Math.PI * 2
    const a1 = Math.PI / 2 - ((i + 1) / segments) * Math.PI * 2

    const c0 = Math.cos(a0)
    const s0 = Math.sin(a0)
    const c1 = Math.cos(a1)
    const s1 = Math.sin(a1)

    positions[ptr++] = rIn * c0
    positions[ptr++] = 0
    positions[ptr++] = rIn * s0
    positions[ptr++] = rOut * c0
    positions[ptr++] = 0
    positions[ptr++] = rOut * s0
    positions[ptr++] = rOut * c1
    positions[ptr++] = 0
    positions[ptr++] = rOut * s1

    positions[ptr++] = rIn * c0
    positions[ptr++] = 0
    positions[ptr++] = rIn * s0
    positions[ptr++] = rOut * c1
    positions[ptr++] = 0
    positions[ptr++] = rOut * s1
    positions[ptr++] = rIn * c1
    positions[ptr++] = 0
    positions[ptr++] = rIn * s1
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setDrawRange(0, 0)
  return geo
}

function StageContent({ vehicle, progress, hasHeroTarget, onReady, reducedMotion }) {
  const { model } = vehicle
  const { scene } = useGLTF(model.url)
  const { camera, size } = useThree()

  const rootRef = useRef(null)
  const chassisRef = useRef(null)
  const wheelsRef = useRef([])
  const shadowWrapRef = useRef(null)
  const liveShadowMatRef = useRef(null)

  const ambientRef = useRef(null)
  const floorMatRef = useRef(null)
  const markGeosRef = useRef([])
  const markMatsRef = useRef([])
  const puffMeshesRef = useRef([])
  const streakMeshesRef = useRef([])

  const track = useMemo(() => buildTrackLUT(hasHeroTarget), [hasHeroTarget])

  const puffsState = useRef(
    Array.from({ length: SMOKE_POOL_SIZE }, () => ({
      active: false,
      age: 0,
      life: 0.65,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      baseScale: 1,
    })),
  )
  const puffCursor = useRef(0)
  const lastPuffTime = useRef(0)

  const streakSeeds = useMemo(
    () =>
      STREAK_INDICES.map((i) => ({
        laneX: ((i % 2 === 0 ? 1 : -1) * (1.3 + ((i * 37) % 10) * 0.16)),
        heightY: -0.25 + ((i * 19) % 7) * 0.14,
        phase: (i / STREAK_COUNT) * 6.5,
        speed: 8 + (i % 4) * 2,
        isRed: i % 3 === 0,
      })),
    [],
  )

  const lookTarget = useMemo(() => new THREE.Vector3(0, 0, 0), [])

  // Clone and configure the F1 GLTF scene identically to Car3D/HeroModel without mutating the cache.
  const { clonedScene, scale, offset, modelSize } = useMemo(() => {
    const copy = scene.clone(true)

    const rawBox = new THREE.Box3().setFromObject(copy)
    const rawDims = rawBox.getSize(new THREE.Vector3())
    const fit = model.fitAxis ? rawDims[model.fitAxis] : Math.max(rawDims.x, rawDims.y, rawDims.z)
    const fitScale = model.size / (fit || 1)

    const slotByName = Object.fromEntries(
      Object.entries(model.paintMaterials || {}).map(([slot, name]) => [name, slot]),
    )
    const paints = {}
    copy.traverse((obj) => {
      if (!obj.isMesh) return
      obj.castShadow = true
      obj.receiveShadow = true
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

    const finalBox = new THREE.Box3().setFromObject(copy)
    const center = finalBox.getCenter(new THREE.Vector3())
    const finalDims = finalBox.getSize(new THREE.Vector3())

    return {
      clonedScene: copy,
      scale: fitScale,
      offset: [-center.x * fitScale, -center.y * fitScale, -center.z * fitScale],
      modelSize: finalDims.multiplyScalar(fitScale),
    }
  }, [scene, model])

  const groundY = -modelSize.y / 2

  const { glowTexture, markGeos, markColor, puffColor, markSegments } = useMemo(() => {
    const floorHex = readThemeColor('--loader-floor', '#141418')
    const marksHex = readThemeColor('--loader-marks', '#26262B')
    const isLight = document.documentElement.getAttribute('data-theme') === 'light'
    const puffHex = isLight ? '#8a8e99' : '#d8dae4'

    const segs = 128
    const radii = [R_DONUT + 0.15, R_DONUT + 0.95]

    return {
      glowTexture: createGlowTexture(floorHex),
      markGeos: radii.map((r) => buildRingStripGeometry(r, 0.17, segs)),
      markColor: marksHex,
      puffColor: puffHex,
      markSegments: segs,
    }
  }, [])

  useEffect(() => {
    markGeosRef.current = markGeos
    return () => {
      glowTexture.dispose()
      markGeos.forEach((g) => g.dispose())
    }
  }, [glowTexture, markGeos])

  useEffect(() => {
    wheelsRef.current = (model.wheels || []).map((name) => clonedScene.getObjectByName(name)).filter(Boolean)
    onReady?.()
  }, [clonedScene, model, onReady])

  useFrame((state, dt) => {
    const p = progress.get()
    const motion = track.evaluate(p)

    // 1. Update car transform + realistic body roll & brake pitch
    if (rootRef.current) {
      rootRef.current.position.set(motion.x, 0, motion.z)
      rootRef.current.rotation.y = motion.yaw
    }

    if (chassisRef.current) {
      const brakeCurve = Math.sin(clamp01((p - 0.68) / 0.30) * Math.PI)
      chassisRef.current.rotation.z = -0.05 * motion.drift
      chassisRef.current.rotation.x = 0.032 * brakeCurve
    }

    // 2. Smooth wheel spin slowing into hero idle spin
    const wheelSpeed = lerp(1.5, 20, clamp01(motion.speed / 1.15))
    wheelsRef.current.forEach((w) => w.children.forEach((c) => (c.rotation.x -= wheelSpeed * dt)))

    // 3. Subtle aerodynamic speed streaks behind the car
    const streakAlpha =
      !reducedMotion && p > 0.05 && p < 0.88
        ? smoothstep((p - 0.05) / 0.1) * (1 - smoothstep((p - 0.62) / 0.24))
        : 0
    for (let i = 0; i < STREAK_COUNT; i++) {
      const mesh = streakMeshesRef.current[i]
      if (!mesh) continue
      if (streakAlpha <= 0.01) {
        mesh.visible = false
        continue
      }
      const s = streakSeeds[i]
      const travel = ((state.clock.elapsedTime * s.speed + s.phase) % 6.5) - 0.4
      mesh.visible = true
      mesh.position.set(s.laneX, s.heightY, -1.6 - travel)
      mesh.material.opacity = streakAlpha * (s.isRed ? 0.3 : 0.16) * (1 - travel / 6.5)
    }

    // 4. Dramatic angled helicopter shot -> low 3/4 F1 hero perspective
    const aspect = size.width / Math.max(size.height, 1)
    const fovKick = reducedMotion ? 0 : 4.0 * Math.sin(clamp01((p - 0.38) / 0.58) * Math.PI)
    camera.fov = HERO_FOV + fovKick

    const tanHalfFov = Math.tan((HERO_FOV * Math.PI) / 360)
    const minYForV = 8.4 / tanHalfFov
    const minYForH = 10.6 / (tanHalfFov * Math.max(aspect, 0.35))
    const topCamY = Math.max(25, minYForV, minYForH)
    const topCamZ = topCamY * 0.45

    const camT = smootherstep((p - 0.42) / 0.52)
    const camYEase = smootherstep(camT)

    camera.position.set(
      lerp(0, HERO_CAM_POS[0], camT),
      lerp(topCamY, HERO_CAM_POS[1], camYEase),
      lerp(topCamZ, HERO_CAM_POS[2], camT),
    )

    const lookLead = Math.sin(camT * Math.PI) * 0.16
    lookTarget.set(motion.x * lookLead, 0, motion.z * lookLead)
    camera.lookAt(lookTarget)

    // 5. Shift framing smoothly from full-screen center -> .home__model
    const targetEl = hasHeroTarget ? document.querySelector('.home__model') : null
    const rect = targetEl ? targetEl.getBoundingClientRect() : null
    const boxT = rect && rect.width > 0 && rect.height > 0 ? smootherstep((p - 0.48) / 0.48) : 0

    if (boxT > 0 && rect) {
      const curW = lerp(size.width, rect.width, boxT)
      const curH = lerp(size.height, rect.height, boxT)
      const curCX = lerp(size.width / 2, rect.left + rect.width / 2, boxT)
      const curCY = lerp(size.height / 2, rect.top + rect.height / 2, boxT)
      const curLeft = curCX - curW / 2
      const curTop = curCY - curH / 2

      camera.aspect = curW / curH
      camera.setViewOffset(curW, curH, -curLeft, -curTop, size.width, size.height)
    } else {
      camera.aspect = aspect
      camera.clearViewOffset()
    }
    camera.updateProjectionMatrix()

    // 6. Ground marks, glow, live shadow, and handoff ContactShadows
    const groundFade = 1 - smoothstep((p - 0.50) / 0.24)
    if (ambientRef.current) {
      ambientRef.current.intensity = 0.28 * (1 - camT)
    }
    if (floorMatRef.current) {
      floorMatRef.current.opacity = groundFade
    }
    markMatsRef.current.forEach((mat) => {
      if (mat) mat.opacity = 0.88 * groundFade
    })
    const drawCount = Math.floor(motion.loopT * markSegments) * 6
    markGeosRef.current.forEach((geo) => geo.setDrawRange(0, drawCount))

    if (liveShadowMatRef.current) {
      liveShadowMatRef.current.opacity = 0.34 * (1 - smoothstep((p - 0.72) / 0.20))
    }
    if (shadowWrapRef.current) {
      shadowWrapRef.current.visible = p > 0.70 && hasHeroTarget
    }

    // 7. 3D tyre smoke puffs during drift
    const now = performance.now()
    if (motion.drift > 0.25 && !reducedMotion && now - lastPuffTime.current > 20) {
      lastPuffTime.current = now
      const cosY = Math.cos(motion.yaw)
      const sinY = Math.sin(motion.yaw)
      const rearZ = -1.85

      for (const side of [-0.95, 0.95]) {
        const slot = puffsState.current[puffCursor.current % SMOKE_POOL_SIZE]
        puffCursor.current += 1
        slot.active = true
        slot.age = 0
        slot.life = 0.55 + Math.random() * 0.22
        slot.x = motion.x + side * cosY + rearZ * sinY + (Math.random() - 0.5) * 0.24
        slot.y = groundY + 0.22
        slot.z = motion.z - side * sinY + rearZ * cosY + (Math.random() - 0.5) * 0.24
        slot.vx = (Math.random() - 0.5) * 0.65
        slot.vy = 1.05 + Math.random() * 0.65
        slot.vz = (Math.random() - 0.5) * 0.65
        slot.baseScale = 0.55 + Math.random() * 0.35
      }
    }

    for (let i = 0; i < SMOKE_POOL_SIZE; i++) {
      const mesh = puffMeshesRef.current[i]
      const puff = puffsState.current[i]
      if (!mesh) continue
      if (!puff.active) {
        mesh.visible = false
        continue
      }
      puff.age += dt
      if (puff.age >= puff.life) {
        puff.active = false
        mesh.visible = false
        continue
      }
      const k = puff.age / puff.life
      puff.x += puff.vx * dt
      puff.y += puff.vy * dt
      puff.z += puff.vz * dt
      mesh.visible = true
      mesh.position.set(puff.x, puff.y, puff.z)
      mesh.scale.setScalar(puff.baseScale * (1 + k * 3.4))
      mesh.material.opacity = 0.26 * (1 - k) * (1 - smoothstep((p - 0.64) / 0.22))
    }
  })

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.28} />

      {/* Ground glow, tyre marks, and live shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY - 0.02, 0]}>
        <planeGeometry args={[26, 26]} />
        <meshBasicMaterial ref={floorMatRef} map={glowTexture} transparent depthWrite={false} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY + 0.005, 0]} receiveShadow>
        <planeGeometry args={[52, 52]} />
        <shadowMaterial ref={liveShadowMatRef} transparent opacity={0.34} />
      </mesh>

      <group position={[0, groundY + 0.012, 0]}>
        {markGeos.map((geo, idx) => (
          <mesh key={idx} geometry={geo}>
            <meshBasicMaterial
              ref={(el) => {
                markMatsRef.current[idx] = el
              }}
              color={markColor}
              transparent
              opacity={0.88}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* 3D smoke puff pool */}
      <group>
        {SMOKE_INDICES.map((idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              puffMeshesRef.current[idx] = el
            }}
            visible={false}
          >
            <sphereGeometry args={[0.3, 10, 8]} />
            <meshBasicMaterial color={puffColor} transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* Moving realistic F1 car + aerodynamic speed streaks */}
      <group ref={rootRef} position={[-26, 0, 16]}>
        <group ref={chassisRef}>
          <primitive object={clonedScene} scale={scale} position={offset} />
        </group>

        <group>
          {STREAK_INDICES.map((idx) => (
            <mesh
              key={idx}
              ref={(el) => {
                streakMeshesRef.current[idx] = el
              }}
              visible={false}
            >
              <boxGeometry args={[0.04, 0.015, 2.8]} />
              <meshBasicMaterial
                color={streakSeeds[idx].isRed ? '#ff2a2a' : '#e5e7eb'}
                transparent
                opacity={0}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Hero contact shadow fades in at the landing spot */}
      <group ref={shadowWrapRef} visible={false}>
        <ContactShadows position={[0, groundY + 0.02, 0]} opacity={0.45} scale={9} blur={2.4} far={2} />
      </group>
    </>
  )
}

export default function LoaderModel3D({ vehicle, progress, hasHeroTarget, onReady, reducedMotion }) {
  return (
    <div className="loader__canvas-wrap" aria-hidden="true">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 26, 12], fov: HERO_FOV }}
        gl={{ alpha: true, antialias: true }}
      >
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2.2} position={[0, 5, 0]} scale={[10, 10, 1]} rotation={[Math.PI / 2, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} position={[5, 2, 5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} position={[-5, 2, -5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        </Environment>
        <directionalLight
          position={[5, 6, 3]}
          intensity={1.35}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
        />
        <Suspense fallback={null}>
          <StageContent
            vehicle={vehicle}
            progress={progress}
            hasHeroTarget={hasHeroTarget}
            onReady={onReady}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
