import { useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext.jsx'
import './Nav.css'

const NAV_LINKS = [
  { id: 'about', label: 'About' },
//  { id: 'projects', label: 'Projects' },
//  { id: 'ventures', label: 'Ventures' },
//  { id: 'triumphs', label: 'Triumphs' },
//  { id: 'team', label: 'Team' },
  { id: 'contact', label: 'Reach Us' },
]

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

export default function Nav({ ready }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollY, scrollYProgress } = useScroll()
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 40))

  return (
    <motion.header
      className={`nav ${scrolled ? 'nav--scrolled' : ''}`}
      initial={{ y: -30, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : { y: -30, opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
    >
      <a href="#home" className="nav__logo" onClick={() => setOpen(false)}>
        SAE<span>·</span>AMRITAPURI
      </a>

      <div className="nav__actions">
        <nav className="nav__links">
          {NAV_LINKS.map((link) => (
            <a key={link.id} href={`#${link.id}`}>
              {link.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-pressed={isDark}
          title={isDark ? 'Dark mode active — switch to light mode' : 'Light mode active — switch to dark mode'}
        >
          <span className="theme-toggle__icon">
            {isDark ? <MoonIcon /> : <SunIcon />}
          </span>
          <span className="theme-toggle__label">{isDark ? 'Dark' : 'Light'}</span>
        </button>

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
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            {NAV_LINKS.map((link) => (
              <a key={link.id} href={`#${link.id}`} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>

      {/* thin red bar showing how far down the page you are */}
      <motion.div className="nav__progress" style={{ scaleX: scrollYProgress }} />
    </motion.header>
  )
}
