import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import DriftStory from '../components/Drift/DriftStory.jsx'
import { about, wix } from '../data/content.js'
import './home.css'

export default function About() {
  const [intro, more] = about.club.split('\n\n')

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
