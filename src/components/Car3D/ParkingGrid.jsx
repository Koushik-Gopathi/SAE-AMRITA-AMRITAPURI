import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createAsphaltTextures } from './trackTextures.js'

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
 * Crisp F1 starting grid box + chequered track-end strip at (0, 0, 0).
 */
function createGridEndTexture() {
  const w = 512
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  const cx = w / 2

  // P1 Starting Grid bracket around the car
  const boxL = cx - 92
  const boxR = cx + 92
  const frontY = 395
  const rearY = 105

  ctx.strokeStyle = 'rgba(242, 244, 248, 0.9)'
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(boxL, frontY - 68)
  ctx.lineTo(boxL, frontY)
  ctx.lineTo(boxR, frontY)
  ctx.lineTo(boxR, frontY - 68)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(242, 244, 248, 0.35)'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(boxL, rearY + 34)
  ctx.lineTo(boxL, rearY)
  ctx.lineTo(boxL + 30, rearY)
  ctx.moveTo(boxR - 30, rearY)
  ctx.lineTo(boxR, rearY)
  ctx.lineTo(boxR, rearY + 34)
  ctx.stroke()

  // Red front-tyre stop markers
  ctx.fillStyle = '#d90000'
  ctx.fillRect(boxL - 2, frontY + 12, 46, 7)
  ctx.fillRect(boxR - 44, frontY + 12, 46, 7)

  // Chequered track-end finish strip across the track just past the nose
  const checkY = 448
  const sq = 16
  const cols = 18
  const startX = cx - (cols * sq) / 2
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(240,242,247,0.88)' : 'rgba(18,19,24,0.88)'
      ctx.fillRect(startX + c * sq, checkY + r * sq, sq, sq)
    }
  }

  // Red track-end stop line
  ctx.fillStyle = '#d90000'
  ctx.fillRect(startX, checkY + sq * 2 + 4, cols * sq, 7)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function buildApproachTrackGeometry(halfWidth = 2.45) {
  const pts = []
  // Sweeping F1 approach from right side (+15, -11.5) into (0, 0)
  for (let i = 0; i <= 44; i++) {
    pts.push(cubicBezier([15, -11.5], [6.4, -8.8], [0, -5.0], [0, 0], i / 44))
  }
  // Short straight leading up to the track end at z = +4.1
  for (let i = 1; i <= 12; i++) {
    pts.push([0, (i / 12) * 4.1])
  }

  const count = pts.length
  const segs = count - 1
  const positions = new Float32Array(segs * 6 * 3)
  const normals = new Float32Array(segs * 6 * 3)
  const uvs = new Float32Array(segs * 6 * 2)

  let cumDist = 0
  let pPtr = 0
  let nPtr = 0
  let uPtr = 0

  const getNormal = (idx) => {
    const prev = pts[Math.max(0, idx - 1)]
    const next = pts[Math.min(count - 1, idx + 1)]
    const dx = next[0] - prev[0]
    const dz = next[1] - prev[1]
    const len = Math.hypot(dx, dz) || 1
    return [-dz / len, dx / len]
  }

  for (let i = 0; i < segs; i++) {
    const a = pts[i]
    const b = pts[i + 1]
    const n0 = getNormal(i)
    const n1 = getNormal(i + 1)

    const segLen = Math.hypot(b[0] - a[0], b[1] - a[1])
    const u0 = cumDist * 0.24
    const u1 = (cumDist + segLen) * 0.24
    cumDist += segLen

    const ax0 = a[0] - n0[0] * halfWidth
    const az0 = a[1] - n0[1] * halfWidth
    const ax1 = a[0] + n0[0] * halfWidth
    const az1 = a[1] + n0[1] * halfWidth

    const bx0 = b[0] - n1[0] * halfWidth
    const bz0 = b[1] - n1[1] * halfWidth
    const bx1 = b[0] + n1[0] * halfWidth
    const bz1 = b[1] + n1[1] * halfWidth

    positions[pPtr++] = ax0; positions[pPtr++] = 0; positions[pPtr++] = az0
    positions[pPtr++] = ax1; positions[pPtr++] = 0; positions[pPtr++] = az1
    positions[pPtr++] = bx1; positions[pPtr++] = 0; positions[pPtr++] = bz1
    uvs[uPtr++] = u0; uvs[uPtr++] = 0
    uvs[uPtr++] = u0; uvs[uPtr++] = 1
    uvs[uPtr++] = u1; uvs[uPtr++] = 1

    positions[pPtr++] = ax0; positions[pPtr++] = 0; positions[pPtr++] = az0
    positions[pPtr++] = bx1; positions[pPtr++] = 0; positions[pPtr++] = bz1
    positions[pPtr++] = bx0; positions[pPtr++] = 0; positions[pPtr++] = bz0
    uvs[uPtr++] = u0; uvs[uPtr++] = 0
    uvs[uPtr++] = u1; uvs[uPtr++] = 1
    uvs[uPtr++] = u1; uvs[uPtr++] = 0

    for (let k = 0; k < 6; k++) {
      normals[nPtr++] = 0
      normals[nPtr++] = 1
      normals[nPtr++] = 0
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  return geo
}

export default function ParkingGrid({ groundY = -0.8, opacityRef, visible = true }) {
  const trackMatRef = useRef(null)
  const gridMatRef = useRef(null)

  const { asphalt, gridTexture, trackGeo } = useMemo(() => {
    return {
      asphalt: createAsphaltTextures(),
      gridTexture: createGridEndTexture(),
      trackGeo: buildApproachTrackGeometry(2.45),
    }
  }, [])

  useEffect(() => {
    return () => {
      asphalt.map.dispose()
      asphalt.roughnessMap.dispose()
      gridTexture.dispose()
      trackGeo.dispose()
    }
  }, [asphalt, gridTexture, trackGeo])

  useFrame(() => {
    const op = opacityRef ? opacityRef.current : 1
    if (trackMatRef.current) trackMatRef.current.opacity = op
    if (gridMatRef.current) gridMatRef.current.opacity = op
  })

  return (
    <group visible={visible}>
      {/* Realistic PBR F1 track extending from the right into the track end */}
      <mesh geometry={trackGeo} position={[0, groundY + 0.002, 0]} receiveShadow>
        <meshStandardMaterial
          ref={trackMatRef}
          map={asphalt.map}
          roughnessMap={asphalt.roughnessMap}
          bumpMap={asphalt.roughnessMap}
          bumpScale={0.035}
          roughness={1}
          metalness={0.08}
          envMapIntensity={0.85}
          transparent
          opacity={1}
        />
      </mesh>

      {/* P1 Starting Grid + Chequered Track End */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, groundY + 0.006, 0.25]} receiveShadow>
        <planeGeometry args={[5.4, 7.6]} />
        <meshStandardMaterial
          ref={gridMatRef}
          map={gridTexture}
          roughness={0.62}
          metalness={0.04}
          transparent
          opacity={1}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
