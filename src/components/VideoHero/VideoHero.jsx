import { useEffect, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import './VideoHero.css'

/*
 * Full-screen video hero. A giant white title sits over the team's reel: its letters rise
 * into place once the intro finishes, then, as the visitor scrolls, the letters lift away
 * at staggered speeds while the full-screen video shrinks into a rounded card, which then
 * scrolls up with the page into the About section.
 */

const LINES = ['SAE', 'AMRITAPURI']
const EASE = [0.22, 1, 0.36, 1]

function Char({ char, index, total, line, progress, shown }) {
  // Letters further along each line lift a little later and further.
  const lag = (index / Math.max(1, total - 1)) * 0.18 + line * 0.06
  const y = useTransform(progress, [0.05 + lag, 0.55 + lag], ['0%', '-115%'])
  const blur = useTransform(progress, [0.05 + lag, 0.55 + lag], ['blur(0px)', 'blur(6px)'])
  return (
    <span className="vhero__mask">
      <motion.span
        className="vhero__char-in"
        initial={{ y: '110%' }}
        animate={{ y: shown ? '0%' : '110%' }}
        transition={{ duration: 1, ease: EASE, delay: 0.25 + line * 0.18 + index * 0.045 }}
      >
        <motion.span className="vhero__char" style={{ y, filter: blur }}>
          {char}
        </motion.span>
      </motion.span>
    </span>
  )
}

export default function VideoHero({ ready }) {
  const ref = useRef(null)
  const videoRef = useRef(null)
  const reduced = useReducedMotion()

  // Hold the reel until the intro has finished: it then starts from its first frame,
  // and the intro car doesn't compete with video decoding.
  useEffect(() => {
    const video = videoRef.current
    if (!video || !ready) return
    video.play().catch(() => {})
  }, [ready])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: 0.3 })
  const videoScale = useTransform(progress, [0, 0.8], [1.08, 1])
  // 0 = full screen, 1 = card. Drives the clip-path inset in CSS (--card).
  const card = useTransform(progress, [0.06, 0.8], [0, 1])
  const cardLabel = useTransform(progress, [0.7, 0.85], [0, 1])
  const metaOpacity = useTransform(progress, [0, 0.15], [1, 0])

  return (
    <section ref={ref} className={`vhero ${reduced ? 'vhero--static' : ''}`} id="home" aria-label="SAE Amritapuri">
      <div className="vhero__sticky">
        <motion.div className="vhero__frame" style={reduced ? undefined : { '--card': card }}>
        <motion.video
          className="vhero__video"
          ref={videoRef}
          src="/videos/lv_0_20261215225231.mp4"
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          style={reduced ? undefined : { scale: videoScale }}
        />
        <div className="vhero__shade" aria-hidden="true" />
        </motion.div>

        {!reduced && (
          <motion.p className="vhero__card-label" style={{ opacity: cardLabel }} aria-hidden="true">
            Asphalt Racing · on track
          </motion.p>
        )}

        <h1 className="vhero__title" aria-label={LINES.join(' ')}>
          {LINES.map((word, line) => (
            <span key={word} className="vhero__line" aria-hidden="true">
              {word.split('').map((char, i) => (
                <Char key={i} char={char} index={i} total={word.length} line={line} progress={progress} shown={ready} />
              ))}
            </span>
          ))}
        </h1>

        <motion.div
          className="vhero__meta"
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.8, ease: EASE, delay: 1.1 }}
        >
          <motion.p className="vhero__tag" style={{ opacity: metaOpacity }}>
            SAEINDIA Collegiate Club · Amrita Vishwa Vidyapeetham
          </motion.p>
          <motion.span className="vhero__scroll" style={{ opacity: metaOpacity }}>
            Scroll to explore
            <i aria-hidden="true" />
          </motion.span>
        </motion.div>
      </div>
    </section>
  )
}
