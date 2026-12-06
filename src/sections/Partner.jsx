import Reveal from '../components/Reveal.jsx'
import { partner } from '../data/content.js'
import './home.css'

export default function Partner() {
  return (
    <section className="partner-band" aria-labelledby="partner-title">
      <Reveal className="partner-band__inner">
        <div>
          <p className="partner-band__eyebrow">Sponsorship</p>
          <h2 id="partner-title">{partner.title}</h2>
          <p>{partner.text}</p>
        </div>
        <div className="partner-band__actions">
          <a className="btn btn--primary" href={`mailto:${partner.chapterEmail}?subject=Partnership%20with%20SAE%20Amritapuri`}>
            Become a partner
          </a>
          <a className="btn btn--ghost" href={`mailto:${partner.vortexEmail}?subject=Vortex%20sponsorship%20proposal`}>
            Request the Vortex proposal
          </a>
        </div>
      </Reveal>
    </section>
  )
}
