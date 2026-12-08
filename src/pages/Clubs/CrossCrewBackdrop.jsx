import { useEffect, useRef } from 'react'

// Verified Wikimedia Commons off-road dirt-bike / motocross CC-licensed WebM clips.
// Primary clip: 10s 720p (1.33 MB) for fast initial load and seamless looping.
const OFFROAD_VIDEO_SOURCES = [
  {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Korumburra_Ride_Day_(4161926625).webm',
    type: 'video/webm',
  },
  {
    src: 'https://upload.wikimedia.org/wikipedia/commons/3/37/Kawasaki_kxf_250_-_Mx_Zasavje_-_Motocross_track_Trbovlje.webm',
    type: 'video/webm',
  },
]

const CHAPTER_TICKS = ['00', '01', '02', '03', '04']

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
  activeChapter,
  terrainIntensityRef,
  scrollVelocityRef,
  reducedMotion,
}) {
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (reducedMotion) {
      video.pause()
      return
    }

    const playSafe = () => {
      video.play().catch(() => {
        // Ignore autoplay promise rejections if browser defers media playback
      })
    }
    playSafe()

    const onVisibility = () => {
      if (document.hidden) video.pause()
      else playSafe()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      video.pause()
    }
  }, [reducedMotion])

  return (
    <>
      {/* Top chapter scroll scrubber bar (mirrors reference video top timeline track) */}
      <div className="crosscrew-scrubber" aria-hidden="true">
        <div className="crosscrew-scrubber__inner">
          <span className="crosscrew-scrubber__code">
            {CHAPTER_TICKS[activeChapter] || '00'}
          </span>
          <div className="crosscrew-scrubber__track">
            <div className="crosscrew-scrubber__fill" />
            <div className="crosscrew-scrubber__ticks">
              {CHAPTER_TICKS.map((tick, idx) => (
                <span
                  key={tick}
                  className={`crosscrew-scrubber__tick ${activeChapter >= idx ? 'is-passed' : ''}`}
                />
              ))}
            </div>
          </div>
          <span className="crosscrew-scrubber__code">04</span>
        </div>
      </div>

      {/* Fixed subtle off-road motorcycle racing backdrop */}
      <div className="crosscrew-bg" aria-hidden="true">
        <div className="crosscrew-stage-frame">
          <video
            ref={videoRef}
            className="crosscrew-video"
            autoPlay={!reducedMotion}
            muted
            loop
            playsInline
            preload="metadata"
          >
            {OFFROAD_VIDEO_SOURCES.map((source) => (
              <source key={source.src} src={source.src} type={source.type} />
            ))}
          </video>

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
