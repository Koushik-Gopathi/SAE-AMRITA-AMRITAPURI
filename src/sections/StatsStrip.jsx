import Counter from '../components/Counter.jsx'
import { homeStats } from '../data/content.js'
import './home.css'

// Band of key numbers directly under the hero.
export default function StatsStrip() {
  return (
    <div className="stat-strip">
      <dl className="stat-strip__inner">
        {homeStats.map((stat) => (
          <div key={stat.label} className="stat-strip__item">
            <dt>{stat.label}</dt>
            <dd>
              <Counter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
