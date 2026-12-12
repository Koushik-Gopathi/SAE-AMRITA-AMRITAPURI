import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { scrollToY } from '../../utils/smoothScroll.js'
import './PitLane.css'

const EASE = [0.22, 1, 0.36, 1]
const pad = (n) => String(n).padStart(2, '0')

// "Pit lane" season timeline: a timing-screen track with one sector per season.
// On wide screens the section pins and scrolling drives the car along the track;
// the season at the car's position comes forward. On small screens (or with
// reduced motion) it is a plain stepper driven by buttons, markers and swipes.
export default function PitLane({ seasons }) {
  const n = seasons.length
  const last = Math.max(n - 1, 1)
  const runwayRef = useRef(null)
  const reduce = useReducedMotion()
  const [pinned, setPinned] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)')
    const update = () => setPinned(mq.matches && !reduce)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [reduce])

  // Track fill: scroll progress when pinned, the active step otherwise.
  const target = useMotionValue(0)
  const fill = useSpring(target, { stiffness: 140, damping: 26, mass: 0.6 })
  const carLeft = useTransform(fill, (v) => `${v * 100}%`)

  const { scrollYProgress } = useScroll({ target: runwayRef, offset: ['start start', 'end end'] })

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (!pinned) return
    target.set(p)
    const i = Math.min(n - 1, Math.max(0, Math.round(p * last)))
    setActive((prev) => (prev === i ? prev : i))
  })

  useEffect(() => {
    if (!pinned) target.set(active / last)
  }, [active, pinned, last, target])

  const go = (i) => {
    const next = Math.min(n - 1, Math.max(0, i))
    if (!pinned) {
      setActive(next)
      return
    }
    const el = runwayRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const travel = el.offsetHeight - window.innerHeight
    scrollToY(top + (next / last) * travel + 1)
  }

  const current = seasons[active]

  return (
    <div
      ref={runwayRef}
      className={`pitlane ${pinned ? 'pitlane--pinned' : ''}`}
      style={pinned ? { '--pl-steps': n } : undefined}
    >
      <div className="pitlane__sticky">
        {/* Timing header */}
        <div className="pitlane__readout" aria-live="polite">
          <span className="pitlane__sector">
            Sector <b>{pad(active + 1)}</b> / {pad(n)}
          </span>
          <span className="pitlane__lap">
            <i aria-hidden="true" />
            {current.year} · {current.car || current.event}
          </span>
        </div>

        {/* Track */}
        <div className="pitlane__track">
          <span className="pitlane__start" aria-hidden="true">{pad(1)}</span>
          <div className="pitlane__rail">
            <motion.span className="pitlane__fill" style={{ scaleX: fill }} aria-hidden="true" />
            <motion.span className="pitlane__car" style={{ left: carLeft }} aria-hidden="true">
              <svg viewBox="0 0 24 12">
                <path d="M2 6h14l6-4v8l-6-4" />
              </svg>
            </motion.span>
            {seasons.map((s, i) => (
              <button
                key={s.year}
                type="button"
                className={`pitlane__marker ${i <= active ? 'is-passed' : ''} ${i === active ? 'is-current' : ''}`}
                style={{ left: `${(i / last) * 100}%` }}
                onClick={() => go(i)}
                aria-label={`${s.year} ${s.event}`}
                aria-current={i === active ? 'step' : undefined}
              >
                <span className="pitlane__marker-year">{s.year}</span>
              </button>
            ))}
          </div>
          <span className="pitlane__end" aria-hidden="true">{pad(n)}</span>
        </div>

        {/* Stage */}
        <motion.div
          className="pitlane__stage"
          onPanEnd={(_, info) => {
            if (pinned || Math.abs(info.offset.x) < 50) return
            go(active + (info.offset.x < 0 ? 1 : -1))
          }}
        >
          {seasons.map((s, i) => {
            const offset = i - active
            const dist = Math.abs(offset)
            if (dist > 2) return null
            return (
              <motion.div
                key={s.year}
                className={`pitlane__slot ${offset === 0 ? 'is-center' : ''} ${s.upcoming ? 'is-upcoming' : ''}`}
                initial={false}
                animate={{
                  x: `${offset * 96}%`,
                  scale: offset === 0 ? 1 : dist === 1 ? 0.8 : 0.64,
                  opacity: offset === 0 ? 1 : dist === 1 ? 0.42 : 0,
                  rotateY: offset * -10,
                }}
                transition={{ duration: reduce ? 0 : 0.6, ease: EASE }}
                style={{ zIndex: 10 - dist }}
                onClick={offset !== 0 ? () => go(i) : undefined}
                aria-hidden={offset !== 0}
              >
                <div className="pitlane__media">
                  {s.image ? (
                    <img src={s.image} alt={offset === 0 ? `${s.event} ${s.year}${s.car ? ` — ${s.car}` : ''}` : ''} loading="lazy" />
                  ) : (
                    <span className="pitlane__ghost" aria-hidden="true">{s.year}</span>
                  )}
                  <span className="pitlane__tag">
                    S{pad(i + 1)} · {s.year}
                    {s.car ? ` · ${s.car}` : ''}
                  </span>
                  {s.upcoming && <span className="pitlane__flag">In development</span>}
                </div>
                <div className="pitlane__info">
                  <p className="pitlane__event">{s.event}</p>
                  <h3 className="pitlane__result">{s.result}</h3>
                  {s.detail && <p className="pitlane__detail">{s.detail}</p>}
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        <div className="pitlane__controls">
          <button type="button" className="pitlane__btn" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous season">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          {pinned && <span className="pitlane__hint">Scroll to drive the timeline</span>}
          <button type="button" className="pitlane__btn" onClick={() => go(active + 1)} disabled={active === n - 1} aria-label="Next season">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </div>
  )
}
