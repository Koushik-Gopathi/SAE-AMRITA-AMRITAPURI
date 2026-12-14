import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { buildDriver, DRIVER_NAME } from '../Car3D/driver.js'

// Taken from Varshith's loader (varshith_branch, 84323ce). The camera numbers below come from
// that commit's Car3D/models.js; they live here so the hero car's file stays as it is.
const HERO_FOV = 30
const HERO_BASE_CAM_POS = [6.5, 2.6, 7.5]
function computeHeroCamPos(aspect = 1) {
  const heroScale = Math.max(1.16, 1.36 / Math.max(aspect, 0.45))
  return HERO_BASE_CAM_POS.map((v) => v * heroScale)
}

const R_DONUT = 6.8
const R_FINAL = 3.5

const SMOKE_POOL_SIZE = 180
const SMOKE_INDICES = Array.from({ length: SMOKE_POOL_SIZE }, (_, i) => i)

const DUST_POOL_SIZE = 140
const DUST_INDICES = Array.from({ length: DUST_POOL_SIZE }, (_, i) => i)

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
const normalizeAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const lerpAngle = (a, b, t) => a + normalizeAngle(b - a) * t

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
      const t = (u - 0.48) / 0.20
      if (hasHeroTarget) {
        // Sweep smoothly out to the right side of the screen (C1 tangent from donut)
        return cubicBezier([0, R_DONUT], [6.8, R_DONUT], [11.2, 2.8], [10.2, -3.2], t)
      }
      // Club pages: sweep smoothly out to the right screen edge (C1 tangent from donut)
      return cubicBezier([0, R_DONUT], [6.2, R_DONUT], [11.0, 2.4], [10.2, -2.5], t)
    }
    if (hasHeroTarget) {
      const t = (u - 0.68) / 0.32
      // Curve continuously back in from the right side onto the main page hero
      return cubicBezier([10.2, -3.2], [9.3, -8.6], [0, -5.2], [0, 0], t)
    }
    if (u < 0.85) {
      const t = (u - 0.68) / 0.17
      // Club pages: curve back from the right screen edge and turn down-left across center
      return cubicBezier([10.2, -2.5], [9.4, -7.4], [0.6, -4.4], [-0.4, 0.4], t)
    }
    const t = (u - 0.85) / 0.15
    // Drive down toward the camera and on past it, so the car fully leaves the frame
    // before the hero is uncovered.
    return cubicBezier([-0.4, 0.4], [-1.4, 5.2], [-3.4, 14], [-6.5, 26], t)
  }

  let donutStartDist = 0
  let donutEndDist = 0
  let exitDriftEndDist = 0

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
    if (Math.abs(u - 0.9) < 0.5 / samples) exitDriftEndDist = cumLen[i]
  }

  const totalLen = cumLen[samples] || 1
  const normCum = new Float64Array(samples + 1)
  for (let i = 0; i <= samples; i++) {
    normCum[i] = cumLen[i] / totalLen
  }

  // Smooth velocity curve: crisp drive through single donut & right exit, then exit sweep.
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
      v =
        p < 0.64
          ? 1.05 + 0.16 * Math.sin(clamp01((p - 0.36) / 0.28) * Math.PI)
          : lerp(1.05, 1.38, smoothstep((p - 0.64) / 0.36))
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
  const eEnd = exitDriftEndDist / totalLen
  const halfWheelbaseS = 2.2 / totalLen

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

      // Match the smooth circular turning feel across the hero U-turn by sampling
      // front/rear axle positions along the curve rather than a sharp hairpin point.
      const eps = hasHeroTarget
        ? lerp(0.004, halfWheelbaseS, smoothstep((s - 0.62) / 0.18))
        : 0.0025
      const ahead = sampleAtNormDist(Math.min(s + eps, 1))
      const behind = sampleAtNormDist(Math.max(s - eps, 0))
      let yaw = Math.atan2(ahead[0] - behind[0], ahead[1] - behind[1])
      if (hasHeroTarget && s > 0.975) {
        // Ease smoothly into parked +Z grid heading without snapping
        yaw = lerpAngle(yaw, 0, smoothstep((s - 0.975) / 0.025))
      }

      // Sample curvature over a slightly wider window for smooth front-wheel steering & body roll
      const cEps = 0.014
      const cAhead = sampleAtNormDist(Math.min(s + cEps, 1))
      const cBehind = sampleAtNormDist(Math.max(s - cEps, 0))
      const yawFwd = Math.atan2(cAhead[0] - pos[0], cAhead[1] - pos[1])
      const yawBack = Math.atan2(pos[0] - cBehind[0], pos[1] - cBehind[1])
      const dYaw = s > 0.02 && s < 0.985 ? normalizeAngle(yawFwd - yawBack) : 0
      const steerFade = hasHeroTarget ? 1 - smoothstep((s - 0.93) / 0.06) : 1
      const steer = Math.max(-0.32, Math.min(0.32, dYaw * 2.2)) * steerFade

      const loopT = clamp01((s - dStart) / Math.max(dEnd - dStart, 0.001))
      const inDonut = s >= dStart && s <= dEnd
      const inContinue = s > dEnd && s <= eEnd

      let drift = 0
      if (inDonut) {
        drift = smoothstep(loopT / 0.14)
      } else if (inContinue) {
        const exT = (s - dEnd) / Math.max(eEnd - dEnd, 0.001)
        // Keep smoke, dust, and drift active right through the sweeping exit turn
        drift = 1 - smoothstep(clamp01((exT - 0.18) / 0.82))
      }

      return {
        x: pos[0],
        z: pos[1],
        yaw,
        steer,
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

/**
 * Soft under-chassis + tyre contact footprint anchored at y = groundY so all four
 * wheels remain visually planted on the road throughout every corner.
 */
function createCarContactShadowTexture() {
  const w = 128
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.scale(1, 2.05)
  const core = ctx.createRadialGradient(0, 0, 8, 0, 0, 56)
  core.addColorStop(0, 'rgba(0, 0, 0, 0.72)')
  core.addColorStop(0.55, 'rgba(0, 0, 0, 0.36)')
  core.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.arc(0, 0, 56, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Generates a soft volumetric cloud texture (or granular dust burst when grainy=true)
 * so rotating-tyre smoke and track dust blend naturally without hard sphere edges.
 */
function createParticleTexture(grainy = false) {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const mid = size / 2

  if (grainy) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + (i % 3) * 0.4
      const dist = (i % 5) * 8.5
      const cx = mid + Math.cos(a) * dist
      const cy = mid + Math.sin(a) * dist
      const r = 10 + (i % 4) * 6
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
      g.addColorStop(0, 'rgba(255, 255, 255, 0.85)')
      g.addColorStop(0.55, 'rgba(255, 255, 255, 0.28)')
      g.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fill()
    }
  } else {
    const offsets = [
      [0, 0, 56, 0.72],
      [-14, -8, 38, 0.36],
      [15, -6, 36, 0.34],
      [-8, 13, 36, 0.32],
      [12, 12, 34, 0.3],
    ]
    for (const [ox, oy, r, a] of offsets) {
      const g = ctx.createRadialGradient(mid + ox, mid + oy, 0, mid + ox, mid + oy, r)
      g.addColorStop(0, `rgba(255, 255, 255, ${a})`)
      g.addColorStop(0.5, `rgba(255, 255, 255, ${a * 0.42})`)
      g.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(mid + ox, mid + oy, r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeParticlePool(count) {
  return Array.from({ length: count }, () => ({
    active: false,
    age: 0,
    life: 0.9,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    baseScale: 1,
    rot: 0,
    vRot: 0,
  }))
}

function stepParticlePool(
  meshes,
  pool,
  dt,
  fade,
  { grow, baseOpacity, gravity, groundY, drag = 0 },
) {
  const damp = drag > 0 ? Math.exp(-drag * dt) : 1
  for (let i = 0; i < pool.length; i++) {
    const sprite = meshes[i]
    const slot = pool[i]
    if (!sprite) continue
    if (!slot.active) {
      sprite.visible = false
      continue
    }
    slot.age += dt
    if (slot.age >= slot.life) {
      slot.active = false
      sprite.visible = false
      continue
    }
    const k = slot.age / slot.life
    slot.vx *= damp
    slot.vz *= damp
    slot.vy = (slot.vy - gravity * dt) * (gravity > 0 ? 1 : damp)
    slot.x += slot.vx * dt
    slot.y += slot.vy * dt
    slot.z += slot.vz * dt
    if (gravity > 0 && slot.y < groundY + 0.1) {
      slot.y = groundY + 0.1
      slot.vy = Math.abs(slot.vy) * 0.25
      slot.vx *= 0.78
      slot.vz *= 0.78
    }
    slot.rot += slot.vRot * dt

    sprite.visible = true
    sprite.position.set(slot.x, slot.y, slot.z)
    sprite.scale.setScalar(slot.baseScale * (1 + k * grow))
    sprite.material.rotation = slot.rot
    // Hold density longer before fading out so smoke & dust visibly linger over the track
    const linger = 1 - smoothstep((k - 0.18) / 0.82)
    sprite.material.opacity = baseOpacity * linger * fade
  }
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
  const frontWheelsRef = useRef([])
  const shadowWrapRef = useRef(null)
  const liveShadowMatRef = useRef(null)
  const prevPosRef = useRef(null)
  const wheelAngleRef = useRef(0)
  const smoothSteerRef = useRef(0)
  const smoothYawRef = useRef(null)

  const ambientRef = useRef(null)
  const floorMatRef = useRef(null)
  const carShadowMatRef = useRef(null)
  const markGeosRef = useRef([])
  const markMatsRef = useRef([])
  const puffMeshesRef = useRef([])
  const dustMeshesRef = useRef([])
  const streakMeshesRef = useRef([])

  const track = useMemo(() => buildTrackLUT(hasHeroTarget), [hasHeroTarget])

  const puffsState = useRef(makeParticlePool(SMOKE_POOL_SIZE))
  const dustState = useRef(makeParticlePool(DUST_POOL_SIZE))
  const puffCursor = useRef(0)
  const dustCursor = useRef(0)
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

  const {
    glowTexture,
    carShadowTexture,
    smokeTexture,
    dustTexture,
    markGeos,
    markColor,
    puffColor,
    dustColor,
    markSegments,
  } = useMemo(() => {
    const floorHex = readThemeColor('--loader-floor', '#141418')
    const marksHex = readThemeColor('--loader-marks', '#26262B')
    const isLight = document.documentElement.getAttribute('data-theme') === 'light'
    const puffHex = isLight ? '#7c8492' : '#e8edf5'
    const dustHex = isLight ? '#6e6456' : '#bfa889'

    const segs = 128
    const radii = [R_DONUT + 0.15, R_DONUT + 0.95]

    return {
      glowTexture: createGlowTexture(floorHex),
      carShadowTexture: createCarContactShadowTexture(),
      smokeTexture: createParticleTexture(false),
      dustTexture: createParticleTexture(true),
      markGeos: radii.map((r) => buildRingStripGeometry(r, 0.17, segs)),
      markColor: marksHex,
      puffColor: puffHex,
      dustColor: dustHex,
      markSegments: segs,
    }
  }, [])

  useEffect(() => {
    markGeosRef.current = markGeos
    return () => {
      glowTexture.dispose()
      carShadowTexture.dispose()
      smokeTexture.dispose()
      dustTexture.dispose()
      markGeos.forEach((g) => g.dispose())
    }
  }, [glowTexture, carShadowTexture, smokeTexture, dustTexture, markGeos])

  useEffect(() => {
    const names = model.wheels || []
    wheelsRef.current = names.map((name) => clonedScene.getObjectByName(name)).filter(Boolean)
    frontWheelsRef.current = names
      .filter((name) => name.endsWith('_LF') || name.endsWith('_RF'))
      .map((name) => clonedScene.getObjectByName(name))
      .filter(Boolean)
    onReady?.()
  }, [clonedScene, model, onReady])

  useFrame((state, dt) => {
    const p = progress.get()
    const motion = track.evaluate(p)

    // True tyre rolling matched to actual world distance traveled (radius = 0.36 * scale).
    const tyreRadius = 0.36 * scale
    const stepDist = prevPosRef.current
      ? Math.hypot(motion.x - prevPosRef.current.x, motion.z - prevPosRef.current.z)
      : 0
    prevPosRef.current = { x: motion.x, z: motion.z }
    wheelAngleRef.current += Math.min(stepDist, dt * 65) / Math.max(tyreRadius, 0.1)

    // Smooth steering & continuous shortest-angle yaw alignment along the road.
    const smoothRate = 1 - Math.exp(-14 * Math.max(dt, 0.001))
    const yawRate = 1 - Math.exp(-18 * Math.max(dt, 0.001))
    smoothSteerRef.current = lerp(smoothSteerRef.current, motion.steer, smoothRate)
    if (smoothYawRef.current === null || reducedMotion || p <= 0.01) {
      smoothYawRef.current = motion.yaw
    } else {
      smoothYawRef.current = lerpAngle(smoothYawRef.current, motion.yaw, yawRate)
    }

    // 1. Update car transform smoothly aligned with the road with zero floating/tilting.
    if (rootRef.current) {
      rootRef.current.position.set(motion.x, 0, motion.z)
      rootRef.current.rotation.y = smoothYawRef.current
    }

    if (chassisRef.current) {
      chassisRef.current.rotation.z = 0
      chassisRef.current.rotation.x = 0
      chassisRef.current.position.y = 0
    }

    // 2. Wheels roll forward in exact sync with speed & front tyres steer into corners.
    wheelsRef.current.forEach((w) =>
      w.children.forEach((c) => {
        c.rotation.x = wheelAngleRef.current
      }),
    )
    frontWheelsRef.current.forEach((w) => {
      w.rotation.y = smoothSteerRef.current
    })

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

    // 4. Consistent-size camera framing across donut -> screen-space right U-turn -> 3/4 park
    const aspect = size.width / Math.max(size.height, 1)
    camera.fov = HERO_FOV

    const tanHalfFov = Math.tan((HERO_FOV * Math.PI) / 360)
    const minYForV = 9.6 / tanHalfFov
    const minYForH = 11.8 / (tanHalfFov * Math.max(aspect, 0.35))
    const topCamY = Math.max(28, minYForV, minYForH)
    const topCamZ = topCamY * 0.45

    const targetEl = hasHeroTarget ? document.querySelector('.home__model') : null
    const rect = targetEl ? targetEl.getBoundingClientRect() : null
    const rectAspect =
      rect && rect.width > 0 && rect.height > 0 ? rect.width / Math.max(rect.height, 1) : aspect

    const camT = smootherstep((p - 0.56) / 0.42)
    const camYEase = smoothstep(camT)

    if (hasHeroTarget) {
      const endCam = computeHeroCamPos(rectAspect)
      const lookLead =
        0.32 * smootherstep((p - 0.54) / 0.16) * (1 - smootherstep((p - 0.80) / 0.18))

      // Steady camera descent (without chasing horizontally) lets the car's full 3D turn
      // read just as smoothly as the donut while staying inside screen bounds.
      camera.position.set(
        lerp(0, endCam[0], camT),
        lerp(topCamY, endCam[1], camYEase),
        lerp(topCamZ, endCam[2], camT),
      )

      lookTarget.set(motion.x * lookLead, 0, motion.z * lookLead)
      camera.lookAt(lookTarget)

      const boxT = rect && rect.width > 0 && rect.height > 0 ? smootherstep((p - 0.74) / 0.25) : 0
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
    } else {
      const pan = smootherstep((p - 0.48) / 0.18) * (1 - smootherstep((p - 0.78) / 0.21))
      const hScale = Math.max(1.0, 1.72 / Math.max(aspect, 0.45))
      const endCam = [1.8, 5.2 * hScale, 17.6 * hScale]

      camera.position.set(
        lerp(0, endCam[0], camT) + motion.x * (0.28 * pan),
        lerp(topCamY, endCam[1], camYEase),
        lerp(topCamZ, endCam[2], camT) + motion.z * (0.48 * pan),
      )

      lookTarget.set(motion.x * (0.36 * pan), 0, motion.z * (0.36 * pan))
      camera.lookAt(lookTarget)

      camera.aspect = aspect
      camera.clearViewOffset()
    }
    camera.updateProjectionMatrix()

    // 5. Ground marks, glow, car contact shadow, and handoff ContactShadows
    const groundFade = 1 - smoothstep((p - 0.56) / 0.24)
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

    if (carShadowMatRef.current) {
      carShadowMatRef.current.opacity = hasHeroTarget
        ? 0.48 * (1 - smoothstep((p - 0.88) / 0.11))
        : 0.48
    }
    if (liveShadowMatRef.current) {
      const shadowFade = hasHeroTarget
        ? 1 - smoothstep((p - 0.86) / 0.12)
        : 1 - smoothstep((p - 0.74) / 0.20)
      liveShadowMatRef.current.opacity = 0.34 * shadowFade
    }
    if (shadowWrapRef.current) {
      shadowWrapRef.current.visible = hasHeroTarget && p > 0.86
    }

    // 7. 3D tyre smoke clouds & kicked-up track dust while rotating and drifting through exit
    const now = performance.now()
    const yawNow = smoothYawRef.current ?? motion.yaw
    if (motion.drift > 0.14 && !reducedMotion && now - lastPuffTime.current > 36) {
      lastPuffTime.current = now
      const cosY = Math.cos(yawNow)
      const sinY = Math.sin(yawNow)
      const rearZ = -2.3

      for (const side of [-0.92, 0.92]) {
        const px = motion.x + side * cosY + rearZ * sinY
        const pz = motion.z - side * sinY + rearZ * cosY

        const smoke = puffsState.current[puffCursor.current % SMOKE_POOL_SIZE]
        puffCursor.current += 1
        smoke.active = true
        smoke.age = 0
        smoke.life = 1.75 + Math.random() * 0.5
        smoke.x = px + (Math.random() - 0.5) * 0.36
        smoke.y = groundY + 0.34
        smoke.z = pz + (Math.random() - 0.5) * 0.36
        smoke.vx = -sinY * (1.8 + Math.random() * 1.2) + (Math.random() - 0.5) * 1.0
        smoke.vy = 0.56 + Math.random() * 0.4
        smoke.vz = -cosY * (1.8 + Math.random() * 1.2) + (Math.random() - 0.5) * 1.0
        smoke.baseScale = 1.05 + Math.random() * 0.45
        smoke.rot = Math.random() * Math.PI * 2
        smoke.vRot = (Math.random() - 0.5) * 1.2

        const dust = dustState.current[dustCursor.current % DUST_POOL_SIZE]
        dustCursor.current += 1
        dust.active = true
        dust.age = 0
        dust.life = 1.2 + Math.random() * 0.45
        dust.x = px + (Math.random() - 0.5) * 0.42
        dust.y = groundY + 0.18
        dust.z = pz + (Math.random() - 0.5) * 0.42
        dust.vx = -sinY * (3.0 + Math.random() * 2.0) + side * cosY * 1.2 + (Math.random() - 0.5) * 1.5
        dust.vy = 1.7 + Math.random() * 1.3
        dust.vz = -cosY * (3.0 + Math.random() * 2.0) - side * sinY * 1.2 + (Math.random() - 0.5) * 1.5
        dust.baseScale = 0.45 + Math.random() * 0.34
        dust.rot = Math.random() * Math.PI * 2
        dust.vRot = (Math.random() - 0.5) * 4.0
      }
    }

    const trailFade = 1 - smoothstep((p - 0.86) / 0.10)
    stepParticlePool(puffMeshesRef.current, puffsState.current, dt, trailFade, {
      grow: 3.4,
      baseOpacity: 0.42,
      gravity: 0,
      groundY,
      drag: 1.25,
    })
    stepParticlePool(dustMeshesRef.current, dustState.current, dt, trailFade, {
      grow: 1.5,
      baseOpacity: 0.54,
      gravity: 5.4,
      groundY,
      drag: 0.75,
    })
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

      {/* Volumetric tyre smoke & kicked-up track dust pools */}
      <group>
        {SMOKE_INDICES.map((idx) => (
          <sprite
            key={`smoke-${idx}`}
            ref={(el) => {
              puffMeshesRef.current[idx] = el
            }}
            visible={false}
          >
            <spriteMaterial map={smokeTexture} color={puffColor} transparent opacity={0} depthWrite={false} />
          </sprite>
        ))}
        {DUST_INDICES.map((idx) => (
          <sprite
            key={`dust-${idx}`}
            ref={(el) => {
              dustMeshesRef.current[idx] = el
            }}
            visible={false}
          >
            <spriteMaterial map={dustTexture} color={dustColor} transparent opacity={0} depthWrite={false} />
          </sprite>
        ))}
      </group>

      {/* Moving realistic F1 car + anchored road contact shadow + speed streaks */}
      <group ref={rootRef} position={[-26, 0, 16]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY + 0.004, 0]}>
          <planeGeometry args={[2.6, 6.0]} />
          <meshBasicMaterial
            ref={carShadowMatRef}
            map={carShadowTexture}
            transparent
            opacity={0.48}
            depthWrite={false}
          />
        </mesh>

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
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-18}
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
