import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion'
import { useRouter } from '../../context/RouterContext.jsx'
import LoaderModel3D from './LoaderModel3D.jsx'
import { chooseLoaderVehicle } from './vehicles.js'
import './Loader.css'

const DRIVE_SECONDS = 4.6
const EXIT_FADE = { duration: 0.25, ease: 'easeOut' }

export default function Loader({ onReveal, onDone }) {
  const [vehicle] = useState(chooseLoaderVehicle)
  const [readyToDrive, setReadyToDrive] = useState(false)
  const { pathname } = useRouter()
  const hasHeroTarget = pathname === '/'

  const progress = useMotionValue(0)
  const onRevealRef = useRef(onReveal)
  const onDoneRef = useRef(onDone)
  onRevealRef.current = onReveal
  onDoneRef.current = onDone

  const revealedRef = useRef(false)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  )

  const handleModelReady = useCallback(() => {
    setReadyToDrive(true)
  }, [])

  // Safety fallback so a slow/blocked 3D load never delays the loader indefinitely.
  useEffect(() => {
    if (readyToDrive) return
    const fallback = setTimeout(() => setReadyToDrive(true), 2000)
    return () => clearTimeout(fallback)
  }, [readyToDrive])

  // Reveal the underlying website as soon as the camera begins its smooth tilt.
  useMotionValueEvent(progress, 'change', (p) => {
    if (!revealedRef.current && p >= 0.50) {
      revealedRef.current = true
      onRevealRef.current?.()
    }
  })

  // Backdrop dissolves into the homepage while the 3D car glides into the hero slot.
  const backdropOpacity = useTransform(progress, [0.50, 0.84], [1, 0])

  // Center SAE badge appears inside the donut and clears smoothly before the homepage hero reveals.
  const badgeOpacity = useTransform(progress, [0.18, 0.34, 0.50, 0.66], [0, 1, 1, 0])
  const badgeScale = useTransform(progress, [0.18, 0.34, 0.50, 0.66], [0.88, 1, 1, 1.05])

  useEffect(() => {
    if (!readyToDrive) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setReducedMotion(reduced)

    if (reduced) {
      progress.set(0.56)
      if (!revealedRef.current) {
        revealedRef.current = true
        onRevealRef.current?.()
      }
    }

    const controls = animate(progress, 1, {
      duration: reduced ? 0.75 : DRIVE_SECONDS,
      ease: 'linear',
      onComplete: () => {
        onDoneRef.current?.()
      },
    })

    return () => {
      controls.stop()
    }
  }, [progress, readyToDrive])

  return (
    <motion.div
      className="loader"
      role="status"
      aria-label="Loading SAE Amritapuri"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={EXIT_FADE}
    >
      <motion.div className="loader__backdrop" style={{ opacity: backdropOpacity }} />

      <svg className="loader__stage" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet">
        <motion.g
          style={{ opacity: badgeOpacity, scale: badgeScale, originX: '50%', originY: '50%' }}
          className="loader__badge"
        >
          <text x={500} y={318} textAnchor="middle" className="loader__badge-sae">
            SAE
          </text>
          <text x={500} y={360} textAnchor="middle" className="loader__badge-sub">
            AMRITAPURI
          </text>
        </motion.g>
      </svg>

      <LoaderModel3D
        vehicle={vehicle}
        progress={progress}
        hasHeroTarget={hasHeroTarget}
        onReady={handleModelReady}
        reducedMotion={reducedMotion}
      />
    </motion.div>
  )
}
