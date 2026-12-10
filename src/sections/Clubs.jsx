import ClubMedia from '../components/ClubMedia/ClubMedia.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { useRouter } from '../context/RouterContext.jsx'
import { CLUBS } from '../data/clubs.js'
import { isModifiedClick } from '../utils/navigation.js'
import BlueprintReveal from '../components/Blueprint/BlueprintReveal.jsx'
import useTilt from '../components/Blueprint/useTilt.js'
import './Clubs.css'

function TiltFrame({ children }) {
  const ref = useTilt({ max: 5 })
  return (
    <div ref={ref} className="bp-tilt">
      {children}
    </div>
  )
}

export default function Clubs() {
  const { navigate } = useRouter()

  const handleCardClick = (event, path) => {
    if (isModifiedClick(event)) return
    event.preventDefault()
    navigate(path)
  }

  return (
    <section className="section clubs-section" id="clubs">
      <SectionHeading index="02" eyebrow="Collegiate Divisions" title="SAE Amritapuri Clubs">
        Specialised motorsports and automotive engineering clubs under the SAE Amritapuri Student Chapter. Select a
        club to view its dedicated details page.
      </SectionHeading>

      <div className="clubs-grid" aria-label="SAE Amritapuri Clubs">
        {CLUBS.map((club, index) => (
          <article key={club.id} className="clubs-grid__item">
            <TiltFrame>
              <a
                href={club.path}
                className="club-tile"
                onClick={(e) => handleCardClick(e, club.path)}
                aria-label={`${club.name} — ${club.focus}. Open club details`}
              >
                <div className="club-tile__media-wrap">
                  <BlueprintReveal discipline={club.discipline} index={index}>
                    <ClubMedia club={club} variant="card" />
                  </BlueprintReveal>
                </div>

                <div className="club-tile__body">
                  <span className="club-tile__kicker">{club.category}</span>
                  <h3 className="club-tile__name">{club.name}</h3>
                  <p className="club-tile__desc">{club.shortDescription}</p>

                  <div className="club-tile__cta">
                    <span>View Club Details</span>
                    <span className="club-tile__arrow" aria-hidden="true">
                      →
                    </span>
                  </div>
                </div>
              </a>
            </TiltFrame>
          </article>
        ))}
      </div>
    </section>
  )
}
