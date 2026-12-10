import { useEffect, useRef } from 'react'

/**
 * Lightweight scroll-reactive off-road terrain dust/gravel spray canvas.
 * Mirrors the ground dispersion phase from the reference video without heavy blur or GPU cost.
 */
function TerrainSprayCanvas({ intensityRef, velocityRef, reducedMotion }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || reducedMotion) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let rafId = null
    let active = true

    const particles = Array.from({ length: 84 }, (_, i) => ({
      x: Math.random(),
      y: 0.65 + Math.random() * 0.35,
      r: 0.9 + (i % 4) * 0.75,
      vx: -0.0004 - Math.random() * 0.0011,
      vy: -(0.0005 + Math.random() * 0.0014),
      alpha: 0.18 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }))

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    let lastTime = performance.now()
    const tick = (now) => {
      if (!active) return
      const dt = Math.min(now - lastTime, 48)
      lastTime = now

      const intensity = intensityRef.current || 0
      const velBoost = Math.min(Math.abs(velocityRef.current || 0) * 0.0018, 2.2)

      ctx.clearRect(0, 0, width, height)

      if (intensity > 0.02) {
        const isDark = document.documentElement.getAttribute('data-theme') !== 'light'
        const speedMul = (1 + velBoost) * (dt / 16.67)

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i]
          p.x += p.vx * speedMul
          p.y += p.vy * speedMul * (0.6 + intensity * 0.9)

          if (p.x < -0.04 || p.y < 0.12) {
            p.x = 0.25 + Math.random() * 0.85
            p.y = 0.96 + Math.random() * 0.08
          }

          const arcFade = Math.sin(Math.min(Math.max((1 - p.y) / 0.85, 0), 1) * Math.PI)
          const alpha = p.alpha * intensity * arcFade * (isDark ? 0.8 : 0.48)
          if (alpha <= 0.01) continue

          const px = p.x * width
          const py = p.y * height + Math.sin(now * 0.002 + p.phase) * 3

          ctx.fillStyle = isDark
            ? `rgba(226, 228, 234, ${alpha.toFixed(3)})`
            : `rgba(72, 78, 92, ${alpha.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(px, py, p.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    const onVisibility = () => {
      if (document.hidden) {
        active = false
        if (rafId) window.cancelAnimationFrame(rafId)
      } else {
        active = true
        lastTime = performance.now()
        rafId = window.requestAnimationFrame(tick)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      active = false
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [intensityRef, velocityRef, reducedMotion])

  return <canvas ref={canvasRef} className="crosscrew-terrain__canvas" aria-hidden="true" />
}

export default function CrossCrewBackdrop({
  terrainIntensityRef,
  scrollVelocityRef,
  reducedMotion,
}) {
  return (
    <>
      {/* Fixed backdrop: dot matrix, ground datum and terrain spray (no video) */}
      <div className="crosscrew-bg" aria-hidden="true">
        <div className="crosscrew-stage-frame">
          <div className="crosscrew-bg__veil" />
          <div className="crosscrew-dotmatrix" />
          <div className="crosscrew-datum" />
        </div>

        {/* Scroll-reactive off-road terrain dust/gravel spray layer */}
        <div className="crosscrew-terrain">
          <div className="crosscrew-terrain__ridge" />
          <TerrainSprayCanvas
            intensityRef={terrainIntensityRef}
            velocityRef={scrollVelocityRef}
            reducedMotion={reducedMotion}
          />
        </div>
      </div>
    </>
  )
}
