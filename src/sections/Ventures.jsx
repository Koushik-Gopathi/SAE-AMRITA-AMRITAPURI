
import { useEffect, useRef } from 'react'
import { motion, useScroll } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import SectionHeading from '../components/SectionHeading.jsx'
import { ventures } from '../data/content.js'

gsap.registerPlugin(ScrollTrigger)

export default function Ventures() {
  const sectionRef = useRef(null)
  const listRef = useRef(null)

  // Timeline progress
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 65%', 'end 60%']
  })

  // GSAP timeline card animations
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray('.timeline__item', section)

      items.forEach((item, index) => {
        const card = item.querySelector('.timeline__card')
        const dot = item.querySelector('.timeline__dot')
        const direction = index % 2 === 0 ? -45 : 45

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: item,
            start: 'top 82%',
            once: true
          }
        })

        // Card slides in from alternating directions
        tl.fromTo(
          card,
          {
            x: direction,
            y: 25,
            opacity: 0,
            scale: 0.97
          },
          {
            x: 0,
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.85,
            ease: 'power3.out'
          }
        )

        // Timeline dot activates
        tl.fromTo(
          dot,
          {
            scale: 0.4,
            opacity: 0
          },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            ease: 'back.out(1.5)'
          },
          '-=0.55'
        )

        // Date appears slightly after the card
        tl.fromTo(
          item.querySelector('.timeline__date'),
          {
            y: 10,
            opacity: 0
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            ease: 'power2.out'
          },
          '-=0.3'
        )
      })
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section className="section ventures-section" id="ventures" ref={sectionRef}>
      <SectionHeading
        index="03"
        eyebrow="Ventures"
        title="Workshops & events"
      >
        Workshops, trainings and fests the club has run for students across Amritapuri.
      </SectionHeading>

      <ol className="timeline" ref={listRef}>
        <span className="timeline__track" aria-hidden />

        <motion.span
          className="timeline__fill"
          style={{
            scaleY: scrollYProgress,
            transformOrigin: 'top'
          }}
          aria-hidden
        />

        {ventures.map((v, i) => (
          <li
            key={v.title}
            className={`timeline__item ${
              i % 2 ? 'timeline__item--right' : ''
            }`}
          >
            <span className="timeline__dot" aria-hidden />

            <div className="timeline__card">
              <p className="timeline__date">{v.date}</p>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
