import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { AXLES, Drawing } from './drawings.jsx'
import './Blueprint.css'

const LABELS = { formula: 'Formula', kart: 'Go-kart', offroad: 'Off-road' }

// Covers its children with a technical drawing of the vehicle. When it scrolls into
// view the drawing traces itself, then dissolves to show the media underneath.
export default function BlueprintReveal({ discipline = 'formula', index = 0, children }) {
  const hostRef = useRef(null)
  const svgRef = useRef(null)
  const reduce = useReducedMotion()
  const inView = useInView(hostRef, { once: true, amount: 0.45 })
  const [stage, setStage] = useState('idle')

  // Number every stroke so CSS can stagger the trace.
  useEffect(() => {
    svgRef.current?.querySelectorAll('.bp__ink > *').forEach((el, i) => el.style.setProperty('--i', i))
  }, [discipline])

  useEffect(() => {
    if (reduce) {
      setStage('revealed')
      return
    }
    if (!inView) return
    const start = setTimeout(() => setStage('drawing'), index * 180)
    const done = setTimeout(() => setStage('revealed'), index * 180 + 2100)
    return () => {
      clearTimeout(start)
      clearTimeout(done)
    }
  }, [inView, reduce, index])

  const [a, b] = AXLES[discipline] || AXLES.formula

  return (
    <div ref={hostRef} className={`bp bp--${stage}`}>
      {children}

      <div className="bp__overlay" aria-hidden="true">
        <svg ref={svgRef} className="bp__svg" viewBox="0 0 320 150" preserveAspectRatio="xMidYMid meet">
          <g className="bp__ink">
            <Drawing discipline={discipline} />
          </g>
          <g className="bp__dims">
            <path d="M4 118 H316" className="bp__ground" />
            <path d={`M${a} 126 V138 M${b} 126 V138 M${a} 134 H${b}`} />
            <path d={`M${a + 6} 131 L${a} 134 L${a + 6} 137 M${b - 6} 131 L${b} 134 L${b - 6} 137`} />
            <text x={(a + b) / 2} y="131" textAnchor="middle">WHEELBASE</text>
          </g>
        </svg>

        <span className="bp__label bp__label--tl">DWG {String(index + 1).padStart(2, '0')} · Side elevation</span>
        <span className="bp__label bp__label--br">SAE Amritapuri · {LABELS[discipline] || 'Vehicle'}</span>
      </div>
    </div>
  )
}
