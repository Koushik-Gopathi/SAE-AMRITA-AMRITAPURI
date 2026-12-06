import { useEffect, useRef } from 'react'
import { animate, useInView } from 'framer-motion'

// Counts up to `value` the first time it scrolls into view.
export default function Counter({ value, prefix = '', suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  useEffect(() => {
    if (!inView) return
    // Years count up from just below so "2009" doesn't spin through 2000 numbers
    const from = value > 1000 ? value - 40 : 0
    const controls = animate(from, value, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${prefix}${Math.round(v)}${suffix}`
      },
    })
    return () => controls.stop()
  }, [inView, value, prefix, suffix])

  return <span ref={ref}>{`${prefix}${value}${suffix}`}</span>
}
