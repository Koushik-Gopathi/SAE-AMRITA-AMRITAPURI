
import { Suspense, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

import { chooseHeroModel } from '../../components/Car3D/models.js'
import Car3D from '../../components/Car3D/Car3D.jsx'
import { setLenis } from '../../utils/smoothScroll.js'
import StatsStrip from '../../sections/StatsStrip.jsx'
import About from '../../sections/About.jsx'
import Clubs from '../../sections/Clubs.jsx'
import Legacy from '../../sections/Legacy.jsx'
import Partner from '../../sections/Partner.jsx'
import Contact from '../../sections/Contact.jsx'

import '../../sections/sections.css'
import './Home.css'

gsap.registerPlugin(ScrollTrigger)

const TITLE = ['SAE', 'AMRITAPURI']
const SUBTITLE =
  'Engineering the future of mobility — designed, built and raced by students of Amrita Vishwa Vidyapeetham since 2009.'
const EASE = [0.22, 1, 0.36, 1]

function TypedSubtitle({ active, text }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!active) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(text.length)
      return
    }

    let rafId = 0
    let startTime = 0
    const charsPerSec = 84
    const delayTimer = setTimeout(() => {
      const tick = (now) => {
        if (!startTime) startTime = now
        const nextCount = Math.min(text.length, Math.floor(((now - startTime) / 1000) * charsPerSec) + 1)
        setCount(nextCount)
        if (nextCount < text.length) {
          rafId = requestAnimationFrame(tick)
        }
      }
      rafId = requestAnimationFrame(tick)
    }, 160)

    return () => {
      clearTimeout(delayTimer)
      cancelAnimationFrame(rafId)
    }
  }, [active, text])

  const done = count >= text.length

  return (
    <p className="hero__subtitle" aria-label={text}>
      <span className="hero__subtitle-ghost" aria-hidden="true">
        {text}
      </span>
      <span className="hero__subtitle-typed" aria-hidden="true">
        {text.slice(0, count)}
        {active && (
          <span className={`hero__typing-cursor ${done ? 'hero__typing-cursor--done' : ''}`} />
        )}
      </span>
    </p>
  )
}

export default function Home({ ready, revealed = ready }) {
  const pageRef = useRef(null)
  const [heroModel] = useState(chooseHeroModel)
  const state = revealed ? 'shown' : 'hidden'

  useEffect(() => {
    if (!ready || !pageRef.current) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    // LENIS: Smooth scrolling
    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1,
      anchors: true
    })

    const updateLenis = (time) => {
      lenis.raf(time * 1000)
    }

    setLenis(lenis)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(updateLenis)

    // GSAP scroll animations
    const ctx = gsap.context(() => {

      // 1. Section reveal animations
      const sections = gsap.utils.toArray('[data-scroll-reveal]')

      sections.forEach((section) => {
        gsap.fromTo(
          section,
          {
            autoAlpha: 0,
            y: 45
          },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 85%',
              once: true
            }
          }
        )

        // 2. Staggered card animations
        const cards = section.querySelectorAll(
          'article, [class*="card"]:not(.timeline__card)'
        )

        if (cards.length) {
          gsap.fromTo(
            cards,
            {
              autoAlpha: 0,
              y: 25
            },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.75,
              stagger: 0.13,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 78%',
                once: true
              }
            }
          )
        }
      })

      // 3. Subtle background parallax
      gsap.to('.home__grid', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.home',
          start: 'top top',
          end: 'bottom top',
          scrub: 1
        }
      })

      // 4. Red scroll progress indicator
      gsap.to('.scroll-progress__bar', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: () => ScrollTrigger.maxScroll(window),
          scrub: 0.3
        }
      })

      ScrollTrigger.refresh()
    }, pageRef)

    return () => {
      ctx.revert()
      gsap.ticker.remove(updateLenis)
      lenis.off('scroll', ScrollTrigger.update)
      setLenis(null)
      lenis.destroy()
    }
  }, [ready])

  return (
    <div ref={pageRef} className="site-scroll-root">

      {/* Scroll progress indicator */}
      <div className="scroll-progress" aria-hidden="true">
        <div className="scroll-progress__bar" />
      </div>

      {/* HERO */}
      <div className="home" id="home">
        <div className="home__grid" aria-hidden />
        <div className="home__glow" aria-hidden />

        <div className="home__model" style={{ pointerEvents: ready ? 'auto' : 'none' }}>
          <div style={{ width: '100%', height: '100%', opacity: ready ? 1 : 0 }}>
            <Suspense fallback={null}>
              <Car3D model={heroModel} active={ready} />
            </Suspense>
          </div>

          <motion.span
            className="home__model-hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}
          >
            {heroModel.hint}
          </motion.span>
        </div>

        <main className="hero">
          <motion.p
            className="hero__eyebrow"
            initial="hidden"
            animate={state}
            variants={{
              hidden: { opacity: 0, x: -20 },
              shown: { opacity: 1, x: 0 }
            }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}
          >
            <span className="heroeyebrow-line" />
            SAEINDIA Collegiate Club · Amritapuri
          </motion.p>

          <h1 className="hero__title" aria-label={TITLE.join(' ')}>
            {TITLE.map((word, w) => (
              <span
                key={word}
                className={w === 0 ? 'hero__word hero__word--sae' : 'hero__word'}
                aria-hidden
              >
                {word.split('').map((char, c) => (
                  <span key={c} className="hero__char-mask">
                    <motion.span
                      className={
                        w === 0
                          ? 'hero__char hero__char--sae'
                          : 'hero__char hero__char--outline'
                      }
                      initial="hidden"
                      animate={state}
                      variants={{
                        hidden: { y: '115%' },
                        shown: { y: '0%' }
                      }}
                      transition={{
                        duration: 0.8,
                        ease: EASE,
                        delay: 0.12 + (w * 3 + c) * 0.045
                      }}
                    >
                      {w === 0 ? (
                        <span
                          className="hero__char-sae-inner"
                          data-char={char}
                          style={{ '--char-i': c }}
                        >
                          {char}
                        </span>
                      ) : (
                        char
                      )}
                    </motion.span>
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <TypedSubtitle active={revealed} text={SUBTITLE} />

          {/* <motion.div
            className="hero__actions"
            initial="hidden"
            animate={state}
            variants={{
              hidden: { opacity: 0, y: 20 },
              shown: { opacity: 1, y: 0 }
            }}
            transition={{ duration: 0.8, ease: EASE, delay: 1.05 }}
          >
            <a href="#projects" className="btn btn--primary">
              Explore projects
            </a>

            <a href="#about" className="btn btn--ghost">
              About us
            </a>
          </motion.div> */}
        </main>

        {/* <motion.div
          className="home__scroll"
          initial="hidden"
          animate={state}
          variants={{
            hidden: { opacity: 0 },
            shown: { opacity: 1 }
          }}
          transition={{ duration: 1, delay: 1.4 }}
          aria-hidden
        >
          <span>Scroll</span>
          <i />
        </motion.div> */}
      </div>

      <StatsStrip />

      {/* SCROLL ANIMATED SECTIONS */}
      <div data-scroll-reveal>
        <About />
      </div>

      <div data-scroll-reveal data-band="alt">
        <Clubs />
      </div>

      <div data-scroll-reveal>
        <Legacy />
      </div>

      <div data-scroll-reveal>
        <Partner />
      </div>

      <div data-scroll-reveal>
        <Contact />
      </div>
    </div>
  )
}
