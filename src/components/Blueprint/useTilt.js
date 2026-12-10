import { useEffect, useRef } from 'react'

// Tilts an element toward the cursor with an eased follow, and exposes the cursor
// position as --tilt-gx / --tilt-gy (0–100%) for a moving highlight.
// Disabled for touch-only devices and reduced motion.
export default function useTilt({ max = 5 } = {}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return

    let raf = 0
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0

    const step = () => {
      x += (tx - x) * 0.12
      y += (ty - y) * 0.12
      el.style.setProperty('--tilt-rx', `${(-y * max).toFixed(2)}deg`)
      el.style.setProperty('--tilt-ry', `${(x * max).toFixed(2)}deg`)
      if (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001) {
        raf = requestAnimationFrame(step)
      } else {
        raf = 0
      }
    }

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step)
    }

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      tx = px * 2 - 1
      ty = py * 2 - 1
      el.style.setProperty('--tilt-gx', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--tilt-gy', `${(py * 100).toFixed(1)}%`)
      kick()
    }

    const onLeave = () => {
      tx = 0
      ty = 0
      kick()
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [max])

  return ref
}
