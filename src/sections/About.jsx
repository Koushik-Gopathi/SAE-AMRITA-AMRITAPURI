import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { about } from '../data/content.js'
import './home.css'

export default function About() {
  const [intro, more] = about.club.split('\n\n')

  return (
    <section className="section intro" id="about">
      <div className="intro__top">
        <div className="intro__copy">
          <SectionHeading eyebrow="About the chapter" title="Engineers who build, test and race" />
          <Reveal as="p" className="intro__lead">
            {about.saeindia}
          </Reveal>
          <Reveal as="p" className="intro__text" delay={0.08}>
            {intro}
          </Reveal>
          {more && (
            <Reveal as="p" className="intro__text" delay={0.12}>
              {more}
            </Reveal>
          )}
        </div>

        <Reveal className="intro__photo" delay={0.1}>
          <img
            src="/images/team-amritapuri.jpg"
            alt="SAE Amritapuri formula team with their car outside the Amritapuri campus"
            loading="lazy"
            style={{ width: '100%', height: 'auto', display: 'block', border: '1px solid #e2e8f0' }}
          />
          <figcaption>Formula team with their SAE SUPRA car, Amritapuri campus</figcaption>
        </Reveal>
      </div>

      <div className="intro__lists">
        <Reveal className="intro__list" delay={0.05}>
          <h3>Our mission</h3>
          <ol>
            {about.mission.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="intro__list" delay={0.12}>
          <h3>What we do</h3>
          <ol>
            {about.activities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  )
}
