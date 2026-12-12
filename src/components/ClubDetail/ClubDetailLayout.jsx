import { useRef } from 'react'
import { motion } from 'framer-motion'
import ClubMedia from '../ClubMedia/ClubMedia.jsx'
import DriftStory from '../Drift/DriftStory.jsx'
import {
  CarShowcase,
  ClubProgress,
  HighlightText,
  SplitReveal,
  ZoomOutro,
  useClubMotion,
} from '../ClubMotion/ClubMotion.jsx'
import SiteFooter from '../SiteFooter.jsx'
import { useRouter } from '../../context/RouterContext.jsx'
import { isModifiedClick } from '../../utils/navigation.js'
import '../../sections/sections.css'
import './ClubDetail.css'

const EASE = [0.22, 1, 0.36, 1]

function SectionPlaceholder({ clubName, section }) {
  if (section.type === 'gallery') {
    return (
      <div className="club-gallery-placeholder">
        {[1, 2, 3].map((slot) => (
          <div key={slot} className="club-gallery-placeholder__slot">
            <span className="club-gallery-placeholder__num">0{slot}</span>
            <p className="club-gallery-placeholder__label">Gallery Photo Placeholder</p>
            <span className="club-gallery-placeholder__sub">{clubName}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="club-placeholder-box">
      <div className="club-placeholder-box__head">
        <span className="club-placeholder-box__badge">Coming soon</span>
        <span className="club-placeholder-box__club">{clubName}</span>
      </div>
      <p className="club-placeholder-box__text">{section.placeholderText}</p>
    </div>
  )
}

// `fx` is the section's motion key when the page opts into scroll motion (see ClubMotion.jsx).
// Shared with pages that build their own layout (Cross Crew).
export function SectionContent({ clubName, section, fx }) {
  const body = <SectionBody clubName={clubName} section={section} fx={fx} />
  if (fx === 'raceline') {
    return (
      <div className="cm-raceline">
        <div className="cm-raceline__rail" aria-hidden="true">
          <span className="cm-raceline__fill" />
        </div>
        {body}
      </div>
    )
  }
  if (fx === 'zoom') {
    return (
      <ZoomOutro photos={section.zoomPhotos} backdrop={section.zoomBackdrop} lead={section.zoomLead}>
        {body}
      </ZoomOutro>
    )
  }
  return body
}

function SectionBody({ clubName, section, fx }) {
  if (typeof section.render === 'function') return section.render()

  const { content, type } = section
  if (!content) {
    return <SectionPlaceholder clubName={clubName} section={section} />
  }

  if (type === 'richText') {
    const paragraphs = Array.isArray(content.paragraphs) ? content.paragraphs : [content]
    if (fx === 'split' && Array.isArray(content.panels) && content.panels.length) {
      return <SplitReveal panels={content.panels} />
    }
    if (fx === 'split' && Array.isArray(content.photos) && content.photos.length) {
      return <SplitReveal panels={[{ paragraphs, photos: content.photos }]} />
    }
    if (fx === 'highlight') return <HighlightText paragraphs={paragraphs} />
    const text = (
      <div className="club-richtext">
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>
    )
    // Story sections with photos: text and photos laid out editorially, each drifting on scroll.
    if (Array.isArray(content.panels) && content.panels.length) {
      return <DriftStory panels={content.panels} />
    }
    if (Array.isArray(content.photos) && content.photos.length) {
      return <DriftStory panels={[{ paragraphs, photos: content.photos }]} />
    }
    return text
  }

  if (type === 'list') {
    const items = Array.isArray(content.items) ? content.items : content
    return (
      <ul className="club-list">
        {items.map((item, idx) => (
          <li key={idx} className="club-list__item" style={fx === 'stack' ? { '--i': idx } : undefined}>
            {fx === 'stack' && (
              <span className="cm-stack__num" aria-hidden="true">
                {String(idx + 1).padStart(2, '0')}
              </span>
            )}
            {typeof item === 'string' ? (
              <span>{item}</span>
            ) : (
              <>
                <strong>{item.title}</strong>
                {item.text && <p>{item.text}</p>}
              </>
            )}
          </li>
        ))}
      </ul>
    )
  }

  if (type === 'specs') {
    if (fx === 'showcase') return <CarShowcase content={content} />
    const specs = content.specs || []
    return (
      <div className="club-vehicle">
        {(content.name || content.summary) && (
          <div className="club-vehicle__intro">
            {content.name && <h3>{content.name}</h3>}
            {content.summary && <p>{content.summary}</p>}
          </div>
        )}
        {specs.length > 0 && (
          <dl className="club-specs-grid">
            {specs.map((spec, idx) => (
              <div key={idx} className="club-spec">
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    )
  }

  if (type === 'cards') {
    const items = Array.isArray(content) ? content : content.items || []
    if (fx === 'track') {
      return (
        <div className="cm-track-wrap">
          <div className="club-cards-grid cm-track">
            {items.map((item, idx) => (
              <article key={idx} className={`club-item-card${item.image ? ' has-photo' : ''}`}>
                {item.image && (
                  <figure className="cm-track__photo">
                    <img src={item.image} alt={item.imageAlt || ''} loading="lazy" />
                  </figure>
                )}
                <span className="cm-track__num" aria-hidden="true">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {item.badge && (
                  <div className="club-item-card__meta">
                    <span className="club-item-card__badge">{item.badge}</span>
                  </div>
                )}
                {item.title && <h3>{item.title}</h3>}
                {item.description && <p>{item.description}</p>}
              </article>
            ))}
          </div>
          <div className="cm-track__bar" aria-hidden="true">
            <span className="cm-track__fill" />
          </div>
        </div>
      )
    }
    return (
      <div className="club-cards-grid">
        {items.map((item, idx) => (
          <article key={idx} className="club-item-card">
            {(item.date || item.badge) && (
              <div className="club-item-card__meta">
                {item.date && <span className="club-item-card__date">{item.date}</span>}
                {item.badge && <span className="club-item-card__badge">{item.badge}</span>}
              </div>
            )}
            {item.title && <h3>{item.title}</h3>}
            {item.description && <p>{item.description}</p>}
          </article>
        ))}
      </div>
    )
  }

  if (type === 'team') {
    const members = Array.isArray(content) ? content : content.members || []
    return (
      <div className="club-team-grid">
        {members.map((member, idx) => (
          <article key={idx} className="club-member-card">
            {member.image && (
              <div className="club-member-card__photo">
                <img src={member.image} alt={member.name} loading="lazy" />
              </div>
            )}
            {!member.image && fx === 'wave' && (
              <span className="cm-initials" aria-hidden="true">
                {member.name
                  .split(/\s+/)
                  .filter((w) => w.length > 1)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')}
              </span>
            )}
            <h3>{member.name}</h3>
            {fx === 'wave' && <span className="cm-member__rule" aria-hidden="true" />}
            {member.role && <p className="club-member-card__role">{member.role}</p>}
            {member.subteam && <p className="club-member-card__subteam">{member.subteam}</p>}
          </article>
        ))}
      </div>
    )
  }

  if (type === 'gallery') {
    const images = Array.isArray(content) ? content : content.images || []
    return (
      <div className="club-gallery-grid">
        {images.map((img, idx) => (
          <figure key={idx} className="club-gallery-item">
            <img src={img.src} alt={img.alt || `${clubName} gallery image ${idx + 1}`} loading="lazy" />
            {img.caption && <figcaption>{img.caption}</figcaption>}
          </figure>
        ))}
      </div>
    )
  }

  return <SectionPlaceholder clubName={clubName} section={section} />
}

export default function ClubDetailLayout({ club, sections, motion: withMotion = false }) {
  const { navigate } = useRouter()
  const mainRef = useRef(null)
  useClubMotion(mainRef, withMotion)

  const handleBackToClubs = (event) => {
    if (isModifiedClick(event)) return
    event.preventDefault()
    navigate('/#clubs')
  }

  const handleJump = (event, id) => {
    event.preventDefault()
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <main ref={mainRef} className={`club-detail${withMotion ? ' club-detail--motion' : ''}`}>
      <div className="club-detail__grid-bg" aria-hidden="true" />
      <div className="club-detail__glow" aria-hidden="true" />
      {withMotion && <ClubProgress total={sections.length} />}

      <div className="club-detail__container">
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

        {sections.length > 0 && (
          <nav className="club-section-nav" aria-label={`${club.name} sections`}>
            {sections.map((section, idx) => (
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
        )}

        <div className="club-sections">
          {sections.map((section, idx) => (
            <section
              key={section.id}
              id={section.id}
              className="club-section"
              data-motion={withMotion && section.motion ? section.motion : undefined}
              data-label={section.eyebrow}
            >
              <header className="club-section__header">
                <p className="section-heading__eyebrow">
                  <span>{String(idx + 1).padStart(2, '0')}</span> {section.eyebrow}
                </p>
                <h2 className="club-section__title">{section.title}</h2>
              </header>

              <SectionContent clubName={club.name} section={section} fx={withMotion ? section.motion : null} />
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
