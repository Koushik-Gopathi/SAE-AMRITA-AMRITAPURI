import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { scrollToElement, scrollToTop } from '../utils/smoothScroll.js'

const CLUB_DETAIL_PATHS = new Set([
  '/clubs/vortex-motorsports',
  '/clubs/asphalt-racing',
  '/clubs/cross-crew',
])

function normalizePath(path) {
  if (!path || path === '/') return '/'
  const cleaned = path.replace(/\/+$/, '')
  return cleaned || '/'
}

function getInitialPathname() {
  const path = normalizePath(window.location.pathname)
  if (path === '/clubs') {
    window.history.replaceState({}, '', '/')
    return '/'
  }
  if (!CLUB_DETAIL_PATHS.has(path) && window.location.hash) {
    window.history.replaceState({}, '', path)
  }
  return path
}

// Page changes fade the old page out for this long, swap, then fade the new one in.
const LEAVE_MS = 240

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const RouterContext = createContext({
  pathname: '/',
  navigate: () => {},
  leaving: false,
  navCount: 0,
})

export function RouterProvider({ children }) {
  const [pathname, setPathname] = useState(getInitialPathname)
  // `leaving` is true while the old page fades out; `navCount` counts page changes
  // (the top progress bar replays on each one).
  const [leaving, setLeaving] = useState(false)
  const [navCount, setNavCount] = useState(0)
  const leaveTimer = useRef(null)

  // Fade out, then run `swap` (which changes the page) and fade the new page in.
  const changePage = useCallback((swap) => {
    clearTimeout(leaveTimer.current)
    setNavCount((n) => n + 1)
    if (prefersReducedMotion()) {
      swap()
      return
    }
    setLeaving(true)
    leaveTimer.current = setTimeout(() => {
      swap()
      setLeaving(false)
    }, LEAVE_MS)
  }, [])

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }

    if (pathname === '/') {
      window.scrollTo(0, 0)
    }

    const handlePopState = () => {
      const next = normalizePath(window.location.pathname)
      changePage(() => {
        setPathname(next === '/clubs' ? '/' : next)
        window.scrollTo(0, 0)
      })
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const scrollToTarget = useCallback((targetId) => {
    if (!targetId) return

    let attempts = 0
    const tryScroll = () => {
      const el = document.getElementById(targetId)
      if (el) {
        scrollToElement(el)
        return
      }
      attempts += 1
      if (attempts < 30) {
        requestAnimationFrame(tryScroll)
      }
    }
    requestAnimationFrame(tryScroll)
  }, [])

  const navigate = useCallback(
    (to) => {
      const [rawPath, rawHash] = to.split('#')
      const nextPath = rawPath ? normalizePath(rawPath) : pathname
      const targetId = rawHash || ''
      const pathChanged = nextPath !== pathname

      if (nextPath !== normalizePath(window.location.pathname) || window.location.hash) {
        window.history.pushState({}, '', nextPath)
      }

      // Same page (e.g. a nav link to a section): just scroll there.
      if (!pathChanged) {
        if (targetId) scrollToTarget(targetId)
        else scrollToTop({ smooth: true })
        return
      }

      changePage(() => {
        setPathname(nextPath)
        scrollToTop({ smooth: false })
        if (targetId) setTimeout(() => scrollToTarget(targetId), 80)
      })
    },
    [pathname, scrollToTarget, changePage]
  )

  useEffect(() => () => clearTimeout(leaveTimer.current), [])

  return (
    <RouterContext.Provider value={{ pathname, navigate, leaving, navCount }}>
      {children}
    </RouterContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRouter() {
  return useContext(RouterContext)
}
