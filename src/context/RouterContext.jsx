import { createContext, useCallback, useContext, useEffect, useState } from 'react'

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

const RouterContext = createContext({
  pathname: '/',
  navigate: () => {},
})

export function RouterProvider({ children }) {
  const [pathname, setPathname] = useState(getInitialPathname)

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }

    if (pathname === '/') {
      window.scrollTo(0, 0)
    }

    const handlePopState = () => {
      const next = normalizePath(window.location.pathname)
      setPathname(next === '/clubs' ? '/' : next)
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
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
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

      setPathname(nextPath)

      if (targetId) {
        if (pathChanged) {
          window.scrollTo({ top: 0, behavior: 'auto' })
        }
        setTimeout(() => scrollToTarget(targetId), pathChanged ? 80 : 0)
      } else {
        window.scrollTo({ top: 0, behavior: pathChanged ? 'auto' : 'smooth' })
      }
    },
    [pathname, scrollToTarget]
  )

  return (
    <RouterContext.Provider value={{ pathname, navigate }}>
      {children}
    </RouterContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRouter() {
  return useContext(RouterContext)
}
