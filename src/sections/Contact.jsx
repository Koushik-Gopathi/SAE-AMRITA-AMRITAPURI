import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import { contact } from '../data/content.js'
import './home.css'

export default function Contact() {
  return (
    <section className="section reach" id="contact">
      <SectionHeading eyebrow="Reach us" title="Get in touch" />

      <div className="reach__grid">
        <Reveal className="reach__card" delay={0.05}>
          <h3>Visit</h3>
          <address>
            <strong>SAE Amritapuri</strong>
            {contact.address.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
        </Reveal>

        <Reveal className="reach__card" delay={0.1}>
          <h3>Email the chapter</h3>
          <a className="reach__email" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <p>Membership, events, workshops and general questions.</p>
        </Reveal>

        <Reveal className="reach__card" delay={0.15}>
          <h3>Racing teams</h3>
          <a className="reach__email" href="mailto:vortexmotorsportsamrita@gmail.com">
            vortexmotorsportsamrita@gmail.com
          </a>
          <p>Sponsorship and team enquiries for Vortex Motorsports.</p>
        </Reveal>
      </div>

      <SiteFooter />
    </section>
  )
}
