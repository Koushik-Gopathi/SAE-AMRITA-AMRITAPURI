import { useRouter } from '../context/RouterContext.jsx'
import { CLUBS } from '../data/clubs.js'
import { announcement, contact } from '../data/content.js'
import { isModifiedClick } from '../utils/navigation.js'
import '../sections/home.css'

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
            href={`mailto:${announcement.email}?subject=${encodeURIComponent(announcement.subject)}`}
          >
            <span>Email to register</span>
            <strong>{announcement.email}</strong>
          </a>
        </div>
      )}

      <div className="site-footer__grid">
        <div className="site-footer__brand">
          <span className="site-footer__logo">
            <img src="/images/logos/sae-amritapuri.png" alt="SAE Amritapuri" width="142" height="40" />
          </span>
          <p>
            SAEINDIA Collegiate Club of the Department of Mechanical Engineering, Amrita Vishwa Vidyapeetham,
            Amritapuri Campus.
          </p>
          <img className="site-footer__amrita" src="/images/logos/amrita.png" alt="Amrita Vishwa Vidyapeetham" width="111" height="32" />
        </div>

        <nav aria-label="Quick links">
          <h3>Quick links</h3>
          {QUICK_LINKS.map((link) => (
            <a key={link.to} href={link.to} onClick={(e) => go(e, link.to)}>
              {link.label}
            </a>
          ))}
        </nav>

        <nav aria-label="Clubs">
          <h3>Clubs</h3>
          {CLUBS.map((club) => (
            <a key={club.id} href={club.path} onClick={(e) => go(e, club.path)}>
              {club.name}
            </a>
          ))}
        </nav>

        <div>
          <h3>Contact</h3>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.facebook} target="_blank" rel="noreferrer">
            Facebook ↗
          </a>
          <a href={contact.university} target="_blank" rel="noreferrer">
            amrita.edu ↗
          </a>
        </div>
      </div>

      <div className="site-footer__bottom">
        <span>© {new Date().getFullYear()} SAE Amritapuri · Amrita Vishwa Vidyapeetham</span>
        <span>Student chapter of SAEINDIA</span>
      </div>
    </footer>
  )
}
