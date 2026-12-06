
import { lazy, Suspense, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

import About from '../../sections/About.jsx'
import Clubs from '../../sections/Clubs.jsx'
//import Projects from '../../sections/Projects.jsx'
//import Ventures from '../../sections/Ventures.jsx'
//import Triumphs from '../../sections/Triumphs.jsx'
//import Team from '../../sections/Team.jsx'
import Contact from '../../sections/Contact.jsx'

import '../../sections/sections.css'
import './Home.css'

gsap.registerPlugin(ScrollTrigger)

const Car3D = lazy(() => import('../../components/Car3D/Car3D.jsx'))

const TITLE = ['SAE', 'WEBSITE']
const MARQUEE = ['Design', 'Build', 'Race', 'Repeat', 'Since 2009', 'Amritapuri']
const EASE = [0.22, 1, 0.36, 1]

export default function Home({ ready }) {
  const pageRef = useRef(null)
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
            {ready && <Car3D />}
          </Suspense>

          <span className="home__model-hint">
            Drag to rotate · Click to rev &amp; change livery
          </span>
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
            Amrita Collegiate Club · SAEINDIA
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

      <div className="marquee" aria-hidden>
        <div className="marquee__track">
          {[...MARQUEE, ...MARQUEE].map((word, i) => (
            <span key={i}>{word}</span>
          ))}
        </div>
      </div>

      {/* SCROLL ANIMATED SECTIONS */}
      <div data-scroll-reveal>
        <About />
      </div>

      <div data-scroll-reveal>
        <Clubs />
      </div>

      {/* <div data-scroll-reveal>
        <Projects />
      </div> */}

      {/* <div data-scroll-reveal>
        <Ventures />
      </div> */}

      {/* <div data-scroll-reveal>
        <Triumphs />
      </div> */}

      {/* <div data-scroll-reveal>
        <Team />
      </div> */}

      <div data-scroll-reveal data-band="alt">
        <Contact />
      </div>

    </div>
  )
}
