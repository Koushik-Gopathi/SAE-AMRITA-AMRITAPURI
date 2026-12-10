import { useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { RouterProvider, useRouter } from './context/RouterContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import Loader from './components/Loader/Loader.jsx'
import Nav from './components/Nav/Nav.jsx'
import ThemeToggle from './components/ThemeToggle/ThemeToggle.jsx'
import Home from './pages/Home/Home.jsx'
import VortexMotorsports from './pages/Clubs/VortexMotorsports.jsx'
import AsphaltRacing from './pages/Clubs/AsphaltRacing.jsx'
import CrossCrew from './pages/Clubs/CrossCrew.jsx'
import './sections/Clubs.css'
import './components/ClubDetail/ClubDetail.css'

const ROUTE_TITLES = {
  '/': 'SAE Amritapuri',
  '/clubs/vortex-motorsports': 'Vortex Motorsports · SAE Amritapuri',
  '/clubs/asphalt-racing': 'Asphalt Racing · SAE Amritapuri',
  '/clubs/cross-crew': 'Cross Crew · SAE Amritapuri',
}

function NotFoundPage() {
  const { navigate } = useRouter()

  return (
    <main className="club-detail">
      <div className="club-detail__container" style={{ paddingTop: '48px', paddingBottom: '80px' }}>
        <p className="section-heading__eyebrow">
          <span>404</span> Page Not Found
        </p>
        <h1 className="club-hero__title">Route Not Found</h1>
        <p className="club-hero__focus">
          The page you requested does not exist. Return to the homepage or browse the SAE Amritapuri clubs.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '28px' }}>
          <a
            href="/"
            className="club-back-btn"
            onClick={(e) => {
              e.preventDefault()
              navigate('/')
            }}
          >
            Back to Home
          </a>
          <a
            href="/#clubs"
            className="club-back-btn"
            onClick={(e) => {
              e.preventDefault()
              navigate('/#clubs')
            }}
          >
            View Clubs
          </a>
        </div>
      </div>
    </main>
  )
}

function AppContent({ ready }) {
  const { pathname, leaving, navCount } = useRouter()

  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || 'SAE Amritapuri'
  }, [pathname])

  let page = null
  if (pathname === '/') {
    page = <Home ready={ready} />
  } else if (pathname === '/clubs/vortex-motorsports') {
    page = <VortexMotorsports />
  } else if (pathname === '/clubs/asphalt-racing') {
    page = <AsphaltRacing />
  } else if (pathname === '/clubs/cross-crew') {
    page = <CrossCrew />
  } else {
    page = <NotFoundPage />
  }

  return (
    <>
      {/* thin red bar across the top that sweeps once per page change */}
      {navCount > 0 && <div key={navCount} className="route-bar" aria-hidden="true" />}
      <Nav ready={ready} />
      {/* keyed by page, so each new page mounts fresh and fades in (see .route-view in index.css) */}
      <div key={pathname} className={`route-view${leaving ? ' route-view--leaving' : ''}`}>
        {page}
      </div>
      <ThemeToggle ready={ready} />
    </>
  )
}

// The intro animation plays once per visit (browser tab session). Moving between
// pages, refreshing or opening a club link again in the same tab skips it.
const INTRO_KEY = 'sae-intro-seen'

function shouldPlayIntro() {
  try {
    return sessionStorage.getItem(INTRO_KEY) !== '1'
  } catch {
    return true
  }
}

function markIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_KEY, '1')
  } catch {
    // storage blocked: the intro simply plays again next time
  }
}

export default function App() {
  const [loading, setLoading] = useState(shouldPlayIntro)

  // No scrolling the page underneath while the loader is playing.
  useEffect(() => {
    document.body.style.overflow = loading ? 'hidden' : ''
  }, [loading])

  return (
    <ThemeProvider>
      <RouterProvider>
        <AppContent ready={!loading} />
        <AnimatePresence>
          {loading && (
            <Loader
              key="loader"
              onDone={() => {
                markIntroSeen()
                setLoading(false)
              }}
            />
          )}
        </AnimatePresence>
      </RouterProvider>
    </ThemeProvider>
  )
}
