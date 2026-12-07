import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import SeasonCard from '../components/SeasonCard.jsx'
import { legacy } from '../data/content.js'
import './home.css'

export default function Legacy() {
  return (
    <section className="section legacy" id="legacy">
      <SectionHeading eyebrow="Track record" title="15 years on the grid">
        Since 2011, student-built formula cars from Amritapuri have raced at SAE SUPRA and Formula Hybrid. These are
        the results that set the standard for every team that followed.
      </SectionHeading>

      <div className="legacy__grid">
        {legacy.map((season, i) => (
          <Reveal key={season.year} delay={(i % 4) * 0.06}>
            <SeasonCard season={season} />
          </Reveal>
        ))}
      </div>
    </section>
  )
}
