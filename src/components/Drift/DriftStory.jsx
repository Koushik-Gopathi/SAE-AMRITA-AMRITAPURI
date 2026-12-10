import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import './DriftStory.css'

function useWide() {
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)')
    const update = () => setWide(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return wide
}

// Photos move at their own rate inside a moving panel: some faster, some slower,
// some against the panel, so the layout shifts apart as it travels.
const PHOTO_RATE = [
  { x: 0.1, y: 0.2 },
  { x: 0.06, y: -0.14 },
  { x: 0.14, y: 0.3 },
]
const STILL = { x: 0, y: 0 }

function Item({ item, slot, panelX, panelY, lead }) {
  const rate = item.kind === 'photo' ? PHOTO_RATE[item.n % PHOTO_RATE.length] : STILL
  const x = useTransform(panelX, (v) => v * rate.x)
  const y = useTransform(panelY, (v) => v * rate.y)
  const cls =
    item.kind === 'photo'
      ? `dstory__photo dstory__photo--${item.n % 3}`
      : `dstory__text ${lead && item.n === 0 ? 'dstory__text--lead' : ''}`
  return (
    <motion.div className={`${cls} dstory__slot-${slot}`} style={{ x, y }}>
      {item.kind === 'photo' ? <img src={item.value.src} alt={item.value.alt || ''} loading="lazy" /> : <p>{item.value}</p>}
    </motion.div>
  )
}

function interleave({ paragraphs = [], photos = [] }) {
  const items = []
  for (let i = 0; i < Math.max(paragraphs.length, photos.length); i += 1) {
    if (photos[i]) items.push({ kind: 'photo', value: photos[i], n: i })
    if (paragraphs[i]) items.push({ kind: 'text', value: paragraphs[i], n: i })
  }
  return items
}

function PanelBody({ panel, lead, panelX, panelY }) {
  return (
    <>
      {panel.header && <div className="dstory__header">{panel.header}</div>}
      <div className={`dstory__grid ${panel.paragraphs?.length ? '' : 'dstory__grid--photos'}`}>
        {interleave(panel).map((item, i) => (
          <Item key={`${item.kind}${item.n}`} item={item} slot={i % 6} panelX={panelX} panelY={panelY} lead={lead} />
        ))}
      </div>
    </>
  )
}

// Story told in panels of text and photos. On wide screens the section pins:
// each panel rises through the screen, then slides away left as the next one
// slides in from the right. Small screens and reduced motion get a normal stack.
export default function DriftStory({ panels = [], lead = false }) {
  const reduce = useReducedMotion()
  const wide = useWide()

  if (!wide || reduce || panels.length < 2) {
    return (
      <div className="dstory dstory--static">
        {panels.map((panel, i) => (
          <StaticPanel key={i} panel={panel} lead={lead && i === 0} />
        ))}
      </div>
    )
  }
  return <PinnedStory panels={panels} lead={lead} />
}

function StaticPanel({ panel, lead }) {
  const zero = useSpring(0)
  return (
    <div className="dstory__panel-static">
      <PanelBody panel={panel} lead={lead} panelX={zero} panelY={zero} />
    </div>
  )
}

// Camera path between blocks, as fractions of the screen. Each move pushes the old
// block out one way while the new one arrives from the opposite side, at the same time.
// 1st: camera goes right and down, so the old block leaves up-left and the new one comes in from the right.
// 2nd: camera goes right and up, so the old block leaves down-left and the new one drops in from the top right.
const MOVES = [
  { x: 1.05, y: 0.55 },
  { x: 0.95, y: -1.1 },
]
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// Camera position at scroll distance v along the keyframes.
function cameraAt(L, v) {
  const k = L?.keys
  if (!k) return { x: 0, y: 0 }
  if (v <= k[0].s) return k[0]
  for (let i = 1; i < k.length; i += 1) {
    if (v <= k[i].s) {
      const a = k[i - 1]
      const b = k[i]
      const t = (v - a.s) / (b.s - a.s || 1)
      const e = b.move ? easeInOut(t) : t
      return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }
    }
  }
  return k[k.length - 1]
}

function PinnedStory({ panels, lead }) {
  const n = panels.length
  const runwayRef = useRef(null)
  const panelRefs = useRef([])
  const layoutRef = useRef(null)
  const [layout, setLayout] = useState(null)

  // Place blocks on a large canvas and build the camera's keyframes:
  // rise through block 0, move to block 1, rise through block 1, move to block 2 ...
  useLayoutEffect(() => {
    const measure = () => {
      const vw = runwayRef.current?.clientWidth || window.innerWidth
      const vh = window.innerHeight
      const travel = Math.round(vh * 1.2)
      let s = 0
      let cx = 0
      let cy = 0
      const pos = []
      const keys = [{ s: 0, x: 0, y: 0 }]
      panelRefs.current.slice(0, n).forEach((el, i) => {
        if (i > 0) {
          const m = MOVES[(i - 1) % MOVES.length]
          cx += vw * m.x
          cy += vh * m.y
          s += travel
          keys.push({ s, x: cx, y: cy, move: true })
        }
        pos.push({ x: cx, y: cy })
        const rise = Math.max(0, (el?.scrollHeight || vh) - vh)
        if (rise) {
          cy += rise
          s += rise
          keys.push({ s, x: cx, y: cy })
        }
      })
      const next = { vw, vh, pos, keys, total: s, key: `${vw}x${vh}:${keys.map((k) => k.s).join(',')}` }
      layoutRef.current = next
      setLayout((prev) => (prev?.key === next.key ? prev : next))
    }
    measure()
    const ro = new ResizeObserver(measure)
    panelRefs.current.forEach((el) => el && ro.observe(el))
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [n])

  const { scrollYProgress } = useScroll({ target: runwayRef, offset: ['start start', 'end end'] })
  const raw = useTransform(scrollYProgress, (p) => p * (layoutRef.current?.total || 0))
  const s = useSpring(raw, { stiffness: 140, damping: 30, mass: 0.35 })

  // Background grid drifts with the camera at half speed.
  const bg = useTransform(s, (v) => {
    const L = layoutRef.current
    if (!L) return '0px 0px'
    const c = cameraAt(L, v)
    return `${-c.x * 0.5}px ${-c.y * 0.5}px`
  })

  return (
    <div
      ref={runwayRef}
      className="dstory dstory--pinned"
      style={{ height: layout ? layout.total + layout.vh : `${n * 150}vh` }}
    >
      <div className="dstory__sticky">
        <motion.div className="dstory__bg" style={{ backgroundPosition: bg }} aria-hidden="true" />
        {panels.map((panel, i) => (
          <Panel
            key={i}
            index={i}
            panel={panel}
            lead={lead && i === 0}
            s={s}
            layoutRef={layoutRef}
            setRef={(el) => {
              panelRefs.current[i] = el
            }}
          />
        ))}
      </div>
    </div>
  )
}

function Panel({ index, panel, lead, s, layoutRef, setRef }) {
  const x = useTransform(s, (v) => {
    const L = layoutRef.current
    if (!L) return index === 0 ? 0 : window.innerWidth * 2
    return L.pos[index].x - cameraAt(L, v).x
  })
  const y = useTransform(s, (v) => {
    const L = layoutRef.current
    if (!L) return 0
    return L.pos[index].y - cameraAt(L, v).y
  })

  return (
    <motion.div ref={setRef} className="dstory__panel" style={{ x, y }}>
      <PanelBody panel={panel} lead={lead} panelX={x} panelY={y} />
    </motion.div>
  )
}
