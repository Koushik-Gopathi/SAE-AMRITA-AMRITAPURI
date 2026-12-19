import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import SectionHeading from '../components/SectionHeading.jsx'
import DriftStory from '../components/Drift/DriftStory.jsx'
import { about, wix } from '../data/content.js'
import './home.css'

const EASE = [0.22, 1, 0.36, 1]

function ScrollMissionCard({ title, items, progress, range, reduce }) {
  const [start, end] = range
  const y = useTransform(progress, [start, end], [38, 0])
  const scale = useTransform(progress, [start, end], [0.985, 1])
  const opacity = useTransform(progress, [start, start + 0.35 * (end - start), end], [0.1, 0.85, 1])
  const accentScale = useTransform(progress, [start + 0.1 * (end - start), end], [0, 1])

  return (
    <motion.div
      className="intro__list"
      style={reduce ? undefined : { y, scale, opacity }}
    >
      <motion.span
        className="intro__list-accent"
        aria-hidden="true"
        style={reduce ? undefined : { scaleX: accentScale }}
      />
      <h3>{title}</h3>
      <ol>
        {items.map((item, idx) => (
          <motion.li
            key={item}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, ease: EASE, delay: 0.05 + idx * 0.055 }}
          >
            {item}
          </motion.li>
        ))}
      </ol>
    </motion.div>
  )
}

export default function About() {
  const [intro, more] = about.club.split('\n\n')
  const listsRef = useRef(null)
  const reduce = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: listsRef,
    offset: ['start 96%', 'center 56%'],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    mass: 0.32,
  })

  return (
    <section className="section intro" id="about">
      <DriftStory
        lead
        panels={[
          {
            header: <SectionHeading eyebrow="About the chapter" title="Engineers who build, test and race" />,
            paragraphs: [about.saeindia],
            photos: [
              {
                src: '/images/team-amritapuri.jpg',
                alt: 'SAE Amritapuri formula team with their SAE SUPRA car outside the Amritapuri campus',
              },
            ],
          },
          {
            paragraphs: [intro, more].filter(Boolean),
            photos: [{ src: '/images/cars/formula-hybrid-2019.jpg', alt: 'The 2019 Formula Hybrid car' }],
          },
          {
            photos: [
              // One vehicle from each club: Vortex (formula), Cross Crew (BAJA), Asphalt Racing (kart).
              { src: '/images/cars/supra-2017.jpg', alt: 'Vortex Motorsports formula car, 2017' },
              { src: wix('fde18f_a446030c061d4dff8b2c95ee1c9e2dbe.jpg', 1280, 800), alt: 'Cross Crew BAJA vehicle Airavat, 2014' },
              { src: wix('fde18f_cef06ea86df3465b8ca7281e4d34eb24.jpg', 1280, 800), alt: 'Asphalt Racing kart Snipe, 2014' },
            ],
          },
        ]}
      />

      <div ref={listsRef} className="intro__lists">
        <ScrollMissionCard
          title="Our mission"
          items={about.mission}
          progress={smoothProgress}
          range={[0, 0.82]}
          reduce={reduce}
        />

        <ScrollMissionCard
          title="What we do"
          items={about.activities}
          progress={smoothProgress}
          range={[0.14, 1]}
          reduce={reduce}
        />
      </div>
    </section>
  )
}
