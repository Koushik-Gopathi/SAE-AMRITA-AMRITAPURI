
import { useRouter } from '../context/RouterContext.jsx'
import { CLUBS } from '../data/clubs.js'
import { announcement, contact } from '../data/content.js'
import { isModifiedClick } from '../utils/navigation.js'
import '../sections/home.css'

// Gmail Compose URL without a subject
const getGmailUrl = (email) => {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: email,
  })

  return `https://mail.google.com/mail/?${params.toString()}`
}

const QUICK_LINKS = [
  { label: 'About', to: '/#about' },
  { label: 'Clubs', to: '/#clubs' },
  { label: 'Legacy', to: '/#legacy' },
  { label: 'Reach Us', to: '/#contact' },
]

export default function SiteFooter() {
  const { navigate } = useRouter()

  const go = (event, to) => {
    if (isModifiedClick(event)) return

    event.preventDefault()
    navigate(to)
  }

  return (
    <footer className="site-footer">

      {/* Registration Banner */}
      {announcement.show && (
        <div className="register-band">
          <div className="register-band__copy">
            <span className="register-band__badge">
              <i aria-hidden="true" /> {announcement.label}
            </span>

            <h2>{announcement.title}</h2>
            <p>{announcement.text}</p>
          </div>

          <a
            className="register-band__email"
            href={getGmailUrl(announcement.email)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Email to register</span>
            <strong>{announcement.email}</strong>
          </a>
        </div>
      )}

      {/* Footer Content */}
      <div className="site-footer__grid">

        {/* SAE Branding */}
        <div className="site-footer__brand">
          <span className="site-footer__logo">
            <img
              src="/images/logos/sae-amritapuri.png"
              alt="SAE Amritapuri"
              width="142"
              height="40"
            />
          </span>

          <p>
            SAEINDIA Collegiate Club of the Department of Mechanical
            Engineering, Amrita Vishwa Vidyapeetham,
            Amritapuri Campus.
          </p>

          <img
            className="site-footer__amrita"
            src="/images/logos/amrita.png"
            alt="Amrita Vishwa Vidyapeetham"
            width="111"
            height="32"
          />
        </div>

        {/* Quick Links */}
        <nav aria-label="Quick links">
          <h3>Quick links</h3>

          {QUICK_LINKS.map((link) => (
            <a
              key={link.to}
              href={link.to}
              onClick={(e) => go(e, link.to)}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Clubs */}
        <nav aria-label="Clubs">
          <h3>Clubs</h3>

          {CLUBS.map((club) => (
            <a
              key={club.id}
              href={club.path}
              onClick={(e) => go(e, club.path)}
            >
              {club.name}
            </a>
          ))}
        </nav>

        {/* Contact */}
        <div>
          <h3>Contact</h3>

          {/* Gmail */}
          <a
            href={getGmailUrl(contact.email)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {contact.email}
          </a>

          {/* Facebook */}
          <a
            href={contact.facebook}
            target="_blank"
            rel="noopener noreferrer"
          >
            Facebook ↗
          </a>

          {/* Instagram */}
          <a
            href={contact.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram ↗
          </a>

          {/* Amrita Website */}
          <a
            href={contact.university}
            target="_blank"
            rel="noopener noreferrer"
          >
            amrita.edu ↗
          </a>
        </div>

      </div>

      {/* Footer Bottom */}
      <div className="site-footer__bottom">
        <span>
          © {new Date().getFullYear()} SAE Amritapuri · Amrita Vishwa Vidyapeetham
        </span>

        <span>Student chapter of SAEINDIA</span>
      </div>

    </footer>
  )
}
