import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

import ClubMedia from '../../components/ClubMedia/ClubMedia.jsx'
import { SectionContent } from '../../components/ClubDetail/ClubDetailLayout.jsx'
import { ClubProgress, useClubMotion } from '../../components/ClubMotion/ClubMotion.jsx'
import SeasonCard from '../../components/SeasonCard.jsx'
import VortexSpiral from '../../components/VortexSpiral/VortexSpiral.jsx'
import SiteFooter from '../../components/SiteFooter.jsx'
import { useRouter } from '../../context/RouterContext.jsx'
import { getClubById } from '../../data/clubs.js'
import { wix } from '../../data/content.js'
import { isModifiedClick } from '../../utils/navigation.js'
import { scrollToElement, setLenis } from '../../utils/smoothScroll.js'
import CrossCrewBackdrop from './CrossCrewBackdrop.jsx'

import '../../sections/sections.css'
import '../../components/ClubDetail/ClubDetail.css'
import './CrossCrew.css'

gsap.registerPlugin(ScrollTrigger)

const club = getClubById('cross-crew')
const EASE = [0.22, 1, 0.36, 1]

// BAJA SAEINDIA history from the old SAE Amrita site.
const HERITAGE = [
  {
    year: '2013',
    event: 'BAJA SAEINDIA',
    car: 'Haya',
    result: '40th of 276 teams',
    detail: 'One of only two teams from Kerala to reach the finale',
    image: wix('fde18f_7f35dfe26226437a90277b596cba1de1.jpg', 640, 400),
  },
  {
    year: '2014',
    event: 'BAJA SAEINDIA',
    car: 'Airavat',
    result: '38th of 367 teams',
    detail: 'The only team from Kerala to reach the finale',
    image: wix('fde18f_a446030c061d4dff8b2c95ee1c9e2dbe.jpg', 640, 400),
  },
  {
    year: '2015',
    event: 'BAJA SAEINDIA',
    car: 'Nandi',
    result: 'Third BAJA build',
    detail: 'February 2015 season',
    image: wix('fde18f_91f94a8de22a41c9812edcd48ac245a7.jpg', 640, 400),
  },
]

// Cards for the 3D "through the years" spiral (same component as the Vortex page),
// built only from the heritage facts above.
const SPIRAL = [
  {
    id: 'baja-2013',
    brand: 'BAJA SAEINDIA 2013',
    title: 'Haya · 40th of 276 teams',
    headline: '2013\nBAJA.',
    layout: 'full',
    color: '#C2410C',
    ink: '#FFF4EC',
    fy: 0.5,
    photo: wix('fde18f_7f35dfe26226437a90277b596cba1de1.jpg', 1280, 800),
    role: 'Vehicle: Haya',
    channels: 'BAJA SAEINDIA 2013 · 40th of 276',
    year: '2013',
    stats: [
      { value: '40th', label: 'Of 276 teams' },
      { value: '1 of 2', label: 'Kerala teams in the finale' },
    ],
    caseText: 'Haya placed 40th of 276 teams at BAJA SAEINDIA 2013, and the team was one of only two from Kerala to reach the finale.',
  },
  {
    id: 'baja-2014',
    brand: 'BAJA SAEINDIA 2014',
    title: 'Airavat · 38th of 367 teams',
    headline: '2014\nBAJA.',
    layout: 'band',
    color: '#E0A526',
    ink: '#1A1408',
    fy: 0.5,
    photo: wix('fde18f_a446030c061d4dff8b2c95ee1c9e2dbe.jpg', 1280, 800),
    role: 'Vehicle: Airavat',
    channels: 'BAJA SAEINDIA 2014 · 38th of 367',
    year: '2014',
    stats: [
      { value: '38th', label: 'Of 367 teams' },
      { value: '#1', label: 'Only Kerala team in the finale' },
    ],
    caseText: 'Airavat placed 38th of 367 teams at BAJA SAEINDIA 2014, and the team was the only one from Kerala to reach the finale.',
  },
  {
    id: 'baja-2015',
    brand: 'BAJA SAEINDIA 2015',
    title: 'Nandi · Third BAJA build',
    headline: '2015\nBAJA.',
    layout: 'side',
    color: '#5B6B3A',
    ink: '#F4F7EC',
    fy: 0.5,
    photo: wix('fde18f_91f94a8de22a41c9812edcd48ac245a7.jpg', 1280, 800),
    role: 'Vehicle: Nandi',
    channels: 'BAJA SAEINDIA · February 2015',
    year: '2015',
    stats: [{ value: '3rd', label: 'BAJA build' }],
    caseText: 'Nandi was the team’s third BAJA vehicle, built for the February 2015 season.',
  },
]

const SECTIONS = [
  {
    id: 'overview',
    motion: 'highlight',
    type: 'richText',
    eyebrow: 'Overview',
    title: 'Built for rough terrain',
    content: {
      paragraphs: [
        'Cross Crew is the off-road team of SAE Amritapuri. The team designs and builds rugged all-terrain vehicles in the BAJA tradition: small single-seat buggies that have to survive rocks, mud, jumps and hours of endurance racing.',
        'It continues a strong chapter heritage. SAE Amritapuri’s BAJA teams, each 25 members strong, raced at the national NATRIP facility in Indore and twice reached the finale, fully funded by the Amritanandamayi Math.',
      ],
    },
  },
  {
    id: 'what-we-do',
    motion: 'stack',
    type: 'list',
    eyebrow: 'Engineering',
    title: 'What the team builds',
    content: {
      items: [
        { title: 'Roll cage', text: 'Chassis and roll-cage design for strength, safety and low weight.' },
        { title: 'Suspension', text: 'Long-travel suspension that keeps the wheels planted over rough ground.' },
        { title: 'Drivetrain', text: 'Engine, CVT and gearbox set up for torque and climbing ability.' },
        { title: 'Endurance', text: 'Testing for the hill climb, manoeuvrability and endurance events.' },
      ],
    },
  },
  {
    id: 'heritage',
    eyebrow: 'Competitions',
    title: 'BAJA heritage',
    // Same 3D spiral as the Vortex "Cars through the years" section.
    render: () => <VortexSpiral cars={SPIRAL} noun="vehicles" />,
  },
  {
    id: 'updates',
    motion: 'zoom',
    zoomPhotos: HERITAGE.map((season) => season.image),
    zoomBackdrop: { src: HERITAGE[1].image, alt: 'The 2014 BAJA vehicle, Airavat' },
    type: 'richText',
    eyebrow: 'Team',
    title: 'Team, vehicles & season updates',
    placeholderText: 'Team members, the current vehicle, results and photos will be added here soon.',
    content: null,
  },
]

export default function CrossCrew() {
  const { navigate } = useRouter()
  const pageRef = useRef(null)
  const terrainIntensityRef = useRef(0)
  const scrollVelocityRef = useRef(0)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  // Same section motion as Vortex and Asphalt (ClubMotion); the terrain backdrop below stays.
  useClubMotion(pageRef, true)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const root = pageRef.current
    if (!root || reducedMotion) return

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1,
    })
    setLenis(lenis)

    const onLenisScroll = (e) => {
      scrollVelocityRef.current = e.velocity || 0
      ScrollTrigger.update()
    }
    lenis.on('scroll', onLenisScroll)

    const updateLenis = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(updateLenis)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      // 3. Reference Video Effect: Dot-matrix & ground datum fade across Overview -> Engineering
      gsap.fromTo(
        ['.crosscrew-dotmatrix', '.crosscrew-datum'],
        { opacity: 0 },
        {
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#overview',
            start: 'top 75%',
            end: 'bottom 45%',
            scrub: 0.6,
          },
        }
      )

      gsap.to('.crosscrew-dotmatrix', {
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: {
          trigger: '#heritage',
          start: 'top 70%',
          end: 'bottom 40%',
          scrub: 0.6,
        },
      })

      // 4. Reference Video Effect: Off-road terrain & gravel dispersion (Engineering -> BAJA heritage -> clears at Team)
      ScrollTrigger.create({
        trigger: '#what-we-do',
        start: 'top 70%',
        endTrigger: '#updates',
        end: 'top 35%',
        onUpdate: (self) => {
          // Smooth bell-curve intensity so terrain spray swells through Engineering/Heritage and settles before footer
          const p = self.progress
          const curve = p < 0.72 ? Math.sin((p / 0.72) * Math.PI * 0.5) : Math.max(0, 1 - (p - 0.72) / 0.28)
          terrainIntensityRef.current = curve
        },
        onLeave: () => {
          terrainIntensityRef.current = 0
        },
        onLeaveBack: () => {
          terrainIntensityRef.current = 0
        },
      })

      gsap.fromTo(
        '.crosscrew-terrain',
        { opacity: 0, yPercent: 20 },
        {
          opacity: 1,
          yPercent: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '#what-we-do',
            start: 'top 80%',
            end: 'top 30%',
            scrub: 0.7,
          },
        }
      )

      gsap.to('.crosscrew-terrain', {
        opacity: 0.12,
        yPercent: 18,
        ease: 'none',
        scrollTrigger: {
          trigger: '#updates',
          start: 'top 75%',
          end: 'bottom 60%',
          scrub: 0.7,
        },
      })

      // Section entrances now come from ClubMotion (useClubMotion above).

      ScrollTrigger.refresh()
    }, root)

    return () => {
      ctx.revert()
      gsap.ticker.remove(updateLenis)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
      setLenis(null)
    }
  }, [reducedMotion])

  const handleBackToClubs = (event) => {
    if (isModifiedClick(event)) return
    event.preventDefault()
    navigate('/#clubs')
  }

  const handleJump = (event, id) => {
    event.preventDefault()
    const el = document.getElementById(id)
    if (el) {
      scrollToElement(el)
    }
  }

  return (
    <main className="club-detail club-detail--motion crosscrew-page" ref={pageRef}>
      <ClubProgress total={SECTIONS.length} />
      <CrossCrewBackdrop
        terrainIntensityRef={terrainIntensityRef}
        scrollVelocityRef={scrollVelocityRef}
        reducedMotion={reducedMotion}
      />

      <div className="club-detail__container crosscrew-content">
        <div className="club-detail__topbar">
          <a href="/#clubs" className="club-back-btn" onClick={handleBackToClubs}>
            <span aria-hidden="true">←</span> Back to Clubs
          </a>

          <nav className="club-breadcrumb" aria-label="Breadcrumb">
            <a href="/#clubs" onClick={handleBackToClubs}>
              Clubs
            </a>
            <span aria-hidden="true">/</span>
            <span>{club.name}</span>
          </nav>
        </div>

        <motion.header
          className="club-hero"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE }}
        >
          <div className="club-hero__info">
            <p className="section-heading__eyebrow">
              <span>SAE Amritapuri</span> {club.category}
            </p>
            <h1 className="club-hero__title">{club.name}</h1>
            <p className="club-hero__focus">
              <strong>Focus:</strong> {club.focus}
            </p>
          </div>

          <div className="club-hero__media">
            <ClubMedia club={club} variant="hero" />
          </div>
        </motion.header>

        <nav className="club-section-nav" aria-label={`${club.name} sections`}>
          {SECTIONS.map((section, idx) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="club-section-nav__pill"
              onClick={(e) => handleJump(e, section.id)}
            >
              <span>{String(idx + 1).padStart(2, '0')}</span>
              {section.title}
            </a>
          ))}
        </nav>

        <div className="club-sections">
          {SECTIONS.map((section, idx) => (
            <section
              key={section.id}
              id={section.id}
              className="club-section"
              data-motion={section.motion}
              data-label={section.eyebrow}
            >
              <header className="club-section__header">
                <p className="section-heading__eyebrow">
                  <span>{String(idx + 1).padStart(2, '0')}</span> {section.eyebrow}
                </p>
                <h2 className="club-section__title">{section.title}</h2>
              </header>

              <SectionContent clubName={club.name} section={section} fx={section.motion} />
            </section>
          ))}
        </div>

        <div className="club-detail__bottom-nav">
          <a href="/#clubs" className="club-back-btn" onClick={handleBackToClubs}>
            <span aria-hidden="true">←</span> Back to Clubs
          </a>
        </div>

        <SiteFooter />
      </div>
    </main>
  )
}
