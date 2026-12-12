import { Component, useCallback, useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useGLTF } from '@react-three/drei'
import { HERO_MODELS } from '../Car3D/models.js'
import LoaderModel3D from './LoaderModel3D.jsx'
import './Loader.css'

/*
 * Intro from Varshith's 3D loader (varshith_branch, 84323ce, the club-page version): the F1
 * car drifts a smoking donut around "SAE AMRITAPURI", sweeps right, then the camera drops and
 * the car drives down out of frame. The dark backdrop only clears after that, so the video
 * hero never shows while the car is still on screen.
 * The previous SVG loader is in git history (TopDownCar.jsx is kept for it).
 */

const DRIVE_SECONDS = 5
// Point in the run where the car is fully out of frame.
const CAR_GONE = 0.94
const EXIT_FADE = { duration: 0.35, ease: 'easeOut' }

// Only the car: the bike and rocket from the hero switcher are left out.
const VEHICLE = { id: 'f1', type: '3d', model: HERO_MODELS[0] }
useGLTF.preload(VEHICLE.model.url)

// If the 3D car fails (no WebGL, model won't load), drop it instead of blanking the site;
// the intro timer still runs and hands over to the page.
class CarErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function Loader({ onDone }) {
  const [readyToDrive, setReadyToDrive] = useState(false)
  const [reducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const progress = useMotionValue(0)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  const handleModelReady = useCallback(() => setReadyToDrive(true), [])

  // A slow or blocked model load never holds the site back.
  useEffect(() => {
    if (readyToDrive) return
    const fallback = setTimeout(() => setReadyToDrive(true), 2000)
    return () => clearTimeout(fallback)
  }, [readyToDrive])

  // Backdrop clears once the car has driven out of frame.
  const backdropOpacity = useTransform(progress, [CAR_GONE, 1], [1, 0])
  // The badge shows while the car circles it.
  const badgeOpacity = useTransform(progress, [0.18, 0.34, 0.5, 0.68], [0, 1, 1, 0])
  const badgeScale = useTransform(progress, [0.18, 0.34, 0.5, 0.68], [0.88, 1, 1, 1.05])

  useEffect(() => {
    if (!readyToDrive) return
    const controls = animate(progress, 1, {
      duration: reducedMotion ? 0.6 : DRIVE_SECONDS,
      ease: 'linear',
      onComplete: () => onDoneRef.current?.(),
    })
    return () => controls.stop()
  }, [progress, readyToDrive, reducedMotion])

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

      {!reducedMotion && (
        <CarErrorBoundary>
          <LoaderModel3D
            vehicle={VEHICLE}
            progress={progress}
            hasHeroTarget={false}
            onReady={handleModelReady}
            reducedMotion={reducedMotion}
          />
        </CarErrorBoundary>
      )}
    </motion.div>
  )
}
