
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

import { HERO_MODELS } from '../../components/Car3D/models.js'
import { setLenis } from '../../utils/smoothScroll.js'
import VideoHero from '../../components/VideoHero/VideoHero.jsx'
import StatsStrip from '../../sections/StatsStrip.jsx'
import About from '../../sections/About.jsx'
import Clubs from '../../sections/Clubs.jsx'
import Legacy from '../../sections/Legacy.jsx'
import Partner from '../../sections/Partner.jsx'
import Contact from '../../sections/Contact.jsx'

import '../../sections/sections.css'
import './Home.css'

gsap.registerPlugin(ScrollTrigger)

// Start downloading the 3D scene as soon as the page script runs (while the intro
// plays), not when the hero first renders it.
const loadCar3D = () => import('../../components/Car3D/Car3D.jsx')
const Car3D = lazy(loadCar3D)
// Paused while the video hero is being tried out (see SHOW_3D_HERO below).
// loadCar3D()

// The 3D model hero is switched off for now in favour of the video hero.
// Set to true to bring the 3D hero back (and turn off <VideoHero /> below).
const SHOW_3D_HERO = false

// The hero starts on the F1 car; visitors flip through the models with the
// previous / next buttons. `?model=f1|bike|rocket` starts on another one (handy for testing).
// Remembered for the page load, so going to a club page and back keeps the same model.
let heroIndexThisLoad = null
function firstHeroIndex() {
  if (heroIndexThisLoad === null) {
    const forced = new URLSearchParams(window.location.search).get('model')
    heroIndexThisLoad = Math.max(0, HERO_MODELS.findIndex((m) => m.id === forced))
  }
  return heroIndexThisLoad
}

const TITLE = ['SAE', 'AMRITAPURI']
const EASE = [0.22, 1, 0.36, 1]

export default function Home({ ready }) {
  const pageRef = useRef(null)
  const [heroIndex, setHeroIndex] = useState(firstHeroIndex)
  const heroModel = HERO_MODELS[heroIndex]
  const stepHero = (dir) =>
    setHeroIndex((i) => {
      const next = (i + dir + HERO_MODELS.length) % HERO_MODELS.length
      heroIndexThisLoad = next
      return next
    })
  const state = ready ? 'shown' : 'hidden'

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

      // 3. Subtle background parallax (3D hero only)
      if (SHOW_3D_HERO) gsap.to('.home__grid', {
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

      {/* VIDEO HERO */}
      {!SHOW_3D_HERO && <VideoHero ready={ready} />}

      {/* 3D MODEL HERO (switched off for now) */}
      {SHOW_3D_HERO && (
      <div className="home" id="home">
        <div className="home__grid" aria-hidden />
        <div className="home__glow" aria-hidden />

        <motion.div
          className="home__model"
          initial="hidden"
          animate={state}
          variants={{
            hidden: { opacity: 0, x: 60 },
            shown: { opacity: 1, x: 0 }
          }}
          transition={{ duration: 1, ease: EASE, delay: 0.6 }}
        >
          <Suspense fallback={null}>
            {ready && <Car3D model={heroModel} />}
          </Suspense>

          <div className="home__model-nav">
            <button type="button" className="home__model-btn" onClick={() => stepHero(-1)} aria-label="Previous model">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <p className="home__model-name" aria-live="polite">
              <span>{String(heroIndex + 1).padStart(2, '0')} / {String(HERO_MODELS.length).padStart(2, '0')}</span>
              {heroModel.name}
            </p>
            <button type="button" className="home__model-btn" onClick={() => stepHero(1)} aria-label="Next model">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <span className="home__model-hint">{heroModel.hint}</span>
        </motion.div>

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
              <span key={word} className="hero__word" aria-hidden>
                {word.split('').map((char, c) => (
                  <span key={c} className="hero__char-mask">
                    <motion.span
                      className={
                        w === 1
                          ? 'hero__char hero__char--outline'
                          : 'hero__char'
                      }
                      initial="hidden"
                      animate={state}
                      variants={{
                        hidden: { y: '110%' },
                        shown: { y: '0%' }
                      }}
                      transition={{
                        duration: 0.9,
                        ease: EASE,
                        delay: 0.2 + (w * 3 + c) * 0.05
                      }}
                    >
                      {char}
                    </motion.span>
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <motion.p
            className="hero__subtitle"
            initial="hidden"
            animate={state}
            variants={{
              hidden: { opacity: 0, y: 20 },
              shown: { opacity: 1, y: 0 }
            }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.9 }}
          >
            Engineering the future of mobility — designed, built and raced by
            students of Amrita Vishwa Vidyapeetham since 2009.
          </motion.p>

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
      )}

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
