import { useEffect, useRef, useState } from 'react'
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

// How close to the top of the window (px) the cursor has to be to bring the bar back.
const REVEAL_ZONE = 90
// Below this scroll position the bar always shows.
const TOP_ZONE = 80
const EASE = [0.22, 1, 0.36, 1]

export default function Nav({ ready }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [homeSection, setHomeSection] = useState('home')
  const { scrollY, scrollYProgress } = useScroll()
  const { pathname, navigate } = useRouter()

  // The bar hides once you scroll down, and comes back when you're at the top of
  // the page or move the cursor to the top of the window. Touch screens have no
  // cursor, so there it comes back when you scroll up instead.
  const [isTouch] = useState(() => !window.matchMedia('(hover: hover) and (pointer: fine)').matches)
  const [atTop, setAtTop] = useState(true)
  const [cursorNear, setCursorNear] = useState(false)
  const [overNav, setOverNav] = useState(false)
  const [focusInside, setFocusInside] = useState(false)
  const [scrollingUp, setScrollingUp] = useState(false)
  const lastY = useRef(0)
  const shownOnce = useRef(false)

  useMotionValueEvent(scrollY, 'change', (y) => {
    setScrolled(y > 40)
    setAtTop(y <= TOP_ZONE)
    const dy = y - lastY.current
    if (Math.abs(dy) > 6) {
      setScrollingUp(dy < 0)
      lastY.current = y
    }
  })

  useEffect(() => {
    if (isTouch) return
    const onMove = (e) => setCursorNear(e.clientY <= REVEAL_ZONE)
    const onLeave = () => setCursorNear(false)
    window.addEventListener('mousemove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('mousemove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [isTouch])

  const hidden = ready && !(atTop || cursorNear || overNav || open || focusInside || (isTouch && scrollingUp))

  // Lets other fixed bars (e.g. the Cross Crew chapter bar) move up while the nav is hidden.
  useEffect(() => {
    document.documentElement.classList.toggle('nav-hidden', hidden)
  }, [hidden])

  useEffect(() => () => document.documentElement.classList.remove('nav-hidden'), [])

  let animate = { y: -30, opacity: 0 }
  let transition = { duration: 0.8, ease: EASE, delay: 0.5 }
  if (ready) {
    animate = { y: hidden ? '-110%' : 0, opacity: 1 }
    // first appearance keeps the slow intro; after that hide/show is quick
    if (shownOnce.current) transition = { duration: 0.35, ease: EASE }
  }
  useEffect(() => {
    if (ready) shownOnce.current = true
  }, [ready])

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
      animate={animate}
      transition={transition}
      onMouseEnter={() => setOverNav(true)}
      onMouseLeave={() => setOverNav(false)}
      onFocus={() => setFocusInside(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocusInside(false)
      }}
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
