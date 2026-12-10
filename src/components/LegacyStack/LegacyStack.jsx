import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SeasonCard from '../SeasonCard.jsx'
import './LegacyStack.css'

gsap.registerPlugin(ScrollTrigger)

/*
 * Legacy seasons, after Codrops' "On-Scroll 3D Stack Motion Effect" (MIT, codrops/3DStackMotion).
 * The full sequence of the demo:
 *   1. Intro: a grid of season tiles (photo, year, event, car, result) that tip back and
 *      sink into the dark one by one as they scroll away.
 *   2. Three titled chapters, each a 3D stack of photo plates with its own motion
 *      (the demo's effect 1, 2 and 3): the plates spin and fly from deep behind the screen
 *      out past the viewer as the chapter scrolls by.
 *   3. A closing line.
 * Class names avoid "card" and <article> because Home's GSAP reveal targets those.
 * Visitors who ask for reduced motion get the plain season grid.
 */

// Plates per stack. Photos repeat to fill it until more arrive (add `image` in content.js).
const PLATES = 27

// The demo's three stack motions. `rot` is the spin; z runs from deep behind to past the viewer.
// The z end values keep the demo's exact behaviour (its index offset is subtracted).
const EFFECTS = [
  {
    transform: 'rotate3d(1, 0, 0, -25deg) rotate3d(0, 1, 0, 50deg) rotate3d(0, 0, 1, 25deg)',
    ease: 'power1',
    z: (i, W) => [-2.65 * W - i * 0.03 * W, 1.4 * W - i * 0.03 * W],
    rotFrom: { rotationZ: -220 },
    rotTo: { rotationY: -30, rotationZ: 120, stagger: 0.005 },
  },
  {
    transform: 'rotate3d(1, 0, 0, 55deg) rotate3d(0, 1, 0, 30deg)',
    ease: 'sine.inOut',
    z: (i, W, H) => [-1.2 * H - i * 0.08 * H, 3 * H - i * 0.08 * H],
    rotFrom: { rotationZ: -130 },
    rotTo: { rotationZ: 360, stagger: 0.006 },
  },
  {
    transform: 'rotate3d(1, 0, 0, 25deg) rotate3d(0, 1, 0, -50deg) rotate3d(0, 0, 1, 25deg)',
    ease: 'power1',
    z: (i, W) => [(-2.5 * W) / 2 - i * 0.07 * W, 2.5 * W - i * 0.07 * W],
    rotFrom: { rotationZ: 10 },
    rotTo: { rotationX: 20, rotationZ: 280, yPercent: -100, stagger: 0.005 },
  },
]

// Chapters of the story; each picks its seasons and gets one stack motion.
const CHAPTERS = [
  { title: 'The SUPRA years', years: '2011 — 2015', pick: (s) => Number(s.year) <= 2015 },
  { title: 'Formula Hybrid', years: '2016 — 2019', pick: (s) => Number(s.year) >= 2016 && !s.upcoming },
  { title: 'The road ahead', years: '2027 · Vortex', pick: () => true },
]

function fill(list) {
  if (!list.length) return []
  return Array.from({ length: PLATES }, (_, i) => list[i % list.length])
}

export default function LegacyStack({ seasons }) {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const rootRef = useRef(null)

  const withPhoto = seasons.filter((s) => s.image)
  const chapters = CHAPTERS.map((c) => {
    const own = withPhoto.filter(c.pick)
    return { ...c, plates: fill(own.length ? own : withPhoto) }
  })

  useLayoutEffect(() => {
    if (reduced || !withPhoto.length) return
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      // 1. Intro tiles tip back and darken as they leave the screen.
      root.querySelectorAll('.lstack__tile').forEach((tile) => {
        gsap.to(tile, {
          ease: 'power1.in',
          startAt: { transformOrigin: '100% 50%', filter: 'brightness(100%)' },
          rotationX: -60,
          yPercent: () => gsap.utils.random(-100, 0),
          z: () => gsap.utils.random(-100, 0),
          filter: 'brightness(0%)',
          scrollTrigger: {
            trigger: tile,
            // Stay flat and readable until the tile reaches the upper part of the screen.
            start: 'clamp(top 35%)',
            end: 'clamp(bottom top)',
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
      })

      // 2. The three stacks.
      root.querySelectorAll('.lstack__wrap').forEach((wrap, n) => {
        const fx = EFFECTS[n % EFFECTS.length]
        const content = wrap.querySelector('.lstack__content')
        const plates = content.querySelectorAll('.lstack__plate')
        const W = () => window.innerWidth
        const H = () => window.innerHeight
        gsap.set(content, { opacity: 0 })

        gsap
          .timeline({
            defaults: { ease: fx.ease },
            scrollTrigger: {
              trigger: wrap,
              start: 'top center',
              end: '+=150%',
              scrub: true,
              invalidateOnRefresh: true,
              onEnter: () => gsap.set(content, { opacity: 1 }),
              onEnterBack: () => gsap.set(content, { opacity: 1 }),
              onLeave: () => gsap.set(content, { opacity: 0 }),
              onLeaveBack: () => gsap.set(content, { opacity: 0 }),
            },
          })
          .fromTo(plates, { z: (i) => fx.z(i, W(), H())[0] }, { z: (i) => fx.z(i, W(), H())[1] }, 0)
          .fromTo(plates, fx.rotFrom, fx.rotTo, 0)
      })
    }, root)

    // Sections above (images, 3D models) change height after load; re-measure when they do.
    let timer = 0
    let lastHeight = document.body.scrollHeight
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight
      if (h === lastHeight) return
      lastHeight = h
      clearTimeout(timer)
      timer = setTimeout(() => ScrollTrigger.refresh(), 200)
    })
    ro.observe(document.body)

    return () => {
      ro.disconnect()
      clearTimeout(timer)
      ctx.revert()
    }
  }, [reduced, withPhoto.length])

  if (reduced || !withPhoto.length) {
    return (
      <div className="legacy__grid">
        {seasons.map((season) => (
          <SeasonCard key={season.year} season={season} />
        ))}
      </div>
    )
  }

  return (
    <div ref={rootRef} className="lstack">
      {/* 1. Intro: every season, readable. */}
      <div className="lstack__intro">
        <h3 className="lstack__intro-title">2011 — 2027</h3>
        <p className="lstack__hint">Scroll through the seasons</p>
        <ol className="lstack__grid">
          {seasons.map((s) => (
            <li key={s.year} className={`lstack__tile${s.upcoming ? ' lstack__tile--upcoming' : ''}`}>
              <div className="lstack__tile-img">
                {s.image ? (
                  <img src={s.image} alt={`${s.event} ${s.year}${s.car ? ` — ${s.car}` : ''}`} loading="lazy" />
                ) : (
                  <span aria-hidden="true">{s.year}</span>
                )}
              </div>
              <h4 className="lstack__tile-title">{s.event}</h4>
              <span className="lstack__tile-meta">{s.upcoming ? `${s.year} · next` : s.year}</span>
              <p className="lstack__tile-sub">{s.car ? `Car · ${s.car}` : ' '}</p>
              <p className="lstack__tile-desc">
                <strong>{s.result}</strong>
                {s.detail && <span>{s.detail}</span>}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* 2. Three chapters, each with its own stack motion. */}
      {chapters.map((c, n) => (
        <div key={c.title} className="lstack__chapter">
          <h3 className="lstack__chapter-title">
            <span>{c.years}</span>
            {c.title}
          </h3>
          <div className="lstack__wrap">
            <div className="lstack__inner">
              <div
                className="lstack__content"
                aria-hidden="true"
                style={{ transform: EFFECTS[n % EFFECTS.length].transform }}
              >
                {c.plates.map((s, i) => (
                  <div key={i} className="lstack__plate">
                    <img src={s.image} alt="" decoding="async" />
                    <div className="lstack__label">
                      <span>{s.year}</span>
                      <span>{s.event}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* 3. Closing line. */}
      <p className="lstack__outro">
        <span>Next on the grid</span>
        Vortex · SAE SUPRA 2027
      </p>
    </div>
  )
}
