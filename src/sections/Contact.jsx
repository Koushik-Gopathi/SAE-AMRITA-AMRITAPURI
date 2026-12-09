
import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import { contact } from '../data/content.js'
import './home.css'

// Open Gmail Compose directly without using mailto:
const getGmailUrl = (email) => {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: email,
  })

  return `https://mail.google.com/mail/?${params.toString()}`
}

export default function Contact() {
  return (
    <section className="section reach" id="contact">
      <SectionHeading eyebrow="Reach us" title="Get in touch" />

      <div className="reach__grid">

        {/* Visit */}
        <Reveal className="reach__card" delay={0.05}>
          <h3>Visit</h3>

          <address>
            <strong>SAE Amritapuri</strong>

            {contact.address.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
        </Reveal>

        {/* Chapter Email */}
        <Reveal className="reach__card" delay={0.1}>
          <h3>Email the chapter</h3>

          <a
            className="reach__email"
            href={getGmailUrl(contact.email)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {contact.email}
          </a>

          <p>
            Membership, events, workshops and general questions.
          </p>
        </Reveal>

        {/* Racing Teams Email */}
        <Reveal className="reach__card" delay={0.15}>
          <h3>Racing teams</h3>

          <a
            className="reach__email"
            href={getGmailUrl('vortexmotorsportsamrita@gmail.com')}
            target="_blank"
            rel="noopener noreferrer"
          >
            vortexmotorsportsamrita@gmail.com
          </a>

          <p>
            Sponsorship and team enquiries for Vortex Motorsports.
          </p>
        </Reveal>

      </div>

      <SiteFooter />
    </section>
  )
}
