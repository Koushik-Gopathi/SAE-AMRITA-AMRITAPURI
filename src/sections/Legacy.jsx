import SectionHeading from '../components/SectionHeading.jsx'
// Three versions to compare: render <LegacyGrid>, <LegacyStack> or <LegacyTunnel> below.
/* eslint-disable no-unused-vars */
import LegacyTunnel from '../components/LegacyTunnel/LegacyTunnel.jsx'
import LegacyStack from '../components/LegacyStack/LegacyStack.jsx'
/* eslint-enable no-unused-vars */
import LegacyGrid from '../components/LegacyGrid/LegacyGrid.jsx'
import { legacy } from '../data/content.js'
import './home.css'

export default function Legacy() {
  return (
    <section className="section legacy" id="legacy">
      <SectionHeading eyebrow="Track record" title="15 years on the grid">
        Since 2011, student-built formula cars from Amritapuri have raced at SAE SUPRA and Formula Hybrid. These are
        the results that set the standard for every team that followed.
      </SectionHeading>

      <LegacyGrid seasons={legacy} />
    </section>
  )
}
