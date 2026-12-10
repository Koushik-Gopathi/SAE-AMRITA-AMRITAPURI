import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SeasonCard from '../SeasonCard.jsx'
import './LegacyGrid.css'

gsap.registerPlugin(ScrollTrigger)

/*
 * Legacy seasons as a perspective photo grid, after the first effect of Codrops'
 * "On-Scroll Perspective Grid Animations" (MIT, codrops/Scroll3DGrid): the grid is turned
 * in 3D and its photos stream sideways past at different depths.
 * Every photo carries its season's year and name. Photos repeat to fill the grid until more
 * arrive (add `image` to a season in content.js). Class names avoid "card" and <article>
 * because Home's GSAP reveal targets those. Reduced motion gets the plain season grid.
 */

const GRIDS = [
  {
    // Whole photos (never cropped), large, and spread over the full width: a gentler turn
    // than the demo and shorter sideways runs, so the screen stays covered edge to edge.
    // No turn on the whole grid (a turn pushes one side back and empties it); depth comes
    // from each photo sitting at its own distance instead.
    count: 24,
    vars: { '--lg-perspective': '1200px', '--lg-columns': '3', '--lg-gap': '4vw', '--lg-width': '100%' },
    narrowColumns: 2,
    title: ['Built by students,', 'raced across India.'],
    titleClass: 'lgrid__title--right lgrid__title--top',
    // Alternate rows travel in opposite directions, so both sides of the screen stay
    // filled the whole time instead of the sheet sliding off to one side.
    animate: (tl, wrap, items) => {
      const cols = getComputedStyle(wrap).gridTemplateColumns.split(' ').length || 1
      const dir = (i) => (Math.floor(i / cols) % 2 ? -1 : 1)
      return tl
        .set(items, { z: () => gsap.utils.random(-450, 150) })
        .fromTo(
          items,
          { xPercent: (i) => dir(i) * -gsap.utils.random(50, 140) },
          { xPercent: (i) => dir(i) * gsap.utils.random(50, 140) },
          0
        )
    },
  },
]

export default function LegacyGrid({ seasons }) {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const rootRef = useRef(null)
  const withPhoto = seasons.filter((s) => s.image)

  useLayoutEffect(() => {
    if (reduced || !withPhoto.length) return
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      root.querySelectorAll('.lgrid__grid').forEach((grid, n) => {
        const wrap = grid.querySelector('.lgrid__wrap')
        const items = grid.querySelectorAll('.lgrid__item')
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: wrap,
            start: 'top bottom+=5%',
            end: 'bottom top-=5%',
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        GRIDS[n].animate(tl, wrap, items)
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
    <div ref={rootRef} className="lgrid">
      {GRIDS.map((g, n) => (
        <section key={n} className={`lgrid__block${n > 0 ? ' lgrid__block--spacing' : ''}`}>
          <div
            className="lgrid__grid"
            style={{ ...g.vars, '--lg-columns-narrow': g.narrowColumns }}
            aria-hidden="true"
          >
            <div className="lgrid__wrap">
              {Array.from({ length: g.count }, (_, i) => {
                const s = withPhoto[(i + n * 3) % withPhoto.length]
                return (
                  <div key={i} className="lgrid__item">
                    <img className="lgrid__img" src={s.image} alt="" decoding="async" />
                    <div className="lgrid__caption">
                      <span className="lgrid__year">{s.year}</span>
                      <span className="lgrid__name">
                        {s.event}
                        {s.car ? ` · ${s.car}` : ''}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <h3 className={`lgrid__title ${g.titleClass}`}>
            {g.title[0]}
            <br />
            {g.title[1]}
          </h3>
        </section>
      ))}

      {/* Screen readers get the seasons as a plain list. */}
      <ul className="lgrid__sr">
        {seasons.map((s) => (
          <li key={s.year}>
            {s.year}, {s.event}
            {s.car ? `, ${s.car}` : ''}: {s.result}
          </li>
        ))}
      </ul>
    </div>
  )
}
