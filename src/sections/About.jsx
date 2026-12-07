import { useEffect, useRef } from 'react'
import { animate, useInView } from 'framer-motion'
import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { about, wix } from '../data/content.js'

function Counter({ value, prefix = '', suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  useEffect(() => {
    if (!inView) return
    const from = value > 1000 ? value - 40 : 0
    const controls = animate(from, value, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${prefix}${Math.round(v)}${suffix}`
      },
    })
    return () => controls.stop()
  }, [inView, value, prefix, suffix])

  return <span ref={ref}>{`${prefix}0${suffix}`}</span>
}

const panelStyle = {
  background: 'var(--bg-soft)',
  border: '1px solid var(--border)',
  borderTop: '3px solid var(--red)',
  padding: '2.25rem 2.5rem',
  transition: 'background-color 0.28s ease, border-color 0.28s ease',
}

const panelTitleStyle = {
  fontSize: '0.85rem',
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: 'var(--fg)',
  marginBottom: '1.25rem',
  paddingBottom: '0.9rem',
  borderBottom: '1px solid var(--border)',
}

const listStyle = {
  listStyle: 'none',
  padding: 0,
  margin: 0,
}

const getRowStyle = (isLast) => ({
  fontSize: '0.95rem',
  lineHeight: 1.65,
  padding: '0.85rem 0',
  borderBottom: isLast ? 'none' : '1px solid var(--border)',
})

export default function About() {
  return (
    <section className="section" id="about">
      <SectionHeading index="01" eyebrow="About us" title="SAE Amritapuri Collegiate Club" />

      <div className="about" style={{ alignItems: 'center' }}>
        <div className="about__text">
          <Reveal as="p">{about.saeindia}</Reveal>
          {about.club.split('\n\n').map((paragraph, idx) => (
            <Reveal key={idx} as="p" delay={0.1 + idx * 0.08} className="about__muted">
              {paragraph}
            </Reveal>
          ))}
        </div>

        <Reveal className="about__image" delay={0.15}>
          <img
            src={wix('fde18f_8983ad49cad84a0c807cde792ddad5d1.jpg', 900, 600)}
            alt="Amrita Vishwa Vidyapeetham, Amritapuri campus"
            loading="lazy"
            style={{ width: '100%', height: 'auto', display: 'block', border: '1px solid var(--border)' }}
          />
        </Reveal>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2.25rem',
          marginTop: '3.5rem',
        }}
      >
        <Reveal delay={0.15} style={panelStyle}>
          <h3 style={panelTitleStyle}>Our Mission</h3>
          <ul style={listStyle}>
            {about.mission.map((item, idx) => (
              <li key={idx} className="about__muted" style={getRowStyle(idx === about.mission.length - 1)}>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.22} style={panelStyle}>
          <h3 style={panelTitleStyle}>Our Activities</h3>
          <ul style={listStyle}>
            {about.activities.map((item, idx) => (
              <li key={idx} className="about__muted" style={getRowStyle(idx === about.activities.length - 1)}>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <div className="stats">
        {about.stats.map((stat, i) => (
          <Reveal key={stat.label} className="stats__item" delay={i * 0.08}>
            <strong>
              <Counter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
            </strong>
            <span>{stat.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
