import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useRouter } from '../../context/RouterContext.jsx'
import { isModifiedClick } from '../../utils/navigation.js'
import './Nav.css'

const NAV_LINKS = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'about', label: 'About', to: '/#about' },
  { id: 'clubs', label: 'Clubs', to: '/#clubs' },
  { id: 'legacy', label: 'Legacy', to: '/#legacy' },
  { id: 'contact', label: 'Reach Us', to: '/#contact' },
]

export default function Nav({ ready }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [homeSection, setHomeSection] = useState('home')
  const { scrollY, scrollYProgress } = useScroll()
  const { pathname, navigate } = useRouter()

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 40))

  useEffect(() => {
    if (pathname !== '/') return

    const updateActiveSection = () => {
      const threshold = window.innerHeight * 0.42
      // Last section whose top has scrolled past the threshold wins.
      const current = ['about', 'clubs', 'legacy', 'contact']
        .filter((id) => {
          const el = document.getElementById(id)
          return el && el.getBoundingClientRect().top <= threshold
        })
        .pop()
      setHomeSection(current || 'home')
    }

    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    return () => window.removeEventListener('scroll', updateActiveSection)
  }, [pathname])

  const activeId = pathname.startsWith('/clubs/') ? 'clubs' : pathname === '/' ? homeSection : ''

  const handleNavClick = (event, to) => {
    if (isModifiedClick(event)) return
    event.preventDefault()
    setOpen(false)
    navigate(to)
  }

  return (
    <motion.header
      className={`nav ${scrolled ? 'nav--scrolled' : ''}`}
      initial={{ y: -30, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : { y: -30, opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
    >
      <a href="/" className="nav__brand" onClick={(e) => handleNavClick(e, '/')} aria-label="SAE Amritapuri home">
        <span className="nav__logo-chip">
          <img src="/images/logos/sae-amritapuri.png" alt="SAE Amritapuri" width="142" height="40" />
        </span>
        <span className="nav__brand-text">
          <strong>SAEINDIA Collegiate Club</strong>
          <span>Amrita Vishwa Vidyapeetham, Amritapuri</span>
        </span>
      </a>

      <div className="nav__actions">
        <nav className="nav__links" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id
            return (
              <a
                key={link.id}
                href={link.to}
                className={isActive ? 'is-active' : undefined}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleNavClick(e, link.to)}
              >
                {link.label}
              </a>
            )
          })}
        </nav>

        <button
          type="button"
          className={`nav__toggle ${open ? 'is-open' : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          <i />
          <i />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="nav__drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id
              return (
                <a
                  key={link.id}
                  href={link.to}
                  className={isActive ? 'is-active' : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => handleNavClick(e, link.to)}
                >
                  {link.label}
                </a>
              )
            })}
          </motion.nav>
        )}
      </AnimatePresence>

      {/* thin red bar showing how far down the page you are */}
      <motion.div className="nav__progress" style={{ scaleX: scrollYProgress }} />
    </motion.header>
  )
}
