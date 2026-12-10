import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useTheme } from '../../context/ThemeContext.jsx'
import { scrollToY } from '../../utils/smoothScroll.js'
import { VORTEX_CARS } from './vortexData.js'
import { drawCardCanvas, loadCardImage } from './cardArt.js'
import './VortexSpiral.css'

const N = VORTEX_CARS.length
const CARD_W = 3.1
const CARD_H = 1.9375
const W_SEGS = 40

const WIDE_RIG = {
  axisX: 1.75,
  axisY: -0.4,
  r: 3.15,
  step: 1.02,
  dz: 1.95,
  z0: -5.0,
  tilt: 1.02,
  theta0: 2.75,
  dir: -1,
  fov: 52,
}

const TALL_RIG = {
  axisX: 0.7,
  axisY: -0.7,
  r: 2.75,
  step: 1.04,
  dz: 2.0,
  z0: -6.0,
  tilt: 1.08,
  theta0: 1.95,
  dir: -1,
  fov: 64,
}

const BG_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const BG_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform vec2 uCorePixel;
  uniform vec3 uStageColor;
  uniform vec3 uAccent;
  uniform float uSpin;
  uniform float uDisp;
  uniform float uTravel;
  uniform float uOpenAmount;
  uniform float uIsLight;
  uniform float uTime;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    float h = max(uResolution.y, 1.0);
    vec2 p = (gl_FragCoord.xy - uCorePixel) / h;
    float r = length(p);
    float aspect = uResolution.x / h;

    float vignette = smoothstep(1.3, 0.15, length((vUv - 0.5) * vec2(aspect, 1.0)));

    float rings = pow(
      1.0 - abs(fract(log(r + 0.001) * 2.4 - uTravel) - 0.5) * 2.0,
      22.0
    ) * smoothstep(0.06, 0.35, r) * exp(-1.1 * r);

    float halo = exp(-4.8 * r);
    vec3 tint = mix(vec3(1.0, 0.96, 0.95), uAccent, 0.5);

    vec3 col;
    if (uIsLight > 0.5) {
      col = uStageColor * mix(0.92, 1.0, vignette);
      col = mix(col, mix(vec3(1.0), uAccent, 0.16), halo * 0.16);
      col -= vec3(0.015) * rings;
      col = mix(col, vec3(0.955, 0.95, 0.94), uOpenAmount * 0.55);
    } else {
      col = uStageColor * mix(0.62, 1.0, vignette)
        + tint * (halo * 0.13)
        + vec3(1.0) * rings * 0.022;
      col *= (1.0 - uOpenAmount * 0.6);
    }

    float grainAmp = mix(0.04, 0.028, uIsLight);
    float grain = (hash12(gl_FragCoord.xy + fract(uTime * 60.0) * 100.0) - 0.5) * grainAmp;
    col = clamp(col + grain, 0.0, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`

const CARD_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const CARD_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  uniform sampler2D uMap;
  uniform vec3 uColor;
  uniform vec3 uStageColor;
  uniform vec3 uLitColor;
  uniform vec3 uCorePos;
  uniform float uHover;
  uniform float uGlint;
  uniform float uFog;
  uniform float uAlpha;

  void main() {
    vec2 halfSize = vec2(1.55, 0.96875);
    vec2 p = (vUv - 0.5) * halfSize * 2.0;
    float rad = 0.105;
    vec2 q = abs(p) - (halfSize - rad);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rad;
    float aa = fwidth(d) * 1.2;
    float cov = 1.0 - smoothstep(-aa, aa, d);
    if (cov < 0.002) discard;

    vec3 col = gl_FrontFacing ? texture2D(uMap, vUv).rgb : uColor * 0.58;
    vec3 N = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float facing = clamp(dot(N, V), 0.0, 1.0);
    col *= 0.84 + 0.16 * facing;

    vec3 toCore = normalize(uCorePos - vWorldPos);
    float lambert = max(dot(N, toCore), 0.0);
    float edgeGlow = smoothstep(-0.05, 0.0, d);
    float fresnel = pow(1.0 - facing, 3.0);
    col += uLitColor * (edgeGlow * 0.30 + fresnel * 0.22) * (0.35 + lambert);

    if (uGlint > -0.4 && uGlint < 1.6) {
      float g = vUv.x * 0.85 + vUv.y * 0.4 - uGlint;
      col += uLitColor * 0.20 * exp(-60.0 * g * g);
    }

    col += uHover * 0.035;
    col = mix(col, uStageColor, uFog);
    gl_FragColor = vec4(col, cov * uAlpha);
  }
`

const clamp = (v, min, max) => Math.min(Math.max(v, min), max)
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4)
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

function bendCardGeometry(geo, baseXY, k) {
  const posAttr = geo.attributes.position
  const normAttr = geo.attributes.normal
  const count = posAttr.count
  const flat = Math.abs(k) < 1e-4

  for (let i = 0; i < count; i++) {
    const x = baseXY[i * 2]
    const y = baseXY[i * 2 + 1]
    if (flat) {
      posAttr.setXYZ(i, x, y, 0)
      normAttr.setXYZ(i, 0, 0, 1)
    } else {
      const a = x * k
      posAttr.setXYZ(i, Math.sin(a) / k, y, (1 - Math.cos(a)) / k)
      normAttr.setXYZ(i, -Math.sin(a), 0, Math.cos(a))
    }
  }
  posAttr.needsUpdate = true
  normAttr.needsUpdate = true
  geo.computeBoundingSphere()
}

function AnimatedStat({ valueStr, active }) {
  const [display, setDisplay] = useState(valueStr)

  useEffect(() => {
    if (!active) {
      setDisplay(valueStr)
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(valueStr)
      return
    }
    const match = /^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/.exec(valueStr)
    if (!match) {
      setDisplay(valueStr)
      return
    }
    const [, prefix, numStr, suffix] = match
    const target = parseFloat(numStr)
    const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0

    let rafId = 0
    let start = 0
    const delayId = setTimeout(() => {
      const tick = (now) => {
        if (!start) start = now
        const t = clamp((now - start) / 900, 0, 1)
        const val = target * easeOutCubic(t)
        setDisplay(`${prefix}${val.toFixed(decimals)}${suffix}`)
        if (t < 1) rafId = requestAnimationFrame(tick)
      }
      rafId = requestAnimationFrame(tick)
    }, 420)

    return () => {
      clearTimeout(delayId)
      cancelAnimationFrame(rafId)
    }
  }, [valueStr, active])

  return <div className="vx__stat-val">{display}</div>
}

export default function VortexSpiral({ id }) {
  const { theme, toggleTheme } = useTheme()
  const isLight = theme === 'light'

  const rootRef = useRef(null)
  const pinRef = useRef(null)
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const slotRef = useRef(null)
  const panelRef = useRef(null)
  const indexCardRef = useRef(null)
  const barFillRef = useRef(null)
  const followRef = useRef(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [hintGone, setHintGone] = useState(false)
  const [openIndex, setOpenIndex] = useState(null)
  const [indexOpen, setIndexOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [hoverBrand, setHoverBrand] = useState(null)
  const [grabbing, setGrabbing] = useState(false)
  const [webglFailed, setWebglFailed] = useState(false)
  const [fallbackImgs, setFallbackImgs] = useState([])

  // Mutable simulation refs shared with the requestAnimationFrame loop
  const simRef = useRef({
    target: 0,
    disp: -5.5,
    vel: 0,
    warp: 0,
    spin: 0,
    openAmount: 0,
    pointerX: 0,
    pointerY: 0,
    pointerClientX: 0,
    pointerClientY: 0,
    followX: 0,
    followY: 0,
    lookX: 0,
    lookY: 0,
    accent: new THREE.Color(VORTEX_CARS[0].color),
    stageColor: new THREE.Color(isLight ? '#f5f3f2' : '#0d0809'),
    isLight: isLight ? 1 : 0,
    openIndex: null,
    indexOpen: false,
    cardsState: VORTEX_CARS.map(() => ({
      hover: 0,
      glint: -1,
      openProgress: 0,
      openTarget: 0,
      openAnimStart: 0,
      openAnimFrom: 0,
      openAnimDur: 0.95,
      rollSign: 1,
      lastK: -999,
    })),
    hoveredIdx: -1,
    hasEntered: false,
    reduced: false,
    activeIndex: 0,
    hintGone: false,
  })

  useEffect(() => {
    simRef.current.isLight = isLight ? 1 : 0
    simRef.current.stageColor.set(isLight ? '#f5f3f2' : '#0d0809')
  }, [isLight])

  useEffect(() => {
    simRef.current.indexOpen = indexOpen
  }, [indexOpen])

  const scrollToCard = useCallback((idx, instant = false) => {
    const mainEl = rootRef.current
    const pinEl = pinRef.current
    if (!mainEl || !pinEl) return

    const rect = mainEl.getBoundingClientRect()
    const scrollTop = window.scrollY || window.pageYOffset
    const mainTop = scrollTop + rect.top
    const maxScroll = Math.max(1, mainEl.offsetHeight - pinEl.offsetHeight)
    const targetY = mainTop + (clamp(idx, 0, N - 1) / (N - 1)) * maxScroll
    scrollToY(targetY, { immediate: instant })
  }, [])

  const openCase = useCallback(
    (idx) => {
      const sim = simRef.current
      const clamped = ((idx % N) + N) % N
      const prev = sim.openIndex

      if (prev !== null && prev !== clamped) {
        const prevCard = sim.cardsState[prev]
        prevCard.openTarget = 0
        prevCard.openAnimFrom = prevCard.openProgress
        prevCard.openAnimStart = performance.now()
        prevCard.openAnimDur = sim.reduced ? 0.32 : 0.85
      }

      const nextCard = sim.cardsState[clamped]
      nextCard.openTarget = 1
      nextCard.openAnimFrom = nextCard.openProgress
      nextCard.openAnimStart = performance.now()
      nextCard.openAnimDur = sim.reduced ? 0.32 : 0.95
      nextCard.rollSign = Math.random() < 0.5 ? -1 : 1

      sim.openIndex = clamped
      sim.target = clamped
      setOpenIndex(clamped)
      setIndexOpen(false)
      setContactOpen(false)
      setHoverBrand(null)
      scrollToCard(clamped, true)
    },
    [scrollToCard],
  )

  const closeCase = useCallback(() => {
    const sim = simRef.current
    const prev = sim.openIndex
    if (prev === null) return

    const card = sim.cardsState[prev]
    card.openTarget = 0
    card.openAnimFrom = card.openProgress
    card.openAnimStart = performance.now()
    card.openAnimDur = sim.reduced ? 0.32 : 0.85

    sim.openIndex = null
    setOpenIndex(null)
  }, [])

  // Block wheel / touchmove when case study or index dialog is open (except inside scrollable panels)
  useEffect(() => {
    if (openIndex === null && !indexOpen) return

    const blockScroll = (e) => {
      if (panelRef.current?.contains(e.target) || indexCardRef.current?.contains(e.target)) {
        return
      }
      e.preventDefault()
    }

    window.addEventListener('wheel', blockScroll, { passive: false })
    window.addEventListener('touchmove', blockScroll, { passive: false })
    return () => {
      window.removeEventListener('wheel', blockScroll)
      window.removeEventListener('touchmove', blockScroll)
    }
  }, [openIndex, indexOpen])

  // Escape closes dialogs
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (openIndex !== null) closeCase()
        if (indexOpen) setIndexOpen(false)
        if (contactOpen) setContactOpen(false)
      } else if (openIndex !== null) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault()
          openCase((openIndex + 1) % N)
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault()
          openCase((openIndex - 1 + N) % N)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openIndex, indexOpen, contactOpen, closeCase, openCase])

  // Main Three.js + Card Art + Scroll/Snap engine
  useEffect(() => {
    const mainEl = rootRef.current
    const pinEl = pinRef.current
    const stageEl = stageRef.current
    const canvasEl = canvasRef.current
    if (!mainEl || !pinEl || !stageEl || !canvasEl) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sim = simRef.current
    sim.reduced = reduced
    if (reduced) sim.disp = 0

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglFailed(true)
      Promise.all(
        VORTEX_CARS.map(async (c) => {
          const cnv = document.createElement('canvas')
          const img = await loadCardImage(c.photo, c.fallbackPhoto)
          drawCardCanvas(cnv, c, img)
          return cnv.toDataURL('image/webp', 0.85)
        }),
      ).then(setFallbackImgs)
      return
    }

    renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 120)

    // Full-screen background triangle
    const bgGeo = new THREE.BufferGeometry()
    bgGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
    )
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERT,
      fragmentShader: BG_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uResolution: { value: new THREE.Vector2(1, 1) },
        uCorePixel: { value: new THREE.Vector2(0.5, 0.5) },
        uStageColor: { value: sim.stageColor.clone() },
        uAccent: { value: sim.accent.clone() },
        uSpin: { value: 0 },
        uDisp: { value: 0 },
        uTravel: { value: 0 },
        uOpenAmount: { value: 0 },
        uIsLight: { value: sim.isLight },
        uTime: { value: 0 },
      },
    })
    const bgMesh = new THREE.Mesh(bgGeo, bgMat)
    bgMesh.frustumCulled = false
    bgMesh.renderOrder = -10
    scene.add(bgMesh)

    // 14 curved campaign cards
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4)
    const cardMeshes = []
    const cardGeos = []
    const cardBaseXYs = []
    const cardTextures = []
    const cardCanvases = []

    VORTEX_CARS.forEach((card) => {
      const canvas = document.createElement('canvas')
      drawCardCanvas(canvas, card, null)
      cardCanvases.push(canvas)

      const tex = new THREE.CanvasTexture(canvas)
      tex.anisotropy = maxAniso
      tex.minFilter = THREE.LinearMipmapLinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.generateMipmaps = true
      tex.needsUpdate = true
      cardTextures.push(tex)

      const geo = new THREE.PlaneGeometry(CARD_W, CARD_H, W_SEGS, 1)
      const pos = geo.attributes.position
      const baseXY = new Float32Array(pos.count * 2)
      for (let i = 0; i < pos.count; i++) {
        baseXY[i * 2] = pos.getX(i)
        baseXY[i * 2 + 1] = pos.getY(i)
      }
      cardBaseXYs.push(baseXY)
      cardGeos.push(geo)

      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERT,
        fragmentShader: CARD_FRAG,
        side: THREE.DoubleSide,
        transparent: true,
        uniforms: {
          uMap: { value: tex },
          uColor: { value: new THREE.Color(card.color) },
          uStageColor: { value: sim.stageColor.clone() },
          uLitColor: { value: new THREE.Color(1, 0.96, 0.95) },
          uCorePos: { value: new THREE.Vector3(0, 0, -20) },
          uHover: { value: 0 },
          uGlint: { value: -1 },
          uFog: { value: 0 },
          uAlpha: { value: 1 },
        },
      })

      const mesh = new THREE.Mesh(geo, mat)
      mesh.frustumCulled = false
      scene.add(mesh)
      cardMeshes.push(mesh)
    })

    // Load Anybody font + card photos asynchronously and refresh textures cleanly
    let disposed = false
    const fontsReady = Promise.all([
      document.fonts?.load?.('800 64px "Anybody"').catch(() => {}),
      document.fonts?.load?.('900 100px "Anybody"').catch(() => {}),
    ])
    VORTEX_CARS.forEach((card, idx) => {
      Promise.all([fontsReady, loadCardImage(card.photo, card.fallbackPhoto)]).then(([, img]) => {
        if (disposed) return
        drawCardCanvas(cardCanvases[idx], card, img)
        cardTextures[idx].needsUpdate = true
      })
    })

    // Resize handling
    let stageW = stageEl.clientWidth || 1
    let stageH = stageEl.clientHeight || 1
    const updateSize = () => {
      stageW = stageEl.clientWidth || 1
      stageH = stageEl.clientHeight || 1
      const pr = Math.min(window.devicePixelRatio || 1, 1.75)
      renderer.setPixelRatio(pr)
      renderer.setSize(stageW, stageH, false)
      const rig = stageW / stageH < 0.85 ? TALL_RIG : WIDE_RIG
      camera.fov = rig.fov
      camera.aspect = stageW / stageH
      camera.updateProjectionMatrix()
      bgMat.uniforms.uResolution.value.set(stageW * pr, stageH * pr)
    }
    updateSize()
    const resizeObs = new ResizeObserver(updateSize)
    resizeObs.observe(stageEl)

    // Scroll progress & snapping (finite 0..13 so user can scroll past to content below)
    let snapTimer = 0
    const computeScrollProgress = () => {
      const rect = mainEl.getBoundingClientRect()
      const maxScroll = Math.max(1, mainEl.offsetHeight - pinEl.offsetHeight)
      const raw = clamp(-rect.top / maxScroll, 0, 1) * (N - 1)
      sim.target = raw
      if (!sim.hintGone && raw > 0.05) {
        sim.hintGone = true
        setHintGone(true)
      }
      return { rect, raw }
    }

    const onScroll = () => {
      const { rect, raw } = computeScrollProgress()
      clearTimeout(snapTimer)
      snapTimer = setTimeout(() => {
        if (sim.openIndex !== null || sim.indexOpen) return
        const isPinned = rect.top <= 2 && rect.bottom >= pinEl.offsetHeight - 2
        if (!isPinned) return
        const nearest = Math.round(raw)
        if (Math.abs(raw - nearest) > 0.01) {
          scrollToCard(nearest, false)
        }
      }, 240)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    computeScrollProgress()

    // Pointer / Drag / Raycast
    const isTouchOnly = window.matchMedia('(hover: none)').matches
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    let dragDown = false
    let dragging = false
    let downX = 0
    let downY = 0
    let lastMoveX = 0
    let lastMoveY = 0

    const onPointerMove = (e) => {
      const rect = pinEl.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1
      const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1)
      sim.pointerX = clamp(nx, -1, 1)
      sim.pointerY = clamp(ny, -1, 1)
      sim.pointerClientX = e.clientX
      sim.pointerClientY = e.clientY

      if (dragDown) {
        const dx = e.clientX - lastMoveX
        const dy = e.clientY - lastMoveY
        lastMoveX = e.clientX
        lastMoveY = e.clientY
        if (!dragging && Math.hypot(e.clientX - downX, e.clientY - downY) > 5) {
          dragging = true
          setGrabbing(true)
        }
        if (dragging) {
          window.scrollBy(0, -(dy * 1.35 + dx * 0.9))
        }
      }
    }

    const onPointerDown = (e) => {
      if (e.button !== 0 || sim.openIndex !== null) return
      dragDown = true
      dragging = false
      downX = e.clientX
      downY = e.clientY
      lastMoveX = e.clientX
      lastMoveY = e.clientY
    }

    const onPointerUp = (e) => {
      if (!dragDown) return
      const wasDrag = dragging
      dragDown = false
      dragging = false
      setGrabbing(false)

      if (!wasDrag && sim.openIndex === null) {
        const rect = stageEl.getBoundingClientRect()
        ndc.set(
          ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
          -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1),
        )
        raycaster.setFromCamera(ndc, camera)
        const pickable = cardMeshes.filter((m) => m.visible && m.material.uniforms.uAlpha.value > 0.25)
        const hits = raycaster.intersectObjects(pickable, false)
        if (hits.length > 0) {
          const hitIdx = cardMeshes.indexOf(hits[0].object)
          if (hitIdx !== -1) openCase(hitIdx)
        }
      }
    }

    const onPointerLeave = () => {
      sim.pointerX = 0
      sim.pointerY = 0
      dragDown = false
      dragging = false
      setGrabbing(false)
      if (sim.hoveredIdx !== -1) {
        sim.hoveredIdx = -1
        setHoverBrand(null)
      }
    }

    stageEl.addEventListener('pointermove', onPointerMove)
    stageEl.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    stageEl.addEventListener('pointerleave', onPointerLeave)

    // Visibility & Intersection pausing — always trigger intro spiral when entering view on reload
    let inView = true
    let tabVisible = !document.hidden
    let rafId = 0
    let lastTime = performance.now()

    const interObs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        inView = entry.isIntersecting
        if (inView) {
          updateSize()
          computeScrollProgress()
          if (!sim.hasEntered) {
            sim.hasEntered = true
            sim.disp = sim.reduced ? sim.target : sim.target - 5.5
          }
        }
        if (inView && tabVisible && !rafId) {
          lastTime = performance.now()
          rafId = requestAnimationFrame(render)
        }
      },
      { threshold: 0.01 },
    )
    interObs.observe(mainEl)

    const onVisChange = () => {
      tabVisible = !document.hidden
      if (inView && tabVisible && !rafId) {
        lastTime = performance.now()
        rafId = requestAnimationFrame(render)
      }
    }
    document.addEventListener('visibilitychange', onVisChange)

    // Reusable math objects
    const worldUp = new THREE.Vector3(0, 1, 0)
    const normalVec = new THREE.Vector3()
    const upVec = new THREE.Vector3()
    const rightVec = new THREE.Vector3()
    const rotMat = new THREE.Matrix4()
    const spiralPos = new THREE.Vector3()
    const spiralQuat = new THREE.Quaternion()
    const targetPos = new THREE.Vector3()
    const targetQuat = new THREE.Quaternion()
    const eulerTilt = new THREE.Euler()
    const tiltQuat = new THREE.Quaternion()
    const rollQuat = new THREE.Quaternion()
    const viewAxis = new THREE.Vector3(0, 0, 1)
    const coreVec = new THREE.Vector3()
    const coreProj = new THREE.Vector3()
    const accentTarget = new THREE.Color()
    const litDark = new THREE.Color(1, 0.96, 0.95)
    const litLight = new THREE.Color(1, 1, 1)

    const render = (now) => {
      rafId = 0
      if (disposed || !inView || !tabVisible) return

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      const pr = renderer.getPixelRatio()
      const rig = stageW / stageH < 0.85 ? TALL_RIG : WIDE_RIG
      if (camera.fov !== rig.fov) {
        camera.fov = rig.fov
        camera.updateProjectionMatrix()
      }

      // Exponential motion state (slower, calmer scroll pacing; hold intro until page loader finishes)
      const loaderActive = document.body.style.overflow === 'hidden'
      const dispRate = sim.reduced ? 40 : 3.2
      const prevDisp = sim.disp
      if (loaderActive && !sim.reduced) {
        sim.disp = sim.target - 5.5
      } else if (sim.hasEntered || sim.reduced) {
        sim.disp += (sim.target - sim.disp) * (1 - Math.exp(-dispRate * dt))
      }
      const instVel = (sim.disp - prevDisp) / dt
      sim.vel = instVel

      const warpTarget = sim.reduced ? 0 : clamp(Math.abs(instVel) * 0.22, 0, 0.9)
      sim.warp += (warpTarget - sim.warp) * (1 - Math.exp(-4 * dt))

      if (!sim.reduced) {
        sim.spin += dt * 0.03 * (1 - sim.openAmount * 0.7)
      }
      const travel = sim.reduced ? sim.disp * 0.5 : sim.disp * 0.5 + (now / 1000) * 0.04

      const openAmtTarget = sim.openIndex !== null ? 1 : 0
      sim.openAmount += (openAmtTarget - sim.openAmount) * (1 - Math.exp(-5 * dt))

      // Pointer parallax
      if (sim.reduced) {
        sim.lookX = 0
        sim.lookY = 0
      } else {
        const lookAlpha = 1 - Math.exp(-3 * dt)
        sim.lookX += (sim.pointerX - sim.lookX) * lookAlpha
        sim.lookY += (sim.pointerY - sim.lookY) * lookAlpha
      }
      camera.position.set(0, 0, 0)
      camera.rotation.set(sim.lookY * 0.035, -sim.lookX * 0.05, 0)
      camera.updateMatrixWorld()

      // Sync active index to caption & ticks
      const curIdx = Math.round(clamp(sim.disp, 0, N - 1))
      if (curIdx !== sim.activeIndex) {
        sim.activeIndex = curIdx
        setActiveIndex(curIdx)
      }

      // Update progress bar directly on DOM
      if (barFillRef.current) {
        const frac = clamp(sim.disp / (N - 1), 0, 1)
        barFillRef.current.style.transform = stageW <= 760 ? `scaleX(${frac})` : `scaleY(${frac})`
      }

      // Accent color lerp
      const accentIdx = sim.openIndex !== null ? sim.openIndex : curIdx
      accentTarget.set(VORTEX_CARS[accentIdx].color)
      sim.accent.lerp(accentTarget, 1 - Math.exp(-3 * dt))

      // Core light position & screen pixel projection
      coreVec.set(rig.axisX, rig.axisY, rig.z0 - rig.dz * (N + 0.5))
      coreProj.copy(coreVec).project(camera)
      const corePxX = (coreProj.x * 0.5 + 0.5) * stageW * pr
      const corePxY = (coreProj.y * 0.5 + 0.5) * stageH * pr

      bgMat.uniforms.uCorePixel.value.set(corePxX, corePxY)
      bgMat.uniforms.uStageColor.value.copy(sim.stageColor)
      bgMat.uniforms.uAccent.value.copy(sim.accent)
      bgMat.uniforms.uSpin.value = sim.spin
      bgMat.uniforms.uDisp.value = sim.disp
      bgMat.uniforms.uTravel.value = travel
      bgMat.uniforms.uOpenAmount.value = sim.openAmount
      bgMat.uniforms.uIsLight.value = sim.isLight
      bgMat.uniforms.uTime.value = now / 1000

      // Desktop hover raycast
      let nextHoverIdx = -1
      if (!isTouchOnly && sim.openIndex === null && !dragging && !sim.indexOpen) {
        const sRect = stageEl.getBoundingClientRect()
        if (
          sim.pointerClientX >= sRect.left &&
          sim.pointerClientX <= sRect.right &&
          sim.pointerClientY >= sRect.top &&
          sim.pointerClientY <= sRect.bottom
        ) {
          ndc.set(
            ((sim.pointerClientX - sRect.left) / Math.max(sRect.width, 1)) * 2 - 1,
            -(((sim.pointerClientY - sRect.top) / Math.max(sRect.height, 1)) * 2 - 1),
          )
          raycaster.setFromCamera(ndc, camera)
          const pickable = cardMeshes.filter((m) => m.visible && m.material.uniforms.uAlpha.value > 0.25)
          const hits = raycaster.intersectObjects(pickable, false)
          if (hits.length > 0) {
            nextHoverIdx = cardMeshes.indexOf(hits[0].object)
          }
        }
      }

      if (nextHoverIdx !== sim.hoveredIdx) {
        if (nextHoverIdx !== -1 && !sim.reduced) {
          sim.cardsState[nextHoverIdx].glint = -0.4
        }
        sim.hoveredIdx = nextHoverIdx
        setHoverBrand(nextHoverIdx !== -1 ? VORTEX_CARS[nextHoverIdx] : null)
      }

      // Follow pill easing
      if (followRef.current) {
        sim.followX += (sim.pointerClientX + 18 - sim.followX) * 0.22
        sim.followY += (sim.pointerClientY + 18 - sim.followY) * 0.22
        const showPill = !isTouchOnly && sim.hoveredIdx !== -1 && sim.openIndex === null && !sim.indexOpen
        followRef.current.style.transform = `translate3d(${sim.followX}px, ${sim.followY}px, 0) scale(${
          showPill ? 1 : 0.6
        })`
      }

      // Measure left slot target for open card flight
      let hasSlotTarget = false
      if (slotRef.current && stageEl) {
        const sl = slotRef.current.getBoundingClientRect()
        const st = stageEl.getBoundingClientRect()
        if (sl.width > 10 && sl.height > 10) {
          hasSlotTarget = true
          const F = Math.max(40, Math.min(sl.width, sl.height * 1.6))
          const halfFovRad = (camera.fov * Math.PI) / 360
          const D = (CARD_W * st.height) / (2 * F * Math.tan(halfFovRad))
          const slCx = sl.left + sl.width / 2 - st.left
          const slCy = sl.top + sl.height / 2 - st.top
          const ndcX = (slCx / st.width) * 2 - 1
          const ndcY = -((slCy / st.height) * 2 - 1)
          const halfH = D * Math.tan(halfFovRad)
          const halfW = halfH * (st.width / st.height)
          targetPos.set(ndcX * halfW, ndcY * halfH, -D).applyMatrix4(camera.matrixWorld)

          eulerTilt.set(sim.pointerY * 0.1, -sim.pointerX * 0.14, 0, 'YXZ')
          tiltQuat.setFromEuler(eulerTilt)
          targetQuat.copy(camera.quaternion).multiply(tiltQuat)
        }
      }

      const litColorVec = sim.isLight > 0.5 ? litLight : litDark

      // Update each of the 14 cards
      for (let j = 0; j < N; j++) {
        const st = sim.cardsState[j]
        const mesh = cardMeshes[j]
        const mat = mesh.material

        // Animate openProgress
        const elapsed = (now - st.openAnimStart) / 1000
        if (st.openProgress !== st.openTarget) {
          const rawT = clamp(elapsed / st.openAnimDur, 0, 1)
          const eased =
            st.openTarget > st.openAnimFrom ? easeInOutCubic(rawT) : easeOutQuart(rawT)
          st.openProgress = st.openAnimFrom + (st.openTarget - st.openAnimFrom) * eased
          if (rawT >= 1) st.openProgress = st.openTarget
        }

        // Hover & glint
        const hTarget = j === sim.hoveredIdx ? 1 : 0
        st.hover += (hTarget - st.hover) * (1 - Math.exp(-9 * dt))
        if (st.glint >= -0.4 && st.glint <= 1.7) {
          st.glint += dt * 2.2
        }

        // Spiral slot
        let X = (((j - sim.disp) % N) + N) % N
        if (X > N - 1.2) X -= N

        const U = rig.theta0 + rig.dir * X * rig.step * (1 - sim.warp * 0.06) + sim.spin
        const z = rig.z0 - X * rig.dz * (1 + sim.warp * 0.2)

        const baseX = rig.axisX + rig.r * Math.cos(U)
        const baseY = rig.axisY + rig.r * Math.sin(U)

        // Hover slides 0.32 toward axis & 0.3 toward camera
        const hx = baseX + (rig.axisX - baseX) * (0.32 * st.hover / Math.max(rig.r, 0.01))
        const hy = baseY + (rig.axisY - baseY) * (0.32 * st.hover / Math.max(rig.r, 0.01))
        const hz = z + 0.3 * st.hover
        spiralPos.set(hx, hy, hz)

        // Orientation leaning toward axis & camera
        normalVec.set(-Math.cos(U), -Math.sin(U), rig.tilt * (1 + st.hover * 0.35)).normalize()
        upVec.copy(worldUp).addScaledVector(normalVec, -normalVec.y).normalize()
        rightVec.crossVectors(upVec, normalVec).normalize()
        rotMat.makeBasis(rightVec, upVec, normalVec)
        spiralQuat.setFromRotationMatrix(rotMat)

        // Visibility & fog
        const back = smoothstep(0.8, Math.max(2, N - 1.4), X)
        const frontFade =
          smoothstep(-0.95, -0.25, X) *
          (1 - back * 0.88) *
          (1 - smoothstep(Math.max(1.5, N - 2.1), Math.max(2.2, N - 1.25), X))
        const dim = 1 - sim.openAmount * (1 - st.openProgress) * 0.6
        const alpha = (frontFade + (1 - frontFade) * st.openProgress) * dim
        const fog = Math.min(1, back * 0.35 * (1 - st.openProgress) + sim.openAmount * (1 - st.openProgress) * 0.6)

        if (alpha < 0.002) {
          mesh.visible = false
          continue
        }
        mesh.visible = true

        // Flight interpolation when opening/closing
        const op = st.openProgress
        if (op > 0.001 && hasSlotTarget) {
          mesh.position.copy(spiralPos).lerp(targetPos, op)
          if (!sim.reduced) {
            mesh.position.z += Math.sin(Math.PI * op) * 0.7
          }
          mesh.quaternion.copy(spiralQuat).slerp(targetQuat, op)
          if (!sim.reduced) {
            const rollAngle = Math.sin(Math.PI * op) * 0.22 * st.rollSign
            rollQuat.setFromAxisAngle(viewAxis, rollAngle)
            mesh.quaternion.multiply(rollQuat)
          }
        } else {
          mesh.position.copy(spiralPos)
          mesh.quaternion.copy(spiralQuat)
        }

        const scaleVal = (1 + 0.035 * st.hover) * (1 - op) + op
        mesh.scale.setScalar(scaleVal)

        const openCurvFade = 1 - smoothstep(0.12, 0.85, op)
        const k = sim.reduced
          ? 0.13 * openCurvFade
          : 0.13 * (1 + sim.warp * 0.45) * (1 - st.hover * 0.3) * openCurvFade
        if (Math.abs(k - st.lastK) > 1e-4) {
          st.lastK = k
          bendCardGeometry(cardGeos[j], cardBaseXYs[j], k)
        }

        mat.depthTest = op <= 0.02
        mesh.renderOrder = op > 0.02 ? 10 + op : 0

        mat.uniforms.uStageColor.value.copy(sim.stageColor)
        mat.uniforms.uLitColor.value.copy(litColorVec)
        mat.uniforms.uCorePos.value.copy(coreVec)
        mat.uniforms.uHover.value = st.hover
        mat.uniforms.uGlint.value = sim.reduced ? -1 : st.glint
        mat.uniforms.uFog.value = fog
        mat.uniforms.uAlpha.value = alpha
      }

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      disposed = true
      clearTimeout(snapTimer)
      cancelAnimationFrame(rafId)
      resizeObs.disconnect()
      interObs.disconnect()
      document.removeEventListener('visibilitychange', onVisChange)
      window.removeEventListener('scroll', onScroll)
      stageEl.removeEventListener('pointermove', onPointerMove)
      stageEl.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      stageEl.removeEventListener('pointerleave', onPointerLeave)
      bgGeo.dispose()
      bgMat.dispose()
      cardGeos.forEach((g) => g.dispose())
      cardTextures.forEach((t) => t.dispose())
      cardMeshes.forEach((m) => m.material.dispose())
      renderer.dispose()
    }
  }, [openCase, scrollToCard])

  const handleStageKeyDown = (e) => {
    if (openIndex !== null) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault()
      scrollToCard(Math.min(N - 1, activeIndex + 1))
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault()
      scrollToCard(Math.max(0, activeIndex - 1))
    } else if (e.key === 'Home') {
      e.preventDefault()
      scrollToCard(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      scrollToCard(N - 1)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openCase(activeIndex)
    }
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('vortexmotorsportsamrita@gmail.com')
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const activeCase = openIndex !== null ? VORTEX_CARS[openIndex] : null

  return (
    <section
      id={id}
      ref={rootRef}
      className={`vx ${openIndex !== null ? 'is-open' : ''} ${indexOpen ? 'is-index' : ''}`}
      data-theme={theme}
      style={{ '--n': N }}
      aria-label="Cars through the years — Motorsport showcase"
    >
      <div ref={pinRef} className="vx__pin">
        {/* 1. 3D Stage */}
        <div
          ref={stageRef}
          className={`vx__stage ${hoverBrand ? 'is-hover' : ''} ${grabbing ? 'is-grabbing' : ''}`}
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label="6 cars. Scroll or use the arrow keys to move through them, Enter to open the one in front."
          onKeyDown={handleStageKeyDown}
        >
          {!webglFailed ? (
            <canvas ref={canvasRef} className="vx__canvas" />
          ) : (
            <div className="vx__fallback">
              {VORTEX_CARS.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  className="vx__fallback-card"
                  onClick={() => openCase(idx)}
                  aria-label={`Open ${c.brand}`}
                >
                  {fallbackImgs[idx] && <img src={fallbackImgs[idx]} alt={c.brand} />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Top controls */}
        <header className="vx__bar">
          <nav className="vx__nav" aria-label="Vortex showcase controls">
            <button
              type="button"
              className="vx__pill vx__theme"
              onClick={toggleTheme}
              aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
              title={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            >
              <svg className="vx__sun" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <circle cx="10" cy="10" r="3.6" />
                <path d="M10 2.2v1.6M10 16.2v1.6M2.2 10h1.6M16.2 10h1.6M4.5 4.5l1.1 1.1M14.4 14.4l1.1 1.1M15.5 4.5l-1.1 1.1M5.6 14.4l-1.1 1.1" />
              </svg>
              <svg className="vx__moon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="M15.6 12.4A6.2 6.2 0 0 1 7.6 4.4a6.2 6.2 0 1 0 8 8Z" />
              </svg>
            </button>

            <button
              type="button"
              className="vx__pill"
              aria-expanded={indexOpen}
              onClick={() => {
                setContactOpen(false)
                setIndexOpen((o) => !o)
              }}
            >
              Index <sup>{N}</sup>
            </button>

            <div className="vx__contact-wrap">
              <button
                type="button"
                className="vx__pill"
                aria-expanded={contactOpen}
                onClick={() => {
                  setIndexOpen(false)
                  setContactOpen((o) => !o)
                }}
              >
                Contact
              </button>

              <div className={`vx__contact-pop ${contactOpen ? 'is-open' : ''}`} aria-hidden={!contactOpen}>
                <p className="vx__contact-copy">
                  Vortex Amrita Racing — Formula Student team of SAE Amritapuri. Fifteen years of building and racing student formula cars.
                </p>

                <button
                  type="button"
                  className={`vx__email-btn ${copied ? 'is-copied' : ''}`}
                  onClick={handleCopyEmail}
                >
                  <span>vortexmotorsportsamrita@gmail.com</span>
                  <span className="vx__email-icons" aria-hidden="true">
                    <svg className="vx__copy-ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="7" y="7" width="9" height="9" rx="2" />
                      <path d="M4 13V5a2 2 0 0 1 2-2h8" />
                    </svg>
                    <svg className="vx__check" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                    </svg>
                  </span>
                </button>
                <span className="vx__sr-only" aria-live="polite">
                  {copied ? 'Email copied' : ''}
                </span>

                <div className="vx__contact-links">
                  <a href="mailto:vortexmotorsportsamrita@gmail.com">Email</a>
                  <a href="https://www.instagram.com/vortexmotorsports_/" target="_blank" rel="noreferrer">
                    Instagram
                  </a>
                </div>
              </div>
            </div>
          </nav>
        </header>

        {/* 3. Caption block (bottom left) */}
        <div className="vx__caption">
          <div className="vx__counter">
            <span className="vx__roll-win" aria-hidden="true">
              <span
                className="vx__roll-strip"
                style={{ transform: `translateY(${-activeIndex * 1.3}em)` }}
              >
                {VORTEX_CARS.map((_, i) => (
                  <span key={i}>{String(i + 1).padStart(2, '0')}</span>
                ))}
              </span>
            </span>
            <span>/ {N}</span>
          </div>

          <div className="vx__meta-stack">
            {VORTEX_CARS.map((c, i) => (
              <div
                key={c.id}
                className={`vx__meta-item ${
                  i === activeIndex ? 'is-cur' : i < activeIndex ? 'is-prev' : ''
                }`}
              >
                {c.role} · {c.channels} · {c.year}
              </div>
            ))}
          </div>

          <p className={`vx__hint ${hintGone ? 'is-gone' : ''}`}>
            Scroll to travel · click a card to open
          </p>

          <div className="vx__title-stack">
            {VORTEX_CARS.map((c, i) => (
              <h3
                key={c.id}
                className={`vx__title-item ${
                  i === activeIndex ? 'is-cur' : i < activeIndex ? 'is-prev' : ''
                }`}
              >
                <span className="vx__dot" style={{ background: c.color }} aria-hidden="true" />
                {c.brand}
              </h3>
            ))}
          </div>
        </div>

        {/* 4. Vertical progress meter */}
        <div className="vx__meter" aria-label="Builds progress">
          <div className="vx__ticks">
            {VORTEX_CARS.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className={`vx__tick ${i === activeIndex ? 'is-cur' : ''}`}
                style={{ '--tick-color': c.color }}
                aria-label={`Jump to ${c.brand}`}
                onClick={() => scrollToCard(i)}
              >
                <span className="vx__tick-line" />
                <span className="vx__tick-tip">{c.brand}</span>
              </button>
            ))}
          </div>
          <div className="vx__bar-track" aria-hidden="true">
            <div ref={barFillRef} className="vx__bar-fill" />
          </div>
        </div>

        {/* 5. Cursor follow pill */}
        <div
          ref={followRef}
          className={`vx__follow ${hoverBrand && openIndex === null && !indexOpen ? 'is-vis' : ''}`}
          aria-hidden="true"
        >
          <span className="vx__follow-dot" style={{ background: hoverBrand?.color }} />
          <span>{hoverBrand?.brand}</span>
          <span className="vx__follow-view">View</span>
        </div>

        {/* 6. Case-study dialog */}
        <div
          className={`vx__case ${openIndex !== null ? 'is-open' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={activeCase ? `${activeCase.brand} case study` : 'Car details'}
          aria-hidden={openIndex === null}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCase()
          }}
        >
          <div ref={slotRef} className="vx__slot" aria-hidden="true" />

          <div ref={panelRef} className="vx__panel">
            {activeCase && (
              <>
                <div className="vx__panel-item vx__case-eyebrow" style={{ '--i': 0 }}>
                  <span
                    className="vx__case-dot"
                    style={{ background: activeCase.color }}
                    aria-hidden="true"
                  />
                  Case {String(openIndex + 1).padStart(2, '0')} / {N} · {activeCase.year}
                </div>

                <h3 className="vx__panel-item vx__case-brand" style={{ '--i': 1 }}>
                  {activeCase.brand}
                </h3>

                <p className="vx__panel-item vx__case-title" style={{ '--i': 2 }}>
                  {activeCase.title}
                </p>

                <p className="vx__panel-item vx__case-text" style={{ '--i': 3 }}>
                  {activeCase.caseText}
                </p>

                <div className="vx__panel-item vx__case-stats" style={{ '--i': 4 }}>
                  {activeCase.stats.map((st, idx) => (
                    <div key={idx}>
                      <AnimatedStat valueStr={st.value} active={openIndex !== null} />
                      <div className="vx__stat-lbl">{st.label}</div>
                    </div>
                  ))}
                </div>

                <dl className="vx__panel-item vx__case-specs" style={{ '--i': 5 }}>
                  <div className="vx__spec-row">
                    <dt>Role</dt>
                    <dd>{activeCase.role}</dd>
                  </div>
                  <div className="vx__spec-row">
                    <dt>Chassis</dt>
                    <dd>{activeCase.specs.chassis}</dd>
                  </div>
                  <div className="vx__spec-row">
                    <dt>Powertrain</dt>
                    <dd>{activeCase.specs.powertrain}</dd>
                  </div>
                </dl>

                <div className="vx__panel-item vx__case-actions" style={{ '--i': 6 }}>
                  <button type="button" className="vx__case-cta" onClick={closeCase}>
                    Back to Spiral
                    <span className="vx__case-cta-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </button>

                  <button
                    type="button"
                    className="vx__case-nav-btn"
                    aria-label="Previous car"
                    onClick={() => openCase((openIndex - 1 + N) % N)}
                  >
                    ←
                  </button>

                  <button
                    type="button"
                    className="vx__case-nav-btn"
                    aria-label="Next car"
                    onClick={() => openCase((openIndex + 1) % N)}
                  >
                    →
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            className="vx__close"
            aria-label="Close case study"
            onClick={closeCase}
          >
            ✕
          </button>
        </div>

        {/* 7. Index dialog */}
        <div
          className={`vx__index ${indexOpen ? 'is-open' : ''}`}
          role="dialog"
          aria-label={`Index of ${N} cars`}
          aria-hidden={!indexOpen}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIndexOpen(false)
          }}
        >
          <div ref={indexCardRef} className="vx__index-card">
            {VORTEX_CARS.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className={`vx__index-row ${i === activeIndex ? 'is-cur' : ''}`}
                style={{ '--i': i }}
                onMouseEnter={() => scrollToCard(i)}
                onFocus={() => scrollToCard(i)}
                onClick={() => openCase(i)}
              >
                <span className="vx__index-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="vx__index-dot" style={{ background: c.color }} aria-hidden="true" />
                <span className="vx__index-brand">{c.brand}</span>
                <span className="vx__index-title">{c.title}</span>
                <span className="vx__index-year">{c.year}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
