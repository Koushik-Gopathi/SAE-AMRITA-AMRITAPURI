import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './ClubMotion.css'

gsap.registerPlugin(ScrollTrigger)

/*
 * Scroll motion for club pages. A page opts in with <ClubDetailLayout motion> and gives each
 * section a `motion` key; the layout then renders that section's motion markup (below) and
 * this hook animates it with GSAP ScrollTrigger:
 *
 *   highlight  statement paragraph lights up word by word
 *   split      text held on the left while photos open from a slit on the right
 *   stack      points pin and stack like slides, the one beneath shrinking and dimming
 *   showcase   pinned car stage: 0–100 counter, then spec callouts draw out one by one
 *   track      pinned horizontal run of panels with a progress bar
 *   raceline   red line draws down the timeline, each year lights as the line reaches it
 *   wave       cards rise in a staggered wave
 *   assemble   scattered 3D tiles come together into the grid
 *   zoom       camera pushes through layered photos to the content
 *
 * Wide screens get the pinned versions; phones get lighter ones; reduced motion gets none.
 */

const STICKY_TOP = 110 // px, keep in step with --cm-sticky-top in ClubMotion.css
const STICKY_STEP = 18 // px, keep in step with --cm-sticky-step

// Same pseudo-random numbers on every load, so the scatter never looks broken.
const seeded = (i, salt = 1) => {
  const x = Math.sin((i + 1) * 12.9898 * salt) * 43758.5453
  return x - Math.floor(x)
}

const EFFECTS = {
  highlight(section) {
    const words = section.querySelectorAll('.cm-word')
    if (!words.length) return
    gsap.fromTo(
      words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: section.querySelector('.cm-highlight'), start: 'top 78%', end: 'bottom 50%', scrub: true },
      }
    )
  },

  split(section, wide) {
    // Text-only version (no photos yet): paragraphs rise in one after another.
    if (!section.querySelector('.cm-split')) {
      const paras = section.querySelectorAll('.club-richtext p')
      gsap.from(paras, {
        opacity: 0,
        y: 36,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.18,
        scrollTrigger: { trigger: paras[0], start: 'top 85%', toggleActions: 'play none none reverse' },
      })
      return
    }
    section.querySelectorAll('.cm-split__shot').forEach((shot) => {
      const img = shot.querySelector('img')
      gsap
        .timeline({ scrollTrigger: { trigger: shot, start: 'top 94%', end: 'top 40%', scrub: true } })
        .fromTo(shot, { clipPath: 'inset(47% 0% 47% 0% round 10px)' }, { clipPath: 'inset(0% 0% 0% 0% round 10px)', ease: 'none' }, 0)
        .fromTo(img, { scale: 1.28 }, { scale: 1, ease: 'none' }, 0)
    })
    if (!wide) return
    const paras = [...section.querySelectorAll('.cm-split__para')]
    const activate = (n) => paras.forEach((p, i) => p.classList.toggle('is-active', i === n))
    activate(0)
    section.querySelectorAll('.cm-split__group').forEach((group) => {
      const n = Number(group.dataset.para)
      ScrollTrigger.create({
        trigger: group,
        start: 'top 55%',
        end: 'bottom 55%',
        onEnter: () => activate(n),
        onEnterBack: () => activate(n),
      })
    })
    return () => paras.forEach((p) => p.classList.remove('is-active'))
  },

  stack(section) {
    const items = [...section.querySelectorAll('.club-list__item')]
    const list = items[0]?.parentElement
    if (!list) return
    // Sticky items can't be measured where they sit in the flow, so measure from the list:
    // the natural top of item k is the heights of the items before it plus the gaps.
    const naturalTop = (k) => {
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0
      return items.slice(0, k).reduce((sum, el) => sum + el.offsetHeight + gap, 0)
    }
    items.forEach((item, i) => {
      if (i === items.length - 1) return
      // Only starts once the next point reaches this one's bottom edge, i.e. as it is being covered.
      gsap.fromTo(item, { scale: 1, filter: 'brightness(1)' }, {
        scale: 0.95,
        filter: 'brightness(0.6)',
        transformOrigin: '50% 0%',
        ease: 'none',
        scrollTrigger: {
          trigger: list,
          start: () => `top+=${naturalTop(i + 1)} ${STICKY_TOP + i * STICKY_STEP + item.offsetHeight}px`,
          end: () => `top+=${naturalTop(i + 1)} ${STICKY_TOP + (i + 1) * STICKY_STEP}px`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
    })
  },

  showcase(section, wide) {
    const stage = section.querySelector('.cm-show__stage')
    if (!stage) return
    const car = stage.querySelector('.cm-show__frame')
    const shots = [...stage.querySelectorAll('.cm-show__shot')]
    const num = stage.querySelector('.cm-show__num')
    const callouts = [...stage.querySelectorAll('.cm-show__callout')]
    const counter = { v: 0 }
    const target = Number(num?.dataset.target || 0)
    const paint = () => num && (num.textContent = counter.v.toFixed(1))
    paint()

    if (wide) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'center 54%',
          end: () => `+=${callouts.length * 32 + 50}%`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })
      tl.fromTo(car, { scale: 0.8, opacity: 0.25, filter: 'blur(6px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1 }, 0)
        .to(counter, { v: target, duration: 1, ease: 'power2.out', onUpdate: paint }, 0)
      // One photo per callout step: the cars the 2027 car builds on.
      shots.forEach((shot, i) => {
        if (i === 0) return
        const at = 1 + (i - 1) * ((callouts.length * 0.55) / Math.max(1, shots.length - 1))
        tl.fromTo(shot, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.35 }, at)
          .to(shots[i - 1], { opacity: 0, duration: 0.35 }, at)
      })
      callouts.forEach((c, i) => {
        const left = c.classList.contains('is-left')
        tl.fromTo(c.querySelector('.cm-show__line'), { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'power2.out' }, 1 + i * 0.55)
          .fromTo(c.querySelector('.cm-show__dot'), { scale: 0 }, { scale: 1, duration: 0.2 }, 1 + i * 0.55)
          .fromTo(c.querySelector('.cm-show__body'), { opacity: 0, x: left ? -26 : 26 }, { opacity: 1, x: 0, duration: 0.45 }, 1.2 + i * 0.55)
      })
      tl.to({}, { duration: 0.5 })
    } else {
      gsap.fromTo(car, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: car, start: 'top 85%' } })
      // Phones: the photos cross-fade on a slow loop instead of on scroll.
      if (shots.length > 1) {
        const loop = gsap.timeline({ repeat: -1 })
        shots.forEach((shot, i) => {
          const next = shots[(i + 1) % shots.length]
          loop.to(shot, { opacity: 0, duration: 0.8 }, i * 3 + 2.2).to(next, { opacity: 1, duration: 0.8 }, i * 3 + 2.2)
        })
      }
      gsap.to(counter, { v: target, duration: 1.6, ease: 'power2.out', onUpdate: paint, scrollTrigger: { trigger: num, start: 'top 85%' } })
      callouts.forEach((c) =>
        gsap.fromTo(c, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } })
      )
    }
    return () => num && (num.textContent = String(target))
  },

  track(section, wide) {
    const wrap = section.querySelector('.cm-track-wrap')
    const row = section.querySelector('.cm-track')
    const fill = section.querySelector('.cm-track__fill')
    if (!wrap || !row) return
    if (!wide) {
      gsap.from(row.children, { opacity: 0, y: 40, duration: 0.8, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: row, start: 'top 85%' } })
      return
    }
    const distance = () => Math.max(0, row.scrollWidth - (window.innerWidth - wrap.getBoundingClientRect().left) + 48)
    gsap
      .timeline({
        scrollTrigger: { trigger: section, start: 'top top+=88', end: () => `+=${distance()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true },
      })
      .to(row, { x: () => -distance(), ease: 'none' }, 0)
      .fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
  },

  raceline(section) {
    const line = section.querySelector('.cm-raceline')
    const fill = section.querySelector('.cm-raceline__fill')
    if (!line || !fill) return
    gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: line, start: 'top 62%', end: 'bottom 62%', scrub: true } })
    line.querySelectorAll('article').forEach((year) => {
      ScrollTrigger.create({
        trigger: year,
        start: 'top 62%',
        onEnter: () => year.classList.add('is-lit'),
        onLeaveBack: () => year.classList.remove('is-lit'),
      })
      gsap.from(year, { opacity: 0, x: 48, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: year, start: 'top 86%', toggleActions: 'play none none reverse' } })
    })
    return () => line.querySelectorAll('article').forEach((y) => y.classList.remove('is-lit'))
  },

  wave(section) {
    const cards = section.querySelectorAll('.club-member-card')
    if (!cards.length) return
    const tl = gsap.timeline({ scrollTrigger: { trigger: cards[0].parentElement, start: 'top 80%', once: true } })
    tl.from(cards, { opacity: 0, y: 28, duration: 0.8, ease: 'power2.out', stagger: 0.1 })
      .from(section.querySelectorAll('.cm-initials'), { scale: 0.6, opacity: 0, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.1 }, 0.25)
      .from(section.querySelectorAll('.cm-member__rule'), { scaleX: 0, duration: 0.7, ease: 'power2.out', stagger: 0.1 }, 0.35)
  },

  assemble(section, wide) {
    const grid = section.querySelector('.club-cards-grid, .legacy__grid')
    const tiles = grid ? [...grid.children] : []
    if (!tiles.length) return
    const spread = wide ? 1 : 0.35
    gsap.fromTo(
      tiles,
      {
        x: (i) => ((i % 3) - 1) * window.innerWidth * 0.22 * spread + (seeded(i, 1) - 0.5) * 160 * spread,
        y: (i) => (140 + seeded(i, 2) * 220) * spread,
        z: (i) => -350 - seeded(i, 3) * 450,
        rotationX: (i) => 20 + seeded(i, 4) * 25,
        rotationY: (i) => ((i % 3) - 1) * 32 * spread + (seeded(i, 5) - 0.5) * 20,
        rotationZ: (i) => (seeded(i, 6) - 0.5) * 22,
        opacity: 0,
      },
      {
        x: 0,
        y: 0,
        z: 0,
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        opacity: 1,
        ease: 'power2.out',
        stagger: 0.05,
        scrollTrigger: { trigger: grid, start: 'top 98%', end: 'top 30%', scrub: 0.8, invalidateOnRefresh: true },
      }
    )
  },

  zoom(section, wide) {
    const stage = section.querySelector('.cm-zoom')
    const content = section.querySelector('.cm-zoom__content')
    const layers = [...section.querySelectorAll('.cm-zoom__layer')]
    if (!stage || !content) return
    if (!wide || !layers.length) {
      const backdropEl = section.querySelector('.cm-zoom__backdrop')
      const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top 80%', once: true } })
      if (backdropEl) tl.from(backdropEl, { opacity: 0, scale: 1.08, duration: 1.2, ease: 'power2.out' }, 0)
      tl.from(content, { opacity: 0, y: 40, duration: 0.9, ease: 'power3.out' }, 0.2)
      return
    }
    // Scale every photo from the stage centre, so they fly outward past the viewer.
    const origin = (el) => {
      const s = stage.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      return `${s.left + s.width / 2 - r.left}px ${s.top + s.height / 2 - r.top}px`
    }
    // Pin the whole section (title included) so the push ends on "title + links".
    const tl = gsap.timeline({
      scrollTrigger: { trigger: section, start: 'top top+=80', end: '+=200%', pin: true, scrub: 0.6, invalidateOnRefresh: true },
    })
    layers.forEach((layer, i) => {
      tl.fromTo(
        layer,
        { scale: 0.7 + i * 0.06, opacity: 0.95, transformOrigin: () => origin(layer) },
        { scale: 3.4, opacity: 0, ease: 'power1.in', duration: 1 },
        i * 0.1
      )
    })
    const backdrop = section.querySelector('.cm-zoom__backdrop')
    // The photos finish flying out at (layers - 1) * 0.1 + 1. The backdrop fades in under the
    // last of them, and the text only comes once they have all gone, so it never sits on a photo.
    const photosGone = layers.length ? (layers.length - 1) * 0.1 + 1 : 0
    if (backdrop) tl.fromTo(backdrop, { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, Math.max(0, photosGone - 0.6))
    tl.fromTo(content, { opacity: 0, scale: 0.88, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'power2.out' }, photosGone)
    tl.to({}, { duration: 0.35 }) // hold on the finished state
  },
}

function progress(root) {
  const fill = root.querySelector('.cm-progress__fill')
  const lap = root.querySelector('.cm-lap')
  if (fill) {
    gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.3 } })
  }
  if (!lap) return
  const num = lap.querySelector('.cm-lap__num')
  const label = lap.querySelector('.cm-lap__label')
  const sections = [...root.querySelectorAll('.club-section')]
  sections.forEach((s, i) => {
    ScrollTrigger.create({
      trigger: s,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => {
        if (!self.isActive) return
        num.textContent = String(i + 1).padStart(2, '0')
        label.textContent = s.dataset.label || ''
        // Hidden where it would sit on content: the car spiral's own controls and the full-width track.
        lap.classList.toggle('is-hidden', !s.dataset.motion || s.dataset.motion === 'track')
      },
    })
  })
  ScrollTrigger.create({
    trigger: sections[0],
    start: 'top 55%',
    endTrigger: sections[sections.length - 1],
    end: 'bottom 55%',
    onToggle: (self) => lap.classList.toggle('is-off', !self.isActive),
  })
}

export function useClubMotion(rootRef, enabled) {
  useLayoutEffect(() => {
    if (!enabled) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = rootRef.current
    if (!root) return

    const mm = gsap.matchMedia()
    mm.add({ wide: '(min-width: 900px)', narrow: '(max-width: 899px)' }, (ctx) => {
      const { wide } = ctx.conditions
      const cleanups = []
      // Page order matters: each pin adds scroll space that later triggers must account for.
      root.querySelectorAll('.club-section[data-motion]').forEach((section) => {
        const run = EFFECTS[section.dataset.motion]
        const undo = run && run(section, wide)
        if (typeof undo === 'function') cleanups.push(undo)
      })
      progress(root)
      return () => cleanups.forEach((fn) => fn())
    })

    // Photos and the 3D spiral change the page height after load; re-measure when they do.
    let timer = 0
    let lastHeight = document.body.scrollHeight
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight
      if (Math.abs(h - lastHeight) < 2) return
      lastHeight = h
      clearTimeout(timer)
      timer = setTimeout(() => ScrollTrigger.refresh(), 250)
    })
    ro.observe(document.body)

    return () => {
      ro.disconnect()
      clearTimeout(timer)
      mm.revert()
    }
  }, [enabled, rootRef])
}

/* ---------- Markup for the motion versions of sections ---------- */

export function HighlightText({ paragraphs }) {
  return (
    <div className="club-richtext cm-highlight">
      {paragraphs.map((p, i) => (
        <p key={i}>
          {p.split(/(\s+)/).map((w, j) => (/^\s+$/.test(w) ? w : <span key={j} className="cm-word">{w}</span>))}
        </p>
      ))}
    </div>
  )
}

// Text held on the left; each panel's photos open on the right and bring its paragraph forward.
export function SplitReveal({ panels }) {
  const paragraphs = []
  const groups = panels.map((panel) => {
    ;(panel.paragraphs || []).forEach((p) => paragraphs.push(p))
    return { photos: panel.photos || [], para: Math.max(0, paragraphs.length - 1) }
  })
  return (
    <div className="cm-split">
      <div className="cm-split__text">
        {paragraphs.map((p, i) => (
          <p key={i} className="cm-split__para">
            {p}
          </p>
        ))}
      </div>
      <div className="cm-split__media">
        {groups.map((g, gi) => (
          <div key={gi} className="cm-split__group" data-para={g.para}>
            {g.photos.map((ph, pi) => (
              <figure key={pi} className="cm-split__shot">
                <img src={ph.src} alt={ph.alt || ''} loading="lazy" />
              </figure>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// Pinned launch-style stage: the car in the middle, the key figure counting up, specs drawn out.
export function CarShowcase({ content }) {
  const specs = content.specs || []
  const half = Math.ceil(specs.length / 2)
  const stat = content.stat
  const photos = content.photos || (content.photo ? [{ src: content.photo, alt: content.photoAlt }] : [])
  const callout = (spec, i, side) => (
    <div key={i} className={`cm-show__callout is-${side}`}>
      <div className="cm-show__body">
        <span>{spec.label}</span>
        <strong>{spec.value}</strong>
      </div>
      <div className="cm-show__wire" aria-hidden="true">
        <span className="cm-show__line" />
        <span className="cm-show__dot" />
      </div>
    </div>
  )
  return (
    <div className="club-vehicle cm-show">
      {(content.name || content.summary) && (
        <div className="club-vehicle__intro">
          {content.name && <h3>{content.name}</h3>}
          {content.summary && <p>{content.summary}</p>}
        </div>
      )}
      <div className="cm-show__stage">
        <div className="cm-show__col">{specs.slice(0, half).map((s, i) => callout(s, i, 'left'))}</div>
        <figure className="cm-show__center">
          {stat && (
            <div className="cm-show__stat">
              <span className="cm-show__stat-label">{stat.label}</span>
              <span className="cm-show__stat-value">
                {stat.prefix}
                <span className="cm-show__num" data-target={stat.value}>
                  {stat.value}
                </span>
                {stat.unit}
              </span>
            </div>
          )}
          {photos.length > 0 && (
            <div className="cm-show__frame">
              {photos.map((ph, i) => (
                <div key={i} className="cm-show__shot" style={i ? { opacity: 0 } : undefined}>
                  <img className="cm-show__car" src={ph.src} alt={ph.alt || ''} loading="lazy" />
                  {ph.caption && <span className="cm-show__shot-caption">{ph.caption}</span>}
                </div>
              ))}
            </div>
          )}
          {content.photoCaption && <figcaption>{content.photoCaption}</figcaption>}
        </figure>
        <div className="cm-show__col">{specs.slice(half).map((s, i) => callout(s, i + half, 'right'))}</div>
      </div>
    </div>
  )
}

// Camera push through layered photos onto the section's content.
export function ZoomOutro({ photos = [], backdrop, lead, children }) {
  return (
    <div className="cm-zoom">
      {backdrop && (
        <div className="cm-zoom__backdrop">
          <img src={backdrop.src} alt={backdrop.alt || ''} loading="lazy" />
        </div>
      )}
      <div className="cm-zoom__layers" aria-hidden="true">
        {photos.map((src, i) => (
          <img key={i} className="cm-zoom__layer" src={src} alt="" loading="lazy" />
        ))}
      </div>
      <div className="cm-zoom__content">
        {lead && <p className="cm-zoom__lead">{lead}</p>}
        {children}
      </div>
    </div>
  )
}

// Thin red progress line plus a "lap counter" naming the current section.
export function ClubProgress({ total }) {
  return (
    <>
      <div className="cm-progress" aria-hidden="true">
        <span className="cm-progress__fill" />
      </div>
      <div className="cm-lap is-off" aria-hidden="true">
        <span className="cm-lap__num">01</span>
        <span className="cm-lap__total">/ {String(total).padStart(2, '0')}</span>
        <span className="cm-lap__label" />
      </div>
    </>
  )
}
