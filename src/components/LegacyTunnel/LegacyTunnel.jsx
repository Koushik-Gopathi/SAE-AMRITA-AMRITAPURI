import { useEffect, useRef, useState } from 'react'
import SeasonCard from '../SeasonCard.jsx'
import './LegacyTunnel.css'

// Background photo behind the tunnel: the team with their car at the Amritapuri campus.
const BACKDROP = '/images/team-amritapuri.jpg'

// How much page scroll each season gets, in viewport heights.
const SCROLL_PER_SEASON = 0.6

// Depth path of one photo, in "steps" (d = 0 when the photo is at its closest readable spot):
//   d = -FAR  .. starts far back in the middle of the tunnel, invisible
//   d = 0     .. full size, off to its side
//   d = NEAR  .. flies past the viewer and fades away
const FAR = 1.7
const NEAR = 0.65
const Z_FAR = -2600
const Z_NEAR = 900

const clamp = (v, a, b) => Math.min(Math.max(v, a), b)
const smooth = (t) => {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

/**
 * Legacy seasons as a scroll-driven photo tunnel: the section pins to the screen
 * over a background photo, and each season's car comes from deep in the middle,
 * grows towards you on alternate sides (left, right, left…) and flies past.
 * Scrolling drives it, so it moves at the visitor's pace and reverses on the way up.
 * Visitors who ask for reduced motion get the plain card grid instead.
 */
export default function LegacyTunnel({ seasons }) {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const trackRef = useRef(null)
  const itemsRef = useRef([])
  const bgRef = useRef(null)
  const yearRef = useRef(null)
  const introRef = useRef(null)

  useEffect(() => {
    if (reduced) return
    const track = trackRef.current
    if (!track) return

    let frame = 0
    let running = false
    let lastYear = ''
    const count = seasons.length

    const render = () => {
      frame = 0
      const rect = track.getBoundingClientRect()
      const scrollable = rect.height - window.innerHeight
      const p = clamp(-rect.top / scrollable, 0, 1)
      const narrow = window.innerWidth < 760
      const spread = narrow ? window.innerWidth * 0.17 : Math.min(window.innerWidth * 0.2, 300)

      // s runs from "first photo still far away" to "last photo has passed".
      const s = -FAR + 0.2 + p * (count - 1 + FAR + NEAR - 0.2)
      let nearest = null
      let nearestDist = Infinity

      itemsRef.current.forEach((el, i) => {
        if (!el) return
        const d = s - i
        if (d < -FAR || d > NEAR) {
          el.style.opacity = '0'
          el.style.visibility = 'hidden'
          return
        }
        const z = d < 0 ? (d / FAR) * -Z_FAR : (d / NEAR) * Z_NEAR
        const side = i % 2 === 0 ? -1 : 1
        const y = (i % 3) - 1 // -1, 0, 1: small height changes so it doesn't look like a grid
        const fadeIn = smooth((d + FAR) / 0.55)
        const fadeOut = 1 - smooth((d - NEAR * 0.2) / (NEAR * 0.45))
        el.style.visibility = 'visible'
        el.style.opacity = String(fadeIn * fadeOut)
        el.style.transform = `translate3d(calc(-50% + ${side * spread}px), calc(-50% + ${y * 36}px), ${z}px)`
        el.style.zIndex = String(1000 + Math.round(z))

        if (Math.abs(d) < nearestDist) {
          nearestDist = Math.abs(d)
          nearest = seasons[i]
        }
      })

      // Big outline year behind the photos follows the photo closest to the viewer.
      const year = nearest && nearestDist < 0.9 ? nearest.year : ''
      if (year !== lastYear && yearRef.current) {
        yearRef.current.textContent = year
        yearRef.current.classList.remove('is-in')
        void yearRef.current.offsetWidth // restart the fade
        if (year) yearRef.current.classList.add('is-in')
        lastYear = year
      }

      if (bgRef.current) bgRef.current.style.transform = `scale(${1.12 - p * 0.12})`
      if (introRef.current) introRef.current.style.opacity = String(1 - smooth(p / 0.06))
    }

    const request = () => {
      if (!frame) frame = requestAnimationFrame(render)
    }

    // Only listen while the section is near the screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true
          window.addEventListener('scroll', request, { passive: true })
          window.addEventListener('resize', request)
          request()
        } else if (!entry.isIntersecting && running) {
          running = false
          window.removeEventListener('scroll', request)
          window.removeEventListener('resize', request)
        }
      },
      { rootMargin: '200px 0px' }
    )
    io.observe(track)
    render()

    return () => {
      io.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      cancelAnimationFrame(frame)
    }
  }, [reduced, seasons])

  if (reduced) {
    return (
      <div className="legacy__grid">
        {seasons.map((season) => (
          <SeasonCard key={season.year} season={season} />
        ))}
      </div>
    )
  }

  return (
    <div
      ref={trackRef}
      className="tunnel"
      style={{ height: `${100 + seasons.length * SCROLL_PER_SEASON * 100}vh` }}
    >
      <div className="tunnel__stage">
        <div className="tunnel__bg" aria-hidden="true">
          <img ref={bgRef} src={BACKDROP} alt="" loading="lazy" />
        </div>
        <div className="tunnel__shade" aria-hidden="true" />

        <span ref={yearRef} className="tunnel__year" aria-hidden="true" />

        <p ref={introRef} className="tunnel__intro">
          <span>2011 → today</span>
          Scroll through the seasons
        </p>

        <ol className="tunnel__space">
          {seasons.map((season, i) => (
            <li
              key={season.year}
              ref={(el) => (itemsRef.current[i] = el)}
              className={`tunnel__item${season.upcoming ? ' tunnel__item--upcoming' : ''}`}
            >
              <figure className="tunnel__photo">
                {season.image ? (
                  <img src={season.image} alt={`${season.event} ${season.year}`} loading="lazy" />
                ) : (
                  <span className="tunnel__ghost" aria-hidden="true">
                    {season.year}
                  </span>
                )}
              </figure>
              <p className="tunnel__caption">
                <strong>{season.event}</strong>
                <span>
                  {season.upcoming ? 'Coming · ' : ''}
                  {season.year}
                </span>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
